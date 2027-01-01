import { dalamKawasan, batasLokasi } from "../kawasan.js";
import { randomBytes } from "node:crypto";
import {
  id,
  laporan,
  status,
  teks,
  pastikan,
  publik,
  pengelola,
  bolehBaca,
  bolehModerasi,
} from "./validasi.js";
import { dariLaporan } from "./repositori.js";
async function catat(q, nomor, u, tahap, catatan, foto, bukti) {
  await q(
    "insert into report_status_history(laporan_id,pengguna_id,status,catatan) values(?,?,?,?)",
    nomor,
    u.id,
    tahap,
    catatan
  );
  for (const objek of foto)
    await q("insert into report_images(laporan_id,objek,bukti) values(?,?,?)", nomor, objek, bukti);
  if (tahap !== "Draft")
    await q(
      "insert into notifications(laporan_id,pengguna_id,isi) select id,pengguna_id,concat(tiket,' · ',?) from reports where id=?",
      tahap,
      nomor
    );
}
async function buat(q, d, u, foto) {
  const { id: awal, draf, ...isi } = laporan.parse(d);
  if (process.env.DEMO === "1" && isi.lat != null)
    pastikan(dalamKawasan(isi.lat, isi.lng), batasLokasi, 400);
  const tahap = draf ? "Draft" : "Dikirim";
  let nomor = awal;
  if (nomor) {
    const [lama] = await q("select * from reports where id=? for update", nomor);
    pastikan(lama?.pengguna_id === u.id && lama.status === "Draft");
    const [jumlah] = await q("select count(*) n from report_images where laporan_id=?", nomor);
    pastikan(jumlah.n + foto.length <= 3, "Maksimal tiga foto termasuk foto draf.", 400);
    await q(
      "update reports set " +
        Object.keys(isi)
          .map((k) => k + "=?")
          .join(",") +
        ",status=? where id=?",
      ...Object.values(isi),
      tahap,
      nomor
    );
  } else {
    const tiket = "LW-" + randomBytes(6).toString("hex").toUpperCase();
    nomor = (
      await q(
        "insert into reports(tiket,pengguna_id,status," +
          Object.keys(isi).join(",") +
          ") values(?,?,?," +
          Object.keys(isi)
            .map(() => "?")
            .join(",") +
          ")",
        tiket,
        u.id,
        tahap,
        ...Object.values(isi)
      )
    ).insertId;
  }
  await catat(q, nomor, u, tahap, draf ? "Draf disimpan" : "Laporan diterima", foto, false);
  return { id: nomor };
}
export async function laporkan(q, aksi, d, u, foto) {
  if (aksi === "buat") return buat(q, d, u, foto);
  const nomor = id.parse(d.id);
  if (aksi === "moderasi") {
    const [c] = await q(
      "select l.wilayah_id from report_comments c join reports l on c.laporan_id=l.id where c.id=? for update",
      nomor
    );
    pastikan(c && bolehModerasi(u, c.wilayah_id));
    await q("update report_comments set terbit=1-terbit where id=?", nomor);
    return { id: nomor };
  }
  const [r] = await q("select l.*,a.petugas_id" + dariLaporan + "where l.id=? for update", nomor);
  pastikan(r && bolehBaca(u, r) && r.status !== "Draft");
  const berwenang = pengelola(u, r.wilayah_id);
  switch (aksi) {
    case "simpan": {
      const hasil = await q("delete from bookmarks where pengguna_id=? and laporan_id=?", u.id, nomor);
      if (!hasil.affectedRows)
        await q("insert into bookmarks(pengguna_id,laporan_id) values(?,?)", u.id, nomor);
      break;
    }
    case "komentar":
      pastikan(publik.includes(r.status));
      await q(
        "insert into report_comments(laporan_id,pengguna_id,isi,terbit) values(?,?,?,?)",
        nomor,
        u.id,
        teks(3, 500).parse(d.isi),
        berwenang || u.hak === "moderasi" || (u.hak === "tugas" && r.petugas_id === u.id)
      );
      break;
    case "tugas": {
      pastikan(berwenang);
      const petugas = id.parse(d.petugas_id);
      const [orang] = await q(
        "select u.wilayah_id from users u join user_roles ur on ur.pengguna_id=u.id join roles r on r.id=ur.role_id where u.id=? and r.nama='Petugas'",
        petugas
      );
      pastikan(orang && (u.hak === "semua" || orang.wilayah_id === r.wilayah_id));
      await q(
        "insert into report_assignments(laporan_id,petugas_id) values(?,?) on duplicate key update petugas_id=values(petugas_id),waktu=now()",
        nomor,
        petugas
      );
      await q(
        "insert into notifications(laporan_id,pengguna_id,isi) values(?,?,?)",
        nomor,
        petugas,
        "Penugasan baru · " + r.tiket
      );
      break;
    }
    case "status": {
      const tahap = status.parse(d.status);
      pastikan(
        berwenang ||
          (u.hak === "tugas" &&
            r.petugas_id === u.id &&
            publik.includes(r.status) &&
            r.status !== "Selesai" &&
            ["Diproses", "Menunggu tindak lanjut", "Selesai"].includes(tahap))
      );
      pastikan(!foto.length || tahap === "Selesai");
      const duplikat = id.nullish().parse(d.duplikat_id) ?? null;
      if (duplikat) {
        pastikan(berwenang && duplikat !== nomor && tahap === "Ditolak");
        const [lain] = await q("select status from reports where id=?", duplikat);
        pastikan(lain && publik.includes(lain.status));
      }
      await q("update reports set status=?,duplikat_id=? where id=?", tahap, duplikat, nomor);
      await catat(q, nomor, u, tahap, teks(5, 500).parse(d.catatan), foto, true);
      break;
    }
    default:
      pastikan(false, "Tindakan tidak dikenal.", 400);
  }
  return { id: nomor };
}
