import { z } from "zod";
import { id, teks, pastikan } from "./validasi.js";

export async function kegiatan(q, saya) {
  if (!saya) return { agenda: [], jajak: [] };
  const [agenda, jajak, suara] = await Promise.all([
    q(
      `select a.id,a.nama,a.lokasi,a.waktu,count(p.pengguna_id) jumlah,
 coalesce(max(p.pengguna_id=?),0) ikut from events a left join event_participants p on a.id=p.agenda_id
 where a.waktu>now() group by a.id,a.nama,a.lokasi,a.waktu order by a.waktu`,
      saya
    ),
    q("select id,nama,opsi,ditutup from polls order by ditutup,id desc limit 20"),
    q(
      "select jajak_id,pilihan,count(*) jumlah,max(pengguna_id=?) milik from poll_votes group by jajak_id,pilihan",
      saya
    ),
  ]);
  for (const j of jajak) {
    const pilihan = suara.filter((s) => s.jajak_id === j.id);
    if (typeof j.opsi === "string") j.opsi = JSON.parse(j.opsi);
    j.hasil = j.opsi.map((_, i) => pilihan.find((s) => s.pilihan === i)?.jumlah || 0);
    j.pilihan = pilihan.find((s) => s.milik)?.pilihan ?? null;
  }
  return { agenda, jajak };
}
export async function partisipasi(q, aksi, d, u) {
  if (aksi === "baca") {
    await q(
      "insert ignore into notification_reads(notifikasi_id) select id from notifications where pengguna_id=?",
      u.id
    );
    return {};
  }
  if (aksi === "ikut") {
    const nomor = id.parse(d.id);
    const [a] = await q("select id from events where id=? and waktu>now() for update", nomor);
    pastikan(a, "Kegiatan sudah berakhir.", 409);
    if (z.boolean().parse(d.ikut))
      await q("insert ignore into event_participants(agenda_id,pengguna_id) values(?,?)", nomor, u.id);
    else await q("delete from event_participants where agenda_id=? and pengguna_id=?", nomor, u.id);
    return { id: nomor };
  }
  if (aksi === "pilih") {
    const nomor = id.parse(d.id);
    const [j] = await q(
      "select json_length(opsi) jumlah from polls where id=? and ditutup=0 for update",
      nomor
    );
    pastikan(j, "Pemungutan suara sudah ditutup.", 409);
    const pilihan = z
      .number()
      .int()
      .min(0)
      .max(j.jumlah - 1)
      .parse(d.pilihan);
    await q(
      "insert into poll_votes(jajak_id,pengguna_id,pilihan) values(?,?,?) on duplicate key update pilihan=values(pilihan),waktu=now()",
      nomor,
      u.id,
      pilihan
    );
    return { id: nomor };
  }
  pastikan(u.hak === "semua");
  if (aksi === "tutup") {
    const nomor = id.parse(d.id);
    await q("update polls set ditutup=1 where id=?", nomor);
    return { id: nomor };
  }
  if (aksi === "agenda") {
    const waktu = z.coerce.date().parse(d.waktu);
    pastikan(waktu.getTime() > Date.now(), "Pilih waktu mendatang.", 400);
    const hasil = await q(
      "insert into events(nama,lokasi,waktu,pembuat) values(?,?,?,?)",
      teks(4, 100).parse(d.nama),
      teks(3, 120).parse(d.lokasi),
      waktu,
      u.id
    );
    return { id: hasil.insertId };
  }
  const opsi = z.array(teks(1, 70)).min(2).max(5).parse(d.opsi);
  pastikan(
    new Set(opsi.map((o) => o.toLowerCase())).size === opsi.length,
    "Pilihan harus berbeda.",
    400
  );
  const hasil = await q(
    "insert into polls(nama,opsi,pembuat) values(?,?,?)",
    teks(5, 150).parse(d.nama),
    JSON.stringify(opsi),
    u.id
  );
  return { id: hasil.insertId };
}
