# Pemeriksaan lokal versi alfa

Lingkungan Windows, Node 24.24.0 khusus proyek dan MariaDB 10.4.32 terpisah dari instalasi utama. Uji browser menggunakan Chromium dan Playwright dengan data simulasi. [Galeri tangkapan layar](../README.md#galeri).

|Pemeriksaan|Hasil|
|---|---|
|Build Node|Nitro menghasilkan aplikasi lokal. Penerapan Vercel ditunda.|
|Basis data|Migrasi diulang dua kali pada basis data uji. Relasi akun, tiket, foto, komentar, tugas dan notifikasi dibaca melalui API.|
|Autentikasi dan privasi|Registrasi, sesi, profil, perubahan sandi, logout, penolakan Origin berbeda, akses draf dan foto privat lulus.|
|Alur lintas peran|Penolakan akses petugas tanpa tugas dan admin wilayah lain, verifikasi, penugasan, penutupan dengan foto, simpan dan moderasi komentar lulus.|
|Browser produksi|Beranda, login, dasbor warga, formulir, detail, peta, daftar, profil, CCTV dan pengelola merespons 200. Tidak ada luapan horizontal pada lebar 390, 768 dan 1440 px.|
|Ponsel simulasi|Akun baru berhasil mengirim tiket dengan titik peta dan dua foto. Kedua foto dapat dibaca ulang.|
|Peta|Leaflet memuat ubin langsung pada empat halaman. Izin GPS perangkat fisik belum diuji.|
|Aksesibilitas|Dialog pelacakan dan formulir kategori bisa ditutup dengan Escape. Belum ada audit pembaca layar lengkap.|
|Dependensi|npm audit melaporkan nol kerentanan setelah penguncian parse5 8.1.1. Periksa kembali saat mengubah dependensi.|
|Ukuran keluaran|Berkas JavaScript masuk sekitar 39,4 kB gzip. Leaflet dimuat dinamis. Belum ada uji beban atau metrik pengguna lapangan.|

## Tambahan versi 0.2.0-alpha.1

Uji integrasi memeriksa batas 500 meter, penolakan peran demo yang tidak diizinkan, mode cepat nonaktif, pendaftaran kegiatan berulang tanpa duplikasi, pembatalan, penggantian suara, penolakan suara setelah penutupan dan penanda dibaca.

Chromium memutar kedua animasi 1280 × 720, masing-masing 16 detik. Uji browser mencakup pemilihan kanal, kondisi offline dan pemeliharaan, unduhan .ics, navigasi kedua peran demo, pengisian lokasi dari fasilitas serta pembatasan halaman pengelola. Pemeriksaan lebar halaman mencakup 320, 390, 768, 1024 dan 1440 piksel.

Untuk mengulang pengujian layanan, sediakan basis data TEST_DATABASE_URL terpisah dengan nama berakhiran _uji dan DEMO_PASSWORD khusus uji. Jalankan npm test. Akun serta foto pengujian bertahan di lingkungan itu. Gunakan basis data sekali pakai dan hindari pengulangan cepat karena pembatasan masuk aktif.

Uji lanjut memerlukan bucket privat, MariaDB jarak jauh, akun Vercel, sertifikat HTTPS, pengelola privasi dan perangkat yang berizin. Belum ada pengujian layanan fisik, integrasi kamera atau pemulihan bencana.

## Dashboard versi 0.2.1-alpha.1

| Pemeriksaan | Hasil |
| --- | --- |
| Build Node.js 24 dan integrasi MariaDB | Lulus. Formulir rusak dan data berbentuk larik menghasilkan HTTP 400. |
| Dashboard warga | Lulus. Dari lima laporan contoh, empat belum selesai dan satu selesai. Angka di setiap filter sesuai dengan jumlah baris yang tampil. |
| Lebar tampilan | Lulus. Tidak ada gulir horizontal pada dashboard warga di 320, 360, 390, 425, 600, 601, 681, 768, 921, 1024, 1280 dan 1440 piksel. |
| Navigasi sentuh | Lulus. Menu dapat dibuka dan ditutup. Filter tetap terpilih saat berpindah dari tombol desktop ke daftar pilihan ponsel. |
| Dashboard pengelola | Lulus. Pencarian nomor tiket, kondisi tanpa hasil dan unduhan CSV diuji di lebar 360 piksel. |
| Regresi demo | Lulus. Login kedua peran, pembatasan akses, pergantian kamera simulasi, pendaftaran dan pembatalan kegiatan serta ekspor kalender berjalan di Chromium. |

Pengujian sentuh memakai emulasi Chromium. Perilaku Safari di iPhone dan Chrome pada perangkat Android fisik belum diperiksa. [Lihat tangkapan layar](galeri.md).
