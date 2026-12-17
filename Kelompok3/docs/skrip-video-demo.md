# Skrip Video Demo — HIMAFACE (HIMAFOR Attendance System)

Versi aplikasi: 1.0.0
Tanggal build APK: 17 Desember 2026
Durasi target: 5–10 menit (rekomendasi pengajaran dari deck Pertemuan 13 — bukan angka RPS/rubrik; yang dinilai adalah kelengkapan alur dan kejelasan narasi, bukan durasi persisnya). Skrip di bawah berdurasi ±9 menit.
Perangkat rekam: HP Android **Tecno Camon 50 Pro**
Perekam layar: Perekam layar bawaan **Tecno Camon 50 Pro**

> Video mengikuti user guide (`docs/USER-GUIDE.md`) — urutan adegan sama dengan
> urutan panduan, supaya penonton bisa mengikuti panduan sambil menonton.
> Rekam dari APK terbaru (**HIMAFACE v1.0.0**) di perangkat **Tecno Camon 50 Pro**, bukan dari Expo Go: perilaku rilis
> (termasuk liveness dan pencocokan wajah) hanya terlihat di APK.

Alur video: admin login → admin menambah kegiatan → admin membuka sesi → admin pantau presensi, catat kehadiran manual & ekspor Excel/PDF → admin cek daftar anggota & tab Rekap → admin keluar → anggota login (tanpa daftar, data akun sudah tersedia) → anggota membuka kegiatan → presensi dengan liveness AI → presensi tercatat → riwayat → profil anggota (perbarui wajah & ubah password).

## Checklist sebelum merekam

- [ ] APK yang terinstal adalah hasil build TERBARU (**HIMAFACE v1.0.0**, file `himaface-v1.0.0.apk`)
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
| 1 | 0:00–0:40 | Pembuka | "Halo, ini HIMAFACE — HIMAFOR Attendance System, aplikasi presensi kegiatan untuk HIMAFOR. Admin membuat kegiatan, membuka sesinya, memantau dan mengekspor kehadiran; anggota presensi memakai wajah, dengan pemeriksaan liveness lewat kedipan mata supaya tidak bisa dipalsukan dengan foto. Karena data pengguna sudah tersedia, tidak ada pendaftaran — pengguna cukup login. Video ini mendemokan aplikasi versi 1.0.0 di perangkat Tecno Camon 50 Pro." | 1 |
| 2 | 0:40–1:10 | Login admin | "Saya mulai sebagai admin. Di layar login ada kolom Email dan Password." [Ketuk Email, ketik email admin; ketuk Password, ketik password — pastikan password tidak terbaca di rekaman; ketuk "Login". Sebutkan opsi "Login dengan Google" tanpa menekannya.] "Setelah masuk, admin langsung ke tab Presensi — terlihat badge Admin di kanan atas." | 3 |
| 3 | 1:10–2:40 | Admin: tambah kegiatan | "Pertama saya buka tab Kegiatan. Di sini ada daftar kegiatan sebelumnya. Untuk membuat kegiatan baru, saya ketuk Tambah kegiatan." [Ketuk "+ Tambah kegiatan".] "Isian pertama nama kegiatan — saya tulis [isi, mis. it fair]." [Ketik nama.] "Lalu tanggal — saya pilih dari kalender, hari ini." [Ketuk Tanggal, pilih tanggal.] "Jam mulai dan jam selesai — saya geser jam dan menit, lalu Pilih, untuk mulai dan untuk selesai." [Pilih jam mulai lalu jam selesai.] "Lokasi saya isi [isi, mis. gmeet], dan agenda [isi, mis. rapat perdana]." [Ketik lokasi dan agenda, ketuk "Simpan".] "Kegiatan baru muncul di daftar dengan status BELUM." | 4.1 langkah 1–9 |
| 4 | 2:40–3:05 | Admin: buka sesi | "Supaya anggota bisa presensi, sesinya harus dibuka. Saya ketuk Buka sesi." [Ketuk "Buka sesi".] "Statusnya berubah menjadi DIBUKA, dan tombolnya sekarang Tutup sesi — nanti dipakai bila presensi sudah selesai." | 4.1 langkah 10–11 |
| 5 | 3:05–4:15 | Admin: pantau presensi, catat kehadiran & ekspor Excel/PDF | "Sekarang saya ke tab Presensi dan pilih kegiatan yang tadi dibuat. Terlihat status Sesi dibuka. Jika ada anggota yang kameranya terkendala, admin bisa memakai tombol Catat kehadiran secara manual." [Ketuk "+ Catat kehadiran", pilih satu anggota demo bila tersedia / tunjukkan modalnya.] "Di sini juga tersedia tombol Ekspor Excel dan Ekspor PDF untuk mengunduh laporan kehadiran." [Ketuk "Ekspor Excel" lalu "Ekspor PDF" untuk menunjukkan proses ekspor file.] | 4.2 langkah 1–9 |
| 6 | 4:15–4:55 | Admin: daftar anggota & tab Rekap | "Di tab Anggota, admin bisa melihat daftar anggota beserta perannya dan status data wajah." [Buka tab Anggota, geser sedikit.] "Lalu di tab Rekap, admin dapat melihat ringkasan rekapitulasi kehadiran dari seluruh kegiatan yang berjalan." [Buka tab Rekap, tunjukkan tampilan rekap.] | 4.3, 4.4 |
| 7 | 4:55–5:15 | Admin keluar | "Admin selesai. Saya buka tab Profil dan ketuk Keluar dari akun." [Tab Profil → "Keluar dari akun".] "Aplikasi kembali ke layar login." | 4.5 |
| 8 | 5:15–5:45 | Login anggota | "Sekarang saya masuk sebagai anggota. Tidak ada pendaftaran — akun sudah tersedia, jadi cukup login dengan email dan password." [Isi email + password anggota, ketuk "Login".] "Anggota masuk ke Beranda, ada sapaan nama dan badge Anggota." | 3 |
| 9 | 5:45–6:20 | Anggota: Beranda dan detail kegiatan | "Di Beranda terlihat jumlah Hadir dan Tidak hadir, dan di Kegiatan hari ini ada kegiatan yang tadi dibuka admin. Saya buka tab Kegiatan untuk melihat daftarnya, lalu ketuk kegiatan ini." [Tunjuk kartu Kehadiran dan "Kegiatan hari ini"; tab Kegiatan; ketuk kartu kegiatan.] "Di Detail Kegiatan terlihat tanggal, jam, lokasi, agenda, dan status presensi Dibuka. Ada tombol Presensi sekarang." | 4.6, 4.7 |
| 10 | 6:20–7:50 | Anggota: presensi dengan liveness AI | "Saya ketuk Presensi sekarang. Ada tiga tahap: Sesi valid, Liveness, dan Cocokkan wajah. Aplikasi meminta izin kamera — saya pilih While using the app." [Ketuk "PRESENSI SEKARANG"; ketuk "While using the app".] "Tahap satu memeriksa sesi presensinya valid." [Tunggu "Memvalidasi sesi presensi...".] "Tahap dua, liveness. Saya arahkan wajah ke kamera dan kedipkan mata. Angka EAR dan bilah kemajuan menunjukkan frame yang terbaca sampai 20 dari 20." [Berkedip alami; arahkan kamera rekam ke bilah dan teks EAR.] "Hasilnya: [isi — bacakan APA ADANYA yang tampil, mis. 'Skor live 65,2 persen, status LIVE']." "Tahap tiga, cocokkan wajah. Saya hadapkan wajah lurus ke kamera sampai sampel wajah tertangkap tiga dari tiga." [Diam menghadap kamera.] "Pesannya: wajah cocok, kehadiran dicatat." | 4.8 langkah 1–12 |
| 11 | 7:50–8:20 | Hasil presensi dan riwayat | "Presensi tercatat — kegiatan, waktu, dan metode: wajah plus liveness. Saya ketuk Selesai." [Tunjuk layar "Presensi tercatat", ketuk "Selesai".] "Di Beranda, tombol berubah menjadi Sudah presensi dan angka Hadir bertambah satu." [Tunjuk tombol dan angka Hadir.] "Di tab Riwayat, kegiatan ini tercatat sebagai Hadir." [Tab Riwayat, tunjuk baris kegiatan baru; ketuk filter sekali bila sempat.] | 4.8 langkah 12, 4.9 |
| 12 | 8:20–9:15 | Profil anggota: perbarui wajah, ubah password & keluar | "Di tab Profil terlihat status Data wajah: Terverifikasi. Anggota bisa memperbarui sampel wajah lewat tombol Perbarui wajah." [Ketuk "Perbarui wajah", jalankan pemindaian wajah hingga tersimpan.] "Selain itu tersedia tombol Ubah password untuk mengganti kata sandi akun." [Ketuk "Ubah password", isi password baru dan simpan.] "Terakhir, saya ketuk Keluar untuk kembali ke layar login." [Ketuk "Keluar".] | 4.10 langkah 1–7 |
| 13 | 9:15–9:40 | Penutup | "Itu demo HIMAFACE versi 1.0.0 di Tecno Camon 50 Pro. Seluruh alur utama mulai dari pengelolaan kegiatan, ekspor laporan, rekap, presensi dengan liveness AI, hingga pembaruan profil anggota telah diuji. Yang masih perlu diperbaiki: 'Lupa password' di layar login masih manual lewat admin, dan dataset model liveness masih skala pilot. Terima kasih." | — |

## Setelah merekam

- [ ] Tonton ulang seluruh video sebelum dikirim
- [ ] Cek audio: narasi terdengar jelas, tidak ada suara lain yang mengganggu
- [ ] Potong bagian mati (menunggu loading, mengetik lama) tanpa memotong tahap liveness — tahap itu inti video
- [ ] Beri judul tiap adegan bila perlu (nomor adegan sama dengan tabel di atas)
- [ ] Pastikan tidak ada password, email asli, atau nama anggota asli yang terbaca di video (sensor di editing bila ada)
- [ ] Nama file: `video-demo-himaface-v1.0.0.mp4`
- [ ] Periksa sekali lagi: teks hasil liveness dan label di layar yang dibacakan di Adegan 10 cocok dengan yang tampil di APK yang sama (bila tidak cocok, video direkam dari build lama — rekam ulang)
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
