import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

export interface ExportSummary {
  totalEvents: number;
  hadir: number;
  terlambat: number;
  tidakHadir: number;
  persen: number;
}

export interface ExportMemberRecap {
  member: {
    id: string;
    nama: string;
  };
  hadir: number;
  terlambat: number;
  tidakHadir: number;
  persen: number;
}

interface ExportOptions {
  kegiatanLabel: string;
  periodeLabel: string;
  summary: ExportSummary;
  memberRecaps: ExportMemberRecap[];
}

function buildSafeFileName(kegiatanLabel: string, periodeLabel: string, ext: string) {
  const cleanKegiatan = kegiatanLabel.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  const cleanPeriode = periodeLabel.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  return `Rekap_${cleanKegiatan}_${cleanPeriode}.${ext}`;
}

/**
 * Ekspor Rekap Kehadiran ke PDF (Lengkap dengan kolom Terlambat)
 */
export async function exportRekapToPDF({
  kegiatanLabel,
  periodeLabel,
  summary,
  memberRecaps,
}: ExportOptions) {
  const rowsHtml = memberRecaps
    .map(
      (item, index) => `
      <tr>
        <td style="text-align:center;">${index + 1}</td>
        <td>${item.member.nama}</td>
        <td style="text-align:center;">${item.hadir}</td>
        <td style="text-align:center; color:#D97706;">${item.terlambat}</td>
        <td style="text-align:center; color:#C0394F;">${item.tidakHadir}</td>
        <td style="text-align:center; font-weight:bold; color:#3B82C4;">${item.persen}%</td>
      </tr>
    `,
    )
    .join("");

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #20334F; }
          h1 { font-size: 20px; margin: 0 0 4px 0; color: #0A0A6B; }
          .meta { font-size: 12px; color: #6B7690; margin-bottom: 18px; line-height: 1.5; }
          .summary { display: flex; gap: 10px; margin-bottom: 20px; }
          .card { flex: 1; border: 1px solid #E3E8F3; border-radius: 8px; padding: 12px; text-align: center; }
          .card .val { font-size: 18px; font-weight: bold; color: #0A0A6B; }
          .card .val.late { color: #D97706; }
          .card .val.absent { color: #C0394F; }
          .card .val.pct { color: #3B82C4; }
          .card .lbl { font-size: 11px; color: #6B7690; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #DCE5F0; padding: 8px 10px; }
          th { background-color: #0A0A6B; color: #FFFFFF; text-align: left; }
          th.center { text-align: center; }
          tr:nth-child(even) { background-color: #F6F8FC; }
        </style>
      </head>
      <body>
        <h1>Rekap Kehadiran — HIMAFACE</h1>
        <div class="meta">
          Kegiatan: <strong>${kegiatanLabel}</strong><br/>
          Periode: <strong>${periodeLabel}</strong><br/>
          Total Kegiatan: <strong>${summary.totalEvents}</strong> | Dicetak: ${new Date().toLocaleString("id-ID")}
        </div>

        <div class="summary">
          <div class="card">
            <div class="val">${summary.hadir}</div>
            <div class="lbl">Hadir</div>
          </div>
          <div class="card">
            <div class="val late">${summary.terlambat}</div>
            <div class="lbl">Terlambat</div>
          </div>
          <div class="card">
            <div class="val absent">${summary.tidakHadir}</div>
            <div class="lbl">Tidak Hadir</div>
          </div>
          <div class="card">
            <div class="val pct">${summary.persen}%</div>
            <div class="lbl">Persentase</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th class="center" style="width: 44px;">No</th>
              <th>Nama Anggota</th>
              <th class="center" style="width: 72px;">Hadir</th>
              <th class="center" style="width: 88px;">Terlambat</th>
              <th class="center" style="width: 96px;">Tidak Hadir</th>
              <th class="center" style="width: 88px;">Persentase</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error("Fitur berbagi file tidak tersedia di perangkat ini.");
  }

  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    dialogTitle: "Simpan atau Bagikan Rekap PDF",
    UTI: "com.adobe.pdf",
  });
}

/**
 * Ekspor Rekap Kehadiran ke Excel (.xlsx) (Lengkap dengan kolom Terlambat)
 */
export async function exportRekapToExcel({
  kegiatanLabel,
  periodeLabel,
  summary,
  memberRecaps,
}: ExportOptions) {
  const sheetRows: (string | number)[][] = [
    ["REKAP KEHADIRAN — HIMAFACE"],
    ["Kegiatan", kegiatanLabel],
    ["Periode", periodeLabel],
    ["Total Kegiatan", summary.totalEvents],
    ["Dicetak pada", new Date().toLocaleString("id-ID")],
    [],
    ["RINGKASAN KEHADIRAN"],
    ["Hadir", "Terlambat", "Tidak Hadir", "Persentase (%)"],
    [summary.hadir, summary.terlambat, summary.tidakHadir, `${summary.persen}%`],
    [],
    ["REKAP PER ANGGOTA"],
    ["No", "Nama Anggota", "Hadir", "Terlambat", "Tidak Hadir", "Persentase (%)"],
    ...memberRecaps.map((item, index) => [
      index + 1,
      item.member.nama,
      item.hadir,
      item.terlambat,
      item.tidakHadir,
      `${item.persen}%`,
    ]),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);
  worksheet["!cols"] = [
    { wch: 6 },
    { wch: 30 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Absensi");

  const wbout = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
  const fileName = buildSafeFileName(kegiatanLabel, periodeLabel, "xlsx");
  const uri = `${FileSystem.cacheDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(uri, wbout, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error("Fitur berbagi file tidak tersedia di perangkat ini.");
  }

  await Sharing.shareAsync(uri, {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    dialogTitle: "Simpan atau Bagikan Rekap Excel",
    UTI: "org.openxmlformats.spreadsheetml.sheet",
  });
}