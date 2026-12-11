/**
 * face.controller.js
 *
 * Endpoint:
 *   POST   /face/register — simpan embedding wajah anggota (rata-rata sampel)
 *   POST   /face/verify   — cocokkan embedding wajah saat presensi (Centered Cosine + Euclidean)
 *   GET    /face/status   — cek apakah anggota sudah punya template wajah aktif
 *   DELETE /face/reset    — hapus template wajah (admin atau diri sendiri)
 */

import FaceTemplate from "../models/FaceTemplate.js";
import Member from "../models/member.model.js";

const SIMILARITY_THRESHOLD = 0.955;
const MAX_EUCLIDEAN_DISTANCE = 0.28;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function averageEmbeddings(embeddings) {
  if (embeddings.length === 0) throw new Error("Tidak ada embedding yang diberikan.");
  const dim = embeddings[0].length;
  if (!embeddings.every((e) => e.length === dim)) {
    throw new Error("Semua embedding harus berdimensi sama.");
  }
  const sum = new Array(dim).fill(0);
  for (const emb of embeddings) {
    for (let i = 0; i < dim; i++) sum[i] += emb[i];
  }
  return sum.map((v) => v / embeddings.length);
}

function isValidEmbedding(arr) {
  return (
    Array.isArray(arr) &&
    arr.length > 0 &&
    arr.every((v) => typeof v === "number" && isFinite(v))
  );
}

function bufferToFloatArray(buf) {
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return Array.from(new Float32Array(arrayBuffer));
}

function l2Normalize(vec) {
  const norm = Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0));
  return norm === 0 ? vec : vec.map((v) => v / norm);
}

function centeredCosineSimilarity(a, b) {
  if (a.length !== b.length || a.length === 0) return 0;
  const meanA = a.reduce((s, v) => s + v, 0) / a.length;
  const meanB = b.reduce((s, v) => s + v, 0) / b.length;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    dot += da * db;
    normA += da * da;
    normB += db * db;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function euclideanDistance(a, b) {
  if (a.length !== b.length || a.length === 0) return Infinity;
  let sumSq = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
}

// ─── Controllers ─────────────────────────────────────────────────────────────

export const registerFace = async (req, res) => {
  try {
    const memberId = req.memberId;
    const { embeddings, modelVersion } = req.body;

    if (!Array.isArray(embeddings) || embeddings.length === 0) {
      return res.status(400).json({ message: "embeddings wajib berupa array tidak kosong." });
    }
    if (embeddings.length > 10) {
      return res.status(400).json({ message: "Maksimal 10 embedding per registrasi." });
    }
    for (let i = 0; i < embeddings.length; i++) {
      if (!isValidEmbedding(embeddings[i])) {
        return res.status(400).json({
          message: `embedding[${i}] tidak valid. Harus array of number.`,
        });
      }
    }
    if (!modelVersion || typeof modelVersion !== "string") {
      return res.status(400).json({ message: "modelVersion wajib diisi." });
    }

    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: "Anggota tidak ditemukan." });
    }

    const averaged = l2Normalize(averageEmbeddings(embeddings));
    const embeddingBuffer = Buffer.from(new Float32Array(averaged).buffer);

    await FaceTemplate.deleteMany({ memberId });

    const template = await FaceTemplate.create({
      memberId,
      embedding: embeddingBuffer,
      modelVersion,
      aktif: true,
      consentAt: new Date(),
    });

    if (member.mustChangePassword) {
      member.mustChangePassword = false;
      await member.save();
    }

    return res.status(201).json({
      success: true,
      message: "Wajah berhasil didaftarkan.",
      templateId: template._id.toString(),
      sampelDiproses: embeddings.length,
      modelVersion,
    });
  } catch (err) {
    console.error("[face:register]", err);
    return res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};

export const verifyFace = async (req, res) => {
  try {
    const memberId = req.memberId;
    const { embedding, embeddings } = req.body;

    let probe = null;
    if (Array.isArray(embeddings) && embeddings.length > 0 && embeddings.every(isValidEmbedding)) {
      probe = averageEmbeddings(embeddings);
    } else if (isValidEmbedding(embedding)) {
      probe = embedding;
    }

    if (!probe) {
      return res.status(400).json({
        success: false,
        matched: false,
        message: "Embedding wajah tidak valid.",
      });
    }

    const template = await FaceTemplate.findOne({ memberId, aktif: true }).select("+embedding modelVersion");
    if (!template || !template.embedding) {
      return res.status(404).json({
        success: false,
        matched: false,
        message: "Data wajah belum terdaftar. Silakan daftar wajah terlebih dahulu.",
      });
    }

    const storedEmbedding = bufferToFloatArray(template.embedding);
    if (storedEmbedding.length !== probe.length) {
      return res.status(400).json({
        success: false,
        matched: false,
        message: "Dimensi fitur wajah tidak cocok dengan template terdaftar. Ulangi pendaftaran wajah.",
      });
    }

    const normStored = l2Normalize(storedEmbedding);
    const normProbe = l2Normalize(probe);

    const similarity = centeredCosineSimilarity(normStored, normProbe);
    const distance = euclideanDistance(normStored, normProbe);
    const matched =
      similarity >= SIMILARITY_THRESHOLD && distance <= MAX_EUCLIDEAN_DISTANCE;

    if (!matched) {
      return res.status(403).json({
        success: false,
        matched: false,
        similarity: Number(similarity.toFixed(4)),
        distance: Number(distance.toFixed(4)),
        threshold: SIMILARITY_THRESHOLD,
        message: `Wajah tidak cocok (skor ${(similarity * 100).toFixed(1)}%, jarak ${distance.toFixed(3)}).`,
      });
    }

    return res.status(200).json({
      success: true,
      matched: true,
      similarity: Number(similarity.toFixed(4)),
      distance: Number(distance.toFixed(4)),
      threshold: SIMILARITY_THRESHOLD,
      message: "Wajah terverifikasi cocok.",
    });
  } catch (err) {
    console.error("[face:verify]", err);
    return res.status(500).json({ success: false, matched: false, message: "Terjadi kesalahan server." });
  }
};

export const faceStatus = async (req, res) => {
  try {
    const memberId = req.memberId;

    const template = await FaceTemplate.findOne({ memberId, aktif: true }).select(
      "modelVersion updatedAt"
    );

    if (!template) {
      return res.status(200).json({ terdaftar: false });
    }

    return res.status(200).json({
      terdaftar: true,
      modelVersion: template.modelVersion,
      updatedAt: template.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("[face:status]", err);
    return res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};

export const resetFace = async (req, res) => {
  try {
    const requesterId = req.memberId;
    const isAdmin = req.isAdmin ?? false;

    const targetId = isAdmin && req.query.memberId ? req.query.memberId : requesterId;

    const result = await FaceTemplate.deleteMany({ memberId: targetId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Template wajah tidak ditemukan." });
    }

    await Member.findByIdAndUpdate(targetId, { mustChangePassword: true });

    return res.status(200).json({ message: "Template wajah berhasil dihapus." });
  } catch (err) {
    console.error("[face:reset]", err);
    return res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};

const similarity = centeredCosineSimilarity(normStored, normProbe);
    const distance = euclideanDistance(normStored, normProbe);

    console.log("[FACE-MATCH-DEBUG]", {
      memberId: String(memberId),
      similarity: Number(similarity.toFixed(4)),
      distance: Number(distance.toFixed(4)),
      sampleStored: normStored.slice(0, 5).map((n) => Number(n.toFixed(4))),
      sampleProbe: normProbe.slice(0, 5).map((n) => Number(n.toFixed(4))),
    });