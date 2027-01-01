import { createSignal, For, Show } from "solid-js";
import Calendar from "lucide-solid/icons/calendar-days";
import MapPin from "lucide-solid/icons/map-pin";
import { Isian } from "./Isian";
import "./akun.css";
import "./lingkungan.css";

const hari = (waktu, opsi) =>
  new Date(waktu).toLocaleString("id-ID", { ...opsi, timeZone: "Asia/Jakarta" });
function kalender(a) {
  const aman = (s) => s.replace(/[\\,;]/g, "\\$&").replace(/[\r\n]+/g, " ");
  const waktu = (t) =>
    new Date(t)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z/, "Z");
  const baris = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LaporWarga//Agenda//ID",
    "BEGIN:VEVENT",
    "UID:agenda-" + a.id + "@laporwarga.local",
    "DTSTAMP:" + waktu(Date.now()),
    "DTSTART:" + waktu(a.waktu),
    "SUMMARY:" + aman(a.nama),
    "LOCATION:" + aman(a.lokasi),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(
    new Blob([baris.join("\r\n")], { type: "text/calendar;charset=utf-8" })
  );
  tautan.download = "agenda-" + a.id + ".ics";
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
}
function Tambah(p) {
  let panel;
  async function simpan(d) {
    if (p.agenda) d.waktu = new Date(d.waktu + ":00+07:00").toISOString();
    else
      d.opsi = d.opsi
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);
    await p.kirim(p.agenda ? "agenda" : "jajak", d);
  }
  return (
    <details ref={panel} class="tambah-lokal">
      <summary>{p.agenda ? "Tambah kegiatan" : "Buat jajak pendapat"}</summary>
      <Isian
        tombol="Terbitkan"
        sibuk={p.sibuk}
        simpan={simpan}
        selesai={() => {
          panel.open = false;
          panel.querySelector("form").reset();
        }}
      >
        <label>
          {p.agenda ? "Nama kegiatan" : "Pertanyaan"}
          <input name="nama" required minlength="5" maxlength={p.agenda ? 100 : 150} />
        </label>
        <Show
          when={p.agenda}
          fallback={
            <label>
              Pilihan jawaban
              <textarea
                name="opsi"
                required
                rows="4"
                placeholder="Satu pilihan per baris, 2 sampai 5 pilihan"
              />
            </label>
          }
        >
          <label>
            Lokasi
            <input name="lokasi" required minlength="3" maxlength="120" />
          </label>
          <label>
            Waktu mulai (WIB)
            <input type="datetime-local" name="waktu" required />
          </label>
        </Show>
      </Isian>
    </details>
  );
}
export default function Lingkungan(p) {
  const admin = () => p.data.pengguna.hak === "semua";
  const [pesan, kabari] = createSignal("");
  async function ubah(aksi, data, teks) {
    kabari("");
    try {
      await p.kirim(aksi, data);
      kabari(teks);
    } catch {}
  }
  return (
    <div class="ak wadah ak-ruang papan">
      <h1>Lingkungan saya</h1>
      <p>
        Perumahan Cirebon · {p.data.demo ? "Simulasi kegiatan warga" : "Kegiatan dan informasi warga"}
      </p>
      <Show when={pesan()}>
        <p class="hasil-aksi" role="status">
          {pesan()}
        </p>
      </Show>
      <div class="kolom-lokal">
        <div>
          <section>
            <h2>Agenda warga</h2>
            <Show when={admin()}>
              <Tambah {...p} agenda />
            </Show>
            <For each={p.data.agenda} fallback={<p>Belum ada kegiatan mendatang.</p>}>
              {(a) => (
                <article class="acara">
                  <div class="tanggal">
                    <strong>{hari(a.waktu, { day: "2-digit" })}</strong>
                    {hari(a.waktu, { month: "short" })}
                  </div>
                  <div>
                    <h3>{a.nama}</h3>
                    <p>
                      {hari(a.waktu, { weekday: "long" })},{" "}
                      {hari(a.waktu, { hour: "2-digit", minute: "2-digit" })} WIB · {a.lokasi}
                    </p>
                    <small>
                      {a.jumlah} peserta{a.ikut ? " termasuk kamu" : ""}
                    </small>
                    <div class="aksi-lokal">
                      <button
                        class="ak-tautan"
                        disabled={p.sibuk}
                        onClick={() =>
                          ubah(
                            "ikut",
                            { id: a.id, ikut: !a.ikut },
                            a.ikut ? "Keikutsertaan dibatalkan." : "Kamu terdaftar di " + a.nama + "."
                          )
                        }
                      >
                        {a.ikut ? "Batal ikut" : "Ikut kegiatan"}
                      </button>
                      <button onClick={() => kalender(a)}>
                        <Calendar size={16} />
                        Simpan ke kalender
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </For>
          </section>
          <section>
            <h2>Fasilitas bersama</h2>
            <For each={p.data.fasilitas} fallback={<p>Belum ada fasilitas terdaftar.</p>}>
              {(f) => (
                <article>
                  <h3>{f.nama}</h3>
                  <p>
                    {f.lokasi} · {p.data.wilayah.find((w) => w.id === f.wilayah_id)?.nama}
                  </p>
                  <div class="aksi-lokal">
                    <a href={"/peta?lapisan=Fasilitas&q=" + encodeURIComponent(f.nama)}>
                      <MapPin size={16} />
                      Lihat di peta
                    </a>
                    <a href={"/buat?fasilitas=" + f.id}>Laporkan masalah</a>
                  </div>
                </article>
              )}
            </For>
          </section>
        </div>
        <div>
          <section class="jajak">
            <h2>Jajak pendapat</h2>
            <Show when={admin()}>
              <Tambah {...p} />
            </Show>
            <For each={p.data.jajak} fallback={<p>Belum ada jajak pendapat.</p>}>
              {(j) => {
                const total = j.hasil.reduce((a, b) => a + b, 0);
                return (
                  <article>
                    <h3>{j.nama}</h3>
                    <small>
                      {total} suara ·{" "}
                      {j.ditutup
                        ? "Sudah ditutup"
                        : j.pilihan === null
                          ? "Pilih satu jawaban"
                          : "Kamu bisa mengubah pilihan"}
                    </small>
                    <For each={j.opsi}>
                      {(o, i) => (
                        <button
                          class="opsi"
                          disabled={p.sibuk || !!j.ditutup}
                          aria-pressed={j.pilihan === i()}
                          onClick={() => ubah("pilih", { id: j.id, pilihan: i() }, "Suaramu tersimpan.")}
                        >
                          <span>
                            {j.pilihan === i() ? "Pilihanmu · " : ""}
                            {o}
                          </span>
                          <strong>{j.hasil[i()]}</strong>
                          <meter aria-label={o} max={total || 1} value={j.hasil[i()]} />
                        </button>
                      )}
                    </For>
                    <Show when={admin() && !j.ditutup}>
                      <button
                        class="ak-tautan"
                        onClick={() => {
                          if (confirm("Tutup jajak pendapat ini? Warga tidak bisa memilih lagi."))
                            ubah("tutup", { id: j.id }, "Jajak pendapat ditutup.");
                        }}
                      >
                        Tutup jajak pendapat
                      </button>
                    </Show>
                  </article>
                );
              }}
            </For>
          </section>
          <section>
            <h2>Pengumuman</h2>
            <For each={p.data.pengumuman} fallback={<p>Belum ada pengumuman.</p>}>
              {(a) => (
                <article>
                  <h3>{a.nama}</h3>
                  <p>{a.isi}</p>
                </article>
              )}
            </For>
          </section>
        </div>
      </div>
    </div>
  );
}
