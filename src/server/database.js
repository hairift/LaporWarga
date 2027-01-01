import mysql from "mysql2/promise";
let koneksi;
export function kolam() {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL belum diatur");
  return (koneksi ??= mysql.createPool({
    uri: process.env.DATABASE_URL,
    connectionLimit: 6,
    timezone: "local",
    ssl: process.env.DATABASE_TLS === "1" ? { rejectUnauthorized: true } : undefined,
  }));
}
export function kueri(db = kolam()) {
  return async (sql, ...nilai) => (await db.execute(sql, nilai))[0];
}
export async function transaksi(jalankan) {
  const db = await kolam().getConnection();
  try {
    await db.beginTransaction();
    const hasil = await jalankan(kueri(db));
    await db.commit();
    return hasil;
  } catch (e) {
    await db.rollback();
    throw e;
  } finally {
    db.release();
  }
}
