<p align="center">
  <img src="public/brand/horizontal.svg" width="326" alt="LaporWarga">
</p>

<h1 align="center">Layanan warga perumahan</h1>

<p align="center">
  <a href="https://github.com/hairift/LaporWarga/releases/tag/v0.2.0-alpha.1"><img src="docs/assets/versi.svg" alt="Versi 0.2.0-alpha.1"></a>
  <a href="#tur-demo"><img src="docs/assets/demo.svg" alt="Demo Cirebon"></a>
  <a href="LICENSE"><img src="docs/assets/lisensi.svg" alt="Lisensi proprietari"></a>
</p>

<p align="center">
  <a href="#menjalankan-proyek">Instalasi</a> ·
  <a href="#galeri">Galeri</a> ·
  <a href="docs/panduan-pengguna.md">Panduan warga</a> ·
  <a href="docs/panduan-administrator.md">Panduan pengelola</a> ·
  <a href="docs/pengujian.md">Pengujian</a>
</p>

![Ruang warga dengan daftar tiket, tayangan gerbang dan agenda](docs/assets/screenshots/warga.png)

LaporWarga membantu penghuni dan pengurus perumahan di Cirebon menangani masalah di area bersama. Warga dapat menunjukkan lokasi lampu rusak, melampirkan foto, lalu mengikuti perkembangan perbaikan melalui satu nomor tiket.

## Tur demo

|Peran|Yang bisa dicoba|
|---|---|
|Warga|Buka **Ruang saya**, periksa tiket, simpan laporan atau kirim laporan baru dengan foto.|
|Warga yang mengikuti kegiatan|Di **Lingkungan**, daftar kerja bakti, simpan jadwal ke kalender, lalu pilih prioritas perbaikan.|
|Pengelola|Buka **Kelola**, periksa antrean mendesak, tetapkan petugas, perbarui status dan ekspor CSV.|
|Petugas dan moderator|Tindak lanjuti tiket yang ditugaskan atau tinjau komentar sebelum terbit.|

**Simulasi CCTV** menampilkan dua animasi 3D buatan proyek, [gerbang](public/demo/gerbang.mp4) dan [taman](public/demo/taman.mp4). Kamera lain memperagakan kondisi pemeliharaan dan putus koneksi. Tidak ada akses ke perangkat fisik. Foto, kegiatan, identitas dan laporan contoh bersifat fiktif.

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
|DEMO_CEPAT dan HOST|Untuk tombol masuk demo, gunakan `DEMO_CEPAT=1` dan `HOST=127.0.0.1` hanya di komputer pribadi. Jangan aktifkan melalui terowongan atau proxy publik.|
|DEMO dan DEMO_PASSWORD|Untuk simulasi lokal, pilih 1 dan gunakan kata sandi acak 12 hingga 72 bita. Jangan gunakan untuk produksi.|
|PENYIMPANAN|lokal untuk pengembangan atau s3 untuk bucket privat|
|S3_ENDPOINT, S3_BUCKET, S3_REGION, S3_ACCESS_KEY, S3_SECRET_KEY|Konfigurasi penyimpanan kompatibel S3. Lihat [penerapan](docs/deployment.md).|
|VITE_URL_PETA|Opsional untuk penyedia ubin alternatif. Nilai ini terlihat di browser.|

Untuk beralih dari demo lama, pilih basis data kosong agar tiket sebelumnya tetap utuh. Nama blok, lokasi fasilitas dan kejadian pada peta adalah contoh dalam radius 500 meter. Akses internet diperlukan untuk memuat peta dasar OpenStreetMap.

Untuk **lingkungan demo kosong**, jalankan perintah berikut setelah mengatur variabel.

```sh
npm run migrasi
npm run demo
npm run dev
```

Buka [halaman masuk](http://localhost:3000/masuk). Untuk demonstrasi tanpa mengetik kata sandi, aktifkan mode cepat. Akun simulasi memakai akhiran `@example.test` dengan nama warga, petugas, moderator, wilayah dan admin. Gunakan nilai DEMO_PASSWORD saat seed awal. Mengubah variabel setelah seed tidak mengubah sandi akun.

Untuk basis data baru **tanpa simulasi**, jalankan migrasi saja. Sebelum membuka pendaftaran umum, daftarkan satu akun tepercaya secara lokal. Jalankan `npm run admin -- alamat-email-akun` pada server untuk menetapkan super administrator pertama. Masuk ulang lalu buat wilayah agar warga dapat mengirim laporan.

## Pengujian dan penerapan

- `npm test` menjalankan [pengujian integrasi](docs/pengujian.md) dengan basis data uji tersendiri.
- `npm run build` menghasilkan build Node. Jalankan `npm start` untuk membukanya.
- Rilis ini berjalan lokal. Penerapan daring ditunda. Lihat [langkah Vercel dan Hostinger](docs/deployment.md).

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
|2|Masuk|Pilihan demo warga dan pengelola|[![Masuk](docs/assets/screenshots/masuk.png)](docs/assets/screenshots/masuk.png)|
|3|Ruang warga|Tiket pribadi, simpanan dan notifikasi|[![Ruang warga](docs/assets/screenshots/warga.png)](docs/assets/screenshots/warga.png)|
|4|Buat laporan|Foto, kategori, urgensi dan titik peta|[![Buat laporan](docs/assets/screenshots/buat.png)](docs/assets/screenshots/buat.png)|
|5|Detail laporan|Kondisi lokasi, riwayat dan diskusi|[![Detail laporan](docs/assets/screenshots/detail.png)](docs/assets/screenshots/detail.png)|
|6|Peta lingkungan|Penanda, pencarian dan lapisan|[![Peta lingkungan](docs/assets/screenshots/peta.png)](docs/assets/screenshots/peta.png)|
|7|Pemantauan CCTV|Video gerbang dan taman, status kamera|[![Pemantauan CCTV](docs/assets/screenshots/cctv.png)](docs/assets/screenshots/cctv.png)|
|8|Ruang pengelola|Antrean laporan dan direktori|[![Ruang pengelola](docs/assets/screenshots/admin.png)](docs/assets/screenshots/admin.png)|
|9|Daftar laporan|Pencarian tiket dan filter|[![Daftar laporan](docs/assets/screenshots/laporan.png)](docs/assets/screenshots/laporan.png)|

|10|Lingkungan saya|Kegiatan, jajak pendapat dan direktori|[![Lingkungan](docs/assets/screenshots/lingkungan.png)](docs/assets/screenshots/lingkungan.png)|
|11|Inventaris kamera|Status dan catatan pemeliharaan|[![Inventaris](docs/assets/screenshots/inventaris.png)](docs/assets/screenshots/inventaris.png)|
|12|Tentang|Privasi, versi, pencipta dan lisensi|[![Tentang](docs/assets/screenshots/tentang.png)](docs/assets/screenshots/tentang.png)|

## Hak cipta dan lisensi

<p align="center"><a href="LICENSE"><img src="docs/assets/lisensi.svg" alt="Lisensi proprietari"></a></p>


**LaporWarga** dikembangkan dan dimiliki oleh [Muhammad Arif Triyana](https://github.com/hairift).

Copyright (c) 2027 Muhammad Arif Triyana. All Rights Reserved.

Kode dan aset asli proyek dilindungi [lisensi proprietari](LICENSE). Untuk permohonan penggunaan, hubungi pemilik melalui kanal kontak pada profilnya. Jangan sertakan data pribadi warga dalam permohonan.

Data peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright). Komponen pihak ketiga mengikuti ketentuan masing-masing.
