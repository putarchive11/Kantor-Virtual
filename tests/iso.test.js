import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toScreen, toWorld, screenDirToWorld, depthOf, ORIGIN, TILE, HALF_W, HALF_H, COLS, ROWS, SCREEN_W, SCREEN_H, PAD, WALL_H } from '../src/game/iso.js';

const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('sudut belakang ruangan jatuh di titik asal layar', () => {
  assert.deepEqual(toScreen(0, 0), { x: ORIGIN.x, y: ORIGIN.y });
});

test('satu ubin searah x bergeser kanan-bawah, searah y kiri-bawah', () => {
  const o = toScreen(0, 0);
  const x = toScreen(TILE, 0);
  const y = toScreen(0, TILE);
  assert.equal(x.x - o.x, HALF_W);
  assert.equal(x.y - o.y, HALF_H);
  assert.equal(y.x - o.x, -HALF_W);
  assert.equal(y.y - o.y, HALF_H);
});

test('tinggi z hanya menaikkan titik di layar', () => {
  const a = toScreen(100, 60);
  const b = toScreen(100, 60, 30);
  assert.equal(b.x, a.x);
  assert.equal(a.y - b.y, 30);
});

test('toWorld adalah kebalikan toScreen', () => {
  for (const [x, y] of [[0, 0], [37, 211], [448, 384], [123.5, 7.25]]) {
    const s = toScreen(x, y);
    const w = toWorld(s.x, s.y);
    assert.ok(near(w.x, x) && near(w.y, y), `(${x},${y}) → (${w.x},${w.y})`);
  }
});

test('seluruh lantai dan dinding muat di dalam kanvas ruangan', () => {
  const pts = [toScreen(0, 0, WALL_H), toScreen(COLS * TILE, 0), toScreen(0, ROWS * TILE), toScreen(COLS * TILE, ROWS * TILE)];
  for (const p of pts) {
    assert.ok(p.x >= PAD - 1e-9 && p.x <= SCREEN_W - PAD + 1e-9, `x=${p.x}`);
    assert.ok(p.y >= PAD - 1e-9 && p.y <= SCREEN_H - PAD + 1e-9, `y=${p.y}`);
  }
});

test('tombol arah mengikuti arah di layar', () => {
  const step = (vx, vy) => {
    const d = screenDirToWorld(vx, vy);
    const a = toScreen(100, 100);
    const b = toScreen(100 + d.x, 100 + d.y);
    return { dx: b.x - a.x, dy: b.y - a.y, len: Math.hypot(d.x, d.y) };
  };
  const right = step(1, 0);
  assert.ok(right.dx > 0 && near(right.dy, 0) && near(right.len, 1));
  const up = step(0, -1);
  assert.ok(up.dy < 0 && near(up.dx, 0) && near(up.len, 1));
  assert.deepEqual(screenDirToWorld(0, 0), { x: 0, y: 0 });
});

test('benda yang lebih dekat ke penonton punya kedalaman lebih besar', () => {
  assert.ok(depthOf(200, 200) > depthOf(100, 250));
  assert.ok(depthOf(10, 300) > depthOf(10, 100));
});
