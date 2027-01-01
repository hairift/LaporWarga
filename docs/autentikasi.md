# Akun dan sesi

Registrasi memberi peran Warga. Kata sandi minimal 12 karakter dan maksimal 72 bita diolah dengan bcrypt biaya 12. Token acak 32 bita hanya dikirim lewat cookie lw HttpOnly, SameSite=Lax dan Secure untuk APP_ORIGIN HTTPS. Basis data menyimpan SHA-256 token. Masa berlaku tujuh hari tanpa perpanjangan otomatis. Keluar menghapus sesi saat ini. Ganti sandi dan perubahan peran membatalkan semua sesi akun terkait.

Izin dibaca melalui user_roles dan role_permissions pada server. Administrator wilayah dibatasi wilayahnya. Hanya super administrator dapat mengubah peran orang lain. Moderator dapat meninjau komentar pada laporan terbit. Petugas memerlukan penugasan untuk mengubah status. Draf hanya tersedia bagi penulis. Belum tersedia verifikasi email dan pemulihan akun mandiri.

## Jalan masuk demo

Tombol peran tersedia bila DEMO dan DEMO_CEPAT bernilai 1, HOST bernilai 127.0.0.1, APP_ORIGIN adalah origin HTTP lokal, kata sandi demo tersedia, dan server berjalan di luar Vercel. Server memverifikasi kredensial akun contoh dan membuat sesi biasa. Kata sandi tetap di server.

Setiap orang yang dapat membuka layanan ini dalam mode cepat dapat memakai akun contoh pengelola. Aktifkan hanya pada komputer demo yang tepercaya dengan basis data simulasi. Jangan meneruskan port melalui jaringan atau proxy. Kembalikan DEMO_CEPAT ke 0 dan mulai ulang untuk menonaktifkan tombol. Keluar dari sesi yang sudah aktif sebelum menyerahkan komputer.
