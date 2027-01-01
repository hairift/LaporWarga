import { kueri } from "./database.js";
import { kegiatan } from "./lingkungan.js";
import { demoCepat, gabung } from "./autentikasi.js";
import { admin, bolehBaca, bolehModerasi, publik, pengelola } from "./validasi.js";
export const dariLaporan = " from reports l left join report_assignments a on a.laporan_id=l.id ";
const url = (objek) => (objek?.startsWith("demo-") ? "/demo/" + objek : "/foto?id=" + objek);
export async function baca(u, nomor) {
  const q = kueri(),
    semua = u?.hak === "semua",
    pengurus = admin(u),
    saya = u?.id || 0;
  const wilayah = u?.hak === "wilayah" ? u.wilayah_id : 0;
  const baris = await q(
    `select l.*,a.petugas_id,k.nama kategori,w.nama wilayah,
exists(select 1 from bookmarks where laporan_id=l.id and pengguna_id=?) disimpan,
(select objek from report_images where laporan_id=l.id order by id limit 1) foto
${dariLaporan} join categories k on k.id=l.kategori_id join regions w on w.id=l.wilayah_id
where l.status in (?,?,?,?,?) or l.pengguna_id=? or (l.status<>'Draft' and (?=1 or l.wilayah_id=? or a.petugas_id=?)) order by l.waktu desc,l.id desc`,
    saya,
    ...publik,
    saya,
    Number(semua),
    wilayah,
    u?.hak === "tugas" ? saya : 0
  );
  const laporan = baris
    .filter((r) => bolehBaca(u, r))
    .map(({ pengguna_id, ...r }) => {
      const milik = pengguna_id === saya;
      if (!pengelola(u, r.wilayah_id) && u?.hak !== "tugas") r.petugas_id = null;
      if (!milik && !pengelola(u, r.wilayah_id) && r.petugas_id !== saya) {
        r.lat = Number(r.lat.toFixed(3));
        r.lng = Number(r.lng.toFixed(3));
      }
      return {
        ...r,
        foto: r.foto ? url(r.foto) : null,
        milik: Number(milik),
        publik: Number(publik.includes(r.status)),
      };
    });
  let detail = laporan.find((r) => r.id === nomor);
  if (detail) {
    const tinjau = bolehModerasi(u, detail.wilayah_id);
    const riwayat = await q(
      "select status,catatan,waktu from report_status_history where laporan_id=? order by id",
      nomor
    );
    if (!detail.milik && !tinjau && detail.petugas_id !== saya)
      for (const h of riwayat) if (!publik.includes(h.status)) h.catatan = "";
    const komentar = await q(
      "select c.id,c.isi,c.waktu,c.terbit,r.nama peran from report_comments c join user_roles ur on ur.pengguna_id=c.pengguna_id join roles r on r.id=ur.role_id where c.laporan_id=? and (c.terbit=1 or c.pengguna_id=? or ?=1) order by c.id",
      nomor,
      saya,
      Number(tinjau)
    );
    const gambar = (
      await q("select objek,bukti from report_images where laporan_id=? order by id", nomor)
    ).map((g) => ({ url: url(g.objek), bukti: g.bukti }));
    detail = { ...detail, riwayat, komentar, gambar };
  }
  const [kategori, daerah, fasilitas, kamera, pengumuman, notifikasi, akun, audit, gangguan] =
    await Promise.all([
      q("select id,nama from categories order by nama"),
      q("select id,nama from regions order by nama"),
      q("select * from public_facilities"),
      q(
        "select id,nama,lokasi,lat,lng,wilayah_id,publik,simulasi,status,(select video from camera_samples where kamera_id=cctv_cameras.id) video,if(?=1 or wilayah_id=?,catatan,'') catatan from cctv_cameras where publik=1 or ?=1 or wilayah_id=?",
        Number(semua),
        wilayah,
        Number(semua),
        wilayah
      ),
      q("select * from announcements order by id desc"),
      u
        ? q(
            "select id,isi,laporan_id,waktu,exists(select 1 from notification_reads where notifikasi_id=notifications.id) dibaca from notifications where pengguna_id=? order by id desc limit 100",
            saya
          )
        : [],
      pengurus
        ? q(
            "select u.id,u.nama,r.nama peran,u.wilayah_id" +
              gabung +
              "where ?=1 or (u.wilayah_id=? and r.nama='Petugas')",
            Number(semua),
            wilayah
          )
        : [],
      semua ? q("select aksi,waktu,pengguna_id from audit_logs order by id desc limit 100") : [],
      pengurus
        ? q(
            "select h.* from cctv_status_history h join cctv_cameras c on c.id=h.kamera_id where ?=1 or c.wilayah_id=? order by h.id desc",
            Number(semua),
            wilayah
          )
        : [],
    ]);
  return {
    ...(await kegiatan(q, saya)),
    demoCepat: demoCepat(),
    demo: process.env.DEMO === "1",
    pengguna: u,
    laporan,
    kategori,
    wilayah: daerah,
    fasilitas,
    kamera,
    pengumuman,
    notifikasi,
    akun,
    audit,
    gangguan,
    detail: detail || null,
  };
}
