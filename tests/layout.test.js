import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGENTS } from '../src/agents.js';
import { NavGrid } from '../src/game/path.js';
import { TILE, COLS, ROWS, WORLD_W, WORLD_H } from '../src/game/iso.js';
import { DESK, SPAWN, PROPS, FOOTPRINT, ZONES, NAV_CELL, NAV_PAD, agentSpots, buildBlocks } from '../src/game/layout.js';

const nav = new NavGrid(WORLD_W, WORLD_H, NAV_CELL, buildBlocks(AGENTS), NAV_PAD);
const free = (p) => nav.isFree(...nav.toCell(p.x, p.y));
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('setiap agen punya meja di dalam ruangan dan area lantai sendiri', () => {
  for (const a of AGENTS) {
    assert.ok(a.desk, `${a.id} belum punya posisi meja`);
    assert.ok(a.desk.x >= 1 && a.desk.x + DESK.w <= COLS, `${a.id}: meja keluar ruangan (x)`);
    assert.ok(a.desk.y >= 1 && a.desk.y + DESK.d <= ROWS - 1, `${a.id}: meja keluar ruangan (y)`);
    assert.ok(ZONES.some((z) => z.agent === a.id), `${a.id} belum punya area lantai`);
  }
});

test('meja Web Designer sudah disiapkan', () => {
  const web = AGENTS.find((a) => a.id === 'webdesigner');
  assert.ok(web, 'agen webdesigner tidak ada');
  assert.equal(web.name, 'Web Designer');
});

test('titik awal pemain bebas dari perabot', () => {
  assert.ok(free({ x: SPAWN.x * TILE, y: SPAWN.y * TILE }));
});

test('pemain bisa berjalan dari titik awal ke depan setiap meja', () => {
  for (const a of AGENTS) {
    const { front } = agentSpots(a);
    assert.ok(free(front), `${a.id}: titik depan meja terhalang`);
    const path = nav.find(SPAWN.x * TILE, SPAWN.y * TILE, front.x, front.y);
    assert.ok(path && path.length, `${a.id}: tidak ada jalur`);
    const end = path.at(-1);
    assert.ok(Math.hypot(end.x - front.x, end.y - front.y) <= NAV_CELL, `${a.id}: jalur berhenti jauh dari meja`);
  }
});

test('meja dan perabot tidak saling tumpang-tindih', () => {
  const rects = [];
  for (const a of AGENTS) {
    const s = agentSpots(a);
    rects.push({ name: `meja ${a.id}`, ...s.desk }, { name: `agen ${a.id}`, x: s.npc.x - 7, y: s.npc.y - 7, w: 14, h: 14 });
  }
  PROPS.forEach(({ key, at: [x, y] }, i) => {
    const f = FOOTPRINT[key];
    assert.ok(f, `perabot ${key} tidak punya tapak`);
    assert.ok(x >= 0 && y >= 0 && x + f.w <= COLS && y + f.d <= ROWS, `${key} #${i} keluar ruangan`);
    rects.push({ name: `${key} #${i}`, x: x * TILE, y: y * TILE, w: f.w * TILE, h: f.d * TILE });
  });
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      assert.ok(!overlap(rects[i], rects[j]), `${rects[i].name} menimpa ${rects[j].name}`);
    }
  }
});
