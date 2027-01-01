import { createMemo, createSignal, Show, For, onMount } from "solid-js";
import Video from "lucide-solid/icons/video";
import VideoOff from "lucide-solid/icons/video-off";
import { Kamera } from "./Pengelola";
import "./akun.css";
import "./lingkungan.css";
export function Tayangan(p) {
  const [gagal, ubah] = createSignal(false);
  let pemutar;
  onMount(() => {
    if (pemutar && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pemutar.muted = true;
      pemutar.play().catch(() => {});
    }
  });
  return (
    <Show
      when={!gagal()}
      fallback={
        <p role="alert">
          Video tidak dapat diputar. <a href={"/demo/" + p.video + ".mp4"}>Buka berkas simulasi</a>
        </p>
      }
    >
      <video
        ref={pemutar}
        aria-label={"Simulasi CCTV " + p.video + " tanpa suara"}
        muted
        loop
        controls
        playsinline
        preload="metadata"
        onError={() => ubah(true)}
        src={"/demo/" + p.video + ".mp4"}
      />
    </Show>
  );
}
export default function Pantau(p) {
  const admin = () => ["semua", "wilayah"].includes(p.data.pengguna.hak);
  const daftar = createMemo(() =>
    p.data.kamera.filter(
      (k) =>
        k.simulasi && (p.data.pengguna.hak !== "wilayah" || k.wilayah_id === p.data.pengguna.wilayah_id)
    )
  );
  const [nomor, pilih] = createSignal(null);
  const aktif = createMemo(
    () =>
      daftar().find((k) => k.id === nomor()) ||
      daftar().find((k) => k.video && k.status === "Online") ||
      daftar()[0]
  );
  return (
    <div class="ak wadah ak-ruang lw-monitor">
      <h1>Pemantauan CCTV</h1>
      <p>
        {p.data.demo
          ? "Simulasi Perumahan Cirebon. Video animasi diputar berulang, tanpa koneksi kamera fisik."
          : "Status perangkat diperbarui secara manual oleh pengelola."}
      </p>
      <Show when={p.data.demo && aktif()}>
        <section class="layar-kamera">
          <div>
            <div class="tayangan" aria-live="polite">
              <Show
                keyed
                when={aktif()?.status === "Online" && aktif().video}
                fallback={
                  <div>
                    <VideoOff size={32} />
                    <strong>{aktif().nama}</strong>
                    <span>
                      {aktif().status === "Pemeliharaan"
                        ? "Kamera dalam pemeliharaan."
                        : aktif().status === "Offline"
                          ? "Kamera sedang offline."
                          : "Belum ada video simulasi."}
                    </span>
                  </div>
                }
              >
                {(video) => <Tayangan video={video} />}
              </Show>
            </div>
            <div class="ak-kepala">
              <h2>{aktif().nama}</h2>
              <Show when={aktif().publik}>
                <a class="ak-tautan" href={"/peta?lapisan=CCTV&q=" + encodeURIComponent(aktif().nama)}>
                  Lokasi di peta
                </a>
              </Show>
            </div>
            <p>
              {aktif().lokasi} · {p.data.wilayah.find((w) => w.id === aktif().wilayah_id)?.nama}
            </p>
          </div>
          <div class="kanal">
            <h2>Pilih kamera</h2>
            <For each={daftar()}>
              {(k) => (
                <button type="button" aria-pressed={aktif()?.id === k.id} onClick={() => pilih(k.id)}>
                  <Video size={20} />
                  <span>
                    {k.nama}
                    <small>{k.video ? "Simulasi video" : "Simulasi perangkat"}</small>
                  </span>
                  <span class="ak-status" data-status={k.status}>
                    {k.status}
                  </span>
                </button>
              )}
            </For>
            <a class="ak-tautan" href="/buat">
              Laporkan gangguan fasilitas
            </a>
          </div>
        </section>
      </Show>
      <Show when={admin()}>
        <Kamera {...p} />
      </Show>
    </div>
  );
}
