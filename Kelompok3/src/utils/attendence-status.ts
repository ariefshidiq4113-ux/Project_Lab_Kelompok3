export type AttendanceStatus = "hadir" | "terlambat";

/**
 * Menentukan status presensi di frontend.
 * Aturan: > 15 menit dari jam mulai kegiatan = "terlambat"
 * Contoh: mulai 16:00
 * - 16:15:00 -> "hadir"
 * - 16:16:00 -> "terlambat"
 */
export function getAttendanceStatus(
  eventDate: string,
  eventTime: string,
  now: Date = new Date(),
  graceMinutes = 15,
): 'hadir' | 'terlambat' {
  if (!eventDate || !eventTime) return 'hadir';

  // Ambil jam mulai (aman untuk tanda "-", "–", "—", dan spasi)
  const startPart = String(eventTime).split(/[-–—]/)[0].trim();
  const [hourStr, minuteStr] = startPart.replace('.', ':').split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (Number.isNaN(hour) || Number.isNaN(minute)) return 'hadir';

  // Ambil tanggal kegiatan menggunakan UTC agar tidak tergeser zona waktu
  const parsedDate = new Date(eventDate);
  if (Number.isNaN(parsedDate.getTime())) return 'hadir';

  // Bangun waktu mulai kegiatan di zona waktu lokal HP (WIB)
  const eventStart = new Date(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate(),
    hour,
    minute,
    0,
    0,
  );

  const deadline = eventStart.getTime() + graceMinutes * 60 * 1000;
  console.log('=== DEBUG WAKTU ===', {
  now: now.toString(),
  eventStart: eventStart.toString(),
  deadline: new Date(deadline).toString(),
  selisihMenit: Math.round((now.getTime() - eventStart.getTime()) / 60000),
});
  return now.getTime() > deadline ? 'terlambat' : 'hadir';
}