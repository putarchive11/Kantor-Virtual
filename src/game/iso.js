// Proyeksi isometrik. Seluruh logika kantor (posisi, tabrakan, jalur A*) tetap memakai
// bidang datar "logis" (32 satuan per ubin); file ini hanya menerjemahkannya ke layar.
//
//   sumbu x logis → kanan-bawah layar        sumbu y logis → kiri-bawah layar
//   sudut belakang ruangan (0,0) ada di tengah atas layar.

export const TILE = 32; // satuan logis per ubin
export const COLS = 14; // ubin searah x
export const ROWS = 12; // ubin searah y
export const HALF_W = 48; // setengah lebar belah ketupat ubin di layar
export const HALF_H = 24; // setengah tingginya
export const WALL_H = 176; // tinggi dinding belakang (px layar)
export const SLAB = 16; // tebal lantai yang terlihat di tepi depan
export const PAD = 40; // ruang kosong di sekeliling gambar ruangan

export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;

/** Titik layar untuk sudut belakang ruangan (0,0) di permukaan lantai. */
export const ORIGIN = { x: PAD + ROWS * HALF_W, y: PAD + WALL_H };

export const SCREEN_W = PAD * 2 + (COLS + ROWS) * HALF_W;
export const SCREEN_H = PAD * 2 + WALL_H + (COLS + ROWS) * HALF_H + SLAB;

const KX = HALF_W / TILE;
const KY = HALF_H / TILE;

/** Logis (x, y, tinggi z dalam px layar) → layar. */
export function toScreen(lx, ly, z = 0) {
  return { x: ORIGIN.x + (lx - ly) * KX, y: ORIGIN.y + (lx + ly) * KY - z };
}

/** Layar → logis di permukaan lantai (z = 0). */
export function toWorld(sx, sy) {
  const a = (sx - ORIGIN.x) / KX;
  const b = (sy - ORIGIN.y) / KY;
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

/** Arah tombol di layar (kanan = +x, bawah = +y) → arah logis ternormalisasi. */
export function screenDirToWorld(vx, vy) {
  const x = vx / KX + vy / KY;
  const y = vy / KY - vx / KX;
  const len = Math.hypot(x, y);
  return len ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}

/** Urutan gambar: makin besar x + y, makin dekat ke penonton. */
export const depthOf = (lx, ly) => lx + ly;
