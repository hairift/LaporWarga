import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { layanan } from "../src/server/layanan.js";
import { kolam, kueri } from "../src/server/database.js";
const asal = "http://localhost:3000";
test("Alur tiket lintas peran pada basis data uji", async (t) => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(
    url && new URL(url).pathname.endsWith("_uji"),
    "Tentukan TEST_DATABASE_URL khusus dengan akhiran _uji"
  );
  Object.assign(process.env, { DATABASE_URL: url, APP_ORIGIN: asal, DEMO: "1", PENYIMPANAN: "lokal" });
  t.after(() => kolam().end());
  for (let i = 0; i < 2; i++) execFileSync(process.execPath, ["database/migrasi.js"]);
  if (!(await kueri()("select id from users limit 1")).length)
    execFileSync(process.execPath, ["database/demo.js"]);
  const sandi = process.env.DEMO_PASSWORD;
  async function kirim(cookie, aksi, data, kode = 200, foto = [], origin = asal) {
    const form = new FormData();
    form.set("aksi", aksi);
    form.set("data", JSON.stringify(data));
    foto.forEach((f) => form.append("foto", f));
    const muatan = new Response(form);
    const biner = await muatan.arrayBuffer();
    const r = await layanan(
      new Request(asal + "/api", {
        method: "POST",
        body: biner,
        headers: {
          origin,
          cookie,
          "x-laporwarga": "1",
          "content-type": muatan.headers.get("content-type"),
          "content-length": String(biner.byteLength),
        },
      })
    );
    const isi = await r.json();
    assert.equal(r.status, kode, aksi + " " + JSON.stringify(isi));
    return { ...isi, cookie: r.headers.get("set-cookie")?.split(";")[0] };
  }
  async function lihat(cookie = "", id = 0) {
    const r = await layanan(new Request(asal + "/api?detail=" + id, { headers: { cookie } }));
    assert.equal(r.status, 200);
    return r.json();
  }
  const email = randomUUID() + "@example.test";
  await kirim("", "daftar", { nama: "Dian", email, sandi }, 403, [], "https://example.test");
  const { cookie: warga } = await kirim("", "daftar", { nama: "Dian", email, sandi });
  const masuk = async (nama) =>
    (await kirim("", "masuk", { email: nama + "@example.test", sandi })).cookie;
  const admin = await masuk("admin"),
    petugas = await masuk("petugas"),
    wilayah = await masuk("wilayah"),
    moderator = await masuk("moderator");
  const data = await lihat(warga);
  const isi = {
    judul: "Trotoar dekat halte rusak",
    isi: "Ubin terlepas dekat pintu halte sisi timur.",
    lat: -6.91,
    lng: 107.6,
    wilayah_id: data.wilayah.find((w) => w.nama === "Cicendo").id,
    kategori_id: data.kategori[0].id,
    lokasi: "Jalan Pajajaran",
    urgensi: "Sedang",
  };
  const foto = new File([await readFile("public/demo/demo-3.webp")], "uji.webp", { type: "image/webp" });
  await kirim(warga, "buat", isi, 400, [new File(["salah"], "salah.png", { type: "image/png" })]);
  const { id } = await kirim(warga, "buat", { ...isi, draf: true }, 200, [foto, foto]);
  assert.equal((await lihat(admin, id)).detail, null);
  const gambar = (await lihat(warga, id)).detail.gambar;
  assert.equal(gambar.length, 2);
  const akses = (cookie) => layanan(new Request(asal + gambar[0].url, { headers: { cookie } }), true);
  assert.equal((await akses("")).status, 404);
  assert.equal((await akses(warga)).status, 200);
  await kirim(warga, "buat", { ...isi, id });
  const status = { id, status: "Terverifikasi", catatan: "Lokasi sudah dicek" };
  for (const c of [warga, wilayah, petugas, moderator]) await kirim(c, "status", status, 403);
  await kirim(admin, "status", status);
  assert.equal((await lihat("", id)).detail.status, status.status);
  await kirim(admin, "tugas", { id, petugas_id: (await lihat(petugas)).pengguna.id });
  await kirim(petugas, "status", { ...status, status: "Selesai" }, 200, [foto]);
  await kirim(warga, "komentar", { id, isi: "Terima kasih" });
  await kirim(warga, "simpan", { id });
  const detail = (await lihat(warga, id)).detail;
  assert.equal(detail.disimpan, 1);
  assert.equal(detail.riwayat.at(-1).status, "Selesai");
  assert.equal(detail.gambar.at(-1).bukti, 1);
  assert.equal((await lihat("", id)).detail.komentar.length, 0);
  await kirim(moderator, "moderasi", { id: detail.komentar[0].id });
  assert.equal((await lihat("", id)).detail.komentar.length, 1);
  await kirim(warga, "kelola", { jenis: "kategori", nama: "Uji" }, 403);
  await kirim(admin, "kelola", { jenis: "kategori", nama: randomUUID() });
  await kirim(warga, "profil", { nama: "Dian Warga" });
  await kirim(warga, "sandi", { lama: sandi, sandi: email });
  assert.equal((await lihat(warga)).pengguna, null);
  const masukLagi = await kirim("", "masuk", { email, sandi: email });
  await kirim(masukLagi.cookie, "keluar", {});
  assert.equal((await lihat(masukLagi.cookie)).pengguna, null);
});
