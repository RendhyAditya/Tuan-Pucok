/* ============================================================
   TUAN PUCOK POS — Core: state, helpers, shell, sales flow
   ============================================================ */

const S = {
  screen: 'home',
  role: 'karyawan',
  orderType: 'TAKEAWAY',
  catalogCat: 'Semua',
  cart: [],
  cartSeq: 0,
  gateOverride: false,
  modal: null,
  cashDigits: '',
  qrisLeft: 300,
  qrisChecking: false,
  lastOrder: null,
  syncing: false,
  // stock
  materials: clone(INITIAL_MATERIALS),
  mutations: clone(INITIAL_MUTATIONS),
  restock: null,
  stockSearch: '',
  stockFilter: 'Semua',
  buyQty: { alpukat: 6, durian: 5, cupjumbo: 50 },
  buySupplier: '',
  buyPO: 'PO-2026-1024',
  notifySent: false,
  // recap
  txns: clone(INITIAL_TRANSACTIONS),
  recapSearch: '',
  recapFilter: 'SEMUA',
  markedTrx: null,
  corr: null,
  corrDone: null,
  cashCounts: { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 },
  report: { format: 'PDF', alasan: '', catatan: '' },
  reportSaved: null,
  mapOpen: false,
};

const ACTIONS = {};
const INPUTS = {};
const CHANGES = {};

/* ---------------- helpers ---------------- */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function fmtNum(n) { return Number(n || 0).toLocaleString('id-ID'); }
function rp(n) { return 'Rp ' + fmtNum(n); }
function rpSigned(n) { return (n < 0 ? '−' : '+') + 'Rp ' + fmtNum(Math.abs(n)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function prod(id) { return PRODUCTS.find(p => p.id === id); }
function mat(id) { return S.materials.find(m => m.id === id); }
function catLabel(key) { const c = STOCK_CATS.find(c => c.key === key); return c ? c.label : key; }

/* ---------------- icons ---------------- */
const ICONS = {
  'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  check: '<path d="M4.5 12.5l5 5L20 6.8"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7M6.5 7l.9 12.2a1 1 0 0 0 1 .8h7.2a1 1 0 0 0 1-.8L17.5 7M10 11v5M14 11v5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/>',
  qr: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><path d="M13.5 13.5h3.2v3.2h-3.2zM20 13.5v.01M20 20v.01M13.5 20v.01M17.2 17.2h3v3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  printer: '<path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
  alert: '<path d="M12 4l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  box: '<path d="M3.5 8L12 3.5 20.5 8v8L12 20.5 3.5 16z"/><path d="M3.5 8L12 12.5 20.5 8M12 12.5v8"/>',
  receipt: '<path d="M6 3h12v18l-2.2-1.5L13.6 21 12 19.5 10.4 21 8.2 19.5 6 21z"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19c2-5 5-8 10-10"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  sync: '<path d="M4 9.5A8 8 0 0 1 18.5 6M20 14.5A8 8 0 0 1 5.5 18"/><path d="M18.5 3v3.2h-3.2M5.5 21v-3.2h3.2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  home: '<path d="M3.5 11L12 4l8.5 7v8.2a.8.8 0 0 1-.8.8h-5V14h-5.4v6H4.3a.8.8 0 0 1-.8-.8z"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>',
};
function ico(name, size = 18, stroke = 1.9) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ---------------- navigation data ---------------- */
const SALES_STEPS = [
  { n: 1, label: 'Beranda', to: 'home' },
  { n: 2, label: 'Pesanan', to: 'sales-catalog' },
  { n: 3, label: 'Cek Stok', to: 'sales-stock' },
  { n: 4, label: 'Ringkasan', to: 'sales-summary' },
  { n: 5, label: 'Pembayaran', to: null },
];
const STOCK_STEPS = [
  { n: 1, label: 'Beranda', to: 'home' },
  { n: 2, label: 'Status Stok', to: 'stock-status' },
  { n: 3, label: 'Sumber Perubahan', to: 'stock-change' },
  { n: 4, label: 'Cek Batas Minimum', to: 'stock-threshold' },
  { n: 5, label: 'Update Database', to: 'stock-sync' },
];
const RECAP_STEPS = [
  { n: 1, label: 'Beranda', to: 'home' },
  { n: 2, label: 'Rekap Transaksi', to: 'recap-report' },
  { n: 3, label: 'Koreksi Transaksi', to: 'recap-correct' },
  { n: 4, label: 'Tutup Shift', to: 'recap-check' },
  { n: 5, label: 'Laporan', to: 'recap-document' },
];

const SCREEN_INDEX = [
  {
    group: 'Input Transaksi Penjualan', items: [
      ['home', '00 · Beranda (Hub Modul)'],
      ['sales-welcome', '01 · Layar Sambutan'],
      ['sales-catalog', '02 · Katalog & Pesanan'],
      ['sales-stock', '03 · Cek Stok (Gate)'],
      ['sales-summary', '04 · Ringkasan & Struk'],
      ['sales-cash', '05 · Pembayaran Tunai'],
      ['sales-qris', '06 · Pembayaran QRIS'],
      ['sales-print', '07 · Cetak Struk'],
      ['sales-done', '08 · Transaksi Selesai'],
    ],
  },
  {
    group: 'Manajemen Stok', items: [
      ['stock-status', '09 · Status Stok & Bahan Baku'],
      ['stock-change', '10 · Sumber Perubahan'],
      ['stock-threshold', '11 · Cek Batas Minimum'],
      ['stock-notify', '12 · Notifikasi Stok ke Owner'],
      ['stock-owner', '13 · Pembelian Bahan (Owner)'],
      ['stock-sync', '14 · Update Database'],
      ['stock-done', '15 · Manajemen Stok Selesai'],
    ],
  },
  {
    group: 'Rekap Penjualan & Tutup Shift', items: [
      ['recap-report', '16 · Rekap Transaksi'],
      ['recap-correct', '17 · Pengecekan Koreksi'],
      ['recap-correct-form', '18 · Form Pengajuan Koreksi'],
      ['recap-correct-applied', '19 · Koreksi Diterapkan'],
      ['recap-check', '20 · Pengecekan Akhir Shift'],
      ['recap-cashcount', '21 · Hitung Kas Fisik'],
      ['recap-reconcile', '22 · Rekonsiliasi Kas'],
      ['recap-document', '23 · Laporan Penutupan'],
      ['recap-done', '24 · Laporan Tersimpan'],
    ],
  },
];

/* ---------------- shell ---------------- */
function header() {
  return `<header class="hdr">
    <div class="hdr-brand">
      <div class="logo"><span>TP</span><i class="logo-leaf">${ico('leaf', 11, 2.4)}</i></div>
      <div class="brand-text"><div class="brand-name">TUAN PUCOK</div><div class="brand-sub mono">SPESIALIS JUS &amp; KOCOK BUAH</div></div>
    </div>
    <div class="hdr-center"><span class="hdr-pill mono"><span class="dot live"></span>SISTEM POS KASIR<i></i>REG-01 · AKTIF</span></div>
    <div class="hdr-right">
      <button id="mapBtn" type="button" data-act="map-toggle" title="Peta layar prototipe (25 layar)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg><span class="mono">PETA LAYAR</span></button>
      <div class="hdr-outlet"><span class="mono">OUTLET LOWOKWARU 02 · MALANG</span><span class="mono">SHIFT PAGI · 08:00–16:00 WIB</span></div>
      <div class="hdr-user">
        <div class="avatar">S</div>
        <div><div class="user-name">Kasir #01 · Siti</div><div class="user-sub mono"><span class="dot live"></span>ONLINE TERVERIFIKASI</div></div>
      </div>
    </div>
  </header>`;
}

function stepbar(steps, activeN, rightHtml = '') {
  return `<nav class="stepbar">
    <ol class="steps">${steps.map(s => {
    const st = s.n < activeN ? 'done' : s.n === activeN ? 'active' : '';
    const inner = `<span class="step-num">${st === 'done' ? ico('check', 12, 2.6) : s.n}</span><span class="step-lbl">${s.label}</span>`;
    const body = (s.to && st !== 'active') ? `<button type="button" data-act="go" data-to="${s.to}">${inner}</button>` : `<span class="step-in">${inner}</span>`;
    return `<li class="step ${st}">${body}<span class="step-line"></span></li>`;
  }).join('')}</ol>
    <div class="stepbar-right">${rightHtml}</div>
  </nav>`;
}

function shell(inner, opts = {}) {
  const { steps = null, active = 0, right = '', cls = '' } = opts;
  return `${header()}${steps ? stepbar(steps, active, right) : ''}<main class="content ${cls}">${inner}</main>${S.modal ? overlayHtml() : ''}`;
}
function salesBar(n) {
  return stepbar(SALES_STEPS, n, `<span class="pill mono">ORDER #TP-0824</span><span class="pill mono">SHIFT PAGI</span>`);
}

function overlayHtml() {
  if (S.modal === 'paymethod') return payModal();
  if (S.modal === 'owner-approve') return ownerModal();
  return '';
}

function pageHead(eyebrow, title, sub, right = '') {
  return `<div class="page-head">
    <div class="ph-left"><div class="eyebrow">${eyebrow}</div><h1 class="h-xl">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>
    ${right ? `<div class="head-right">${right}</div>` : ''}
  </div>`;
}

/* ---------------- cart logic ---------------- */
function lineUnit(l) { const p = prod(l.pid); return p.price[l.size] + l.tops.length * 2000; }
function lineTotal(l) { return lineUnit(l) * l.qty; }
function cartTotals() {
  let subtotal = 0, cups = 0;
  S.cart.forEach(l => { subtotal += lineTotal(l); cups += l.qty; });
  return { subtotal, cups, tax: 0, total: subtotal };
}
function cartCountFor(pid, size) {
  return S.cart.filter(l => l.pid === pid && l.size === size).reduce((a, l) => a + l.qty, 0);
}
function addToCart(pid, size) {
  const p = prod(pid);
  const l = S.cart.find(x => x.pid === pid && x.size === size && x.tops.length === 0);
  if (l) l.qty++; else S.cart.push({ uid: ++S.cartSeq, pid, size, qty: 1, tops: [] });
  S.gateOverride = false;
  toast(`${p.name} ${size === 'kecil' ? 'Kecil' : 'Jumbo'} ditambahkan`);
  render();
}
function oosLines() { return S.cart.filter(l => prod(l.pid).stock <= 0); }
function sizeLabel(sz) { return sz === 'kecil' ? 'Kecil' : 'Jumbo'; }
function sizeCaps(sz) { return sz === 'kecil' ? 'KECIL' : 'JUMBO'; }

/* ---------------- order finalization ---------------- */
function finishOrder(method, received, change) {
  const t = cartTotals();
  const lines = S.cart.map(l => ({
    name: prod(l.pid).name, size: sizeCaps(l.size), qty: l.qty, unit: lineUnit(l), base: prod(l.pid).price[l.size],
    tops: l.tops.map(id => TOPPINGS.find(x => x.id === id).name),
  }));
  const order = {
    id: '#TP-0824', fullId: '#TP-0824-1430', trx: '#TRX-20241024-0089', time: '14:32', date: OUTLET.tanggalShort,
    type: S.orderType, lines, totals: t, method, received, change, override: S.gateOverride,
  };
  const no = 'TRX-' + String(S.txns.length + 1).padStart(3, '0');
  S.txns.push({
    no, time: '14:32', method, status: 'NORMAL', total: t.total, fresh: true,
    items: S.cart.map(l => ({
      name: prod(l.pid).name, size: sizeCaps(l.size), qty: l.qty, price: prod(l.pid).price[l.size] + l.tops.length * 2000,
    })),
  });
  // stok cup berkurang otomatis (resep engine)
  const ck = S.cart.filter(l => l.size === 'kecil').reduce((a, l) => a + l.qty, 0);
  const cj = S.cart.filter(l => l.size === 'jumbo').reduce((a, l) => a + l.qty, 0);
  const deduct = (id, n) => {
    if (n <= 0) return; const m = mat(id); if (!m) return;
    const before = m.stock; m.stock = Math.max(0, m.stock - n);
    S.mutations.push({ id, before, delta: -n, after: m.stock, time: '14:32', note: 'Penjualan ' + no });
  };
  deduct('cupkecil', ck); deduct('cupjumbo', cj);
  S.lastOrder = order;
  S.cart = []; S.gateOverride = false; S.modal = null; S.qrisChecking = false;
  return order;
}
function changeBreakdown(n) {
  const rows = []; let rest = n;
  for (const d of CHANGE_DENOMS) {
    const q = Math.floor(rest / d.v);
    if (q > 0) { rows.push({ ...d, q, sub: q * d.v }); rest -= q * d.v; }
  }
  return rows;
}

/* ============================================================
   SCREEN: HOME (HUB)
   ============================================================ */
function rHome() {
  const t = shiftTotals();
  return shell(`
    <section class="home-hero">
      <div class="hh-left">
        <div class="eyebrow-row">
          <span class="pill olive"><span class="dot"></span>TERMINAL KASIR AKTIF</span>
          <span class="pill">SHIFT PAGI · 08:00–16:00 WIB</span>
          <span class="pill">REG-01 · LOWOKWARU 02</span>
        </div>
        <h1 class="display">Selamat datang di <em>Tuan Pucok.</em></h1>
        <p class="lead">Pilih modul untuk memulai aktivitas kasir hari ini.</p>
        <div class="flow-chain mono"><span>ALUR WORKFLOW</span> Pilih transaksi <i>→</i> Verifikasi <i>→</i> Finalisasi</div>
      </div>
      <div class="hh-kas">
        <div class="kas-top"><span class="mono">METRIK KAS AKTIF</span><span class="live-chip mono"><span class="dot live"></span>LIVE SYNC</span></div>
        <div class="kas-val">Rp 2.450.000</div>
        <div class="kas-sub">Saldo sistem · Laci kasir Reg-01</div>
        <svg class="spark" viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 34 L22 30 L44 33 L66 24 L88 27 L110 18 L132 22 L154 14 L176 17 L198 8 L220 11 L220 44 L0 44 Z" fill="rgba(184,199,126,.18)"/>
          <path d="M0 34 L22 30 L44 33 L66 24 L88 27 L110 18 L132 22 L154 14 L176 17 L198 8 L220 11" fill="none" stroke="#B9C77E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="220" cy="11" r="3.2" fill="#E9EED4"/>
        </svg>
      </div>
    </section>

    <section class="mod-grid">
      <article class="mod-card mod-pos">
        <div class="mc-top"><span class="mc-no mono">01</span><span class="mc-kicker mono">POINT OF SALE HARIAN</span></div>
        <div class="mc-art">
          <div class="mc-word">POS</div>
          <div class="mc-orb"><span>🥤</span></div>
          <div class="mc-chip mono">[ LAYAR POS STANDAR ]</div>
        </div>
        <h2>Transaksi Penjualan</h2>
        <p>Input pesanan kasir, cetak struk, dan pembayaran pelanggan tunai maupun QRIS secara instan.</p>
        <div class="mc-meta mono"><span>9 VARIAN MENU</span><span>·</span><span>TUNAI &amp; QRIS</span><span>·</span><span>STRUK 58MM</span></div>
        <button class="btn btn-lime btn-lg w100" data-act="go" data-to="sales-welcome">BUKA TRANSAKSI ${ico('arrow-right', 16)}</button>
      </article>

      <article class="mod-card">
        <div class="mc-top"><span class="mc-no mono">02</span><span class="mc-kicker mono">INVENTARIS &amp; LOGISTIK OUTLET</span></div>
        <div class="mc-art soft">
          <div class="mc-word">INV</div>
          <div class="mc-orb"><span>📦</span></div>
          <div class="mc-chip mono">[ INVENTARIS BAHAN ]</div>
          ${t.low ? `<div class="mc-badge amber mono">! ${lowMats().length} BAHAN MENIPIS</div>` : `<div class="mc-badge olive mono">✓ STOK AMAN</div>`}
        </div>
        <h2>Status Stok &amp; Bahan Baku</h2>
        <p>Monitor kuota bahan baku buah, sirup, gula, dan stok cup kemasan per shift harian secara akurat.</p>
        <div class="mc-meta mono"><span>8 BAHAN BAKU</span><span>·</span><span>RECIPE ENGINE</span><span>·</span><span>NOTIF OWNER</span></div>
        <button class="btn btn-olive-outline btn-lg w100" data-act="go" data-to="stock-status">CEK STOK GUDANG ${ico('arrow-right', 16)}</button>
      </article>

      <article class="mod-card">
        <div class="mc-top"><span class="mc-no mono">03</span><span class="mc-kicker mono">VERIFIKASI &amp; TUTUP BUKU SHIFT</span></div>
        <div class="mc-art soft">
          <div class="mc-word">CALC</div>
          <div class="mc-orb"><span>🧾</span></div>
          <div class="mc-chip mono">[ MODUL REKAP SHIFT AKTIF ]</div>
        </div>
        <h2>Rekapitulasi Penjualan</h2>
        <p>Review seluruh transaksi shift berjalan, koreksi kesalahan input, verifikasi kas fisik, dan finalisasi tutup shift kasir.</p>
        <div class="mc-meta mono"><span>${t.n} TRANSAKSI</span><span>·</span><span>${t.cups} CUP</span><span>·</span><span>${rp(t.gross)}</span></div>
        <button class="btn btn-dark btn-lg w100" data-act="go" data-to="recap-report">MULAI REKAP SHIFT ${ico('arrow-right', 16)}</button>
      </article>
    </section>

    <footer class="home-foot">
      <div class="mono">TUAN PUCOK · LOWOKWARU 02 — JL. SOEKARNO HATTA NO. 44, MALANG</div>
      <div class="mono">TELP 0812-3344-5566 · @TUANPUCOK.MALANG · <b>TERMINAL 01 ONLINE</b></div>
    </footer>
  `);
}

/* ============================================================
   SCREEN: WELCOME (PROTO 1)
   ============================================================ */
function rWelcome() {
  return shell(`
    <div class="wl-wrap">
      <div class="wl-ribbon">
        <span class="wl-chip"><i class="mono">STATUS TERMINAL</i><b>READY · STANDBY</b></span>
        <span class="wl-chip"><i class="mono">SHIFT</i><b>PAGI · 08:00 – 16:00 WIB</b></span>
        <span class="wl-chip"><i class="mono">LOKASI</i><b>LOWOKWARU 02 — MALANG</b></span>
      </div>
      <div class="wl-card">
        <div class="wl-emblem">
          <div class="wl-ring"><span>🥤</span></div>
          <div class="wl-emblem-tag mono">POS KASIR SIAP MELAYANI</div>
        </div>
        <h1 class="display">Pelanggan datang?<br><em>Mulai pesanan baru.</em></h1>
        <p>Sentuh tombol di bawah untuk membuka katalog jus buah dan memulai pencatatan pesanan pelanggan.</p>
        <button class="btn btn-lime btn-xl" data-act="go" data-to="sales-catalog">Mulai Pesanan Baru ${ico('arrow-right', 18)}</button>
        <div class="wl-meta mono">ORDER AKTIF <b>#TP-0824</b> · ANTREAN <b>#00</b> · KASIR <b>SITI</b></div>
      </div>
      <div class="wl-foot mono">SISTEM ORDER CEPAT · TOUCHSCREEN 1366×1024 · ANTREAN: #00
        <button class="link-light" data-act="go" data-to="home">← Kembali ke Beranda</button>
      </div>
    </div>
  `, { steps: SALES_STEPS, active: 1, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill mono">SHIFT PAGI</span>`, cls: 'content-dark' });
}

/* ============================================================
   SCREEN: CATALOG & ORDER (PROTO 2)
   ============================================================ */
function prodCard(p) {
  const oos = p.stock <= 0;
  const k = cartCountFor(p.id, 'kecil'), j = cartCountFor(p.id, 'jumbo');
  return `<article class="pcard ${oos ? 'is-oos' : ''}">
    <div class="pcard-illo" style="--a:${p.accent[0]};--b:${p.accent[1]}">
      <span class="pcard-series mono">${p.series}</span>
      ${oos ? `<span class="pcard-stock out mono">STOK HABIS</span>` : `<span class="pcard-stock mono">STOK ${p.stock}</span>`}
      ${p.tag ? `<span class="pcard-tag mono">${p.tag}</span>` : ''}
      <div class="pcard-emoji"><span class="e1">${p.emoji}</span>${p.emoji2 ? `<span class="e2">${p.emoji2}</span>` : ''}</div>
    </div>
    <div class="pcard-body">
      <h3>${p.name}</h3>
      <p class="pcard-note">${p.note}</p>
      <div class="pcard-sizes">
        <button class="size-btn ${k ? 'has' : ''}" data-act="add" data-pid="${p.id}" data-size="kecil">
          <span class="sz-top mono">KECIL ${k ? `<em>${k}×</em>` : ''}</span><span class="sz-price">${rp(p.price.kecil)}</span>
        </button>
        <button class="size-btn ${j ? 'has' : ''}" data-act="add" data-pid="${p.id}" data-size="jumbo">
          <span class="sz-top mono">JUMBO ${j ? `<em>${j}×</em>` : ''}</span><span class="sz-price">${rp(p.price.jumbo)}</span>
        </button>
      </div>
    </div>
  </article>`;
}

function cartLine(l) {
  const p = prod(l.pid);
  const idx = l.size === 'kecil' ? 0 : 1;
  const chips = TOPPINGS.map(tp => {
    const on = l.tops.includes(tp.id);
    return `<button class="top-chip ${on ? 'on' : ''}" data-act="top" data-uid="${l.uid}" data-top="${tp.id}">${on ? '✓ ' : '+ '}${tp.name}</button>`;
  }).join('');
  return `<div class="cline">
    <div class="cline-thumb" style="--a:${p.accent[0]};--b:${p.accent[1]}">${p.emoji}</div>
    <div class="cline-mid">
      <div class="cline-name">${p.name}</div>
      <div class="cline-meta mono">UKURAN: ${sizeCaps(l.size)} · ${p.sku[idx]}</div>
      <div class="cline-tops"><span class="tops-lbl mono">TOPPING +2K</span>${chips}</div>
    </div>
    <div class="cline-right">
      <div class="cline-total">${rp(lineTotal(l))}</div>
      <div class="qty">
        <button data-act="dec" data-uid="${l.uid}" aria-label="Kurangi">${ico('minus', 13, 2.4)}</button>
        <span>${l.qty}</span>
        <button data-act="inc" data-uid="${l.uid}" aria-label="Tambah">${ico('plus', 13, 2.4)}</button>
      </div>
      <div class="cline-unit mono">@ ${rp(lineUnit(l))}</div>
    </div>
  </div>`;
}

function rCatalog() {
  const t = cartTotals();
  const list = S.catalogCat === 'Semua' ? PRODUCTS : PRODUCTS.filter(p => p.cat === S.catalogCat);
  const oosCount = oosLines().length;
  return shell(`
    <section class="cat-left">
      <div class="cat-head">
        <div><div class="eyebrow">KATALOG MENU · 9 VARIAN · 2 UKURAN</div><h1 class="h-lg">Pilih menu &amp; ukuran cup</h1></div>
        <div class="cat-hint mono">${ico('plus', 13)} KETUK UKURAN UNTUK MENAMBAH</div>
      </div>
      <div class="cat-tabs">${CATEGORIES.map(c => `<button class="cat-tab ${S.catalogCat === c ? 'on' : ''}" data-act="cat" data-cat="${c}">${c}</button>`).join('')}</div>
      <div class="prod-grid">${list.map(prodCard).join('')}</div>
    </section>

    <aside class="order-panel">
      <div class="op-head">
        <div><div class="op-kicker mono">PESANAN CUSTOMER</div><div class="op-id">Order <b>#TP-0824</b></div></div>
        <button class="op-reset mono" data-act="reset-cart" ${S.cart.length ? '' : 'disabled'}>${ico('refresh', 13)} RESET</button>
      </div>
      <div class="op-type">
        <span class="op-type-lbl mono">TIPE PESANAN</span>
        <div class="seg">
          <button class="${S.orderType === 'TAKEAWAY' ? 'on' : ''}" data-act="ordertype" data-t="TAKEAWAY">Takeaway</button>
          <button class="${S.orderType === 'DINE-IN' ? 'on' : ''}" data-act="ordertype" data-t="DINE-IN">Dine-in · Meja 04</button>
        </div>
      </div>
      <div class="op-items">${S.cart.length ? S.cart.map(cartLine).join('') : `
        <div class="cart-empty"><div class="ce-orb">🥤</div><b>Belum ada item pesanan</b><span>Pilih menu dan ketuk ukuran <b>Kecil</b> atau <b>Jumbo</b> di sebelah kiri untuk mulai mencatat pesanan.</span></div>`}
      </div>
      ${oosCount ? `<div class="op-alert">${ico('alert', 14)} <span><b>${oosCount} item stoknya habis.</b> Tetap bisa ditambahkan, namun akan diverifikasi di langkah Cek Stok.</span></div>` : ''}
      <div class="op-break">
        <div class="bk-row"><span>Subtotal <small>(${t.cups} item)</small></span><b class="mono">${rp(t.subtotal)}</b></div>
        <div class="bk-row"><span>Diskon promo</span><b class="mono">− Rp 0</b></div>
        <div class="bk-row"><span>Pajak PB1 / UMKM (0%)</span><b class="mono">Rp 0</b></div>
      </div>
      <div class="op-total">
        <div class="ot-row">
          <div><div class="ot-lbl mono">TOTAL PESANAN</div><div class="ot-sub">Total tagihan transaksi</div></div>
          <div class="ot-val">${rp(t.total)}</div>
        </div>
        <button class="btn btn-lime btn-lg w100 ot-cta" data-act="to-gate" ${S.cart.length ? '' : 'disabled'}>Cek Stok &amp; Lanjutkan ${ico('arrow-right', 16)}</button>
      </div>
    </aside>
  `, { steps: SALES_STEPS, active: 2, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill mono">SHIFT PAGI</span>`, cls: 'content-catalog' });
}

/* ============================================================
   SCREEN: CEK STOK / GATE (PROTO 3)
   ============================================================ */
function rGate() {
  const oos = oosLines();
  const blocked = oos.length > 0 && !S.gateOverride;
  const t = cartTotals();

  const rows = S.cart.map(l => {
    const p = prod(l.pid); const idx = l.size === 'kecil' ? 0 : 1;
    const out = p.stock <= 0;
    const tops = l.tops.length ? l.tops.map(id => TOPPINGS.find(x => x.id === id).name).join(', ').toUpperCase() : 'TANPA TOPING TAMBAHAN';
    return `<div class="tr gt-row">
      <span class="cell-mat"><span class="mat-ico sm" style="--a:${p.accent[0]};--b:${p.accent[1]}">${p.emoji}</span><span><b>${p.name}</b><small class="mono">${tops}</small><small class="mono dim">SKU: ${p.sku[idx]} · Inv: ${p.stock} Porsi</small></span></span>
      <span><span class="pill navy mono">${sizeCaps(l.size)}</span></span>
      <span class="mono strong center">${l.qty}</span>
      <span>${out ? `<span class="status bad">✕ HABIS</span>` : `<span class="status ok">✓ TERSEDIA</span>`}</span>
    </div>`;
  }).join('');

  let decision;
  if (blocked) {
    decision = `<div class="gate-card b">
      <div class="gate-tag terra mono">STATE B · KONDISI KENDALA</div>
      <div class="gate-ic terra">${ico('x', 24, 2.4)}</div>
      <h3>Ada item yang habis.</h3>
      <p>Item <b>${oos.map(l => prod(l.pid).name).join(', ')}</b> kosong. Sistem mengharuskan perubahan keranjang agar tidak terjadi komplain pelanggan.</p>
      <ul class="gate-list">${oos.map(l => `<li><span>${prod(l.pid).name} · ${sizeLabel(l.size)}</span><b class="mono">×${l.qty}</b></li>`).join('')}</ul>
      <button class="btn btn-olive btn-lg w100" data-act="gate-loop">${ico('arrow-left', 16)} Kembali Pilih Menu</button>
      <button class="btn btn-ghost btn-md w100" data-act="gate-override">Paksa Lanjut Struk (Manual)</button>
      <div class="gate-note">Gunakan opsi ini hanya jika kru dapur mengonfirmasi penggantian bahan mentah secara manual di tempat.</div>
    </div>`;
  } else {
    decision = `<div class="gate-card a">
      <div class="gate-tag olive mono">STATE A · KONDISI NORMAL</div>
      <div class="gate-ic olive">${ico('check', 24, 2.4)}</div>
      <h3>Semua item tersedia</h3>
      <p>Siap diproses langsung ke perhitungan struk kasir.</p>
      <ul class="gate-list ok">${S.cart.map(l => `<li><span>${prod(l.pid).name} · ${sizeLabel(l.size)}</span><b class="mono">×${l.qty} ✓</b></li>`).join('')}</ul>
      ${S.gateOverride ? `<div class="gate-warn">${ico('alert', 14)} Override manual aktif — item habis dilanjutkan atas konfirmasi kru dapur.</div>` : ''}
      <button class="btn btn-olive btn-lg w100" data-act="gate-continue">Lanjut ke Ringkasan ${ico('arrow-right', 16)}</button>
      <button class="btn btn-ghost btn-md w100" data-act="gate-loop">${ico('arrow-left', 14)} Ubah Pesanan</button>
    </div>`;
  }

  return shell(`
    <div class="page-head compact">
      <div class="ph-left"><div class="eyebrow">SISTEM MONITOR GUDANG &amp; DAPUR · GATE-03</div><h1 class="h-xl">Daftar item pesanan <span class="mono hash">(#TP-0824)</span></h1><p class="sub">Status ketersediaan stok buah &amp; bahan terhubung langsung dengan sensor stasiun dapur.</p></div>
      <div class="head-right"><span class="pill olive"><span class="dot"></span>AUTO-SYNC DAPUR</span><span class="pill mono">${t.cups} CUP · ${S.cart.length} BARIS</span></div>
    </div>
    <div class="gate-grid">
      <section class="gate-left">${decision}</section>
      <section class="card gate-table">
        <div class="gt-head"><h2>Daftar item pesanan</h2><span class="mono dim">VERIFIKASI FISIK · STASIUN BLENDER #02</span></div>
        <div class="tbl gt-tbl">
          <div class="tr th"><span>MENU MINUMAN</span><span>UKURAN</span><span class="center">QTY</span><span>STATUS STOK</span></div>
          <div class="gt-rows">${rows}</div>
        </div>
        <div class="gt-log">
          <div class="log-line"><span class="mono lbl">LOG PENGECEKAN BAHAN BAKU DAPUR</span><span class="mono ok">CUP: 220+</span><span class="mono ok">ES: AMAN</span><span class="mono ok">SUSU: AMAN</span></div>
          <div class="mono upd">Update Terakhir: 13:42:09 WIB · Stasiun Blender #02</div>
        </div>
        <div class="gt-foot">*Kasir wajib mengonfirmasi ketersediaan cup, es batu, dan topping secara visual ke kru bar dapur sebelum melanjutkan kalkulasi struk.</div>
      </section>
    </div>
  `, { steps: SALES_STEPS, active: 3, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill mono">GATE-03</span>` });
}

/* ============================================================
   SCREEN: RINGKASAN (PROTO 4) + PAYMENT METHOD MODAL (FRAME 18)
   ============================================================ */
function receiptPreview() {
  const t = cartTotals();
  const typeLine = S.orderType === 'TAKEAWAY' ? 'TAKEAWAY (BUNGKUS)' : 'DINE-IN · MEJA 04';
  const items = S.cart.map(l => {
    const p = prod(l.pid);
    const sz = l.size === 'kecil' ? 'Kecil (Cup 14oz)' : 'Jumbo (Cup 22oz)';
    const tops = l.tops.length ? l.tops.map(id => TOPPINGS.find(x => x.id === id).name).join(', ') : 'TANPA TOPING TAMBAHAN';
    return `<div class="rc-item">
      <div class="rc-line"><b>${p.name} — ${sz}</b><span class="mono">${rp(lineTotal(l))}</span></div>
      <div class="rc-sub mono">${l.qty}× @ ${rp(lineUnit(l))} · ${tops}</div>
    </div>`;
  }).join('');
  return `<div class="receipt">
    <div class="rc-brand">
      <div class="rc-logo"><span>TP</span></div>
      <div class="rc-name">TUAN PUCOK</div>
      <div class="rc-tag mono">SPESIALIS JUS &amp; KOCOK BUAH ASLI</div>
      <div class="rc-addr">Outlet Lowokwaru 02 - Malang · Telp: 0812-3344-5566</div>
    </div>
    <div class="rc-dash"></div>
    <div class="rc-meta">
      <div><span class="mono">NO. ORDER</span><b>#TP-0824-1430</b></div>
      <div><span class="mono">WAKTU</span><b>24/10/2024 14:30:18</b></div>
      <div><span class="mono">KASIR</span><b>Siti (Kasir #01)</b></div>
      <div><span class="mono">TIPE PESANAN</span><b>${typeLine}</b></div>
    </div>
    <div class="rc-dash"></div>
    <div class="rc-sec mono">AUDIT DETAIL ITEM PESANAN PELANGGAN</div>
    ${items || `<div class="rc-empty">Belum ada item pesanan.</div>`}
    <div class="rc-dash"></div>
    <div class="rc-sum">
      <div><span>Subtotal (${t.cups} item)</span><b class="mono">${rp(t.subtotal)}</b></div>
      <div><span>Diskon Promo Outlet</span><b class="mono">− Rp 0</b></div>
      <div><span>Biaya Kemasan Kantong</span><b class="mono">Rp 0 (FREE)</b></div>
      <div><span>Pajak Resto (PB1 0% UMKM)</span><b class="mono">Rp 0</b></div>
    </div>
    <div class="rc-total"><span>TOTAL AKHIR</span><b class="mono">${rp(t.total)}</b></div>
    <div class="rc-thanks"><b>*** TERIMA KASIH ***</b><span>Kocokan Buah Asli Segar Setiap Hari</span><span class="mono">${OUTLET.ig}</span></div>
  </div>`;
}

function rSummary() {
  const t = cartTotals();
  const lines = S.cart.map(l => `<div class="sl-row"><span class="sl-qty mono">${l.qty}×</span><span class="sl-name">${prod(l.pid).name}<small>${sizeLabel(l.size)}${l.tops.length ? ' · +' + l.tops.map(id => TOPPINGS.find(x => x.id === id).name).join(', ') : ''}</small></span><b class="mono">${rp(lineTotal(l))}</b></div>`).join('');
  return shell(`
    <div class="page-head compact">
      <div class="ph-left"><div class="eyebrow">VERIFIKASI ITEM &amp; TOTAL STRUK</div><h1 class="h-xl">Ringkasan pesanan</h1></div>
      <div class="head-right"><span class="pill mono">ID TIKET · #TP-0824-1430</span><span class="pill"><span class="dot"></span>TABLET POS READY</span></div>
    </div>
    <div class="sum-grid">
      <section class="card paper-card">
        <div class="paper-top"><span class="mono">PRATINJAU STRUK · SEBELUM DIBAYAR</span><span class="pill mono">${S.orderType === 'TAKEAWAY' ? 'TAKEAWAY' : 'DINE-IN · MEJA 04'}</span></div>
        <div class="paper-scroll">${receiptPreview()}</div>
        <div class="paper-foot mono">SIMULASI TIKET PRALAYAR SEBELUM DIBAYAR · #TP-0824-1430</div>
      </section>
      <section class="card sum-right">
        <div class="eyebrow">RINGKASAN TRANSAKSI &amp; KONFIRMASI</div>
        <div class="sum-status"><span class="pill olive big"><span class="dot"></span>SIAP DIBAYAR</span><span class="mono dim">${S.cart.length} BARIS · ${t.cups} CUP</span></div>
        <div class="sum-lines">${lines}</div>
        <div class="sum-total">
          <div class="st-lbl mono">NOMINAL YANG HARUS DITERIMA</div>
          <div class="sum-big">${rp(t.total)}</div>
          <div class="sum-pills"><span class="pill dark mono">${t.cups} ITEM JUS</span><span class="pill mono">TANPA DISKON</span><span class="pill mono">PB1 0%</span></div>
        </div>
        ${S.gateOverride ? `<div class="gate-warn">${ico('alert', 14)} Override manual aktif — item habis dilanjutkan atas konfirmasi kru dapur.</div>` : ''}
        <p class="sum-note">Periksa kembali pesanan sebelum membayar. Tekan tombol di bawah untuk memilih metode pembayaran <b>tunai</b> atau <b>QRIS</b>.</p>
        <button class="btn btn-olive btn-xl w100" data-act="open-pay">Pilih Metode Pembayaran ${ico('arrow-right', 18)}</button>
        <button class="btn btn-ghost btn-md w100" data-act="go" data-to="sales-catalog">${ico('arrow-left', 14)} Ubah Pesanan</button>
        <div class="sum-sign mono">${ico('check', 13, 2.6)} SEMUA ITEM TELAH DIKONFIRMASI KASIR SITI</div>
      </section>
    </div>
  `, { steps: SALES_STEPS, active: 4, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill mono">ID TIKET · 1430</span>` });
}

function payModal() {
  const t = cartTotals();
  return `<div class="overlay" data-act="overlay-close">
    <div class="modal pay-modal">
      <div class="pm-head">
        <div><div class="eyebrow">LANGKAH 5 · PEMBAYARAN</div><h2>Pilih metode pembayaran</h2><p>Total tagihan <b>${rp(t.total)}</b> · ${t.cups} cup · Order #TP-0824</p></div>
        <button class="icon-btn" data-act="close-modal" aria-label="Tutup">${ico('x', 18)}</button>
      </div>
      <div class="pm-grid">
        <div class="pm-card">
          <div class="pm-ic">${ico('cash', 28)}</div>
          <h3>Tunai <span>(Cash)</span></h3>
          <p>Terima uang kertas/koin dari pelanggan, input nominal pembayaran, dan hitung kembalian otomatis.</p>
          <ul><li>Kembalian otomatis</li><li>Rekomendasi pecahan kembalian</li><li>Drawer kasir otomatis terbuka</li></ul>
          <button class="btn btn-olive btn-lg w100" data-act="pay-cash">Buka Layar Tunai ${ico('arrow-right', 16)}</button>
        </div>
        <div class="pm-card alt">
          <div class="pm-ic">${ico('qr', 28)}</div>
          <h3>Non-Tunai <span>(QRIS)</span></h3>
          <p>Tampilkan kode QRIS dinamis langsung pada layar tablet kasir untuk dipindai e-wallet / mobile banking pelanggan.</p>
          <ul><li>QR dinamis per transaksi</li><li>Semua e-wallet &amp; bank</li><li>Verifikasi status otomatis</li></ul>
          <button class="btn btn-dark btn-lg w100" data-act="pay-qris">Buka Layar QRIS ${ico('arrow-right', 16)}</button>
        </div>
      </div>
      <div class="pm-foot mono">${ico('lock', 12)} TRANSAKSI TERENKRIPSI · PB1 UMKM 0% · STRUK THERMAL 58MM</div>
    </div>
  </div>`;
}

/* ============================================================
   SCREEN: TUNAI (PROTO 6)
   ============================================================ */
function cashVal() { return parseInt(S.cashDigits || '0', 10) || 0; }

function rCash() {
  const t = cartTotals();
  const val = cashVal();
  const change = val - t.total;
  const insufficient = val < t.total;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'];
  const breakdown = change > 0 ? changeBreakdown(change) : [];
  let hint;
  if (val === 0) hint = 'Masukkan nominal uang yang diterima dari pelanggan.';
  else if (insufficient) hint = `Uang tunai kurang ${rp(t.total - val)}.`;
  else if (change === 0) hint = 'Uang pas — tidak ada kembalian.';
  else hint = `Kembalian ${rp(change)} — siap dikonfirmasi.`;

  return shell(`
    <div class="page-head compact">
      <div class="ph-left"><div class="eyebrow">PEMBAYARAN TUNAI · ID TRANSAKSI #TRX-20241024-0089</div><h1 class="h-xl">Bayar dengan <span class="sans-soft">tunai</span></h1></div>
      <div class="head-right"><span class="pill olive"><span class="dot"></span>DRAWER UANG: AKTIF</span><span class="pill mono">AUTO-OPEN SIAP</span></div>
    </div>
    <div class="cash-grid">
      <section class="card cash-left">
        <div class="cash-display">
          <div class="cd-top"><span class="field-lbl mono">JUMLAH UANG DITERIMA DARI PELANGGAN (IDR)</span><span class="cd-status mono ${val ? 'on' : ''}"><span class="dot"></span>${val ? 'INPUT AKTIF' : 'MENUNGGU INPUT'}</span></div>
          <div class="cd-val"><span class="cd-cur">Rp</span><span class="cd-num ${S.cashDigits ? '' : 'zero'}">${fmtNum(val)}</span><i class="caret"></i></div>
        </div>
        <div class="cash-quick">
          <span class="field-lbl mono">NOMINAL CEPAT</span>
          <div class="quick-row">
            <button class="quick pas" data-act="cash-quick" data-mode="pas">Uang Pas · ${rp(t.total)}</button>
            <button class="quick" data-act="cash-quick" data-mode="add" data-v="50000">+ Rp 50.000</button>
            <button class="quick" data-act="cash-quick" data-mode="add" data-v="100000">+ Rp 100.000</button>
            <button class="quick ghost" data-act="cash-clear">${ico('trash', 13)} Hapus</button>
          </div>
        </div>
        <div class="keypad">
          ${keys.map(k => k === 'del'
    ? `<button class="key del" data-act="cash-key" data-k="del">Hapus</button>`
    : `<button class="key" data-act="cash-key" data-k="${k}">${k}</button>`).join('')}
        </div>
        <div class="cash-foot mono"><span>AUTO-FORMAT CURRENCY</span><span>MAKS. Rp 99.999.000</span></div>
      </section>

      <section class="card cash-right">
        <div class="cr-head"><div class="eyebrow">RINGKASAN TRANSAKSI TUNAI</div><span class="pill mono">ORDER #TP-0824</span></div>
        <div class="cr-rows">
          <div class="cr-row"><span>Total Tagihan (Nett)</span><b class="mono">${rp(t.total)}</b></div>
          <div class="cr-row"><span>Uang Tunai Diterima</span><b class="mono ${val ? '' : 'dim'}">${rp(val)}</b></div>
        </div>
        <div class="cr-change ${insufficient ? 'wait' : 'ready'}">
          <div class="crc-lbl mono">KEMBALIAN PELANGGAN</div>
          <div class="crc-big">${insufficient ? 'Rp 0' : rp(change)}</div>
          <div class="crc-hint">${hint}</div>
        </div>
        <div class="cr-coins">
          <div class="field-lbl mono">REKOMENDASI PECAHAN KEMBALIAN</div>
          ${breakdown.length ? `<div class="coin-list">${breakdown.map(b => `<div class="coin-row"><span class="mono q">${b.q}×</span><span class="cn">${b.label} <small>(${b.unit})</small></span><b class="mono">${rp(b.sub)}</b></div>`).join('')}</div>`
      : `<div class="coin-empty">${insufficient ? 'Kembalian akan dihitung otomatis setelah nominal cukup.' : 'Tidak ada kembalian untuk dipecah.'}</div>`}
        </div>
        <button class="btn btn-olive btn-xl w100" data-act="cash-confirm" ${insufficient ? 'disabled' : ''}>Konfirmasi &amp; Cetak Struk ${ico('arrow-right', 18)}</button>
        <button class="btn btn-ghost btn-md w100" data-act="go" data-to="sales-summary">${ico('arrow-left', 14)} Ganti Metode Pembayaran</button>
      </section>
    </div>
  `, { steps: SALES_STEPS, active: 5, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill olive"><span class="dot"></span>LACI KASIR SIAP</span>` });
}

/* ============================================================
   SCREEN: QRIS (PROTO 7)
   ============================================================ */
let qrisTimer = null;
function startQrisTimer() {
  if (qrisTimer) clearInterval(qrisTimer);
  const paint = () => {
    const el = document.getElementById('qrisTimer'); if (!el) return;
    const s = Math.max(0, S.qrisLeft);
    el.textContent = pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  };
  paint();
  qrisTimer = setInterval(() => {
    S.qrisLeft = Math.max(0, S.qrisLeft - 1); paint();
    if (S.qrisLeft <= 0) { clearInterval(qrisTimer); qrisTimer = null; }
  }, 1000);
}

function qrSvg() {
  const n = 29, cell = 8, pad = 2;
  const total = (n + pad * 2) * cell;
  let seed = 20241024;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const grid = Array.from({ length: n }, () => Array(n).fill(0));
  const inFinder = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (inFinder(r, c)) continue;
    if (r === 6 || c === 6) { grid[r][c] = (r + c) % 2 === 0 ? 1 : 0; continue; }
    grid[r][c] = rnd() > 0.52 ? 1 : 0;
  }
  for (let r = 11; r <= 17; r++) for (let c = 11; c <= 17; c++) grid[r][c] = 0;
  const mods = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c]) mods.push(`<rect x="${(c + pad) * cell}" y="${(r + pad) * cell}" width="${cell}" height="${cell}" rx="1.7"/>`);
  const finder = (r, c) => {
    const x = (c + pad) * cell, y = (r + pad) * cell;
    return `<rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}" rx="${cell * 1.4}" fill="currentColor"/>` +
      `<rect x="${x + cell}" y="${y + cell}" width="${5 * cell}" height="${5 * cell}" rx="${cell * 0.8}" fill="#fff"/>` +
      `<rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}" rx="${cell * 0.7}" fill="currentColor"/>`;
  };
  return `<svg class="qr-svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}" aria-hidden="true"><g fill="currentColor">${mods.join('')}</g>${finder(0, 0)}${finder(0, n - 7)}${finder(n - 7, 0)}</svg>`;
}

function rQris() {
  const t = cartTotals();
  return shell(`
    <div class="qris-grid">
      <section class="qr-card">
        <div class="qr-top">
          <div class="qr-brand"><span class="qr-logo">QRIS</span><div class="mono"><b>ASPI / BI</b><small>TUAN PUCOK · LOWOKWARU 02</small></div></div>
          <div class="qr-meta mono"><b>NMID: ID102003928174</b><small>A01 - REV.2 · TERMINAL-01</small></div>
        </div>
        <div class="qr-tile">
          ${qrSvg()}
          <div class="qr-center"><span>TP</span></div>
          <span class="qr-corner tl"></span><span class="qr-corner tr"></span><span class="qr-corner bl"></span><span class="qr-corner br"></span>
        </div>
        <div class="qr-amt"><span class="mono">TOTAL TAGIHAN · ORDER #TP-0824</span><b class="mono">${rp(t.total)}</b></div>
      </section>

      <section class="card qris-right">
        <div class="eyebrow">[ QRIS DINAMIS OUTLET #01 ] · TRANS-ID #TP-884920</div>
        <div class="qr-pills"><span class="pill amber"><span class="dot"></span>PEMBAYARAN DIGITAL INSTAN</span><span class="pill mono">${t.cups} CUP</span></div>
        <h1 class="h-xxl">Scan QRIS<br>untuk membayar</h1>
        <p class="sub">Tunjukkan kode QRIS kepada pelanggan. Status pembayaran terverifikasi otomatis setelah pelanggan menyelesaikan pembayaran dari aplikasi e-wallet atau mobile banking.</p>
        <div class="qris-total">
          <div class="qt-top"><span class="mono">TOTAL TAGIHAN TRANSAKSI</span><span class="qt-timer mono">${ico('clock', 13)} <span id="qrisTimer">05:00</span></span></div>
          <div class="qris-big">${rp(t.total)}</div>
          <div class="qt-sub">Kedaluwarsa dalam <b id="qrisTimerTxt" class="mono">05:00</b> · satu kali scan</div>
        </div>
        <button class="btn btn-olive btn-xl w100" data-act="qris-check" ${S.qrisChecking ? 'disabled' : ''}>${S.qrisChecking ? '<span class="spinner"></span> Memverifikasi pembayaran…' : 'Cek Status Pembayaran ' + ico('arrow-right', 18)}</button>
        <div class="qris-actions">
          <button class="btn btn-ghost btn-md" data-act="go" data-to="sales-cash">${ico('cash', 15)} Bayar Tunai</button>
          <button class="btn btn-ghost btn-md" data-act="go" data-to="sales-summary">${ico('arrow-left', 14)} Ganti Metode</button>
        </div>
        <div class="qris-banks">
          <div class="mono lbl">DUKUNGAN TRANSAKSI MULTI-PENERBIT (NAPAS QRIS NASIONAL)</div>
          <div class="bank-list"><span>BCA</span><span>Mandiri</span><span>BRI</span><span>BNI</span><span>GoPay</span><span>OVO</span><span>ShopeePay</span><span>DANA</span><span>LinkAja</span></div>
        </div>
      </section>
    </div>
  `, { steps: SALES_STEPS, active: 5, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill amber"><span class="dot"></span>MENUNGGU PEMBAYARAN</span>` });
}

/* ============================================================
   SCREEN: CETAK STRUK (PROTO 8)
   ============================================================ */
function thermalReceipt(o) {
  const items = o.lines.map(l => `<div class="thr-item">
      <div class="thr-main"><b>${l.qty}× ${l.name}</b><span class="mono">${rp(l.qty * l.unit)}</span></div>
      <div class="thr-sub mono">${l.size}${l.tops.length ? ' · +' + l.tops.join(', ') : ' · TANPA TOPING TAMBAHAN'}</div>
    </div>`).join('');
  return `<div class="thermal">
    <div class="thr-head">
      <div class="thr-brand mono">=== TUAN PUCOK ===</div>
      <div class="thr-tag">SPESIALIS JUS &amp; KOCOK BUAH</div>
      <div class="mono">Outlet Lowokwaru 02 - Malang</div>
      <div class="mono">Jl. Soekarno Hatta No. 44, Malang</div>
    </div>
    <div class="rc-dash"></div>
    <div class="thr-meta mono">
      <div><span>No: #TP-0824</span><span>${o.time} WIB</span></div>
      <div><span>Kasir: Siti (Reg-01)</span><span>Tgl: ${o.date}</span></div>
      <div><span>Jenis: ${o.type === 'TAKEAWAY' ? 'Takeaway' : 'Dine-In / Meja 04'}</span><span>Shift: Pagi</span></div>
    </div>
    <div class="rc-dash"></div>
    ${items}
    <div class="rc-dash"></div>
    <div class="thr-row"><span>Subtotal Item (${o.totals.cups})</span><span>${rp(o.totals.subtotal)}</span></div>
    <div class="thr-row"><span>Pajak Restoran PB1 (0%)</span><span>Rp 0</span></div>
    <div class="thr-row"><span>Diskon Promosi</span><span>−Rp 0</span></div>
    <div class="rc-dash"></div>
    <div class="thr-total"><span>Total Tagihan:</span><span>${rp(o.totals.total)}</span></div>
    <div class="thr-row"><span>Metode Pembayaran:</span><b>${o.method}</b></div>
    <div class="thr-row"><span>Bayar Diterima:</span><span>${rp(o.received)}</span></div>
    <div class="thr-row big"><span>KEMBALIAN:</span><span>${rp(o.change)}</span></div>
    <div class="rc-dash"></div>
    <div class="thr-thanks"><b>Terima kasih atas kunjungan Anda!</b><span>Simpan struk ini sebagai bukti pembayaran sah.</span><span>Instagram: ${OUTLET.ig}</span></div>
    <div class="thr-barcode"><i></i><span class="mono">TRX*20241024*0824*58</span></div>
  </div>`;
}

function rPrint() {
  const o = S.lastOrder; if (!o) return '';
  return shell(`
    <div class="page-head compact">
      <div class="ph-left"><div class="eyebrow">FASE 7/8 · TRANSAKSI #TP-0824</div><h1 class="h-xl">Cetak struk &amp; nota transaksi</h1></div>
      <div class="head-right"><span class="pill olive"><span class="dot"></span>BT-PRINTER: CONNECTED</span><span class="pill mono">EPSON-58MM</span></div>
    </div>
    <div class="print-grid">
      <section class="card print-left">
        <div class="pl-top">
          <div class="pl-check">${ico('check', 34, 2.6)}</div>
          <div><span class="pill olive solid mono">TRANSAKSI BERHASIL</span><h2>Pembayaran berhasil diterima.</h2><p>Sistem mencatat kas masuk otomatis pada buku kasir Reg-01.</p></div>
        </div>
        <div class="pl-total">
          <div class="plt-head"><span class="mono">TOTAL TAGIHAN FINAL</span><span class="pill dark mono">${o.method}</span></div>
          <div class="plt-val">${rp(o.totals.total)}</div>
          <div class="plt-rows">
            <div><span>Metode pembayaran</span><b>${o.method === 'TUNAI' ? 'TUNAI (CASH)' : 'NON-TUNAI (QRIS)'}</b></div>
            <div><span>Dibayar / diterima</span><b class="mono">${rp(o.received)}</b></div>
            <div><span>Kembalian</span><b class="mono">${rp(o.change)}</b></div>
          </div>
        </div>
        <div class="pl-printer">
          <div class="plp-ic">${ico('printer', 22)}</div>
          <div class="plp-mid">
            <b>Sistem sedang mencetak struk &amp; nota…</b>
            <div class="meter"><i></i></div>
            <span class="mono">Koneksi printer thermal 58mm via bluetooth aktif.</span>
          </div>
        </div>
        <div class="pl-actions">
          <button class="btn btn-olive-outline btn-md" data-act="reprint">${ico('printer', 15)} Cetak Ulang Struk</button>
          <button class="btn btn-olive-outline btn-md" data-act="wa-send">${ico('chat', 15)} Kirim WhatsApp</button>
        </div>
        <button class="btn btn-olive btn-xl w100" data-act="finish-order">Selesai &amp; Tutup Transaksi ${ico('arrow-right', 18)}</button>
        <div class="pl-foot mono"><span>SPOOLER ID: PRN-EPS-09412</span><span>BUKTI TRANSAKSI OTOMATIS TERSIMPAN</span></div>
      </section>

      <section class="print-right">
        <div class="pr-lbl mono">PRATINJAU STRUK THERMAL 58MM · CETAK FISIK</div>
        <div class="paper-wrap">${thermalReceipt(o)}</div>
        <div class="pr-note mono">${ico('printer', 13)} PRN-EPS-09412 · 1 LEMBAR · COPY KASIR</div>
      </section>
    </div>
  `, { steps: SALES_STEPS, active: 6, right: `<span class="pill mono">ORDER #TP-0824</span><span class="pill olive"><span class="dot"></span>LUNAS · ${o.method}</span>` });
}

/* ============================================================
   SCREEN: TRANSAKSI SELESAI (PROTO 9)
   ============================================================ */
function rDone() {
  const o = S.lastOrder; if (!o) return '';
  const no = 'TRX-' + String(S.txns.length).padStart(3, '0');
  return shell(`
    <div class="done-wrap dark-tint">
      <div class="done-card card success">
        <div class="done-ic">${ico('check', 38, 2.6)}</div>
        <div class="eyebrow">STATUS AKHIR SISTEM · ${no}</div>
        <h1 class="display sm">Transaksi <em>selesai.</em></h1>
        <p class="lead">Seluruh tahapan SOP input penjualan telah tuntas dicatat dalam buku kas harian Tuan Pucok. Laci kasir otomatis terkunci kembali.</p>
        <div class="done-strip">
          <div><span class="mono">ID BILL</span><b class="mono">TP-20241024-${no.replace('TRX-', '')}</b></div>
          <div><span class="mono">STATUS PEMBAYARAN</span><b>LUNAS <i>[${o.method}]</i></b></div>
          <div><span class="mono">TOTAL TAGIHAN</span><b class="mono">${rp(o.totals.total)}</b></div>
          <div><span class="mono">WAKTU INPUT</span><b class="mono">14:32 WIB · ${o.type === 'TAKEAWAY' ? 'TAKEAWAY' : 'MEJA 04'}</b></div>
        </div>
        <div class="done-actions">
          <button class="btn btn-olive btn-xl" data-act="new-order">Pesanan Baru ${ico('arrow-right', 18)}</button>
          <button class="btn btn-ghost btn-lg" data-act="go" data-to="recap-report">${ico('chart', 16)} Lihat Rekap Shift</button>
          <button class="btn btn-ghost btn-lg" data-act="go" data-to="home">${ico('home', 16)} Beranda</button>
        </div>
        <div class="done-sign mono">${ico('lock', 12)} SESI KASIR SITI · REG-01 · SHIFT PAGI · ONLINE</div>
      </div>
    </div>
  `, { steps: SALES_STEPS, active: 6, right: `<span class="pill olive"><span class="dot"></span>TRANSAKSI SELESAI</span><span class="pill mono">ORDER #TP-0824</span>` });
}

/* ============================================================
   SALES ACTIONS
   ============================================================ */
Object.assign(ACTIONS, {
  'cat': el => { S.catalogCat = el.dataset.cat; render(); },
  'add': el => addToCart(el.dataset.pid, el.dataset.size),
  'inc': el => { const l = S.cart.find(x => x.uid === +el.dataset.uid); if (l && l.qty < 99) l.qty++; render(); },
  'dec': el => {
    const i = S.cart.findIndex(x => x.uid === +el.dataset.uid); if (i < 0) return;
    if (S.cart[i].qty > 1) S.cart[i].qty--; else S.cart.splice(i, 1);
    S.gateOverride = false; render();
  },
  'top': el => {
    const l = S.cart.find(x => x.uid === +el.dataset.uid); if (!l) return;
    const id = el.dataset.top; const i = l.tops.indexOf(id);
    if (i >= 0) l.tops.splice(i, 1); else l.tops.push(id);
    S.gateOverride = false; render();
  },
  'reset-cart': () => { S.cart = []; S.gateOverride = false; toast('Pesanan direset'); render(); },
  'ordertype': el => { S.orderType = el.dataset.t; render(); },
  'to-gate': () => go('sales-stock'),
  'gate-back': () => go('sales-catalog'),
  'gate-loop': () => { S.gateOverride = false; S.screen = 'sales-catalog'; render(); },
  'gate-override': () => { S.gateOverride = true; toast('Override manual aktif — konfirmasi kru dapur tercatat.'); render(); },
  'gate-continue': () => go('sales-summary'),
  'open-pay': () => { S.modal = 'paymethod'; render(); },
  'close-modal': () => { S.modal = null; render(); },
  'overlay-close': (el, e) => { if (e.target === el) { S.modal = null; render(); } },
  'pay-cash': () => { S.modal = null; S.cashDigits = ''; S.screen = 'sales-cash'; render(); },
  'pay-qris': () => { S.modal = null; S.qrisLeft = 300; S.qrisChecking = false; S.screen = 'sales-qris'; render(); },
  'cash-key': el => {
    const k = el.dataset.k;
    if (k === 'del') S.cashDigits = S.cashDigits.slice(0, -1);
    else if (S.cashDigits.length < 9) {
      if (S.cashDigits === '' && (k === '0' || k === '000')) { /* ignore */ }
      else S.cashDigits = (S.cashDigits + k).slice(0, 9);
    }
    render();
  },
  'cash-quick': el => {
    const t = cartTotals();
    if (el.dataset.mode === 'pas') S.cashDigits = String(t.total);
    else S.cashDigits = String(Math.min(999999999, cashVal() + (+el.dataset.v)));
    render();
  },
  'cash-clear': () => { S.cashDigits = ''; render(); },
  'cash-confirm': () => {
    const t = cartTotals(); const val = cashVal();
    if (val < t.total) { toast('Nominal uang tunai belum cukup.'); return; }
    finishOrder('TUNAI', val, val - t.total);
    S.screen = 'sales-print'; render();
  },
  'qris-check': () => {
    if (S.qrisChecking) return;
    S.qrisChecking = true; render();
    setTimeout(() => {
      if (S.screen !== 'sales-qris') return;
      const t = cartTotals();
      S.qrisChecking = false;
      if (!S.cart.length) { render(); return; }
      finishOrder('QRIS', t.total, 0);
      S.screen = 'sales-print'; render();
      toast('Pembayaran QRIS berhasil diverifikasi.');
    }, 1300);
  },
  'reprint': () => toast('Mengirim ulang struk ke printer thermal…'),
  'wa-send': () => toast('Struk dikirim ke WhatsApp pelanggan.'),
  'finish-order': () => { S.screen = 'sales-done'; render(); },
  'new-order': () => { S.lastOrder = null; S.cashDigits = ''; S.qrisLeft = 300; S.qrisChecking = false; S.screen = 'sales-welcome'; render(); },
});
