/* ============================================================
   KOMPONEN STATE INTERAKTIF + WIREFLOW STATEFUL (CHANGE_TO / NAVIGATE / AUTO-TIMEOUT)
   Setiap layar yang punya beberapa kondisi dibangun sebagai Component Set (variant):
   state = "State=<key>". Frame utama memakai instance state default; interaksi di dalam
   master komponen diwariskan ke instance sehingga Present terasa seperti aplikasi asli.
   ============================================================ */
let statePage = null;
initBaskets();

function checkoutKeys() {
  return BASKET_ORDER.filter(function (k) { return BASKETS[k].nLines > 0; });
}

function catalogStates() {
  const out = [], seen = {};
  const add = function (key, basket, tab) {
    if (seen[key]) return;
    seen[key] = true;
    out.push({ key: key, build: function (f) { sCatalog(f, { basket: basket, tab: tab }); } });
  };
  BASKET_ORDER.forEach(function (k) { add('cat-' + k, k, 'Semua'); });
  ['c', 'e'].forEach(function (k) {
    const pre = k === 'c' ? 'tabc-' : 'tabe-';
    TAB_CATS.forEach(function (t) { add(pre + TAB_SLUG[t], k, t); });
  });
  return out;
}

function gateStates() {
  const out = [];
  checkoutKeys().forEach(function (k) {
    const b = BASKETS[k];
    if (b.oos) {
      out.push({ key: k + '|B', build: function (f) { sGate(f, { basket: k, mode: 'B' }); } });
      out.push({ key: k + '|A-ov', build: function (f) { sGate(f, { basket: k, mode: 'A-ov' }); } });
    } else {
      out.push({ key: k + '|A', build: function (f) { sGate(f, { basket: k, mode: 'A' }); } });
    }
  });
  return out;
}

function summaryStates(override) {
  const out = [];
  checkoutKeys().forEach(function (k) {
    if (!!BASKETS[k].oos !== !!override) return;
    out.push({ key: k, build: function (f) { sSummary(f, { basket: k, override: !!override }); } });
    out.push({ key: k + '|modal', build: function (f) { sSummary(f, { basket: k, override: !!override, modal: true }); } });
  });
  return out;
}

function cashStates() {
  const out = [];
  checkoutKeys().forEach(function (k) {
    cashAmountsFor(BASKETS[k].total).forEach(function (a) {
      out.push({ key: cashStateKey(k, a), build: function (f) { sCash(f, { basket: k, amount: a }); } });
    });
  });
  return out;
}

function qrisStates() {
  const out = [];
  checkoutKeys().forEach(function (k) {
    out.push({ key: 'q-' + k + '-waiting', build: function (f) { sQris(f, { basket: k, verifying: false }); } });
    out.push({ key: 'q-' + k + '-verifying', build: function (f) { sQris(f, { basket: k, verifying: true }); } });
  });
  return out;
}

const STATE_SETS = [
  {
    key: 'catalog', title: 'Layar 02 · Katalog & Pesanan (keranjang, tab kategori)',
    defaultKey: 'cat-c', states: catalogStates(),
  },
  {
    key: 'gate', title: 'Layar 03 · Cek Stok (Gate — State A / State B / Override)',
    defaultKey: 'c|B', states: gateStates(),
  },
  {
    key: 'summary', title: 'Layar 04 · Ringkasan Pesanan & Modal Metode Pembayaran',
    defaultKey: 'a', states: summaryStates(false),
  },
  {
    key: 'summary-ov', title: 'Layar 04 · Ringkasan Pesanan — Override Manual Aktif',
    defaultKey: 'c', states: summaryStates(true),
  },
  {
    key: 'cash', title: 'Layar 05 · Pembayaran Tunai (nominal, keypad, kembalian)',
    defaultKey: cashStateKey('c', 0), states: cashStates(),
  },
  {
    key: 'qris', title: 'Layar 06 · Pembayaran QRIS (menunggu → memverifikasi)',
    defaultKey: 'q-c-waiting', states: qrisStates(),
  },
  {
    key: 'stock-status', title: 'Layar 09 · Status Stok (filter kategori; peringatan menipis/habis dapat diklik)',
    states: [
      { key: 'semua', build: function (f) { sStockStatus(f, 'Semua'); } },
      { key: 'buah', build: function (f) { sStockStatus(f, 'Buah'); } },
      { key: 'bubuk', build: function (f) { sStockStatus(f, 'Bubuk & Topping'); } },
      { key: 'kemasan', build: function (f) { sStockStatus(f, 'Kemasan (Cup)'); } },
    ],
  },
  {
    key: 'stock-owner', title: 'Layar 12 · Pembelian Bahan Owner (supplier → tombol aktif)',
    states: [
      { key: 'unselected', build: function (f) { sStockOwner(f, { selected: false }); } },
      { key: 'selected', build: function (f) { sStockOwner(f, { selected: true }); } },
    ],
  },
  {
    key: 'stock-sync', title: 'Layar 13 · Update Database Stok (simpan → menyinkronkan)',
    states: [
      { key: 'ready', build: function (f) { sStockSync(f, { syncing: false }); } },
      { key: 'syncing', build: function (f) { sStockSync(f, { syncing: true }); } },
    ],
  },
  {
    key: 'recap-report', title: 'Layar 15 · Rekap Transaksi (filter metode)',
    states: [
      { key: 'semua', build: function (f) { sRecapReport(f, 'SEMUA'); } },
      { key: 'tunai', build: function (f) { sRecapReport(f, 'TUNAI'); } },
      { key: 'qris', build: function (f) { sRecapReport(f, 'QRIS'); } },
    ],
  },
  {
    key: 'recap-correct', title: 'Layar 16 · Cek Koreksi Transaksi (tandai / tidak ada salah)',
    states: [
      { key: 'marked', build: function (f) { sRecapCorrect(f, { none: false }); } },
      { key: 'none', build: function (f) { sRecapCorrect(f, { none: true }); } },
    ],
  },
  {
    key: 'recap-form', title: 'Layar 17 · Form Koreksi + Modal Persetujuan Owner',
    states: [
      { key: 'unchecked', build: function (f) { sRecapForm(f, {}); } },
      { key: 'checked', build: function (f) { sRecapForm(f, { checked: true }); } },
      { key: 'modal', build: function (f) { sRecapForm(f, { checked: true, modal: true }); } },
      { key: 'rejected', build: function (f) { sRecapForm(f, { rejected: true }); } },
      { key: 'rejected-checked', build: function (f) { sRecapForm(f, { checked: true, rejected: true }); } },
    ],
  },
  {
    key: 'recap-cash', title: 'Layar 20 · Hitung Kas Fisik (keypad + status selisih)',
    states: RECAP_AMOUNTS.map(function (a) { return { key: recapCashKey(a), build: function (f) { sRecapCash(f, a); } }; }),
  },
  {
    key: 'recap-reconcile', title: 'Layar 21 · Rekonsiliasi Kas Akhir (seimbang / selisih)',
    states: [
      { key: 'balanced', build: function (f) { sRecapReconcile(f, RECAP_KAS); } },
      { key: 'recon-100000', build: function (f) { sRecapReconcile(f, 100000); } },
      { key: 'recon-200000', build: function (f) { sRecapReconcile(f, 200000); } },
      { key: 'recon-300000', build: function (f) { sRecapReconcile(f, 300000); } },
    ],
  },
  {
    key: 'recap-document', title: 'Layar 22 · Laporan Penutupan Shift (format PDF / XLSX)',
    states: [
      { key: 'pdf', build: function (f) { sRecapDocument(f, { xlsx: false }); } },
      { key: 'xlsx', build: function (f) { sRecapDocument(f, { xlsx: true }); } },
    ],
  },
];

function buildStateSet(spec) {
  const comps = [];
  for (let i = 0; i < spec.states.length; i++) {
    const st = spec.states[i];
    const comp = figma.createComponent();
    comp.name = 'State=' + st.key;
    comp.resize(W, H);
    comp.fills = [solid(C.paper)];
    comp.strokes = [];
    comp.clipsContent = true;
    comp.cornerRadius = 0;
    comp.x = 0; comp.y = 0;
    if (comp.parent !== statePage) statePage.appendChild(comp);
    glow(comp, 1202, -102, 900, 420, C.o400, 0.16);
    glow(comp, -82, 1106, 700, 420, C.o500, 0.13);
    st.build(comp);
    comps.push(comp);
  }
  const set = figma.combineAsVariants(comps, statePage);
  set.name = spec.title;
  const defKey = spec.defaultKey || spec.states[0].key;
  const rec = { title: spec.title, set: set, states: {}, order: [], defaultKey: defKey };
  comps.forEach(function (c, i) { rec.states[spec.states[i].key] = c; rec.order.push(spec.states[i].key); });
  if (!rec.states[defKey]) throw new Error('defaultKey tidak ada di set ' + spec.key + ': ' + defKey);
  SETS[spec.key] = rec;
  return set;
}

function stateInstance(setKey, stateKey) {
  const s = SETS[setKey];
  if (!s) throw new Error('set state tidak dikenal: ' + setKey);
  const k = stateKey || s.defaultKey;
  const comp = s.states[k];
  if (!comp) throw new Error('state tidak dikenal: ' + setKey + '/' + k);
  const inst = comp.createInstance();
  inst.name = 'State · ' + s.title + ' [' + k + ']';
  return inst;
}

/* set pemilik node: hanya node di dalam master komponen yang sah memakai CHANGE_TO */
function ownerSetOf(node) {
  let p = node;
  while (p) {
    if (p.type === 'COMPONENT') {
      const par = p.parent;
      return par && par.type === 'COMPONENT_SET' ? par.id : null;
    }
    p = p.parent;
  }
  return null;
}

function transitionFor(spec, isChange) {
  if (spec.soft) return { type: 'DISSOLVE', easing: { type: 'EASE_IN_AND_OUT' }, duration: 0.18 };
  if (isChange) return { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.2 };
  return { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.25 };
}

function reactionFor(spec) {
  let action;
  if (spec.change) {
    const s = SETS[spec.change];
    if (!s) throw new Error('set state tidak dikenal: ' + spec.change);
    const dest = s.states[spec.state];
    if (!dest) throw new Error('state tidak dikenal: ' + spec.change + '/' + spec.state);
    action = { type: 'NODE', destinationId: dest.id, navigation: 'CHANGE_TO', transition: transitionFor(spec, true) };
  } else {
    const dest = typeof spec.nav === 'number' ? APP_FRAMES[spec.nav] : FRAME_KEYS[spec.nav];
    if (!dest) throw new Error('tujuan tidak dikenal: ' + spec.nav);
    action = {
      type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE',
      transition: transitionFor(spec, false),
      preserveScrollPosition: false,
      resetInteractiveComponents: spec.reset !== false,
    };
  }
  const trigger = spec.delay ? { type: 'AFTER_TIMEOUT', timeout: spec.delay } : { type: 'ON_CLICK' };
  return { trigger: trigger, action: action, actions: [action] };
}

async function wireInteractive() {
  const missing = [];
  let linked = 0, skipped = 0;
  for (let i = 0; i < PENDING_LINKS.length; i++) {
    const p = PENDING_LINKS[i];
    const lbl = ((p.node && p.node.name) || '?') + ' → ' + (p.spec.change ? 'chg ' + p.spec.change + '/' + p.spec.state : 'nav ' + p.spec.nav);
    try {
      if (p.spec.change) {
        const s = SETS[p.spec.change];
        if (!s) throw new Error('set state tidak dikenal: ' + p.spec.change);
        // frame statis (bukan instance) tidak boleh memakai CHANGE_TO → biarkan sebagai tampilan statis
        if (ownerSetOf(p.node) !== s.set.id) { skipped++; continue; }
      }
      await p.node.setReactionsAsync([reactionFor(p.spec)]);
      linked++;
    } catch (err) {
      missing.push(lbl + ' · ' + ((err && err.message) || err));
    }
  }
  if (missing.length) console.warn('prototipe: ' + missing.length + ' tautan gagal', missing);
  return { linked: linked, skipped: skipped, total: PENDING_LINKS.length, missing: missing };
}

/* ============================================================
   BOOT — 26 layar utama (0–25) + frame cabang per keranjang (dibangun setelah data keranjang siap)
   ============================================================ */
const MAIN_DEFS = [
  { name: '00 · Beranda — Hub Modul', key: 'home', build: sHome },
  { name: '01 · Layar Sambutan', key: 'welcome', build: sWelcome },
  { name: '02 · Katalog & Pesanan', key: 'catalog', set: 'catalog' },
  { name: '03 · Cek Stok (Gate) — Stok Habis', key: 'gate-B-c', set: 'gate', state: 'c|B' },
  { name: '04 · Ringkasan & Struk', key: 'sum-a', set: 'summary', state: 'a' },
  { name: '04b · Modal Metode Pembayaran', key: 'summary-modal', build: function (f) { sSummary(f, { basket: 'c', override: true, modal: true, staticClose: true }); } },
  { name: '05 · Pembayaran Tunai', key: 'cash-c', set: 'cash', state: cashStateKey('c', 0) },
  { name: '06 · Pembayaran QRIS', key: 'qris-c', set: 'qris', state: 'q-c-waiting' },
  { name: '07 · Cetak Struk', key: 'print-c-100000', build: function (f) { sPrint(f, { basket: 'c', method: 'TUNAI', paid: 100000, change: 60000 }); } },
  { name: '08 · Transaksi Selesai', key: 'done-40000-TUNAI', build: function (f) { sDone(f, { total: 40000, method: 'TUNAI' }); } },
  { name: '09 · Status Stok & Bahan Baku', key: 'stock-status', set: 'stock-status' },
  { name: '10 · Cek Batas Minimum', key: 'stock-threshold', build: sStockThreshold },
  { name: '11 · Notifikasi Stok ke Owner', key: 'stock-notify', build: sStockNotify },
  { name: '12 · Pembelian Bahan (Owner)', key: 'stock-owner', set: 'stock-owner' },
  { name: '13 · Update Database Stok', key: 'stock-sync', set: 'stock-sync' },
  { name: '14 · Manajemen Stok Selesai', key: 'stock-done', build: sStockDone },
  { name: '15 · Rekap Transaksi', key: 'recap-report', set: 'recap-report' },
  { name: '16 · Cek Koreksi Transaksi', key: 'recap-correct', set: 'recap-correct' },
  { name: '17 · Form Koreksi Transaksi', key: 'recap-form', set: 'recap-form' },
  { name: '17b · Modal Persetujuan Owner', key: 'recap-modal', build: function (f) { sRecapForm(f, { checked: true, modal: true, staticModal: true }); } },
  { name: '18 · Koreksi Diterapkan', key: 'recap-applied', build: sRecapApplied },
  { name: '19 · Pengecekan Akhir Shift', key: 'recap-check', build: sRecapCheck },
  { name: '20 · Hitung Kas Fisik', key: 'recap-cash', set: 'recap-cash' },
  { name: '21 · Rekonsiliasi Kas Akhir', key: 'recap-reconcile', set: 'recap-reconcile' },
  { name: '22 · Laporan Penutupan Shift', key: 'recap-document', set: 'recap-document' },
  { name: '23 · Laporan Tersimpan', key: 'recap-done', build: function (f) { sRecapDone(f, 'pdf'); } },
];

function branchScreenDefs() {
  const out = [];
  const co = checkoutKeys();
  const taken = {};
  MAIN_DEFS.forEach(function (d) { if (d.key) taken[d.key] = true; });
  // 1) gate per keranjang (state B pertama jadi frame utama 03)
  co.forEach(function (k) {
    const b = BASKETS[k];
    if (b.oos) {
      if (!taken['gate-B-' + k]) out.push({ name: '03b · Cek Stok — ' + b.label + ' · State B (Ada Habis)', key: 'gate-B-' + k, set: 'gate', state: k + '|B' });
    } else {
      out.push({ name: '03a · Cek Stok — ' + b.label + ' · State A', key: 'gate-A-' + k, set: 'gate', state: k + '|A' });
    }
  });
  // 2) ringkasan per keranjang (state ringkasan 'a' pertama jadi frame utama 04)
  co.forEach(function (k) {
    const b = BASKETS[k];
    if (b.oos) out.push({ name: '04c · Ringkasan — ' + b.label + ' · Override Manual', key: 'sumov-' + k, set: 'summary-ov', state: k });
    else if (!taken['sum-' + k]) out.push({ name: '04a · Ringkasan — ' + b.label, key: 'sum-' + k, set: 'summary', state: k });
  });
  // 3) tunai & QRIS per keranjang (c jadi frame utama 05 / 06)
  co.forEach(function (k) {
    const b = BASKETS[k];
    if (!taken['cash-' + k]) out.push({ name: '05a · Pembayaran Tunai — ' + b.label, key: 'cash-' + k, set: 'cash', state: cashStateKey(k, 0) });
  });
  co.forEach(function (k) {
    const b = BASKETS[k];
    if (!taken['qris-' + k]) out.push({ name: '06a · Pembayaran QRIS — ' + b.label, key: 'qris-' + k, set: 'qris', state: 'q-' + k + '-waiting' });
  });
  // 4) cetak struk per keranjang (tunai: tiap nominal cukup yang bisa dikonfirmasi + QRIS)
  co.forEach(function (k) {
    const b = BASKETS[k];
    cashPrintKeys(b.total).forEach(function (a) {
      const key = 'print-' + k + '-' + a;
      if (key === 'print-c-100000') return; // sudah jadi frame utama 07
      out.push({ name: '07 · Cetak Struk — ' + b.label + ' · Tunai ' + fmt(a), key: key, build: function (f) { sPrint(f, { basket: k, method: 'TUNAI', paid: a, change: a - b.total }); } });
    });
    out.push({ name: '07 · Cetak Struk — ' + b.label + ' · QRIS', key: 'print-' + k + '-qris', build: function (f) { sPrint(f, { basket: k, method: 'QRIS', paid: b.total, change: 0 }); } });
  });
  // 5) transaksi selesai per total (tunai & QRIS)
  ALL_TOTALS.forEach(function (T) {
    ['TUNAI', 'QRIS'].forEach(function (m) {
      const key = 'done-' + T + '-' + m;
      if (key === 'done-40000-TUNAI') return; // sudah jadi frame utama 08
      out.push({ name: '08 · Transaksi Selesai — ' + fmt(T) + ' · ' + m, key: key, build: function (f) { sDone(f, { total: T, method: m }); } });
    });
  });
  // 6) cabang rekap
  out.push({ name: '21a · Rekonsiliasi — Kas Fisik Rp 100.000 (Kurang Rp 149.000)', key: 'recon-100000', set: 'recap-reconcile', state: 'recon-100000' });
  out.push({ name: '21b · Rekonsiliasi — Kas Fisik Rp 200.000 (Kurang Rp 49.000)', key: 'recon-200000', set: 'recap-reconcile', state: 'recon-200000' });
  out.push({ name: '21c · Rekonsiliasi — Kas Fisik Rp 300.000 (Lebih Rp 51.000)', key: 'recon-300000', set: 'recap-reconcile', state: 'recon-300000' });
  out.push({ name: '22b · Laporan Tersimpan (XLSX)', key: 'recap-done-xlsx', build: function (f) { sRecapDone(f, 'xlsx'); } });
  return out;
}

const SCREEN_DEFS = MAIN_DEFS.concat(branchScreenDefs());

async function main() {
  let stage = 'muat font';
  try {
    await bootFonts();
    stage = 'Color Styles';
    bootColorStyles();
    stage = 'Text Styles';
    bootTextStyles();

    stage = 'buat halaman';
    statePage = figma.createPage();
    statePage.name = 'Komponen — State Interaktif (Tuan Pucok)';
    const page = figma.createPage();
    page.name = 'Hi-Fi — Tuan Pucok (Olive)';

    // 1) komponen state (variant set) di halaman komponen
    await figma.setCurrentPageAsync(statePage);
    statePage.backgrounds = [solid(C.backdrop)];
    let cursorY = 0;
    for (let i = 0; i < STATE_SETS.length; i++) {
      const spec = STATE_SETS[i];
      stage = 'komponen ' + spec.key;
      const set = buildStateSet(spec);
      set.x = 0; set.y = cursorY;
      cursorY += set.height + 260;
    }

    // 2) frame layar utama di halaman Hi-Fi
    stage = 'buat halaman Hi-Fi';
    await figma.setCurrentPageAsync(page);
    page.backgrounds = [solid(C.backdrop)];
    for (let i = 0; i < SCREEN_DEFS.length; i++) {
      const d = SCREEN_DEFS[i];
      stage = 'layar ' + d.name;
      const fr = newAppFrame(page, d.name, i % 3, Math.floor(i / 3));
      if (d.set) {
        const inst = stateInstance(d.set, d.state);
        fr.appendChild(inst);
        inst.x = 0; inst.y = 0;
      } else {
        d.build(fr);
      }
      APP_FRAMES.push(fr);
      if (d.key) FRAME_KEYS[d.key] = fr;
    }

    // 3) ikat text style & color style (sebagian node antrean adalah node ukur-bantu yang sudah di-remove → try/catch per node)
    stage = 'ikat Text Style';
    for (let i = 0; i < PENDING_TEXT.length; i += 40) {
      await Promise.all(PENDING_TEXT.slice(i, i + 40).map(async function (p) {
        try { await p.node.setTextStyleIdAsync(p.styleId); } catch (e) { /* node ukur-bantu / sudah dihapus */ }
      }));
    }
    stage = 'ikat Color Style';
    for (let i = 0; i < PENDING_FILLS.length; i += 40) {
      await Promise.all(PENDING_FILLS.slice(i, i + 40).map(async function (p) {
        try { await p.node.setFillStyleIdAsync(p.styleId); } catch (e) { /* node ukur-bantu / sudah dihapus */ }
      }));
    }

    // 4) sambungkan prototipe (CHANGE_TO antar state + NAVIGATE antar layar + AFTER_TIMEOUT)
    stage = 'wireflow prototipe';
    const wired = await wireInteractive();

    stage = 'zoom ke layar';
    await figma.setCurrentPageAsync(page);
    page.flowStartingPoints = [{ nodeId: APP_FRAMES[0].id, name: 'Tuan Pucok — Mulai di Beranda' }];
    figma.viewport.scrollAndZoomIntoView([APP_FRAMES[0]]);
    let msg = 'Hi-Fi Tuan Pucok selesai: ' + APP_FRAMES.length + ' layar · ' + STATE_SETS.length + ' set komponen interaktif · ' + Object.keys(SETS.catalog.states).length + ' varian katalog · ' + wired.linked + ' tautan prototipe ✓ — buka tab Prototype lalu Present untuk mencoba alurnya';
    if (wired.missing.length) msg += ' (' + wired.missing.length + ' tautan gagal — cek console)';
    figma.notify(msg, { timeout: 12000 });
  } catch (err) {
    const stack = String((err && err.stack) || '').split('\n').slice(0, 3).join(' ');
    figma.notify('Generator gagal di ' + stage + ': ' + ((err && err.message) || err) + ' ' + stack, { error: true, timeout: 15000 });
    console.error(err);
  } finally {
    figma.closePlugin();
  }
}

main();
