import { readFile } from "node:fs/promises";
import { kolam, kueri } from "../src/server/database.js";
const q = kueri();
try {
  for (const berkas of ["001.sql", "002.sql"])
    for (const sql of (await readFile(new URL(berkas, import.meta.url), "utf8")).split(";"))
      if (sql.trim()) await q(sql);
  const akses = {
    Warga: ["lapor"],
    Petugas: ["lapor", "tugas"],
    Moderator: ["lapor", "moderasi"],
    "Administrator wilayah": ["lapor", "wilayah"],
    "Super administrator": ["lapor", "semua"],
  };
  for (const [nama, izin] of Object.entries(akses)) {
    await q("insert ignore into roles(nama) values(?)", nama);
    for (const hak of izin) {
      await q("insert ignore into permissions(nama) values(?)", hak);
      await q(
        "insert ignore into role_permissions(role_id,permission_id) select r.id,p.id from roles r, permissions p where r.nama=? and p.nama=?",
        nama,
        hak
      );
    }
  }
  for (const nama of "Infrastruktur|Jalan rusak|Trotoar|Drainase|Banjir|Sampah|Kebersihan|Pencemaran|Lampu jalan|Fasilitas umum|Taman|Transportasi|Rambu lalu lintas|Pelayanan publik|Keamanan lingkungan|Hewan terlantar|Air dan sanitasi|Pohon tumbang|Ketertiban lingkungan|Kategori lainnya".split(
    "|"
  ))
    await q("insert ignore into categories(nama) values(?)", nama);
  console.log("Skema siap");
} finally {
  await kolam().end();
}
