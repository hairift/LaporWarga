import { hash } from "bcryptjs";
import { kolam, transaksi } from "../src/server/database.js";
if (process.env.DEMO !== "1" || !(process.env.DEMO_PASSWORD?.length >= 12))
  throw Error("Aktifkan DEMO dan atur DEMO_PASSWORD di basis data simulasi kosong");
try {
  await transaksi(async (q) => {
    if ((await q("select id from users limit 1")).length) throw Error("Basis data sudah berisi akun");
    const wilayah = [];
    for (const nama of ["Coblong", "Sumur Bandung", "Bandung Wetan", "Cicendo"])
      wilayah.push((await q("insert into regions(nama) values(?)", nama)).insertId);
    const akun = [];
    for (const [i, nama] of [
      "Dina Puspita",
      "Asep Wijaya",
      "Ratih Sari",
      "Umar Hadi",
      "Rani Kusuma",
    ].entries()) {
      const { insertId: id } = await q(
        "insert into users(nama,email,sandi,wilayah_id) values(?,?,?,?)",
        nama,
        ["warga", "petugas", "moderator", "wilayah", "admin"][i] + "@example.test",
        await hash(process.env.DEMO_PASSWORD, 12),
        wilayah[0]
      );
      akun.push(id);
      await q(
        "insert into user_roles(pengguna_id,role_id) select ?,id from roles where nama=?",
        id,
        ["Warga", "Petugas", "Moderator", "Administrator wilayah", "Super administrator"][i]
      );
    }
    const daftar = [
      [
        "Jalan berlubang di dekat persimpangan Dago",
        "Jalan rusak",
        "Jl. Ir. H. Juanda",
        "Lubang tertutup genangan saat hujan. Pengendara dari arah utara sulit melihatnya.",
        -6.884,
        107.613,
        "Diproses",
      ],
      [
        "Sampah menumpuk di tepi jalan",
        "Sampah",
        "Jl. Braga",
        "Beberapa kantong sampah di samping bak mulai menghalangi jalur pejalan kaki.",
        -6.918,
        107.609,
        "Terverifikasi",
      ],
      [
        "Lampu jalan rusak di Cihapit",
        "Lampu jalan",
        "Jl. Cihapit",
        "Tiang di sisi timur jalan bengkok. Lampu sudah dua malam tidak menyala.",
        -6.906,
        107.623,
        "Selesai",
      ],
      [
        "Ubin pemandu trotoar terangkat",
        "Trotoar",
        "Jl. Pajajaran",
        "Akar pohon mengangkat beberapa ubin di tengah jalur pemandu.",
        -6.907,
        107.597,
        "Diproses",
      ],
    ];
    for (const [i, [judul, kategori, lokasi, isi, lat, lng, status]] of daftar.entries()) {
      const { insertId: id } = await q(
        "insert into reports(tiket,pengguna_id,kategori_id,wilayah_id,judul,isi,lokasi,lat,lng,urgensi,status,waktu) select ?,?,id,?,?,?,?,?,?,?,?,date_sub(now(),interval ? hour) from categories where nama=?",
        "LW-27010" + i,
        akun[0],
        wilayah[i],
        judul,
        isi,
        lokasi,
        lat,
        lng,
        i ? "Sedang" : "Tinggi",
        status,
        8 + i * 25,
        kategori
      );
      await q("insert into report_images(laporan_id,objek) values(?,?)", id, "demo-" + i + ".webp");
      for (const langkah of ["Dikirim", "Terverifikasi", "Diproses", "Selesai"]) {
        await q(
          "insert into report_status_history(laporan_id,pengguna_id,status,catatan,waktu) select id,?,?,?,timestampadd(hour,?,waktu) from reports where id=?",
          langkah === "Dikirim" ? akun[0] : akun[4],
          langkah,
          {
            Dikirim: "Tiket diterima",
            Terverifikasi: "Lokasi sudah diperiksa",
            Diproses: "Tim lapangan sedang menangani laporan",
            Selesai: "Lampu telah diganti",
          }[langkah],
          ["Dikirim", "Terverifikasi", "Diproses", "Selesai"].indexOf(langkah),
          id
        );
        if (langkah === status) break;
      }
      if (!i) await q("insert into report_assignments(laporan_id,petugas_id) values(?,?)", id, akun[1]);
      await q(
        "insert into notifications(laporan_id,pengguna_id,isi) values(?,?,?)",
        id,
        akun[0],
        judul + " · " + status
      );
    }
    for (const [i, status] of ["Online", "Pemeliharaan", "Offline"].entries()) {
      const { insertId: id } = await q(
        "insert into cctv_cameras(wilayah_id,nama,lokasi,lat,lng,status,catatan,publik,simulasi) values(?,?,?,?,?,?,?,1,1)",
        wilayah[i],
        "Simpang " + ["Dago", "Braga", "Riau"][i],
        daftar[i][2],
        daftar[i][4] + 0.003,
        daftar[i][5],
        status,
        ["Pemeriksaan rutin", "Pembersihan lensa", "Koneksi terputus"][i]
      );
      await q(
        "insert into cctv_status_history(kamera_id,status,catatan) select id,status,catatan from cctv_cameras where id=?",
        id
      );
    }
    await q(
      "insert into public_facilities(wilayah_id,nama,lokasi,lat,lng) values(?,'Taman Ganesha','Jl. Ganesha',-6.893,107.611)",
      wilayah[0]
    );
    await q(
      "insert into announcements(wilayah_id,nama,isi) values(?,'Kerja bakti di Coblong','Warga dapat berkumpul di taman pada Minggu pukul 07.00 untuk membersihkan saluran air. Bawa sarung tangan dan alat kebersihan.')",
      wilayah[0]
    );
  });
} finally {
  await kolam().end();
}
