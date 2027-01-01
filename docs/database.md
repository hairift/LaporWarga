# Basis data

Gunakan basis data kosong dengan utf8mb4 dan koneksi privat. Atur zona waktu server basis data ke UTC. Gunakan DATABASE_TLS=1 untuk sambungan jarak jauh dengan sertifikat tepercaya. Migrasi menjalankan database/001.sql dan database/002.sql dan menambah referensi awal dengan kunci unik. Menjalankan ulang tidak menghapus tiket. Perubahan kolom mendatang memerlukan migrasi tambahan. Cadangkan database dan bucket secara terkoordinasi sebelum migrasi.

```mermaid
erDiagram
 users ||--|| user_roles : memiliki
 roles ||--o{ user_roles : membatasi
 roles ||--o{ role_permissions : memberi
 permissions ||--o{ role_permissions : memetakan
 users ||--o{ sessions : masuk
 regions o|--o{ users : menaungi
 users ||--o{ reports : melapor
 categories ||--o{ reports : mengelompokkan
 regions ||--o{ reports : lokasi
 reports o|--o{ reports : duplikat
 reports ||--o{ report_images : foto
 reports ||--o{ report_comments : diskusi
 reports ||--o{ report_status_history : langkah
 reports ||--o| report_assignments : tugas
 users ||--o{ report_assignments : menangani
 users ||--o{ report_comments : menulis
 users ||--o{ report_status_history : mengubah
 reports ||--o{ notifications : memicu
 users ||--o{ notifications : menerima
 reports ||--o{ bookmarks : disimpan
 users ||--o{ bookmarks : menyimpan
 regions ||--o{ announcements : berita
 regions ||--o{ public_facilities : sarana
 regions ||--o{ cctv_cameras : kamera
 cctv_cameras ||--o{ cctv_status_history : kondisi
 users o|--o{ audit_logs : aktivitas
 users ||--o{ events : membuat
 events ||--o{ event_participants : peserta
 users ||--o{ event_participants : mengikuti
 users ||--o{ polls : menerbitkan
 polls ||--o{ poll_votes : suara
 users ||--o{ poll_votes : memilih
 notifications ||--o| notification_reads : dibaca
 cctv_cameras ||--o| camera_samples : simulasi
```

rate_limits menyimpan sidik kunci per jendela waktu tanpa relasi identitas. Satu pengguna memegang satu peran aktif. Tugas saat ini disimpan terpisah dari riwayat status. Kolom simulasi menandai kamera contoh. Akun demonstrasi dan tiket contoh hanya ditambahkan oleh npm run demo di basis data kosong.
