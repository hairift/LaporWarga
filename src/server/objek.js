import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import sharp from "sharp";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { pastikan, Masalah } from "./validasi.js";
const folder = ".lokal/foto/";
async function objek(aksi, kunci, isi) {
  const env = process.env;
  pastikan(/^[a-f0-9-]{36}\.webp$/.test(kunci), "Foto tidak ditemukan", 404);
  if (env.PENYIMPANAN === "lokal" && !env.VERCEL) {
    if (aksi === "baca") return readFile(folder + kunci);
    if (aksi === "hapus") return unlink(folder + kunci);
    await mkdir(folder, { recursive: true });
    return writeFile(folder + kunci, isi);
  }
  pastikan(
    env.S3_BUCKET && env.S3_ENDPOINT && env.S3_ACCESS_KEY && env.S3_SECRET_KEY,
    "Penyimpanan foto belum tersedia.",
    503
  );
  const s3 = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION || "auto",
    credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
  });
  const data = { Bucket: env.S3_BUCKET, Key: kunci };
  if (aksi === "baca") return (await s3.send(new GetObjectCommand(data))).Body.transformToByteArray();
  if (aksi === "hapus") return s3.send(new DeleteObjectCommand(data));
  return s3.send(new PutObjectCommand({ ...data, Body: isi, ContentType: "image/webp" }));
}
export const bacaFoto = (kunci) => objek("baca", kunci);
export const bersihkan = (daftar) => Promise.allSettled(daftar.map((k) => objek("hapus", k)));
export async function unggah(berkas, daftar) {
  pastikan(
    berkas.length <= 3 && berkas.reduce((a, f) => a + f.size, 0) <= 3800000,
    "Maksimal tiga foto dengan total 3,8 MB.",
    413
  );
  for (const f of berkas) {
    pastikan(
      f.size <= 3 * 1024 * 1024 && ["image/jpeg", "image/png", "image/webp"].includes(f.type),
      "Gunakan JPEG, PNG atau WebP maksimal 3 MB.",
      400
    );
    let isi;
    try {
      const gambar = sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 25000000 });
      const meta = await gambar.metadata();
      if ("image/" + meta.format !== f.type || meta.pages > 1) throw Error();
      isi = await gambar
        .rotate()
        .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 83 })
        .toBuffer();
    } catch {
      throw new Masalah("Foto tidak valid atau resolusi terlalu besar.");
    }
    const kunci = randomUUID() + ".webp";
    await objek("simpan", kunci, isi);
    daftar.push(kunci);
  }
}
