import { createMemo, createSignal, For, Show, Match, Switch } from "solid-js";
import Cctv from "lucide-solid/icons/cctv";
import Download from "lucide-solid/icons/download";
import MapPin from "lucide-solid/icons/map-pin";
import { tanggal, Pilihan } from "./Isian";
import { keadaan, Redaksi } from "./Redaksi";
import { Tiket } from "./Tiket";

function namaWilayah(data, id) {
  return data.wilayah.find((w) => w.id === id)?.nama ?? "Lintas wilayah";
}

function ekspor(laporan) {
  const kolom = ["tiket", "kategori", "wilayah", "status", "urgensi", "waktu"];
  function kutip(nilai) {
    const teks = String(nilai ?? "").replaceAll('"', '""');
    return '"' + (/^\s*[=+@-]/.test(teks) ? "'" : "") + teks + '"';
  }
  const baris = laporan.map((l) => kolom.map((k) => kutip(l[k])).join(","));
  const berkas = new Blob(["\uFEFF", [kolom.join(","), ...baris].join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(berkas);
  tautan.download = "laporan-warga.csv";
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
}

function Direktori(p) {
  const [pesan, kabari] = createSignal("");
  const [kueri, cari] = createSignal("");
  const akun = p.jenis === "akun";
  const daftar = createMemo(() =>
    p.data[p.jenis].filter(
      (item) =>
        (!item.wilayah_id ||
          p.data.pengguna.peran !== "Administrator wilayah" ||
          item.wilayah_id === p.data.pengguna.wilayah_id) &&
        item.nama.toLowerCase().includes(kueri().toLowerCase().trim())
    )
  );
  const berhasil = () => kabari("Perubahan tersimpan.");
  return (
    <section>
      <div class="ak-kepala">
        <h2>
          {p.judul} ({daftar().length})
        </h2>
        <Show when={!akun}>
          <Redaksi {...p} berhasil={berhasil} />
        </Show>
      </div>
      <input
        type="search"
        aria-label={"Cari " + p.jenis}
        placeholder={"Cari " + p.jenis}
        onInput={(e) => cari(e.currentTarget.value)}
      />
      <p role="status">{pesan()}</p>
      <For each={daftar()} fallback={<p class="ak-kosong">Belum ada data yang cocok.</p>}>
        {(item) => (
          <div class="ak-baris">
            <div>
              <strong>{item.nama}</strong>
              <Show when={akun}>
                <small>
                  ID {item.id} · {item.peran} · {namaWilayah(p.data, item.wilayah_id)}
                </small>
              </Show>
              <Show when={!akun && item.wilayah_id}>
                <small>{namaWilayah(p.data, item.wilayah_id)}</small>
              </Show>
              <Show when={item.lokasi || item.isi}>
                <p>{item.lokasi || item.isi}</p>
              </Show>
            </div>
            <Show when={!akun || item.id !== p.data.pengguna.id}>
              <Redaksi {...p} item={item} berhasil={berhasil} />
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}

export function Admin(p) {
  const petugas = () => p.data.pengguna;
  const utama = petugas().peran === "Super administrator";
  const regional = petugas().peran === "Administrator wilayah";
  const menu = ["Laporan"];
  if (utama || regional) menu.push("Fasilitas", "Pengumuman");
  if (utama) menu.push("Pengguna", "Kategori", "Wilayah", "Audit");
  const [aktif, pilih] = createSignal(menu[0]);
  const laporan = createMemo(() =>
    p.data.laporan.filter((l) => {
      if (l.status === "Draft") return false;
      if (regional) return l.wilayah_id === petugas().wilayah_id;
      if (petugas().peran === "Petugas") return l.petugas_id === petugas().id;
      return true;
    })
  );

  return (
    <div class="ak wadah ak-ruang ak-pengelola">
      <div class="ak-kepala">
        <div>
          <h1>Ruang pengelola</h1>
          <p>
            {!utama && petugas().wilayah_id
              ? namaWilayah(p.data, petugas().wilayah_id)
              : "Perumahan Cirebon"}
            {" · "}
            {petugas().peran}
            <Show when={utama}> · {p.data.akun.length} pengguna</Show>
            {p.data.demo ? " · Mode demo" : ""}
          </p>
        </div>
        <Show when={utama || regional}>
          <a class="tombol" href="/cctv">
            <Cctv size={18} />
            Pantau CCTV
          </a>
        </Show>
      </div>
      <Show when={menu.length > 1}>
        <div class="ak-menu">
          <Pilihan daftar={menu} label="Bagian pengelolaan" aktif={aktif()} pilih={pilih} />
          <label>
            Bagian pengelolaan
            <select onChange={(e) => pilih(e.currentTarget.value)}>
              <For each={menu}>{(nama) => <option selected={aktif() === nama}>{nama}</option>}</For>
            </select>
          </label>
        </div>
      </Show>
      <Switch
        fallback={
          <Show when={aktif()} keyed>
            {(judul) => (
              <Direktori
                {...p}
                judul={judul}
                jenis={judul === "Pengguna" ? "akun" : judul.toLowerCase()}
              />
            )}
          </Show>
        }
      >
        <Match when={aktif() === "Laporan"}>
          <section>
            <div class="ak-kepala">
              <div>
                <h2>{petugas().peran === "Petugas" ? "Penugasan saya" : "Antrean laporan"}</h2>
                <p>
                  {utama || regional
                    ? "Buka laporan untuk memeriksa isi, menugaskan petugas, atau memperbarui status."
                    : petugas().peran === "Petugas"
                      ? "Buka tugas untuk mengirim perkembangan dan bukti penyelesaian."
                      : "Buka laporan untuk memeriksa komentar warga."}
                </p>
              </div>
              <Show when={utama || regional}>
                <button
                  type="button"
                  class="ak-ubah"
                  disabled={!laporan().length}
                  onClick={() => ekspor(laporan())}
                >
                  <Download size={17} />
                  Ekspor semua (CSV)
                </button>
              </Show>
            </div>
            <Tiket laporan={laporan()} pengelola />
          </section>
        </Match>
        <Match when={aktif() === "Audit"}>
          <section>
            <h2>Aktivitas terbaru</h2>
            <For each={p.data.audit} fallback={<p class="ak-kosong">Belum ada aktivitas tercatat.</p>}>
              {(a) => (
                <div class="ak-baris">
                  <div>
                    <strong>{a.aksi}</strong>
                    <small>{a.pengguna_id ? "ID pengguna " + a.pengguna_id : "Sistem"}</small>
                  </div>
                  <small>{tanggal(a.waktu)}</small>
                </div>
              )}
            </For>
          </section>
        </Match>
      </Switch>
    </div>
  );
}

export function Kamera(p) {
  const [aktif, pilih] = createSignal("Semua");
  const [wilayah, pilihWilayah] = createSignal("");
  const [pesan, kabari] = createSignal("");
  const berhasil = () => kabari("Data kamera disimpan.");
  const cakupan = () =>
    p.data.wilayah.filter(
      (w) => p.data.pengguna.peran === "Super administrator" || p.data.pengguna.wilayah_id === w.id
    );
  const perangkat = createMemo(() =>
    p.data.kamera.filter(
      (k) =>
        cakupan().some((w) => w.id === k.wilayah_id) &&
        (!wilayah() || k.wilayah_id === Number(wilayah()))
    )
  );
  const grup = (nama) => perangkat().filter((k) => nama === "Semua" || k.status === nama);

  return (
    <div class="inventaris">
      <div class="ak-kepala">
        <div>
          <a class="ak-tautan" href="/admin">
            Ruang pengelola
          </a>
          <h2>Inventaris kamera</h2>
        </div>
        <Redaksi {...p} jenis="kamera" berhasil={berhasil} />
      </div>
      <p class="ak-info">Status dicatat oleh pengelola. Perangkat belum terhubung ke siaran langsung.</p>
      <label class="ak-wilayah">
        Wilayah
        <select onChange={(e) => pilihWilayah(e.currentTarget.value)}>
          <option value="">Semua wilayah</option>
          <For each={cakupan()}>{(w) => <option value={w.id}>{w.nama}</option>}</For>
        </select>
      </label>
      <Pilihan
        daftar={["Semua", ...keadaan]}
        label="Status perangkat"
        aktif={aktif()}
        pilih={pilih}
        jumlah={(nama) => grup(nama).length}
      />
      <p role="status">{pesan()}</p>
      <For
        each={grup(aktif())}
        fallback={<p class="ak-kosong">Belum ada perangkat dalam kelompok ini.</p>}
      >
        {(k) => (
          <article class="ak-kamera">
            <div>
              <small>
                Kamera #{k.id}
                {k.simulasi ? " · Simulasi" : ""} · {k.publik ? "Lokasi publik" : "Lokasi terbatas"}
              </small>
              <h2>{k.nama}</h2>
              <p>
                <MapPin size={16} />
                {k.lokasi}, {namaWilayah(p.data, k.wilayah_id)}
              </p>
            </div>
            <span class="ak-status" data-status={k.status}>
              {k.status}
            </span>
            <div>
              <p>{k.catatan || "Belum ada catatan pemeliharaan."}</p>
              <details>
                <summary>Riwayat perangkat</summary>
                <For
                  each={p.data.gangguan.filter((g) => g.kamera_id === k.id)}
                  fallback={<p>Belum ada riwayat.</p>}
                >
                  {(g) => (
                    <p>
                      <small>
                        {tanggal(g.waktu)} · {g.status}
                      </small>
                      {g.catatan}
                    </p>
                  )}
                </For>
              </details>
            </div>
            <Redaksi {...p} jenis="kamera" item={k} berhasil={berhasil} />
          </article>
        )}
      </For>
    </div>
  );
}
