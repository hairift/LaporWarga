<img src="public/brand/horizontal.svg" width="250" alt="LaporWarga">

# LaporWarga

Warga bisa melaporkan jalan berlubang, sampah menumpuk, lampu rusak dan masalah ruang publik lainnya. Setiap laporan memiliki tiket agar pelapor dapat membaca tanggapan dan mengikuti penanganan sampai selesai.

**Versi alfa untuk pengujian lokal.** Data contoh memakai latar Bandung. Foto contoh dan ilustrasi dibuat untuk simulasi. Kamera belum terhubung. Laporan demo tidak diteruskan ke pemerintah.

[Galeri](#galeri) · [Panduan warga](docs/panduan-pengguna.md) · [Panduan pengelola](docs/panduan-administrator.md) · [Hasil pengujian](docs/pengujian.md)

## Fitur

- Peta laporan, fasilitas dan lokasi kamera yang diizinkan. Statistik beranda dihitung dari laporan publik.
- Pendaftaran, sesi, profil dan penggantian kata sandi.
- Draf, unggahan hingga tiga foto, titik manual atau GPS, komentar, simpanan dan riwayat status.
- Verifikasi, penugasan, bukti penyelesaian, moderasi, pengumuman, pengelolaan wilayah, audit dan ekspor CSV.

## Menjalankan proyek

Gunakan Node.js 24, npm, MariaDB atau MySQL dengan InnoDB. Pengujian lokal menggunakan MariaDB. Gunakan versi database yang masih dipelihara untuk penerapan baru. Sediakan akun database khusus dan berikan akses hanya ke skema yang diperlukan.

```sql
CREATE DATABASE laporwarga CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE laporwarga_uji CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Pasang dependensi dengan `npm ci`. Salin [.env.example](.env.example) menjadi `.env` tanpa menimpa konfigurasi yang sudah ada.

|Variabel|Pengaturan|
|---|---|
|DATABASE_URL|URI mysql dengan kredensial akun aplikasi. Gunakan pengodean URL untuk karakter khusus.|
|TEST_DATABASE_URL|Basis data pengujian terpisah dengan akhiran _uji|
|DATABASE_TLS|1 untuk TLS terverifikasi|
|APP_ORIGIN|Alamat browser persis, misalnya http://localhost:3000|
|DEMO dan DEMO_PASSWORD|Untuk simulasi lokal, pilih 1 dan gunakan kata sandi acak 12 hingga 72 bita. Jangan gunakan untuk produksi.|
|PENYIMPANAN|lokal untuk pengembangan atau s3 untuk bucket privat|
|S3_ENDPOINT, S3_BUCKET, S3_REGION, S3_ACCESS_KEY, S3_SECRET_KEY|Konfigurasi penyimpanan kompatibel S3. Lihat [penerapan](docs/deployment.md).|
|VITE_URL_PETA|Opsional untuk penyedia ubin alternatif. Nilai ini terlihat di browser.|

Untuk **lingkungan demo kosong**, jalankan perintah berikut setelah mengatur variabel.

```sh
npm run migrasi
npm run demo
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Akun simulasi memakai akhiran `@example.test` dengan nama warga, petugas, moderator, wilayah dan admin. Gunakan nilai DEMO_PASSWORD saat seed awal. Mengubah variabel setelah seed tidak mengubah sandi akun.

Untuk basis data baru **tanpa simulasi**, jalankan migrasi saja. Sebelum membuka pendaftaran umum, daftarkan satu akun tepercaya secara lokal. Jalankan `npm run admin -- alamat-email-akun` pada server untuk menetapkan super administrator pertama. Masuk ulang lalu buat wilayah agar warga dapat mengirim laporan.

## Pengujian dan penerapan

- `npm test` menjalankan [pengujian integrasi](docs/pengujian.md) dengan basis data uji tersendiri.
- `npm run build` menghasilkan build Node. Jalankan `npm start` untuk membukanya.
- Build preset Vercel telah diuji secara lokal. Penerapan daring belum diverifikasi. Lihat [langkah Vercel dan Hostinger](docs/deployment.md).

## Struktur dan teknologi

|Lokasi|Isi|
|---|---|
|src/app.jsx dan src/entry-*|SolidStart 2, Solid 1.9, JavaScript dan JSX|
|src/components|Antarmuka Solid, Tailwind CSS, Kobalte, Lucide dan Leaflet|
|src/routes|API data dan pembacaan foto|
|src/server|Otorisasi, sesi bcrypt, Zod, layanan tiket, repositori mysql2, Sharp dan S3|
|database|Migrasi, seed simulasi dan penetapan administrator pertama|
|public/brand dan public/demo|Identitas visual serta foto ilustratif|
|tests dan docs|Uji integrasi, panduan dan tangkapan layar|

[Arsitektur](docs/arsitektur.md) · [ERD](docs/database.md) · [API](docs/api.md) · [Autentikasi](docs/autentikasi.md) · [Keamanan](docs/keamanan.md) · [Sistem desain](DESIGN_SYSTEM.md) · [Matriks fitur](FEATURE_MATRIX.md) · [Rencana](ROADMAP.md) · [Catatan perubahan](CHANGELOG.md)

## Galeri

Tangkapan layar Chromium dari aplikasi lokal dengan MariaDB dan data simulasi. Pilih gambar untuk melihat ukuran penuh.

|No.|Halaman|Deskripsi|Pratinjau|
|---|---|---|---|
|1|Beranda|Laporan publik, statistik, cara kerja dan pengumuman|[![Beranda](docs/assets/screenshots/beranda.png)](docs/assets/screenshots/beranda.png)|
|2|Masuk|Akses akun|[![Masuk](docs/assets/screenshots/masuk.png)](docs/assets/screenshots/masuk.png)|
|3|Ruang warga|Tiket pribadi, simpanan dan notifikasi|[![Ruang warga](docs/assets/screenshots/warga.png)](docs/assets/screenshots/warga.png)|
|4|Buat laporan|Foto, kategori, urgensi dan titik peta|[![Buat laporan](docs/assets/screenshots/buat.png)](docs/assets/screenshots/buat.png)|
|5|Detail laporan|Kondisi lokasi, riwayat dan diskusi|[![Detail laporan](docs/assets/screenshots/detail.png)](docs/assets/screenshots/detail.png)|
|6|Peta lingkungan|Penanda, pencarian dan lapisan|[![Peta lingkungan](docs/assets/screenshots/peta.png)](docs/assets/screenshots/peta.png)|
|7|Pemantauan CCTV|Inventaris simulasi dan gangguan|[![Pemantauan CCTV](docs/assets/screenshots/cctv.png)](docs/assets/screenshots/cctv.png)|
|8|Ruang pengelola|Antrean laporan dan direktori|[![Ruang pengelola](docs/assets/screenshots/admin.png)](docs/assets/screenshots/admin.png)|
|9|Daftar laporan|Pencarian tiket dan filter|[![Daftar laporan](docs/assets/screenshots/laporan.png)](docs/assets/screenshots/laporan.png)|

## Pencipta dan hak cipta

Dibuat dan dimiliki oleh **Muhammad Arif Triyana**. Copyright (c) 2027 Muhammad Arif Triyana. All Rights Reserved. [Lisensi proprietari](LICENSE). Data peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright).
