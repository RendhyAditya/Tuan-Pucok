/* ============================================================
   TUAN PUCOK POS — Router, render loop, shell utilities
   ============================================================ */

const RENDERERS = {
  'home': rHome,
  'sales-welcome': rWelcome,
  'sales-catalog': rCatalog,
  'sales-stock': rGate,
  'sales-summary': rSummary,
  'sales-cash': rCash,
  'sales-qris': rQris,
  'sales-print': rPrint,
  'sales-done': rDone,
  'stock-status': rStockStatus,
  'stock-change': rStockChange,
  'stock-threshold': rStockThreshold,
  'stock-notify': rStockNotify,
  'stock-owner': rStockOwner,
  'stock-sync': rStockSync,
  'stock-done': rStockDone,
  'recap-report': rRecapReport,
  'recap-correct': rRecapCorrect,
  'recap-correct-form': rRecapForm,
  'recap-correct-applied': rRecapApplied,
  'recap-check': rRecapCheck,
  'recap-cashcount': rRecapCash,
  'recap-reconcile': rRecapReconcile,
  'recap-document': rRecapDocument,
  'recap-done': rRecapDone,
};

function go(to) {
  S.modal = null; S.qrisChecking = false; S.syncing = false;
  if (qrisTimer) { clearInterval(qrisTimer); qrisTimer = null; }
  if (['sales-stock', 'sales-summary', 'sales-cash', 'sales-qris'].includes(to) && !S.cart.length) {
    toast('Keranjang masih kosong — pilih menu terlebih dahulu.'); to = 'sales-catalog';
  } else if (to === 'sales-summary' && oosLines().length && !S.gateOverride) {
    toast('Ada item yang stoknya habis — periksa kembali keranjang.'); to = 'sales-stock';
  } else if (to === 'sales-print' && !S.lastOrder) {
    to = 'sales-summary';
  } else if (to === 'sales-done' && !S.lastOrder) {
    toast('Belum ada transaksi yang selesai.'); to = 'home';
  } else if (to === 'recap-correct-form' && !S.corr) {
    to = 'recap-correct';
  } else if (to === 'recap-correct-applied' && (!S.corr || !S.corrDone)) {
    to = 'recap-correct';
  } else if (to === 'recap-cashcount' && !S.cashCounts) {
    S.cashCounts = { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 }; S.cashKeypad = '';
  } else if (to === 'stock-owner' && lowMats().length === 0) {
    toast('Stok seluruh bahan sudah aman — tidak ada pembelian yang diperlukan.'); to = 'stock-sync';
  }
  S.screen = to;
  render();
}

/* ---------------- toast ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------------- render ---------------- */
function render() {
  if (qrisTimer) { clearInterval(qrisTimer); qrisTimer = null; }
  const app = document.getElementById('app');
  if (!app) return;
  const fn = RENDERERS[S.screen] || rHome;
  app.innerHTML = fn();
  app.dataset.screen = S.screen;
  if (S.screen === 'sales-qris') startQrisTimer();
  paintMap();
}

/* ---------------- screen map drawer ---------------- */
function paintMap() {
  const drawer = document.getElementById('mapDrawer');
  const list = document.getElementById('mapList');
  const btn = document.getElementById('mapBtn');
  if (!drawer || !list) return;
  drawer.classList.toggle('open', !!S.mapOpen);
  if (btn) btn.classList.toggle('active', !!S.mapOpen);
  list.innerHTML = SCREEN_INDEX.map(g => `<div class="map-group">
      <div class="map-g-title mono">${g.group}</div>
      ${g.items.map(it => `<button class="map-item ${S.screen === it[0] ? 'cur' : ''}" data-act="map-go" data-to="${it[0]}"><span class="map-dot"></span><span>${it[1]}</span></button>`).join('')}
    </div>`).join('');
  const cur = list.querySelector('.map-item.cur');
  if (cur && drawer.classList.contains('open')) cur.scrollIntoView({ block: 'nearest' });
}

function resetDemo() {
  Object.assign(S, {
    screen: 'home', role: 'karyawan', orderType: 'TAKEAWAY', catalogCat: 'Semua', cart: [], cartSeq: 0,
    gateOverride: false, modal: null, cashDigits: '', qrisLeft: 300, qrisChecking: false, lastOrder: null, syncing: false,
    materials: clone(INITIAL_MATERIALS), mutations: clone(INITIAL_MUTATIONS), restock: null, stockSearch: '', stockFilter: 'Semua',
    buyQty: { alpukat: 6, durian: 5, cupjumbo: 50 }, buySupplier: '', buyPO: 'PO-2026-1024', notifySent: false,
    txns: clone(INITIAL_TRANSACTIONS), recapSearch: '', recapFilter: 'SEMUA', markedTrx: null, corr: null, corrDone: null,
    cashCounts: { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 }, cashKeypad: '',
    report: { format: 'PDF', alasan: '', catatan: '' }, reportSaved: null, mapOpen: false,
  });
  toast('Simulasi direset ke kondisi awal.');
  render();
}

Object.assign(ACTIONS, {
  'go': el => go(el.dataset.to),
  'map-toggle': () => { S.mapOpen = !S.mapOpen; paintMap(); },
  'map-close': () => { S.mapOpen = false; paintMap(); },
  'map-go': el => { S.mapOpen = false; go(el.dataset.to); },
  'reset-demo': () => resetDemo(),
});

/* ---------------- fit stage to viewport ---------------- */
function fit() {
  const wrap = document.getElementById('stageWrap');
  const stage = document.getElementById('stage');
  if (!wrap || !stage) return;
  const scale = Math.min(window.innerWidth / 1366, window.innerHeight / 1024);
  wrap.style.width = (1366 * scale) + 'px';
  wrap.style.height = (1024 * scale) + 'px';
  stage.style.transform = 'scale(' + scale + ')';
}

/* ---------------- delegated events ---------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACTIONS[el.dataset.act];
  if (fn) fn(el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-input]');
  if (el && INPUTS[el.dataset.input]) INPUTS[el.dataset.input](el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]');
  if (el && CHANGES[el.dataset.change]) CHANGES[el.dataset.change](el, e);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (S.modal) { S.modal = null; render(); }
  else if (S.mapOpen) { S.mapOpen = false; paintMap(); }
});
window.addEventListener('resize', fit);

fit();
render();
