import { untrack, createSignal, createResource, Show, Suspense, lazy } from "solid-js";
import { Dynamic, getRequestEvent } from "solid-js/web";
import "./dasar.css";
import { Bingkai, Beranda, Bantuan, Tentang } from "./components/Utama";
const akun = (nama) => lazy(() => import("./components/Akun").then((m) => ({ default: m[nama] })));
const laporan = (nama) => lazy(() => import("./components/Laporan").then((m) => ({ default: m[nama] })));
const halaman = {
  "/": Beranda,
  "/bantuan": Bantuan,
  "/tentang": Tentang,
  "/masuk": akun("Masuk"),
  "/daftar": akun("Daftar"),
  "/warga": akun("Warga"),
  "/profil": akun("Profil"),
  "/admin": akun("Admin"),
  "/cctv": lazy(() => import("./components/Pantau")),
  "/lingkungan": lazy(() => import("./components/Lingkungan")),
  "/laporan": laporan("DaftarLaporan"),
  "/peta": laporan("Lingkungan"),
  "/detail": laporan("Detail"),
  "/buat": laporan("Buat"),
};
async function muat(nomor) {
  "use server";
  const { baca } = await import("./server/repositori.js");
  const { pengguna } = await import("./server/autentikasi.js");
  const e = getRequestEvent();
  e.response.headers.set("Cache-Control", "private, no-store");
  return baca(await pengguna(e.request), nomor);
}
function Menunggu() {
  return (
    <div class="lw-tunggu" role="status">
      Memuat LaporWarga...
    </div>
  );
}
function Hilang() {
  return (
    <div class="wadah halaman">
      <h1>Halaman tidak tersedia</h1>
      <a href="/">Kembali ke beranda</a>
    </div>
  );
}
export default function App() {
  const alamat = new URL(import.meta.env.SSR ? getRequestEvent().request.url : location.href);
  const jalur = alamat.pathname.replace(/\/+$/, "") || "/",
    nomor = Number(alamat.searchParams.get("id")) || 0;
  const [pesan, ubahPesan] = createSignal(""),
    [sibuk, ubahSibuk] = createSignal(false);
  const [data, { mutate }] = createResource(async () => {
    try {
      return await muat(nomor);
    } catch (e) {
      console.error("Gagal memuat", e.name);
      return { gagal: true };
    }
  });
  async function kirim(aksi, { foto = [], ...nilai } = {}) {
    ubahSibuk(true);
    ubahPesan("");
    try {
      const form = new FormData();
      form.set("aksi", aksi);
      form.set("data", JSON.stringify(nilai));
      for (const f of foto) form.append("foto", f);
      const respons = await fetch("/api", {
        method: "POST",
        body: form,
        headers: { "X-LaporWarga": "1" },
      });
      if (respons.status === 413) throw Error("Ukuran unggahan terlalu besar. Kurangi ukuran foto.");
      const hasil = await respons.json().catch(() => null);
      if (!hasil) throw Error("Respons tidak terbaca. Periksa perubahan sebelum mencoba lagi.");
      if (!respons.ok) throw Error(hasil.pesan || "Permintaan gagal. Coba lagi.");
      if (!["keluar", "sandi", "buat"].includes(aksi)) {
        try {
          const baru = await fetch("/api?detail=" + nomor);
          if (!baru.ok) throw Error();
          mutate(await baru.json());
        } catch {
          if (!["masuk", "daftar", "demo"].includes(aksi)) location.reload();
          return hasil;
        }
      }
      return hasil;
    } catch (e) {
      const galat =
        e instanceof TypeError ? Error("Koneksi terputus. Periksa perubahan sebelum mencoba lagi.") : e;
      ubahPesan(galat.message);
      throw galat;
    } finally {
      ubahSibuk(false);
    }
  }
  function isi() {
    const u = untrack(data).pengguna;
    if (["/lingkungan", "/buat", "/profil", "/warga", "/admin", "/cctv"].includes(jalur) && !u) {
      const tujuan = "/masuk?lanjut=" + encodeURIComponent(jalur + alamat.search);
      if (!import.meta.env.SSR) location.replace(tujuan);
      return (
        <a class="wadah halaman" href={tujuan}>
          Masuk untuk melanjutkan
        </a>
      );
    }
    if (
      (jalur === "/admin" && u.peran === "Warga") ||
      (jalur === "/cctv" && !data().demo && !["wilayah", "semua"].includes(u.hak))
    )
      return <Hilang />;
    return (
      <Dynamic
        component={halaman[jalur] || Hilang}
        data={data()}
        fasilitasId={Number(alamat.searchParams.get("fasilitas"))}
        kirim={kirim}
        sibuk={sibuk()}
      />
    );
  }
  return (
    <Suspense fallback={<Menunggu />}>
      <Show when={data()}>
        <Show
          when={!data().gagal}
          fallback={
            <div class="lw-tunggu" role="alert">
              Data belum dapat dimuat. <a href={jalur + alamat.search}>Coba lagi</a>
            </div>
          }
        >
          <Bingkai data={data()} kirim={kirim} sibuk={sibuk()}>
            <Show when={pesan() && !["/masuk", "/daftar"].includes(jalur)}>
              <button class="lw-kesalahan" role="alert" onClick={() => ubahPesan("")}>
                {pesan()} ×
              </button>
            </Show>
            {isi()}
          </Bingkai>
        </Show>
      </Show>
    </Suspense>
  );
}
