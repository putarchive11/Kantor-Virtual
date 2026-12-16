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
  assert.ok(!/fetch\(|XMLHttpRequest/.test(html), 'halaman ini tidak boleh memanggil jaringan');
});

test('halaman Noah Tower memuat lima agen berjas dan tujuh peran', () => {
  for (const id of ['analis', 'sutradara', 'web', 'umrah', 'closing', 'meta', 'direktur']) {
    assert.ok(html.includes(`"${id}"`), `peran ${id} tidak ada`);
  }
});

test('ruang kerja agen tetap ada di /kantor/ dan tautan saling terhubung', () => {
  const kantor = readFileSync(new URL('../kantor/index.html', import.meta.url), 'utf8');
  assert.ok(kantor.includes('id="game"') && kantor.includes('/src/main.js'), 'aplikasi lama hilang');
  assert.ok(kantor.includes('href="/"'), 'tidak ada tautan kembali ke Noah Tower');
  assert.ok(html.includes('href="/kantor/"'), 'Noah Tower tidak menaut ke ruang kerja agen');
  assert.ok(html.includes('href="/bg.jpg"'), 'latar harus dipanggil dari /bg.jpg');
});
