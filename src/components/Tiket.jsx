import { createMemo, createSignal, For, Show } from "solid-js";
import ChevronRight from "lucide-solid/icons/chevron-right";
import Search from "lucide-solid/icons/search";
import { Pilihan, tanggal } from "./Isian";

export const belumSelesai = (l) => !["Selesai", "Ditolak", "Draft"].includes(l.status);

const antrean = {
  "Belum selesai": belumSelesai,
  Semua: () => true,
  Masuk: (l) => ["Dikirim", "Menunggu verifikasi", "Dibuka kembali"].includes(l.status),
  Mendesak: (l) => l.urgensi === "Tinggi" && !["Ditolak", "Selesai"].includes(l.status),
  Diproses: (l) => l.status === "Diproses",
  Selesai: (l) => l.status === "Selesai",
  Draf: (l) => l.status === "Draft",
};

export function Tiket(p) {
  const [pilihan, pilih] = createSignal("Semua");
  const [kueri, cari] = createSignal("");
  const [batas, tambah] = createSignal(8);
  const daftar = p.pengelola
    ? ["Semua", "Mendesak", "Masuk", "Diproses", "Selesai"]
    : ["Semua", "Belum selesai", "Selesai", "Draf", "Disimpan"];
  const grup = (nama) => (nama === "Disimpan" ? p.disimpan : p.laporan.filter(antrean[nama]));
  const hasil = createMemo(() =>
    grup(pilihan()).filter((l) =>
      [l.tiket, l.kategori, l.judul, l.lokasi, l.status, l.wilayah]
        .join(" ")
        .toLowerCase()
        .includes(kueri().trim().toLowerCase())
    )
  );

  return (
    <>
      <Show when={!p.ringkas}>
        <label class="ak-saring-kecil">
          Tampilkan laporan
          <select
            onChange={(e) => {
              pilih(e.currentTarget.value);
              tambah(8);
            }}
          >
            <For each={daftar}>
              {(nama) => (
                <option value={nama} selected={pilihan() === nama}>
                  {nama} ({grup(nama).length})
                </option>
              )}
            </For>
          </select>
        </label>
        <Pilihan
          label="Tampilkan laporan"
          daftar={daftar}
          jumlah={(nama) => grup(nama).length}
          aktif={pilihan()}
          pilih={(nama) => {
            pilih(nama);
            tambah(8);
          }}
        />
      </Show>
      <Show when={p.pengelola || p.laporan.length > 8 || p.disimpan?.length > 8}>
        <div class="ak-cari">
          <Search size={18} />
          <input
            type="search"
            aria-label="Cari dalam daftar laporan"
            placeholder="Cari judul, nomor tiket, atau lokasi"
            value={kueri()}
            onInput={(e) => {
              cari(e.currentTarget.value);
              tambah(8);
            }}
          />
        </div>
      </Show>
      <For
        each={hasil().slice(0, batas())}
        fallback={
          <p class="ak-kosong" role="status">
            {kueri()
              ? "Tidak ada hasil. Coba kata lain atau pilih Semua."
              : pilihan() === "Disimpan"
                ? "Gunakan tombol simpan di detail laporan untuk menandainya."
                : "Belum ada laporan dalam daftar ini."}
          </p>
        }
      >
        {(l) => (
          <a class="ak-tiket" href={(l.status === "Draft" ? "/buat" : "/detail") + "?id=" + l.id}>
            <Show when={l.foto}>
              <img src={l.foto} alt="" loading="lazy" width="72" height="72" />
            </Show>
            <div>
              <small>
                {l.kategori} · {l.wilayah}
              </small>
              <strong>{l.judul}</strong>
              <small>
                {l.tiket} · {tanggal(l.waktu)}
              </small>
            </div>
            <div class="ak-penanda">
              <span class="ak-status" data-status={l.status}>
                {l.status === "Draft" ? "Draf" : l.status}
              </span>
              <Show when={p.pengelola && antrean.Mendesak(l)}>
                <small>Prioritas tinggi</small>
              </Show>
            </div>
            <ChevronRight size={18} />
          </a>
        )}
      </For>
      <Show when={batas() < hasil().length}>
        <button class="ak-tautan" type="button" onClick={() => tambah(batas() + 8)}>
          Tampilkan lebih banyak
        </button>
      </Show>
    </>
  );
}
