import { createMemo, createSignal, For, onMount, Show } from "solid-js";
import Bell from "lucide-solid/icons/bell";
import ChevronRight from "lucide-solid/icons/chevron-right";
import LogOut from "lucide-solid/icons/log-out";
import Plus from "lucide-solid/icons/plus";
import Users from "lucide-solid/icons/users";
import ClipboardCheck from "lucide-solid/icons/clipboard-check";
import CalendarDays from "lucide-solid/icons/calendar-days";
import Cctv from "lucide-solid/icons/cctv";
import CheckCheck from "lucide-solid/icons/check-check";
import { Isian, KataSandi, tanggal } from "./Isian";
import { belumSelesai, Tiket } from "./Tiket";
import "./akun.css";

import { Tayangan } from "./Pantau";
export { Admin } from "./Pengelola";

function Akses(p) {
  const [tujuan, ubahTujuan] = createSignal("");
  const [peranAktif, proses] = createSignal("");
  const [kendala, beriTahu] = createSignal("");
  const cepat = () => p.data.demoCepat && !p.baru;
  onMount(() => {
    const lanjut = new URLSearchParams(location.search).get("lanjut");
    if (/^\/(buat|detail|warga|profil|laporan|peta|admin|cctv|lingkungan)(\?[^#]*)?$/.test(lanjut))
      ubahTujuan(lanjut);
  });
  function lanjutkan(peranDemo) {
    const pengelola = p.data.pengguna ? p.data.pengguna.peran !== "Warga" : peranDemo === "admin";
    const alamat = tujuan();
    if (alamat && (pengelola || alamat.split("?")[0] !== "/admin")) location.assign(alamat);
    else location.assign(pengelola ? "/admin" : "/warga");
  }
  async function demo(peran) {
    if (p.sibuk || peranAktif()) return;
    proses(peran);
    beriTahu("");
    try {
      await p.kirim("demo", { peran });
      lanjutkan(peran);
    } catch (galat) {
      proses("");
      beriTahu(galat.message || "Akun demo belum dapat dibuka. Coba lagi.");
    }
  }
  const tautan = () =>
    (p.baru ? "/masuk" : "/daftar") + (tujuan() ? "?lanjut=" + encodeURIComponent(tujuan()) : "");
  return (
    <div class="ak wadah ak-akses">
      <section>
        <h1>{p.baru ? "Buat akun warga" : "Masuk ke LaporWarga"}</h1>
        <p>
          {p.baru
            ? "Daftar untuk mengirim laporan dan menerima kabar dari petugas."
            : cepat()
              ? "Pilih peran untuk mencoba akun demo Perumahan Cirebon tanpa kata sandi."
              : "Pantau laporan dan tanggapan petugas di lingkunganmu."}
        </p>
        <Show when={cepat()}>
          <div class="ak-demo">
            <button
              type="button"
              class="tombol"
              onClick={() => demo("warga")}
              disabled={!!peranAktif() || p.sibuk}
            >
              <Users size={20} />
              {peranAktif() === "warga" ? "Membuka ruang warga..." : "Masuk sebagai warga"}
            </button>
            <button
              type="button"
              class="tombol sekunder"
              onClick={() => demo("admin")}
              disabled={!!peranAktif() || p.sibuk}
            >
              <ClipboardCheck size={20} />
              {peranAktif() === "admin" ? "Membuka ruang pengelola..." : "Masuk sebagai pengelola"}
            </button>
            <Show when={kendala()}>
              <p class="ak-galat" role="alert">
                {kendala()}
              </p>
            </Show>
          </div>
          <div class="ak-pemisah">atau masuk dengan email</div>
        </Show>
        <Isian
          tombol={p.baru ? "Daftar" : "Masuk"}
          sibuk={p.sibuk || !!peranAktif()}
          simpan={(nilai) => {
            beriTahu("");
            return p.kirim(p.baru ? "daftar" : "masuk", nilai);
          }}
          selesai={lanjutkan}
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
        <img src="/brand/cirebon.webp" alt="" />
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

function Kabar(p) {
  const [semua, perluas] = createSignal(false);
  const [pesan, beriTahu] = createSignal("");
  const baru = createMemo(() => p.data.notifikasi.filter((n) => !n.dibaca).length);
  async function tandai() {
    try {
      await p.kirim("baca", {});
      beriTahu("Semua notifikasi sudah dibaca.");
    } catch (galat) {
      beriTahu(galat.message);
    }
  }
  return (
    <section class="ak-notifikasi" id="notifikasi">
      <div class="ak-kepala">
        <h2>
          <Bell size={20} />
          Notifikasi
          <Show when={baru() > 0}>
            <span>{baru()} baru</span>
          </Show>
        </h2>
        <Show when={baru() > 0}>
          <button type="button" class="ak-tautan" disabled={p.sibuk} onClick={tandai}>
            <CheckCheck size={18} /> Tandai semua dibaca
          </button>
        </Show>
      </div>
      <Show when={pesan()}>
        <small role="status">{pesan()}</small>
      </Show>
      <For
        each={semua() ? p.data.notifikasi : p.data.notifikasi.slice(0, 3)}
        fallback={
          <p class="ak-kosong">Belum ada kabar. Perubahan status laporan akan muncul di sini.</p>
        }
      >
        {(n) => (
          <a class="ak-kabar" href={n.laporan_id ? "/detail?id=" + n.laporan_id : "/lingkungan"}>
            <small>
              <Show when={!n.dibaca}>
                <b>Baru · </b>
              </Show>
              {tanggal(n.waktu)}
            </small>
            {n.isi}
            <ChevronRight size={17} />
          </a>
        )}
      </For>
      <Show when={p.data.notifikasi.length > 3}>
        <button
          type="button"
          class="ak-tautan"
          aria-expanded={semua()}
          onClick={() => perluas(!semua())}
        >
          {semua() ? "Tampilkan lebih sedikit" : "Semua notifikasi (" + p.data.notifikasi.length + ")"}
        </button>
      </Show>
    </section>
  );
}

function Sekitar(p) {
  const agenda = createMemo(
    () =>
      (p.data.agenda || [])
        .filter((a) => new Date(a.waktu).getTime() >= Date.now())
        .sort((a, b) => new Date(a.waktu) - new Date(b.waktu))[0]
  );
  return (
    <aside aria-label="Sekitar perumahan">
      <Show
        when={
          p.data.demo &&
          p.data.kamera.some((k) => k.simulasi && k.video === "gerbang" && k.status === "Online")
        }
      >
        <section class="ak-gerbang">
          <div class="ak-kepala">
            <h2>
              <Cctv size={20} />
              CCTV gerbang
            </h2>
            <span>Simulasi</span>
          </div>
          <Tayangan video="gerbang" />
          <a class="ak-tautan" href="/cctv">
            Lihat semua kamera
            <ChevronRight size={17} />
          </a>
        </section>
      </Show>
      <section class="ak-agenda">
        <h2>
          <CalendarDays size={20} />
          Agenda warga
        </h2>
        <Show
          when={agenda()}
          fallback={<p>Belum ada kegiatan terjadwal. Lihat pengumuman dan jajak pendapat warga.</p>}
        >
          {(acara) => (
            <>
              <small>{tanggal(acara().waktu)}</small>
              <h3>{acara().nama}</h3>
              <p>{acara().lokasi}</p>
              <Show when={acara().ikut}>
                <small>Kamu sudah terdaftar.</small>
              </Show>
            </>
          )}
        </Show>
        <a class="ak-tautan" href="/lingkungan">
          Lihat semua kegiatan
          <ChevronRight size={17} />
        </a>
      </section>
    </aside>
  );
}

export function Warga(p) {
  const warga = () => p.data.pengguna;
  const milik = createMemo(() => p.data.laporan.filter((l) => l.milik));
  const disimpan = createMemo(() => p.data.laporan.filter((l) => l.disimpan));
  const sekitar = createMemo(() => p.data.laporan.filter((l) => l.publik).slice(0, 3));
  const berjalan = () => milik().filter(belumSelesai).length;
  return (
    <div class="ak wadah ak-ruang ak-warga">
      <div class="ak-kepala">
        <div>
          <h1>
            Halo, <span>{warga().nama.split(" ")[0]}!</span>
          </h1>
          <p>
            {berjalan() > 0
              ? berjalan() + " laporan belum selesai"
              : "Tidak ada laporan yang perlu ditindaklanjuti"}
            {p.data.demo ? " · Mode demo" : ""}
          </p>
        </div>
        <div class="ak-aksi">
          <a class="tombol sekunder" href={warga().peran === "Warga" ? "/lingkungan" : "/admin"}>
            {warga().peran === "Warga" ? "Lingkungan saya" : "Ruang pengelola"}
          </a>
          <a class="tombol" href="/buat">
            <Plus size={19} />
            Buat laporan
          </a>
        </div>
      </div>
      <div class="ak-ringkasan">
        <div>
          <section>
            <div class="ak-kepala">
              <h2>Laporan saya</h2>
              <a class="ak-tautan" href="/laporan">
                Laporan sekitar
                <ChevronRight size={17} />
              </a>
            </div>
            <Show
              when={milik().length || disimpan().length}
              fallback={
                <div class="ak-mulai">
                  <p>
                    Belum ada laporan pribadi. Periksa laporan sekitar sebelum mengirim laporan baru.
                  </p>
                  <Show when={sekitar().length}>
                    <h3>Terbaru di sekitar</h3>
                    <Tiket laporan={sekitar()} ringkas />
                  </Show>
                </div>
              }
            >
              <p class="ak-petunjuk">Pilih laporan untuk melihat riwayat dan tanggapan petugas.</p>
              <Tiket laporan={milik()} disimpan={disimpan()} />
            </Show>
          </section>
          <Kabar {...p} />
        </div>
        <Sekitar data={p.data} />
      </div>
    </div>
  );
}
