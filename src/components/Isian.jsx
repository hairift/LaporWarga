import { createSignal, Show } from "solid-js";
import Eye from "lucide-solid/icons/eye";
import EyeOff from "lucide-solid/icons/eye-off";

export function Isian(p) {
  const [pesan, ubahPesan] = createSignal("");
  const [menunggu, tunggu] = createSignal(false);
  const [masalah, laporkan] = createSignal("");

  async function simpan(peristiwa) {
    peristiwa.preventDefault();
    if (menunggu() || p.sibuk) return;
    const nilai = Object.fromEntries(new FormData(peristiwa.currentTarget));
    ubahPesan("");
    laporkan("");
    tunggu(true);
    try {
      const hasil = await p.simpan(nilai);
      if (p.pesan) ubahPesan(p.pesan);
      p.selesai?.(hasil);
    } catch (galat) {
      laporkan(galat.message || "Data belum tersimpan. Coba lagi.");
    } finally {
      tunggu(false);
    }
  }

  return (
    <form
      class="ak-isian"
      aria-busy={menunggu()}
      onSubmit={simpan}
      onInput={() => {
        ubahPesan("");
        laporkan("");
      }}
    >
      {p.children}
      <Show when={masalah()}>
        <p class="ak-galat" role="alert">
          {masalah()}
        </p>
      </Show>
      <button class="tombol" disabled={p.sibuk || menunggu()} type="submit">
        {menunggu() ? "Memproses..." : p.tombol}
      </button>
      <Show when={pesan()}>
        <p role="status">{pesan()}</p>
      </Show>
    </form>
  );
}

export function KataSandi(p) {
  const [terlihat, lihat] = createSignal(false);
  const nama = p.nama || "sandi";
  return (
    <div>
      <label for={nama}>{p.judul || "Kata sandi"}</label>
      <div class="ak-sandi">
        <input
          id={nama}
          name={nama}
          required
          type={terlihat() ? "text" : "password"}
          autocomplete={p.baru ? "new-password" : "current-password"}
          minlength={p.baru ? 12 : undefined}
          maxlength="72"
          aria-describedby={p.baru ? nama + "-panduan" : undefined}
          onInput={(e) => {
            const ukuran = new TextEncoder().encode(e.currentTarget.value).length;
            e.currentTarget.setCustomValidity(
              ukuran > 72 ? "Kata sandi melebihi 72 bita. Kurangi jumlah karakter." : ""
            );
          }}
        />
        <button
          type="button"
          aria-label={
            (terlihat() ? "Sembunyikan " : "Tampilkan ") + (p.judul || "kata sandi").toLowerCase()
          }
          onClick={() => lihat(!terlihat())}
        >
          <Show when={terlihat()} fallback={<Eye size={19} />}>
            <EyeOff size={19} />
          </Show>
        </button>
      </div>
      <Show when={p.baru}>
        <small id={nama + "-panduan"}>Gunakan 12 sampai 72 karakter.</small>
      </Show>
    </div>
  );
}

export function tanggal(nilai) {
  return (
    new Date(nilai).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}

export function Pilihan(p) {
  return (
    <div class="ak-pilihan" role="group" aria-label={p.label}>
      {p.daftar.map((item) => (
        <button type="button" aria-pressed={p.aktif === item} onClick={() => p.pilih(item)}>
          {item}
          <Show when={p.jumlah}>
            <span>{p.jumlah(item)}</span>
          </Show>
        </button>
      ))}
    </div>
  );
}
