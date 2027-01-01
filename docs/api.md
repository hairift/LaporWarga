# API satu asal

GET /api mengembalikan konteks pengguna, daftar yang diizinkan, kategori, wilayah, pengumuman dan notifikasi. Tambahkan ?detail=1 untuk mengambil gambar, komentar dan riwayat tiket 1. Jika tidak terlihat, detail bernilai null. GET /foto?id=KUNCI membaca foto yang diizinkan. Konten tidak dicache.

POST /api memakai multipart/form-data, Origin sesuai APP_ORIGIN dan header X-LaporWarga bernilai 1. Bidang aksi berupa teks dan data berupa objek JSON yang diserialisasi. Ulangi bidang foto untuk lampiran.

|Aksi|Isi data|
|---|---|
|daftar, masuk|email dan sandi, tambah nama saat daftar|
|profil, sandi, keluar|nama untuk profil, lama dan sandi untuk penggantian, objek kosong untuk keluar|
|buat|judul, isi, kategori_id, wilayah_id, lokasi, lat, lng, urgensi, draf dan id bila melanjutkan draf|
|status|id tiket, status, catatan dan duplikat_id bila ditolak sebagai duplikat|
|tugas|id tiket dan petugas_id|
|komentar, simpan|id tiket, tambah isi untuk komentar|
|moderasi|id komentar, membalik visibilitas|
|peran|id pengguna, peran dan wilayah_id|
|kelola|jenis, nama dan id saat menyunting. Fasilitas dan kamera memakai lokasi, lat, lng, wilayah_id. Kamera juga memiliki status, catatan dan publik. Pengumuman memiliki isi dan wilayah_id.|

Sukses menghasilkan HTTP 200 dan objek dengan id jika tersedia. Kegagalan menghasilkan pesan, dengan 400 untuk validasi, 401 untuk sesi, 403 untuk izin, 404 untuk foto, 409 untuk konflik, 413 untuk ukuran dan 429 untuk pembatasan.

## Operasi lingkungan

|Aksi|Data|Akses|
|---|---|---|
|demo|peran bernilai warga atau admin|Demo lokal eksplisit|
|baca|Objek kosong|Menandai seluruh notifikasi pemanggil|
|agenda|nama, lokasi, waktu ISO 8601|Super administrator|
|ikut|id kegiatan dan ikut berupa boolean|Pengguna masuk|
|jajak|nama dan larik opsi|Super administrator|
|pilih|id jajak pendapat dan pilihan mulai 0|Pengguna masuk|
|tutup|id jajak pendapat|Super administrator|

GET /api memberikan agenda mendatang, hingga 20 jajak pendapat, jumlah suara per opsi, dan pilihan pemanggil. Daftar pemilih tidak dikirim. Hanya video simulasi bernama gerbang atau taman yang dipetakan di camera_samples.
