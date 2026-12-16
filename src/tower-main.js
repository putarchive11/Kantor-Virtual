// Halaman utama: Noah Tower (SVG di index.html) + panel tugas agen (src/ui.js).
// Klik agen di menara -> membuka obrolan agen itu; status kerja agen tampil di menara.
import './style.css';
import { on, emit } from './store.js';
import { agentById } from './agents.js';
import { initUI, toast } from './ui.js';

// id agen di menara -> id agen di src/agents.js
const TO_APP = { web: 'webdesigner' };
const TO_TOWER = { webdesigner: 'web' };
const NAMA = { meta: 'Agen Meta Ads', direktur: 'Direktur' };

function openFromTower(towerId) {
  const id = TO_APP[towerId] ?? towerId;
  if (agentById(id)) {
    emit('open-agent', id);
  } else {
    toast(`${NAMA[towerId] ?? 'Agen ini'} masih rencana. Belum ada tugas yang bisa diberikan.`);
  }
}

window.addEventListener('tower:agent', (e) => openFromTower(e.detail));
// Tombol daftar agen di bilah atas ikut membuka panel (tanpa berjalan seperti kantor lama).
on('go-to-agent', (id) => emit('open-agent', id));
on('agent-status', ({ id, status }) => window.__tower?.setStatus(TO_TOWER[id] ?? id, status));

initUI();
setTimeout(() => document.getElementById('hint')?.classList.add('fade'), 9000);
