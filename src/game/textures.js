// Semua grafis digambar dengan kode di kanvas (tanpa file gambar): ringan dan bebas lisensi.
// Tekstur dibuat pada resolusi SS× lalu ditampilkan 1/SS supaya tetap tajam saat kamera membesar.

import { TILE, COLS, ROWS, HALF_W, HALF_H, WALL_H, SLAB, WORLD_W, WORLD_H, SCREEN_W, SCREEN_H, ORIGIN, toScreen } from './iso.js';
import { DESK, FOOTPRINT, RUG, MUSHOLLA, ZONES } from './layout.js';

export const SS = 2;
export const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
export const SIGN_TITLE = 'PUT OFFICE';
export const SIGN_TAGLINE = 'AI AGENT FOR RUNNING ONLINE STORE & WEB DESIGNER';

/** Titik jangkar tiap tekstur perabot: letak sudut belakang tapak (0,0,0) di dalam gambar. */
export const ANCHOR = {};

const M = 6; // tepi kosong di sekeliling tekstur perabot

const hex = (n) => '#' + n.toString(16).padStart(6, '0');

/** Gelapkan/terangkan warna '#rrggbb' dengan faktor f. */
function sh(color, f) {
  const n = parseInt(color.slice(1), 16);
  const c = (v) => Math.min(255, Math.max(0, Math.round(v * f)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, Math.ceil(w * SS), Math.ceil(h * SS));
  const ctx = t.getContext();
  ctx.scale(SS, SS);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx, w, h);
  t.refresh();
}

function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

/** Lebar teks bila ditulis dengan jarak antarhuruf `gap`. */
function spacedWidth(ctx, text, gap) {
  return [...text].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + gap * (text.length - 1);
}

/**
 * Pasang font tebal `weight` sebesar mungkin (maksimal `size` px) sehingga teks berjarak
 * `gap` × ukuran font tetap muat dalam `maxW`. Mengembalikan jarak antarhuruf dalam px.
 */
function fitFont(ctx, text, weight, size, gap, maxW) {
  let px = size;
  for (;;) {
    ctx.font = `${weight} ${px}px ${FONT}`;
    if (px <= 6 || spacedWidth(ctx, text, gap * px) <= maxW) return gap * px;
    px -= 0.25;
  }
}

/** Teks dengan jarak antarhuruf, rata tengah di (cx, y). Mengembalikan lebarnya. */
function spaced(ctx, text, cx, y, gap) {
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, x, y);
    x += widths[i] + gap;
  });
  return total;
}

/**
 * Kuas isometrik untuk satu perabot. Koordinat lokal: x, y dalam ubin dari sudut belakang
 * tapak, z dalam px layar ke atas.
 */
function painter(ctx, ox, oy) {
  const pt = (x, y, z = 0) => [ox + (x - y) * HALF_W, oy + (x + y) * HALF_H - z];
  const poly = (pts, fill, stroke, lw = 1) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };
  const p = {
    pt,
    poly,
    /** Bidang datar (atas) pada ketinggian z. */
    top(x, y, z, w, d, fill, stroke) {
      poly([pt(x, y, z), pt(x + w, y, z), pt(x + w, y + d, z), pt(x, y + d, z)], fill, stroke);
    },
    /** Bidang tegak menghadap +y (kiri-depan) di y tetap. */
    faceY(x, y, z, w, h, fill, stroke) {
      poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y, z), pt(x, y, z)], fill, stroke);
    },
    /** Bidang tegak menghadap +x (kanan-depan) di x tetap. */
    faceX(x, y, z, d, h, fill, stroke) {
      poly([pt(x, y, z + h), pt(x, y + d, z + h), pt(x, y + d, z), pt(x, y, z)], fill, stroke);
    },
    /** Balok: sisi atas paling terang, kiri-depan sedang, kanan-depan paling gelap. */
    box(x, y, z, w, d, h, color, { top = 1.08, left = 0.8, right = 0.62 } = {}) {
      const edge = sh(color, 0.5);
      p.faceX(x + w, y, z, d, h, sh(color, right), edge);
      p.faceY(x, y + d, z, w, h, sh(color, left), edge);
      p.top(x, y, z + h, w, d, sh(color, top), edge);
    },
    /** Bayangan lembut di lantai. */
    shadow(x, y, w, d, a = 0.2, grow = 0.12) {
      p.top(x - grow, y - grow, 0, w + grow * 2, d + grow * 2, `rgba(20,14,8,${a})`);
    },
    /** Elips datar di ketinggian z (mis. cangkir, alas pot). */
    disc(x, y, z, r, fill, stroke) {
      const [cx, cy] = pt(x, y, z);
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r / 2, 0, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    },
    line(a, b, color, lw = 1.5) {
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.stroke();
    },
  };
  return p;
}

/** Buat tekstur perabot dan catat jangkarnya. */
function prop(scene, key, shape, draw) {
  const { w, d, top } = FOOTPRINT[shape];
  const width = (w + d) * HALF_W + M * 2;
  const height = (w + d) * HALF_H + top + M * 2;
  const ox = M + d * HALF_W;
  const oy = M + top;
  ANCHOR[key] = { ox, oy, w: width, h: height };
  tex(scene, key, width, height, (ctx) => draw(painter(ctx, ox, oy), ctx));
}

/* ------------------------------------------------------------------ meja agen */

const SCREEN = { x: 0.6, y: 0.3, z: DESK.h + 13, w: 0.8, h: 30 }; // bidang layar monitor (menghadap +y)

function screenFace(p, fill) {
  p.faceY(SCREEN.x, SCREEN.y, SCREEN.z, SCREEN.w, SCREEN.h, fill);
}

function drawDesk(p, ctx, on) {
  const { w, d, h } = DESK;
  const wood = '#8b5e3c';
  p.shadow(0, 0, w, d, 0.2, 0.16);
  p.box(0, 0, 0, w, d, h, wood);
  // garis tepi daun meja
  p.faceY(0, d, h - 5, w, 5, sh(wood, 0.92));
  p.faceX(w, 0, h - 5, d, 5, sh(wood, 0.72));
  p.top(0.06, 0.06, h, w - 0.12, d - 0.12, null, 'rgba(255,225,190,.16)');
  // kertas
  p.top(0.14, 0.3, h + 0.5, 0.34, 0.46, '#f4efe4', 'rgba(60,40,20,.25)');
  p.line(p.pt(0.2, 0.42, h + 0.5), p.pt(0.42, 0.42, h + 0.5), 'rgba(90,70,50,.45)', 1);
  p.line(p.pt(0.2, 0.54, h + 0.5), p.pt(0.42, 0.54, h + 0.5), 'rgba(90,70,50,.45)', 1);
  p.line(p.pt(0.2, 0.66, h + 0.5), p.pt(0.36, 0.66, h + 0.5), 'rgba(90,70,50,.45)', 1);
  // monitor: kaki, tiang, panel
  const dark = '#23232b';
  p.box(0.8, 0.16, h, 0.4, 0.2, 2, dark);
  p.box(0.94, 0.22, h + 2, 0.12, 0.08, 12, dark);
  p.box(SCREEN.x - 0.05, SCREEN.y - 0.08, SCREEN.z - 3, SCREEN.w + 0.1, 0.08, SCREEN.h + 6, dark, { top: 1.5, left: 1, right: 0.7 });
  if (on) {
    const [x0, y0] = p.pt(SCREEN.x, SCREEN.y, SCREEN.z + SCREEN.h);
    const [x1, y1] = p.pt(SCREEN.x + SCREEN.w, SCREEN.y, SCREEN.z);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#4a9bf0');
    g.addColorStop(1, '#2468c9');
    screenFace(p, g);
    const row = (u0, u1, v, color, lw) =>
      p.line(p.pt(SCREEN.x + SCREEN.w * u0, SCREEN.y, SCREEN.z + SCREEN.h * v), p.pt(SCREEN.x + SCREEN.w * u1, SCREEN.y, SCREEN.z + SCREEN.h * v), color, lw);
    row(0.12, 0.5, 0.8, '#e6f3ff', 2.6);
    row(0.12, 0.84, 0.6, '#a9d4ff', 2);
    row(0.12, 0.66, 0.42, '#a9d4ff', 2);
    row(0.12, 0.4, 0.24, '#a9d4ff', 2);
  } else {
    screenFace(p, '#3b3e4b');
  }
  // keyboard & mouse
  p.box(0.66, 0.58, h, 0.62, 0.22, 2, '#2c2c36', { top: 1.25 });
  p.disc(1.42, 0.7, h + 1, 3.6, '#ebebf0', 'rgba(0,0,0,.3)');
  // cangkir
  p.disc(1.72, 0.52, h + 1, 6.5, '#ffffff', 'rgba(0,0,0,.25)');
  p.disc(1.72, 0.52, h + 1.5, 4, '#6b3e26');
}

/* ------------------------------------------------------------------ karakter */

const CH = { w: 46, h: 80, cx: 23, feet: 73 };
export const CHAR_ORIGIN = { x: CH.cx / CH.w, y: CH.feet / CH.h };

/** Karakter: frame 0 diam, 1 & 2 langkah / mengetik. */
function character(scene, key, look, { headset = false } = {}) {
  const shirt = hex(look.shirt);
  const pants = hex(look.pants);
  const skin = hex(look.skin);
  const hair = hex(look.hair);
  for (let f = 0; f < 3; f++) {
    tex(scene, `${key}-${f}`, CH.w, CH.h, (ctx) => {
      const { cx, feet } = CH;
      const step = f === 1 ? -1 : f === 2 ? 1 : 0;
      const bob = f === 0 ? 0 : -1;
      // bayangan
      ctx.fillStyle = 'rgba(20,14,8,.26)';
      ctx.beginPath();
      ctx.ellipse(cx, feet, 14, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // kaki + sepatu
      const leg = (x, lift) => {
        ctx.fillStyle = pants;
        rr(ctx, x, feet - 20, 8, 18 - lift, 3);
        ctx.fill();
        ctx.fillStyle = '#1c1c22';
        rr(ctx, x - 1, feet - 5 - lift, 10, 5, 2.5);
        ctx.fill();
      };
      leg(cx - 9, step < 0 ? 3 : 0);
      leg(cx + 1, step > 0 ? 3 : 0);
      // lengan (di belakang badan)
      const arm = (x, dy) => {
        ctx.fillStyle = sh(shirt, 0.82);
        rr(ctx, x, 33 + bob + dy, 7, 17, 3.5);
        ctx.fill();
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(x + 3.5, 51 + bob + dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      };
      arm(cx - 16.5, step * 2);
      arm(cx + 9.5, -step * 2);
      // badan
      ctx.fillStyle = shirt;
      rr(ctx, cx - 12, 30 + bob, 24, 27, 7);
      ctx.fill();
      ctx.save();
      rr(ctx, cx - 12, 30 + bob, 24, 27, 7);
      ctx.clip();
      ctx.fillStyle = sh(shirt, 1.18);
      ctx.fillRect(cx - 12, 30 + bob, 24, 9);
      ctx.fillStyle = sh(shirt, 0.84);
      ctx.fillRect(cx - 12, 51 + bob, 24, 6);
      ctx.restore();
      // kepala
      const hy = 18 + bob;
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(cx, hy, 12.5, 0, Math.PI * 2);
      ctx.fill();
      // rambut / peci
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, hy, 12.5, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = hair;
      ctx.fillRect(cx - 13, hy - 13, 26, 8);
      if (look.cap != null) {
        ctx.fillStyle = hex(look.cap);
        ctx.fillRect(cx - 13, hy - 13, 26, 9.5);
        ctx.fillStyle = sh(hex(look.cap), 0.82);
        ctx.fillRect(cx - 13, hy - 4.5, 26, 1.5);
      }
      ctx.restore();
      // mata
      ctx.fillStyle = '#1d1d1d';
      ctx.beginPath();
      ctx.arc(cx - 4.4, hy + 2, 1.7, 0, Math.PI * 2);
      ctx.arc(cx + 4.4, hy + 2, 1.7, 0, Math.PI * 2);
      ctx.fill();
      if (headset) {
        ctx.strokeStyle = '#1c1c22';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, hy, 13.2, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
        ctx.fillStyle = '#1c1c22';
        rr(ctx, cx - 15.5, hy - 3, 5, 9, 2.2);
        ctx.fill();
        rr(ctx, cx + 10.5, hy - 3, 5, 9, 2.2);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - 13, hy + 5);
        ctx.quadraticCurveTo(cx - 11, hy + 10, cx - 5, hy + 9);
        ctx.stroke();
      }
    });
  }
}

/* ------------------------------------------------------------------ ikon agen */

const ICON = 44;

function iconBase(ctx, color) {
  ctx.fillStyle = 'rgba(19,17,26,.92)';
  ctx.beginPath();
  ctx.arc(ICON / 2, ICON / 2, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

const ICONS = {
  analis(ctx) {
    iconBase(ctx, '#34d399');
    const bar = (x, h, c) => {
      ctx.fillStyle = c;
      rr(ctx, x, 31 - h, 5.5, h, 2);
      ctx.fill();
    };
    bar(12.5, 9, '#7ee7c0');
    bar(19.5, 15, '#34d399');
    bar(26.5, 20, '#34d399');
  },
  sutradara(ctx) {
    iconBase(ctx, '#fbbf24');
    ctx.fillStyle = '#fbbf24';
    rr(ctx, 11.5, 20, 21, 12.5, 2.5);
    ctx.fill();
    ctx.save();
    ctx.translate(11.5, 19);
    ctx.rotate(-0.24);
    ctx.fillStyle = '#b77d14';
    rr(ctx, 0, -6, 21.5, 6, 1.5);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    for (const x of [3, 9.5, 16]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 3, -6);
      ctx.lineTo(x + 5.6, -6);
      ctx.lineTo(x + 2.6, 0);
      ctx.fill();
    }
    ctx.restore();
  },
  webdesigner(ctx) {
    iconBase(ctx, '#a78bfa');
    ctx.fillStyle = '#ede9fe';
    rr(ctx, 11, 13, 22, 17, 3);
    ctx.fill();
    ctx.fillStyle = '#a78bfa';
    rr(ctx, 11, 13, 22, 5, 3);
    ctx.fill();
    ctx.fillRect(11, 16, 22, 2);
    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(13.5, 20.5, 8, 7);
    ctx.fillRect(23.5, 20.5, 7, 2);
    ctx.fillRect(23.5, 24.5, 5, 2);
    // kursor
    ctx.fillStyle = '#13111a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(26, 24);
    ctx.lineTo(26, 35);
    ctx.lineTo(28.8, 32.4);
    ctx.lineTo(30.8, 36.4);
    ctx.lineTo(32.6, 35.5);
    ctx.lineTo(30.7, 31.6);
    ctx.lineTo(34.4, 31.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  umrah(ctx) {
    iconBase(ctx, '#e0b84a');
    ctx.fillStyle = '#1b1b1f';
    rr(ctx, 13, 13.5, 18, 18.5, 1.5);
    ctx.fill();
    ctx.fillStyle = '#e0b84a';
    ctx.fillRect(13, 18.5, 18, 3);
    rr(ctx, 23.5, 24.5, 4.5, 7.5, 1);
    ctx.fill();
  },
  closing(ctx) {
    iconBase(ctx, '#f472b6');
    ctx.fillStyle = '#f9a8d4';
    rr(ctx, 11, 13, 22, 15, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15, 27);
    ctx.lineTo(14, 33);
    ctx.lineTo(21, 27.5);
    ctx.fill();
    ctx.fillStyle = '#831843';
    for (const x of [16.5, 22, 27.5]) {
      ctx.beginPath();
      ctx.arc(x, 20.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

/* ------------------------------------------------------------------ ruangan */

function drawRoom(ctx) {
  const P = (x, y, z = 0) => {
    const s = toScreen(x, y, z);
    return [s.x, s.y];
  };
  const poly = (pts, fill, stroke, lw = 1) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };
  const W = WORLD_W;
  const H = WORLD_H;
  const T = 9; // tebal dinding (satuan logis)

  // bayangan ruangan di "meja" gelap
  const sg = ctx.createRadialGradient(ORIGIN.x + (COLS - ROWS) * HALF_W * 0.5, ORIGIN.y + (COLS + ROWS) * HALF_H * 0.62, 60, ORIGIN.x, ORIGIN.y + (COLS + ROWS) * HALF_H * 0.62, 640);
  sg.addColorStop(0, 'rgba(0,0,0,.42)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, ORIGIN.y, SCREEN_W, SCREEN_H - ORIGIN.y);

  // lantai (meluas ke bawah tebal dinding)
  poly([P(-T, -T), P(W, -T), P(W, H), P(-T, H)], '#e6d6b4');
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const x = tx * TILE;
      const y = ty * TILE;
      poly([P(x, y), P(x + TILE, y), P(x + TILE, y + TILE), P(x, y + TILE)], (tx + ty) % 2 ? '#e9dab9' : '#dfcca6', 'rgba(126,100,60,.2)', 0.8);
    }
  }
  // sisi tebal lantai
  poly([P(-T, H), P(W, H), P(W, H, -SLAB), P(-T, H, -SLAB)], '#b79c70');
  poly([P(W, -T), P(W, H), P(W, H, -SLAB), P(W, -T, -SLAB)], '#96805c');
  poly([P(-T, H), P(W, H), P(W, H, -3), P(-T, H, -3)], 'rgba(255,240,210,.22)');

  // dinding kiri (bidang x = 0) dan kanan (bidang y = 0)
  const lg = ctx.createLinearGradient(0, ORIGIN.y - WALL_H, 0, ORIGIN.y + ROWS * HALF_H);
  lg.addColorStop(0, '#2d2939');
  lg.addColorStop(1, '#25212f');
  poly([P(0, 0, WALL_H), P(0, H, WALL_H), P(0, H), P(0, 0)], lg);
  const rg = ctx.createLinearGradient(0, ORIGIN.y - WALL_H, 0, ORIGIN.y + COLS * HALF_H);
  rg.addColorStop(0, '#3b3649');
  rg.addColorStop(1, '#322d3f');
  poly([P(0, 0, WALL_H), P(W, 0, WALL_H), P(W, 0), P(0, 0)], rg);
  // ujung dinding yang terlihat
  poly([P(-T, H, WALL_H), P(0, H, WALL_H), P(0, H, -SLAB), P(-T, H, -SLAB)], '#3a3548');
  poly([P(W, -T, WALL_H), P(W, 0, WALL_H), P(W, 0, -SLAB), P(W, -T, -SLAB)], '#231f2c');
  // tutup atas dinding
  poly([P(-T, -T, WALL_H), P(W, -T, WALL_H), P(W, 0, WALL_H), P(0, 0, WALL_H), P(0, H, WALL_H), P(-T, H, WALL_H)], '#4a4459', 'rgba(255,255,255,.06)');
  // sudut & plin
  poly([P(0, 0, WALL_H), P(0, 0)], null, 'rgba(0,0,0,.28)', 1.5);
  poly([P(0, 0, 9), P(0, H, 9), P(0, H), P(0, 0)], '#1e1b27');
  poly([P(0, 0, 9), P(W, 0, 9), P(W, 0), P(0, 0)], '#282432');
  // bayangan dinding di lantai
  poly([P(0, 0), P(W, 0), P(W, 12), P(12, 12), P(12, H), P(0, H)], 'rgba(40,26,10,.14)');

  // ----- gambar di bidang lantai (koordinat logis)
  ctx.save();
  ctx.transform(HALF_W / TILE, HALF_H / TILE, -HALF_W / TILE, HALF_H / TILE, ORIGIN.x, ORIGIN.y);
  for (const z of ZONES) {
    const x = z.x * TILE;
    const y = z.y * TILE;
    const w = z.w * TILE;
    const d = z.d * TILE;
    rr(ctx, x, y, w, d, 7);
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = z.color;
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = sh(z.color, 0.52);
    ctx.font = `800 7.5px ${FONT}`;
    ctx.textBaseline = 'alphabetic';
    const tw = spacedWidth(ctx, z.label, 1.6);
    spaced(ctx, z.label, x + w - 8 - tw / 2, y + d - 6, 1.6); // rata kanan: tidak tertutup agen
    ctx.globalAlpha = 1;
  }
  // karpet tengah
  {
    const x = RUG.x * TILE;
    const y = RUG.y * TILE;
    const w = RUG.w * TILE;
    const d = RUG.d * TILE;
    ctx.fillStyle = 'rgba(30,20,10,.16)';
    rr(ctx, x + 2, y + 2, w, d, 5);
    ctx.fill();
    ctx.fillStyle = '#5f9c7c';
    rr(ctx, x, y, w, d, 5);
    ctx.fill();
    ctx.strokeStyle = '#3ddc97';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,247,238,.55)';
    ctx.lineWidth = 1;
    rr(ctx, x + 6, y + 6, w - 12, d - 12, 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,247,238,.3)';
    rr(ctx, x + 10, y + 10, w - 20, d - 20, 2);
    ctx.stroke();
    // motif belah ketupat di tengah
    const cx = x + w / 2;
    const cy = y + d / 2;
    ctx.fillStyle = 'rgba(232,247,238,.28)';
    for (const r of [15, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.6, cy);
      ctx.lineTo(cx, cy - r);
      ctx.lineTo(cx + r * 1.6, cy);
      ctx.lineTo(cx, cy + r);
      ctx.closePath();
      ctx.fill();
    }
  }
  // musholla: tiga sajadah menghadap dinding kiri
  {
    const x = MUSHOLLA.x * TILE;
    const y = MUSHOLLA.y * TILE;
    const w = MUSHOLLA.w * TILE;
    const d = MUSHOLLA.d * TILE;
    rr(ctx, x - 4, y - 15, w + 9, d + 20, 6);
    ctx.fillStyle = 'rgba(15,81,50,.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,81,50,.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const each = (d - 10) / 3;
    for (let i = 0; i < 3; i++) {
      const ry = y + i * (each + 5);
      ctx.fillStyle = '#1f6b4a';
      rr(ctx, x, ry, w, each, 2.5);
      ctx.fill();
      ctx.strokeStyle = '#e0b84a';
      ctx.lineWidth = 1;
      rr(ctx, x + 2.5, ry + 2.5, w - 5, each - 5, 1.5);
      ctx.stroke();
      // mihrab mengarah ke dinding (x kecil)
      ctx.fillStyle = '#2f8f66';
      ctx.beginPath();
      ctx.moveTo(x + w - 7, ry + 6);
      ctx.lineTo(x + 16, ry + 6);
      ctx.quadraticCurveTo(x + 5, ry + each / 2, x + 16, ry + each - 6);
      ctx.lineTo(x + w - 7, ry + each - 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#0f5132';
    ctx.font = `800 7.5px ${FONT}`;
    const label = 'MUSHOLLA';
    const tw = spacedWidth(ctx, label, 1.6);
    spaced(ctx, label, x + tw / 2, y - 5, 1.6);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // ----- hiasan dinding kanan (x lokal searah dinding, y lokal ke bawah)
  const onRight = (u, z, fn) => {
    const [x, y] = P(u * TILE, 0, z);
    ctx.save();
    ctx.transform(1, HALF_H / HALF_W, 0, 1, x, y);
    fn();
    ctx.restore();
  };
  // ----- hiasan dinding kiri: jangkar di ujung kiri (v besar), x lokal ke kanan = v mengecil
  const onLeft = (v, z, fn) => {
    const [x, y] = P(0, v * TILE, z);
    ctx.save();
    ctx.transform(1, -HALF_H / HALF_W, 0, 1, x, y);
    fn();
    ctx.restore();
  };

  // papan nama PUT OFFICE
  onRight(3.2, 146, () => {
    const w = 7.9 * HALF_W;
    const h = 92;
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    rr(ctx, 4, 6, w, h, 16);
    ctx.fill();
    ctx.fillStyle = '#1a1722';
    rr(ctx, 0, 0, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = '#d6b05c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214,176,92,.35)';
    ctx.lineWidth = 1;
    rr(ctx, 7, 7, w - 14, h - 14, 10);
    ctx.stroke();
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#e8c56a';
    spaced(ctx, SIGN_TITLE, w / 2, 52, fitFont(ctx, SIGN_TITLE, 800, 42, 0.16, w - 64));
    ctx.fillStyle = 'rgba(214,176,92,.6)';
    ctx.fillRect(w / 2 - 70, 61, 140, 1.4);
    ctx.fillStyle = '#f1e6c8';
    spaced(ctx, SIGN_TAGLINE, w / 2, 78, fitFont(ctx, SIGN_TAGLINE, 700, 10.6, 0.11, w - 40));
  });

  // jam dinding (jarumnya digambar hidup oleh scene)
  onRight(CLOCK.u, CLOCK.z, () => {
    ctx.fillStyle = '#16141c';
    ctx.beginPath();
    ctx.arc(0, 0, CLOCK.r + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    ctx.beginPath();
    ctx.arc(0, 0, CLOCK.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8c8798';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (CLOCK.r - 3.5), Math.sin(a) * (CLOCK.r - 3.5), i % 3 ? 0.8 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // jendela malam berbulan
  onLeft(5.6, 150, () => {
    const w = 3.5 * HALF_W;
    const h = 96;
    ctx.fillStyle = '#17141f';
    rr(ctx, -5, -5, w + 10, h + 10, 9);
    ctx.fill();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#16233f');
    g.addColorStop(1, '#27406b');
    ctx.fillStyle = g;
    rr(ctx, 0, 0, w, h, 5);
    ctx.fill();
    ctx.save();
    rr(ctx, 0, 0, w, h, 5);
    ctx.clip();
    ctx.fillStyle = 'rgba(244,232,190,.14)';
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ecc8';
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.34, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b2b4c';
    ctx.beginPath();
    ctx.arc(w * 0.68 + 6.5, h * 0.34 - 3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const [sx, sy, r] of [[18, 20, 1.1], [44, 58, 0.9], [70, 26, 0.8], [30, 78, 0.8], [140, 70, 1], [98, 82, 0.8], [152, 18, 0.9]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    ctx.beginPath();
    ctx.moveTo(10, h);
    ctx.lineTo(60, 0);
    ctx.lineTo(84, 0);
    ctx.lineTo(34, h);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#17141f';
    ctx.fillRect(w / 2 - 2, 0, 4, h);
    ctx.fillRect(0, h * 0.56, w, 3);
    ctx.fillStyle = '#3a3548';
    rr(ctx, -9, h + 4, w + 18, 6, 2);
    ctx.fill();
  });

  // papan tulis berisi grafik
  onLeft(10.6, 138, () => {
    const w = 3.3 * HALF_W;
    const h = 78;
    ctx.fillStyle = '#17141f';
    rr(ctx, -4, -4, w + 8, h + 8, 6);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    rr(ctx, 0, 0, w, h, 3);
    ctx.fill();
    ctx.strokeStyle = '#c9c4d4';
    ctx.lineWidth = 1;
    for (const y of [22, 40, 58]) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(w - 12, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#1f9d6b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    [[14, 60], [40, 50], [64, 54], [90, 34], [116, 38], [144, 16]].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.fillStyle = '#e0b84a';
    ctx.beginPath();
    ctx.arc(144, 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9534f';
    rr(ctx, 14, 8, 30, 5, 2);
    ctx.fill();
    ctx.fillStyle = '#8c8798';
    rr(ctx, w / 2 - 22, h + 4, 44, 4, 2);
    ctx.fill();
  });
}

/** Letak jam di dinding kanan: u dalam ubin, z dan r dalam px. */
export const CLOCK = { u: 12.55, z: 118, r: 17 };

/* ------------------------------------------------------------------ perabot lain */

function buildProps(scene) {
  prop(scene, 'desk', 'desk', (p, ctx) => drawDesk(p, ctx, true));
  prop(scene, 'desk-off', 'desk', (p, ctx) => drawDesk(p, ctx, false));
  prop(scene, 'desk-glow', 'desk', (p) => screenFace(p, '#d9f1ff'));

  prop(scene, 'plant', 'plant', (p, ctx) => {
    p.shadow(0.05, 0.05, 0.4, 0.4, 0.2, 0.1);
    p.box(0.12, 0.12, 0, 0.26, 0.26, 15, '#c0683f');
    p.box(0.09, 0.09, 15, 0.32, 0.32, 3, '#d27c50');
    const [cx, cy] = p.pt(0.25, 0.25, 18);
    const leaf = (dx, dy, r, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    leaf(-9, -10, 10, '#2a7f47');
    leaf(9, -11, 10, '#2a7f47');
    leaf(0, -20, 12, '#2f8f4e');
    leaf(-5, -24, 7, '#45b36b');
    leaf(7, -17, 6, '#45b36b');
    leaf(-10, -13, 5, '#3da35f');
    leaf(1, -30, 5, '#58c47d');
  });

  prop(scene, 'shelf', 'shelf', (p) => {
    const { w, d } = FOOTPRINT.shelf;
    const h = 92;
    const wood = '#6e4a32';
    p.shadow(0, 0, w, d, 0.2);
    p.box(0, 0, 0, w, d, h, wood);
    p.faceY(0.06, d, 5, w - 0.12, h - 10, '#3a2618');
    const colors = ['#d9534f', '#e0b84a', '#34d399', '#60a5fa', '#a78bfa', '#f4f1ea', '#f472b6', '#2f9e6e'];
    let k = 0;
    for (let row = 0; row < 3; row++) {
      const z0 = 7 + row * 29;
      let x = 0.1;
      while (x < w - 0.2) {
        const bw = 0.07 + ((k * 7) % 4) * 0.012;
        const bh = 17 + ((k * 5) % 4) * 2;
        p.faceY(x, d, z0, bw, bh, colors[(k * 3 + row) % colors.length], 'rgba(0,0,0,.28)');
        x += bw + 0.012;
        k++;
        if ((k + row) % 9 === 0) x += 0.1;
      }
      p.faceY(0.06, d, z0 - 3, w - 0.12, 3, sh(wood, 1.05));
    }
  });

  prop(scene, 'sofa', 'sofa', (p) => {
    const { d } = FOOTPRINT.sofa;
    const c = '#50539a';
    p.shadow(0, 0, 0.95, d, 0.2);
    p.box(0, 0, 0, 0.28, d, 42, c);
    p.box(0.28, 0, 0, 0.67, 0.2, 28, c);
    p.box(0.28, 0.2, 0, 0.67, d - 0.4, 17, '#6165b3');
    p.line(p.pt(0.28, d / 2, 17), p.pt(0.95, d / 2, 17), 'rgba(20,20,60,.45)', 1.2);
    p.line(p.pt(0.95, d / 2, 17), p.pt(0.95, d / 2, 1), 'rgba(20,20,60,.4)', 1.2);
    p.box(0.28, d - 0.2, 0, 0.67, 0.2, 28, c);
    // bantal
    p.box(0.3, 0.32, 17, 0.14, 0.5, 16, '#e0b84a');
  });

  prop(scene, 'coffee', 'coffee', (p) => {
    const { w, d } = FOOTPRINT.coffee;
    p.shadow(0, 0, w, d, 0.18);
    p.box(0.05, 0.05, 0, w - 0.1, d - 0.1, 9, '#4a3020');
    p.box(0, 0, 9, w, d, 5, '#7a5136');
    p.disc(0.35, 0.32, 15, 6, '#ffffff', 'rgba(0,0,0,.25)');
    p.disc(0.35, 0.32, 15.5, 3.6, '#6b3e26');
    p.top(0.2, 0.55, 14.5, 0.32, 0.3, '#e9e3d5', 'rgba(0,0,0,.2)');
  });

  prop(scene, 'dispenser', 'dispenser', (p, ctx) => {
    p.shadow(0, 0, 0.45, 0.45, 0.2);
    p.box(0.04, 0.04, 0, 0.37, 0.37, 44, '#e8e6ee');
    p.faceY(0.1, 0.41, 24, 0.25, 12, '#c9c6d4');
    p.faceY(0.14, 0.41, 27, 0.06, 5, '#d9534f');
    p.faceY(0.25, 0.41, 27, 0.06, 5, '#4a9bf0');
    ctx.globalAlpha = 0.88;
    p.box(0.1, 0.1, 44, 0.25, 0.25, 22, '#8ecbff', { top: 1.15, left: 0.92, right: 0.76 });
    ctx.globalAlpha = 1;
    p.box(0.15, 0.15, 66, 0.15, 0.15, 4, '#6ab0ec');
  });

  prop(scene, 'printer', 'printer', (p) => {
    const { w, d } = FOOTPRINT.printer;
    p.shadow(0, 0, w, d, 0.2);
    p.box(0.04, 0.04, 0, w - 0.08, d - 0.08, 22, '#55515f');
    p.box(0.1, 0.08, 22, w - 0.2, d - 0.16, 13, '#e3e1e8');
    p.top(0.24, 0.14, 35.5, w - 0.48, d - 0.36, '#ffffff', 'rgba(0,0,0,.25)');
    p.faceY(0.18, d - 0.08, 26, w - 0.36, 3, '#2c2c36');
    p.faceY(w - 0.3, d - 0.08, 30, 0.08, 3, '#3ddc97');
  });

  prop(scene, 'tripod', 'tripod', (p, ctx) => {
    p.shadow(0.05, 0.05, 0.4, 0.4, 0.16, 0.06);
    const head = p.pt(0.25, 0.25, 44);
    for (const [x, y] of [[0.04, 0.3], [0.46, 0.12], [0.36, 0.46]]) p.line(head, p.pt(x, y, 0), '#2a2a32', 2.6);
    p.box(0.12, 0.17, 44, 0.26, 0.16, 15, '#2f3038', { top: 1.4, left: 1, right: 0.7 });
    const [lx, ly] = p.pt(0.25, 0.33, 51.5);
    ctx.fillStyle = '#16161b';
    ctx.beginPath();
    ctx.ellipse(lx - 5, ly + 2.5, 5.5, 6.5, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5aa9f7';
    ctx.beginPath();
    ctx.ellipse(lx - 6, ly + 3, 3, 3.8, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9534f';
    ctx.beginPath();
    ctx.arc(...p.pt(0.36, 0.33, 55), 1.6, 0, Math.PI * 2);
    ctx.fill();
  });

  prop(scene, 'ringlight', 'ringlight', (p, ctx) => {
    p.shadow(0.08, 0.08, 0.34, 0.34, 0.16, 0.06);
    p.box(0.14, 0.14, 0, 0.22, 0.22, 3, '#2a2a32');
    p.line(p.pt(0.25, 0.25, 3), p.pt(0.25, 0.25, 66), '#2a2a32', 2.6);
    const [cx, cy] = p.pt(0.25, 0.25, 82);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.transform(1, -0.26, 0, 1, 0, 0);
    ctx.shadowColor = 'rgba(255,240,200,.75)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#fff6dc';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 16.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#2a2a32';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 19.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Papan rancangan web untuk meja Web Designer
  prop(scene, 'board', 'board', (p) => {
    const { w, d } = FOOTPRINT.board;
    const y = d - 0.1;
    p.shadow(0, 0.1, w, d - 0.1, 0.16, 0.06);
    p.line(p.pt(0.12, d, 0), p.pt(0.12, y, 20), '#2a2a32', 2.6);
    p.line(p.pt(w - 0.12, d, 0), p.pt(w - 0.12, y, 20), '#2a2a32', 2.6);
    p.box(0, y - 0.07, 16, w, 0.07, 74, '#2a2734', { top: 1.5, left: 1, right: 0.7 });
    const f = (u0, v0, u1, v1, c) => p.faceY(0.05 + (w - 0.1) * u0, y, 19 + 68 * (1 - v1), (w - 0.1) * (u1 - u0), 68 * (v1 - v0), c);
    f(0, 0, 1, 1, '#f6f3fb');
    f(0, 0, 1, 0.13, '#8b5cf6');
    f(0.04, 0.04, 0.2, 0.09, '#ede9fe');
    f(0.72, 0.04, 0.8, 0.09, '#c4b5fd');
    f(0.84, 0.04, 0.96, 0.09, '#ffffff');
    f(0.06, 0.2, 0.52, 0.27, '#2a2734');
    f(0.06, 0.31, 0.44, 0.35, '#b7b1c6');
    f(0.06, 0.39, 0.36, 0.43, '#b7b1c6');
    f(0.06, 0.5, 0.26, 0.6, '#8b5cf6');
    f(0.58, 0.2, 0.94, 0.6, '#ddd6fe');
    f(0.64, 0.42, 0.78, 0.6, '#a78bfa');
    f(0.76, 0.32, 0.94, 0.6, '#8b5cf6');
    f(0.06, 0.68, 0.33, 0.93, '#ece8f5');
    f(0.365, 0.68, 0.635, 0.93, '#ece8f5');
    f(0.67, 0.68, 0.94, 0.93, '#ece8f5');
    f(0.09, 0.71, 0.3, 0.8, '#34d399');
    f(0.395, 0.71, 0.605, 0.8, '#e0b84a');
    f(0.7, 0.71, 0.91, 0.8, '#f472b6');
  });
}

export function buildTextures(scene, agents) {
  tex(scene, 'room', SCREEN_W, SCREEN_H, drawRoom);
  buildProps(scene);

  tex(scene, 'spark', 8, 8, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  for (const a of agents) {
    character(scene, `agent-${a.id}`, a.look);
    tex(scene, `icon-${a.id}`, ICON, ICON, ICONS[a.id] ?? ((ctx) => iconBase(ctx, '#8c8798')));
  }
  // Pemain: kemeja putih dan headset.
  character(scene, 'player', { shirt: 0xf4f1ea, pants: 0x1f2a44, hair: 0x1b1b1b, skin: 0xe8b98a, cap: null }, { headset: true });
}
