// Denah kantor dalam satuan ubin (x → kanan-bawah layar, y → kiri-bawah layar).
// Meja agen diambil dari src/agents.js (field `desk`); file ini memuat sisanya.

import { TILE, WORLD_W, WORLD_H } from './iso.js';

export const DESK = { w: 2, d: 1, h: 30 }; // tapak meja (ubin) dan tingginya (px layar)

/** Titik awal pemain: di tengah karpet. */
export const SPAWN = { x: 7.2, y: 5.9 };

/** Karpet tengah. */
export const RUG = { x: 5.3, y: 4.7, w: 3.9, d: 2.5 };

/** Tiga sajadah di sisi dinding kiri. */
export const MUSHOLLA = { x: 0.35, y: 4.95, w: 1.5, d: 3.05 };

/** Area berwarna di lantai. `agent` = id agen pemilik area. */
export const ZONES = [
  { agent: 'analis', label: 'MARKETPLACE', color: '#34d399', x: 1.0, y: 1.55, w: 3.5, d: 2.75 },
  { agent: 'sutradara', label: 'STUDIO VIDEO', color: '#60a5fa', x: 5.0, y: 1.55, w: 3.5, d: 2.75 },
  { agent: 'webdesigner', label: 'WEB DESIGN', color: '#a78bfa', x: 9.2, y: 1.55, w: 3.5, d: 2.75 },
  { agent: 'umrah', label: 'KONTEN UMRAH', color: '#e0b84a', x: 2.45, y: 7.55, w: 3.5, d: 2.75 },
  { agent: 'closing', label: 'CLOSING CHAT', color: '#f472b6', x: 8.45, y: 7.55, w: 3.5, d: 2.75 },
];

/**
 * Perabot. `at` = sudut belakang tapak (ubin). `solid` = [dx, dy, w, d] penghalang
 * relatif terhadap `at` (ubin); bila tidak diisi, benda bisa dilewati.
 */
export const PROPS = [
  { key: 'shelf', at: [0.35, 0.12], solid: [0, 0, 1.6, 0.5] },
  { key: 'plant', at: [2.15, 0.25], solid: [0, 0, 0.5, 0.5] },
  { key: 'ringlight', at: [4.95, 0.95], solid: [0, 0, 0.5, 0.5] },
  { key: 'tripod', at: [5.1, 3.5], solid: [0, 0, 0.5, 0.5] },
  { key: 'board', at: [12.2, 0.3], solid: [0, 0, 1.3, 0.35] },
  { key: 'dispenser', at: [13.3, 4.4], solid: [0, 0, 0.45, 0.45] },
  { key: 'plant', at: [13.25, 6.6], solid: [0, 0, 0.5, 0.5] },
  { key: 'printer', at: [12.7, 10.2], solid: [0, 0, 0.9, 0.7] },
  { key: 'plant', at: [13.25, 11.25], solid: [0, 0, 0.5, 0.5] },
  { key: 'sofa', at: [0.2, 8.5], solid: [0, 0, 0.95, 2.2] },
  { key: 'coffee', at: [1.55, 9.1], solid: [0, 0, 0.7, 1.0] },
  { key: 'plant', at: [0.3, 11.2], solid: [0, 0, 0.5, 0.5] },
  { key: 'plant', at: [6.9, 11.25], solid: [0, 0, 0.5, 0.5] },
];

/** Tapak tiap perabot (ubin) — dipakai untuk ukuran tekstur dan urutan gambar. */
export const FOOTPRINT = {
  desk: { w: DESK.w, d: DESK.d, top: 80 },
  shelf: { w: 1.6, d: 0.5, top: 100 },
  plant: { w: 0.5, d: 0.5, top: 60 },
  tripod: { w: 0.5, d: 0.5, top: 70 },
  ringlight: { w: 0.5, d: 0.5, top: 104 },
  board: { w: 1.3, d: 0.35, top: 96 },
  dispenser: { w: 0.45, d: 0.45, top: 76 },
  printer: { w: 0.9, d: 0.7, top: 46 },
  sofa: { w: 0.95, d: 2.2, top: 48 },
  coffee: { w: 0.7, d: 1.0, top: 26 },
};

/**
 * Titik-titik penting satu meja agen, dalam satuan logis:
 * `desk` = tapak meja, `npc` = tempat agen berdiri (ujung kiri meja),
 * `front` = tempat pemain berdiri saat memberi tugas (depan meja, agak ke kanan
 * supaya monitor tidak tertutup), `center` = tengah meja.
 */
export function agentSpots(agent) {
  const { x, y } = agent.desk;
  return {
    desk: { x: x * TILE, y: y * TILE, w: DESK.w * TILE, h: DESK.d * TILE },
    npc: { x: (x - 0.7) * TILE, y: (y + 0.5) * TILE },
    front: { x: (x + DESK.w * 0.78) * TILE, y: (y + DESK.d) * TILE + 22 },
    center: { x: (x + DESK.w / 2) * TILE, y: (y + DESK.d / 2) * TILE },
  };
}

/** Semua persegi penghalang (satuan logis): dinding, tepi lantai, perabot, meja, dan agen. */
export function buildBlocks(agents) {
  const blocks = [
    { x: 0, y: 0, w: WORLD_W, h: 5 }, // dinding kanan-belakang
    { x: 0, y: 0, w: 5, h: WORLD_H }, // dinding kiri-belakang
    { x: 0, y: WORLD_H - 3, w: WORLD_W, h: 3 }, // tepi lantai depan
    { x: WORLD_W - 3, y: 0, w: 3, h: WORLD_H },
  ];
  for (const { at: [tx, ty], solid } of PROPS) {
    if (solid) blocks.push({ x: (tx + solid[0]) * TILE, y: (ty + solid[1]) * TILE, w: solid[2] * TILE, h: solid[3] * TILE });
  }
  for (const a of agents) {
    const s = agentSpots(a);
    blocks.push(s.desk, { x: s.npc.x - 7, y: s.npc.y - 7, w: 14, h: 14 });
  }
  return blocks;
}

export const NAV_CELL = 8; // ukuran sel navigasi (satuan logis)
export const NAV_PAD = 6; // jarak aman pemain dari perabot
