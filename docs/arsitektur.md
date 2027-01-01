# Alur permintaan

```mermaid
flowchart LR
 B[Browser] --> S[SolidStart SSR]
 B --> A[API dan foto]
 S --> R[Repositori]
 A --> V[Sesi dan validasi]
 V --> L[Pelaporan dan pengelolaan]
 L --> R
 R --> M[(MariaDB)]
 L --> P[(Bucket privat atau lokal)]
 B --> T[Ubin OpenStreetMap]
 B --> VDO[Video simulasi lokal]
 L --> K[Agenda dan jajak pendapat]
 K --> M
```

Server function muat menyiapkan halaman pertama melalui repositori yang sama dengan GET /api. Halaman memakai navigasi tautan biasa dan pemuatan modul sesuai kebutuhan. Setelah mutasi, klien mengambil ulang data yang boleh dibaca. Berkas foto diakses melalui pemeriksaan tiket pada setiap permintaan.

Fungsi transaksi mengikat perubahan dan catatan audit ke koneksi yang sama. Unggahan dibuat sebelum transaksi dan dibersihkan jika transaksi gagal. Perlu rekonsiliasi objek yatim untuk kegagalan proses mendadak. Paginasi saat ini di browser. Pindahkan filter, agregat dan paginasi ke SQL sebelum volume besar.
