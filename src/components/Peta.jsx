import { Show, createEffect, createSignal, onMount, onCleanup } from "solid-js";
import "leaflet/dist/leaflet.css";
import "./peta.css";

import { pusat, radius } from "../kawasan";

function isiPenanda(titik) {
  const isi = document.createElement("div");
  isi.className = "keterangan-peta";
  const judul = document.createElement("strong");
  judul.textContent = titik.judul || titik.nama;
  const keterangan = document.createElement("span");
  keterangan.textContent = [titik.lokasi, titik.status, titik.simulasi ? "Simulasi" : ""]
    .filter(Boolean)
    .join(" · ");
  isi.append(judul, keterangan);
  if (titik.judul) {
    const tautan = document.createElement("a");
    tautan.href = "/detail?id=" + encodeURIComponent(titik.id);
    tautan.textContent = "Buka laporan";
    isi.append(tautan);
  }
  return isi;
}

function ikon(L, jenis) {
  return L.divIcon({
    className: "penanda-warga " + jenis,
    iconSize: [28, 28],
    iconAnchor: [14, 30],
    popupAnchor: [0, -30],
  });
}

export function Peta(p) {
  let bidang, peta, pengamat, batal;
  const [mesin, aturMesin] = createSignal();
  const [pesan, aturPesan] = createSignal("Memuat peta…");

  onMount(async () => {
    try {
      const modul = await import("leaflet");
      if (batal) return;
      const L = modul.default || modul;
      peta = L.map(bidang, {
        scrollWheelZoom: false,
        zoomControl: false,
        attributionControl: false,
        maxZoom: 19,
        minZoom: 2,
      }).setView(pusat, 17);
      if (p.batas)
        L.circle(pusat, {
          radius,
          interactive: false,
          color: "#087653",
          weight: 2,
          dashArray: "6 6",
          fillOpacity: 0.035,
        }).addTo(peta);
      L.control.zoom({ zoomInTitle: "Perbesar", zoomOutTitle: "Perkecil" }).addTo(peta);
      L.control.attribution({ prefix: false }).addTo(peta);
      L.tileLayer(import.meta.env.VITE_URL_PETA || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      })
        .on("tileerror", () => aturPesan("Peta dasar gagal dimuat. Periksa koneksi dan muat ulang."))
        .addTo(peta);
      pengamat = new ResizeObserver(() => peta.invalidateSize());
      pengamat.observe(bidang);
      if (p.onPilih) peta.on("click", ({ latlng }) => p.onPilih(latlng.lat, latlng.wrap().lng));
      aturMesin(() => L);
      aturPesan("");
    } catch {
      aturPesan("Peta tidak dapat dibuka. Silakan muat ulang halaman.");
    }
  });

  onCleanup(() => {
    batal = true;
    pengamat?.disconnect();
    peta?.remove();
  });

  createEffect(() => {
    const L = mesin();
    if (!L) return;
    const lapisan = L.featureGroup().addTo(peta);
    onCleanup(() => lapisan.remove());
    for (const titik of p.titik || []) {
      if (titik.lat == null || titik.lng == null) continue;
      const jenis = titik.judul ? "laporan" : titik.status ? "kamera" : "fasilitas";
      const nama = titik.judul || titik.nama;
      const penanda = L.marker([Number(titik.lat), Number(titik.lng)], {
        title: nama,
        alt: nama,
        icon: ikon(L, jenis),
        riseOnHover: true,
      })
        .bindPopup(() => isiPenanda(titik))
        .addTo(lapisan);
      penanda.getElement()?.setAttribute("aria-label", nama);
    }
    const batas = lapisan.getBounds();
    if (batas.isValid()) peta.fitBounds(batas, { padding: [36, 40], maxZoom: 17, animate: false });
  });

  createEffect(() => {
    const pilihan = p.pilihan;
    const L = mesin();
    if (!pilihan || !L) return;
    const titik = L.marker(pilihan, {
      icon: ikon(L, "laporan"),
      title: "Titik laporan",
      keyboard: false,
    }).addTo(peta);
    peta.setView(pilihan, Math.max(15, peta.getZoom()), { animate: false });
    onCleanup(() => titik.remove());
  });

  createEffect(() => {
    const fokus = p.fokus;
    if (!mesin() || !fokus) return;
    const posisi = [Number(fokus.lat), Number(fokus.lng)];
    peta.setView(posisi, 17, { animate: false });
    peta.openPopup(isiPenanda(fokus), posisi, { offset: [0, -28] });
    onCleanup(() => peta.closePopup());
  });

  return (
    <div class="peta-warga">
      <div
        ref={bidang}
        class="bidang-warga"
        role="region"
        aria-label={p.onPilih ? "Pilih titik kejadian" : "Peta lingkungan"}
      />
      <Show when={pesan()}>
        <span class="pesan-peta" role="status">
          {pesan()}
        </span>
      </Show>
      <Show when={p.onPilih && mesin()}>
        <button
          type="button"
          class="pusat-peta"
          onClick={() => {
            const pusat = peta.getCenter().wrap();
            p.onPilih(pusat.lat, pusat.lng);
          }}
        >
          Pilih tengah peta
        </button>
      </Show>
    </div>
  );
}
