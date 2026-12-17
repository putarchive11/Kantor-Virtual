// Data agen di sisi kantor (tampilan). System prompt-nya ada di api/_prompts.js.
// Untuk menambah agen baru: tambahkan entri di sini DAN di api/_prompts.js dengan id yang sama.

export const AGENTS = [
  {
    id: 'analis',
    name: 'Analis Marketplace',
    short: 'Analis',
    role: 'Pantau & analisis toko Shopee · Tokopedia · Lazada · TikTok',
    icon: '📊',
    active: true,
    tier: 'mantap',
    acceptsFile: true,
    look: { shirt: 0x2f9e6e, pants: 0x2d3142, hair: 0x2a1f1a, skin: 0xe8b98a, cap: null },
    desk: { x: 2.2, y: 2 }, // posisi meja (warisan kantor lama; tidak dipakai Noah Tower)
    greeting:
      'Assalamu’alaikum. Saya **Analis Marketplace**. Lampirkan file export dari Seller Centre (Excel/CSV) — performa toko, produk, atau iklan — lalu sebutkan toko dan periodenya. Saya petakan funnel-nya dan beri maksimal 5 aksi prioritas.',
    quick: [
      { label: 'Analisis file export', text: 'Tolong analisis file export terlampir. Toko: …, marketplace: …, periode: … (bandingkan dengan periode sebelumnya bila ada).' },
      { label: 'Hitung ROAS impas', text: 'Bantu hitung ROAS impas untuk produk ini. Harga jual: Rp…, HPP: Rp…, biaya admin marketplace: …%, ongkir ditanggung: Rp…, biaya operasional per order: Rp…' },
      { label: 'Penjualan turun, kenapa?', text: 'Penjualan toko … turun dibanding bulan lalu. Data yang saya punya: … Tolong diagnosa di tahap funnel mana yang bocor.' },
      { label: 'Checklist optimasi toko', text: 'Buatkan checklist optimasi toko (judul, deskripsi AIDA, gambar, dekorasi) untuk produk: …' },
    ],
  },
  {
    id: 'sutradara',
    name: 'Sutradara Video Ads',
    short: 'Sutradara',
    role: 'Script, hook, shot list & evaluasi iklan Meta · kerangka Video Ads 101',
    icon: '🎬',
    active: true,
    tier: 'hemat',
    acceptsFile: true,
    look: { shirt: 0xd9534f, pants: 0x30343f, hair: 0x1b1b1b, skin: 0xd9a066, cap: 0xf4f1e8 },
    desk: { x: 6.2, y: 2 },
    greeting:
      'Assalamu’alaikum. Saya **Sutradara Video Ads**. Sebutkan produknya (nama, harga, siapa pembelinya, keunggulan), nanti saya buatkan dari Kartu Kesiapan sampai script berwarna, 5 hook, dan shot list — sesuai rambu syariat dan kebijakan Meta.',
    quick: [
      { label: 'Paket iklan lengkap', text: 'Buatkan paket iklan video lengkap untuk produk: … Harga: Rp…, target pembeli: …, keunggulan: …, budget testing: Rp…/hari.' },
      { label: '5 hook untuk produk', text: 'Buatkan 5 variasi hook (jenis berbeda) untuk video produk: … Angle: …' },
      { label: 'Script video klip 30 dtk', text: 'Buatkan script video klip 30 detik dalam format tabel berwarna untuk produk: …' },
      { label: 'Evaluasi hasil iklan', text: 'Evaluasi hasil iklan terlampir (export Ads Manager). Beri diagnosis dan 1 tindakan per kreatif.' },
    ],
  },
  {
    id: 'webdesigner',
    name: 'Web Designer',
    short: 'Web',
    role: 'Rancang & tulis kode landing page, halaman produk, dan bagian situs',
    icon: '🎨',
    active: true,
    tier: 'mantap',
    acceptsFile: false,
    look: { shirt: 0x8b5cf6, pants: 0x2d3142, hair: 0x1b1b1b, skin: 0xe0ac7e, cap: null },
    desk: { x: 10.4, y: 2 },
    greeting:
      'Assalamu’alaikum. Saya **Web Designer**. Sebutkan produknya (nama, harga, siapa pembelinya) dan satu tindakan yang Anda inginkan dari pengunjung. Saya buatkan rencana desain, lalu kode HTML utuh yang cepat dan nyaman di HP. Tanpa testimoni atau klaim karangan.',
    quick: [
      { label: 'Landing page produk', text: 'Buatkan landing page untuk produk: … Harga: Rp…, pembeli: …, masalah yang diselesaikan: …, tombol utama: chat WhatsApp ke nomor … / checkout ke tautan …' },
      { label: 'Perbaiki bagian halaman', text: 'Saya punya bagian halaman yang ingin diperbaiki (hero / paket harga / FAQ). Kodenya: … Masalahnya: …' },
      { label: 'Halaman profil toko', text: 'Buatkan halaman profil toko untuk: … Isinya: tentang toko, kategori produk, cara pesan, dan kontak.' },
      { label: 'Ubah ke Astro + Tailwind', text: 'Ubah kode HTML berikut menjadi komponen Astro + Tailwind tanpa React: …' },
    ],
  },
  {
    id: 'umrah',
    name: 'Kreator Konten Umrah',
    short: 'Umrah',
    role: 'Konten & iklan Kunci Umroh Mandiri, dengan dalil dan rambu syariat',
    icon: '🕋',
    active: true,
    tier: 'mantap',
    acceptsFile: false,
    look: { shirt: 0xf4f1e8, pants: 0xf4f1e8, hair: 0x2a1f1a, skin: 0xe0ac7e, cap: 0xffffff },
    desk: { x: 3.65, y: 8 },
    greeting:
      'Assalamu’alaikum. Saya **Kreator Konten Umrah** untuk Kunci Umroh Mandiri. Sebutkan jenis konten (caption, script reels, carousel, atau copy iklan), sasarannya, dan platformnya. Saya menyertakan dalil dengan sumber, tidak memakai kelangkaan atau testimoni palsu, dan tidak menjanjikan e-book yang belum tersedia.',
    quick: [
      { label: 'Script reels 30 dtk', text: 'Buatkan script reels 30 detik (tabel) untuk Kunci Umroh Mandiri. Angle: … Sasaran: …' },
      { label: 'Caption + 3 varian', text: 'Buatkan 3 varian caption Instagram untuk topik: … (hook, isi, ajakan).' },
      { label: 'Copy iklan Meta', text: 'Buatkan primary text (3 varian), headline (3 varian), dan CTA iklan Meta untuk Kunci Umroh Mandiri. Sasaran: … Angle: …' },
      { label: 'Ide konten 1 minggu', text: 'Buatkan rencana konten 7 hari untuk Kunci Umroh Mandiri: topik, format, dan hook tiap hari.' },
    ],
  },
  {
    id: 'closing',
    name: 'CS Closing Chat',
    short: 'Closing',
    role: 'Balas & giring chat pembeli sampai closing, bedah chat, follow up',
    icon: '💬',
    active: true,
    tier: 'hemat',
    acceptsFile: true,
    look: { shirt: 0x5b7cfa, pants: 0x2d3142, hair: 0x3a2a20, skin: 0xe8b98a, cap: null },
    desk: { x: 9.65, y: 8 },
    greeting:
      'Assalamu’alaikum. Saya **CS Closing Chat**. Tempel chat calon pembeli (hapus nama dan nomornya bila bisa), sebutkan produk dan harganya, lalu saya buatkan balasan siap kirim per bubble dengan close question. Untuk chat marketplace saya tidak mengajak transaksi di luar platform.',
    quick: [
      { label: 'Balas chat ini', text: 'Balas chat calon pembeli ini. Produk: …, harga: Rp…, platform: … Chat:\n…' },
      { label: 'Bedah chat gagal', text: 'Bedah chat yang gagal closing ini dan buat versi perbaikannya. Produk: … Chat:\n…' },
      { label: 'Script CS untuk produk', text: 'Buatkan script CS lengkap untuk produk: … Harga: Rp…, pembeli: …, kebijakan ongkir/bonus: …' },
      { label: 'Follow up 7 hari', text: 'Buatkan urutan follow up 7 hari untuk calon pembeli yang belum membayar. Produk: … Terakhir ia bilang: …' },
    ],
  },
  {
    id: 'meta',
    name: 'Meta Ads',
    short: 'Meta Ads',
    role: 'Analisa iklan Meta dari data yang ditempel, tandai iklan boncos',
    icon: '📈',
    active: true,
    tier: 'hemat',
    acceptsFile: true,
    look: { shirt: 0x1d6fd6, pants: 0x2d3142, hair: 0x1b1b1b, skin: 0xe0ac7e, cap: null },
    desk: { x: 1, y: 1 },
    greeting:
      'Assalamu’alaikum. Saya **Meta Ads**. Tempel angka iklan atau lampirkan export Ads Manager (CSV/Excel), lalu sebutkan harga jual dan margin produknya. Saya tandai iklan 🟢 sehat, 🟡 pantau, 🔴 boncos beserta alasannya. Saya belum terhubung ke akun Meta, jadi tidak bisa menghentikan iklan sendiri; Sir yang menekan tombolnya di Ads Manager.',
    quick: [
      { label: 'Cek iklan boncos', text: 'Cek iklan terlampir mana yang boncos. Harga jual: Rp…, ROAS impas: …, iklan sudah tayang … hari.' },
      { label: 'Atur aturan boncos', text: 'Bantu tetapkan aturan iklan boncos untuk produk: … Harga jual Rp…, margin …%, budget harian Rp…' },
      { label: 'Diagnosis CTR rendah', text: 'CTR iklan saya rendah. Datanya: biaya Rp…, impresi …, klik …, hook rate …%. Tahap mana yang bocor?' },
      { label: 'Rencana naikkan budget', text: 'Iklan ini sudah untung: … Bantu rencanakan kenaikan budget bertahap yang aman.' },
    ],
  },
  {
    id: 'direktur',
    name: 'Direktur',
    short: 'Direktur',
    role: 'Tentukan prioritas, bagi tugas ke agen, ringkasan harian',
    icon: '🧭',
    active: true,
    tier: 'mantap',
    acceptsFile: false,
    look: { shirt: 0x14181d, pants: 0x14181d, hair: 0x1b1b1b, skin: 0xe0ac7e, cap: null },
    desk: { x: 1, y: 1 },
    greeting:
      'Assalamu’alaikum. Saya **Direktur**. Ceritakan tujuan atau masalah usaha Sir hari ini. Saya susun 3 prioritas, tunjuk agen pelaksananya, dan siapkan kalimat perintah yang tinggal ditempel. Saya hanya tahu apa yang Sir tulis di sini, dan tidak mengarang angka.',
    quick: [
      { label: 'Prioritas hari ini', text: 'Bantu susun 3 prioritas hari ini. Kondisi usaha saya: … Target: …' },
      { label: 'Bagi tugas ke tim agen', text: 'Saya mau: … Tolong bagi pekerjaannya ke agen yang tepat, beserta perintah siap tempel untuk masing-masing.' },
      { label: 'Ringkasan mingguan', text: 'Buatkan ringkasan mingguan (hasil, masalah, tindakan) dari catatan ini: …' },
      { label: 'Bantu ambil keputusan', text: 'Saya ragu antara … dan … Data yang ada: … Bantu bandingkan pilihan, risiko, dan data yang menentukan.' },
    ],
  },
];

export const agentById = (id) => AGENTS.find((a) => a.id === id);
