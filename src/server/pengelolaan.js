import { dalamKawasan, batasLokasi } from "../kawasan.js";
import { z } from "zod";
import { pastikan, id, nama, teks, titik, pengelola, admin } from "./validasi.js";
const jenisData = {
  kategori: ["categories", z.object({ nama })],
  wilayah: ["regions", z.object({ nama })],
  pengumuman: ["announcements", z.object({ nama, isi: teks(2, 3000), wilayah_id: id })],
  fasilitas: ["public_facilities", z.object({ nama, ...titik })],
  kamera: [
    "cctv_cameras",
    z.object({
      nama,
      ...titik,
      publik: z.boolean().default(false),
      status: z.enum(["Online", "Offline", "Pemeliharaan"]),
      catatan: teks(0, 1000).default(""),
    }),
  ],
};
export async function kelola(q, aksi, d, u) {
  pastikan(admin(u));
  if (aksi === "peran") {
    const nomor = id.parse(d.id);
    pastikan(u.hak === "semua" && nomor !== u.id);
    const [role] = await q("select id,nama from roles where nama=?", nama.parse(d.peran));
    pastikan(role, "Peran tidak dikenal.", 400);
    const wilayah = ["Petugas", "Administrator wilayah"].includes(role.nama)
      ? id.parse(d.wilayah_id)
      : (id.nullish().parse(d.wilayah_id) ?? null);
    await q("update users set wilayah_id=? where id=?", wilayah, nomor);
    await q("update user_roles set role_id=? where pengguna_id=?", role.id, nomor);
    await q("delete from sessions where pengguna_id=?", nomor);
    await q("delete from report_assignments where petugas_id=?", nomor);
    return { id: nomor };
  }
  pastikan(Object.hasOwn(jenisData, d.jenis));
  const [tabel, skema] = jenisData[d.jenis],
    nilai = skema.parse(d);
  if (process.env.DEMO === "1" && nilai.lat != null)
    pastikan(dalamKawasan(nilai.lat, nilai.lng), batasLokasi, 400);
  pastikan(pengelola(u, nilai.wilayah_id));
  let nomor = id.nullish().parse(d.id);
  if (nomor) {
    const [lama] = await q("select * from " + tabel + " where id=? for update", nomor);
    pastikan(lama && pengelola(u, lama.wilayah_id));
    await q(
      "update " +
        tabel +
        " set " +
        Object.keys(nilai)
          .map((k) => k + "=?")
          .join(",") +
        " where id=?",
      ...Object.values(nilai),
      nomor
    );
  } else {
    if (d.jenis === "kamera") nilai.simulasi = process.env.DEMO === "1";
    nomor = (
      await q(
        "insert into " +
          tabel +
          "(" +
          Object.keys(nilai).join(",") +
          ") values(" +
          Object.keys(nilai)
            .map(() => "?")
            .join(",") +
          ")",
        ...Object.values(nilai)
      )
    ).insertId;
  }
  if (d.jenis === "kamera")
    await q(
      "insert into cctv_status_history(kamera_id,status,catatan) values(?,?,?)",
      nomor,
      nilai.status,
      nilai.catatan
    );
  return { id: nomor };
}
