# Skrip Video Demo — HIMAFACE (HIMAFOR Attendance System)

Versi aplikasi: 1.0.0
Tanggal build APK: 17 Desember 2026
Durasi target: ±5 menit 33 detik.
Perangkat rekam: HP Android **Tecno Camon 50 Pro**
Perekam layar: Perekam layar bawaan **Tecno Camon 50 Pro**

> Video mengikuti user guide (`docs/USER-GUIDE.md`) — urutan adegan sama dengan
> urutan panduan, supaya penonton bisa mengikuti panduan sambil menonton.
> Rekam dari APK terbaru (**HIMAFACE v1.0.0**) di perangkat **Tecno Camon 50 Pro**, bukan dari Expo Go: perilaku rilis
> (termasuk liveness dan pencocokan wajah) hanya terlihat di APK.

Alur video: admin login → tutup sesi sebelumnya → tambah kegiatan dan ekspor rekap → buka sesi → anggota login dan melakukan presensi dengan liveness AI → lihat riwayat, memperbarui wajah, dan mengubah password → admin mengecek kehadiran dan mencatat kehadiran manual.

## Checklist sebelum merekam

- [ ] APK yang terinstal adalah hasil build TERBARU (**HIMAFACE v1.0.0**, file `HIMAFACE.apk`)
- [ ] Data yang tampil adalah data REAL dari server, bukan data dummy
- [ ] Akun demo siap: satu akun admin dan satu akun anggota (nama peran saja: Admin & Anggota; JANGAN tulis password)
- [ ] Data wajah akun anggota demo sudah terverifikasi (Profil → "Data wajah: Terverifikasi") dan sudah dicoba presensi sekali sebelum merekam
- [ ] Belum ada kegiatan demo yang sama di daftar (agar kegiatan baru jelas terlihat); siapkan isian: nama, tanggal hari ini, jam, lokasi, agenda
- [ ] Notifikasi HP dimatikan; tidak ada data pribadi di layar
- [ ] Matikan isi-otomatis/pengelola password (pop-up daftar email akun muncul di layar login) atau tutup sebelum merekam — email asli tidak boleh terlihat
- [ ] Daftar anggota (Adegan 6) tidak memperlihatkan email lengkap anggota asli — sensor di editing atau lewati dengan cepat
- [ ] Suara jelas; cahaya wajah cukup untuk adegan liveness & perbarui wajah (wajah anggota demo harus terlihat jelas di kamera depan **Tecno Camon 50 Pro**)
- [ ] Izin kamera aplikasi di-reset agar kotak izin muncul saat adegan presensi (atau jelaskan dengan narasi bila sudah diizinkan)

## Adegan

Kolom "Panduan" merujuk bagian di `docs/USER-GUIDE.md`. Teks dalam [kurung siku] adalah aksi layar, bukan yang diucapkan.

| No | Waktu | Adegan | Narasi (yang diucapkan) | Panduan |
| -- | ----- | ------ | ----------------------- | ------- |
| 1 | 0:00–0:16 | Pembuka | "Assalamualaikum warahmatullahi wabarakatuh. Pada video kali ini, kami akan mendemonstrasikan aplikasi HIMAFACE, yaitu aplikasi presensi digital untuk HIMAFOR yang menggunakan verifikasi wajah." [Buka aplikasi HIMAFACE sampai halaman login terlihat.] | — |
| 2 | 0:16–0:38 | Login admin | "Pertama, kita masuk sebagai admin. Di halaman login, ada kolom email dan password, serta pilihan login menggunakan Google. Di sini kita akan menggunakan akun admin yang sudah tersedia." [Masukkan email dan password akun admin, kemudian login sebagai admin.] | 3 |
| 3 | 0:38–0:50 | Presensi admin dan tutup sesi | "Nah, ini halaman Presensi admin. Kita bisa melihat kegiatan yang sedang berlangsung, status sesi dan siapa saja yang sudah hadir. Selanjutnya kita tutup sesi sebelumnya dan masuk ke menu Kegiatan." [Tampilkan sesi presensi, tutup sesi sebelumnya, lalu buka menu Kegiatan.] | 4.1, 4.2 |
| 4 | 0:50–1:04 | Tambah kegiatan baru | "Untuk membuat kegiatan baru, kita klik tombol Tambah Kegiatan. Di sini admin akan mengisi beberapa data terkait kegiatan yang akan dilaksanakan. Sebagai contoh, kita buat kegiatan baru dengan nama Rapat Lanjutan EVOLFOR." [Klik Tambah Kegiatan dan isi nama kegiatan.] | 4.1 langkah 1–3 |
| 5 | 1:04–1:20 | Isi tanggal dan waktu kegiatan | "Kemudian kita akan tentukan tanggal pelaksanaannya. Setelah tanggalnya diisi, kita atur jam mulai dan jam selesai kegiatan. Untuk contoh ini kita pilih tanggal 17 Desember dengan jam mulai 8 lewat 45 malam dan selesai 9 malam. Jamnya bisa disesuaikan dengan jadwal kegiatan masing-masing." [Pilih tanggal 17 Desember dan atur waktu mulai 20.45 serta selesai 21.00.] | 4.1 langkah 4–6 |
| 6 | 1:20–1:40 | Isi lokasi, agenda, dan simpan kegiatan | "Selanjutnya, kita isi lokasi kegiatannya. Karena rapat ini dilakukan secara online, kita masukkan Google Meet sebagai lokasinya. Kita juga bisa menambahkan deskripsi atau agenda kegiatan seperti open recruitment anggota HIMAFOR. Kalau sudah semuanya diisi, klik Simpan. Kegiatan baru pun muncul di daftar kegiatan." [Isi lokasi dan agenda, lalu klik Simpan.] | 4.1 langkah 7–9 |
| 7 | 1:40–1:45 | Rekap kehadiran | "Di menu Rekap, admin bisa melihat ringkasan hadir, terlambat, tidak hadir, serta persentase kehadiran anggota." [Buka menu Rekap dan tampilkan ringkasan kehadiran.] | 4.4 |
| 8 | 1:45–2:10 | Ekspor Excel dan PDF | "Selain melihat rekap secara langsung, admin juga bisa mengekspor data kehadiran dalam bentuk Excel dan PDF. Di sini kita coba ekspor Excel terlebih dahulu. Setelah file-nya jadi, kita bisa membagikannya atau menyimpannya ke Drive, lalu memilih folder tujuan penyimpanan. Kemudian kita juga bisa ekspor dalam bentuk PDF. Fitur ini memudahkan admin ketika membutuhkan laporan kehadiran berdasarkan kegiatan atau periode tertentu tanpa harus merekap datanya satu per satu." [Tunjukkan proses ekspor Excel, pilihan berbagi atau penyimpanan Drive, kemudian ekspor PDF.] | 4.4 |
| 9 | 2:10–2:23 | Buka sesi presensi dan keluar dari admin | "Sekarang kita bisa kembali ke kegiatan Rapat Lanjutan EVOLFOR. Sesi presensinya masih tertutup, jadi admin membuka sesi terlebih dahulu agar anggota bisa melakukan presensi. Setelah itu kita beralih ke akun anggota." [Buka sesi Rapat Lanjutan EVOLFOR, lalu keluar dari akun admin.] | 4.1 langkah 10–11, 4.5 |
| 10 | 2:23–2:38 | Login anggota dan presensi kegiatan | "Kali ini kita login menggunakan akun anggota. Berbeda dengan admin, di halaman Beranda kita bisa melihat ringkasan kehadiran, kegiatan hari ini dan kegiatan yang akan datang. Kegiatan yang baru saja dibuat admin muncul di sini. Selanjutnya kita klik tombol Presensi." [Login sebagai anggota dan klik Presensi Sekarang pada kegiatan yang aktif.] | 3, 4.6, 4.7 |
| 11 | 2:38–2:55 | Presensi dengan fitur AI (liveness) | "Nah, ini salah satu fitur utama HIMAFACE, yaitu presensi dengan verifikasi wajah. Setelah sesi dinyatakan valid, arahkan wajah ke kamera dan kedipkan mata secara natural. Model liveness membantu mendeteksi keaslian wajah melalui proses pemindaian, termasuk membaca kondisi mata." [Tampilkan validasi sesi dan proses liveness melalui kamera.] | 4.8 |
| 12 | 2:55–3:05 | Pencocokan wajah dan hasil presensi | "Setelah lolos liveness, sistem mengambil tiga sampel untuk mencocokkan wajah yang terdaftar. Wajah cocok, presensi tercatat dan tombol berubah menjadi Sudah Presensi." [Tampilkan pencocokan tiga sampel wajah, hasil presensi, dan perubahan tombol.] | 4.8 |
| 13 | 3:05–3:11 | Riwayat presensi | "Dari tab Kegiatan kita beralih ke Riwayat Presensi. Dua rapat berstatus Hadir. Kita coba filter Hadir lalu kembali." [Buka Riwayat Presensi, pilih filter Hadir, kemudian kembali.] | 4.9 |
| 14 | 3:11–3:15 | Profil anggota | "Di Profil, data wajah berstatus Terdaftar. Kita lihat halaman Ubah Password." [Tampilkan status data wajah di Profil dan buka halaman Ubah Password sebentar.] | 4.10 |
| 15 | 3:15–3:36 | Perbarui data wajah | "Selanjutnya kita pilih Perbarui Wajah, digunakan untuk memindai ulang wajah anggota. Kita posisikan wajah lurus dan kedipkan mata secara natural. Sistem merekam 20 frame dan 5 vektor wajah. Setelah pemindaian selesai, tertulis status LIVE atau Lolos. Lalu kita kembali ke Profil dan status data wajah terdaftar." [Pindai ulang wajah, tampilkan hasil LIVE (Lolos), lalu kembali ke Profil.] | 4.10 |
| 16 | 3:36–4:13 | Ubah password anggota | "Sekarang kita kembali membuka menu Ubah Password untuk mencoba mengganti password akun anggota. Ada tiga kolom yang perlu diisi, yaitu password saat ini, password baru dan konfirmasi password. Pertama, kita masukkan password yang sedang digunakan. Di samping kolom terdapat ikon mata yang bisa digunakan untuk menampilkan atau menyembunyikan karakter. Setelah itu kita isi password baru. Pada bagian ini aplikasi memberikan petunjuk minimal 8 karakter dengan kombinasi huruf dan angka. Selanjutnya kita masukkan kembali password baru di kolom konfirmasi. Kolom ini digunakan untuk memastikan tidak ada kesalahan ketika anggota mengetikkan password. Kalau seluruh kolom sudah terisi, kita tekan tombol Simpan untuk menyimpan perubahan." [Isi tiga kolom pada halaman Ubah Password dan tekan Simpan.] | 4.10 |
| 17 | 4:13–4:35 | Validasi dan berhasil ubah password | "Di sini muncul pesan password yang tidak cocok karena konfirmasi belum sesuai dengan password baru. Kita tekan OK, lalu perbaiki password baru agar sesuai dengan isian konfirmasinya. Setelah itu kita tekan Simpan Password sekali lagi. Kali ini muncul pesan berhasil. Kita tekan OK dan kembali ke Profil." [Tampilkan validasi password tidak cocok, perbaiki isian, simpan kembali, lalu tekan OK.] | 4.10 |
| 18 | 4:35–4:42 | Beranda dan logout anggota | "Kita kembali ke Beranda. Terlihat dua kehadiran, nol tidak hadir dan sudah presensi. Kemudian buka Profil dan pilih Keluar." [Tampilkan Beranda dan keluar dari akun anggota.] | 4.6, 4.10 |
| 19 | 4:42–4:53 | Login admin dan cek kehadiran | "Sekarang kita masuk lagi sebagai admin. Pada halaman Presensi Rapat Lanjutan EVOLFOR, satu anggota yang tadi melakukan presensi wajah sudah tercatat." [Login sebagai admin dan tampilkan daftar kehadiran kegiatan.] | 3, 4.2 |
| 20 | 4:53–5:00 | Catat kehadiran manual | "Kita klik Catat Kehadiran, cari anggota menggunakan nama atau email, pilih status Hadir dari pilihan yang tersedia, lalu simpan kehadiran." [Cari anggota, pilih Hadir dan simpan kehadiran secara manual.] | 4.2 |
| 21 | 5:00–5:09 | Hasil pencatatan kehadiran | "Sekarang ada dua anggota berstatus Hadir. Daftar menampilkan waktu kehadiran masing-masing, baik dari presensi wajah maupun manual oleh admin." [Tampilkan dua anggota yang berstatus Hadir beserta waktu kehadiran.] | 4.2 |
| 22 | 5:09–5:16 | Profil dan logout admin | "Di Profil ada informasi jabatan dan departemen. Kita keluar dari akun, lalu halaman login terlihat kembali." [Buka Profil admin dan keluar dari akun.] | 4.5 |
| 23 | 5:16–5:33 | Penutup | "Itulah tadi demo HIMAFACE versi 1.0.0 untuk HIMAFOR, mulai dari pengolahan presensi menggunakan liveness dan pencocokan wajah sampai pencatatan manual. Untuk pemindaian, pastikan pencahayaannya cukup agar wajah terlihat jelas. Terima kasih sudah menyaksikan. Wassalamualaikum warahmatullahi wabarakatuh." [Tampilkan halaman login hingga video selesai.] | — |

## Setelah merekam

- [ ] Tonton ulang seluruh video sebelum dikirim
- [ ] Cek audio: narasi terdengar jelas, tidak ada suara lain yang mengganggu
- [ ] Potong bagian mati (menunggu loading, mengetik lama) tanpa memotong tahap liveness — tahap itu inti video
- [ ] Beri judul tiap adegan bila perlu (nomor adegan sama dengan tabel di atas)
- [ ] Pastikan tidak ada password, email asli, atau nama anggota asli yang terbaca di video (sensor di editing bila ada)
- [ ] Nama file: `video-demo-himaface-v1.0.0.mp4`
- [ ] Periksa sekali lagi: teks dan label hasil liveness di Adegan 11 cocok dengan yang tampil di APK yang sama (bila tidak cocok, video direkam dari build lama — rekam ulang)
- [ ] Urutan adegan di video sama dengan urutan bagian di user guide

## Catatan sinkronisasi dengan user guide

| Adegan | Bagian user guide | Screenshot terkait |
| ------ | ----------------- | ------------------ |
| 2, 8 | 3 Akun & Peran (Masuk) | 01-login.png |
| 3 | 4.1 Kegiatan | 02-tambah-kegiatan.png, 03-kegiatan-belum.png |
| 4 | 4.1 Kegiatan (buka sesi) | 04-sesi-dibuka.png |
| 5 | 4.2 Presensi (+ Catat kehadiran, Ekspor Excel/PDF) | 05-presensi-admin.png, 05b-catat-kehadiran.png |
| 6 | 4.3 Anggota, 4.4 Rekap | 06-anggota.png, 06b-rekap-admin.png |
| 7 | 4.5 Profil Admin | 07-profil-admin.png |
| 9 | 4.6 Beranda, 4.7 Kegiatan | 08-beranda.png, 09-kegiatan-anggota.png, 10-detail-kegiatan.png |
| 10 | 4.8 Presensi dengan Liveness | 11-presensi-izin-kamera.png, 12-presensi-liveness.png, 13-presensi-cocokkan.png, 14-presensi-tercatat.png |
| 11 | 4.9 Riwayat | 15-riwayat.png |
| 12 | 4.10 Profil Anggota (Perbarui wajah, Ubah password) | 16-profil-anggota.png, 16b-perbarui-wajah.png, 16c-ubah-password.png |

Bila nama tombol atau label di APK berbeda dari skrip ini, perbaiki skrip dan user guide bersamaan — keduanya harus selalu sama.
