/* ============================================================
   INFRASTRUKTUR PROTOTIPE INTERAKTIF (stateful + bercabang)
   Model data mengikuti website prototipe (assets/js/data.js):
   9 menu × 2 ukuran, topping +2.000, keranjang per kombinasi baris.
   ============================================================ */
const PENDING_LINKS = [];
const SETS = {};
const APP_FRAMES = [];
const FRAME_KEYS = {};

function act(node, spec) { if (node && spec) PENDING_LINKS.push({ node: node, spec: spec }); return node; }
function chg(setKey, stateKey, o) { return Object.assign({ change: setKey, state: stateKey }, o || {}); }
function navTo(ref, o) { return Object.assign({ nav: ref }, o || {}); }

function nearestFrom(list, n) {
  let best = list[0], bd = Infinity;
  list.forEach(function (a) {
    const d = Math.abs(a - n);
    if (d < bd - 1e-9 || (Math.abs(d - bd) < 1e-9 && a > best)) { bd = d; best = a; }
  });
  return best;
}
function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function changeBreakdown(n) {
  const D = [[100000, 'lembar'], [50000, 'lembar'], [20000, 'lembar'], [10000, 'lembar'], [5000, 'lembar'], [2000, 'koin'], [1000, 'koin']];
  const out = [];
  D.forEach(function (d) {
    const q = Math.floor(n / d[0]);
    if (q > 0) { out.push({ q: q, label: fmt(d[0]), unit: d[1], sub: fmt(q * d[0]) }); n -= q * d[0]; }
  });
  return out;
}
function greedyCounts(n, denoms) {
  const out = {};
  denoms.forEach(function (d) { out[d] = Math.floor(n / d); n -= out[d] * d; });
  return out;
}

/* ---------- CHROME bersama: header & stepbar = 1 master komponen, tiap layar cukup 1 instance ---------- */
const CHROME_MASTERS = {};
let CHROME_Y = -520;
function chromeMaster(kind, key, w, h, build) {
  const id = kind + '|' + key;
  if (!CHROME_MASTERS[id]) {
    const comp = figma.createComponent();
    comp.name = kind === 'hdr' ? 'Chrome · Header (semua layar)' : 'Chrome · Stepbar — ' + key;
    comp.resize(w, h);
    comp.fills = [];
    comp.strokes = [];
    comp.clipsContent = false;
    comp.cornerRadius = 0;
    if (statePage && comp.parent !== statePage) statePage.appendChild(comp);
    comp.x = 0; comp.y = CHROME_Y;
    CHROME_Y -= (h + 90);
    build(comp);
    CHROME_MASTERS[id] = comp;
  }
  return CHROME_MASTERS[id];
}
function headerBar(f) {
  const m = chromeMaster('hdr', 'main', W, HDR_H, function (c) { headerBarRaw(c); });
  const inst = m.createInstance();
  inst.name = 'Header';
  inst.x = 0; inst.y = 0;
  f.appendChild(inst);
  return inst;
}
function stepbar(f, steps, activeN, right) {
  const key = steps.map(function (s) { return s.n + '.' + s.label; }).join('>') + ' | ' + activeN + ' | ' + JSON.stringify(right || []);
  const m = chromeMaster('step', key, W, STEP_H, function (c) { stepbarRaw(c, steps, activeN, right); });
  const inst = m.createInstance();
  inst.name = 'Stepbar';
  inst.x = 0; inst.y = HDR_H;
  f.appendChild(inst);
  return inst;
}

/* ---------- kategori tab katalog (slug untuk kunci state) ---------- */
const TAB_SLUG = { 'Mangga Series': 'mangga', 'Strawberry Kocok': 'strawberry', 'Tuan (Alpukat Mix)': 'tuan', 'Durian Kocok': 'durian', 'Alpukat Kocok': 'alpukat' };
const TAB_CATS = ['Mangga Series', 'Strawberry Kocok', 'Tuan (Alpukat Mix)', 'Durian Kocok', 'Alpukat Kocok'];
const CAT_OF = { 'mg-keju': 'Mangga Series', 'mg-oreo': 'Mangga Series', 'mg-milo': 'Mangga Series', 'mg-yakult': 'Mangga Series', 'sb-orig': 'Strawberry Kocok', 'sb-oreo': 'Strawberry Kocok', 'tn-mix': 'Tuan (Alpukat Mix)', 'dr-orig': 'Durian Kocok', 'ap-orig': 'Alpukat Kocok' };

/* ---------- MODEL KERANJANG (mirror assets/js/data.js + core.js) ---------- */
const TOPPINGS = ['Keju', 'Coklat', 'Oreo'];
const TOP_HARGA = 2000;
const SIZE_KEYS = ['kecil', 'jumbo'];
const PROD = {};
const BASKETS = {};
const BASKET_ORDER = [];
const BASKET_MAP = {};
let ALL_TOTALS = [];
let BASKET_READY = false;

function mkLine(pid, size, qty, tops) {
  const p = PROD[pid], si = size === 'jumbo' ? 1 : 0, tp = tops || [];
  const base = p.price[si];
  return {
    pid: pid, size: size, qty: qty, tops: tp.slice(),
    name: p.name, series: p.series, sku: p.sku[si], sizeLabel: si ? 'Jumbo' : 'Kecil', sizeUp: si ? 'JUMBO' : 'KECIL',
    unit: base + tp.length * TOP_HARGA, base: base,
    emoji: p.emoji, emoji2: p.emoji2, accent: p.accent, stock: p.stock, oos: p.stock <= 0,
  };
}
function sigOf(lines) {
  return lines.map(function (l) {
    const tp = l.tops && l.tops.length ? l.tops.slice().sort().join('+') : '-';
    return l.pid + ':' + l.size + ':' + l.qty + ':' + tp;
  }).sort().join('|');
}
/* urutan def: keranjang yang lebih dulu menang bila tanda-tangannya sama */
const BASKET_DEFS = [
  ['e', []],
  ['m1', [['mg-keju', 'kecil', 1]]],
  ['m2', [['mg-keju', 'kecil', 2]]],
  ['m2a', [['ap-orig', 'jumbo', 1], ['mg-keju', 'kecil', 2]]],
  ['a', [['ap-orig', 'jumbo', 1, ['Keju']], ['mg-keju', 'kecil', 2]]],
  ['c', [['dr-orig', 'jumbo', 1], ['ap-orig', 'jumbo', 1, ['Keju']], ['mg-keju', 'kecil', 2]]],
  ['cnk', [['dr-orig', 'jumbo', 1], ['ap-orig', 'jumbo', 1], ['mg-keju', 'kecil', 2]]],
];
function initBaskets() {
  if (BASKET_READY) return;
  BASKET_READY = true;
  PRODUCTS.forEach(function (p) { PROD[p.id] = p; });
  const defs = BASKET_DEFS.slice();
  PRODUCTS.forEach(function (p) {
    SIZE_KEYS.forEach(function (sz) { defs.push(['s-' + p.id + '-' + sz, [[p.id, sz, 1]]]); });
  });
  const seenTotal = {};
  defs.forEach(function (d) {
    const lines = d[1].map(function (a) { return mkLine(a[0], a[1], a[2], a[3] || []); });
    const sig = sigOf(lines);
    if (BASKET_MAP[sig]) return;
    const b = { key: d[0], lines: lines, sig: sig, total: 0, cups: 0, nLines: lines.length, oos: false, oosLines: [], label: '' };
    lines.forEach(function (l) { b.total += l.unit * l.qty; b.cups += l.qty; if (l.oos) { b.oos = true; b.oosLines.push(l); } });
    b.label = lines.length === 1
      ? (lines[0].name + ' ' + lines[0].sizeLabel + (lines[0].qty > 1 ? ' ×' + lines[0].qty : ''))
      : ('Paket ' + b.cups + ' cup · Rp ' + fmtNum(b.total));
    BASKETS[b.key] = b; BASKET_ORDER.push(b.key); BASKET_MAP[sig] = b.key;
    if (lines.length && !seenTotal[b.total]) { seenTotal[b.total] = true; ALL_TOTALS.push(b.total); }
  });
  ALL_TOTALS.sort(function (a, b) { return a - b; });
}
function bsk(key) { return BASKETS[key] || BASKETS.e; }
function basketsWithTotal(total) { return BASKET_ORDER.filter(function (k) { return BASKETS[k].total === total; }); }

/* tap tombol ukuran di katalog: tambah ke keranjang bila hasilnya ada di skenario;
   bila tidak, ganti pesanan dengan 1 item menu+ukuran itu (semua 18 kombinasi tersedia) */
function tapTarget(key, pid, size) {
  const b = bsk(key);
  const lines = b.lines.map(function (l) { return { pid: l.pid, size: l.size, qty: l.qty, tops: l.tops.slice() }; });
  let hit = -1;
  for (let i = 0; i < lines.length; i++) if (lines[i].pid === pid && lines[i].size === size && lines[i].tops.length === 0) { hit = i; break; }
  if (hit >= 0) lines[hit].qty += 1; else lines.push({ pid: pid, size: size, qty: 1, tops: [] });
  const k1 = BASKET_MAP[sigOf(lines)];
  if (k1) return k1;
  const k2 = BASKET_MAP[sigOf([{ pid: pid, size: size, qty: 1, tops: [] }])];
  return k2 || null;
}
function qtyTarget(key, idx, delta) {
  const b = bsk(key);
  const lines = b.lines.map(function (l) { return { pid: l.pid, size: l.size, qty: l.qty, tops: l.tops.slice() }; });
  lines[idx].qty += delta;
  return BASKET_MAP[sigOf(lines.filter(function (l) { return l.qty > 0; }))] || null;
}
function topTarget(key, idx, tp) {
  const b = bsk(key);
  const lines = b.lines.map(function (l) { return { pid: l.pid, size: l.size, qty: l.qty, tops: l.tops.slice() }; });
  const i = lines[idx].tops.indexOf(tp);
  if (i >= 0) lines[idx].tops.splice(i, 1); else lines[idx].tops.push(tp);
  return BASKET_MAP[sigOf(lines)] || null;
}

/* ---------- nominal pembayaran tunai per total tagihan (state tunai = per keranjang) ---------- */
const CASH_FULL = [0, 10000, 20000, 30000, 40000, 50000, 100000, 150000, 200000];
function cashAmountsFor(total) { return total === 40000 ? CASH_FULL.slice() : [0, total, 50000, 100000]; }
function cashStateKey(bkKey, v) { return bkKey + '|v' + v; }
function cashNearestFor(total, n) { return nearestFrom(cashAmountsFor(total), n); }
function cashAddFor(total, v, d) { return cashNearestFor(total, Math.min(200000, v + d)); }
function cashDigitFor(total, v, k) {
  if (v === 0) { if (k === '0' || k === '000') return 0; return cashNearestFor(total, parseInt(k, 10) * 10000); }
  let nv;
  if (k === '000') nv = v * 1000;
  else if (k === '0') nv = v * 10;
  else nv = v + parseInt(k, 10) * 10000;
  if (nv > 200000) nv = 200000;
  return cashNearestFor(total, nv);
}
function cashDelFor(total, v) { const s = String(v); return cashNearestFor(total, parseInt(s.length > 1 ? s.slice(0, -1) : '0', 10) || 0); }
function cashPrintKeys(total) { return cashAmountsFor(total).filter(function (a) { return a >= total; }); }

/* ---------- state hitung kas fisik ---------- */
const RECAP_KAS = 249000;
const RECAP_AMOUNTS = [0, 100000, 200000, 249000, 300000];
const RECAP_DENOMS = [100000, 50000, 20000, 10000, 5000, 2000];
function recapCashKey(v) { return 'v' + v; }
function recapCashNearest(n) { return nearestFrom(RECAP_AMOUNTS, n); }
function recapCashDigit(v, k) {
  if (v === 0) { if (k === '0' || k === '000') return 0; return recapCashNearest(Math.min(300000, parseInt(k, 10) * 100000)); }
  let nv;
  if (k === '000') nv = v * 1000;
  else if (k === '0') nv = v * 10;
  else nv = v + parseInt(k, 10) * 100000;
  if (nv > 300000) nv = 300000;
  return recapCashNearest(nv);
}
function recapCashDel(v) { const s = String(v); return recapCashNearest(parseInt(s.length > 1 ? s.slice(0, -1) : '0', 10) || 0); }
