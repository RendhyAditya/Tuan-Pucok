/* Mock minimal API Figma untuk memvalidasi figma-plugin/code.js tanpa Figma Desktop.
   Menjalankan generator penuh lalu memeriksa integritas graf prototipe. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SRC_PATH = path.join(ROOT, 'figma-plugin', 'code.js');
let src = fs.readFileSync(SRC_PATH, 'utf8');

let ID = 0;
const registry = {};
const doc = { id: 'DOC', type: 'DOCUMENT', children: [], parent: null };
const pages = [];
let currentPage = null;
const notifications = [];
const calls = { createInstance: 0, combineAsVariants: 0, createComponent: 0, reactionSets: 0, textStyleSets: 0, fillStyleSets: 0 };

class MockNode {
  constructor(type) {
    ID += 1;
    this.id = 'N' + ID;
    registry[this.id] = this;
    this.type = type;
    this.name = type;
    this.parent = null;
    this.children = [];
    this.x = 0; this.y = 0; this._w = 100; this._h = 100;
    this.reactions = [];
    this.removed = false;
    this.fills = []; this.strokes = [];
    this._text = '';
    this.fontName = { family: 'Inter', style: 'Regular' };
    this.fontSize = 14;
    this.lineHeight = { unit: 'PERCENT', value: 140 };
    this.letterSpacing = { unit: 'PIXELS', value: 0 };
    this.textAutoResize = 'WIDTH_AND_HEIGHT';
    this.mainComponent = null;
  }
  _measure() {
    const size = this.fontSize || 14;
    const str = String(this._text || '');
    const fam = (this.fontName && this.fontName.family) || 'Inter';
    let k = 0.54;
    if (/Mono/i.test(fam)) k = 0.61;
    else if (/Fraunces|Georgia/i.test(fam)) k = 0.5;
    const ls = (this.letterSpacing && this.letterSpacing.value) || 0;
    const lhPct = (this.lineHeight && this.lineHeight.value) || 140;
    const lineH = size * lhPct / 100;
    const paras = str.split('\n');
    let maxW = 0;
    paras.forEach(p => { const pw = p.length * size * k + Math.max(0, p.length - 1) * ls; if (pw > maxW) maxW = pw; });
    if (this.textAutoResize === 'NONE') return { w: this._w, h: this._h };
    if (this.textAutoResize === 'WIDTH_AND_HEIGHT') return { w: Math.ceil(maxW), h: Math.ceil(paras.length * lineH) };
    const avail = Math.max(1, this._w);
    let lines = 0;
    paras.forEach(p => { const pw = p.length * size * k + Math.max(0, p.length - 1) * ls; lines += Math.max(1, Math.ceil(pw / avail)); });
    return { w: this._w, h: Math.ceil(lines * lineH) };
  }
  get width() { return this.type === 'TEXT' ? this._measure().w : this._w; }
  set width(v) { this._w = v; }
  get height() { return this.type === 'TEXT' ? this._measure().h : this._h; }
  set height(v) { this._h = v; }
  get characters() { return this._text; }
  set characters(s) { this._text = String(s); }
  appendChild(child) {
    if (child.parent) child.parent._detach(child);
    child.parent = this;
    this.children.push(child);
    return child;
  }
  insertChild(i, child) {
    if (child.parent) child.parent._detach(child);
    child.parent = this;
    this.children.splice(i, 0, child);
    return child;
  }
  _detach(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); }
  remove() { if (this.parent) this.parent._detach(this); this.parent = null; this.removed = true; }
  resize(w, h) { if (w != null) this._w = w; if (h != null) this._h = h; }
  findOne(pred) {
    for (let i = 0; i < this.children.length; i++) {
      const c = this.children[i];
      if (pred(c)) return c;
      const r = c.findOne(pred);
      if (r) return r;
    }
    return null;
  }
  findChildren(pred) {
    const out = [];
    const walk = n => { n.children.forEach(c => { if (pred(c)) out.push(c); walk(c); }); };
    walk(this);
    return out;
  }
  setReactionsAsync(list) {
    if (this.removed) throw new Error('The node with id "' + this.id + '" does not exist');
    if (!Array.isArray(list)) throw new Error('reactions harus array');
    list.forEach(r => {
      if (!r || !r.action || r.action.type !== 'NODE') throw new Error('reaction tidak valid pada ' + this.name);
      if (!registry[r.action.destinationId]) throw new Error('destinationId tidak dikenal: ' + r.action.destinationId);
    });
    this.reactions = list.slice();
    calls.reactionSets += 1;
    return Promise.resolve();
  }
  setTextStyleIdAsync(id) {
    if (this.removed) throw new Error('The node with id "' + this.id + '" does not exist');
    this.textStyleId = id; calls.textStyleSets += 1; return Promise.resolve();
  }
  setFillStyleIdAsync(id) {
    if (this.removed) throw new Error('The node with id "' + this.id + '" does not exist');
    this.fillStyleId = id; calls.fillStyleSets += 1; return Promise.resolve();
  }
  setRangeFontName() {}
  setRangeFills() {}
  setRangeLetterSpacing() {}
  createInstance() {
    if (this.type !== 'COMPONENT') throw new Error('createInstance hanya untuk COMPONENT');
    calls.createInstance += 1;
    const inst = new MockNode('INSTANCE');
    inst.mainComponent = this;
    inst.name = this.name;
    inst._w = this._w; inst._h = this._h;
    return inst;
  }
}

function attachToCurrent(node) { currentPage.appendChild(node); return node; }

const figma = {
  createFrame() { return attachToCurrent(new MockNode('FRAME')); },
  createRectangle() { return attachToCurrent(new MockNode('RECTANGLE')); },
  createEllipse() { return attachToCurrent(new MockNode('ELLIPSE')); },
  createVector() { return attachToCurrent(new MockNode('VECTOR')); },
  createText() { return attachToCurrent(new MockNode('TEXT')); },
  createComponent() { calls.createComponent += 1; return attachToCurrent(new MockNode('COMPONENT')); },
  createPage() {
    const p = new MockNode('PAGE');
    p.parent = doc; doc.children.push(p); pages.push(p);
    p.backgrounds = []; p.flowStartingPoints = [];
    return p;
  },
  setCurrentPageAsync(p) {
    if (!p || p.type !== 'PAGE') throw new Error('bukan page');
    currentPage = p; return Promise.resolve();
  },
  combineAsVariants(comps, parent) {
    if (!comps || !comps.length) throw new Error('combineAsVariants: komponen kosong');
    calls.combineAsVariants += 1;
    comps.forEach(c => { if (c.type !== 'COMPONENT') throw new Error('variant bukan COMPONENT'); });
    comps.forEach(c => { if (c.parent !== parent) throw new Error('variant bukan anak dari parent halaman: ' + c.name + ' parent=' + (c.parent && c.parent.name)); });
    const set = new MockNode('COMPONENT_SET');
    comps.forEach(c => { parent._detach(c); c.parent = set; set.children.push(c); });
    parent.appendChild(set);
    set._w = Math.max.apply(null, comps.map(c => c._w));
    set._h = comps.reduce((a, c) => a + c._h, 0);
    return set;
  },
  loadFontAsync() { return Promise.resolve(); },
  createPaintStyle() {
    ID += 1;
    return { id: 'PS' + ID, name: '', paints: [], description: '' };
  },
  createTextStyle() {
    ID += 1;
    return { id: 'TS' + ID, name: '', fontName: null, fontSize: 0, lineHeight: null, letterSpacing: null };
  },
  notify(msg, opts) { notifications.push({ msg: String(msg), opts: opts || {} }); },
  closePlugin() { calls.closed = true; },
  viewport: { scrollAndZoomIntoView(nodes) { calls.zoomed = (nodes || []).map(n => n && n.name); } },
};
globalThis.figma = figma;

// jalankan code.js tanpa pemanggilan main() bawaan, lalu panggil main() agar bisa di-await
const tailCall = /\nmain\(\);\s*$/;
if (!tailCall.test(src)) { console.error('FAIL: pemanggilan main() tidak ditemukan di akhir file'); process.exit(1); }
src = src.replace(tailCall, '\n');

const warnings = [];
const errs = [];
const realWarn = console.warn, realErr = console.error;
console.warn = (...a) => { warnings.push(a.map(x => (x && x.message) || String(x)).join(' ')); };
console.error = (...a) => { errs.push(a.map(x => (x && x.stack) || String(x)).join(' ')); };

const ctx = vm.createContext(globalThis);
vm.runInThisContext(src, { filename: 'code.js' });
vm.runInThisContext('globalThis.__Q = { PENDING_LINKS, PENDING_TEXT, PENDING_FILLS, SETS, APP_FRAMES, FRAME_KEYS, STATE_SETS, SCREEN_DEFS };', { filename: 'expose.js' });
const Q = globalThis.__Q;
// instance milik variant set (state interaktif) — beda dengan instance chrome (header/stepbar)
const isStateInst = (c) => c.type === 'INSTANCE' && c.mainComponent && c.mainComponent.parent && c.mainComponent.parent.type === 'COMPONENT_SET';

(async () => {
  const t0 = Date.now();
  // main() ada di lexical global context → panggil via vm
  await vm.runInThisContext('main()', { filename: 'run-main.js' });
  const ms = Date.now() - t0;
  console.warn = realWarn; console.error = realErr;

  const fails = [];
  const check = (cond, label) => { if (!cond) fails.push(label); return cond; };

  console.log('=== 1. NOTIFIKASI & ERROR ===');
  notifications.forEach(n => console.log('  notify' + (n.opts.error ? ' [ERROR]' : '') + ':', n.msg.slice(0, 240)));
  const okNote = notifications.find(n => !n.opts.error && /selesai/i.test(n.msg));
  check(!!okNote, 'notifikasi sukses tidak ada');
  check(!notifications.some(n => n.opts.error), 'ada notifikasi error');
  check(errs.length === 0, 'console.error dipanggil: ' + errs.join(' | ').slice(0, 400));
  warnings.forEach(w => console.log('  warn:', w.slice(0, 600)));
  check(calls.closed === true, 'closePlugin tidak dipanggil');
  check(calls.zoomed && calls.zoomed.length === 1, 'zoom bukan ke 1 frame');
  console.log('  durasi build mock:', ms + ' ms', '| calls:', JSON.stringify(calls));

  console.log('=== 2. HALAMAN ===');
  pages.forEach(p => console.log('  page:', p.name, '| children:', p.children.length, '| flowStart:', p.flowStartingPoints.length));
  check(pages.length === 2, 'jumlah halaman bukan 2');
  const compPage = pages.find(p => /Komponen/.test(p.name));
  const mainPage = pages.find(p => /Hi-Fi/.test(p.name));
  check(!!compPage && !!mainPage, 'halaman komponen/hi-fi tidak ditemukan');
  check(mainPage.flowStartingPoints.length === 1 && mainPage.flowStartingPoints[0].nodeId === Q.APP_FRAMES[0].id, 'flowStartingPoints salah');
  check(currentPage === mainPage, 'halaman aktif akhir bukan halaman Hi-Fi');
  check(mainPage.backgrounds && mainPage.backgrounds.length === 1, 'background halaman Hi-Fi kosong');

  console.log('=== 3. FRAME UTAMA ===');
  console.log('  APP_FRAMES:', Q.APP_FRAMES.length, '| SCREEN_DEFS:', Q.SCREEN_DEFS.length);
  check(Q.APP_FRAMES.length === Q.SCREEN_DEFS.length, 'jumlah APP_FRAMES != SCREEN_DEFS');
  Q.APP_FRAMES.forEach((fr, i) => {
    check(fr.type === 'FRAME', 'frame ' + i + ' bukan FRAME');
    check(fr.parent === mainPage, 'frame ' + i + ' bukan anak halaman Hi-Fi');
    check(fr.width === 1366 && fr.height === 1024, 'ukuran frame ' + i + ' salah: ' + fr.width + 'x' + fr.height);
    check(fr.clipsContent === true, 'frame ' + i + ' tidak clip');
    const inst = fr.children.filter(isStateInst);
    if (Q.SCREEN_DEFS[i].set) {
      check(inst.length === 1, 'frame ' + i + ' harus punya 1 instance (dapat ' + inst.length + ')');
      if (inst.length === 1) {
        const s = Q.SETS[Q.SCREEN_DEFS[i].set];
        check(!!s, 'set ' + Q.SCREEN_DEFS[i].set + ' tidak ada');
        const wantState = Q.SCREEN_DEFS[i].state || s.defaultKey;
        check(!!s.states[wantState], 'state ' + wantState + ' tidak ada di set ' + Q.SCREEN_DEFS[i].set);
        check(inst[0].mainComponent === s.states[wantState], 'instance frame ' + i + ' bukan state ' + wantState);
        check(inst[0].x === 0 && inst[0].y === 0, 'instance frame ' + i + ' tidak di (0,0)');
      }
    } else {
      check(inst.length === 0, 'frame statis ' + i + ' tidak boleh punya instance');
      check(fr.children.length > 3, 'frame statis ' + i + ' kosong');
    }
  });
  console.log('  frame OK:', Q.APP_FRAMES.length - fails.filter(f => /frame/.test(f)).length, '/', Q.APP_FRAMES.length);
  console.log('  FRAME_KEYS:', Object.keys(Q.FRAME_KEYS).join(', '));
  const needKeys = ['gate-B-c', 'gate-A-m1', 'gate-A-a', 'sum-a', 'sumov-c', 'cash-c', 'cash-a', 'qris-c', 'qris-a', 'print-c-40000', 'print-c-100000', 'print-c-qris', 'print-a-qris', 'done-40000-TUNAI', 'done-40000-QRIS', 'done-28000-TUNAI', 'recon-100000', 'recon-200000', 'recon-300000', 'recap-done-xlsx'];
  needKeys.forEach(k => check(!!Q.FRAME_KEYS[k], 'FRAME_KEYS kurang: ' + k));

  console.log('=== 4. KOMPONEN STATE (VARIANT SET) ===');
  let totalVariants = 0;
  Object.keys(Q.SETS).forEach(k => {
    const s = Q.SETS[k];
    totalVariants += s.order.length;
    const setOk = s.set.type === 'COMPONENT_SET' && s.set.parent === compPage && s.set.children.length === s.order.length;
    check(setOk, 'set ' + k + ' struktur salah');
    s.order.forEach((sk, i) => {
      const c = s.states[sk];
      check(!!c && c.type === 'COMPONENT', 'state ' + k + '/' + sk + ' bukan COMPONENT');
      check(c.name === 'State=' + sk, 'nama variant salah: ' + c.name + ' (harap State=' + sk + ')');
      check(c.width === 1366 && c.height === 1024, 'ukuran variant ' + k + '/' + sk + ' salah');
      check(c.children.length > 3, 'variant ' + k + '/' + sk + ' kosong');
      check(c.fills && c.fills.length === 1, 'fills variant ' + k + '/' + sk + ' salah');
    });
    console.log('  ' + k.padEnd(16) + ' variants=' + String(s.order.length).padEnd(3) + ' default=' + s.defaultKey);
  });
  console.log('  total set:', Object.keys(Q.SETS).length, '| total variant:', totalVariants, '| STATE_SETS:', Q.STATE_SETS.length);
  check(Object.keys(Q.SETS).length === Q.STATE_SETS.length, 'jumlah SETS != STATE_SETS');

  console.log('=== 5. REAKSI PROTOTIPE ===');
  const links = Q.PENDING_LINKS;
  const ownerSet = (n) => {
    let p = n;
    while (p) {
      if (p.type === 'COMPONENT') return (p.parent && p.parent.type === 'COMPONENT_SET') ? p.parent : null;
      p = p.parent;
    }
    return null;
  };
  let skippedStatic = [], missing = [], navCount = 0, chgCount = 0, timeoutCount = 0;
  const edges = []; // {fromKind, from, to}
  links.forEach((p, idx) => {
    const n = p.node, sp = p.spec;
    if (!n) { missing.push('#' + idx + ' node null'); return; }
    if (n.removed) { missing.push('#' + idx + ' node removed: ' + n.name); return; }
    if (sp.change) {
      const s = Q.SETS[sp.change];
      if (!s) { missing.push('#' + idx + ' set ? ' + sp.change); return; }
      const own = ownerSet(n);
      if (!own) {
        if (n.reactions.length) missing.push('#' + idx + ' CHANGE_TO di frame statis malah dipasang: ' + n.name);
        skippedStatic.push(sp.change + '/' + sp.state + ' @ ' + n.name);
        return;
      }
      if (own !== s.set) { missing.push('#' + idx + ' CHANGE_TO lintas set: ' + own.name + ' -> ' + s.set.name); return; }
      if (!s.states[sp.state]) { missing.push('#' + idx + ' state tidak ada: ' + sp.change + '/' + sp.state); return; }
      if (n.reactions.length !== 1) { missing.push('#' + idx + ' reaksi tidak terpasang: ' + n.name); return; }
      const a = n.reactions[0].action;
      if (a.navigation !== 'CHANGE_TO' || a.destinationId !== s.states[sp.state].id) { missing.push('#' + idx + ' aksi CHANGE_TO salah'); return; }
      chgCount += 1;
      edges.push({ kind: 'chg', set: sp.change, fromComp: ownerSetVariant(n, own), toComp: s.states[sp.state], node: n.name, trigger: n.reactions[0].trigger });
    } else if (sp.nav != null) {
      const dest = typeof sp.nav === 'number' ? Q.APP_FRAMES[sp.nav] : Q.FRAME_KEYS[sp.nav];
      if (!dest) { missing.push('#' + idx + ' tujuan tidak ada: ' + sp.nav); return; }
      if (n.reactions.length !== 1) { missing.push('#' + idx + ' reaksi NAV tidak terpasang: ' + n.name + ' -> ' + sp.nav); return; }
      const r = n.reactions[0]; const a = r.action;
      if (a.navigation !== 'NAVIGATE' || a.destinationId !== dest.id) { missing.push('#' + idx + ' aksi NAVIGATE salah'); return; }
      if (typeof a.resetInteractiveComponents !== 'boolean' || a.preserveScrollPosition !== false) { missing.push('#' + idx + ' field NAVIGATE kurang'); return; }
      if (r && r.trigger && r.trigger.type === 'AFTER_TIMEOUT') { timeoutCount += 1; if (!(r.trigger.timeout > 0)) missing.push('#' + idx + ' timeout tidak valid'); }
      navCount += 1;
      edges.push({ kind: 'nav', fromComp: ownerSetVariant(n, ownerSet(n)), staticNode: n, toFrame: dest, node: n.name, reset: a.resetInteractiveComponents, trigger: r.trigger });
    } else {
      missing.push('#' + idx + ' spec tidak dikenal');
    }
  });
  function ownerSetVariant(n, set) { let p = n; while (p) { if (p.type === 'COMPONENT') return p; p = p.parent; } return null; }

  console.log('  total tautan terdaftar:', links.length, '| CHANGE_TO:', chgCount, '| NAVIGATE:', navCount, '| AFTER_TIMEOUT:', timeoutCount);
  console.log('  dilewati (CHANGE_TO di frame statis showcase):', skippedStatic.length);
  skippedStatic.forEach(s => console.log('     -', s));
  console.log('  gagal:', missing.length);
  missing.slice(0, 30).forEach(m => { console.log('     ✗', m); fails.push('link: ' + m); });

  // validasi semua node ber-reaction di registry (termasuk yang tidak lewat PENDING_LINKS)
  let allReactions = 0;
  Object.keys(registry).forEach(id => {
    const n = registry[id];
    n.reactions.forEach(r => {
      allReactions += 1;
      const a = r.action;
      const dest = registry[a.destinationId];
      if (!dest) { fails.push('reaction dest hilang di ' + n.name); return; }
      if (a.navigation === 'CHANGE_TO') {
        if (dest.type !== 'COMPONENT' || !dest.parent || dest.parent.type !== 'COMPONENT_SET') fails.push('CHANGE_TO dest bukan variant: ' + n.name);
        const own = ownerSet(n);
        if (!own || own !== dest.parent) fails.push('CHANGE_TO beda set: ' + n.name + ' -> ' + dest.name);
        if (!a.transition || !a.transition.type) fails.push('transition kosong di ' + n.name);
      } else if (a.navigation === 'NAVIGATE') {
        if (dest.type !== 'FRAME' || dest.parent !== mainPage) fails.push('NAVIGATE dest bukan frame halaman utama: ' + n.name);
      } else fails.push('navigation tidak dikenal: ' + a.navigation);
      if (!r.actions || r.actions.length !== 1 || r.actions[0] !== a) fails.push('actions tidak konsisten di ' + n.name);
      if (!r.trigger || !r.trigger.type) fails.push('trigger kosong di ' + n.name);
    });
  });
  console.log('  total reaksi tersimpan di dokumen:', allReactions);

  console.log('=== 6. REACHABILITY GRAF PROTOTIPE ===');
  // graf: node = frameIdx + (set/state bila instance). mulai dari frame 0.
  const frames = Q.APP_FRAMES;
  const refFrames = []; // frames referenced by numeric/string nav
  const edgesFromFrame = (fi) => {
    const fr = frames[fi];
    const inst = fr.children.find(isStateInst);
    const comp = inst ? inst.mainComponent : null;
    return edges.filter(e => {
      if (e.kind === 'chg') return comp && e.fromComp === comp;
      if (e.fromComp) return comp && e.fromComp === comp;
      // NAVIGATE dari node statis: cek node berada di subtree frame
      let p = e.staticNode; while (p) { if (p === fr) return true; p = p.parent; } return false;
    });
  };
  // BFS sadar-state: node = (frameIdx, variantComp aktif). Instance frame mulai dari mainComponent-nya.
  const defaultComp = (fi) => { const inst = frames[fi].children.find(isStateInst); return inst ? inst.mainComponent : null; };
  const compKeyOf = (c) => {
    const sk = Object.keys(Q.SETS).find(k => Q.SETS[k].set === c.parent);
    return sk + '/' + Q.SETS[sk].order[Q.SETS[sk].set.children.indexOf(c)];
  };
  const reachedFrames = new Set();
  const reachedStates = new Set(); // setKey+'/'+stateKey
  const visited = new Set();
  const queue = [];
  const enqueue = (fi, comp) => {
    if (fi < 0) return;
    const id = fi + '|' + (comp ? comp.id : 'static');
    if (visited.has(id)) return;
    visited.add(id);
    reachedFrames.add(fi);
    if (comp) reachedStates.add(compKeyOf(comp));
    queue.push({ frame: fi, comp });
  };
  enqueue(0, defaultComp(0));
  while (queue.length) {
    const cur = queue.shift();
    const fr = frames[cur.frame];
    edges.forEach(e => {
      if (e.kind === 'chg') {
        if (cur.comp && e.fromComp === cur.comp) enqueue(cur.frame, e.toComp);
        return;
      }
      if (e.fromComp) {
        if (cur.comp && e.fromComp === cur.comp) enqueue(frames.indexOf(e.toFrame), defaultComp(frames.indexOf(e.toFrame)));
      } else {
        let p = e.staticNode, inFr = false;
        while (p) { if (p === fr) { inFr = true; break; } p = p.parent; }
        if (inFr) enqueue(frames.indexOf(e.toFrame), defaultComp(frames.indexOf(e.toFrame)));
      }
    });
  }
  const unreachedFrames = [];
  frames.forEach((fr, i) => { if (!reachedFrames.has(i)) unreachedFrames.push(i + ' · ' + fr.name); });
  console.log('  frame terjangkau:', reachedFrames.size, '/', frames.length);
  if (unreachedFrames.length) { console.log('  frame TIDAK terjangkau dari Beranda:'); unreachedFrames.forEach(u => console.log('     -', u)); }
  let unreachedStates = [];
  Object.keys(Q.SETS).forEach(k => Q.SETS[k].order.forEach(sk => { if (!reachedStates.has(k + '/' + sk)) unreachedStates.push(k + '/' + sk); }));
  console.log('  state terjangkau:', reachedStates.size, '/', totalVariants);
  if (unreachedStates.length) { console.log('  state TIDAK terjangkau via klik:'); unreachedStates.forEach(u => console.log('     -', u)); }
  check(unreachedStates.length === 0, 'ada state tidak terjangkau via klik: ' + unreachedStates.slice(0, 10).join(', '));

  // frame showcase statis (overlay modal) memang tidak dituju NAVIGATE
  const expectedUnreached = frames.map((fr, i) => ({ fr, i })).filter(x => /^04b ·|^17b ·/.test(x.fr.name)).map(x => x.i);
  const unexpectedUnreached = unreachedFrames.map(s => parseInt(s, 10)).filter(i => expectedUnreached.indexOf(i) < 0);
  check(unexpectedUnreached.length === 0, 'ada frame yang tidak terjangkau: ' + unexpectedUnreached.map(i => frames[i].name).join(', '));

  console.log('=== 7. SKENARIO ALUR (SIMULASI KLIK) ===');
  // helper: cari edge berdasarkan label tombol di state aktif tertentu
  const show = (title, list, limit) => {
    console.log('  ' + title);
    list.slice(0, limit || 6).forEach(e => console.log('     ' + e.node + ' → ' + (e.kind === 'chg' ? 'CHANGE_TO ' + (e.set + '/' + Q.SETS[e.set].order[Q.SETS[e.set].set.children.indexOf(e.toComp)]) : 'NAVIGATE ' + e.toFrame.name)));
  };
  const g = (re, setKey, fromState) => edges.filter(e => re.test(e.node) && e.kind === 'chg' && e.set === setKey && (fromState == null || Q.SETS[setKey].set.children.indexOf(e.fromComp) === Q.SETS[setKey].order.indexOf(fromState)));
  const fromState = (setKey, state) => edges.filter(e => e.fromComp && e.fromComp === Q.SETS[setKey].states[state]);
  const asg = (setKey, from, to, nodeRe) => g(nodeRe || /./, setKey, from).some(e => Q.SETS[setKey].set.children.indexOf(e.toComp) === Q.SETS[setKey].order.indexOf(to));
  const navFrom = (setKey, state, re, destKey) => edges.some(e => e.kind === 'nav' && e.fromComp === Q.SETS[setKey].states[state] && re.test(e.node) && e.toFrame === Q.FRAME_KEYS[destKey]);
  const navAny = (re, destKey) => edges.some(e => e.kind === 'nav' && re.test(e.node) && e.toFrame === Q.FRAME_KEYS[destKey]);
  const chgAny = (re, setKey, toState) => g(re, setKey).some(e => Q.SETS[setKey].set.children.indexOf(e.toComp) === Q.SETS[setKey].order.indexOf(toState));
  const inFrame = (e, key) => { let p = e.staticNode; while (p) { if (p === Q.FRAME_KEYS[key]) return true; p = p.parent; } return false; };

  show('Katalog default (cat-c) — tombol yang bisa diklik & cabangnya:', edgesFromFrame(2).filter((e, i, arr) => arr.findIndex(x => x.node === e.node) === i), 14);
  show('Gate c|B:', fromState('gate', 'c|B'), 4);
  show('Gate c|A-ov:', fromState('gate', 'c|A-ov'), 4);
  show('Gate m1|A (frame gate-A-m1):', edgesFromFrame(Q.APP_FRAMES.indexOf(Q.FRAME_KEYS['gate-A-m1'])), 4);
  show('Ringkasan default (a) frame 04:', edgesFromFrame(4), 6);
  show('Ringkasan modal (state a|modal):', fromState('summary', 'a|modal'), 6);
  show('Ringkasan override-modal (c|modal):', fromState('summary-ov', 'c|modal'), 6);
  show('Kas tunai c|v0 (keypad):', fromState('cash', 'c|v0'), 8);
  show('Kas tunai c|v100000:', fromState('cash', 'c|v100000'), 8);
  show('QRIS c waiting / verifying:', fromState('qris', 'q-c-waiting').concat(fromState('qris', 'q-c-verifying')), 6);
  show('Print c Rp 100.000 (frame 8):', edgesFromFrame(8), 4);
  show('Selesai TUNAI (frame 9):', edgesFromFrame(9), 4);
  show('Status Stok — peringatan dapat diklik (state semua):', fromState('stock-status', 'semua').filter(e => e.kind === 'nav'), 8);
  show('Stock sync ready / syncing:', fromState('stock-sync', 'ready').concat(fromState('stock-sync', 'syncing')), 6);
  show('Form koreksi unchecked:', fromState('recap-form', 'unchecked'), 5);
  show('Form koreksi checked:', fromState('recap-form', 'checked'), 5);
  show('Form koreksi rejected:', fromState('recap-form', 'rejected'), 5);
  show('Modal owner (state modal):', fromState('recap-form', 'modal'), 6);
  show('Kas fisik v0:', fromState('recap-cash', 'v0'), 8);
  show('Kas fisik v249000:', fromState('recap-cash', 'v249000'), 8);
  show('Rekonsiliasi balanced / selisih:', fromState('recap-reconcile', 'balanced').concat(fromState('recap-reconcile', 'recon-200000')), 6);
  show('Laporan pdf / xlsx:', fromState('recap-document', 'pdf').concat(fromState('recap-document', 'xlsx')), 6);

  // ---- navigasi utama
  check(navAny(/BUKA TRANSAKSI/, 'welcome'), 'Beranda → Sambutan');
  check(navAny(/CEK STOK GUDANG/, 'stock-status'), 'Beranda → Status Stok');
  check(navAny(/MULAI REKAP SHIFT/, 'recap-report'), 'Beranda → Rekap');
  check(navAny(/Mulai Pesanan Baru/, 'catalog'), 'Sambutan → Katalog');
  check(navAny(/Kembali ke Beranda/, 'home'), 'Sambutan → Beranda');
  // ---- katalog: semua menu × ukuran dapat dipilih, stok habis tetap bisa ditambah
  check(asg('catalog', 'cat-e', 'cat-m1', /^size · KECIL$/), 'katalog: kosong + Mangga Keju KECIL → cat-m1');
  check(asg('catalog', 'cat-m1', 'cat-m2', /^size · KECIL$/), 'katalog: m1 + Mangga Keju KECIL → cat-m2');
  check(asg('catalog', 'cat-m1', 'cat-s-mg-keju-jumbo', /^size · JUMBO$/), 'katalog: m1 + Mangga Keju JUMBO → single jumbo');
  check(asg('catalog', 'cat-m2', 'cat-m1', /ico\/minus/), 'katalog: m2 − Mangga Keju → cat-m1');
  check(asg('catalog', 'cat-e', 'cat-s-dr-orig-jumbo', /^size · JUMBO$/), 'katalog: kosong + Durian JUMBO (stok habis) → single');
  check(asg('catalog', 'cat-e', 'cat-s-tn-mix-kecil', /^size · KECIL$/), 'katalog: kosong + Tuan Mix KECIL (stok habis) → single');
  check(asg('catalog', 'cat-e', 'cat-s-ap-orig-kecil', /^size · KECIL$/), 'katalog: kosong + Alpukat KECIL → single');
  check(asg('catalog', 'cat-c', 'cat-s-ap-orig-kecil', /^size · KECIL$/), 'katalog: dari paket c + Alpukat KECIL → single');
  check(asg('catalog', 'cat-c', 'cat-cnk', /top chip · Keju/), 'katalog: c lepas topping Keju → cat-cnk');
  check(asg('catalog', 'cat-cnk', 'cat-c', /top chip · Keju/), 'katalog: cnk + topping Keju → cat-c');
  check(asg('catalog', 'cat-m2a', 'cat-a', /top chip · Keju/), 'katalog: m2a + Keju → cat-a');
  check(asg('catalog', 'cat-a', 'cat-m2a', /top chip · Keju/), 'katalog: a lepas Keju → cat-m2a');
  check(asg('catalog', 'cat-c', 'tabc-durian', /^tab · Durian Kocok$/), 'katalog: tab Durian Kocok');
  check(asg('catalog', 'tabc-durian', 'cat-c', /^tab · Semua$/), 'katalog: tab Semua (kembali)');
  check(asg('catalog', 'cat-e', 'tabe-mangga', /^tab · Mangga Series$/), 'katalog: tab Mangga Series (kosong)');
  check(asg('catalog', 'tabe-mangga', 'cat-e', /^tab · Semua$/), 'katalog: tab Semua (kosong)');
  check(asg('catalog', 'cat-c', 'cat-e', /op-reset/), 'katalog: reset → kosong');
  check(asg('catalog', 'cat-e', 'cat-e') === false, 'katalog: tap dari kosong tidak boleh diam di kosong');
  check(g(/Cek Stok & Lanjutkan/, 'catalog', 'cat-e').length === 0, 'katalog kosong: CTA nonaktif');
  check(navFrom('catalog', 'cat-c', /Cek Stok & Lanjutkan/, 'gate-B-c'), 'katalog (ada habis) → gate-B-c');
  check(navFrom('catalog', 'cat-m1', /Cek Stok & Lanjutkan/, 'gate-A-m1'), 'katalog (semua tersedia) → gate-A-m1');
  // ---- gate
  check(edges.some(e => e.set === 'gate' && /Paksa Lanjut Struk/.test(e.node) && e.fromComp === Q.SETS.gate.states['c|B'] && e.toComp === Q.SETS.gate.states['c|A-ov']), 'gate c|B → c|A-ov');
  check(navFrom('gate', 'c|B', /Kembali Pilih Menu/, 'catalog') && edges.some(e => e.kind === 'nav' && /Kembali Pilih Menu/.test(e.node) && e.fromComp === Q.SETS.gate.states['c|B'] && e.reset === false), 'gate B → Katalog reset:false');
  check(navFrom('gate', 'c|A-ov', /Lanjut ke Ringkasan/, 'sumov-c'), 'gate c|A-ov → sumov-c');
  check(navFrom('gate', 'm1|A', /Lanjut ke Ringkasan/, 'sum-m1') && navFrom('gate', 'm1|A', /Ubah Pesanan/, 'catalog'), 'gate A (m1) → sum-m1 / katalog');
  // ---- ringkasan + modal
  check(asg('summary', 'a', 'a|modal', /Pilih Metode Pembayaran/), 'summary a → a|modal');
  check(asg('summary', 'a|modal', 'a', /Overlay/), 'modal tutup → summary a');
  check(navFrom('summary', 'a|modal', /Buka Layar Tunai/, 'cash-a') && navFrom('summary', 'a|modal', /Buka Layar QRIS/, 'qris-a'), 'modal → cash-a / qris-a');
  check(asg('summary-ov', 'c', 'c|modal', /Pilih Metode Pembayaran/) && asg('summary-ov', 'c|modal', 'c', /Overlay/), 'summary-ov c ⇄ c|modal');
  check(navFrom('summary-ov', 'c|modal', /Buka Layar Tunai/, 'cash-c') && navFrom('summary-ov', 'c|modal', /Buka Layar QRIS/, 'qris-c'), 'modal override → cash-c / qris-c');
  check(navFrom('summary', 'a', /Ubah Pesanan/, 'catalog'), 'summary → katalog');
  // ---- tunai (per keranjang)
  check(asg('cash', 'c|v0', 'c|v10000', /Key · 1/) && asg('cash', 'c|v0', 'c|v40000', /Key · 4/), 'tunai c: keypad 1 → 10rb, 4 → 40rb');
  check(asg('cash', 'c|v0', 'c|v40000', /Uang Pas/), 'tunai c: Uang Pas → 40rb');
  check(asg('cash', 'c|v50000', 'c|v100000', /\+ Rp 50\.000/) && asg('cash', 'c|v100000', 'c|v150000', /\+ Rp 50\.000/), 'tunai c: +50rb → 100rb → 150rb');
  check(asg('cash', 'c|v100000', 'c|v200000', /\+ Rp 100\.000/), 'tunai c: +100rb dari 100rb → 200rb');
  check(asg('cash', 'c|v50000', 'c|v200000', /Key · 0$/), 'tunai c: key 0 → 200rb (cap)');
  check(g(/Konfirmasi & Cetak Struk/, 'cash', 'c|v0').length === 0 && g(/Konfirmasi & Cetak Struk/, 'cash', 'c|v10000').length === 0, 'tunai c: konfirmasi nonaktif saat uang kurang');
  check(navFrom('cash', 'c|v40000', /Konfirmasi & Cetak Struk/, 'print-c-40000'), 'tunai c v40000 → print-c-40000');
  check(navFrom('cash', 'c|v100000', /Konfirmasi & Cetak Struk/, 'print-c-100000') && Q.FRAME_KEYS['print-c-100000'] === Q.APP_FRAMES[8], 'tunai c v100000 → print-c-100000 (frame 07)');
  check(asg('cash', 'a|v0', 'a|v28000', /Uang Pas/) && navFrom('cash', 'a|v28000', /Konfirmasi & Cetak Struk/, 'print-a-28000'), 'tunai a: uang pas 28rb → print-a-28000');
  check(asg('cash', 'a|v0', 'a|v50000', /Key · 5/), 'tunai a: keypad 5 → 50rb');
  check(navFrom('cash', 'a|v0', /Ganti Metode Pembayaran/, 'sum-a'), 'tunai (a) → sum-a');
  check(navFrom('cash', 'c|v0', /Ganti Metode Pembayaran/, 'sumov-c'), 'tunai (c) → sumov-c');
  // ---- QRIS
  check(asg('qris', 'q-a-waiting', 'q-a-verifying', /Cek Status Pembayaran/), 'QRIS a: waiting → verifying');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === Q.SETS.qris.states['q-a-verifying'] && e.trigger && e.trigger.type === 'AFTER_TIMEOUT' && e.toFrame === Q.FRAME_KEYS['print-a-qris']), 'QRIS a verifying timeout → print-a-qris');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === Q.SETS.qris.states['q-c-verifying'] && e.trigger && e.trigger.type === 'AFTER_TIMEOUT' && e.toFrame === Q.FRAME_KEYS['print-c-qris']), 'QRIS c verifying timeout → print-c-qris');
  check(navFrom('qris', 'q-a-waiting', /Bayar Tunai/, 'cash-a') && navFrom('qris', 'q-a-waiting', /Ganti Metode/, 'sum-a'), 'QRIS a → tunai / ringkasan');
  check(navFrom('qris', 'q-c-waiting', /Bayar Tunai/, 'cash-c') && navFrom('qris', 'q-c-waiting', /Ganti Metode/, 'sumov-c'), 'QRIS c → tunai / ringkasan override');
  check(g(/Cek Status Pembayaran/, 'qris', 'q-a-waiting').length === 1 && g(/Cek Status Pembayaran/, 'qris', 'q-a-verifying').length === 0, 'QRIS: tombol cek hanya di state waiting');
  // ---- cetak struk → selesai
  check(edges.some(e => e.kind === 'nav' && /Selesai & Tutup Transaksi/.test(e.node) && e.fromComp == null && inFrame(e, 'print-c-100000') && e.toFrame === Q.FRAME_KEYS['done-40000-TUNAI']), 'print c 100rb → done-40000-TUNAI');
  check(edges.some(e => e.kind === 'nav' && /Selesai & Tutup Transaksi/.test(e.node) && inFrame(e, 'print-c-qris') && e.toFrame === Q.FRAME_KEYS['done-40000-QRIS']), 'print c qris → done-40000-QRIS');
  check(edges.some(e => e.kind === 'nav' && /Selesai & Tutup Transaksi/.test(e.node) && inFrame(e, 'print-a-28000') && e.toFrame === Q.FRAME_KEYS['done-28000-TUNAI']), 'print a 28rb → done-28000-TUNAI');
  check(edgesFromFrame(9).some(e => /Pesanan Baru/.test(e.node) && e.toFrame === Q.FRAME_KEYS['welcome']), 'done → Pesanan Baru (sambutan)');
  check(edgesFromFrame(9).some(e => /Lihat Rekap Shift/.test(e.node) && e.toFrame === Q.FRAME_KEYS['recap-report']), 'done → Lihat Rekap Shift');
  check(edgesFromFrame(9).some(e => /Beranda/.test(e.node) && e.toFrame === Q.FRAME_KEYS['home']), 'done → Beranda');
  // ---- stok: peringatan dapat diklik (drill-down ala Lo-Fi) + layar Sumber Perubahan dihapus
  const ssSemua = Q.SETS['stock-status'].states.semua;
  check(edges.some(e => e.kind === 'nav' && e.fromComp === ssSemua && /stat-card · STOK MENIPIS/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-threshold']), 'Status Stok: kartu STOK MENIPIS → Cek Batas Minimum');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === ssSemua && /stat-card · STOK HABIS/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-threshold']), 'Status Stok: kartu STOK HABIS → Cek Batas Minimum');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === ssSemua && /status · ! MENIPIS/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-threshold']), 'Status Stok: pill MENIPIS → Cek Batas Minimum');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === ssSemua && /status · ✕ HABIS/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-threshold']), 'Status Stok: pill HABIS → Cek Batas Minimum');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === ssSemua && /status · ✓ AMAN/.test(e.node)) === false, 'Status Stok: pill AMAN tidak diklik');
  check(navAny(/Cek Batas Minimum/, 'stock-threshold'), 'Status Stok: tombol Cek Batas Minimum → layar Cek Batas Minimum');
  check(chgAny(/chip|Buah/, 'stock-status', 'buah'), 'stock-status chip');
  check(navAny(/Lewati & Lanjut ke Update Database/, 'stock-sync'), 'Cek Batas Minimum → Lewati → Update Database');
  check(navAny(/Kirim Notifikasi Stok Menipis ke Owner/, 'stock-notify'), 'Cek Batas Minimum → Notifikasi Owner');
  check(navAny(/Buka Tampilan Owner — Pembelian Bahan/, 'stock-owner'), 'Notifikasi → Pembelian Bahan (Owner)');
  check(asg('stock-owner', 'unselected', 'selected', /select · supplier/), 'owner pilih supplier → tombol aktif');
  check(navFrom('stock-owner', 'selected', /Konfirmasi Pembelian/, 'stock-sync'), 'owner konfirmasi pembelian → Update Database');
  check(chgAny(/Simpan Perubahan ke Database/, 'stock-sync', 'syncing'), 'Update Database → syncing');
  check(edges.some(e => e.kind === 'nav' && e.fromComp === Q.SETS['stock-sync'].states.syncing && e.trigger && e.trigger.type === 'AFTER_TIMEOUT' && e.toFrame === Q.FRAME_KEYS['stock-done']), 'sync timeout → Manajemen Stok Selesai');
  check(navAny(/Refresh Status Stok/, 'stock-status') && edges.some(e => e.kind === 'nav' && /Kembali ke Beranda/.test(e.node) && e.toFrame === Q.FRAME_KEYS['home'] && inFrame(e, 'stock-done')), 'Manajemen Stok Selesai → Status Stok / Beranda');
  check(edges.some(e => e.kind === 'nav' && /role · OWNER/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-owner']), 'toggle peran OWNER → Pembelian Bahan');
  check(edges.some(e => e.kind === 'nav' && /role · KARYAWAN/.test(e.node) && e.toFrame === Q.FRAME_KEYS['stock-status']), 'toggle peran KARYAWAN → Status Stok');
  const sisaSumber = Object.keys(registry).filter(id => /Sumber Perubahan/i.test(registry[id]._text || '') || /Sumber Perubahan/i.test(registry[id].name || ''));
  check(sisaSumber.length === 0, 'layar Sumber Perubahan Stok masih ada di ' + sisaSumber.length + ' node: ' + sisaSumber.slice(0, 5).map(id => registry[id].name).join(', '));
  // ---- rekap
  check(chgAny(/chip|TUNAI|QRIS/, 'recap-report', 'tunai') && chgAny(/chip|TUNAI|QRIS/, 'recap-report', 'qris'), 'recap-report filter');
  check(navFrom('recap-report', 'semua', /Verifikasi Transaksi/, 'recap-correct'), 'rekap → cek koreksi');
  check(chgAny(/tandai|cc-row|TRX-002/, 'recap-correct', 'none') && chgAny(/tandai|cc-row|TRX-002/, 'recap-correct', 'marked'), 'recap-correct toggle');
  check(navFrom('recap-correct', 'none', /Tidak Ada Salah/, 'recap-check'), 'koreksi (tidak ada salah) → pengecekan akhir shift');
  check(navFrom('recap-correct', 'marked', /Ajukan Koreksi TRX-002/, 'recap-form'), 'koreksi (ditandai) → form koreksi');
  check(chgAny(/ff-agree/, 'recap-form', 'checked') && chgAny(/ff-agree/, 'recap-form', 'unchecked'), 'recap-form checkbox');
  check(chgAny(/Ajukan ke Owner/, 'recap-form', 'modal'), 'recap-form ajukan → modal');
  check(edges.some(e => e.set === 'recap-form' && /Tolak/.test(e.node) && Q.SETS['recap-form'].set.children.indexOf(e.toComp) === Q.SETS['recap-form'].order.indexOf('rejected')), 'modal tolak → rejected');
  check(edges.some(e => e.set === 'recap-form' && /Setujui Koreksi/.test(e.node)) === false, 'Setujui bukan CHANGE_TO');
  check(edges.some(e => e.kind === 'nav' && /Setujui Koreksi/.test(e.node) && e.toFrame === Q.FRAME_KEYS['recap-applied']), 'Setujui → Koreksi Diterapkan');
  check(navFrom('recap-form', 'unchecked', /Batal/, 'recap-correct'), 'form koreksi batal → cek koreksi');
  check(edges.some(e => e.kind === 'nav' && e.fromComp == null && inFrame(e, 'recap-applied') && /Pengecekan Akhir Shift/.test(e.node) && e.toFrame === Q.FRAME_KEYS['recap-check']), 'koreksi diterapkan → pengecekan akhir shift');
  check(edges.some(e => e.kind === 'nav' && e.fromComp == null && inFrame(e, 'recap-check') && /YA — Hitung Kas Fisik/.test(e.node) && e.toFrame === Q.FRAME_KEYS['recap-cash']) && edges.some(e => e.kind === 'nav' && e.fromComp == null && inFrame(e, 'recap-check') && /TIDAK — Kembali Cek Koreksi/.test(e.node) && e.toFrame === Q.FRAME_KEYS['recap-correct']), 'pengecekan akhir shift → kas fisik / koreksi');
  check(chgAny(/Uang Pas/, 'recap-cash', 'v249000') && chgAny(/Reset/, 'recap-cash', 'v0'), 'kas fisik: uang pas / reset');
  check(edges.some(e => e.kind === 'nav' && /Konfirmasi Hitung Fisik/.test(e.node) && e.fromComp === Q.SETS['recap-cash'].states.v249000 && e.toFrame === Q.FRAME_KEYS['recap-reconcile']), 'kas fisik seimbang → rekonsiliasi');
  check(edges.some(e => e.kind === 'nav' && /Konfirmasi Hitung Fisik/.test(e.node) && e.fromComp === Q.SETS['recap-cash'].states.v200000 && e.toFrame === Q.FRAME_KEYS['recon-200000']), 'kas fisik v200000 → recon-200000');
  check(navFrom('recap-cash', 'v0', /Kembali/, 'recap-check'), 'kas fisik kembali → pengecekan akhir shift');
  check(navFrom('recap-reconcile', 'balanced', /Lanjut ke Laporan/, 'recap-document') && navFrom('recap-reconcile', 'balanced', /Ubah Kas Fisik/, 'recap-cash'), 'rekonsiliasi → laporan / kas fisik');
  check(chgAny(/fmt · XLSX/, 'recap-document', 'xlsx') && chgAny(/fmt · PDF/, 'recap-document', 'pdf'), 'laporan pilih PDF / XLSX');
  check(edges.some(e => e.kind === 'nav' && /Kunci & Simpan Laporan/.test(e.node) && e.fromComp === Q.SETS['recap-document'].states.xlsx && e.toFrame === Q.FRAME_KEYS['recap-done-xlsx']), 'laporan xlsx → recap-done-xlsx');
  check(edges.some(e => e.kind === 'nav' && /Kunci & Simpan Laporan/.test(e.node) && e.fromComp === Q.SETS['recap-document'].states.pdf && e.toFrame === Q.FRAME_KEYS['recap-done']), 'laporan pdf → recap-done');
  check(navFrom('recap-document', 'pdf', /Kembali ke Rekonsiliasi/, 'recap-reconcile'), 'laporan kembali → rekonsiliasi');
  check(edges.some(e => e.kind === 'nav' && /Kembali ke Beranda/.test(e.node) && e.fromComp == null && inFrame(e, 'recap-done') && e.toFrame === Q.FRAME_KEYS['home']), 'laporan tersimpan → Beranda');

  console.log('=== 8. BINDING STYLE ===');
  console.log('  PENDING_TEXT:', Q.PENDING_TEXT.length, '| PENDING_FILLS:', Q.PENDING_FILLS.length, '| textStyle dipasang:', calls.textStyleSets, '| fillStyle dipasang:', calls.fillStyleSets);

  if (process.env.PROBE) {
    const CK = (c) => Q.SETS.catalog.order[Q.SETS.catalog.set.children.indexOf(c)];
    edges.filter(e => e.kind === 'chg' && e.set === 'catalog' && ['semua-s000', 'semua-s112', 'semua-s212'].includes(CK(e.fromComp)))
      .forEach(e => console.log('  PROBE', CK(e.fromComp), '[' + e.node + ']', '→', CK(e.toComp)));
  }
  if (process.env.STATS) {
    const countNodes = (n) => { let c = 1; n.children.forEach(ch => { c += countNodes(ch); }); return c; };
    console.log('=== STATS ===');
    console.log('  total node:', Object.keys(registry).length);
    let sum = 0, maxn = 0, maxName = '';
    frames.forEach((fr, i) => { const c = countNodes(fr); sum += c; if (c > maxn) { maxn = c; maxName = fr.name; } if (process.env.STATS === '2') console.log('   frame ' + i + ' ' + fr.name + ': ' + c + ' node' + (fr.children.find(ch => ch.type === 'INSTANCE') ? ' [instance]' : '')); });
    console.log('  per frame rata2:', Math.round(sum / frames.length), '| maks:', maxn, '(' + maxName + ')');
    let vs = 0, vc = 0, vmax = 0, vmaxName = '';
    Object.keys(Q.SETS).forEach(k => { Q.SETS[k].order.forEach(sk => { const c = countNodes(Q.SETS[k].states[sk]); vs += c; vc++; if (c > vmax) { vmax = c; vmaxName = k + '/' + sk; } }); });
    console.log('  per variant rata2:', Math.round(vs / vc), '| maks:', vmax, '(' + vmaxName + ') | jumlah variant:', vc);
    Object.keys(Q.SETS).forEach(k => {
      const st = Q.SETS[k];
      const arr = st.order.map(sk => sk + ':' + countNodes(st.states[sk]));
      console.log('  ' + k + ' (' + st.order.length + '): total ' + st.order.reduce((a, sk) => a + countNodes(st.states[sk]), 0) + ' | ' + arr.join(' '));
    });
  }
  console.log('=== RINGKASAN ===');
  if (fails.length) {
    console.log('GAGAL (' + fails.length + '):');
    fails.slice(0, 40).forEach(f => console.log('  ✗ ' + f));
    process.exit(1);
  } else {
    console.log('SEMUA PEMERIKSAAN LULUS ✓');
  }
})().catch(e => {
  console.warn = realWarn; console.error = realErr;
  console.error('HARNESS ERROR:', e);
  process.exit(1);
});
