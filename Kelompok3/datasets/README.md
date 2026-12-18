# Panduan pengumpulan data liveness

`data_template.csv` hanya berisi header. Simpan baris hasil pengumpulan pada file lokal terpisah, misalnya `datasets/liveness.csv`. Isi folder ini selain panduan dan template diabaikan Git karena berisi data biometrik.

## Satu baris = satu contoh

Satu contoh adalah 20 pengukuran EAR berurutan, diambil setiap sekitar 100 ms (10 Hz), sehingga durasinya sekitar 2 detik. Label `1` berarti wajah langsung di depan kamera; label `0` berarti media foto cetak atau video replay sedang ditunjukkan ke kamera.

Kolom metadata:

- `subject_id`: kode acak peserta, jangan gunakan nama atau NIM.
- `session_id`: kode sesi perekaman.
- `attack_type`: `live`, `print`, atau `replay`.
- `label`: `1` untuk live, `0` untuk spoof.
- `ear_0` sampai `ear_19`: nilai EAR pada 20 waktu pengambilan sampel.

## Protokol prototipe

1. Minta persetujuan peserta sebelum merekam wajah atau membuat foto/video untuk uji spoof. Jelaskan tujuan, siapa yang memegang data, dan kapan data dihapus.
2. Mulai pilot dengan 20–30 peserta. Rekam per peserta 10 contoh live, 5 contoh print, dan 5 contoh replay. Contoh-contoh harus berupa rekaman terpisah, bukan potongan yang saling tumpang tindih dari video yang sama.
3. Untuk live, rekam wajah menghadap kamera dan minta peserta berkedip secara alami atau mengikuti instruksi kedip. Gunakan kamera, jarak, dan pencahayaan yang bervariasi.
4. Untuk print, cetak foto depan milik peserta yang sudah memberi persetujuan, lalu rekam ketika foto itu diperlihatkan ke kamera.
5. Untuk replay, putar video wajah peserta yang sudah memberi persetujuan pada HP atau tablet, lalu rekam layar tersebut saat diperlihatkan ke kamera. Sertakan video yang memiliki kedipan karena serangan replay dapat memuat gerakan mata.
6. Ambil hanya contoh yang menghasilkan satu wajah dan 20 nilai EAR valid. Jika deteksi hilang atau nilai tidak tersedia, buang contoh itu dan rekam ulang.
7. Pisahkan train, validation, dan test berdasarkan `subject_id`, bukan dengan mengacak baris. Peserta pada test harus tidak muncul dalam train atau validation.

Nilai jumlah ini cukup untuk memulai prototipe kelas, bukan bukti kesiapan produksi. Model EAR hanya melihat perubahan bukaan mata; evaluasi replay harus dilakukan khusus karena replay dapat menampilkan kedipan.

## Batasan aplikasi saat ini

Layar presensi menghitung dan menampilkan EAR, tetapi belum menyimpan atau mengekspor 20 nilai sebagai CSV. Jadi data belum dapat dikumpulkan langsung lewat UI. Tambahkan mode pengumpulan yang meminta `subject_id`, `session_id`, jenis contoh, lalu menyimpan 20 nilai EAR ke CSV setelah peserta/operator menekan Mulai.
