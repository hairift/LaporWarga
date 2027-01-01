import { For, Show, createSignal, onCleanup } from "solid-js";
import LocateFixed from "lucide-solid/icons/locate-fixed";
import ImagePlus from "lucide-solid/icons/image-plus";
import ArrowLeft from "lucide-solid/icons/arrow-left";
import MapPin from "lucide-solid/icons/map-pin";
import Send from "lucide-solid/icons/send";
import { dalamKawasan, batasLokasi } from "../kawasan";
import { Peta } from "./Peta";
import { tanggal } from "./Isian";

export const daftarStatus = [
  "Draft",
  "Dikirim",
  "Menunggu verifikasi",
  "Terverifikasi",
  "Diproses",
  "Menunggu tindak lanjut",
  "Selesai",
  "Ditolak",
  "Dibuka kembali",
];

function Foto(p) {
  let masukanFoto;
  const [pilihan, pilih] = createSignal([]);
  const [galat, beriGalat] = createSignal("");
  function bersihkan() {
    pilihan().forEach((g) => URL.revokeObjectURL(g.url));
  }
  function batalkan() {
    masukanFoto.value = "";
    masukanFoto.setCustomValidity("");
    bersihkan();
    pilih([]);
    beriGalat("");
    p.ubah([]);
  }
  onCleanup(bersihkan);
  function baca(e) {
    const masukan = e.currentTarget;
    const foto = Array.from(masukan.files);
    bersihkan();
    const pesan =
      foto.length > p.sisa
        ? "Jumlah foto melebihi batas."
        : foto.some((g) => !["image/jpeg", "image/png", "image/webp"].includes(g.type))
          ? "Gunakan foto JPG, PNG, atau WebP."
          : foto.some((g) => g.size > 3 * 1024 * 1024)
            ? "Ukuran satu foto maksimal 3 MB."
            : foto.reduce((n, g) => n + g.size, 0) > 3800000
              ? "Ukuran seluruh foto melebihi 3,8 MB."
              : "";
    beriGalat(pesan);
    masukan.setCustomValidity(pesan);
    if (pesan) masukan.value = "";
    const daftar = pesan ? [] : foto;
    pilih(daftar.map((g) => ({ url: URL.createObjectURL(g), nama: g.name })));
    p.ubah(daftar);
  }
  return (
    <Show when={p.sisa > 0}>
      <label class="lap-unggah">
        <input
          ref={masukanFoto}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={baca}
        />
        <ImagePlus size={23} />
        {pilihan().length ? "Ganti foto" : "Pilih foto"}
        <small>
          Maksimal {p.sisa} foto JPG, PNG, atau WebP. Batas 3 MB per foto dan 3,8 MB seluruhnya.
        </small>
      </label>
      <Show when={pilihan().length}>
        <div class="lap-kecil">
          <For each={pilihan()}>{(g) => <img alt={g.nama} src={g.url} />}</For>
          <button type="button" class="lap-tautan" onClick={batalkan}>
            Batalkan pilihan
          </button>
        </div>
      </Show>
      <Show when={galat()}>
        <p class="lap-galat" role="alert">
          {galat()}
        </p>
        <button type="button" class="lap-tautan" onClick={batalkan}>
          Lanjutkan tanpa foto ini
        </button>
      </Show>
    </Show>
  );
}

function Lokasi(p) {
  const [pesan, beriPesan] = createSignal("");
  const [menunggu, tunggu] = createSignal(false);
  function pilih(lat, lng) {
    if (p.demo && !dalamKawasan(lat, lng)) {
      p.ubah(null);
      return beriPesan(batasLokasi);
    }
    p.ubah([Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
    beriPesan("");
  }
  function temukan() {
    if (!navigator.geolocation) return beriPesan("GPS tidak tersedia. Pilih titik di peta.");
    tunggu(true);
    beriPesan("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        tunggu(false);
        pilih(coords.latitude, coords.longitude);
      },
      () => {
        tunggu(false);
        beriPesan("Lokasi tidak ditemukan. Periksa izin GPS atau pilih titik di peta.");
      },
      { timeout: 12000, enableHighAccuracy: true }
    );
  }
  return (
    <>
      <div class="lap-baris">
        <h2>Lokasi kejadian</h2>
        <button type="button" class="lap-tautan" disabled={menunggu()} onClick={temukan}>
          <LocateFixed size={18} />
          {menunggu() ? "Mencari…" : "Gunakan GPS"}
        </button>
      </div>
      <small>
        {p.demo ? "Pilih titik dalam kawasan demo Cirebon (500 m)." : "Pilih titik di peta."} Hindari
        menandai rumah pribadi.
      </small>
      <div class="lap-pilih-peta">
        <Peta batas={p.demo} pilihan={p.titik} onPilih={pilih} />
      </div>
      <small class="lap-label" role="status">
        <MapPin size={16} />
        {pesan() || p.titik?.join(", ") || "Titik belum dipilih"}
      </small>
      <label>
        Wilayah
        <select required name="wilayah_id" value={p.awal?.wilayah_id || ""}>
          <option value="">Pilih wilayah</option>
          <For each={p.wilayah}>
            {(w) => (
              <option selected={p.awal?.wilayah_id === w.id} value={w.id}>
                {w.nama}
              </option>
            )}
          </For>
        </select>
      </label>
      <label>
        Nama jalan atau patokan
        <input
          name="lokasi"
          required
          minLength="5"
          maxLength="180"
          placeholder="Contoh, depan pos keamanan Blok A"
          value={p.awal?.lokasi || ""}
        />
      </label>
    </>
  );
}

export function Buat(p) {
  const draf = p.data.detail?.milik && p.data.detail.status === "Draft" ? p.data.detail : null;
  const tempat = p.data.fasilitas.find((f) => f.id === p.fasilitasId);
  const awal =
    draf ||
    (tempat
      ? {
          lat: tempat.lat,
          lng: tempat.lng,
          lokasi: tempat.nama + ", " + tempat.lokasi,
          wilayah_id: tempat.wilayah_id,
          kategori_id: p.data.kategori.find((k) => k.nama === "Fasilitas umum")?.id,
        }
      : null);
  const [titik, pilih] = createSignal(awal ? [Number(awal.lat), Number(awal.lng)] : null);
  const [foto, ubahFoto] = createSignal([]);
  const [galat, beriGalat] = createSignal("");
  async function kirim(e) {
    e.preventDefault();
    if (p.sibuk) return;
    if (!titik()) return beriGalat("Pilih titik kejadian di peta atau gunakan GPS.");
    const nilai = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const hasil = await p.kirim("buat", {
        ...nilai,
        ...(draf ? { id: draf.id } : {}),
        wilayah_id: Number(nilai.wilayah_id),
        kategori_id: Number(nilai.kategori_id),
        lat: titik()[0],
        lng: titik()[1],
        draf: e.submitter?.value === "draf",
        foto: foto(),
      });
      location.assign("/detail?id=" + hasil.id);
    } catch (kesalahan) {
      beriGalat(kesalahan.message);
    }
  }

  return (
    <div class="wadah halaman lw">
      <a class="lap-tautan" href="/warga">
        <ArrowLeft size={17} />
        Ruang warga
      </a>
      <div class="lap-judul">
        <h1>{draf ? "Lanjutkan draf" : "Buat laporan"}</h1>
        <p>
          <Show when={p.data.demo}>Mode demo. Laporan ini tidak dikirim ke instansi pemerintah. </Show>
          Ceritakan masalah di ruang publik. Hindari nama lengkap, wajah, dan nomor telepon dalam
          laporan.
        </p>
      </div>
      <form onSubmit={kirim} class="lap-form">
        <div class="lap-kolom">
          <div class="lap-rincian">
            <h2>Rincian laporan</h2>
            <label>
              Judul laporan
              <input
                name="judul"
                value={awal?.judul || ""}
                placeholder="Contoh, trotoar rusak di Blok B"
                required
                minLength="8"
                maxLength="120"
              />
            </label>
            <div class="lap-pasangan">
              <label>
                Kategori
                <select required name="kategori_id" value={awal?.kategori_id || ""}>
                  <option value="">Pilih kategori</option>
                  <For each={p.data.kategori}>
                    {(k) => (
                      <option selected={awal?.kategori_id === k.id} value={k.id}>
                        {k.nama}
                      </option>
                    )}
                  </For>
                </select>
              </label>
              <label>
                Urgensi
                <select name="urgensi" value={awal?.urgensi || "Sedang"}>
                  <option selected={(awal?.urgensi || "Sedang") === "Rendah"}>Rendah</option>
                  <option selected={(awal?.urgensi || "Sedang") === "Sedang"}>Sedang</option>
                  <option selected={(awal?.urgensi || "Sedang") === "Tinggi"}>Tinggi</option>
                </select>
              </label>
            </div>
            <label>
              Deskripsi
              <textarea
                name="isi"
                value={awal?.isi || ""}
                required
                minLength="20"
                maxLength="2000"
                rows="5"
                placeholder="Apa yang terjadi, sejak kapan, dan bagaimana dampaknya? Minimal 20 karakter."
              />
            </label>
            <strong>
              Foto kondisi <small>(opsional)</small>
            </strong>
            <Show when={awal?.gambar?.length}>
              <div class="lap-kecil">
                <For each={awal.gambar}>{(g) => <img alt="Foto draf" src={g.url} />}</For>
              </div>
            </Show>
            <Foto sisa={3 - (awal?.gambar?.length || 0)} ubah={ubahFoto} />
          </div>
          <div class="lap-lokasi">
            <Lokasi
              demo={p.data.demo}
              awal={awal}
              wilayah={p.data.wilayah}
              titik={titik()}
              ubah={pilih}
            />
          </div>
        </div>
        <Show when={galat()}>
          <p class="lap-galat" role="alert">
            {galat()}
          </p>
        </Show>
        <div class="lap-baris lap-kirim">
          <small>Laporan yang lolos verifikasi dapat dilihat publik.</small>
          <div>
            <button disabled={p.sibuk} type="submit" value="draf" class="tombol sekunder">
              Simpan draf
            </button>
            <button disabled={p.sibuk} type="submit" value="kirim" class="tombol">
              <Send size={17} />
              {p.sibuk ? "Menyimpan…" : "Kirim laporan"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function pengelola(data) {
  const u = data.pengguna;
  return (
    u?.peran === "Super administrator" ||
    (u?.peran === "Administrator wilayah" && u.wilayah_id === data.detail.wilayah_id)
  );
}

export function TindakLanjut(p) {
  const l = () => p.data.detail;
  const admin = () => pengelola(p.data);
  const petugas = () =>
    p.data.pengguna?.peran === "Petugas" &&
    l().petugas_id === p.data.pengguna.id &&
    l().publik &&
    l().status !== "Selesai";
  const [status, pilih] = createSignal("");
  const [foto, ubahFoto] = createSignal([]);
  const [pesan, beriPesan] = createSignal("");
  async function perbarui(e) {
    e.preventDefault();
    const formulir = e.currentTarget;
    const nilai = Object.fromEntries(new FormData(formulir));
    try {
      if (nilai.petugas_id) {
        await p.kirim("tugas", { id: l().id, petugas_id: Number(nilai.petugas_id) });
        beriPesan("Penugasan tersimpan.");
      } else {
        await p.kirim("status", {
          id: l().id,
          status: status(),
          catatan: nilai.catatan,
          ...(nilai.duplikat_id ? { duplikat_id: Number(nilai.duplikat_id) } : {}),
          foto: status() === "Selesai" ? foto() : [],
        });
        formulir.reset();
        pilih("");
        ubahFoto([]);
        beriPesan("Status laporan diperbarui.");
      }
    } catch (galat) {
      beriPesan(galat.message);
    }
  }
  return (
    <Show when={(admin() || petugas()) && l().status !== "Draft"}>
      <section class="lap-form lap-kelola">
        <h2>Tindak lanjut</h2>
        <Show when={admin()}>
          <form onSubmit={perbarui}>
            <label>
              Petugas
              <select name="petugas_id" required value={l().petugas_id || ""}>
                <option value="">Pilih petugas</option>
                <For
                  each={p.data.akun.filter(
                    (u) =>
                      u.peran === "Petugas" &&
                      (p.data.pengguna.peran === "Super administrator" ||
                        u.wilayah_id === l().wilayah_id)
                  )}
                >
                  {(u) => (
                    <option selected={l().petugas_id === u.id} value={u.id}>
                      {u.nama}
                    </option>
                  )}
                </For>
              </select>
            </label>
            <button type="submit" disabled={p.sibuk} class="tombol sekunder">
              Tugaskan
            </button>
          </form>
        </Show>
        <form onSubmit={perbarui}>
          <label>
            Status baru
            <select
              name="status"
              required
              value={status()}
              onChange={(e) => {
                pilih(e.currentTarget.value);
                ubahFoto([]);
              }}
            >
              <option value="">Pilih status</option>
              <For
                each={(admin()
                  ? daftarStatus.slice(1)
                  : ["Diproses", "Menunggu tindak lanjut", "Selesai"]
                ).filter((s) => s !== l().status)}
              >
                {(s) => <option>{s}</option>}
              </For>
            </select>
          </label>
          <Show when={status() === "Ditolak" && admin()}>
            <label>
              Jika duplikat, pilih laporan asal
              <select name="duplikat_id">
                <option value="">Bukan duplikat</option>
                <For each={p.data.laporan.filter((t) => t.publik && t.id !== l().id)}>
                  {(t) => (
                    <option value={t.id}>
                      {t.tiket} · {t.judul}
                    </option>
                  )}
                </For>
              </select>
            </label>
          </Show>
          <label>
            Catatan tindak lanjut
            <textarea
              required
              name="catatan"
              minLength="5"
              maxLength="500"
              rows="3"
              placeholder="Tuliskan perkembangan tanpa mencantumkan data pribadi."
            />
          </label>
          <Show when={status() === "Selesai"}>
            <strong>Bukti penyelesaian</strong>
            <Foto sisa={3} ubah={ubahFoto} />
          </Show>
          <button type="submit" disabled={p.sibuk} class="tombol">
            Perbarui status
          </button>
        </form>
        <p role="status">{pesan()}</p>
      </section>
    </Show>
  );
}

export function Diskusi(p) {
  const l = () => p.data.detail;
  const [pesan, beriPesan] = createSignal("");
  async function kirim(e) {
    e.preventDefault();
    const formulir = e.currentTarget;
    try {
      await p.kirim("komentar", { id: l().id, isi: formulir.elements.isi.value });
      formulir.reset();
      beriPesan("Komentar terkirim.");
    } catch (galat) {
      beriPesan(galat.message);
    }
  }
  async function moderasi(k) {
    try {
      await p.kirim("moderasi", { id: k.id });
      beriPesan(k.terbit ? "Komentar disembunyikan." : "Komentar diterbitkan.");
    } catch (galat) {
      beriPesan(galat.message);
    }
  }
  return (
    <section class="lap-form">
      <h2>Diskusi ({l().komentar.length})</h2>
      <For each={l().komentar}>
        {(k) => (
          <div class="lap-komentar">
            <div class="lap-baris">
              <strong>{k.peran}</strong>
              <small>{tanggal(k.waktu)}</small>
            </div>
            <p class="lap-isi">{k.isi}</p>
            <Show when={!k.terbit}>
              <small>Belum diterbitkan</small>
            </Show>
            <Show when={pengelola(p.data) || p.data.pengguna?.peran === "Moderator"}>
              <button type="button" class="lap-tautan" disabled={p.sibuk} onClick={() => moderasi(k)}>
                {k.terbit ? "Sembunyikan" : "Terbitkan"}
              </button>
            </Show>
          </div>
        )}
      </For>
      <Show
        when={p.data.pengguna}
        fallback={
          <a href={"/masuk?lanjut=" + encodeURIComponent("/detail?id=" + l().id)} class="lap-tautan">
            Masuk untuk berkomentar
          </a>
        }
      >
        <form onSubmit={kirim}>
          <label>
            Tambah komentar
            <textarea
              name="isi"
              required
              minLength="3"
              maxLength="500"
              rows="3"
              placeholder="Bagikan informasi tambahan tanpa data pribadi."
            />
          </label>
          <button type="submit" class="tombol" disabled={p.sibuk}>
            Kirim komentar
          </button>
        </form>
      </Show>
      <p role="status">{pesan()}</p>
    </section>
  );
}
