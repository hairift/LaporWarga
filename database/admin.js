import { transaksi, kolam } from "../src/server/database.js";
import { email } from "../src/server/validasi.js";
try {
  const alamat = email.parse(process.argv[2]);
  await transaksi(async (q) => {
    const [u] = await q("select id from users where email=? for update", alamat);
    if (!u) throw Error("Akun belum terdaftar");
    const [sudah] = await q(
      "select ur.id from user_roles ur join roles r on ur.role_id=r.id where r.nama='Super administrator'"
    );
    if (sudah) throw Error("Administrator pertama sudah ada");
    await q(
      "update user_roles set role_id=(select id from roles where nama='Super administrator') where pengguna_id=?",
      u.id
    );
    await q("delete from sessions where pengguna_id=?", u.id);
    await q("insert into audit_logs(pengguna_id,aksi) values(?,'Administrator awal')", u.id);
  });
} finally {
  await kolam().end();
}
