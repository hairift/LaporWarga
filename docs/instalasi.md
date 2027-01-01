# Instalasi lokal

[Kembali ke README](../README.md)

Gunakan Node.js 24, npm, MariaDB atau MySQL dengan InnoDB. Pengujian lokal menggunakan MariaDB. Gunakan versi database yang masih dipelihara untuk penerapan baru. Sediakan akun database khusus dan berikan akses hanya ke skema yang diperlukan.

```sql
CREATE DATABASE laporwarga CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE laporwarga_uji CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Pasang dependensi dengan `npm ci`. Salin [.env.example](../.env.example) menjadi `.env` tanpa menimpa konfigurasi yang sudah ada.

## Variabel lingkungan

|Variabel|Pengaturan|
|---|---|
|DATABASE_URL|URI mysql dengan kredensial akun aplikasi. Gunakan pengodean URL untuk karakter khusus.|
|TEST_DATABASE_URL|Basis data pengujian terpisah dengan akhiran _uji|
|DATABASE_TLS|1 untuk TLS terverifikasi|
|APP_ORIGIN|Alamat browser persis, misalnya http://localhost:3000|
|DEMO_CEPAT dan HOST|Untuk tombol masuk demo, gunakan `DEMO_CEPAT=1` dan `HOST=127.0.0.1` hanya di komputer pribadi. Jangan aktifkan melalui terowongan atau proxy publik.|
|DEMO dan DEMO_PASSWORD|Untuk simulasi lokal, pilih 1 dan gunakan kata sandi acak 12 hingga 72 bita. Jangan gunakan untuk produksi.|
|PENYIMPANAN|lokal untuk pengembangan atau s3 untuk bucket privat|
|S3_ENDPOINT, S3_BUCKET, S3_REGION, S3_ACCESS_KEY, S3_SECRET_KEY|Konfigurasi penyimpanan kompatibel S3. Lihat [penerapan](deployment.md).|
|VITE_URL_PETA|Opsional untuk penyedia ubin alternatif. Nilai ini terlihat di browser.|

## Data contoh

Untuk beralih dari demo lama, pilih basis data kosong agar tiket sebelumnya tetap utuh. Nama blok, lokasi fasilitas dan kejadian pada peta adalah contoh dalam radius 500 meter. Akses internet diperlukan untuk memuat peta dasar OpenStreetMap.

Untuk **lingkungan demo kosong**, jalankan perintah berikut setelah mengatur variabel.

```sh
npm run migrasi
npm run demo
npm run dev
```

Buka [halaman masuk](http://localhost:3000/masuk). Untuk demonstrasi tanpa mengetik kata sandi, aktifkan mode cepat. Akun simulasi memakai akhiran `@example.test` dengan nama warga, petugas, moderator, wilayah dan admin. Gunakan nilai DEMO_PASSWORD saat seed awal. Mengubah variabel setelah seed tidak mengubah sandi akun.

## Tanpa simulasi

Untuk basis data baru, jalankan migrasi saja. Sebelum membuka pendaftaran umum, daftarkan satu akun tepercaya secara lokal. Jalankan `npm run admin -- alamat-email-akun` pada server untuk menetapkan super administrator pertama. Masuk ulang lalu buat wilayah agar warga dapat mengirim laporan.
