import { For, Show, createMemo, createSignal, onMount } from "solid-js";
import ArrowRight from "lucide-solid/icons/arrow-right";
import ArrowUpRight from "lucide-solid/icons/arrow-up-right";
import BadgeCheck from "lucide-solid/icons/badge-check";
import ChevronDown from "lucide-solid/icons/chevron-down";
import CircleCheckBig from "lucide-solid/icons/circle-check-big";
import ClipboardList from "lucide-solid/icons/clipboard-list";
import FilePenLine from "lucide-solid/icons/file-pen-line";
import MapPin from "lucide-solid/icons/map-pin";
import Menu from "lucide-solid/icons/menu";
import Search from "lucide-solid/icons/search";
import UserRound from "lucide-solid/icons/user-round";
import LogOut from "lucide-solid/icons/log-out";
import Wrench from "lucide-solid/icons/wrench";
import X from "lucide-solid/icons/x";
import { Peta } from "./Peta";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "../utama.css";

const navigasi = [
  ["/", "Beranda"],
  ["/laporan", "Laporan"],
  ["/peta", "Peta Warga"],
  ["/tentang", "Tentang"],
  ["/bantuan", "Bantuan"],
];

function Merek() {
  return (
    <a class="lw-merek" href="/" aria-label="Beranda LaporWarga">
      <img width="192" height="42" src="/brand/horizontal.svg" alt="LaporWarga" />
    </a>
  );
}

export function Bingkai(p) {
  let pemicu;
  const [buka, ubahMenu] = createSignal(false);
  const [alamat, ubahAlamat] = createSignal("");
  onMount(() => ubahAlamat(location.pathname));
  const pengguna = () => p.data.pengguna;
  const menu = createMemo(() => {
    const akun = pengguna();
    if (!akun) return navigasi;
    const tujuan = [
      ["/warga", "Ruang saya"],
      ["/laporan", "Laporan"],
      ["/peta", "Peta"],
      ["/lingkungan", "Lingkungan"],
    ];
    if (akun.peran !== "Warga") tujuan.unshift(["/admin", "Kelola"]);
    if (p.data.demo || ["wilayah", "semua"].includes(akun.hak)) tujuan.push(["/cctv", "CCTV"]);
    return tujuan;
  });

  async function keluar() {
    await p.kirim("keluar", {}).then(
      () => location.replace("/masuk"),
      () => {}
    );
  }

  function tutup() {
    ubahMenu(false);
    pemicu.focus();
  }

  return (
    <>
      <a class="lw-lompat" href="#isi">
        Lewati navigasi
      </a>
      <header
        class="lw-atas"
        onKeyDown={(e) => e.key === "Escape" && buka() && tutup()}
        onFocusOut={(e) => !e.currentTarget.contains(e.relatedTarget) && ubahMenu(false)}
      >
        <div class="wadah lw-baris">
          <Merek />
          <button
            class="lw-menu"
            aria-expanded={buka()}
            aria-controls="menu-utama"
            ref={pemicu}
            onClick={() => ubahMenu(!buka())}
            aria-label={buka() ? "Tutup menu" : "Buka menu"}
          >
            <Show when={buka()} fallback={<Menu />}>
              <X />
            </Show>
          </button>
          <nav
            classList={{ "lw-buka": buka(), "lw-ruang": !!pengguna() }}
            aria-label="Menu utama"
            id="menu-utama"
          >
            <For each={menu()}>
              {([url, teks]) => (
                <a aria-current={alamat() === url ? "page" : undefined} href={url}>
                  {teks}
                </a>
              )}
            </For>
          </nav>
          <div class="lw-akun">
            <Show
              when={pengguna()}
              fallback={
                <>
                  <a href="/masuk">Masuk</a>
                  <a class="tombol" href="/daftar">
                    Daftar
                  </a>
                </>
              }
            >
              <div class="lw-sesi">
                <a href="/profil" aria-label="Profil dan pengaturan akun" title="Pengaturan akun">
                  <UserRound size={20} />
                  <span>{pengguna().nama.split(" ")[0]}</span>
                </a>
                <button type="button" onClick={keluar} disabled={p.sibuk}>
                  <LogOut size={18} />
                  Keluar
                </button>
              </div>
            </Show>
          </div>
        </div>
      </header>
      <main id="isi" tabindex="-1">
        {p.children}
      </main>
      <footer class="lw-bawah">
        <div class="wadah">
          <div class="lw-baris">
            <Merek />
            <a href="/laporan">Laporan</a>
            <a href="/peta">Peta Warga</a>
            <a href="/tentang">Tentang</a>
            <a href="/bantuan">Bantuan</a>
            <a href="/tentang#privasi">Privasi</a>
          </div>
          <div class="lw-baris">
            <small>© 2027 Muhammad Arif Triyana. Seluruh hak dilindungi.</small>
            <Show when={p.data.demo}>
              <small>Mode demo · Perumahan Cirebon</small>
            </Show>
          </div>
        </div>
      </footer>
    </>
  );
}

function Sampul(p) {
  let dialog;
  function cari(e) {
    e.preventDefault();
    const tiket = String(new FormData(e.currentTarget).get("tiket")).trim();
    const cocok = p.data.laporan.find((l) => l.tiket?.toLowerCase() === tiket.toLowerCase());
    location.assign(cocok ? "/detail?id=" + cocok.id : "/laporan?q=" + encodeURIComponent(tiket));
  }
  return (
    <section class="lw-sampul">
      <img
        class="lw-jalan"
        width="1536"
        height="1024"
        fetchpriority="high"
        src="/brand/cirebon.webp"
        alt="Warga bersepeda di Perumahan Cirebon dengan Gunung Ciremai di kejauhan"
      />
      <div class="wadah">
        <h1>
          Suara warga,
          <br />
          <span>
            perubahan{" "}
            <em>
              nyata.
              <svg viewBox="0 0 192 17" aria-hidden="true">
                <path
                  fill="#FFBF36"
                  d="M2 11C33 2 110-5 181 6Q198 8 187 12C119 7 63 10 11 17Q-4 17 2 11"
                />
              </svg>
            </em>
          </span>
        </h1>
        <p>Laporkan masalah di Perumahan Cirebon dan pantau tindak lanjut pengelola sampai selesai.</p>
        <div class="lw-aksi">
          <a class="tombol" href={p.data.pengguna ? "/buat" : "/masuk?lanjut=/buat"}>
            <FilePenLine size={20} /> Buat Laporan
          </a>
          <button class="tombol sekunder" onClick={() => dialog.showModal()}>
            <Search size={20} /> Lacak Laporan
          </button>
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="judul-lacak">
        <form onSubmit={cari}>
          <div class="lw-baris">
            <h2 id="judul-lacak">Lacak laporan</h2>
            <button class="lw-tutup" type="button" aria-label="Tutup" onClick={() => dialog.close()}>
              <X />
            </button>
          </div>
          <label>
            Nomor tiket
            <input name="tiket" required pattern=".*\S.*" maxlength="80" />
          </label>
          <button class="tombol">
            <Search size={18} />
            Cari laporan
          </button>
          <Show when={!p.data.pengguna}>
            <p>
              <a href="/masuk?lanjut=/warga">Masuk</a> untuk melihat laporan yang belum dipublikasikan.
            </p>
          </Show>
        </form>
      </dialog>
    </section>
  );
}

function Statistik(p) {
  const jumlah = (status) => p.daftar.filter((l) => l.status === status).length;
  return (
    <section aria-label="Statistik laporan publik" class="lw-stat">
      <dl class="wadah">
        <For
          each={[
            [ClipboardList, p.demo ? "Laporan demo" : "Laporan publik"],
            [BadgeCheck, "Terverifikasi"],
            [Wrench, "Diproses"],
            [CircleCheckBig, "Selesai"],
          ]}
        >
          {([Ikon, teks], urutan) => (
            <div>
              <dt>
                <span>
                  <Ikon size={26} strokeWidth={1.9} />
                </span>
                {teks}
              </dt>
              <dd>{(urutan() ? jumlah(teks) : p.daftar.length).toLocaleString("id-ID")}</dd>
            </div>
          )}
        </For>
      </dl>
    </section>
  );
}

function Terbaru(p) {
  return (
    <section class="lw-bagian wadah">
      <div class="lw-baris">
        <h2>Laporan terbaru</h2>
        <a class="lw-tautan" href="/laporan">
          Lihat semua <ArrowRight size={19} />
        </a>
      </div>
      <div class="lw-terbaru">
        <For
          each={p.daftar.slice(0, 3)}
          fallback={
            <p>Belum ada laporan publik. Laporan akan muncul di sini setelah diperiksa petugas.</p>
          }
        >
          {(l) => (
            <a href={"/detail?id=" + l.id}>
              <Show when={l.foto}>
                <img width="480" height="270" loading="lazy" src={l.foto} alt={l.judul} />
              </Show>
              <div>
                <strong data-status={l.status}>{l.status}</strong>
                <span>{l.kategori}</span>
              </div>
              <h3>{l.judul}</h3>
              <p>
                <MapPin size={16} />
                {l.lokasi}
              </p>
            </a>
          )}
        </For>
      </div>
    </section>
  );
}

function CaraKerja(p) {
  return (
    <section class="lw-cara">
      <h2>Cara kerja LaporWarga</h2>
      <ol>
        <li>
          <h3>Tandai lokasi</h3>
          <p>
            Masuk ke akunmu dan tunjuk titik kejadian di peta. Pilih kategori lalu ceritakan apa yang
            kamu lihat.
          </p>
        </li>
        <li>
          <h3>Kirim laporan</h3>
          <p>Sertakan foto bila perlu. Simpan nomor tiket untuk mengecek hasil verifikasi petugas.</p>
        </li>
        <li>
          <h3>Pantau tindak lanjut</h3>
          <p>Buka tiket untuk membaca tanggapan petugas dan mengikuti perkembangan penanganan.</p>
        </li>
      </ol>
      <a class="lw-tautan" href={p.data.pengguna ? "/buat" : "/masuk?lanjut=/buat"}>
        Buat laporan <ArrowRight size={18} />
      </a>
    </section>
  );
}

function Pertanyaan() {
  const daftar = [
    [
      "Apa saja yang bisa saya laporkan?",
      "Kamu bisa melaporkan jalan berlubang, lampu taman mati, saluran tersumbat atau sampah yang menumpuk di area bersama. Cantumkan nama blok dan patokan umum tanpa menyebut nomor rumah.",
    ],
    [
      "Apakah saya perlu membuat akun?",
      "Kamu bebas membaca laporan publik dan membuka peta. Untuk mengirim laporan, menyimpan tiket atau menulis komentar, masuk dengan akun warga.",
    ],
    [
      "Mengapa laporan saya belum tampil di peta?",
      "Petugas perlu memeriksa laporan sebelum menerbitkannya. Masuk ke Ruang saya untuk melihat status laporan yang belum terbit.",
    ],
    [
      "Bagaimana jika masalah yang sama sudah dilaporkan?",
      "Buka tiket yang sudah ada dan tambahkan informasi baru melalui komentar. Simpan laporan agar mudah ditemukan kembali.",
    ],
    [
      "Bagaimana jika saya kehilangan nomor tiket?",
      "Masuk dengan akun yang kamu gunakan saat mengirim laporan. Pilih Ruang saya untuk melihat daftar tiketmu.",
    ],
  ];
  return (
    <section class="lw-faq">
      <h2>Pertanyaan umum</h2>
      <For each={daftar}>
        {([judul, isi]) => (
          <details>
            <summary>
              {judul}
              <ChevronDown size={20} />
            </summary>
            <p>{isi}</p>
          </details>
        )}
      </For>
    </section>
  );
}

export function Beranda(p) {
  const terbit = createMemo(() => p.data.laporan.filter((l) => l.publik));
  return (
    <>
      <Sampul data={p.data} />
      <Statistik daftar={terbit()} demo={p.data.demo} />
      <Terbaru daftar={terbit()} />
      <div class="lw-lingkungan">
        <div class="wadah lw-dua">
          <section>
            <div class="lw-baris">
              <h2>Peta warga</h2>
              <a href="/peta" class="lw-tautan">
                Buka peta <ArrowUpRight size={18} />
              </a>
            </div>
            <div class="lw-peta">
              <Peta data={p.data} titik={terbit()} />
            </div>
          </section>
          <section>
            <h2>Pengumuman</h2>
            <For
              each={p.data.pengumuman.slice(0, 3)}
              fallback={<p>Belum ada pengumuman dari pengelola perumahan.</p>}
            >
              {(item) => (
                <article>
                  <h3>{item.nama}</h3>
                  <p>{item.isi}</p>
                </article>
              )}
            </For>
            <details>
              <summary>
                Telusuri kategori laporan <ChevronDown size={20} />
              </summary>
              <For each={p.data.kategori}>
                {(k) => <a href={"/laporan?kategori=" + k.id}>{k.nama}</a>}
              </For>
            </details>
          </section>
        </div>
      </div>
      <div class="wadah lw-dua">
        <CaraKerja data={p.data} />
        <Pertanyaan />
      </div>
    </>
  );
}

export function Bantuan(p) {
  return (
    <div class="wadah halaman lw-info">
      <h1>Pusat bantuan</h1>
      <p>
        Untuk situasi darurat, hubungi layanan darurat setempat secara langsung. LaporWarga tidak
        menangani keadaan darurat.
      </p>
      <div class="lw-dua">
        <Pertanyaan />
        <section>
          <h2>Hubungi pengelola</h2>
          <p>
            Untuk bertanya tentang laporan tertentu, buka tiket dan tulis komentar. Hindari mencantumkan
            nomor telepon atau alamat rumah.
          </p>
          <a class="lw-tautan" href={p.data.pengguna ? "/warga" : "/masuk?lanjut=/warga"}>
            Lihat laporan saya <ArrowRight size={18} />
          </a>
          <p>Untuk kendala teknis, lihat profil pengembang dan kanal kontak yang tersedia.</p>
          <a class="lw-tautan" href="https://github.com/hairift">
            Muhammad Arif Triyana di GitHub <ArrowUpRight size={18} />
          </a>
        </section>
      </div>
    </div>
  );
}

export function Tentang(p) {
  return (
    <div class="wadah halaman lw-info">
      <div class="lw-identitas">
        <img src="/brand/ikon.svg" width="72" height="72" alt="" />
        <div>
          <h1>Tentang LaporWarga</h1>
          <p>Versi {__VERSI__} · Perumahan Cirebon</p>
        </div>
      </div>
      <p>
        LaporWarga membantu warga Perumahan Cirebon melaporkan masalah di area bersama dan mengikuti
        penanganannya lewat nomor tiket. Warga juga dapat mengikuti kegiatan bersama, memilih prioritas
        perbaikan dan menemukan fasilitas terdekat.
      </p>
      <Show when={p.data.demo}>
        <p>
          Versi ini memakai data simulasi. Laporan tidak diteruskan ke pengelola perumahan sungguhan.
          Tayangan CCTV berupa animasi, tanpa rekaman aktivitas warga.
        </p>
      </Show>
      <div class="lw-dua">
        <CaraKerja data={p.data} />
        <section id="privasi">
          <h2>Privasi warga</h2>
          <p>
            Nama dan email digunakan untuk mengelola akun. Situs memakai cookie sesi agar kamu tetap
            masuk. Petugas yang berwenang dapat memeriksa isi laporan.
          </p>
          <p>
            Judul, uraian, lokasi, foto dan komentar pada laporan publik dapat dilihat orang lain. Pilih
            titik di ruang publik dan samarkan wajah, pelat kendaraan serta informasi pribadi sebelum
            mengunggah foto.
          </p>
          <p>
            Jika memilih lokasi otomatis, browser akan meminta izin mengakses lokasimu. Kamu juga bisa
            memilih sendiri titik pada peta. Peta dasar dimuat dari penyedia peta pihak ketiga.
          </p>
          <a class="lw-tautan" href="/bantuan">
            Bantuan dan kontak <ArrowRight size={18} />
          </a>
        </section>
      </div>
      <section class="lw-kredit" id="lisensi">
        <div>
          <h2>Pencipta dan lisensi</h2>
          <p>© 2027 Muhammad Arif Triyana. Seluruh hak dilindungi.</p>
          <p>
            LaporWarga merupakan perangkat lunak proprietari. Penggunaan dan distribusi karya asli
            memerlukan izin tertulis dari pemilik. Komponen pihak ketiga mengikuti lisensi masing-masing.
          </p>
        </div>
        <a class="lw-tautan" href="https://github.com/hairift/LaporWarga/blob/main/LICENSE">
          Baca lisensi <ArrowUpRight size={18} />
        </a>
      </section>
    </div>
  );
}
