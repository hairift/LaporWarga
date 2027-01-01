import { createSignal, For, Show } from "solid-js";
import { Dialog } from "@kobalte/core/dialog";
import Pencil from "lucide-solid/icons/pencil";
import Plus from "lucide-solid/icons/plus";
import X from "lucide-solid/icons/x";
import { Isian } from "./Isian";

const peran = ["Warga", "Petugas", "Moderator", "Administrator wilayah", "Super administrator"];
export const keadaan = ["Online", "Offline", "Pemeliharaan"];

function PemilihWilayah(p) {
  const pilihan = () =>
    p.data.pengguna.peran === "Administrator wilayah"
      ? p.data.wilayah.filter((w) => w.id === p.data.pengguna.wilayah_id)
      : p.data.wilayah;
  return (
    <label>
      Wilayah
      <select name="wilayah_id" required>
        <For each={pilihan()}>
          {(w) => (
            <option value={w.id} selected={w.id === p.nilai}>
              {w.nama}
            </option>
          )}
        </For>
      </select>
    </label>
  );
}

function Hak(p) {
  const [pilihan, pilih] = createSignal(p.item.peran);
  return (
    <>
      <p>{p.item.nama}</p>
      <label>
        Peran
        <select name="peran" required onChange={(e) => pilih(e.currentTarget.value)}>
          <For each={peran}>{(nama) => <option selected={nama === pilihan()}>{nama}</option>}</For>
        </select>
      </label>
      <Show when={["Administrator wilayah", "Petugas"].includes(pilihan())}>
        <PemilihWilayah data={p.data} nilai={p.item.wilayah_id} />
      </Show>
    </>
  );
}

function Referensi(p) {
  const entri = p.item ?? {};
  const tempat = ["fasilitas", "kamera"].includes(p.jenis);
  return (
    <>
      <label>
        {p.jenis === "pengumuman" ? "Judul" : "Nama " + p.jenis}
        <input required name="nama" minlength="2" maxlength="90" value={entri.nama ?? ""} />
      </label>
      <Show when={tempat || p.jenis === "pengumuman"}>
        <PemilihWilayah data={p.data} nilai={entri.wilayah_id} />
      </Show>
      <Show when={p.jenis === "pengumuman"}>
        <label>
          Isi pengumuman
          <textarea
            required
            name="isi"
            rows="4"
            minlength="5"
            maxlength="1500"
            value={entri.isi ?? ""}
          />
        </label>
      </Show>
      <Show when={tempat}>
        <label>
          Lokasi
          <input required name="lokasi" minlength="5" maxlength="180" value={entri.lokasi ?? ""} />
        </label>
        <div class="ak-koordinat">
          <label>
            Lintang
            <input
              name="lat"
              type="number"
              step="any"
              min="-90"
              max="90"
              required
              value={entri.lat ?? ""}
            />
          </label>
          <label>
            Bujur
            <input
              name="lng"
              type="number"
              step="any"
              min="-180"
              max="180"
              required
              value={entri.lng ?? ""}
            />
          </label>
        </div>
      </Show>
      <Show when={p.jenis === "kamera"}>
        <label>
          Status perangkat
          <select name="status">
            <For each={keadaan}>
              {(nama) => <option selected={nama === (entri.status || "Offline")}>{nama}</option>}
            </For>
          </select>
        </label>
        <label>
          Catatan pemeliharaan
          <textarea name="catatan" rows="2" maxlength="400" value={entri.catatan ?? ""} />
        </label>
        <label class="ak-cek">
          <input name="publik" type="checkbox" checked={!!entri.publik} />
          Tampilkan lokasi di peta publik
        </label>
        <small>Hanya tandai lokasi yang diizinkan. Jangan masukkan alamat siaran atau kata sandi.</small>
      </Show>
    </>
  );
}

export function Redaksi(p) {
  const [buka, tampil] = createSignal(false);
  const akun = p.jenis === "akun";
  const judul = akun ? "Ubah peran" : (p.item ? "Ubah " : "Tambah ") + p.jenis;
  function simpan(nilai) {
    if (p.item) nilai.id = p.item.id;
    if (akun || nilai.wilayah_id) nilai.wilayah_id = Number(nilai.wilayah_id) || null;
    if (p.jenis === "kamera") nilai.publik = nilai.publik === "on";
    if (nilai.lat) {
      nilai.lat = Number(nilai.lat);
      nilai.lng = Number(nilai.lng);
    }
    return akun ? p.kirim("peran", nilai) : p.kirim("kelola", { ...nilai, jenis: p.jenis });
  }
  return (
    <Dialog open={buka()} onOpenChange={tampil}>
      <Dialog.Trigger
        class={p.item ? "ak-ubah" : "tombol"}
        aria-label={p.item ? judul + " " + p.item.nama : judul}
      >
        <Show
          when={p.item}
          fallback={
            <>
              <Plus size={17} />
              {judul}
            </>
          }
        >
          <Pencil size={17} />
          Ubah
        </Show>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay class="ak-latar" />
        <Dialog.Content class="ak ak-dialog">
          <div class="ak-kepala">
            <Dialog.Title>{judul}</Dialog.Title>
            <Dialog.CloseButton aria-label="Tutup formulir">
              <X size={21} />
            </Dialog.CloseButton>
          </div>
          <Isian
            dalamDialog
            tombol="Simpan"
            sibuk={p.sibuk}
            simpan={simpan}
            selesai={() => {
              tampil(false);
              p.berhasil?.();
            }}
          >
            <Show when={akun} fallback={<Referensi {...p} />}>
              <Hak {...p} />
            </Show>
          </Isian>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
