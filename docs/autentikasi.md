# Akun dan sesi

Registrasi memberi peran Warga. Kata sandi minimal 12 karakter dan maksimal 72 bita diolah dengan bcrypt biaya 12. Token acak 32 bita hanya dikirim lewat cookie lw HttpOnly, SameSite=Lax dan Secure untuk APP_ORIGIN HTTPS. Basis data menyimpan SHA-256 token. Masa berlaku tujuh hari tanpa perpanjangan otomatis. Keluar menghapus sesi saat ini. Ganti sandi dan perubahan peran membatalkan semua sesi akun terkait.

Izin dibaca melalui user_roles dan role_permissions pada server. Administrator wilayah dibatasi wilayahnya. Hanya super administrator dapat mengubah peran orang lain. Moderator dapat meninjau komentar pada laporan terbit. Petugas memerlukan penugasan untuk mengubah status. Draf hanya tersedia bagi penulis. Belum tersedia verifikasi email dan pemulihan akun mandiri.
