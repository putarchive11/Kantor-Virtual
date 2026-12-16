import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('halaman Noah Tower memuat nama dan seluruh ruangan', () => {
  assert.ok(html.includes('NOAH TOWER'));
  for (const r of ['RUANG DIREKTUR', 'MUSALA', 'RUANG META ADS', 'RUANG KREATIF', 'RUANG PENJUALAN', 'RUANG ANALISIS', 'DAPUR &amp; PANTRY', 'RUANG RAPAT', 'LOUNGE &amp; RUANG TAMU']) {
    assert.ok(html.includes(r), `ruangan ${r} tidak ada`);
  }
});

test('halaman Noah Tower tidak memuat rahasia atau jalur lokal', () => {
  assert.ok(!/sk-ant|AIza|api[_-]?key\s*[:=]/i.test(html), 'ada pola kunci API');
  assert.ok(!html.includes('file://'), 'ada jalur file lokal');
  assert.ok(!/fetch\(|XMLHttpRequest/.test(html), 'skrip menara tidak boleh memanggil jaringan; panggilan API hanya lewat src/api.js');
});

test('halaman Noah Tower memuat lima agen berjas dan tujuh peran', () => {
  for (const id of ['analis', 'sutradara', 'web', 'umrah', 'closing', 'meta', 'direktur']) {
    assert.ok(html.includes(`"${id}"`), `peran ${id} tidak ada`);
  }
});

test('panel tugas agen menyatu di halaman utama, tanpa /kantor/ dan tanpa Phaser', () => {
  for (const id of ['panel', 'composer', 'input', 'send', 'hud-cost', 'gate', 'toast', 'roster']) {
    assert.ok(html.includes(`id="${id}"`), `elemen #${id} tidak ada`);
  }
  assert.ok(html.includes('/src/tower-main.js'), 'modul penghubung tidak dimuat');
  assert.ok(!html.includes('/kantor/') && !html.includes('id="game"></div>'), 'sisa halaman /kantor/');
  assert.ok(html.includes('href="/bg.jpg"'), 'latar harus dipanggil dari /bg.jpg');
  assert.ok(html.includes('tower:agent') && html.includes('window.__tower'), 'klik agen dan status kerja belum tersambung');
});
