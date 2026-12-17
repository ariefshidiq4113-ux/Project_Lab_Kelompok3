export type AttendanceStatus = "hadir" | "terlambat";

/**
 * Menentukan status presensi di frontend.
 * Aturan: > 15 menit dari jam mulai kegiatan = "terlambat"
 * Contoh: mulai 16:00
 * - 16:15:00 -> "hadir"
 * - 16:16:00 -> "terlambat"
 */
export function getAttendanceStatus(
  activityDate: string | Date,
  activityJam: string,
  checkInTime: Date = new Date()
): AttendanceStatus {
  // Ambil jam mulai saja (misal dari "16:00-18:00" -> "16:00")
  const startStr = String(activityJam).split("-")[0].trim();
  const [hourStr, minuteStr] = startStr.replace(".", ":").split(":");
  const startHour = Number(hourStr);
  const startMinute = Number(minuteStr);

  if (Number.isNaN(startHour) || Number.isNaN(startMinute)) {
    return "hadir";
  }

  // Gabungkan tanggal kegiatan dengan jam mulai (waktu lokal HP)
  const eventStart = new Date(activityDate);
  if (Number.isNaN(eventStart.getTime())) {
    return "hadir";
  }
  eventStart.setHours(startHour, startMinute, 0, 0);

  // Toleransi tepat 15 menit (900.000 ms)
  const lateThresholdMs = eventStart.getTime() + 15 * 60 * 1000;

  return checkInTime.getTime() > lateThresholdMs ? "terlambat" : "hadir";
}