import { createMemo, createSignal, For, onMount, Show } from "solid-js";
import Bell from "lucide-solid/icons/bell";
import ChevronRight from "lucide-solid/icons/chevron-right";
import LogOut from "lucide-solid/icons/log-out";
import Plus from "lucide-solid/icons/plus";
import Settings2 from "lucide-solid/icons/settings-2";
import { Isian, KataSandi, tanggal } from "./Isian";
import { Tiket } from "./Tiket";
import "./akun.css";

export { Admin, Kamera } from "./Pengelola";

function Akses(p) {
  const [tujuan, ubahTujuan] = createSignal("");
  onMount(() => {
    const lanjut = new URLSearchParams(location.search).get("lanjut");
    if (/^\/(buat|detail|warga|profil|laporan|peta|admin|cctv)(\?[^#]*)?$/.test(lanjut))
      ubahTujuan(lanjut);
  });
  const tautan = () =>
    (p.baru ? "/masuk" : "/daftar") + (tujuan() ? "?lanjut=" + encodeURIComponent(tujuan()) : "");
  return (
    <div class="ak wadah ak-akses">
      <section>
        <h1>{p.baru ? "Buat akun warga" : "Masuk ke LaporWarga"}</h1>
        <p>
          {p.baru
            ? "Daftar untuk mengirim laporan dan menerima kabar dari petugas."
            : "Pantau laporan dan tanggapan petugas di lingkunganmu."}
        </p>
        <Isian
          tombol={p.baru ? "Daftar" : "Masuk"}
          sibuk={p.sibuk}
          simpan={(nilai) => p.kirim(p.baru ? "daftar" : "masuk", nilai)}
          selesai={() => location.assign(tujuan() || "/warga")}
        >
          <Show when={p.baru}>
            <label>
              Nama lengkap
              <input name="nama" required minlength="2" maxlength="80" autocomplete="name" />
            </label>
          </Show>
          <label>
            Alamat email
            <input type="email" name="email" autocomplete="email" maxlength="190" required />
          </label>
          <KataSandi baru={p.baru} />
        </Isian>
        <p class="ak-ganti">
          {p.baru ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <a href={tautan()}>{p.baru ? "Masuk" : "Daftar sekarang"}</a>
        </p>
      </section>
      <div class="ak-ilustrasi" aria-hidden="true">
        <img src="/brand/bandung.webp" alt="" />
      </div>
    </div>
  );
}

export function Masuk(p) {
  return <Akses {...p} />;
}

export function Daftar(p) {
  return <Akses {...p} baru />;
}

export function Profil(p) {
  const pengguna = () => p.data.pengguna;
  async function keluar() {
    await p.kirim("keluar", {}).then(
      () => location.assign("/"),
      () => {}
    );
  }
  return (
    <div class="ak wadah ak-ruang">
      <div class="ak-kepala">
        <h1>Pengaturan akun</h1>
        <button type="button" class="tombol sekunder" disabled={p.sibuk} onClick={keluar}>
          <LogOut size={18} />
          Keluar
        </button>
      </div>
      <div class="ak-profil">
        <section>
          <h2>Profil</h2>
          <p>
            {pengguna().email} · {pengguna().peran}
          </p>
          <Isian
            tombol="Simpan nama"
            pesan="Nama berhasil diperbarui."
            sibuk={p.sibuk}
            simpan={(nilai) => p.kirim("profil", nilai)}
          >
            <label>
              Nama lengkap
              <input
                name="nama"
                required
                minlength="2"
                maxlength="80"
                value={pengguna().nama}
                autocomplete="name"
              />
            </label>
          </Isian>
        </section>
        <section>
          <h2>Ganti kata sandi</h2>
          <p>Setelah menyimpan, masuk kembali dengan kata sandi baru.</p>
          <Isian
            tombol="Ganti kata sandi"
            sibuk={p.sibuk}
            simpan={(nilai) => p.kirim("sandi", nilai)}
            selesai={() => location.assign("/masuk")}
          >
            <input
              hidden
              readOnly
              name="username"
              value={pengguna().email}
              autocomplete="username"
              disabled
            />
            <KataSandi nama="lama" judul="Kata sandi saat ini" />
            <KataSandi baru judul="Kata sandi baru" />
          </Isian>
        </section>
      </div>
    </div>
  );
}

export function Warga(p) {
  const warga = () => p.data.pengguna;
  const milik = createMemo(() => p.data.laporan.filter((l) => l.milik));
  const disimpan = createMemo(() => p.data.laporan.filter((l) => l.disimpan));
  return (
    <div class="ak wadah ak-ruang">
      <div class="ak-kepala">
        <div>
          <h1>Halo, {warga().nama.split(" ")[0]}!</h1>
          <a class="ak-tautan" href="/profil">
            <Settings2 size={17} />
            Pengaturan akun
          </a>
        </div>
        <div class="ak-aksi">
          <Show when={warga().peran !== "Warga"}>
            <a class="tombol sekunder" href="/admin">
              Ruang pengelola
            </a>
          </Show>
          <a class="tombol" href="/buat">
            <Plus size={19} />
            Buat laporan
          </a>
        </div>
      </div>
      <div class="ak-ringkasan">
        <section>
          <h2>Laporan saya{p.data.demo ? " (demo)" : ""}</h2>
          <Tiket laporan={milik()} disimpan={disimpan()} />
        </section>
        <aside>
          <h2>
            <Bell size={21} />
            Notifikasi
          </h2>
          <For
            each={p.data.notifikasi}
            fallback={<p class="ak-kosong">Perubahan status laporan akan muncul di sini.</p>}
          >
            {(pesan) => (
              <a class="ak-kabar" href={"/detail?id=" + pesan.laporan_id}>
                <small>{tanggal(pesan.waktu)}</small>
                {pesan.isi}
                <ChevronRight size={17} />
              </a>
            )}
          </For>
        </aside>
      </div>
    </div>
  );
}
