/**
 * face.controller.js
 *
 * Endpoint:
 *   POST /face/register   — simpan embedding wajah anggota (5 sampel → rata-rata)
 *   GET  /face/status     — cek apakah anggota sudah punya template wajah aktif
 *   DELETE /face/reset    — hapus template wajah (admin atau diri sendiri)
 */

import FaceTemplate from "../models/FaceTemplate.js";
import Member from "../models/member.model.js";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Rata-ratakan beberapa embedding (array of number[]).
 * Semua embedding harus punya dimensi yang sama.
 */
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

/**
 * Validasi embedding: array of number, semua finite.
 */
function isValidEmbedding(arr) {
  return (
    Array.isArray(arr) &&
    arr.length > 0 &&
    arr.every((v) => typeof v === "number" && isFinite(v))
  );
}

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /face/register
 *
 * Body:
 * {
 *   embeddings: number[][]   // 1–5 embedding dari sisi klien
 *   modelVersion: string     // versi model TFLite, mis. "mobilefacenet-v1"
 * }
 *
 * Header: Authorization: Bearer <token>  (requireAuth middleware)
 *
 * Flow:
 * 1. Validasi embeddings
 * 2. Rata-ratakan jadi 1 vektor representatif
 * 3. Upsert FaceTemplate (1 per anggota)
 * 4. Set mustChangePassword = false di Member
 */
export const registerFace = async (req, res) => {
  try {
    const memberId = req.memberId;
    const { embeddings, modelVersion } = req.body;

    // Validasi input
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

    // Pastikan anggota ada
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: "Anggota tidak ditemukan." });
    }

    // Rata-ratakan embeddings
    const averaged = averageEmbeddings(embeddings);
    const embeddingBuffer = Buffer.from(new Float32Array(averaged).buffer);

    // Upsert — hapus template lama (non-aktif juga) lalu buat baru
    await FaceTemplate.deleteMany({ memberId });

    const template = await FaceTemplate.create({
      memberId,
      embedding: embeddingBuffer,
      modelVersion,
      aktif: true,
      consentAt: new Date(),
    });

    // Setelah daftar wajah, mustChangePassword tidak lagi diperlukan
    if (member.mustChangePassword) {
      member.mustChangePassword = false;
      await member.save();
    }

    return res.status(201).json({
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

/**
 * GET /face/status
 *
 * Header: Authorization: Bearer <token>  (requireAuth middleware)
 *
 * Response:
 * { terdaftar: boolean, modelVersion?: string, updatedAt?: string }
 */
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

/**
 * DELETE /face/reset
 *
 * Hapus template wajah.
 * - Anggota bisa reset wajah sendiri
 * - Admin bisa reset wajah anggota manapun via query ?memberId=<id>
 *
 * Header: Authorization: Bearer <token>
 */
export const resetFace = async (req, res) => {
  try {
    const requesterId = req.memberId;
    const isAdmin = req.isAdmin ?? false;

    // Admin bisa reset milik orang lain
    const targetId = isAdmin && req.query.memberId ? req.query.memberId : requesterId;

    const result = await FaceTemplate.deleteMany({ memberId: targetId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Template wajah tidak ditemukan." });
    }

    // Reset flag supaya anggota diarahkan ke register wajah lagi saat login
    await Member.findByIdAndUpdate(targetId, { mustChangePassword: true });

    return res.status(200).json({ message: "Template wajah berhasil dihapus." });
  } catch (err) {
    console.error("[face:reset]", err);
    return res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};
