import { For, Show, createSignal, createMemo, onMount } from "solid-js";
import ArrowLeft from "lucide-solid/icons/arrow-left";
import ArrowRight from "lucide-solid/icons/arrow-right";
import Plus from "lucide-solid/icons/plus";
import Search from "lucide-solid/icons/search";
import MapPin from "lucide-solid/icons/map-pin";
import IkonPeta from "lucide-solid/icons/map";
import Check from "lucide-solid/icons/check";
import ClipboardList from "lucide-solid/icons/clipboard-list";
import Bookmark from "lucide-solid/icons/bookmark";
import ChevronRight from "lucide-solid/icons/chevron-right";
import Clock3 from "lucide-solid/icons/clock-3";
import Video from "lucide-solid/icons/video";
import Building2 from "lucide-solid/icons/building-2";
import MapPinned from "lucide-solid/icons/map-pinned";
import { Peta } from "./Peta";
import { tanggal } from "./Isian";
import { Buat, TindakLanjut, Diskusi, daftarStatus } from "./FormLaporan";
import "./laporan.css";

export { Buat };

function Status(p) {
  return (
    <span class="lap-status" data-status={p.nilai}>
      <Show when={p.nilai === "Selesai"}>
        <Check size={15} />
      </Show>
      {p.nilai}
    </span>
  );
}

function Penyaring(p) {
  const [kata, cari] = createSignal("");
  const [kategori, pilihKategori] = createSignal("");
  const [status, pilihStatus] = createSignal("");
  const [lapisan, pilihLapisan] = createSignal("Laporan");
  const [halaman, buka] = createSignal(1);
  const [fokus, sorot] = createSignal();
  const ukuran = p.peta ? 8 : 10;

  onMount(() => {
    const parameter = new URLSearchParams(location.search);
    if (p.peta && ["CCTV", "Fasilitas"].includes(parameter.get("lapisan")))
      pilihLapisan(parameter.get("lapisan"));
    cari(parameter.get("q") || "");
    const id = parameter.get("kategori");
    if (p.data.kategori.some((k) => String(k.id) === id)) pilihKategori(id);
    const nilai = parameter.get("status");
    if (daftarStatus.includes(nilai)) pilihStatus(nilai);
  });
  function ulang() {
    buka(1);
    sorot(null);
  }
  function reset() {
    ulang();
    cari("");
    pilihKategori("");
    pilihStatus("");
  }

  const hasil = createMemo(() => {
    const kunci = kata().toLowerCase().trim();
    const daftar =
      lapisan() === "CCTV"
        ? p.data.kamera.filter((k) => k.publik)
        : lapisan() === "Fasilitas"
          ? p.data.fasilitas
          : p.data.laporan.filter(
              (l) =>
                (l.publik || !p.peta) &&
                (!kategori() || String(l.kategori_id) === kategori()) &&
                (!status() || l.status === status())
            );
    return daftar.filter((item) =>
      [
        item.nama,
        item.judul,
        item.lokasi,
        item.tiket,
        item.kategori,
        item.wilayah || p.data.wilayah.find((w) => w.id === item.wilayah_id)?.nama,
      ].some((teks) => teks?.toLowerCase().includes(kunci))
    );
  });

  const jumlah = () => Math.ceil(hasil().length / ukuran);
  const bagian = () => hasil().slice((halaman() - 1) * ukuran, halaman() * ukuran);
  let atas, bidang;

  function pindah(nomor) {
    buka(nomor);
    atas?.scrollIntoView({ block: "start" });
    atas?.focus({ preventScroll: true });
  }

  return (
    <div class="wadah halaman lw">
      <div class="lap-baris lap-judul">
        <div>
          <h1>{p.peta ? "Peta lingkungan" : "Laporan warga"}</h1>
          <p>
            {p.peta
              ? "Pilih titik untuk melihat rincian. Lokasi laporan publik ditampilkan secara perkiraan."
              : "Cari laporan berdasarkan nomor tiket, judul, atau lokasi."}
          </p>
        </div>
        <Show
          when={p.peta}
          fallback={
            <a href="/buat" class="tombol">
              <Plus size={19} />
              Buat laporan
            </a>
          }
        >
          <a class="tombol sekunder" href="/laporan">
            <ClipboardList size={18} />
            Daftar laporan
          </a>
        </Show>
      </div>
      <Show when={p.peta}>
        <div class="lap-lapisan" role="group" aria-label="Jenis titik">
          <For
            each={[
              ["Laporan", MapPin],
              ["Fasilitas", Building2],
              ["CCTV", Video],
            ]}
          >
            {([nama, Ikon]) => (
              <button
                type="button"
                aria-pressed={lapisan() === nama}
                onClick={() => {
                  pilihLapisan(nama);
                  reset();
                }}
              >
                <Ikon size={18} />
                {nama}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="lap-penyaring">
        <label class="lap-pencarian">
          <Search size={20} />
          <input
            aria-label="Pencarian"
            type="search"
            value={kata()}
            placeholder={
              lapisan() === "Laporan" ? "Cari tiket, judul, atau lokasi" : "Cari nama atau lokasi"
            }
            onInput={(e) => {
              cari(e.currentTarget.value);
              ulang();
            }}
          />
        </label>
        <Show when={lapisan() === "Laporan"}>
          <select
            aria-label="Kategori"
            value={kategori()}
            onChange={(e) => {
              pilihKategori(e.currentTarget.value);
              ulang();
            }}
          >
            <option value="">Semua kategori</option>
            <For each={p.data.kategori}>{(k) => <option value={k.id}>{k.nama}</option>}</For>
          </select>
          <select
            aria-label="Status"
            value={status()}
            onChange={(e) => {
              pilihStatus(e.currentTarget.value);
              ulang();
            }}
          >
            <option value="">Semua status</option>
            <For each={daftarStatus}>{(s) => <option value={s}>{s}</option>}</For>
          </select>
        </Show>
      </div>
      <div classList={{ "lap-lingkungan": p.peta }}>
        <Show when={p.peta}>
          <div ref={bidang} class="lap-peta-besar">
            <Peta titik={hasil()} fokus={fokus()} />
          </div>
        </Show>
        <div ref={atas} tabIndex="-1" class="lap-hasil">
          <div class="lap-baris">
            <span role="status">
              {hasil().length} {p.peta ? "lokasi" : "laporan"}
              {p.data.demo ? " · Data demo" : ""}
            </span>
            <Show
              when={kata() || status() || kategori()}
              fallback={
                <Show when={!p.peta}>
                  <a class="lap-tautan" href="/peta">
                    <IkonPeta size={18} />
                    Lihat peta
                  </a>
                </Show>
              }
            >
              <button type="button" class="lap-tautan" onClick={reset}>
                Hapus filter
              </button>
            </Show>
          </div>
          <Show when={!hasil().length}>
            <div class="lap-kosong">
              <MapPinned size={32} />
              <h3>Belum ada hasil</h3>
              <p>
                {kata() || status() || kategori()
                  ? "Coba kata kunci lain atau hapus filter."
                  : "Data akan muncul setelah diterbitkan."}
              </p>
            </div>
          </Show>
          <For each={bagian()}>
            {(item) => (
              <Show
                when={p.peta}
                fallback={
                  <a class="lap-item" href={"/detail?id=" + item.id}>
                    <Show
                      when={item.foto}
                      fallback={
                        <span class="lap-foto">
                          <ClipboardList size={28} />
                        </span>
                      }
                    >
                      <img class="lap-foto" loading="lazy" src={item.foto} alt="" />
                    </Show>
                    <div>
                      <small>
                        {item.tiket} · {item.kategori}
                      </small>
                      <h3>{item.judul}</h3>
                      <span>
                        <MapPin size={15} />
                        {item.lokasi}, {item.wilayah}
                      </span>
                    </div>
                    <div class="lap-waktu">
                      <Status nilai={item.status} />
                      <small>{tanggal(item.waktu)}</small>
                    </div>
                    <ChevronRight size={18} />
                  </a>
                }
              >
                <button
                  type="button"
                  class="lap-titik"
                  onClick={() => {
                    sorot({ ...item });
                    if (window.innerWidth < 861) bidang.scrollIntoView({ block: "center" });
                  }}
                >
                  <MapPin size={18} />
                  <span>
                    <strong>{item.judul || item.nama}</strong>
                    <small>{item.lokasi}</small>
                    <Show when={item.status}>
                      <small>
                        {item.status}
                        {item.simulasi ? " · Simulasi" : ""}
                      </small>
                    </Show>
                  </span>
                  <ChevronRight size={16} />
                </button>
              </Show>
            )}
          </For>
          <Show when={jumlah() > 1}>
            <div class="lap-baris lap-nomor">
              <button
                type="button"
                aria-label="Sebelumnya"
                class="tombol sekunder"
                disabled={halaman() <= 1}
                onClick={() => pindah(halaman() - 1)}
              >
                <ArrowLeft size={18} />
              </button>
              <span>
                Halaman {halaman()} dari {jumlah()}
              </span>
              <button
                type="button"
                aria-label="Berikutnya"
                class="tombol sekunder"
                disabled={halaman() >= jumlah()}
                onClick={() => pindah(halaman() + 1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
}

export function DaftarLaporan(p) {
  return <Penyaring data={p.data} />;
}

export function Lingkungan(p) {
  return <Penyaring data={p.data} peta />;
}

function Galeri(p) {
  const gambar = () => p.daftar.filter((g) => Boolean(g.bukti) === Boolean(p.bukti));
  return (
    <Show when={gambar().length}>
      <Show when={p.bukti}>
        <h2>Bukti penyelesaian</h2>
      </Show>
      <div class="lap-galeri">
        <For each={gambar()}>
          {(g, i) => (
            <a href={g.url} target="_blank" rel="noopener">
              <img src={g.url} alt={(p.bukti ? "Bukti penyelesaian " : "Foto laporan ") + (i() + 1)} />
            </a>
          )}
        </For>
      </div>
    </Show>
  );
}

export function Detail(p) {
  const l = () => p.data.detail;
  const [pesan, beriPesan] = createSignal("");
  async function simpan() {
    try {
      const disimpan = l().disimpan;
      await p.kirim("simpan", { id: l().id });
      beriPesan(disimpan ? "Dihapus dari simpanan." : "Tersimpan di ruang warga.");
    } catch (galat) {
      beriPesan(galat.message);
    }
  }
  return (
    <div class="wadah halaman lw">
      <div class="lap-baris">
        <a href="/laporan" class="lap-tautan">
          <ArrowLeft size={17} />
          Laporan warga
        </a>
        <Show when={p.data.pengguna && l() && l().status !== "Draft"}>
          <button
            type="button"
            class="lap-tautan"
            disabled={p.sibuk}
            onClick={simpan}
            aria-pressed={!!l().disimpan}
          >
            <Bookmark size={18} fill={l().disimpan ? "currentColor" : "none"} />
            {l().disimpan ? "Tersimpan" : "Simpan"}
          </button>
        </Show>
      </div>
      <p role="status">{pesan()}</p>
      <Show
        when={l()}
        fallback={
          <div class="lap-kosong">
            <h1>Laporan tidak tersedia</h1>
            <p>Periksa nomor tiket atau masuk dengan akun pelapor.</p>
          </div>
        }
      >
        <div class="lap-kolom">
          <article class="lap-artikel">
            <div class="lap-label">
              <Status nilai={l().status} />
              {l().tiket}
              {p.data.demo ? " · Data demo" : ""}
            </div>
            <h1>{l().judul}</h1>
            <p class="lap-label">
              <MapPin size={18} />
              {l().lokasi}, {l().wilayah}
            </p>
            <p class="lap-label">
              <Clock3 size={18} />
              {tanggal(l().waktu)}
            </p>
            <Galeri daftar={l().gambar} />
            <div class="lap-informasi">
              <div>
                <small>Kategori</small>
                {l().kategori}
              </div>
              <div>
                <small>Urgensi</small>
                {l().urgensi}
              </div>
              <Show when={l().duplikat_id}>
                <a class="lap-tautan" href={"/detail?id=" + l().duplikat_id}>
                  Laporan terkait <ArrowRight size={16} />
                </a>
              </Show>
            </div>
            <p class="lap-isi">{l().isi}</p>
            <Galeri daftar={l().gambar} bukti />
            <Show when={l().milik && l().status === "Draft"}>
              <a class="tombol" href={"/buat?id=" + l().id}>
                Lanjutkan draf
              </a>
            </Show>
          </article>
          <aside>
            <h2>Riwayat laporan</h2>
            <ol class="lap-riwayat">
              <For each={l().riwayat}>
                {(r) => (
                  <li>
                    <strong>{r.status}</strong>
                    <small>{tanggal(r.waktu)}</small>
                    <Show when={r.catatan}>
                      <p>{r.catatan}</p>
                    </Show>
                  </li>
                )}
              </For>
            </ol>
            <h2>Lokasi kejadian</h2>
            <Peta titik={[l()]} />
          </aside>
          <div class="lap-diskusi">
            <TindakLanjut {...p} />
            <Show when={l().publik}>
              <Diskusi {...p} />
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
