import { hash } from "bcryptjs";
import { kolam, transaksi } from "../src/server/database.js";
if (process.env.DEMO !== "1" || !(process.env.DEMO_PASSWORD?.length >= 12))
  throw Error("Aktifkan DEMO dan atur DEMO_PASSWORD di basis data simulasi kosong");
try {
  await transaksi(async (q) => {
    if ((await q("select id from users limit 1")).length) throw Error("Basis data sudah berisi akun");
    const wilayah = [];
    for (const nama of ["Blok A", "Blok B", "Blok C", "Blok D"])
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
        "Jalan berlubang di dekat gerbang utama",
        "Jalan rusak",
        "Jalan masuk, Blok A",
        "Lubang tertutup genangan saat hujan. Pengendara dari arah utara sulit melihatnya.",
        -6.752,
        108.526,
        "Diproses",
      ],
      [
        "Sampah menumpuk di tepi jalan",
        "Sampah",
        "Area penampungan, Blok B",
        "Beberapa kantong sampah di samping bak mulai menghalangi jalur pejalan kaki.",
        -6.753,
        108.527,
        "Terverifikasi",
      ],
      [
        "Lampu jalan rusak di dekat pos ronda",
        "Lampu jalan",
        "Sisi timur pos ronda, Blok C",
        "Tiang di sisi timur jalan bengkok. Lampu sudah dua malam tidak menyala.",
        -6.754,
        108.526,
        "Selesai",
      ],
      [
        "Ubin pemandu trotoar terangkat",
        "Trotoar",
        "Jalur pejalan kaki, Blok D",
        "Akar pohon mengangkat beberapa ubin di tengah jalur pemandu.",
        -6.753,
        108.525,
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
    const kamera = [
      ["Gerbang utama", "Jalur masuk perumahan", -6.7521, 108.5258, "Online", "gerbang"],
      ["Taman warga", "Jalur sepeda dekat taman", -6.7529, 108.5267, "Online", "taman"],
      ["Pos ronda", "Sisi timur pos ronda", -6.754, 108.5261, "Pemeliharaan", null],
      ["Lapangan", "Pintu lapangan olahraga", -6.7532, 108.525, "Offline", null],
    ];
    for (const [i, [nama, lokasi, lat, lng, status, video]] of kamera.entries()) {
      const { insertId: id } = await q(
        "insert into cctv_cameras(wilayah_id,nama,lokasi,lat,lng,status,catatan,publik,simulasi) values(?,?,?,?,?,?,?,1,1)",
        wilayah[i],
        nama,
        lokasi,
        lat,
        lng,
        status,
        ["Pemeriksaan rutin", "Jalur pejalan kaki", "Pembersihan lensa", "Koneksi terputus"][i]
      );
      if (video) await q("insert into camera_samples(kamera_id,video) values(?,?)", id, video);
      await q(
        "insert into cctv_status_history(kamera_id,status,catatan) select id,status,catatan from cctv_cameras where id=?",
        id
      );
      await q(
        "insert into public_facilities(wilayah_id,nama,lokasi,lat,lng) values(?,?,?,?,?)",
        wilayah[i],
        ["Pos keamanan", "Taman warga", "Balai warga", "Lapangan olahraga"][i],
        lokasi,
        lat,
        lng
      );
    }
    await q(
      "insert into announcements(wilayah_id,nama,isi) values(?,?,?),(?,?,?)",
      wilayah[0],
      "Jadwal angkut sampah",
      "Letakkan sampah terpilah di depan rumah sebelum pukul 07.00 setiap Senin, Rabu, dan Jumat.",
      wilayah[1],
      "Perawatan taman warga",
      "Gunakan jalur sisi barat selama perbaikan paving di sisi timur taman."
    );
    for (const [nama, lokasi, hari, jam] of [
      ["Kerja bakti saluran air", "Pos keamanan, Blok A", 3, 7],
      ["Senam pagi bersama", "Taman warga, Blok B", 5, 6],
      ["Rapat pengurus dan warga", "Balai warga, Blok C", 10, 19],
    ]) {
      const waktu = new Date();
      waktu.setUTCDate(waktu.getUTCDate() + hari);
      waktu.setUTCHours(jam - 7, 0, 0, 0);
      await q(
        "insert into events(nama,lokasi,waktu,pembuat) values(?,?,?,?)",
        nama,
        lokasi,
        waktu,
        akun[4]
      );
    }
    const { insertId: jajak } = await q(
      "insert into polls(nama,opsi,pembuat) values(?,?,?)",
      "Fasilitas mana yang perlu kita benahi lebih dulu?",
      JSON.stringify(["Lampu jalan", "Saluran air", "Alat bermain di taman"]),
      akun[4]
    );
    for (const [i, pilihan] of [1, 0, 1, 2].entries())
      await q(
        "insert into poll_votes(jajak_id,pengguna_id,pilihan) values(?,?,?)",
        jajak,
        akun[i + 1],
        pilihan
      );
    const { insertId: baru } = await q(
      "insert into reports(tiket,pengguna_id,kategori_id,wilayah_id,judul,isi,lokasi,lat,lng,urgensi,status) select 'LW-270104',?,id,?,'Saluran air tersumbat daun','Setelah hujan, air meluap ke jalan di dekat taman.','Tikungan taman, Blok B',-6.7526,108.5265,'Sedang','Dikirim' from categories where nama='Drainase'",
      akun[0],
      wilayah[1]
    );
    await q(
      "insert into report_status_history(laporan_id,pengguna_id,status,catatan) values(?,?,'Dikirim','Menunggu pemeriksaan pengurus')",
      baru,
      akun[0]
    );
    await q(
      "insert into notifications(laporan_id,pengguna_id,isi) values(?,?,'Saluran air tersumbat daun · Dikirim')",
      baru,
      akun[0]
    );
  });
} finally {
  await kolam().end();
}
