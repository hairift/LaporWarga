import { createHash, randomBytes } from "node:crypto";
import { hash, compare } from "bcryptjs";
import { kueri } from "./database.js";
import { email, nama, pastikan, sandi } from "./validasi.js";
export function demoCepat() {
  const e = process.env;
  return (
    e.DEMO === "1" &&
    e.DEMO_CEPAT === "1" &&
    !!e.DEMO_PASSWORD &&
    e.HOST === "127.0.0.1" &&
    !e.VERCEL &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(e.APP_ORIGIN)
  );
}
export const sidik = (s) => createHash("sha256").update(s).digest("hex");
export const tokenDari = (r) =>
  sidik(r.headers.get("cookie")?.match(/(?:^|; *)lw=([a-f0-9]{64})(?:;|$)/)?.[1] || "");
export const gabung =
  " from users u join user_roles ur on ur.pengguna_id=u.id join roles r on r.id=ur.role_id ";
export async function pengguna(r) {
  const [u] = await kueri()(
    "select u.id,u.nama,u.email,u.wilayah_id,r.nama peran,coalesce((select p.nama from role_permissions rp join permissions p on p.id=rp.permission_id where rp.role_id=r.id and p.nama<>'lapor' limit 1),'lapor') hak" +
      gabung +
      "join sessions s on s.pengguna_id=u.id where token=? and akhir>now()",
    tokenDari(r)
  );
  return u || null;
}
export async function batasi(kunci, batas) {
  const q = kueri(),
    k = sidik(kunci + ":" + Math.floor(Date.now() / 600000));
  await q("insert into rate_limits(kunci) values(?) on duplicate key update jumlah=jumlah+1", k);
  pastikan(
    (await q("select jumlah from rate_limits where kunci=?", k))[0].jumlah <= batas,
    "Terlalu banyak percobaan. Tunggu hingga 10 menit.",
    429
  );
  if (Math.random() < 0.03) {
    await q("delete from rate_limits where waktu<now()-interval 1 day");
    await q("delete from sessions where akhir<now()");
  }
}
export async function autentikasi(q, aksi, d, u, r) {
  let token = "",
    pemilik = u?.id;
  if (["daftar", "masuk"].includes(aksi)) {
    const alamat = email.parse(d.email);
    if (aksi === "daftar") {
      const hasil = await q(
        "insert into users(nama,email,sandi) values(?,?,?)",
        nama.parse(d.nama),
        alamat,
        await hash(sandi.parse(d.sandi), 12)
      );
      pemilik = hasil.insertId;
      await q(
        "insert into user_roles(pengguna_id,role_id) select ?,id from roles where nama='Warga'",
        pemilik
      );
    } else {
      const [akun] = await q("select id,sandi from users where email=? for update", alamat);
      const cocok = await compare(sandi.parse(d.sandi), akun?.sandi || "$2b$12$" + "a".repeat(53));
      pastikan(akun && cocok, "Email atau kata sandi salah.", 401);
      pemilik = akun.id;
    }
    token = randomBytes(32).toString("hex");
    await q(
      "insert into sessions(pengguna_id,token,akhir) values(?,?,now()+interval 7 day)",
      pemilik,
      sidik(token)
    );
  } else if (aksi === "profil") {
    await q("update users set nama=? where id=?", nama.parse(d.nama), pemilik);
    return {};
  } else if (aksi === "sandi") {
    const [akun] = await q("select sandi from users where id=? for update", pemilik);
    pastikan(await compare(sandi.parse(d.lama), akun.sandi), "Kata sandi lama salah.");
    await q("update users set sandi=? where id=?", await hash(sandi.parse(d.sandi), 12), pemilik);
    await q("delete from sessions where pengguna_id=?", pemilik);
  }
  await q("delete from sessions where token=?", tokenDari(r));
  return {
    pemilik,
    cookie:
      "lw=" +
      token +
      "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
      (token ? 604800 : 0) +
      (process.env.APP_ORIGIN.startsWith("https:") ? "; Secure" : ""),
  };
}
