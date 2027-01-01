import { ZodError } from "zod";
import { transaksi, kueri } from "./database.js";
import { partisipasi } from "./lingkungan.js";
import { demoCepat, pengguna, autentikasi, batasi } from "./autentikasi.js";
import { laporkan } from "./pelaporan.js";
import { kelola } from "./pengelolaan.js";
import { baca, dariLaporan } from "./repositori.js";
import { unggah, bersihkan, bacaFoto } from "./objek.js";
import { pastikan, Masalah, bolehBaca, email } from "./validasi.js";
const kepala = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const jawab = (isi, status = 200, cookie) =>
  Response.json(isi, { status, headers: { ...kepala, ...(cookie ? { "Set-Cookie": cookie } : {}) } });
async function tulis(r, u, foto) {
  pastikan(
    process.env.APP_ORIGIN &&
      r.headers.get("origin") === process.env.APP_ORIGIN &&
      r.headers.get("x-laporwarga") === "1",
    "Asal permintaan tidak sesuai."
  );
  const ukuran = Number(r.headers.get("content-length"));
  pastikan(ukuran > 0 && ukuran < 4100000, "Periksa ukuran unggahan.", 413);
  const form = await r.formData().catch(() => {
    throw new Masalah("Format formulir tidak valid.");
  });
  const aksi = form.get("aksi"),
    d = JSON.parse(form.get("data"));
  pastikan(
    typeof aksi === "string" && d && typeof d === "object" && !Array.isArray(d),
    "Data tidak valid.",
    400
  );
  if (aksi === "demo") {
    pastikan(
      demoCepat() &&
        ["warga", "admin"].includes(d.peran) &&
        new URL(r.url).host === new URL(process.env.APP_ORIGIN).host
    );
    await batasi("demo:" + d.peran, 40);
  }
  const tamu = ["masuk", "daftar"].includes(aksi);
  pastikan(tamu || aksi === "demo" || u, "Silakan masuk kembali.", 401);
  if (tamu) await batasi("login:" + email.parse(d.email), 7);
  await batasi(
    tamu || aksi === "demo"
      ? "tamu:" + (process.env.VERCEL ? r.headers.get("x-real-ip") : "lokal")
      : "akun:" + u.id,
    tamu ? 60 : 90
  );
  if (["buat", "status"].includes(aksi)) await unggah(form.getAll("foto"), foto);
  const hasil = await transaksi(async (q) => {
    let hasil;
    if (aksi === "demo")
      hasil = await autentikasi(
        q,
        "masuk",
        { email: d.peran + "@example.test", sandi: process.env.DEMO_PASSWORD },
        u,
        r
      );
    else if (["agenda", "ikut", "jajak", "pilih", "tutup", "baca"].includes(aksi))
      hasil = await partisipasi(q, aksi, d, u);
    else if (["masuk", "daftar", "keluar", "profil", "sandi"].includes(aksi))
      hasil = await autentikasi(q, aksi, d, u, r);
    else if (["kelola", "peran"].includes(aksi)) hasil = await kelola(q, aksi, d, u);
    else hasil = await laporkan(q, aksi, d, u, foto);
    await q(
      "insert into audit_logs(pengguna_id,aksi) values(?,?)",
      hasil.pemilik || u.id,
      [aksi, aksi === "kelola" ? d.jenis : null, hasil.id].filter(Boolean).join(" ")
    );
    return hasil;
  });
  return jawab({ id: hasil.id }, 200, hasil.cookie);
}
export async function layanan(r, gambar = false) {
  const foto = [];
  try {
    const u = await pengguna(r),
      parameter = new URL(r.url).searchParams;
    if (gambar) {
      const objek = parameter.get("id");
      const [l] = await kueri()(
        "select l.*,a.petugas_id" +
          dariLaporan +
          "join report_images g on g.laporan_id=l.id where g.objek=?",
        objek
      );
      pastikan(l && bolehBaca(u, l), "Foto tidak ditemukan.", 404);
      return new Response(await bacaFoto(objek), {
        headers: { ...kepala, "Content-Type": "image/webp" },
      });
    }
    if (r.method === "GET") return jawab(await baca(u, Number(parameter.get("detail"))));
    return await tulis(r, u, foto);
  } catch (e) {
    await bersihkan(foto);
    if (e instanceof Masalah) return jawab({ pesan: e.message }, e.kode);
    if (e instanceof ZodError)
      return jawab({ pesan: "Periksa isian " + e.issues[0].path.join(" ") + " dan panjang teks." }, 400);
    if (e instanceof SyntaxError || e.code === "ER_NO_REFERENCED_ROW_2")
      return jawab({ pesan: "Data tidak valid." }, 400);
    if (e.code === "ER_DUP_ENTRY") return jawab({ pesan: "Data sudah terdaftar." }, 409);
    console.error("Permintaan gagal", e.code || e.name);
    return jawab({ pesan: "Layanan sedang terganggu. Coba lagi nanti." }, 500);
  }
}
