# User Guide — HIMAFACE (HIMAFOR Attendance System)

Versi: 1.0.0
Tanggal: 17 Desember 2026
Kelas / Kelompok: 5 C / 3
Anggota:
- Muhammad Arif Nur Shidiq – 2488010022
- Muhammad Raffi – 2488010046
- Rifa’ah Fatihatu Sa’adah – 2488010008
- Ummu Badriyah Mualifah – 2488010082
- Intan Fairuz Nur Asiyah – 2488010005

Mata Kuliah: Pemrograman Mobile I
Dosen: Mohamad Firdaus, M.Kom
Universitas Islam Negeri Siber Syekh Nurjati Cirebon

> Panduan ini ditulis dari APK **HIMAFACE** versi **1.0.0**. Screenshot di bawah diambil langsung dari video demo aplikasi (`video_1.mp4`) dan bukti instalasi (`00-instalasi.png`), bukan dari mockup.

## Daftar Isi

1. Pengantar
2. Cara Instalasi
3. Akun & Peran
4. Panduan per Fitur
   - Bagian A — Admin
     - 4.1 Kegiatan (tambah kegiatan, buka/tutup sesi)
     - 4.2 Presensi (memantau kehadiran, **catat kehadiran manual oleh admin saat rapat/pertemuan langsung**, ekspor Excel/PDF)
     - 4.3 Anggota (melihat daftar anggota)
     - 4.4 Rekap (melihat rekapitulasi kehadiran)
     - 4.5 Profil Admin (keluar dari akun)
   - Bagian B — Anggota
     - 4.6 Beranda
     - 4.7 Kegiatan
     - 4.8 Presensi dengan Liveness (Fitur AI)
     - 4.9 Riwayat
     - 4.10 Profil Anggota (perbarui wajah, ubah password, keluar)
5. Troubleshooting
6. FAQ
7. Changelog

## 1. Pengantar

**HIMAFACE (HIMAFOR Attendance System)** adalah aplikasi presensi kegiatan berbasis mobile untuk organisasi HIMAFOR. Admin membuat kegiatan lalu membuka sesi presensinya, memantau kehadiran secara *real-time*, melakukan **presensi manual langsung oleh admin** (misalnya saat bertemu atau rapat langsung), serta melihat dan mengekspor rekap kehadiran (Excel/PDF). Anggota yang sudah memiliki akun cukup masuk (*login*), memilih kegiatan yang sedang dibuka, lalu melakukan presensi dengan wajah dan *liveness* (kedipan mata).

## 2. Cara Instalasi

Aplikasi **HIMAFACE** dipasang pada perangkat Android menggunakan file installer `.apk` (`HIMAFACE.apk`).

1. Unduh atau salin file installer `HIMAFACE.apk` ke perangkat Android / emulator (contoh pada BlueStacks atau HP Android **Tecno Camon 50 Pro**).
2. Ketuk file `HIMAFACE.apk` melalui **File Manager**.
3. Bila diminta izin instalasi dari sumber tidak dikenal, ketuk **Setelan**, aktifkan **Izinkan dari sumber ini**, lalu kembali.
4. Ketuk **Instal (Install)** dan tunggu hingga muncul keterangan **"App installed."** / *"Aplikasi terinstal"*.
5. Ketuk **OPEN** untuk menjalankan aplikasi **HIMAFACE**.
6. Saat pertama kali membuka layar **Presensi** atau **Daftar/Perbarui wajah**, pilih **While using the app** pada kotak dialog izin kamera.

![Bukti instalasi HIMAFACE berhasil](screenshot/00-instalasi.png)

## 3. Akun & Peran

| Peran | Cara mendaftar | Cara masuk | Yang bisa dilakukan |
| ----- | -------------- | ---------- | ------------------- |
| Admin | Tidak ada pendaftaran — akun sudah disediakan | Login email + password, lalu pilih **Admin** | Menambah kegiatan, membuka/menutup sesi presensi, memantau kehadiran, **catat kehadiran manual (absen langsung saat bertemu/rapat)**, ekspor Excel/PDF, melihat rekap, melihat daftar anggota |
| Anggota | Tidak ada pendaftaran — akun sudah disediakan admin | Login email + password, lalu pilih **Anggota** | Melihat kegiatan, presensi dengan wajah + liveness, melihat riwayat kehadiran, perbarui wajah, ubah password |

![Layar login dan pilih peran](screenshot/01-login.png)

---

# BAGIAN A — ADMIN

### 4.1 Kegiatan (tambah kegiatan, buka/tutup sesi)

1. Ketuk tab **Kegiatan** → tombol **+ Tambah kegiatan**.
2. Isi Nama kegiatan, Tanggal, Jam mulai–selesai, Lokasi, dan Deskripsi / Agenda.
3. Ketuk **Simpan**. Kegiatan baru tampil dengan status **BELUM**.
4. Ketuk **Buka sesi** agar anggota dapat melakukan presensi. Status berubah menjadi **DIBUKA**.

![Form tambah kegiatan](screenshot/02-tambah-kegiatan.png)
![Daftar kegiatan status BELUM](screenshot/03-kegiatan-belum.png)
![Sesi dibuka](screenshot/04-sesi-dibuka.png)

### 4.2 Presensi (memantau kehadiran, catat kehadiran manual, ekspor Excel/PDF)

1. Ketuk tab **Presensi** dan pilih chip nama kegiatan.
2. Pada layar ini tersedia tombol **Ekspor Excel** dan **Ekspor PDF** untuk mengunduh laporan kehadiran.
3. **Catatan Hadir / Presensi Manual oleh Admin:** fitur **+ Catat kehadiran** digunakan untuk **presensi manual — diabsen langsung oleh admin**, misalnya saat **bertemu atau rapat langsung** bersama anggota.
   - Pastikan status sesi kegiatan adalah **Sesi dibuka**.
   - Ketuk tombol **+ Catat kehadiran**.
   - Cari nama/email anggota pada kolom **Cari anggota**, pilih anggota tersebut.
   - Pilih **Status Kehadiran**: **Hadir**, **Terlambat**, atau **Izin**.
   - Ketuk **Simpan Kehadiran**.

![Layar Presensi Admin](screenshot/05-presensi-admin.png)
![Modal Catat Kehadiran Manual](screenshot/05b-catat-kehadiran.png)

### 4.3 Anggota (melihat daftar anggota)

1. Ketuk tab **Anggota** untuk melihat seluruh daftar anggota, email, peran, dan status data wajah.

![Daftar anggota](screenshot/06-anggota.png)

### 4.4 Rekap (melihat rekapitulasi kehadiran)

1. Ketuk tab **Rekap** untuk melihat statistik dan ringkasan kehadiran anggota pada seluruh kegiatan.

![Halaman Rekap Admin](screenshot/06b-rekap-admin.png)

### 4.5 Profil Admin (keluar dari akun)

1. Ketuk tab **Profil** untuk melihat informasi akun admin (Nama, Email, Jabatan, Departemen).
2. Ketuk **Keluar dari akun** untuk kembali ke layar login.

![Profil admin](screenshot/07-profil-admin.png)

---

# BAGIAN B — ANGGOTA

### 4.6 Beranda

1. Setelah login sebagai **Anggota**, layar Beranda menampilkan sapaan nama, ringkasan **Hadir / Tidak hadir**, **Kegiatan hari ini**, dan tombol **PRESENSI**.

![Beranda anggota](screenshot/08-beranda.png)

### 4.7 Kegiatan

1. Ketuk tab **Kegiatan** untuk melihat daftar kegiatan, lalu ketuk salah satu kartu untuk membuka **Detail Kegiatan** dan tombol **PRESENSI SEKARANG**.

![Daftar kegiatan anggota](screenshot/09-kegiatan-anggota.png)
![Detail kegiatan](screenshot/10-detail-kegiatan.png)

### 4.8 Presensi dengan Liveness (Fitur AI)

1. Ketuk **PRESENSI SEKARANG** → pilih **While using the app** bila izin kamera diminta.
2. Tahap **Sesi valid** memastikan sesi dibuka.
3. Tahap **Liveness**: arahkan wajah ke kamera dalam bingkai oval dan kedipkan mata hingga mencapai **20/20 frame**.
4. Tahap **Cocokkan wajah**: hadapkan wajah lurus hingga **Sampel wajah tertangkap: 3/3** dan muncul **"Wajah cocok! Mencatat kehadiran..."**.

![Izin kamera](screenshot/11-presensi-izin-kamera.png)
![Tahap Liveness](screenshot/12-presensi-liveness.png)
![Tahap Cocokkan wajah](screenshot/13-presensi-cocokkan.png)
![Presensi tercatat](screenshot/14-presensi-tercatat.png)

### 4.9 Riwayat

1. Ketuk tab **Riwayat** untuk melihat daftar kehadiran kegiatan dengan status **Hadir** atau **Tidak hadir**.

![Riwayat presensi](screenshot/15-riwayat.png)

### 4.10 Profil Anggota (perbarui wajah, ubah password, keluar)

1. Ketuk tab **Profil** untuk melihat status **Data wajah: Terdaftar**.
2. Ketuk **Perbarui wajah** untuk melakukan pemindaian ulang geometri wajah dan liveness.
3. Ketuk **Ubah password** untuk mengganti kata sandi akun (pastikan Password baru dan Konfirmasi password baru sama).
4. Ketuk **Keluar** untuk kembali ke layar login.

![Profil anggota](screenshot/16-profil-anggota.png)
![Daftar / Perbarui wajah](screenshot/16b-perbarui-wajah.png)
![Ubah password](screenshot/16c-ubah-password.png)

## 5. Troubleshooting

| Gejala | Penyebab | Perbaikan |
| ------ | -------- | --------- |
| Password tidak cocok saat Ubah Password | Konfirmasi password baru belum sama | Samakan isian **Password baru** dan **Konfirmasi password baru**, lalu ketuk **Simpan Password** |
| Tombol **+ Catat kehadiran** nonaktif | Sesi kegiatan masih ditutup | Ketuk **Buka sesi** terlebih dahulu |
| Bilah liveness tidak bertambah | Wajah kurang jelas / tidak berkedip | Posisikan wajah lurus di dalam bingkai oval dengan cahaya cukup lalu kedipkan mata secara alami |

## 6. FAQ

- **Kapan fitur Catat Kehadiran Manual digunakan?** Saat admin melakukan absen langsung kepada anggota (misalnya ketika bertemu atau rapat langsung), dengan pilihan status **Hadir**, **Terlambat**, atau **Izin**.
- **Apakah perlu mendaftar akun sendiri?** Tidak. Akun sudah disediakan; pengguna hanya perlu login.

## 7. Changelog

| Versi | Tanggal | Perubahan |
| ----- | ------- | --------- |
| 1.0.0 | 17 Des 2026 | Rilis awal **HIMAFACE** oleh Kelas 5 C Kelompok 3. |
