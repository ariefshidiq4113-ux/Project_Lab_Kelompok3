import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";
import Member from "../models/member.model.js";

const VALID_STATUSES = ["hadir", "terlambat", "izin"];

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

function toRecordResponse(record) {
  const member = record.memberId;
  return {
    id: record._id.toString(),
    memberId: member?._id?.toString() || member?.toString(),
    nama: member?.nama || "Anggota tidak ditemukan",
    email: member?.email || "",
    waktu: new Date(record.waktu).toISOString(),
    status: record.status,
  };
}

function reportError(res, error, operation) {
  console.error(`[attendance:${operation}]`, error);
  return res.status(500).json({ success: false, message: "Terjadi kesalahan server." });
}

export const attendanceController = {
  async toggleSession(req, res) {
    try {
      const { eventId } = req.params;
      if (!isValidId(eventId)) {
        return res.status(400).json({ success: false, message: "ID kegiatan tidak valid." });
      }

      const activity = await Activity.findOne({ _id: eventId, aktif: { $ne: false } });
      if (!activity) {
        return res.status(404).json({ success: false, message: "Kegiatan tidak ditemukan." });
      }

      const { status } = req.body;
      if (status === "dibuka") {
        const activeSession = await AttendanceSession.findOne({ status: "dibuka" }).populate("activityId", "judul");
        if (activeSession && activeSession.activityId?._id.toString() !== eventId) {
          return res.status(409).json({
            success: false,
            message: `Sesi "${activeSession.activityId?.judul || "lain"}" masih dibuka. Tutup terlebih dahulu.`,
          });
        }

        // Gunakan sesi yang sudah ada untuk kegiatan ini (buka ulang jika sebelumnya ditutup)
        let session =
          activeSession ||
          (await AttendanceSession.findOne({ activityId: activity._id }).sort({ createdAt: -1 }));
        if (session) {
          if (session.status !== "dibuka") {
            session.status = "dibuka";
            session.dibukaPada = new Date();
            await session.save();
          }
        } else {
          session = await AttendanceSession.create({
            activityId: activity._id,
            status: "dibuka",
            dibukaPada: new Date(),
          });
        }

        return res.status(200).json({
          success: true,
          session: { id: session._id.toString(), status: session.status },
        });
      }

      if (status === "selesai") {
        const result = await AttendanceSession.updateMany(
          { activityId: activity._id, status: "dibuka" },
          { status: "ditutup", ditutupPada: new Date() },
        );
        if (result.matchedCount === 0) {
          return res.status(409).json({ success: false, message: "Tidak ada sesi yang sedang dibuka." });
        }
        return res.status(200).json({
          success: true,
          session: { status: "ditutup" },
        });
      }

      return res.status(400).json({ success: false, message: "Status sesi tidak valid." });
    } catch (error) {
      return reportError(res, error, "toggle-session");
    }
  },

  async submitAttendance(req, res) {
    try {
      console.log('=== BACKEND TERIMA SUBMIT ===', req.body);
      const { eventId, memberId, status = "hadir" } = req.body;
      if (!isValidId(eventId) || !isValidId(memberId) || !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Kegiatan, anggota, atau status tidak valid." });
      }

      const session = await AttendanceSession.findOne({ activityId: eventId, status: "dibuka" });
      if (!session) {
        return res.status(409).json({ success: false, message: "Sesi presensi belum dibuka." });
      }
      const member = await Member.findOne({ _id: memberId, aktif: { $ne: false } });
      if (!member) {
        return res.status(404).json({ success: false, message: "Anggota tidak ditemukan." });
      }

      const record = await AttendanceRecord.create({
        sessionId: session._id,
        memberId: member._id,
        waktu: new Date(),
        status,
        metode: "wajah",
      });
      await record.populate("memberId", "nama email");
      return res.status(201).json({ success: true, data: toRecordResponse(record) });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) {
        return res.status(409).json({ success: false, message: "Anggota sudah tercatat hadir pada sesi ini." });
      }
      return reportError(res, error, "submit");
    }
  },

  async createManualAttendance(req, res) {
    try {
      const { eventId, memberId, status = "hadir" } = req.body;
      if (!isValidId(eventId) || !isValidId(memberId) || !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Kegiatan, anggota, atau status tidak valid." });
      }

      const session = await AttendanceSession.findOne({ activityId: eventId, status: "dibuka" });
      if (!session) {
        return res.status(409).json({ success: false, message: "Buka sesi presensi sebelum mencatat kehadiran." });
      }
      const member = await Member.findOne({ _id: memberId, aktif: { $ne: false } });
      if (!member) {
        return res.status(404).json({ success: false, message: "Anggota tidak ditemukan." });
      }

      const record = await AttendanceRecord.create({
        sessionId: session._id,
        memberId: member._id,
        waktu: new Date(),
        status,
        metode: "manual",
      });
      await record.populate("memberId", "nama email");
      return res.status(201).json({ success: true, data: toRecordResponse(record) });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) {
        return res.status(409).json({ success: false, message: "Anggota sudah tercatat hadir pada sesi ini." });
      }
      return reportError(res, error, "manual");
    }
  },

  async getAttendanceByEvent(req, res) {
    try {
      const { eventId } = req.params;
      if (!isValidId(eventId)) {
        return res.status(400).json({ success: false, message: "ID kegiatan tidak valid." });
      }
      const activity = await Activity.findOne({ _id: eventId, aktif: { $ne: false } });
      if (!activity) {
        return res.status(404).json({ success: false, message: "Kegiatan tidak ditemukan." });
      }

      const sessions = await AttendanceSession.find({ activityId: eventId }).sort({ createdAt: -1 });
      if (sessions.length === 0) {
        return res.status(200).json({ success: true, session: null, data: [] });
      }

      const latestSession = sessions[0];
      const sessionIds = sessions.map((s) => s._id);

      const records = await AttendanceRecord.find({ sessionId: { $in: sessionIds } })
        .populate("memberId", "nama email")
        .sort({ waktu: -1 });

      // Hindari duplikat member jika pernah tercatat di 2 sesi berbeda pada kegiatan yang sama
      const seenMembers = new Set();
      const uniqueRecords = [];
      for (const record of records) {
        const mId = record.memberId?._id?.toString() || record.memberId?.toString();
        if (mId && !seenMembers.has(mId)) {
          seenMembers.add(mId);
          uniqueRecords.push(record);
        }
      }

      return res.status(200).json({
        success: true,
        session: { id: latestSession._id.toString(), status: latestSession.status },
        data: uniqueRecords.map(toRecordResponse),
      });
    } catch (error) {
      return reportError(res, error, "list");
    }
  },

  async updateAttendance(req, res) {
    try {
      const { eventId, recordId } = req.params;
      if (!isValidId(eventId) || !isValidId(recordId)) {
        return res.status(400).json({ success: false, message: "ID kegiatan atau catatan tidak valid." });
      }
      const { status } = req.body;
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Status kehadiran tidak valid." });
      }

      const sessions = await AttendanceSession.find({ activityId: eventId }).select("_id");
      if (sessions.length === 0) {
        return res.status(404).json({ success: false, message: "Sesi presensi tidak ditemukan." });
      }
      const sessionIds = sessions.map((s) => s._id);

      const record = await AttendanceRecord.findOneAndUpdate(
        { _id: recordId, sessionId: { $in: sessionIds } },
        { status },
        { new: true, runValidators: true },
      ).populate("memberId", "nama email");

      if (!record) {
        return res.status(404).json({ success: false, message: "Catatan kehadiran tidak ditemukan." });
      }
      return res.status(200).json({ success: true, data: toRecordResponse(record) });
    } catch (error) {
      return reportError(res, error, "update");
    }
  },

  async deleteAttendance(req, res) {
    try {
      const { eventId, recordId } = req.params;
      if (!isValidId(eventId) || !isValidId(recordId)) {
        return res.status(400).json({ success: false, message: "ID kegiatan atau catatan tidak valid." });
      }

      const sessions = await AttendanceSession.find({ activityId: eventId }).select("_id");
      if (sessions.length === 0) {
        return res.status(404).json({ success: false, message: "Sesi presensi tidak ditemukan." });
      }
      const sessionIds = sessions.map((s) => s._id);

      const record = await AttendanceRecord.findOneAndDelete({
        _id: recordId,
        sessionId: { $in: sessionIds },
      });

      if (!record) {
        return res.status(404).json({ success: false, message: "Catatan kehadiran tidak ditemukan." });
      }
      return res.status(200).json({ success: true, message: "Catatan kehadiran berhasil dihapus." });
    } catch (error) {
      return reportError(res, error, "delete");
    }
  },

  async getRecapData(req, res) {
    try {
      const { eventId, periode } = req.query;
      const activityFilter = { aktif: { $ne: false } };
      if (eventId && eventId !== "all") {
        if (!isValidId(eventId)) {
          return res.status(400).json({ success: false, message: "ID kegiatan tidak valid." });
        }
        activityFilter._id = eventId;
      } else if (periode && periode !== "all") {
        if (typeof periode !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(periode)) {
          return res.status(400).json({ success: false, message: "Format periode harus YYYY-MM." });
        }
        const [year, month] = periode.split("-").map(Number);
        activityFilter.tanggal = {
          $gte: new Date(Date.UTC(year, month - 1, 1)),
          $lt: new Date(Date.UTC(year, month, 1)),
        };
      }

      const activities = await Activity.find(activityFilter).select("_id");
      const activityIds = activities.map((activity) => activity._id);
      const sessions = await AttendanceSession.find({ activityId: { $in: activityIds } }).select("_id activityId");
      const activityBySessionId = new Map(
        sessions.map((session) => [session._id.toString(), session.activityId.toString()]),
      );
      const sessionIds = sessions.map((session) => session._id);
      const members = await Member.find({ aktif: { $ne: false } }).select("nama");
      const records = await AttendanceRecord.find({ sessionId: { $in: sessionIds } });

      const memberRecaps = members.map((member) => {
        const memberIdStr = member._id.toString();
        const hadirActivities = new Set();
        const terlambatActivities = new Set();

        for (const record of records) {
          if (record.memberId.toString() !== memberIdStr) continue;
          const actId = activityBySessionId.get(record.sessionId.toString());
          if (!actId) continue;

          if (record.status === "hadir") {
            hadirActivities.add(actId);
          } else if (record.status === "terlambat") {
            terlambatActivities.add(actId);
          }
        }

        // Jika dalam satu kegiatan ada duplikat, dahulukan status hadir tepat waktu
        for (const actId of hadirActivities) {
          terlambatActivities.delete(actId);
        }

        const hadirCount = hadirActivities.size;
        const terlambatCount = terlambatActivities.size;
        const totalAttended = hadirCount + terlambatCount;
        const total = activities.length;

        return {
          member: { id: memberIdStr, nama: member.nama },
          hadir: hadirCount,
          terlambat: terlambatCount,
          tidakHadir: Math.max(total - totalAttended, 0),
          persen: total === 0 ? 0 : Math.round((totalAttended / total) * 100),
        };
      });

      const hadir = memberRecaps.reduce((sum, item) => sum + item.hadir, 0);
      const terlambat = memberRecaps.reduce((sum, item) => sum + item.terlambat, 0);
      const tidakHadir = memberRecaps.reduce((sum, item) => sum + item.tidakHadir, 0);
      const total = hadir + terlambat + tidakHadir;

      return res.status(200).json({
        success: true,
        summary: {
          totalEvents: activities.length,
          hadir,
          terlambat,
          tidakHadir,
          persen: total === 0 ? 0 : Math.round(((hadir + terlambat) / total) * 100),
        },
        memberRecaps,
      });
    } catch (error) {
      return reportError(res, error, "recap");
    }
  },

  async getMyAttendanceHistory(req, res) {
    try {
      const records = await AttendanceRecord.find({ memberId: req.memberId })
        .populate({
          path: "sessionId",
          select: "activityId",
          populate: { path: "activityId", select: "judul tanggal" },
        })
        .sort({ waktu: -1 });

      const statusLabels = {
        hadir: "Hadir",
        terlambat: "Terlambat",
        izin: "Izin",
        alpha: "Tidak hadir",
      };

      return res.status(200).json({
        success: true,
        data: records.map((record) => {
          const activity = record.sessionId?.activityId;
          return {
            id: record._id.toString(),
            eventId: activity
              ? {
                  id: activity._id.toString(),
                  nama: activity.judul,
                  tanggal: activity.tanggal.toISOString(),
                }
              : undefined,
            waktu: record.waktu.toISOString(),
            status: statusLabels[record.status] ?? "Tidak hadir",
          };
        }),
      });
    } catch (error) {
      return reportError(res, error, "my-history");
    }
  },
};