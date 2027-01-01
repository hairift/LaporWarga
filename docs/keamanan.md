# Keamanan dan privasi

Jangan gunakan data warga asli di lingkungan demo. Lokasi dan foto laporan terverifikasi dapat dibaca publik. Koordinat publik dibulatkan ke tiga desimal. Tinjau juga alamat tertulis, wajah dan pelat kendaraan secara manual. Identitas pelapor tidak dicantumkan di tiket. Komentar warga menunggu persetujuan. Video simulasi di folder publik dapat dilihat siapa saja. Tidak ada akses ke perangkat atau kredensial kamera. Jangan mengganti berkas publik dengan rekaman pribadi.

Server memeriksa sesi, izin, asal permintaan dan header khusus. Selama sepuluh menit, batasnya tujuh percobaan per email, 60 aksi autentikasi per sumber dan 90 mutasi per akun. Di luar Vercel, kuota tamu dibagi seluruh instans. Tambahkan pembatasan IP di proxy tepercaya dan batas badan 4,1 MB sebelum akses publik. Foto didekode, diperiksa format serta jumlah piksel, dan ditulis ulang ke WebP tanpa metadata asal.

Simpan rahasia di pengelola lingkungan. Gunakan akun basis data dengan izin minimum, bucket privat, TLS, rotasi kunci, pencadangan dan uji pemulihan berkala. Batasi akses audit. Sebelum produksi tetapkan pengendali data, tujuan, dasar pemrosesan, retensi, penghapusan dan kanal permintaan hak warga. Lakukan peninjauan perlindungan data dan pengujian independen. Pengujian lokal belum membuktikan kepatuhan hukum atau kesiapan produksi.
