# 🏢 Noah Tower (Put Office)

**AI Agent for Running Online Store & Web Designer**

Noah Tower adalah kantor lima lantai tempat **agen AI bekerja**. Buka alamat utama, **klik agen** di menara, lalu beri tugas lewat panel samping. Jawaban agen mengalir langsung di panel. Saat agen mengerjakan tugas, ia kembali ke mejanya dan bubble-nya berbunyi *sedang mengerjakan*; setelah selesai muncul *Tugas selesai*.

| Agen | Status | Keahlian |
|---|---|---|
| 📊 **Analis Marketplace** | aktif | Analisis file export Seller Centre (Excel/CSV): funnel, optimasi toko, promo, ROAS impas, GMV Max, CPAS |
| 🎬 **Sutradara Video Ads** | aktif | Kartu Kesiapan → angle → brief 4 pilar → script berwarna + 5 hook → shot list → evaluasi iklan (kerangka Video Ads 101, dengan rambu syariat) |
| 🎨 **Web Designer** | aktif | Rencana desain + kode HTML utuh untuk landing page dan halaman produk (cepat, mobile-first, tanpa klaim karangan) |
| 🕋 **Kreator Konten Umrah** | aktif | Caption, script reels, dan copy iklan Kunci Umroh Mandiri dengan dalil bersumber dan rambu syariat |
| 💬 **CS Closing Chat** | aktif | Balasan siap kirim per bubble, bedah chat gagal closing, follow up (kerangka Teknik Closing & Sales Mastery) |
| 📈 **Meta Ads** | aktif | Menganalisa data iklan Meta yang ditempel/diunggah, menandai iklan 🟢🟡🔴 dan memberi tindakan (belum terhubung ke akun Meta) |
| 🧭 **Direktur** | aktif | Prioritas, pembagian tugas ke agen lain, ringkasan, bantu keputusan |

## Cara kerja

```
Browser (Noah Tower)──POST /api/agent──▶  Fungsi serverless Vercel  ──▶  Gemini API (gratis)
  menara, panel,       agentId + pesan       memilih system prompt,        atau Claude API (berbayar)
  baca Excel/CSV       + kode akses          menyimpan API key
```

Isi **minimal satu** key AI. Pilihan model di panel otomatis mengikuti key yang diisi:

| Pilihan | Butuh | Biaya |
|---|---|---|
| Gratis · Gemini Flash / Flash-Lite | `GEMINI_API_KEY` | gratis dalam kuota harian AI Studio |
| Hemat · Claude Haiku 5.5 | `ANTHROPIC_API_KEY` | ±$0,004 per tugas sedang |
| Mantap · Claude Sonnet 5.5 | `ANTHROPIC_API_KEY` | ±$0,07 per tugas sedang |

> Catatan tier gratis Gemini: data yang dikirim dapat dipakai Google untuk meningkatkan produknya. Untuk data penjualan yang rahasia, pertimbangkan Claude atau Gemini berbayar.
> Nama model Gemini bisa diganti tanpa ubah kode lewat env `GEMINI_MODEL` / `GEMINI_MODEL_LITE` (boleh beberapa, dipisah koma); bila model tidak ada atau kuotanya habis, model cadangan dicoba otomatis.

- **API key hanya ada di server** (env Vercel). Kode di browser tidak pernah melihatnya.
- **Kode akses** (`OFFICE_PASSCODE`) mencegah orang lain yang tahu URL-nya menghabiskan saldo API Anda.
- Browser hanya boleh memilih agen yang terdaftar. System prompt ada di `api/_prompts.js`, jadi endpoint ini tidak bisa dipakai sebagai chatbot bebas.
- **File Excel/CSV dibaca di browser.** Yang dikirim ke agen hanya teks ringkas: ringkasan numerik yang dihitung dari semua baris, ditambah maksimal 300 baris tabel.
- **Biaya per tugas** dihitung dari jumlah token sebenarnya dan dijumlahkan per hari dan per bulan di kiri atas. Batas harian bawaannya $0,50 dan bisa diubah dengan mengklik kotak biaya.

## Deploy gratis ke Vercel (±10 menit)

1. Buat API key:
   - **Gratis:** di **aistudio.google.com → Get API key → Create API key**.
   - **Claude (opsional):** di **console.anthropic.com → Settings → API Keys**, isi saldo kecil, dan pasang *spend limit* di Settings → Limits.
2. Masuk ke **vercel.com** dengan akun GitHub → **Add New… → Project** → pilih repo `Kantor-Virtual` → **Import**. Framework terdeteksi otomatis sebagai Vite.
3. Sebelum klik **Deploy**, buka **Environment Variables** dan isi:
   - `GEMINI_API_KEY` dan/atau `ANTHROPIC_API_KEY` = API key dari langkah 1
   - `OFFICE_PASSCODE` = kode akses pilihan Anda (minimal 8 karakter, jangan dipakai di tempat lain)
4. Klik **Deploy**. Buka URL `*.vercel.app` yang diberikan, klik salah satu agen di menara, lalu masukkan kode akses saat diminta.

> GitHub Pages **tidak bisa** dipakai karena tidak menjalankan fungsi `/api/agent`. Gunakan Vercel.

## Jalankan di komputer sendiri

```bash
npm install
cp .env.example .env.local    # isi ANTHROPIC_API_KEY & OFFICE_PASSCODE,
                              # atau MOCK_API=1 untuk uji tanpa biaya
npm run dev                   # buka http://localhost:5173
npm test                      # uji unit
```

## Satu halaman: Noah Tower

Semuanya ada di alamat utama (`/`). Tidak ada lagi `/kantor/`; alamat lama (`/kantor`, `/menara`) dialihkan ke `/`.

- `index.html`: penampang menara (SVG di atas latar `public/bg.jpg`), agen berjas yang berjalan, naik lift, rapat, jam kopi, dan jeda salat, ditambah HUD biaya, daftar agen, panel tugas, dan kode akses.
- `src/tower-main.js`: menghubungkan klik agen di menara ke panel (`src/ui.js`), dan status kerja agen ke gerak agen di menara.
- Ketujuh agen aktif dan membuka panel tugas. **Meta Ads** menganalisa data iklan yang ditempel atau diunggah; ia belum terhubung ke akun Meta dan tidak bisa menghentikan iklan sendiri. **Direktur** menyusun prioritas dan membagi tugas ke agen lain, tanpa akses ke hasil kerja mereka.
- Gerak jalan agen di menara adalah simulasi tampilan. Ia tidak mengubah hasil kerja agen.
- Angka pada papan grafik (ROAS, CTR, biaya) adalah **data contoh**.
- Latar `bg.jpg` adalah gambar penampang gedung tanpa orang dan tulisan. Mengganti latar berarti mengatur ulang koordinat kursi dan titik jalan agen.

## Kontrol

| Aksi | Desktop | HP |
|---|---|---|
| Beri tugas | klik agen di menara, atau tombol nama agen di bilah atas | ketuk agen |
| Tutup panel | `Esc` | ✕ |
| Kirim tugas | `Enter` (`Shift+Enter` untuk baris baru) | Kirim |
| Rapat, kopi, salat | tombol di panel kiri menara | sama |

Model bisa dipilih per agen di bawah kotak tugas.

## Menambah agen baru

1. `src/agents.js`: tambahkan entri (id, nama, ikon, tombol cepat), lalu set `active: true`.
2. `api/_prompts.js`: tambahkan system prompt dengan **id yang sama**.
3. Agen sudah punya meja dan tokoh di menara (`analis`, `sutradara`, `web`, `umrah`, `closing`, `meta`, `direktur`). Pemetaan id menara ke id agen ada di `src/tower-main.js` (hanya `web` = `webdesigner`).

## Struktur

```
api/agent.js          fungsi serverless: validasi, kode akses, pilih penyedia, hitung biaya
api/_gemini.js        streaming Gemini + model cadangan
api/_claude.js        streaming Claude
api/_prompts.js       system prompt tiap agen
index.html            Noah Tower: menara, agen, HUD, panel
src/tower-main.js     penghubung menara dan panel tugas
src/ui.js             HUD biaya, daftar agen, panel tugas, kode akses
src/tabular.js        parser angka Indonesia/Inggris, ringkasan numerik, CSV
tests/                uji unit (node --test)
```

## Catatan

- Batas harian dicek di browser. Batas keras tetap *spend limit* di console Anthropic.
- Riwayat percakapan tersimpan di browser (localStorage) per agen. Tekan ⟲ dua kali untuk menghapusnya.
- Tarif model ada di `api/agent.js` (`MODELS`). Perbarui bila Anthropic mengubah harga.
