import "dotenv/config";
import mongoose from "mongoose";
import AttendanceRecord from "./models/AttendanceRecord.js";
import AttendanceSession from "./models/AttendanceSession.js";
import Activity from "./models/Activity.js";

async function resetData() {
  try {
    await mongoose.connect(process.env.MONGO_URI); // sesuaikan dengan nama variabel di .env Anda
    console.log("Terhubung ke MongoDB...");

    const delRecords = await AttendanceRecord.deleteMany({});
    const delSessions = await AttendanceSession.deleteMany({});
    const delActivities = await Activity.deleteMany({}); // hapus baris ini jika kegiatan ingin dipertahankan

    console.log(`Riwayat presensi dihapus : ${delRecords.deletedCount}`);
    console.log(`Sesi presensi dihapus    : ${delSessions.deletedCount}`);
    console.log(`Kegiatan dihapus         : ${delActivities.deletedCount}`);
    console.log("Collection members (pengurus) AMAN dan tidak disentuh.");
  } catch (err) {
    console.error("Gagal mereset data:", err);
  } finally {
    await mongoose.disconnect();
  }
}

resetData();