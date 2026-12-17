# User Guide — HIMAFACE (HIMAFOR Attendance System)

Versi: 1.0.0
Tanggal: 17 Desember 2026
Kelompok: Kelas C Kelompok 3
Anggota: [isi — nama + NIM tiap anggota]
Mata Kuliah: Pemrograman Mobile I
Dosen: Mohamad Firdaus, M.Kom
Universitas Islam Negeri Siber Syekh Nurjati Cirebon

> Panduan ini ditulis dari APK **HIMAFACE** versi **1.0.0**. Bila versi aplikasi berubah,
> periksa kembali langkah dan screenshot di bawah — jangan mengikuti panduan
> dari versi lama. Screenshot di panduan ini diambil dari APK di perangkat **Tecno Camon 50 Pro**,
> bukan dari mockup.
>
> Alur panduan ini SAMA dengan alur video demo (`docs/skrip-video-demo.md`):
> admin menambah kegiatan dan membuka sesi → admin pantau presensi, catat kehadiran manual & ekspor Excel/PDF → admin cek daftar anggota & rekap → anggota login → anggota presensi dengan liveness AI → anggota cek riwayat & profil (perbarui wajah & ubah password). Nomor bagian panduan dirujuk di setiap adegan skrip video.

## Daftar Isi

1. Pengantar
2. Cara Instalasi
3. Akun & Peran
4. Panduan per Fitur
   - Bagian A — Admin
     - 4.1 Kegiatan (tambah kegiatan, buka/tutup sesi)
     - 4.2 Presensi (memantau kehadiran, catat kehadiran manual, ekspor Excel/PDF)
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

**HIMAFACE (HIMAFOR Attendance System)** adalah aplikasi presensi kegiatan berbasis mobile untuk organisasi HIMAFOR. Admin membuat kegiatan lalu membuka sesi presensinya, memantau kehadiran secara *real-time*, mencatat kehadiran manual bila diperlukan, serta melihat dan mengekspor rekap kehadiran (Excel/PDF). Anggota yang sudah memiliki akun cukup masuk (*login*), memilih kegiatan yang sedang dibuka, lalu melakukan presensi dengan wajah. Sebelum wajah dicocokkan, aplikasi memeriksa *liveness* — anggota diminta mengedipkan mata di depan kamera — supaya presensi tidak bisa dilakukan memakai foto. Anggota juga dapat memperbarui data wajah dan mengubah password pada menu Profil.

Pengguna panduan ini: admin (pengelola kegiatan) dan anggota/pengurus HIMAFOR (peserta kegiatan).

Yang TIDAK ada di aplikasi ini: pendaftaran akun mandiri. Data pengguna sudah disediakan; pengguna hanya login.

## 2. Cara Instalasi

Aplikasi **HIMAFACE** dipasang pada perangkat Android menggunakan file installer `.apk` yang telah disediakan (tidak melalui Play Store).

### Langkah Instalasi di HP Android (Tecno Camon 50 Pro)

1. Unduh atau salin file installer **HIMAFACE** (`.apk`) ke penyimpanan internal HP **Tecno Camon 50 Pro**.
2. Buka aplikasi **Pengelola File (File Manager)** di HP, masuk ke folder tempat file `.apk` tersimpan (biasanya folder **Download**), lalu ketuk file `himaface-v1.0.0.apk`.
3. Bila muncul peringatan keamanan *"Demi keamanan, ponsel Anda tidak diizinkan menginstal aplikasi yang tidak dikenal dari sumber ini"*, ketuk **Setelan (Settings)**, aktifkan tombol **Izinkan dari sumber ini**, lalu tekan tombol kembali.
4. Ketuk **Instal (Install)** pada jendela konfirmasi pemasangan dan tunggu hingga proses instalasi selesai.
5. Setelah muncul keterangan *"Aplikasi terinstal"*, ketuk **Buka (Open)** untuk menjalankan **HIMAFACE** (atau buka dari ikon **HIMAFACE** di layar utama).
6. Saat pertama kali membuka layar **Presensi** atau **Perbarui wajah**, sistem Android akan menampilkan kotak permintaan izin kamera (*"Allow HIMAFACE to take pictures and record video?"*) — pilih **While using the app** agar kamera depan dapat digunakan untuk verifikasi wajah dan *Liveness AI*.

- **Nama Aplikasi:** HIMAFACE (`HIMAFOR Attendance System`)
- **File APK:** `himaface-v1.0.0.apk`
- **Versi:** `1.0.0`
- **Perangkat yang diuji:** HP Android **Tecno Camon 50 Pro**
- **Persyaratan Perangkat:** Android dengan kamera depan berfungsi dan koneksi internet aktif

## 3. Akun & Peran

Aplikasi punya dua peran, ditentukan oleh data akun (bukan oleh pengguna):

| Peran | Cara mendaftar | Cara masuk | Yang bisa dilakukan |
| ----- | -------------- | ---------- | ------------------- |
| Admin | Tidak ada pendaftaran — akun sudah disediakan | Login email + password | Menambah kegiatan, membuka/menutup sesi presensi, memantau kehadiran, catat kehadiran manual, ekspor Excel/PDF, melihat rekap, melihat daftar anggota |
| Anggota (tampil sebagai "Anggota" atau "Pengurus" di daftar) | Tidak ada pendaftaran — akun sudah disediakan admin/pengelola | Login email + password | Melihat kegiatan, presensi dengan wajah + liveness, melihat riwayat kehadiran, memperbarui wajah, mengubah password |

Setelah login, admin diarahkan ke tab **Presensi** (pojok kanan atas tertulis badge "Admin"), sedangkan anggota diarahkan ke **Beranda** (badge "Anggota").

### Masuk (login)

1. Buka aplikasi **HIMAFACE** — layar "HIMAFOR — Attendance System" tampil dengan kolom Email dan Password.
2. Ketuk kolom Email, lalu isi email akun.
3. Ketuk kolom Password, lalu isi password. Ketuk ikon mata di kanan kolom untuk menampilkan/menyembunyikan password.
4. Ketuk tombol **Login**.
5. Atau ketuk **Login dengan Google** untuk masuk memakai akun Google.

Apa yang terlihat: admin masuk ke layar dengan bilah tab bawah Presensi, Kegiatan, Anggota, Rekap, Profil. Anggota masuk ke Beranda dengan sapaan "Halo, [nama]" dan bilah tab Beranda, Kegiatan, Riwayat, Profil.

Bila gagal: lihat Bagian 5 Troubleshooting.

![Layar login](screenshot/01-login.png)

> Perhatian: tulisan "Lupa password? Hubungi admin." di bawah tombol login adalah
> petunjuk teks — aplikasi tidak menyediakan reset password sendiri. Bila lupa
> password, hubungi admin. Jangan menulisnya sebagai fitur.
> Jangan menaruh password di dokumen, screenshot, atau video apa pun.

## 4. Panduan per Fitur

Setiap panduan mengikuti pola yang sama: tujuan fitur, prasyarat, langkah bernomor (satu aksi per langkah), apa yang terlihat di layar, dan apa yang dilakukan bila gagal.

---

# BAGIAN A — ADMIN

### 4.1 Kegiatan (tambah kegiatan, buka/tutup sesi)

Tujuan fitur: membuat kegiatan baru dan membuka sesi presensinya supaya anggota bisa presensi.

Prasyarat: sudah login sebagai admin.

1. Ketuk tab **Kegiatan** di bilah bawah (ikon kalender). Layar menampilkan tombol biru "+ Tambah kegiatan" dan daftar kegiatan (tertulis "Daftar kegiatan" dengan jumlahnya di kanan).
2. Ketuk tombol "+ Tambah kegiatan". Muncul jendela "Tambah Kegiatan" dengan lima isian: Nama kegiatan, Tanggal, Jam mulai–selesai, Lokasi, Deskripsi / Agenda.
3. Ketuk kolom "Nama kegiatan", lalu ketik nama kegiatan (contoh: `it fair`).
4. Ketuk kolom "Tanggal". Kalender bulan berjalan tampil; ketuk tanggal kegiatan (contoh: 17 Des 2026). Kolom Tanggal terisi.
5. Ketuk kolom "Jam mulai–selesai". Muncul pemilih "Jam Mulai": geser jam dan menit, lalu ketuk "Pilih". (Ketuk "Batal" untuk membatalkan.) Contoh: 15:00.
6. Pemilih "Jam Selesai" muncul berikutnya: geser jam dan menit, lalu ketuk "Pilih". Contoh: 17:00. Kolom terisi "15:00 – 17:00".
7. Ketuk kolom "Lokasi", lalu ketik lokasi (contoh: `gmeet`).
8. Ketuk kolom "Deskripsi / Agenda", lalu ketik agenda (contoh: `rapat perdana`).
9. Ketuk tombol "Simpan" di bawah jendela.

Apa yang terlihat: jendela tertutup dan kegiatan baru muncul di "Daftar kegiatan" dengan badge **BELUM** (kuning) dan tombol "Buka sesi". Jumlah kegiatan di kanan "Daftar kegiatan" bertambah.

![Form tambah kegiatan](screenshot/02-tambah-kegiatan.png)
![Kegiatan baru berstatus BELUM](screenshot/03-kegiatan-belum.png)

Membuka sesi presensi:

10. Pada kartu kegiatan baru, ketuk tombol "Buka sesi".
11. Badge berubah menjadi **DIBUKA** (hijau) dan tombol berubah menjadi "Tutup sesi". Anggota kini bisa presensi untuk kegiatan ini.

![Sesi dibuka](screenshot/04-sesi-dibuka.png)

Menutup sesi: ketuk "Tutup sesi" pada kartu kegiatan bila presensi sudah selesai. Kegiatan yang sudah selesai berbadge **SELESAI** dan punya tombol "Lihat rekap".

Catatan: kartu kegiatan juga punya ikon pensil (ubah) dan ikon tempat sampah (hapus) di kanan atas. Keduanya tidak dijalankan di skenario demo utama — [isi bila sudah dicoba di APK].

Bila gagal: (a) tombol "Simpan" tidak menyimpan atau muncul pesan — periksa bahwa semua isian sudah terisi lalu ulangi; (b) daftar kegiatan kosong — belum ada kegiatan yang dibuat.

### 4.2 Presensi (memantau kehadiran, catat kehadiran manual, ekspor Excel/PDF)

Tujuan fitur: melihat kegiatan yang sedang dipilih, status sesinya, memantau siapa saja anggota yang sudah hadir, mencatat kehadiran manual (bila perangkat anggota berkendala), serta mengekspor daftar kehadiran ke format Excel dan PDF.

Prasyarat: login sebagai admin; ada kegiatan dengan sesi yang dibuka.

1. Ketuk tab **Presensi** di bilah bawah (ikon papan). Layar "Pilih kegiatan" tampil dengan deretan chip nama kegiatan di bagian atas.
2. Ketuk salah satu chip untuk memilih kegiatan. Kartu biru gelap berisi nama kegiatan, tanggal dan jam, lokasi, dan badge "Sesi dibuka" atau "Sesi ditutup" di kanan atas.
3. Gunakan tombol putih di kartu: "Buka sesi" (bila sesi ditutup) atau "Tutup sesi" (bila sesi dibuka).
4. Baca seksi "Kehadiran anggota" di bawah. Tiap baris berisi nama anggota, waktu presensi, dan badge **Hadir**. Jumlah anggota hadir tertulis di kanan judul seksi. Bila belum ada yang presensi, tampil teks "Belum ada yang hadir — Kehadiran anggota akan muncul di sini secara real-time."

**Mencatat kehadiran secara manual (`+ Catat kehadiran`):**

5. Pastikan status sesi kegiatan adalah **Sesi dibuka** (tombol "+ Catat kehadiran" aktif berwarna biru; saat sesi ditutup tombol ini nonaktif/abu-abu).
6. Ketuk tombol "+ Catat kehadiran". Muncul daftar/pilihan anggota yang belum hadir pada kegiatan tersebut.
7. Pilih nama anggota yang ingin dicatat kehadirannya, lalu konfirmasi penyimpanan.

Apa yang terlihat: nama anggota tersebut langsung masuk ke daftar "Kehadiran anggota" dengan badge **Hadir**, dan angka jumlah kehadiran di kanan judul seksi bertambah satu.

![Catat kehadiran manual](screenshot/05b-catat-kehadiran.png)

**Mengekspor laporan kehadiran (`Ekspor Excel` dan `Ekspor PDF`):**

8. Pada layar **Presensi** untuk kegiatan yang dipilih, ketuk tombol "Ekspor Excel". Tunggu proses pembuatan file selesai, lalu pilih lokasi simpan atau aplikasi pembuka/berbagi file spreadsheet (`.xlsx`).
9. Ketuk tombol "Ekspor PDF". Tunggu proses pembuatan file selesai, lalu pilih lokasi simpan atau penampil dokumen PDF (`.pdf`).

Apa yang terlihat: file rekap kehadiran kegiatan dalam format Excel (`.xlsx`) dan PDF (`.pdf`) berhasil dibuat dan dapat dibuka/dibagikan dari perangkat.

![Presensi admin, sesi dibuka, ekspor & kehadiran](screenshot/05-presensi-admin.png)

Bila gagal: (a) tombol "+ Catat kehadiran" abu-abu — sesi kegiatan sedang ditutup, buka sesi terlebih dahulu; (b) ekspor Excel/PDF gagal menyimpan — pastikan izin penyimpanan perangkat diizinkan atau coba ulangi setelah beberapa detik.

### 4.3 Anggota (melihat daftar anggota)

Tujuan fitur: melihat siapa saja yang terdaftar dan apakah data wajahnya sudah ada.

1. Ketuk tab **Anggota** di bilah bawah (ikon dua orang). Layar menampilkan tombol "Tambah anggota", kolom "Cari anggota" (nama atau email), dan "Daftar anggota".
2. Tunggu tulisan "Memuat anggota..." hilang; daftar anggota tampil.
3. Baca tiap kartu: nama, email, peran (Pengurus / Anggota) di kiri bawah, dan status **Wajah** di kanan bawah (contoh: "Belum" atau "Terverifikasi").
4. Ketik di kolom "Cari anggota" untuk menyaring daftar.

Catatan: anggota TIDAK mendaftar sendiri. Tombol "Tambah anggota", ikon pensil, dan ikon tempat sampah ada di layar ini tetapi tidak dijalankan di skenario demo utama — [isi bila sudah dicoba di APK].

![Daftar anggota](screenshot/06-anggota.png)

Bila gagal: daftar tetap "Memuat anggota..." — periksa koneksi internet lalu buka ulang tab.

### 4.4 Rekap (melihat rekapitulasi kehadiran)

Tujuan fitur: melihat ringkasan dan statistik kehadiran anggota di seluruh kegiatan HIMAFOR.

Prasyarat: login sebagai admin.

1. Ketuk tab **Rekap** (ikon grafik batang) di bilah navigasi bawah admin.
2. Tunggu data rekapitulasi termuat. Layar menampilkan ringkasan statistik kehadiran per kegiatan atau per anggota (jumlah kegiatan, total hadir, dan persentase kehadiran).
3. Geser layar ke bawah atau gunakan filter/pilihan kegiatan atau periode yang tersedia untuk memeriksa detail rekap masing-masing agenda.

Apa yang terlihat: data rekapitulasi kehadiran tampil sesuai dengan catatan presensi yang masuk dari tab Presensi maupun presensi mandiri anggota.

![Halaman Rekap Admin](screenshot/06b-rekap-admin.png)

Bila gagal: data rekap masih kosong atau menampilkan 0 — pastikan sudah ada kegiatan yang memiliki catatan kehadiran dan periksa koneksi internet.

### 4.5 Profil Admin (keluar dari akun)

1. Ketuk tab **Profil** (ikon orang) di bilah bawah. Layar "Profil admin" tampil: nama, email, badge "Admin", dan kartu "Informasi akun" berisi Jabatan dan Departemen.
2. Ketuk "Keluar dari akun" (merah, di kiri bawah kartu).
3. Aplikasi kembali ke layar login.

![Profil admin](screenshot/07-profil-admin.png)

---

# BAGIAN B — ANGGOTA

Prasyarat bagian ini: admin sudah menambah kegiatan dan membuka sesinya (Bagian 4.1); anggota sudah login (Bagian 3); data wajah anggota sudah tersedia (di Profil tertulis "Terverifikasi").

### 4.6 Beranda

Tujuan fitur: ringkasan kehadiran dan pintu cepat ke kegiatan hari ini.

1. Setelah login, Beranda tampil: sapaan "Halo, [nama]" dan badge "Anggota".
2. Baca kartu "Kehadiran": angka **Hadir** (hijau muda) dan **Tidak hadir** (abu-abu).
3. Baca seksi "Kegiatan hari ini": nama kegiatan, tanggal dan jam, dan tombol **PRESENSI**.
4. Baca seksi "Kegiatan mendatang". Bila kosong tampil "Belum ada kegiatan mendatang."

Apa yang terlihat saat sesi belum dibuka admin: tulisan "Belum ada kegiatan yang tersedia" dan tombol PRESENSI berwarna pudar (tidak bisa diketuk). Begitu admin membuka sesi, kegiatan muncul dan tombol PRESENSI aktif (biru tua).

![Beranda dengan kegiatan hari ini](screenshot/08-beranda.png)

Bila gagal: tombol PRESENSI pudar → lihat Bagian 5.

### 4.7 Kegiatan

Tujuan fitur: melihat semua kegiatan dan membuka detailnya sebelum presensi.

1. Ketuk tab **Kegiatan** di bilah bawah. Layar "Kegiatan" tampil dengan tiga filter: "Semua", "Hari ini", "Selesai".
2. Ketuk filter yang diinginkan. Daftar mengikuti filter.
3. Baca tiap kartu: nama kegiatan, tanggal, jam, dan status di bawahnya (mis. "Selesai", atau status Dibuka untuk kegiatan yang sedang berjalan).
4. Ketuk satu kartu untuk membuka "Detail Kegiatan". Layar menampilkan badge status ("Dibuka"), nama kegiatan, tanggal, jam, lokasi, "Agenda", dan "Status presensi".
5. Bila sesi dibuka, tombol **PRESENSI SEKARANG** muncul di bawah. Ketuk untuk memulai presensi (lanjut ke 4.8).
6. Ketuk panah kembali (←) di kiri atas untuk kembali ke daftar.

![Daftar kegiatan](screenshot/09-kegiatan-anggota.png)
![Detail kegiatan](screenshot/10-detail-kegiatan.png)

Bila gagal: tombol PRESENSI SEKARANG tidak ada → sesi kegiatan itu belum dibuka atau sudah ditutup (lihat Bagian 5).

### 4.8 Presensi dengan Liveness (Fitur AI)

Tujuan fitur: mencatat kehadiran anggota dengan memastikan (1) sesi memang dibuka, (2) orang di depan kamera hidup (*liveness*, lewat kedipan mata berbasis 20 frame EAR), dan (3) wajahnya cocok dengan data wajah anggota.

Prasyarat: sesi kegiatan dibuka admin; data wajah anggota sudah "Terverifikasi" (cek di Profil); wajah terlihat jelas dan pencahayaan cukup; izin kamera diberikan.

Layar Presensi punya tiga tahap di bagian atas: **Sesi valid → Liveness → Cocokkan wajah**. Tahap yang sedang jalan berwarna biru tua; tahap selesai berwarna hijau dengan tanda centang.

**Tahap 1 — Sesi valid**

1. Dari Detail Kegiatan, ketuk "PRESENSI SEKARANG" (atau tombol PRESENSI di Beranda). Layar "Presensi" tampil dengan nama kegiatan di bawah judul.
2. Bila muncul kotak izin kamera, ketuk "While using the app" (atau "Only this time").
3. Tunggu tulisan "Memvalidasi sesi presensi...". Layar menampilkan bingkai oval putus-putus dengan teks "Izinkan akses kamera untuk mulai deteksi wajah." hingga kamera menyala.

Apa yang terlihat: tahap "Sesi valid" berubah hijau bercentang; kamera menyala dalam bingkai oval.

**Tahap 2 — Liveness (kedip mata)**

4. Arahkan wajah ke kamera dan posisikan di dalam bingkai oval. Kotak instruksi tertulis "Arahkan wajah ke kamera dan kedipkan mata".
5. Kedipkan mata secara alami. Perhatikan teks di bawah bingkai: "EAR [angka] · [n]/20 frame" dan bilah kemajuan hijau yang terisi seiring frame yang terbaca. (EAR = ukuran seberapa terbuka mata; angkanya turun saat mata menutup.)
6. Teks kecil di bawah menyatakan "Model TFLite siap untuk verifikasi liveness." — artinya model AI liveness sudah siap di perangkat.
7. Tunggu bilah penuh (20/20 frame). Teks hasil tampil, contoh: "Skor live: 65.2% - Status: LIVE (Melanjutkan...)".

Apa yang terlihat: tahap "Liveness" berubah hijau bercentang dan tahap "Cocokkan wajah" menjadi biru tua.

**Tahap 3 — Cocokkan wajah**

8. Hadapkan wajah lurus ke kamera. Kotak instruksi tertulis "Hadapkan wajah lurus ke kamera untuk pencocokan...", dan di bawahnya "Pastikan pencahayaan cukup dan wajah terlihat jelas."
9. Tunggu teks "Sampel wajah tertangkap: [n]/3" mencapai 3/3. Jangan menggerakkan kepala berlebihan.
10. Tunggu pesan "Wajah cocok! Mencatat kehadiran...".

**Hasil**

11. Layar "Presensi tercatat" tampil dengan tanda centang hijau dan rincian: Kegiatan, Waktu (contoh: 00.19 WIB), dan Metode ("Wajah + liveness").
12. Ketuk tombol "Selesai". Aplikasi kembali ke Beranda.

Apa yang terlihat di Beranda: tombol berubah menjadi **SUDAH PRESENSI** (hijau tosca) dan angka "Hadir" di kartu Kehadiran bertambah satu (mis. 9 → 10). Admin melihat nama anggota muncul di seksi "Kehadiran anggota" pada tab Presensi.

![Tahap Sesi valid + izin kamera](screenshot/11-presensi-izin-kamera.png)
![Tahap Liveness (kedip mata)](screenshot/12-presensi-liveness.png)
![Tahap Cocokkan wajah](screenshot/13-presensi-cocokkan.png)
![Presensi tercatat](screenshot/14-presensi-tercatat.png)

Bila gagal: (a) kamera tidak menyala / hanya tulisan "Izinkan akses kamera..." — izin kamera belum diberikan; (b) bilah liveness tidak bertambah — wajah belum terdeteksi atau mata tidak berkedip; (c) wajah tidak cocok — pastikan pencahayaan terang dan wajah lurus tanpa masker. Perbaikan lengkap: lihat Bagian 5.

### 4.9 Riwayat

Tujuan fitur: melihat daftar kehadiran per kegiatan.

1. Ketuk tab **Riwayat** (ikon jam) di bilah bawah. Layar "Riwayat presensi" tampil dengan filter "Semua", "Hadir", "Tidak hadir".
2. Ketuk filter yang diinginkan.
3. Baca tiap baris: nama kegiatan, tanggal, dan badge status di kanan — **Hadir** (hijau) atau **Tidak hadir** (abu-abu).
4. Geser ke atas untuk melihat riwayat lebih lama. Kegiatan yang baru dipresensi muncul sebagai "Hadir".

![Riwayat presensi](screenshot/15-riwayat.png)

Bila gagal: daftar kosong — belum ada presensi pada filter itu (coba filter "Semua").

### 4.10 Profil Anggota (perbarui wajah, ubah password, keluar)

Tujuan fitur: memeriksa status data biometrik wajah, memperbarui rekaman sampel wajah, mengganti kata sandi akun, dan keluar dari aplikasi.

Prasyarat: login sebagai anggota; untuk pembaruan wajah diperlukan izin kamera dan pencahayaan cukup.

1. Ketuk tab **Profil** (ikon orang) di bilah bawah. Layar "Profil" menampilkan nama, email, dan kartu "Data wajah" dengan badge "Terverifikasi".

**Memperbarui data wajah (`Perbarui wajah`):**

2. Ketuk tombol "Perbarui wajah". Layar pemindaian kamera terbuka dengan bingkai panduan wajah.
3. Posisikan wajah lurus menghadap kamera dengan pencahayaan merata, lalu ikuti instruksi perekaman sampel wajah hingga selesai dan tersimpan.

Apa yang terlihat: sistem menampilkan notifikasi berhasil dan kembali ke layar **Profil** dengan badge status **Terverifikasi** tetap aktif.

![Perbarui wajah](screenshot/16b-perbarui-wajah.png)

**Mengubah kata sandi (`Ubah password`):**

4. Pada layar **Profil**, ketuk tombol "Ubah password". Muncul form/modal penggantian kata sandi.
5. Isi kolom kata sandi baru (serta konfirmasi kata sandi bila diminta), lalu ketuk tombol simpan/konfirmasi.

Apa yang terlihat: muncul pemberitahuan bahwa password berhasil diperbarui dan kembali ke halaman **Profil**.

![Ubah password](screenshot/16c-ubah-password.png)

**Keluar dari akun (`Keluar`):**

6. Ketuk tombol "Keluar" di bagian bawah layar Profil.
7. Aplikasi kembali ke layar login.

![Profil anggota](screenshot/16-profil-anggota.png)

Bila gagal: (a) pembaruan wajah gagal menangkap sampel — pastikan wajah tidak tertutup aksesori dan cahaya ruangan cukup terang; (b) ubah password ditolak — pastikan panjang password baru memenuhi ketentuan minimal sistem dan kolom konfirmasi sama persis.

## 5. Troubleshooting

Pola tiap item: gejala → penyebab → perbaikan. Item bertanda "belum teruji" adalah skenario error yang belum dipicu saat perekaman — ganti dengan pesan error persis bila sudah diuji di APK. Jangan tambahkan item yang tidak pernah terjadi.

| Gejala | Penyebab yang paling mungkin | Perbaikan |
| ------ | ---------------------------- | --------- |
| Login gagal | Email/password salah ketik; akun belum terdaftar | Periksa ejaan email dan password; bila akun memang belum ada, hubungi admin (tidak ada pendaftaran mandiri). Pesan error persisnya: [isi — belum diamati] — belum teruji |
| Tombol "Lupa password?" tidak mereset password | Layar login hanya menampilkan petunjuk "Lupa password? Hubungi admin." | Hubungi admin untuk reset password. Bukan fitur aplikasi |
| Beranda: "Belum ada kegiatan yang tersedia" dan tombol PRESENSI pudar | Admin belum membuka sesi, atau kegiatan bukan untuk hari ini | Minta admin membuka sesi (Bagian 4.1 langkah 10). Kegiatan muncul dan tombol aktif setelah sesi dibuka |
| Tombol PRESENSI SEKARANG tidak ada di Detail Kegiatan | Sesi kegiatan ditutup atau kegiatan sudah selesai | Hubungi admin untuk membuka sesi |
| Tombol "+ Catat kehadiran" di tab Presensi admin berwarna abu-abu | Sesi kegiatan saat ini masih dalam status "Sesi ditutup" | Ketuk tombol "Buka sesi" terlebih dahulu agar "+ Catat kehadiran" menjadi aktif |
| Layar Presensi hanya menampilkan "Izinkan akses kamera untuk mulai deteksi wajah." | Izin kamera belum diberikan atau ditolak ("Don't allow") | Ketuk "While using the app" saat ditanya. Bila sudah ditolak, aktifkan izin Kamera lewat Pengaturan aplikasi di HP **Tecno Camon 50 Pro** — belum teruji |
| Bilah liveness ("EAR … n/20 frame") tidak bertambah | Wajah tidak terdeteksi (terlalu jauh/gelap/miring) atau mata tidak berkedip | Posisikan wajah penuh di dalam bingkai oval, cari cahaya cukup, kedipkan mata secara alami — belum teruji |
| Wajah tidak cocok pada tahap "Cocokkan wajah" | Data wajah belum terdaftar atau berbeda dengan kondisi sekarang (cahaya, masker, dll.) | Hadapkan wajah lurus, lepas penghalang wajah, lalu ulangi; bila terus gagal, ketuk "Perbarui wajah" di Profil — belum teruji; pesan gagal persisnya belum diamati |
| Status "Wajah: Belum" pada daftar anggota (tampilan admin) | Data wajah anggota itu belum didaftarkan | Anggota terkait perlu login lalu melakukan perekaman wajah melalui menu Profil → Perbarui wajah |
| Tab Presensi admin menampilkan "Belum ada yang hadir" | Belum ada anggota yang presensi pada kegiatan itu | Bukan error. Anggota baru muncul setelah presensi berhasil atau dicatat manual lewat "+ Catat kehadiran" |
| Tombol berubah "SUDAH PRESENSI" dan tidak bisa diketuk lagi | Presensi untuk kegiatan itu sudah tercatat | Normal — satu presensi per kegiatan. Cek di tab Riwayat |

## 6. FAQ

- **Apakah perlu mendaftar akun?** Tidak. Akun sudah disediakan; pengguna hanya login.
- **Siapa saja yang bisa memakai aplikasi ini?** Dua peran: admin (membuat kegiatan, membuka/menutup sesi, memantau kehadiran, catat kehadiran manual, melihat & mengekspor rekap) dan anggota/pengurus (presensi, melihat riwayat, perbarui wajah, ubah password). Peran ditentukan oleh akun, lalu aplikasi mengarahkan ke layar yang sesuai setelah login.
- **Kapan saya bisa presensi?** Hanya saat admin sudah membuka sesi kegiatan itu. Sebelum sesi dibuka, tombol PRESENSI pudar.
- **Kenapa harus berkedip?** Itu tahap *liveness*: aplikasi memeriksa bahwa yang menghadap kamera adalah orang yang hidup (lewat pembacaan keterbukaan mata/EAR pada 20 frame), bukan foto. Setelah itu baru wajah dicocokkan.
- **Apakah bisa presensi dua kali untuk kegiatan yang sama?** Tidak — setelah berhasil, tombol berubah menjadi "SUDAH PRESENSI".
- **Bagaimana jika kamera anggota bermasalah saat kegiatan berlangsung?** Admin dapat mencatat kehadiran anggota tersebut secara manual melalui tab Presensi → ketuk "+ Catat kehadiran" (selama sesi kegiatan berstatus dibuka).
- **Apakah aplikasi butuh internet?** Ya, untuk login, mengambil daftar kegiatan, mencatat presensi, memuat rekap, dan ekspor laporan. Model *liveness* berjalan langsung di perangkat, namun pencatatan hasil presensi tetap memerlukan koneksi internet.
- **Di mana data saya disimpan?** Data disimpan di server aplikasi **HIMAFACE** dan dihubungkan lewat akun masing-masing pengguna.
- **Bagaimana cara memperbarui aplikasi?** Unduh dan instal file APK versi baru di perangkat Android. Belum tersedia fitur pembaruan otomatis di dalam aplikasi.

## 7. Changelog

| Versi | Tanggal | Perubahan |
| ----- | ------- | --------- |
| 1.0.0 | 17 Des 2026 | Rilis awal **HIMAFACE**: login multi-peran (Admin & Anggota), kelola kegiatan & buka/tutup sesi, catat kehadiran manual & ekspor Excel/PDF, rekap kehadiran, presensi wajah + liveness AI (20 sampel EAR), perbarui wajah & ubah password. |

> Aturan: setiap build baru (naik versi) wajib memeriksa ulang panduan ini
> — langkah, screenshot, dan changelog diperbarui bersamaan dengan rilis.
