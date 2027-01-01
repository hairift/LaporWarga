import { z } from "zod";
export class Masalah extends Error {
  constructor(pesan, kode = 400) {
    super(pesan);
    this.kode = kode;
  }
}
export function pastikan(syarat, pesan = "Akses ditolak", kode = 403) {
  if (!syarat) throw new Masalah(pesan, kode);
}
export const id = z.coerce.number().int().positive();
export const teks = (min, max) => z.string().trim().min(min).max(max);
export const nama = teks(2, 90);
export const email = z.string().trim().email().max(190).toLowerCase();
export const sandi = z
  .string()
  .min(12)
  .max(72)
  .refine((s) => Buffer.byteLength(s) <= 72);
export const titik = {
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  lokasi: teks(5, 180),
  wilayah_id: id,
};
export const laporan = z.object({
  ...titik,
  judul: teks(8, 120),
  isi: teks(20, 2000),
  kategori_id: id,
  urgensi: z.enum(["Rendah", "Sedang", "Tinggi"]),
  draf: z.boolean().default(false),
  id: id.nullish(),
});
export const publik = [
  "Terverifikasi",
  "Diproses",
  "Menunggu tindak lanjut",
  "Selesai",
  "Dibuka kembali",
];
export const status = z.enum([...publik, "Ditolak", "Dikirim", "Menunggu verifikasi"]);
export const pengelola = (u, w) => u?.hak === "semua" || (u?.hak === "wilayah" && w === u.wilayah_id);
export const admin = (u) => ["semua", "wilayah"].includes(u?.hak);
export const bolehModerasi = (u, w) => u?.hak === "moderasi" || pengelola(u, w);
export const bolehBaca = (u, r) =>
  publik.includes(r.status) ||
  u?.id === r.pengguna_id ||
  (r.status !== "Draft" &&
    (pengelola(u, r.wilayah_id) || (u?.hak === "tugas" && r.petugas_id === u.id)));
