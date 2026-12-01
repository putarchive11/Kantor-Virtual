import './style.css';
import Phaser from 'phaser';
import { OfficeScene } from './game/OfficeScene.js';
import { initUI } from './ui.js';
import { on } from './store.js';

async function boot() {
  // Tunggu font supaya label di kanvas tidak memakai font cadangan (maks 1,5 detik).
  // Papan nama dan label digambar di kanvas, jadi tiap ketebalan huruf dimuat dulu.
  const faces = ['700 12px', '800 12px'].map((f) => document.fonts?.load(`${f} "Plus Jakarta Sans"`));
  await Promise.race([Promise.all([document.fonts?.ready, ...faces]).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);

  // Kanvas dirender pada kerapatan piksel layar (maks 2×) supaya gambar vektor tetap tajam di HP.
  const host = document.getElementById('game');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = () => ({ w: Math.max(1, Math.round(host.clientWidth * dpr)), h: Math.max(1, Math.round(host.clientHeight * dpr)) });
  const first = size();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    antialias: true,
    backgroundColor: '#13111a',
    // Ukuran kanvas diatur sendiri (lihat ResizeObserver di bawah); kamera yang mengatur zoom.
    scale: { mode: Phaser.Scale.NONE, width: first.w, height: first.h, zoom: 1 / dpr },
    input: { keyboard: { capture: [] } },
    scene: [OfficeScene],
    callbacks: { preBoot: (g) => g.registry.set('dpr', dpr) },
  });

  // Panel membuka/menutup atau layar diputar mengubah area game → sesuaikan ukuran kanvas.
  new ResizeObserver(() => {
    const s = size();
    game.scale.resize(s.w, s.h);
  }).observe(host);

  on('scene-ready', () => {
    initUI();
    const l = document.getElementById('loading');
    l.classList.add('gone');
    setTimeout(() => l.remove(), 500);
  });

  // Untuk pengujian otomatis.
  window.__putOffice = game;
}

boot();
