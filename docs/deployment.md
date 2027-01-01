# Penerapan

## Lingkungan lokal dan Node.js

Gunakan Node.js 24, npm ci, npm run build lalu npm start. Jalankan dari akar proyek. Untuk server Node di Hostinger, periksa dukungan paket hosting terhadap Node 24 dan proses persisten. Bangun ulang di Linux target agar Sharp sesuai arsitektur. Arahkan proses ke .output/server/index.mjs, atur PORT dari platform dan letakkan di belakang proxy HTTPS. Jangan mengekspos port MariaDB ke publik.

## Vercel

Penerapan daring ditunda untuk versi demonstrasi ini. Panduan berikut ditujukan untuk pengujian mendatang. Nonaktifkan DEMO_CEPAT dan jangan sertakan konfigurasi lokal.

1. Gunakan proyek terpisah untuk pengujian. Hubungkan cabang main dan pilih Node 24. Atur NITRO_PRESET=vercel dan perintah npm run build. Gunakan keluaran Build Output API Nitro.
2. Sediakan DATABASE_URL ke database staging, DATABASE_TLS=1, APP_ORIGIN sesuai origin HTTPS persis tanpa garis miring di belakang. Jangan gunakan localhost. Batasi konkurensi koneksi sesuai kapasitas penyedia.
3. Atur PENYIMPANAN=s3. Gunakan endpoint S3 privat, misalnya endpoint akun R2, S3_REGION, S3_BUCKET, S3_ACCESS_KEY dan S3_SECRET_KEY. Batasi izin pada objek di bucket aplikasi. Jangan beri prefiks VITE_ pada rahasia.
4. Jalankan migrasi dari lingkungan tepercaya. Gunakan basis data simulasi terpisah bila membutuhkan contoh. Untuk produksi tetapkan DEMO=0 dan jangan pasang DEMO_PASSWORD.
5. Verifikasi akses anonim, daftar, masuk, keluar, cookie Secure, pengunggahan, isolasi foto privat, perubahan status lintas peran, peta, perangkat seluler dan log server. Pastikan batas ukuran unggahan kompatibel. Catat URL hanya setelah pengujian berhasil.

Untuk volume publik, konfigurasikan VITE_URL_PETA saat build dengan penyedia ubin yang sesuai dan sesuaikan atribusi jika diperlukan. Jangan mengunduh ubin massal. Baca [kebijakan ubin OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) dan [panduan Nitro untuk Vercel](https://nitro.build/deploy/providers/vercel).
