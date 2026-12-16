import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/menara/index.html', import.meta.url), 'utf8');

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
