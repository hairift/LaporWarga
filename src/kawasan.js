export const pusat = [-6.753, 108.526];
export const radius = 500;
export function dalamKawasan(lat, lng) {
  const [y, x] = pusat;
  return Math.hypot((lat - y) * 111320, (lng - x) * 111320 * Math.cos((y * Math.PI) / 180)) <= radius;
}
export const batasLokasi = "Pilih titik dalam radius 500 meter dari pusat kawasan demo Cirebon.";
