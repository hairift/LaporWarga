<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-gelap.svg">
    <img src="public/brand/horizontal.svg" width="296" alt="LaporWarga">
  </picture>
</p>

<p align="center">Laporkan masalah di perumahan dan ikuti perbaikannya sampai selesai.</p>

<p align="center">
  <a href="https://github.com/hairift/LaporWarga/releases/tag/v0.2.1-alpha.1"><img src="docs/assets/versi.svg" alt="Versi 0.2.1-alpha.1"></a>
  <a href="#mencoba-demo"><img src="docs/assets/demo.svg" alt="Demo Cirebon"></a>
  <a href="LICENSE"><img src="docs/assets/lisensi.svg" alt="Lisensi proprietari"></a>
</p>

<p align="center">
  <a href="#menjalankan-proyek">Instalasi</a> ·
  <a href="docs/galeri.md">Galeri</a> ·
  <a href="docs/panduan-pengguna.md">Panduan warga</a> ·
  <a href="docs/panduan-administrator.md">Panduan pengelola</a>
</p>

[![Dashboard warga di Perumahan Cirebon](docs/assets/dashboard.png)](docs/galeri.md)

## Mencoba demo

Saat lampu jalan padam, warga bisa menandai lokasinya di peta dan mengirim foto lewat LaporWarga. Pengurus kemudian menugaskan petugas. Semua tanggapan dan perubahan status tersimpan di satu nomor tiket.

Setelah aplikasi berjalan, buka [halaman masuk lokal](http://localhost:3000/masuk). Gunakan **Keluar** untuk berganti peran.

| Peran | Langkah pertama |
| --- | --- |
| **Warga** | Pilih **Buat laporan** atau buka **Belum selesai** untuk membaca tanggapan petugas. |
| **Pengelola** | Buka **Antrean laporan**, pilih **Mendesak**, lalu periksa tiket dan tetapkan petugas. |

Di **Lingkungan**, warga bisa mengikuti kerja bakti, menyimpan jadwal ke kalender dan memilih usulan perbaikan. [Lihat 12 halaman aplikasi](docs/galeri.md).

> **Privasi demo**
>
> Blok, identitas dan laporan di kawasan Cirebon merupakan data contoh. Tayangan CCTV gerbang dan taman memakai animasi lokal berlabel **Simulasi**. Tidak ada kamera fisik yang terhubung.

## Menjalankan proyek

Siapkan Node.js 24, npm dan MariaDB atau MySQL dengan InnoDB. Gunakan basis data kosong untuk demo pertama.

1. Jalankan `npm ci` dan salin [`.env.example`](.env.example) ke `.env`.
2. Buat basis data `laporwarga` dengan karakter `utf8mb4`. Sesuaikan `DATABASE_URL` dengan akun basis data lokal.
3. Atur `APP_ORIGIN=http://localhost:3000`, `HOST=127.0.0.1` dan `DEMO=1`. Isi `DEMO_PASSWORD` dengan sandi acak sepanjang 12 hingga 72 bita.
4. Untuk mengaktifkan tombol masuk tanpa sandi di komputer pribadi, atur `DEMO_CEPAT=1`. Jangan membuka akses ini ke jaringan publik.

```sh
npm run migrasi
npm run demo
npm run dev
```

[Petunjuk SQL, konfigurasi dan akun awal](docs/instalasi.md) · [Panduan pengujian](docs/pengujian.md)

Untuk menjalankan hasil build lokal, hentikan server pengembangan lalu jalankan `npm run build` dan `npm start`. Demo ini belum diterapkan secara daring. [Panduan penerapan](docs/deployment.md) membahas konfigurasi server dan penyimpanan.

## Dokumentasi teknis

Antarmuka menggunakan SolidStart, Solid dan Tailwind CSS. Leaflet menampilkan peta lingkungan. Server Node.js mengakses MariaDB atau MySQL melalui mysql2 dan mengolah foto dengan Sharp.

| Bagian | Lokasi | Referensi |
| --- | --- | --- |
| Antarmuka | [`src/components`](src/components) | [Sistem desain](DESIGN_SYSTEM.md) · [Fitur](FEATURE_MATRIX.md) |
| Layanan | [`src/routes`](src/routes) dan [`src/server`](src/server) | [Arsitektur](docs/arsitektur.md) · [API](docs/api.md) · [Autentikasi](docs/autentikasi.md) |
| Data | [`database`](database) | [Skema dan ERD](docs/database.md) · [Keamanan](docs/keamanan.md) |
| Pengujian | [`tests`](tests) | [Catatan perubahan](CHANGELOG.md) · [Rencana pengembangan](ROADMAP.md) |

## Hak cipta dan lisensi

© 2027 [Muhammad Arif Triyana](https://github.com/hairift), pencipta dan pemegang hak cipta LaporWarga. All Rights Reserved.

Kode dan aset asli tunduk pada [lisensi proprietari](LICENSE). Hubungi pemegang hak cipta untuk meminta izin penggunaan. Komponen pihak ketiga mengikuti lisensi masing-masing. Data peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright).
