/* ============================================================
   TUAN PUCOK POS — Hi-Fi Generator untuk Figma
   Membangun layar Hi-Fi 1366×1024 native (frame, teks, vektor, color styles & text styles)
   + komponen state interaktif (variant set) dengan prototipe bercabang & stateful seperti website prototipe
   (semua menu × ukuran bisa dipilih, stok habis abu-abu + peringatan, rincian pesanan, transaksi tunai/QRIS)
   dipadukan dengan wireflow stok Lo-Fi (peringatan stok menipis/habis dapat diklik).
   Jalankan: Plugins → Development → Tuan Pucok — Hi-Fi Generator
   ============================================================ */

const W = 1366, H = 1024, HDR_H = 64, STEP_H = 56;

const C = {
  o950: '#1B220C', o900: '#242D10', o800: '#334016', o700: '#47581D', o600: '#5A6E24',
  o500: '#73892F', o400: '#94A84B', o300: '#B9C77E', o200: '#D8E0B0', o100: '#E9EED4', o50: '#F3F6E6',
  paper: '#F5F3E8', card: '#FFFEF8', line: '#E3DFCC', lineSoft: '#EEEADA',
  ink: '#20260F', ink2: '#4A503C', ink3: '#7A7F6D',
  amber: '#D8931F', amberSoft: '#FBF0D8', amberInk: '#8A5A0B', amberLine: '#F0D49A',
  terra: '#BC4B2E', terraSoft: '#FBE7DF', terraInk: '#8E3219', terraLine: '#F2C4B4',
  success: '#4E7A2A', successSoft: '#E6F0D6', successInk: '#3A611C',
  cream: '#FBF8EC', live: '#8FD14F',
  navyBg: '#EDF0F7', navyLine: '#D5DCEB', navyInk: '#3A4660',
  white: '#FFFFFF', backdrop: '#0E1307',
};

/* ---------------- warna ---------------- */
function rgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}
function solid(hex, a) { return { type: 'SOLID', color: rgb(hex), opacity: a == null ? 1 : a }; }
function rgba(hex, a) { const c = rgb(hex); return { r: c.r, g: c.g, b: c.b, a: a == null ? 1 : a }; }
function grad(stops, dir) {
  const T = {
    h: [[1, 0, 0], [0, 1, 0]],
    v: [[0, 1, 0], [-1, 0, 1]],
    d: [[0.7071, 0.7071, -0.2071], [-0.7071, 0.7071, 0.5]],
    d2: [[0.6428, 0.766, -0.2045], [-0.766, 0.6428, 0.5616]],
  };
  return { type: 'GRADIENT_LINEAR', gradientTransform: T[dir || 'v'], gradientStops: stops.map(s => ({ position: s[0], color: rgba(s[1], s[2] == null ? 1 : s[2]) })) };
}
function radial(hex, a) {
  return { type: 'GRADIENT_RADIAL', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: rgba(hex, a) }, { position: 1, color: rgba(hex, 0) }] };
}
function sh(x, y, blur, hex, a, spread, type) {
  return { type: type || 'DROP_SHADOW', color: rgba(hex, a), offset: { x: x, y: y }, radius: blur, spread: spread || 0, visible: true, blendMode: 'NORMAL' };
}

/* ---------------- font ---------------- */
const FONT = { ui: {}, mono: {}, serif: {}, emoji: null };
async function tryFont(family, style) {
  try { const f = { family: family, style: style }; await figma.loadFontAsync(f); return f; } catch (e) { return null; }
}
async function pickFont(cands) {
  for (let i = 0; i < cands.length; i++) { const f = await tryFont(cands[i][0], cands[i][1]); if (f) return f; }
  return { family: 'Inter', style: 'Regular' };
}
async function bootFonts() {
  const UI = 'Plus Jakarta Sans', MONO = 'Space Mono', SERIF = 'Fraunces';
  const uiMap = { regular: ['Regular'], medium: ['Medium'], semibold: ['SemiBold', 'Semi Bold'], bold: ['Bold'], extrabold: ['ExtraBold', 'Extra Bold'] };
  const keys = Object.keys(uiMap);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const cands = [];
    uiMap[k].forEach(function (st) { cands.push([UI, st]); });
    uiMap[k].forEach(function (st) { cands.push(['Inter', st]); });
    FONT.ui[k] = await pickFont(cands);
  }
  FONT.mono.regular = await pickFont([[MONO, 'Regular'], ['Roboto Mono', 'Regular'], ['Inter', 'Regular']]);
  FONT.mono.bold = await pickFont([[MONO, 'Bold'], ['Roboto Mono', 'Bold'], ['Inter', 'Bold']]);
  const serifCands = {
    semibold: [[SERIF, 'SemiBold'], [SERIF, 'Semi Bold'], [SERIF, 'Semi-Bold'], ['Georgia', 'Regular'], ['Inter', 'SemiBold']],
    bold: [[SERIF, 'Bold'], ['Georgia', 'Bold'], ['Inter', 'Bold']],
    italic: [[SERIF, 'SemiBold Italic'], [SERIF, 'Semi Bold Italic'], [SERIF, 'Italic'], ['Georgia', 'Italic'], ['Inter', 'SemiBold']],
  };
  const sk = Object.keys(serifCands);
  for (let i = 0; i < sk.length; i++) FONT.serif[sk[i]] = await pickFont(serifCands[sk[i]]);
  FONT.emoji = await tryFont('Noto Color Emoji', 'Regular');
}

/* ---------------- styles (Color & Text Styles) ---------------- */
const PS = {};      // nama → PaintStyle
const PS_BY_HEX = {}; // hex → PaintStyle
const TS = {};      // nama → { id, font, size, lh, ls } (spec + id TextStyle)
const TS_COLOR = {  // warna teks bawaan per Text Style (TextStyle Figma tidak menyimpan warna)
  'Label/Eyebrow': C.o600, 'Label/Mono 10 Bold': C.ink2, 'Label/Mono 9': C.ink3, 'Label/Field': C.ink3,
  'Body/Lead 16': C.ink2, 'Body/Sub 13.5': C.ink2, 'Body/Note 11.5': C.ink2,
};
// documentAccess "dynamic-page": fillStyleId/textStyleId read-only → binding gaya dilakukan async setelah semua layar jadi
const PENDING_FILLS = [];
const PENDING_TEXT = [];

const COLOR_TOKENS = [
  ['Olive/950', C.o950], ['Olive/900', C.o900], ['Olive/800', C.o800], ['Olive/700', C.o700],
  ['Olive/600', C.o600], ['Olive/500', C.o500], ['Olive/400', C.o400], ['Olive/300', C.o300],
  ['Olive/200', C.o200], ['Olive/100', C.o100], ['Olive/50', C.o50],
  ['Neutral/Paper', C.paper], ['Neutral/Card', C.card], ['Neutral/Line', C.line], ['Neutral/Line Soft', C.lineSoft],
  ['Neutral/Cream', C.cream], ['Ink/Primary', C.ink], ['Ink/Secondary', C.ink2], ['Ink/Muted', C.ink3],
  ['Accent/Amber', C.amber], ['Accent/Amber Soft', C.amberSoft], ['Accent/Amber Ink', C.amberInk],
  ['Accent/Terra', C.terra], ['Accent/Terra Soft', C.terraSoft], ['Accent/Terra Ink', C.terraInk],
  ['Accent/Success', C.success], ['Accent/Success Soft', C.successSoft], ['Accent/Success Ink', C.successInk],
];

function bootColorStyles() {
  COLOR_TOKENS.forEach(function (t) {
    const s = figma.createPaintStyle();
    s.name = 'Tuan Pucok/' + t[0];
    s.paints = [solid(t[1])];
    s.description = 'Token warna Hi-Fi POS Tuan Pucok — ' + t[0];
    PS[t[0]] = s;
    PS_BY_HEX[t[1].toUpperCase()] = s;
  });
}

function mkTS(name, font, size, pct, lsPx) {
  const s = figma.createTextStyle();
  s.name = 'Tuan Pucok/' + name;
  s.fontName = font;
  s.fontSize = size;
  s.lineHeight = { unit: 'PERCENT', value: pct };
  s.letterSpacing = { unit: 'PIXELS', value: lsPx || 0 };
  TS[name] = { id: s.id, font: font, size: size, lh: pct, ls: lsPx || 0 };
}

function bootTextStyles() {
  mkTS('Display/Display 64', FONT.serif.semibold, 64, 103, -1.4);
  mkTS('Display/Display 58', FONT.serif.semibold, 58, 103, -1.3);
  mkTS('Display/Display 48', FONT.serif.semibold, 48, 103, -1.05);
  mkTS('Display/H1 36', FONT.serif.semibold, 36, 108, -0.54);
  mkTS('Display/H2 30', FONT.serif.semibold, 30, 110, -0.36);
  mkTS('Display/H3 29', FONT.serif.semibold, 29, 108, -0.43);
  mkTS('Display/H3 27', FONT.serif.semibold, 27, 110, -0.32);
  mkTS('Display/XXL 56', FONT.serif.semibold, 56, 102, -1.12);
  mkTS('Display/XXL 50', FONT.serif.semibold, 50, 102, -1.0);
  mkTS('Heading/MD 19', FONT.ui.extrabold, 19, 125, -0.19);
  mkTS('Body/Lead 16', FONT.ui.regular, 16, 155, 0);
  mkTS('Body/Sub 13.5', FONT.ui.regular, 13.5, 155, 0);
  mkTS('Body/Base 14', FONT.ui.regular, 14, 140, 0);
  mkTS('Body/Note 11.5', FONT.ui.regular, 11.5, 150, 0);
  mkTS('Label/Eyebrow', FONT.mono.bold, 10, 140, 1.3);
  mkTS('Label/Mono 10 Bold', FONT.mono.bold, 10, 140, 0.6);
  mkTS('Label/Mono 9', FONT.mono.bold, 9, 140, 0.63);
  mkTS('Label/Field', FONT.mono.bold, 9, 140, 0.9);
}

/* ---------------- primitives ---------------- */
function applyFill(node, fill, opacity) {
  if (fill == null) { node.fills = []; return; }
  if (Array.isArray(fill)) { node.fills = fill; return; }
  if (typeof fill === 'object') { node.fills = [fill]; return; }
  const a = opacity == null ? 1 : opacity;
  if (a === 1 && PS_BY_HEX[fill.toUpperCase()]) {
    node.fills = [solid(fill)];
    PENDING_FILLS.push({ node: node, styleId: PS_BY_HEX[fill.toUpperCase()].id });
    return;
  }
  node.fills = [solid(fill, a)];
}

function F(parent, name, x, y, w, h, o) {
  o = o || {};
  const f = figma.createFrame();
  parent.appendChild(f);
  f.name = name;
  f.resize(w, h);
  f.x = x; f.y = y;
  f.fills = []; f.strokes = [];
  f.clipsContent = !!o.clip;
  if (o.r) f.cornerRadius = o.r;
  if (o.fill != null) applyFill(f, o.fill, o.fillA);
  if (o.stroke) { f.strokes = [solid(o.stroke, o.strokeA)]; f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
  if (o.dash) f.dashPattern = o.dash;
  if (o.shadow) f.effects = o.shadow;
  if (o.opacity != null) f.opacity = o.opacity;
  if (o.rot) f.rotation = o.rot;
  return f;
}

function R(parent, name, x, y, w, h, o) {
  o = o || {};
  const r = figma.createRectangle();
  parent.appendChild(r);
  r.name = name;
  r.resize(w, h);
  r.x = x; r.y = y;
  r.fills = []; r.strokes = [];
  if (o.r) r.cornerRadius = o.r;
  if (o.rTL || o.rTR || o.rBL || o.rBR) {
    r.topLeftRadius = o.rTL || 0; r.topRightRadius = o.rTR || 0; r.bottomLeftRadius = o.rBL || 0; r.bottomRightRadius = o.rBR || 0;
  }
  if (o.fill != null) applyFill(r, o.fill, o.fillA);
  if (o.stroke) { r.strokes = [solid(o.stroke, o.strokeA)]; r.strokeWeight = o.sw || 1; r.strokeAlign = 'INSIDE'; }
  if (o.dash) r.dashPattern = o.dash;
  if (o.shadow) r.effects = o.shadow;
  if (o.opacity != null) r.opacity = o.opacity;
  return r;
}

function E(parent, name, x, y, w, h, o) {
  o = o || {};
  const e = figma.createEllipse();
  parent.appendChild(e);
  e.name = name;
  e.resize(w, h);
  e.x = x; e.y = y;
  e.fills = []; e.strokes = [];
  if (o.fill != null) applyFill(e, o.fill, o.fillA);
  if (o.stroke) { e.strokes = [solid(o.stroke, o.strokeA)]; e.strokeWeight = o.sw || 1; e.strokeAlign = o.inside ? 'INSIDE' : 'CENTER'; }
  if (o.shadow) e.effects = o.shadow;
  if (o.opacity != null) e.opacity = o.opacity;
  return e;
}

function glow(parent, cx, cy, w, h, hex, a) {
  const e = E(parent, 'glow', cx - w / 2, cy - h / 2, w, h, {});
  e.fills = [radial(hex, a)];
  return e;
}

/* teks: o = {x,y,w,h,size,font:'ui'|'mono'|'serif',wt,color,ls,lh:number|{pct},align,valign,opacity,ts,name,emoji} */
function T(parent, str, o) {
  o = o || {};
  const t = figma.createText();
  parent.appendChild(t);
  t.name = o.name || ('T · ' + String(str).replace(/\s+/g, ' ').slice(0, 28));
  if (o.emoji && FONT.emoji) {
    t.fontName = FONT.emoji;
    t.fontSize = o.size || 20;
    t.lineHeight = { unit: 'PERCENT', value: 120 };
  } else if (o.ts && TS[o.ts]) {
    const sp = TS[o.ts];
    t.fontName = sp.font;
    t.fontSize = sp.size;
    t.lineHeight = { unit: 'PERCENT', value: sp.lh };
    t.letterSpacing = { unit: 'PIXELS', value: sp.ls };
    PENDING_TEXT.push({ node: t, styleId: sp.id });
    if (!o.color) o.color = TS_COLOR[o.ts] || C.ink;
  } else {
    t.fontName = FONT[o.font || 'ui'][o.wt || 'regular'];
    t.fontSize = o.size || 14;
    const lh = o.lh == null ? 140 : o.lh;
    t.lineHeight = typeof lh === 'number' ? { unit: 'PERCENT', value: lh } : { unit: 'PERCENT', value: lh.pct };
    t.letterSpacing = { unit: 'PIXELS', value: o.ls || 0 };
  }
  t.characters = String(str);
  if (o.color) applyFill(t, o.color, o.opacity);
  t.textAlignHorizontal = o.align || 'LEFT';
  if (o.w != null && o.h != null) {
    t.resize(o.w, o.h);
    t.textAutoResize = 'NONE';
    t.textAlignVertical = o.valign || 'CENTER';
  } else if (o.w != null) {
    t.resize(o.w, 10);
    t.textAutoResize = 'HEIGHT';
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  if (o.opacity != null && o.color) applyFill(t, o.color, o.opacity);
  t.x = o.x || 0; t.y = o.y || 0;
  return t;
}

/* teks kaya (campuran font/warna): segs = [{t, font, wt, color, ts}] */
function richT(parent, o) {
  const full = o.segs.map(s => s.t).join('');
  const t = T(parent, full, { x: o.x, y: o.y, w: o.w, size: o.size, font: o.font || 'serif', wt: o.wt || 'semibold', color: o.color || C.ink, ls: o.ls, lh: o.lh, align: o.align, name: o.name });
  let idx = 0;
  o.segs.forEach(s => {
    if (s.t.length === 0) return;
    const a = idx, b = idx + s.t.length;
    if (s.font) t.setRangeFontName(a, b, FONT[s.font][s.wt || 'semibold']);
    if (s.color) { t.setRangeFills(a, b, [solid(s.color)]); }
    if (s.ls != null) t.setRangeLetterSpacing(a, b, { unit: 'PIXELS', value: s.ls });
    idx = b;
  });
  return t;
}

/* ---------------- ikon vektor (viewBox 24) ---------------- */
const ICONS = {
  'arrow-right': 'M4 12h15M13 6l6 6-6 6',
  'arrow-left': 'M20 12H5M11 6l-6 6 6 6',
  check: 'M4.5 12.5l5 5L20 6.8',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M4 7h16M9 7V4.6h6V7M6.5 7l.9 12.2h9.2L17.5 7M10 11v5M14 11v5',
  refresh: 'M20 11c0-4.4-3.6-8-8-8-2.9 0-5.5 1.6-6.9 4M4 5v4h4M4 13c0 4.4 3.6 8 8 8 2.9 0 5.5-1.6 6.9-4M20 19v-4h-4',
  alert: 'M12 4l9.5 16.5h-19zM12 10v4.5M12 17.5v.01',
  cash: 'M5.5 6h13A2.5 2.5 0 0 1 21 8.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15.5v-7A2.5 2.5 0 0 1 5.5 6zM12 9.4c1.44 0 2.6 1.16 2.6 2.6s-1.16 2.6-2.6 2.6-2.6-1.16-2.6-2.6 1.16-2.6 2.6-2.6zM6.5 9.5h.01M17.5 14.5h.01',
  qr: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5h3.2v3.2h-3.2zM20 13.5v.01M20 20v.01M13.5 20v.01M17.2 17.2h3v3',
  clock: 'M12 3.5c4.7 0 8.5 3.8 8.5 8.5s-3.8 8.5-8.5 8.5-8.5-3.8-8.5-8.5 3.8-8.5 8.5-8.5zM12 7.5V12l3 2',
  printer: 'M7 8V4h10v4M7 17H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-2M7 14h10v6H7z',
  chat: 'M20 12c0 4.4-3.6 8-8 8-1.4 0-2.8-.4-4-1.1L4 20l1.1-4C4.4 14.8 4 13.4 4 12c0-4.4 3.6-8 8-8s8 3.6 8 8z',
  lock: 'M7 10.5h10a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2zM8 10.5V8c0-2.2 1.8-4 4-4s4 1.8 4 4v2.5',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6',
  home: 'M3.5 11L12 4l8.5 7v9h-6V14h-5v6h-6z',
  leaf: 'M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19c2-5 5-8 10-10',
  spark: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z',
  search: 'M10.5 4c3.6 0 6.5 2.9 6.5 6.5s-2.9 6.5-6.5 6.5-6.5-2.9-6.5-6.5 2.9-6.5 6.5-6.5zM15.5 15.5l5 5',
  box: 'M3.5 8L12 3.5 20.5 8v8L12 20.5 3.5 16zM3.5 8L12 12.5 20.5 8M12 12.5v8',
  sync: 'M4 9.5A8 8 0 0 1 18.5 6M20 14.5A8 8 0 0 1 5.5 18M18.5 3v3.2h-3.2M5.5 21v-3.2h3.2',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  receipt: 'M6 3h12v18l-2.2-1.5L13.6 21 12 19.5 10.4 21 8.2 19.5 6 21zM9 8h6M9 12h6M9 16h3.5',
  edit: 'M4 20h4L19.5 8.5l-4-4L4 16zM13.5 6.5l4 4',
  grid: 'M5.5 4h3.5a1.5 1.5 0 0 1 1.5 1.5V9a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 9V5.5A1.5 1.5 0 0 1 5.5 4zM15 4h3.5a1.5 1.5 0 0 1 1.5 1.5V9a1.5 1.5 0 0 1-1.5 1.5H15A1.5 1.5 0 0 1 13.5 9V5.5A1.5 1.5 0 0 1 15 4zM5.5 13.5h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 9 20H5.5A1.5 1.5 0 0 1 4 18.5V15a1.5 1.5 0 0 1 1.5-1.5zM15 13.5h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5H15a1.5 1.5 0 0 1-1.5-1.5V15a1.5 1.5 0 0 1 1.5-1.5z',
  chevron: 'M6 9l6 6 6-6',
};

/* ikon → VectorNode di parent pada (x,y); path 24×24 diskalakan proporsional (tanpa distorsi) */
function icon(parent, name, x, y, size, color, stroke) {
  const v = figma.createVector();
  parent.appendChild(v);
  v.name = 'ico/' + name;
  const k = size / 24;
  const d0 = normPath(ICONS[name] || 'M0 0L0.01 0.01');
  const b = pathBox(d0);
  setVec(v, x + b.minX * k, y + b.minY * k, scalePath(d0, k));
  v.fills = [];
  v.strokes = [solid(color)];
  v.strokeWeight = ((stroke || 1.9) * size / 24);
  v.strokeCap = 'ROUND';
  v.strokeJoin = 'ROUND';
  return v;
}

/* ---------------- komponen: pill, tombol, badge ---------------- */
const PILL_VAR = {
  default: { fill: C.o50, stroke: C.line, color: C.ink2 },
  olive: { fill: C.o100, stroke: C.o300, color: C.o800 },
  'olive-solid': { fill: C.o600, stroke: C.o600, color: C.white },
  amber: { fill: C.amberSoft, stroke: C.amberLine, color: C.amberInk },
  terra: { fill: C.terraSoft, stroke: C.terraLine, color: C.terraInk },
  dark: { fill: C.o900, stroke: C.o900, color: C.cream },
  cream: { fill: C.cream, stroke: C.cream, color: C.o900 },
  navy: { fill: C.navyBg, stroke: C.navyLine, color: C.navyInk },
};

function pill(parent, x, y, label, o) {
  o = o || {};
  const v = PILL_VAR[o.variant || 'default'];
  const h = o.big ? 32 : o.size === 'sm' ? 24 : 28;
  const px = o.big ? 14 : o.size === 'sm' ? 9 : 11;
  const hasDot = !!o.dot;
  const fs = o.big ? 11 : o.size === 'sm' ? 9.5 : 10;
  const f = figma.createFrame();
  parent.appendChild(f);
  f.name = 'Pill · ' + label;
  f.resize(40, h);
  f.fills = []; f.strokes = [solid(v.stroke)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE';
  f.cornerRadius = 999;
  f.x = x; f.y = y;
  let d = null;
  if (hasDot) {
    d = E(f, 'dot', 0, 0, 7, 7, { fill: o.live ? C.live : C.o500 });
  }
  const t = T(f, label, { x: 0, y: 0, size: fs, font: o.mono ? 'mono' : 'ui', wt: 'bold', color: v.color, ls: o.big ? 0.66 : 0.6, lh: 140 });
  f.layoutMode = 'HORIZONTAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'FIXED';
  f.primaryAxisAlignItems = 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  f.itemSpacing = 6;
  f.paddingLeft = px; f.paddingRight = px;
  f.resize(f.width, h);
  f.x = x; f.y = y;
  applyFill(f, v.fill);
  return f;
}

const BTN_VAR = {
  olive: { fill: grad([[0, C.o600], [1, C.o700]], 'v'), color: '#F7F5E6', sh: [sh(0, 8, 18, C.o700, 0.28), sh(0, 1, 0, '#FFFFFF', 0.16, 0, 'INNER_SHADOW')] },
  lime: { fill: grad([[0, C.o300], [1, C.o400]], 'v'), color: C.o950, sh: [sh(0, 10, 22, C.o400, 0.35), sh(0, 1, 0, '#FFFFFF', 0.45, 0, 'INNER_SHADOW')] },
  dark: { fill: solid(C.o900), color: C.cream, sh: [sh(0, 8, 18, C.o950, 0.25)] },
  oliveOutline: { fill: solid(C.o50), color: C.o800, stroke: C.o300, sw: 1.5 },
  ghost: { fill: null, color: C.ink2, stroke: C.line, sw: 1.5 },
  amber: { fill: grad([[0, '#E5A436'], [1, C.amber]], 'v'), color: '#3A2503', sh: [sh(0, 8, 18, C.amber, 0.3)] },
};

function btn(parent, x, y, w, h, label, o) {
  o = o || {};
  const v = BTN_VAR[o.variant || 'olive'];
  const sz = o.size || 'lg';
  const fs = o.fs || (sz === 'xl' ? 15.5 : sz === 'md' ? 13 : 14);
  const rad = o.radius != null ? o.radius : (sz === 'xl' ? 16 : sz === 'md' ? 12 : 14);
  const f = figma.createFrame();
  parent.appendChild(f);
  f.name = 'Btn · ' + label;
  f.resize(w || 120, h);
  f.fills = []; f.strokes = [];
  f.cornerRadius = rad;
  let ic = null;
  if (o.icon) {
    ic = icon(f, o.icon, 0, 0, o.iconSize || (sz === 'xl' ? 18 : sz === 'md' ? 15 : 16), v.color, 2.1);
  }
  const t = T(f, label, { x: 0, y: 0, size: fs, wt: 'bold', color: v.color, ls: 0.15, lh: 140 });
  f.layoutMode = 'HORIZONTAL';
  f.primaryAxisAlignItems = o.left ? 'MIN' : 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  f.itemSpacing = 8;
  if (w == null) {
    f.primaryAxisSizingMode = 'AUTO';
    f.paddingLeft = sz === 'xl' ? 26 : sz === 'lg' ? 20 : 16;
    f.paddingRight = sz === 'xl' ? 26 : sz === 'lg' ? 20 : 16;
  } else {
    f.primaryAxisSizingMode = 'FIXED';
    f.resize(w, h);
  }
  f.counterAxisSizingMode = 'FIXED';
  f.resize(w == null ? f.width : w, h);
  if (o.icon && o.iconSide === 'left') f.insertChild(0, ic);
  f.x = x; f.y = y;
  if (v.fill != null) applyFill(f, v.fill);
  if (v.stroke) { f.strokes = [solid(v.stroke)]; f.strokeWeight = v.sw || 1.5; f.strokeAlign = 'INSIDE'; }
  if (v.sh) f.effects = v.sh;
  return f;
}

/* ---------------- header & stepbar ---------------- */
function headerBarRaw(f) {
  const hdr = F(f, 'Header', 0, 0, W, HDR_H, { fill: grad([[0, C.o950], [0.55, C.o900], [1, '#1F270D']], 'h'), clip: true });
  R(hdr, 'Header hairline', 0, 63, W, 1, { fill: grad([[0, C.o300, 0], [0.5, C.o300, 0.38], [1, C.o300, 0]], 'h') });

  // brand
  const brand = F(hdr, 'Brand', 24, 0, 220, HDR_H, {});
  const logo = F(brand, 'Logo TP', 0, 12, 40, 40, { fill: C.cream, r: 12 });
  T(logo, 'TP', { x: 0, y: 0, w: 40, h: 40, size: 15, wt: 'extrabold', color: C.o900, ls: 0.3, align: 'CENTER', valign: 'CENTER', lh: 120 });
  const badge = F(brand, 'Logo leaf', 26, 7, 18, 18, { fill: C.o500, r: 9, stroke: C.o950, sw: 2 });
  icon(badge, 'leaf', 3.5, 3.5, 11, C.o100, 2.4);
  T(brand, 'TUAN PUCOK', { x: 51, y: 16, size: 16, wt: 'extrabold', color: C.cream, ls: 1.28, lh: 110 });
  T(brand, 'SPESIALIS JUS & KOCOK BUAH', { x: 51, y: 36, size: 8, font: 'mono', wt: 'bold', color: C.o300, ls: 1.04, lh: 140 });

  // center pill
  const cp = F(hdr, 'Status terminal', 0, 15, 260, 34, { fill: solid(C.cream, 0.06), stroke: C.o300, strokeA: 0.24, r: 999 });
  const cdot = E(cp, 'dot live', 0, 0, 7, 7, { fill: C.live });
  const ct1 = T(cp, 'SISTEM POS KASIR', { x: 0, y: 0, size: 10, font: 'mono', wt: 'bold', color: C.o100, ls: 0.9, lh: 140 });
  const cdiv = R(cp, 'divider', 0, 0, 1, 12, { fill: solid(C.o300, 0.32) });
  const ct2 = T(cp, 'REG-01 · AKTIF', { x: 0, y: 0, size: 10, font: 'mono', wt: 'bold', color: C.o100, ls: 0.9, lh: 140 });
  cp.layoutMode = 'HORIZONTAL';
  cp.primaryAxisSizingMode = 'AUTO';
  cp.counterAxisSizingMode = 'FIXED';
  cp.counterAxisAlignItems = 'CENTER';
  cp.itemSpacing = 8;
  cp.paddingLeft = 16; cp.paddingRight = 16;
  cp.resize(cp.width, 34);
  cp.x = Math.round(W / 2 - cp.width / 2); cp.y = 15;

  // right cluster (auto layout row: outlet · divider · user)
  const row = F(hdr, 'Right row', 0, 0, 400, HDR_H, {});
  const outlet = F(row, 'Outlet', 0, 0, 180, 30, {});
  T(outlet, 'OUTLET LOWOKWARU 02 · MALANG', { x: 0, y: 0, size: 9, font: 'mono', wt: 'bold', color: C.o200, ls: 0.72, lh: 135 });
  T(outlet, 'SHIFT PAGI · 08:00–16:00 WIB', { x: 0, y: 14, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.72, lh: 135, opacity: 0.85 });
  outlet.layoutMode = 'VERTICAL';
  outlet.primaryAxisSizingMode = 'AUTO';
  outlet.counterAxisSizingMode = 'AUTO';
  outlet.counterAxisAlignItems = 'MAX';
  outlet.itemSpacing = 2;
  const div = R(row, 'divider', 0, 14, 1, 36, { fill: solid(C.o300, 0.2) });
  const user = F(row, 'User', 0, 0, 200, 36, {});
  const av = F(user, 'Avatar', 0, 0, 36, 36, { fill: grad([[0, C.o300], [1, C.o400]], 'd2'), r: 999 });
  T(av, 'S', { x: 0, y: 0, w: 36, h: 36, size: 14, wt: 'extrabold', color: C.o950, align: 'CENTER', valign: 'CENTER', lh: 120 });
  const un = T(user, 'Kasir #01 · Siti', { x: 45, y: 0, size: 12.5, wt: 'bold', color: C.cream, lh: 120 });
  const usDot = E(user, 'dot live', 45, 0, 6, 6, { fill: C.live });
  const ust = T(user, 'ONLINE TERVERIFIKASI', { x: 56, y: 0, size: 8, font: 'mono', wt: 'bold', color: C.o300, ls: 0.64, lh: 140 });
  // manual place user children
  av.x = 0; av.y = 0;
  un.x = 45; un.y = 6;
  usDot.x = 45; usDot.y = 26;
  ust.x = 56; ust.y = 21.5;
  user.resize(45 + Math.max(un.width, 11 + ust.width), 36);
  div.resize(1, 36);
  row.layoutMode = 'HORIZONTAL';
  row.primaryAxisSizingMode = 'AUTO';
  row.counterAxisSizingMode = 'FIXED';
  row.counterAxisAlignItems = 'CENTER';
  row.primaryAxisAlignItems = 'MIN';
  row.itemSpacing = 16;
  row.resize(row.width, HDR_H);
  row.x = W - 24 - row.width; row.y = 0;
  return hdr;
}

function stepbarRaw(f, steps, activeN, right) {
  const sb = F(f, 'Stepbar', 0, HDR_H, W, STEP_H, { fill: C.card });
  R(sb, 'border', 0, STEP_H - 1, W, 1, { fill: C.line });
  const list = F(sb, 'Steps', 24, 0, 900, STEP_H, {});
  steps.forEach((s, i) => {
    const st = s.n < activeN ? 'done' : s.n === activeN ? 'active' : 'todo';
    const stepF = F(list, 'Step ' + s.n + ' · ' + s.label + ' (' + st + ')', 0, 0, 100, 34, {});
    const p = F(stepF, 'Pill', 0, 0, 100, 34, { r: 999 });
    if (st === 'active') { applyFill(p, C.o700); p.effects = [sh(0, 5, 12, C.o700, 0.25)]; }
    const numBg = st === 'done' ? C.o500 : st === 'active' ? C.o300 : C.lineSoft;
    const numFg = st === 'done' ? C.white : st === 'active' ? C.o950 : C.ink3;
    const num = E(p, 'num', 0, 0, 22, 22, { fill: numBg });
    let chk = null;
    if (st === 'done') { chk = icon(p, 'check', 0, 0, 12, numFg, 2.6); }
    else T(p, String(s.n), { x: 0, y: 0, w: 22, h: 22, size: 11, font: 'mono', wt: 'bold', color: numFg, align: 'CENTER', valign: 'CENTER', lh: 120 });
    const lbl = T(p, s.label, { x: 0, y: 0, size: 12.5, wt: st === 'active' ? 'bold' : 'semibold', color: st === 'done' ? C.o700 : st === 'active' ? C.cream : C.ink3, lh: 140 });
    p.layoutMode = 'HORIZONTAL';
    p.primaryAxisSizingMode = 'AUTO';
    p.counterAxisSizingMode = 'FIXED';
    p.counterAxisAlignItems = 'CENTER';
    p.itemSpacing = 8;
    p.paddingLeft = 12; p.paddingRight = 12;
    p.resize(p.width, 34);
    p.x = 0; p.y = 0;
    if (chk) { chk.layoutPositioning = 'ABSOLUTE'; chk.x = 12 + 5; chk.y = 11; }
    const lineWrap = F(stepF, 'line', 0, 0, 28, 8, {});
    R(lineWrap, 'bar', 3, 3.25, 22, 1.5, { fill: st === 'done' ? C.o400 : st === 'active' ? C.o300 : C.line, r: 1 });
    stepF.layoutMode = 'HORIZONTAL';
    stepF.primaryAxisSizingMode = 'AUTO';
    stepF.counterAxisSizingMode = 'FIXED';
    stepF.counterAxisAlignItems = 'CENTER';
    stepF.itemSpacing = 0;
    stepF.resize(stepF.width, 34);
    stepF.x = 0; stepF.y = 0;
  });
  list.layoutMode = 'HORIZONTAL';
  list.primaryAxisSizingMode = 'AUTO';
  list.counterAxisSizingMode = 'FIXED';
  list.counterAxisAlignItems = 'CENTER';
  list.itemSpacing = 0;
  list.resize(list.width, 34);
  list.x = 24; list.y = 11;

  if (right && right.length) {
    const rp = F(sb, 'Stepbar right', 0, 0, 400, 34, {});
    let cx = 0;
    right.forEach(r => {
      if (typeof r === 'string') r = { label: r };
      if (r.kind === 'role') { const rt = roleTogglePill(rp, cx, r.active, r.act); cx += rt.width + 8; return; }
      const p = pill(rp, cx, 0, r.label, { mono: r.mono !== false, variant: r.variant || 'default', dot: r.dot, live: r.live });
      cx += p.width + 8;
    });
    rp.resize(Math.max(0, cx - 8), 34);
    rp.x = W - 24 - rp.width; rp.y = 11;
  }
  return sb;
}

/* toggle peran KARYAWAN / OWNER di sisi kanan stepbar layar stok */
function roleTogglePill(parent, x, active, o) {
  const h = 34;
  const f = F(parent, 'role-toggle', x, 0, 200, h, { fill: C.o50, stroke: C.line, r: 999 });
  const lw = F(f, 'lbl', 0, 0, 10, 12, {});
  const lt = T(lw, 'PERAN', { x: 0, y: 0, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.85, lh: 140 });
  lw.resize(Math.ceil(lt.width) + 5, lt.height);
  ['KARYAWAN', 'OWNER'].forEach(nm => {
    const on = active === nm.toLowerCase();
    const b = F(f, 'role · ' + nm + (on ? ' (on)' : ''), 0, 0, 80, 28, { fill: on ? C.o700 : null, r: 999, shadow: on ? [sh(0, 4, 10, C.o700, 0.25)] : null });
    if (!on && o) act(b, nm === 'OWNER' ? o.toOwner : o.toKaryawan);
    T(b, nm, { x: 0, y: 0, size: 10, font: 'mono', wt: 'bold', color: on ? C.cream : C.ink2, ls: 0.6, lh: 140 });
    b.layoutMode = 'HORIZONTAL';
    b.primaryAxisSizingMode = 'AUTO';
    b.counterAxisSizingMode = 'FIXED';
    b.primaryAxisAlignItems = 'CENTER';
    b.counterAxisAlignItems = 'CENTER';
    b.paddingLeft = 13; b.paddingRight = 13;
    b.resize(b.width, 28);
  });
  f.layoutMode = 'HORIZONTAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'FIXED';
  f.counterAxisAlignItems = 'CENTER';
  f.primaryAxisAlignItems = 'CENTER';
  f.itemSpacing = 3;
  f.paddingLeft = 12; f.paddingRight = 4;
  f.resize(f.width, h);
  f.x = x; f.y = 0;
  return f;
}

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

/* ---------------- app frame & latar ---------------- */
function newAppFrame(page, name, col, row) {
  const f = F(page, name, col * (W + 140), row * (H + 150), W, H, { fill: C.paper, clip: true });
  glow(f, 1202, -102, 900, 420, C.o400, 0.16);
  glow(f, -82, 1106, 700, 420, C.o500, 0.13);
  return f;
}

function pageHead(f, y, eyebrow, title, sub, rightPills, opts) {
  opts = opts || {};
  const top = y;
  const left = F(f, 'Page head', 28, top, 800, 40, {});
  const eb = T(left, eyebrow, { x: 0, y: 0, ts: 'Label/Eyebrow' });
  const ti = T(left, title, { x: 0, y: opts.compact ? 20 : 22, ts: opts.ts || 'Display/H1 36' });
  let h = (opts.compact ? 20 : 22) + ti.height;
  if (sub) { const s = T(left, sub, { x: 0, y: h + 6, w: 800, ts: 'Body/Sub 13.5' }); h = h + 6 + s.height; }
  left.resize(800, h); left.y = top;
  if (rightPills && rightPills.length) {
    let cx = 0; const box = F(f, 'Head right', 0, 0, 500, 30, {});
    rightPills.forEach(r => { const p = pill(box, cx, 0, r.label, { mono: r.mono !== false, variant: r.variant || 'default', dot: r.dot, live: r.live }); cx += p.width + 8; });
    box.resize(Math.max(0, cx - 8), 30);
    box.x = W - 28 - box.width; box.y = top + Math.max(0, h / 2 - 15);
  }
  return h;
}

/* ---------------- data demo (satu pesanan contoh) ---------------- */
const ORDER_ITEMS = [
  { name: 'Durian Kocok Original', size: 'Jumbo', sku: 'DR-KC-02', qty: 1, unit: 12000, tops: [], stock: 0, accent: ['#F2EFCF', '#D5CE86'], emoji: '🍈', emoji2: '' },
  { name: 'Alpukat Kocok Original', size: 'Jumbo', sku: 'AP-KC-02', qty: 1, unit: 12000, base: 10000, tops: ['Keju'], stock: 24, accent: ['#EEF3D5', '#C6DD8B'], emoji: '🥑', emoji2: '' },
  { name: 'Mangga Keju', size: 'Kecil', sku: 'MG-KJ-01', qty: 2, unit: 8000, tops: [], stock: 18, accent: ['#FFF0C6', '#FFD166'], emoji: '🥭', emoji2: '🧀' },
];
const ORDER = {
  id: '#TP-0824', fullId: '#TP-0824-1430', type: 'TAKEAWAY',
  total: 40000, cups: 4, lines: 3,
  cashIn: 100000, change: 60000,
  trx: 'TRX-007', time: '14:32',
};

const fmt = n => 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* === SALES STEPS === */
const SALES_STEPS = [
  { n: 1, label: 'Beranda' }, { n: 2, label: 'Pesanan' }, { n: 3, label: 'Cek Stok' }, { n: 4, label: 'Ringkasan' }, { n: 5, label: 'Pembayaran' },
];
const salesRight = extra => ['ORDER #TP-0824', 'SHIFT PAGI'].concat(extra || []);

/* ============================================================
   SCREEN 00 — BERANDA (HUB MODUL)
   ============================================================ */
function sHome(f) {
  headerBar(f);
  const base = HDR_H + 18; // 82
  const leftW = 760, leftX = 28;

  // --- hero kiri ---
  const pills = [['TERMINAL KASIR AKTIF', { variant: 'olive', dot: true }], ['SHIFT PAGI · 08:00–16:00 WIB', {}], ['REG-01 · LOWOKWARU 02', {}]];
  let px = leftX;
  pills.forEach(p => { const n = pill(f, px, base + 8, p[0], p[1]); px += n.width + 8; });

  const dispY = base + 8 + 28 + 14;
  const disp = richT(f, {
    x: leftX, y: dispY, w: null, size: 64, lh: 103, ls: -1.4, name: 'H1 · Selamat datang',
    segs: [{ t: 'Selamat datang di ', color: C.ink }, { t: 'Tuan\nPucok.', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  const leadY = dispY + disp.height + 12;
  const lead = T(f, 'Pilih modul untuk memulai aktivitas kasir hari ini.', { x: leftX, y: leadY, ts: 'Body/Lead 16' });

  const flowY = leadY + lead.height + 18;
  const flow = F(f, 'Flow chain', leftX, flowY, 560, 33, { fill: solid(C.card, 0.75), stroke: C.o300, r: 999, dash: [5, 4] });
  const fcParts = [['ALUR WORKFLOW', C.o600], ['Pilih transaksi', C.ink2], ['→', C.o500], ['Verifikasi', C.ink2], ['→', C.o500], ['Finalisasi', C.ink2]];
  let fx = 16;
  fcParts.forEach(p => {
    const t = T(flow, p[0], { x: fx, y: 0, w: 400, h: 33, size: 10.5, font: 'mono', wt: 'bold', color: p[1], ls: 0.735, lh: 140 });
    t.textAutoResize = 'WIDTH_AND_HEIGHT'; t.x = fx; t.y = (33 - t.height) / 2;
    fx += t.width + 10;
  });
  flow.resize(fx - 10 + 16, 33);

  const heroH = Math.max(flowY + 33 - base, 170);

  // --- kartu kas ---
  const kasX = W - 28 - 328, kasY = base;
  const kas = F(f, 'Metrik kas aktif', kasX, kasY, 328, heroH, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd2'), r: 24, clip: true, shadow: [sh(0, 16, 36, C.o950, 0.3)] });
  glow(kas, 368, 40, 160, 160, C.o300, 0.28);
  T(kas, 'METRIK KAS AKTIF', { x: 22, y: 18, size: 9.5, font: 'mono', wt: 'bold', color: C.o300, ls: 1.045, lh: 140 });
  const liveChip = F(kas, 'Live sync', 328 - 22 - 88, 16, 88, 21, { fill: solid(C.o300, 0.12), r: 999 });
  E(liveChip, 'dot live', 9, 7, 7, 7, { fill: C.live });
  T(liveChip, 'LIVE SYNC', { x: 22, y: 0, w: 60, h: 21, size: 9, font: 'mono', wt: 'bold', color: C.o200, ls: 0.5, valign: 'CENTER' });
  T(kas, 'Rp 2.450.000', { x: 22, y: 46, size: 38, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.38, lh: 110 });
  T(kas, 'Saldo sistem · Laci kasir Reg-01', { x: 22, y: 92, size: 11.5, color: C.cream, opacity: 0.62, lh: 140 });

  // sparkline
  const spY = Math.min(heroH - 14 - 50, 116);
  const pts = [[0, 34], [22, 30], [44, 33], [66, 24], [88, 27], [110, 18], [132, 22], [154, 14], [176, 17], [198, 8], [220, 11]];
  const sx = 284 / 220, sy = 50 / 44;
  const pp = pts.map(p => (p[0] * sx).toFixed(1) + ' ' + (p[1] * sy).toFixed(1));
  const lineD = 'M' + pp.join('L');
  const areaV = figma.createVector(); kas.appendChild(areaV);
  areaV.name = 'spark area';
  setVec(areaV, 22, spY, lineD + 'L284 50L0 50Z');
  areaV.fills = [solid(C.o300, 0.18)]; areaV.strokes = [];
  const lineV = figma.createVector(); kas.appendChild(lineV);
  lineV.name = 'spark line';
  setVec(lineV, 22, spY, lineD);
  lineV.fills = []; lineV.strokes = [solid(C.o300)]; lineV.strokeWeight = 2; lineV.strokeCap = 'ROUND'; lineV.strokeJoin = 'ROUND';
  E(kas, 'spark dot', 22 + 284 - 3.2, spY + 11 * sy - 3.2, 6.4, 6.4, { fill: C.o100 });

  // --- grid modul ---
  const footY = H - 18 - 14;
  const gridY = base + heroH + 14;
  const gridH = footY - 14 - gridY;
  const colW = (1310 - 32) / 3;

  const cards = [
    {
      no: '01', kicker: 'POINT OF SALE HARIAN', word: 'POS', emoji: '🥤', chip: '[ LAYAR POS STANDAR ]', pos: true,
      title: 'Transaksi Penjualan', ps: 'Input pesanan kasir, cetak struk, dan pembayaran pelanggan tunai maupun QRIS secara instan.',
      meta: '9 VARIAN MENU · TUNAI & QRIS · STRUK 58MM', btn: 'BUKA TRANSAKSI', bv: 'lime', badge: null,
    },
    {
      no: '02', kicker: 'INVENTARIS & LOGISTIK OUTLET', word: 'INV', emoji: '📦', chip: '[ INVENTARIS BAHAN ]', pos: false,
      title: 'Status Stok & Bahan Baku', ps: 'Monitor kuota bahan baku buah, sirup, gula, dan stok cup kemasan per shift harian secara akurat.',
      meta: '8 BAHAN BAKU · RECIPE ENGINE · NOTIF OWNER', btn: 'CEK STOK GUDANG', bv: 'oliveOutline', badge: '! 3 BAHAN MENIPIS',
    },
    {
      no: '03', kicker: 'VERIFIKASI & TUTUP BUKU SHIFT', word: 'CALC', emoji: '🧾', chip: '[ MODUL REKAP SHIFT AKTIF ]', pos: false,
      title: 'Rekapitulasi Penjualan', ps: 'Review seluruh transaksi shift berjalan, koreksi kesalahan input, verifikasi kas fisik, dan finalisasi tutup shift kasir.',
      meta: '6 TRANSAKSI · 11 CUP · Rp 118.000', btn: 'MULAI REKAP SHIFT', bv: 'dark', badge: null,
    },
  ];

  cards.forEach((c, i) => {
    const x = 28 + i * (colW + 16);
    const card = F(f, 'Modul ' + c.no + ' · ' + c.title, x, gridY, colW, gridH, {
      fill: c.pos ? grad([[0, '#2E3A14'], [1, C.o950]], 'd2') : C.card,
      stroke: c.pos ? '#2E3A14' : C.line, r: 24, clip: true, shadow: [sh(0, 12, 32, '#2B3315', 0.07)],
    });
    const innerW = colW - 36;
    // top row
    const tag = F(card, 'mc-no', 18, 16, 30, 21, { fill: c.pos ? solid(C.o300, 0.18) : C.o100, r: 7 });
    T(tag, c.no, { x: 0, y: 0, w: 30, h: 21, size: 10.5, font: 'mono', wt: 'bold', color: c.pos ? C.o200 : C.o800, align: 'CENTER', valign: 'CENTER' });
    T(card, c.kicker, { x: 18 + 30 + 10, y: 16 + 4, size: 9.5, font: 'mono', wt: 'bold', color: c.pos ? C.o300 : C.ink3, ls: 1.045, lh: 140 });

    // teks bawah (diukur dulu)
    const pT = T(card, c.ps, { x: 18, y: 0, w: innerW, size: 12.5, lh: 150, color: c.pos ? C.cream : C.ink2, opacity: c.pos ? 0.74 : 1 });
    const pH = pT.height;
    const btnY = gridH - 18 - 46;
    const metaY = btnY - 12 - 13;
    const pY = metaY - 10 - pH;
    const h2Y = pY - 5 - 28;
    pT.y = pY;
    T(card, c.title, { x: 18, y: h2Y, size: 20, wt: 'extrabold', color: c.pos ? C.cream : C.ink, ls: -0.2, lh: 140 });
    T(card, c.meta, { x: 18, y: metaY, size: 9, font: 'mono', wt: 'bold', color: c.pos ? C.o300 : C.ink3, ls: 0.54, lh: 140 });
    const cta = btn(card, 18, btnY, innerW, 46, c.btn, { variant: c.bv, size: 'lg', icon: 'arrow-right', iconSide: 'right' });
    act(cta, navTo(['welcome', 'stock-status', 'recap-report'][i]));

    // area ilustrasi
    const artTop = 16 + 21 + 11, artBottom = h2Y - 12, artH = artBottom - artTop;
    const art = F(card, 'mc-art', 18, artTop, innerW, artH, {
      r: 18, clip: true,
      fill: c.pos ? grad([[0, '#3C4A19'], [1, C.o900]], 'd') : grad([[0, '#F1F3E2'], [1, '#DEE5C4']], 'd'),
    });
    T(art, c.word, { x: 14, y: 2, size: 92, font: 'serif', wt: 'bold', color: c.pos ? C.o300 : C.o700, opacity: c.pos ? 0.22 : 0.15, ls: -3.68, lh: 100, name: 'mc-word ' + c.word });
    const orbX = innerW - 18 - 88, orbY = (artH - 88) / 2;
    const orb = E(art, 'mc-orb', orbX, orbY, 88, 88, { fill: grad([[0, '#FDFCF2'], [1, C.o100]], 'd2'), shadow: [sh(0, 14, 28, C.o950, 0.25), sh(0, -6, 12, C.o700, 0.12, 0, 'INNER_SHADOW')] });
    const em = T(art, c.emoji, { x: 0, y: 0, emoji: true, size: 44 });
    em.x = orbX + (88 - em.width) / 2; em.y = orbY + (88 - em.height) / 2;

    const chip = F(art, 'mc-chip', 12, artH - 11 - 23, 40, 23, { fill: c.pos ? solid(C.o300, 0.16) : solid(C.card, 0.78), r: 7 });
    const ct = T(chip, c.chip, { x: 9, y: 0, w: 300, h: 23, size: 9, font: 'mono', wt: 'bold', color: c.pos ? C.o200 : C.o800, ls: 0.63, valign: 'CENTER' });
    ct.textAutoResize = 'WIDTH_AND_HEIGHT'; ct.y = (23 - ct.height) / 2; ct.x = 9;
    chip.resize(ct.x + ct.width + 9, 23);

    if (c.badge) {
      const bd = F(art, 'mc-badge', 0, 10, 140, 23, { fill: C.amber, r: 8 });
      const bt = T(bd, c.badge, { x: 9, y: 0, size: 9, font: 'mono', wt: 'bold', color: '#3A2503', ls: 0.45, lh: 140 });
      bt.y = (23 - bt.height) / 2;
      bd.resize(bt.width + 18, 23);
      bd.x = innerW - 10 - bd.width;
    }
  });

  // --- footer ---
  T(f, 'TUAN PUCOK · LOWOKWARU 02 — JL. SOEKARNO HATTA NO. 44, MALANG', { x: 32, y: footY, size: 9.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.665, lh: 140 });
  richT(f, {
    x: 0, y: footY, size: 9.5, font: 'mono', wt: 'bold', ls: 0.665, lh: 140,
    segs: [{ t: 'TELP 0812-3344-5566 · @TUANPUCOK.MALANG · ', color: C.ink3 }, { t: 'TERMINAL 01 ONLINE', font: 'mono', wt: 'bold', color: C.o700 }],
  });
  const last = f.children[f.children.length - 1];
  last.x = W - 32 - last.width;
}

/* ============================================================
   SCREEN 01 — LAYAR SAMBUTAN (DARK)
   ============================================================ */
function sWelcome(f) {
  headerBar(f);
  stepbar(f, SALES_STEPS, 1, salesRight());
  const top = HDR_H + STEP_H; // 120
  const contH = H - top; // 904
  const dark = F(f, 'Content dark', 0, top, W, contH, { fill: grad([[0, C.o950], [0.5, C.o900], [1, '#1A210B']], 'd2'), clip: true });
  glow(dark, W / 2, 0.38 * contH, 600, 360, C.o400, 0.22);

  const inX = 28, inW = W - 56, inTop = 18, inBottom = contH - 14;

  // ribbon
  const rib = F(dark, 'Ribbon', 0, inTop, inW, 31, {});
  const chips = [['STATUS TERMINAL', 'READY · STANDBY'], ['SHIFT', 'PAGI · 08:00 – 16:00 WIB'], ['LOKASI', 'LOWOKWARU 02 — MALANG']];
  let cx = 0;
  chips.forEach(ch => {
    const c = F(rib, 'Ribbon chip', cx, 0, 200, 31, { fill: solid(C.o300, 0.1), stroke: C.o300, strokeA: 0.22, r: 999 });
    const i = T(c, ch[0], { x: 0, y: 0, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.9, lh: 140 });
    const b = T(c, ch[1], { x: 0, y: 0, size: 12, wt: 'semibold', color: C.cream, lh: 140 });
    i.x = 0; i.y = 0; b.x = 0; b.y = 0;
    c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED';
    c.counterAxisAlignItems = 'CENTER'; c.itemSpacing = 10; c.paddingLeft = 16; c.paddingRight = 16;
    c.resize(c.width, 31); c.x = cx; c.y = 0;
    cx += c.width + 10;
  });
  rib.resize(cx - 10, 31); rib.x = inX + (inW - rib.width) / 2;

  const cardX = inX + (inW - 830) / 2;
  const cardY = inTop + 31 + 13;
  const footH = 13;
  const footY = inBottom - footH;
  const cardH = footY - 13 - cardY;
  const card = F(dark, 'Welcome card', cardX, cardY, 830, cardH, {
    fill: C.cream, r: 30, clip: true,
    shadow: [sh(0, 30, 70, '#000000', 0.4)],
    stroke: C.o300, strokeA: 0.08, sw: 8,
  });
  card.strokeAlign = 'OUTSIDE';

  glow(card, 415, 0, 480, 260, C.o400, 0.2);

  // ukur blok untuk memusatkan vertikal
  const D_TAG = 23, D_RING = 100, GAP = 13;
  const dispH = Math.ceil(58 * 1.03 * 2);
  const tmpP = T(card, 'Sentuh tombol di bawah untuk membuka katalog jus buah dan memulai pencatatan pesanan pelanggan.', { x: 0, y: 0, w: 540, size: 15.5, lh: 155, align: 'CENTER', color: C.ink2 });
  const pH = tmpP.height; tmpP.remove();
  const totalH = D_RING + 10 + D_TAG + GAP + dispH + GAP + pH + GAP + 52 + GAP + 14;
  let y = Math.max(28, (cardH - totalH) / 2);

  // emblem
  const ring = E(card, 'Ring', 365, y, 100, 100, { fill: grad([[0, '#F6F8EC'], [1, '#C9D896']], 'd2'), shadow: [sh(0, 14, 30, C.o700, 0.22), sh(0, 0, 0, C.o700, 0.12, 0, 'DROP_SHADOW')] });
  const ringIn = E(card, 'Ring inner', 365 + 4, y + 4, 92, 92, { stroke: C.card, strokeA: 0.55, sw: 8, inside: true });
  const em = T(card, '🥤', { x: 0, y: 0, emoji: true, size: 48 });
  em.x = 365 + (100 - em.width) / 2; em.y = y + (100 - em.height) / 2;
  y += D_RING + 10;
  const tag = F(card, 'Emblem tag', 0, y, 220, D_TAG, { fill: C.o700, r: 999 });
  const tagT = T(tag, 'POS KASIR SIAP MELAYANI', { x: 0, y: 0, size: 9.5, font: 'mono', wt: 'bold', color: C.cream, ls: 1.33, lh: 140 });
  tagT.x = 12; tagT.y = (D_TAG - tagT.height) / 2;
  tag.resize(tagT.width + 24, D_TAG); tag.x = cardX ? (830 - tag.width) / 2 : 0;
  y += D_TAG + GAP;

  richT(card, {
    x: 0, y: y, w: 830, align: 'CENTER', size: 58, lh: 103, ls: -1.3, name: 'H1 · Sambutan',
    segs: [{ t: 'Pelanggan datang?\n', color: C.ink }, { t: 'Mulai pesanan baru.', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  y += dispH + GAP;

  T(card, 'Sentuh tombol di bawah untuk membuka katalog jus buah dan memulai pencatatan pesanan pelanggan.', { x: 145, y: y, w: 540, size: 15.5, lh: 155, align: 'CENTER', color: C.ink2 });
  y += pH + GAP;

  const b = btn(card, 0, y, null, 52, 'Mulai Pesanan Baru', { variant: 'lime', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  b.x = (830 - b.width) / 2;
  act(b, navTo(2));
  y += 52 + GAP;

  const meta = richT(card, {
    x: 0, y: y, align: 'CENTER', size: 10, font: 'mono', wt: 'bold', ls: 0.8, lh: 140,
    segs: [
      { t: 'ORDER AKTIF ', color: C.ink3 }, { t: '#TP-0824', font: 'mono', wt: 'bold', color: C.o700 },
      { t: ' · ANTREAN ', color: C.ink3 }, { t: '#00', font: 'mono', wt: 'bold', color: C.o700 },
      { t: ' · KASIR ', color: C.ink3 }, { t: 'SITI', font: 'mono', wt: 'bold', color: C.o700 },
    ],
  });
  meta.x = (830 - meta.width) / 2;

  // footer
  const ft1 = T(dark, 'SISTEM ORDER CEPAT · TOUCHSCREEN 1366×1024 · ANTREAN: #00', { x: 0, y: footY, size: 9.5, font: 'mono', wt: 'bold', color: C.o300, ls: 0.95, lh: 140 });
  const ft2 = T(dark, '← Kembali ke Beranda', { x: 0, y: footY, size: 10, font: 'mono', wt: 'bold', color: C.o200, ls: 0.6, lh: 140 });
  ft2.textDecoration = 'UNDERLINE';
  const totalW = ft1.width + 18 + ft2.width;
  ft1.x = inX + (inW - totalW) / 2;
  ft2.x = ft1.x + ft1.width + 18;
  act(ft2, navTo(0));
}

/* ============================================================
   HELPERS KHUSUS LAYAR PENJUALAN
   ============================================================ */
/* arc SVG (A/a) → deretan cubic bezier absolut; Figma vectorPaths tidak menerima arc */
function arcToCubics(x1, y1, rx, ry, rot, fa, fs, x2, y2) {
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return [[x1, y1, x2, y2, x2, y2]];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const ph = rot * Math.PI / 180, co = Math.cos(ph), si = Math.sin(ph);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const xp = co * dx + si * dy, yp = -si * dx + co * dy;
  const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lam > 1) { const s = Math.sqrt(lam); rx *= s; ry *= s; }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const den = rx * rx * yp * yp + ry * ry * xp * xp;
  let k = den ? Math.sqrt(Math.max(0, num / den)) : 0;
  if (fa === fs) k = -k;
  const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx;
  const cx = co * cxp - si * cyp + (x1 + x2) / 2, cy = si * cxp + co * cyp + (y1 + y2) / 2;
  const ang = function (ux, uy, vx, vy) {
    const dot = ux * vx + uy * vy;
    const len = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1;
    let a = Math.acos(Math.max(-1, Math.min(1, dot / len)));
    if (ux * vy - uy * vx < 0) a = -a;
    return a;
  };
  const ux = (xp - cxp) / rx, uy = (yp - cyp) / ry;
  const vx = (-xp - cxp) / rx, vy = (-yp - cyp) / ry;
  const a0 = ang(1, 0, ux, uy);
  let da = ang(ux, uy, vx, vy);
  if (!fs && da > 0) da -= 2 * Math.PI;
  if (fs && da < 0) da += 2 * Math.PI;
  const segs = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2)));
  const step = da / segs, t = (4 / 3) * Math.tan(step / 4);
  const pt = function (a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + co * rx * c - si * ry * s, cy + si * rx * c + co * ry * s, -co * rx * s - si * ry * c, -si * rx * s + co * ry * c];
  };
  const out = [];
  for (let i = 0; i < segs; i++) {
    const p0 = pt(a0 + i * step), p1 = pt(a0 + (i + 1) * step);
    out.push([p0[0] + t * p0[2], p0[1] + t * p0[3], p1[0] - t * p1[2], p1[1] - t * p1[3], p1[0], p1[1]]);
  }
  return out;
}
/* normalisasi SVG path → hanya M/L/Q/C/Z absolut (syarat vectorPaths Figma); H/V/S/T/arc & relatif dikonversi */
function normPath(d) {
  const toks = String(d).match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
  const out = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, pcx = 0, pcy = 0, ptype = '';
  const R = n => String(Math.round(n * 100) / 100);
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/^[A-Za-z]$/.test(toks[i])) cmd = toks[i++];
    if (!cmd) { i++; continue; }
    const up = cmd.toUpperCase(), rel = cmd !== up;
    if (up === 'Z') { out.push('Z'); x = sx; y = sy; pcx = x; pcy = y; ptype = 'Z'; cmd = ''; continue; }
    if (up === 'M') {
      const nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0);
      out.push('M', R(nx), R(ny));
      x = nx; y = ny; sx = x; sy = y; pcx = x; pcy = y; ptype = 'M';
      cmd = rel ? 'l' : 'L';
    } else if (up === 'L') {
      const nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0);
      out.push('L', R(nx), R(ny)); x = nx; y = ny; pcx = x; pcy = y; ptype = 'L';
    } else if (up === 'H') {
      const nx = num() + (rel ? x : 0);
      out.push('L', R(nx), R(y)); x = nx; pcx = x; pcy = y; ptype = 'H';
    } else if (up === 'V') {
      const ny = num() + (rel ? y : 0);
      out.push('L', R(x), R(ny)); y = ny; pcx = x; pcy = y; ptype = 'V';
    } else if (up === 'C' || up === 'S') {
      let c1x, c1y;
      if (up === 'C') { c1x = num() + (rel ? x : 0); c1y = num() + (rel ? y : 0); }
      else if (ptype === 'C') { c1x = 2 * x - pcx; c1y = 2 * y - pcy; }
      else { c1x = x; c1y = y; }
      const c2x = num() + (rel ? x : 0), c2y = num() + (rel ? y : 0), nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0);
      out.push('C', R(c1x), R(c1y), R(c2x), R(c2y), R(nx), R(ny));
      pcx = c2x; pcy = c2y; x = nx; y = ny; ptype = 'C';
    } else if (up === 'Q' || up === 'T') {
      let qx, qy;
      if (up === 'Q') { qx = num() + (rel ? x : 0); qy = num() + (rel ? y : 0); }
      else if (ptype === 'Q') { qx = 2 * x - pcx; qy = 2 * y - pcy; }
      else { qx = x; qy = y; }
      const nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0);
      out.push('Q', R(qx), R(qy), R(nx), R(ny));
      pcx = qx; pcy = qy; x = nx; y = ny; ptype = 'Q';
    } else if (up === 'A') {
      const rx = num(), ry = num(), rot = num(), fa = num(), fs = num(), nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0);
      arcToCubics(x, y, rx, ry, rot, fa, fs, nx, ny).forEach(function (s) { out.push('C', R(s[0]), R(s[1]), R(s[2]), R(s[3]), R(s[4]), R(s[5])); });
      x = nx; y = ny; pcx = x; pcy = y; ptype = 'A';
    } else { i++; continue; }
  }
  return out.join(' ');
}
/* bbox path SVG yang sudah dinormalisasi (M/L/Q/C/Z absolut) */
function pathBox(d) {
  const toks = d.match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const add = (px, py) => { if (px < minX) minX = px; if (px > maxX) maxX = px; if (py < minY) minY = py; if (py > maxY) maxY = py; };
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) { cmd = toks[i++]; if (cmd === 'Z' || cmd === 'z') { x = sx; y = sy; continue; } }
    const up = cmd.toUpperCase(), rel = cmd !== up;
    if (up === 'M' || up === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; add(x, y); if (up === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; } }
    else if (up === 'H') { let nx = num(); if (rel) nx += x; x = nx; add(x, y); }
    else if (up === 'V') { let ny = num(); if (rel) ny += y; y = ny; add(x, y); }
    else if (up === 'C') { const x1 = num() + (rel ? x : 0), y1 = num() + (rel ? y : 0), x2 = num() + (rel ? x : 0), y2 = num() + (rel ? y : 0), x3 = num() + (rel ? x : 0), y3 = num() + (rel ? y : 0); add(x1, y1); add(x2, y2); add(x3, y3); x = x3; y = y3; }
    else if (up === 'Q') { const x1 = num() + (rel ? x : 0), y1 = num() + (rel ? y : 0), x2 = num() + (rel ? x : 0), y2 = num() + (rel ? y : 0); add(x1, y1); add(x2, y2); x = x2; y = y2; }
    else { i++; }
  }
  return { minX: minX, minY: minY, w: maxX - minX, h: maxY - minY };
}
function pathShift(d, dx, dy) {
  const toks = d.match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
  const out = []; let i = 0, cmd = '';
  const R = n => String(Math.round(n * 100) / 100);
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) { cmd = toks[i++]; out.push(cmd); continue; }
    const up = cmd.toUpperCase(), abs = cmd === up;
    if (up === 'M' || up === 'L') { const a = num(), b = num(); out.push(R(a + (abs ? dx : 0)), R(b + (abs ? dy : 0))); if (up === 'M') cmd = abs ? 'L' : 'l'; }
    else if (up === 'H') { out.push(R(num() + (abs ? dx : 0))); }
    else if (up === 'V') { out.push(R(num() + (abs ? dy : 0))); }
    else if (up === 'C') { out.push(R(num() + (abs ? dx : 0)), R(num() + (abs ? dy : 0)), R(num() + (abs ? dx : 0)), R(num() + (abs ? dy : 0)), R(num() + (abs ? dx : 0)), R(num() + (abs ? dy : 0))); }
    else { out.push(toks[i++]); }
  }
  return out.join(' ').replace(/ ([A-Za-z]) /g, ' $1');
}
function scalePath(d, k) {
  return (d.match(/[A-Za-z]|-?\d*\.?\d+/g) || []).map(function (tk) {
    if (/^[A-Za-z]$/.test(tk)) return tk;
    return String(Math.round(parseFloat(tk) * k * 100) / 100);
  }).join(' ');
}
function setVec(v, x, y, d) {
  d = normPath(d);
  const b = pathBox(d);
  const norm = (b.minX || b.minY) ? pathShift(d, -b.minX, -b.minY) : d;
  v.vectorPaths = [{ windingRule: 'NONZERO', data: norm }];
  v.x = x + b.minX; v.y = y + b.minY;
  return b;
}
function rule(parent, x, y, w, hex, wt, dash, gap) {
  const v = figma.createVector();
  parent.appendChild(v);
  v.name = 'rule';
  v.x = x; v.y = y;
  v.vectorPaths = [{ windingRule: 'NONZERO', data: 'M0 0L' + w + ' 0.01' }];
  v.fills = []; v.strokes = [solid(hex)]; v.strokeWeight = wt || 1;
  if (dash) v.dashPattern = [dash, gap || dash];
  return v;
}
function strokePath(parent, name, x, y, d, hex, wt, dash) {
  const v = figma.createVector();
  parent.appendChild(v);
  v.name = name;
  setVec(v, x, y, d);
  v.fills = []; v.strokes = [solid(hex)]; v.strokeWeight = wt || 1;
  v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  if (dash) v.dashPattern = [dash, dash];
  return v;
}
function fillPath(parent, name, x, y, d, hex) {
  const v = figma.createVector();
  parent.appendChild(v);
  v.name = name;
  setVec(v, x, y, d);
  v.fills = [solid(hex)]; v.strokes = [];
  return v;
}
/* chip kecil (badge mono) hug: returns frame */
function tag(parent, x, y, label, o) {
  o = o || {};
  const fs = o.fs || 8;
  const padX = o.padX == null ? 6 : o.padX, padY = o.padY == null ? 3 : o.padY;
  const fr = F(parent, o.name || ('tag · ' + label), x, y, 40, 16, { fill: o.fill, stroke: o.stroke, strokeA: o.strokeA, r: o.r == null ? 6 : o.r, dash: o.dash });
  const t = T(fr, label, { x: padX, y: 0, size: fs, font: o.mono === false ? 'ui' : 'mono', wt: 'bold', color: o.color, ls: o.ls == null ? 0.4 : o.ls, lh: 140 });
  t.y = padY;
  fr.resize(padX * 2 + t.width, padY * 2 + t.height);
  if (o.right != null) fr.x = o.right - fr.width;
  return fr;
}
function emojiAt(parent, ch, size, cx, cy) {
  const e = T(parent, ch, { x: 0, y: 0, emoji: true, size: size });
  e.x = cx - e.width / 2; e.y = cy - e.height / 2;
  return e;
}

/* ============================================================
   SCREEN 02 — KATALOG & PESANAN
   ============================================================ */
const PRODUCTS = [
  { id: 'ap-orig', series: 'SERI-A1', name: 'Alpukat Kocok Original', sku: ['AP-KC-01', 'AP-KC-02'], price: [6000, 10000], stock: 24, emoji: '🥑', emoji2: '', accent: ['#EEF3D5', '#C6DD8B'], note: 'Alpukat mentega + susu kental manis', tag: 'TERLARIS' },
  { id: 'mg-keju', series: 'SERI-A2', name: 'Mangga Keju', sku: ['MG-KJ-01', 'MG-KJ-02'], price: [8000, 12000], stock: 18, emoji: '🥭', emoji2: '🧀', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga harum manis + parutan keju', tag: '' },
  { id: 'dr-orig', series: 'SERI-A3', name: 'Durian Kocok Original', sku: ['DR-KC-01', 'DR-KC-02'], price: [8000, 12000], stock: 0, emoji: '🍈', emoji2: '', accent: ['#F2EFCF', '#D5CE86'], note: 'Daging durian medan asli', tag: '' },
  { id: 'mg-oreo', series: 'SERI-A4', name: 'Mangga Oreo', sku: ['MG-OR-01', 'MG-OR-02'], price: [8000, 12000], stock: 20, emoji: '🥭', emoji2: '🍪', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga lembut + crumble oreo', tag: '' },
  { id: 'mg-milo', series: 'SERI-A5', name: 'Mangga Milo', sku: ['MG-ML-01', 'MG-ML-02'], price: [8000, 12000], stock: 16, emoji: '🥭', emoji2: '🍫', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga + bubuk milo cokelat', tag: '' },
  { id: 'mg-yakult', series: 'SERI-A6', name: 'Mangga Yakult', sku: ['MG-YK-01', 'MG-YK-02'], price: [9000, 13000], stock: 22, emoji: '🥭', emoji2: '🍶', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga segar + yakult dingin', tag: '' },
  { id: 'sb-orig', series: 'SERI-B1', name: 'Strawberry Kocok Original', sku: ['SB-KC-01', 'SB-KC-02'], price: [7000, 11000], stock: 15, emoji: '🍓', emoji2: '', accent: ['#FFE5DF', '#FFB3A6'], note: 'Strawberry segar + susu manis', tag: '' },
  { id: 'sb-oreo', series: 'SERI-B2', name: 'Strawberry Oreo', sku: ['SB-OR-01', 'SB-OR-02'], price: [8000, 12000], stock: 12, emoji: '🍓', emoji2: '🍪', accent: ['#FFE5DF', '#FFB3A6'], note: 'Strawberry kocok + oreo crumble', tag: '' },
  { id: 'tn-mix', series: 'SERI-C1', name: 'Tuan Alpukat Mix Durian', sku: ['TN-AD-01', 'TN-AD-02'], price: [10000, 15000], stock: 0, emoji: '🥑', emoji2: '🍈', accent: ['#EDF2D3', '#D4D083'], note: 'Alpukat + durian, resep khas Tuan', tag: 'SIGNATURE' },
];
const CART_QTY = { 'dr-orig|1': 1, 'ap-orig|1': 1, 'mg-keju|0': 2 };
const CATEGORIES = ['Semua', 'Mangga Series', 'Strawberry Kocok', 'Tuan (Alpukat Mix)', 'Durian Kocok', 'Alpukat Kocok'];

function sCatalog(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const tab = CATEGORIES.indexOf(st.tab) >= 0 ? st.tab : 'Semua';
  const lines = bk.lines;
  headerBar(f);
  stepbar(f, SALES_STEPS, 2, salesRight());
  const cx0 = 26, cy0 = 134, fullW = 1318, fullH = 876;
  const leftW = fullW - 16 - 478; // 824

  // ---------- head kiri ----------
  T(f, 'KATALOG MENU · 9 VARIAN · 2 UKURAN', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  T(f, 'Pilih menu & ukuran cup', { x: cx0, y: cy0 + 18, ts: 'Display/H3 27' });
  const headBottom = cy0 + 48.7;
  const hint = F(f, 'cat-hint', 0, headBottom - 25, 240, 25, { fill: C.o50, stroke: C.o200, r: 999 });
  icon(hint, 'plus', 11, 6, 13, C.o700, 2.4);
  T(hint, 'KETUK UKURAN UNTUK MENAMBAH', { x: 30, y: 0, w: 190, h: 25, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.63, valign: 'CENTER' });
  hint.resize(30 + 190 + 4, 25);
  hint.x = cx0 + leftW - hint.width;

  // ---------- tabs (filter kategori) ----------
  const tabsY = headBottom + 9;
  let tx = cx0;
  CATEGORIES.forEach(c => {
    const on = c === tab;
    const tf = F(f, 'tab · ' + c, tx, tabsY, 60, 33, { fill: on ? C.o700 : C.card, stroke: on ? C.o700 : C.line, r: 999, shadow: on ? [sh(0, 6, 14, C.o700, 0.25)] : null });
    const tt = T(tf, c, { x: 14, y: 0, w: 200, h: 33, size: 12, wt: 'semibold', color: on ? C.cream : C.ink2, valign: 'CENTER' });
    tt.textAutoResize = 'WIDTH_AND_HEIGHT'; tt.y = (33 - tt.height) / 2; tt.x = 14;
    tf.resize(28 + tt.width, 33);
    if (!on) {
      if (bk.key === 'c') act(tf, chg('catalog', c === 'Semua' ? 'cat-c' : 'tabc-' + TAB_SLUG[c]));
      else if (bk.key === 'e') act(tf, chg('catalog', c === 'Semua' ? 'cat-e' : 'tabe-' + TAB_SLUG[c]));
    }
    tx += tf.width + 7;
  });

  // ---------- grid produk (terfilter sesuai tab) ----------
  const gridY = tabsY + 33 + 9;
  const gx = cx0 + 2, gw = leftW - 2 - 6;
  const colW = (gw - 22) / 3, cardH = 206;
  const visible = PRODUCTS.filter(p => tab === 'Semua' || CAT_OF[p.id] === tab);
  visible.forEach((p, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = gx + col * (colW + 11), y = gridY + 2 + row * (cardH + 11);
    const oos = p.stock <= 0;
    const card = F(f, 'pcard · ' + p.name, x, y, colW, cardH, { fill: oos ? '#F1F0E9' : C.card, stroke: C.line, r: 17, clip: true, shadow: [sh(0, 6, 18, '#2B3315', 0.06)] });
    const illo = F(card, 'illo', 0, 0, colW, 96, { fill: grad([[0, p.accent[0]], [1, p.accent[1]]], 'd'), opacity: oos ? 0.45 : 1 });
    tag(illo, 8, 8, p.series, { fs: 8, padX: 6, padY: 3, fill: solid(C.card, 0.82), color: C.ink2, ls: 0.56, name: 'series' });
    if (oos) tag(illo, 0, 8, '✕ STOK HABIS', { fs: 8, padX: 7, padY: 3, fill: C.terra, color: C.white, ls: 0.4, right: colW - 8, name: 'stock' });
    else tag(illo, 0, 8, 'STOK ' + p.stock, { fs: 8, padX: 7, padY: 3, fill: solid(C.o950, 0.8), color: C.cream, ls: 0.4, right: colW - 8, name: 'stock' });
    if (p.tag) tag(illo, 8, 96 - 8 - 17, p.tag, { fs: 7.5, padX: 6, padY: 3, fill: oos ? '#8A8574' : C.o800, color: C.cream, ls: 0.525, name: 'pcard-tag' });
    const e1 = T(illo, p.emoji, { x: 0, y: 0, emoji: true, size: 42 });
    e1.x = colW / 2 - 31; e1.y = 26;
    if (p.emoji2) { const e2 = T(illo, p.emoji2, { x: 0, y: 0, emoji: true, size: 24 }); e2.x = colW / 2 - 31 + 74 - e2.width; e2.y = 76 - e2.height; }

    T(card, p.name, { x: 11, y: 105, size: 13, wt: 'extrabold', color: oos ? C.ink3 : C.ink, ls: -0.065, lh: 120 });
    T(card, p.note, { x: 11, y: 125, w: colW - 22, size: 10, lh: 135, color: C.ink3 });
    const sizes = [['kecil', 'KECIL', 0], ['jumbo', 'JUMBO', 1]];
    sizes.forEach((s, si) => {
      let has = 0;
      lines.forEach(l => { if (l.pid === p.id && l.size === s[0]) has += l.qty; });
      const bw = (colW - 22 - 5) / 2;
      const sb = F(card, 'size · ' + s[1], 11 + si * (bw + 5), 96 + 110 - 50, bw, 40, {
        fill: has ? C.o100 : (oos ? '#E8E7DE' : C.o50), stroke: has ? C.o500 : C.line, r: 9,
        shadow: has ? [sh(0, 0, 0, C.o500, 1, 1, 'INNER_SHADOW')] : null,
      });
      const stt = T(sb, s[1], { x: 8, y: 6, size: 8, font: 'mono', wt: 'bold', color: has ? C.o800 : C.ink3, ls: 0.48, lh: 140 });
      if (has) {
        const bd = F(sb, 'count', 8 + stt.width + 4, 6, 16, 13, { fill: C.o700, r: 5 });
        T(bd, has + '×', { x: 0, y: 0, w: 16, h: 13, size: 8, font: 'mono', wt: 'bold', color: C.cream, align: 'CENTER', valign: 'CENTER', lh: 120 });
      }
      T(sb, fmt(p.price[si]), { x: 8, y: 21, size: 11.5, wt: 'extrabold', color: oos ? C.ink3 : C.o800, lh: 130 });
      const tgt = tapTarget(bk.key, p.id, s[0]);
      if (tgt) act(sb, chg('catalog', 'cat-' + tgt));
    });
  });

  // ---------- panel pesanan ----------
  const px0 = cx0 + leftW + 16, pw = 478;
  const panel = F(f, 'Order panel', px0, cy0, pw, fullH, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 12, 32, '#2B3315', 0.09)] });
  // head
  const headH = 47.6;
  const opHead = F(panel, 'op-head', 0, 0, pw, headH, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd'), clip: true });
  T(opHead, 'PESANAN CUSTOMER', { x: 16, y: 12, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 1.08, lh: 140 });
  richT(opHead, { x: 16, y: 26.6, size: 15, wt: 'bold', color: C.cream, lh: 140, font: 'ui', segs: [{ t: 'Order ', font: 'ui', wt: 'bold', color: C.cream }, { t: '#TP-0824', font: 'mono', wt: 'bold', color: C.o200 }] });
  const rst = F(opHead, 'op-reset', pw - 16 - 78, 11.5, 78, 25, { fill: solid(C.cream, 0.1), stroke: C.o300, strokeA: 0.25, r: 8 });
  icon(rst, 'refresh', 10, 6, 13, C.o200, 2.1);
  T(rst, 'RESET', { x: 28, y: 0, w: 44, h: 25, size: 9, font: 'mono', wt: 'bold', color: C.o200, ls: 0.63, valign: 'CENTER' });
  rst.resize(28 + 44 + 8, 25);
  rst.x = pw - 16 - rst.width;

  // tipe pesanan
  const typeY = headH, typeH = 52;
  R(panel, 'sep', 0, typeY + typeH - 1, pw, 1, { fill: C.lineSoft });
  T(panel, 'TIPE PESANAN', { x: 16, y: typeY + 8 + 11, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const seg = F(panel, 'seg', 0, typeY + 8, 200, 35, { fill: C.o50, stroke: C.line, r: 10 });
  let sx = 4;
  [['Takeaway', true], ['Dine-in · Meja 04', false]].forEach(b => {
    const bt = T(seg, b[0], { x: 0, y: 0, size: 11, wt: 'bold', color: b[1] ? C.cream : C.ink2, lh: 140 });
    const bw = bt.width + 22;
    const bf = F(seg, 'seg btn', sx, 4, bw, 27, { fill: b[1] ? C.o700 : null, r: 8, shadow: b[1] ? [sh(0, 3, 8, C.o700, 0.25)] : null });
    bf.appendChild(bt); bt.x = 11; bt.y = (27 - bt.height) / 2;
    sx += bw + 2;
  });
  seg.resize(sx - 2 + 4, 35);
  seg.x = pw - 16 - seg.width;

  // daftar item (dari state keranjang)
  const lineCount = lines.length;
  const cups = bk.cups, total = bk.total, oos = bk.oos;

  const itemsY = typeY + typeH;
  const totalH = 112, breakH = 75, alertH = 54;
  const totalY = fullH - totalH, breakY = totalY - breakH, alertY = breakY - alertH;
  const itemsH = alertY - itemsY;
  const itemsBox = F(panel, 'op-items', 0, itemsY, pw, itemsH, { clip: true });
  if (lineCount === 0) {
    const ce = F(itemsBox, 'cart-empty', 0, 0, pw, itemsH, {});
    const orb = E(ce, 'ce-orb', pw / 2 - 34, itemsH / 2 - 104, 68, 68, { fill: grad([[0, C.o100], [1, C.o200]], 'd2') });
    const eb = T(ce, '🥤', { x: 0, y: 0, emoji: true, size: 30 });
    eb.x = pw / 2 - eb.width / 2; eb.y = itemsH / 2 - 104 + (68 - eb.height) / 2;
    T(ce, 'Belum ada item pesanan', { x: 30, y: itemsH / 2 - 22, w: pw - 60, size: 15, wt: 'extrabold', color: C.ink, align: 'CENTER', lh: 140 });
    T(ce, 'Pilih menu dan ketuk ukuran Kecil atau Jumbo di sebelah kiri untuk mulai mencatat pesanan.', { x: 54, y: itemsH / 2 + 2, w: pw - 108, size: 11.5, color: C.ink3, align: 'CENTER', lh: 150 });
  } else {
    let iy = 4;
    lines.forEach((it, idx) => {
      const lineH = 86;
      const L = F(itemsBox, 'cart line · ' + it.name, 12, iy, pw - 20, lineH, {});
      const th = F(L, 'thumb', 2, 9, 42, 42, { fill: grad([[0, it.accent[0]], [1, it.accent[1]]], 'd'), r: 11 });
      emojiAt(th, it.emoji, 21, 21, 21);
      const midX = 53;
      T(L, it.name, { x: midX, y: 9, size: 12.5, wt: 'extrabold', color: C.ink, lh: 120 });
      T(L, 'UKURAN: ' + it.sizeUp + ' · ' + it.sku, { x: midX, y: 27, size: 8.5, font: 'mono', color: C.ink3, ls: 0.34, lh: 140 });
      const tl = T(L, 'TOPPING +2K', { x: midX, y: 45 + 5, size: 7.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.375, lh: 140 });
      let chx = midX + tl.width + 5;
      TOPPINGS.forEach(tp => {
        const on = it.tops.indexOf(tp) >= 0;
        const lab = on ? '✓ ' + tp : '+ ' + tp;
        const ct = T(L, lab, { x: 0, y: 0, size: 9.5, wt: 'bold', color: on ? C.white : C.ink2, lh: 140 });
        const cf = F(L, 'top chip · ' + tp, chx, 45, ct.width + 14, 22, { fill: on ? C.o600 : C.o50, stroke: on ? C.o600 : C.line, r: 7 });
        cf.appendChild(ct); ct.x = 7; ct.y = (22 - ct.height) / 2;
        if (tp === 'Keju') {
          const tt = topTarget(bk.key, idx, tp);
          if (tt) act(cf, chg('catalog', 'cat-' + tt));
        }
        chx += cf.width + 4;
      });
      // kolom kanan
      const rx = pw - 8 - 6 - 90;
      const lt = T(L, fmt(it.unit * it.qty), { x: 0, y: 9, size: 13, wt: 'extrabold', color: C.o800, lh: 140 });
      lt.x = rx + 90 - lt.width;
      const qb = F(L, 'qty', rx + 90 - 76, 31, 76, 28, { fill: C.card, stroke: C.line, r: 9 });
      const mi = icon(qb, 'minus', 6.5, 7.5, 13, C.o700, 2.4);
      T(qb, String(it.qty), { x: 26, y: 0, w: 24, h: 28, size: 12.5, wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 120 });
      const pi = icon(qb, 'plus', 56.5, 7.5, 13, C.o700, 2.4);
      const tm = qtyTarget(bk.key, idx, -1), tp2 = qtyTarget(bk.key, idx, 1);
      if (tm) act(mi, chg('catalog', 'cat-' + tm));
      if (tp2) act(pi, chg('catalog', 'cat-' + tp2));
      T(L, '@ ' + fmt(it.unit), { x: rx, y: 63, w: 90, size: 8.5, font: 'mono', color: C.ink3, ls: 0.17, align: 'RIGHT', lh: 140 });
      if (idx < lines.length - 1) rule(L, 2, lineH - 1, pw - 20 - 8, C.line, 1, 3);
      iy += lineH;
    });
  }

  // alert hanya muncul jika ada item stok habis di keranjang
  if (oos) {
    const al = F(panel, 'op-alert', 12, alertY, pw - 24, 48, { fill: C.amberSoft, stroke: '#F0D49A', r: 11 });
    icon(al, 'alert', 11, 9, 14, C.amberInk, 2.1);
    richT(al, { x: 33, y: 0, w: pw - 24 - 33 - 11, size: 11, font: 'ui', wt: 'regular', color: C.amberInk, lh: 140, segs: [{ t: bk.oosLines.length + ' item stoknya habis.', font: 'ui', wt: 'bold', color: C.amberInk }, { t: ' Tetap bisa ditambahkan, namun akan diverifikasi di langkah Cek Stok.', font: 'ui', wt: 'regular', color: C.amberInk }] });
    const alT = al.children[al.children.length - 1]; alT.y = (48 - alT.height) / 2;
  }

  // breakdown
  R(panel, 'sep2', 0, breakY, pw, 1, { fill: C.lineSoft });
  const brk = F(panel, 'op-break', 0, breakY, pw, breakH, {});
  [['Subtotal ', '(' + cups + ' item)', fmt(total)], ['Diskon promo', '', '− Rp 0'], ['Pajak PB1 / UMKM (0%)', '', 'Rp 0']].forEach((r, i) => {
    const ry = 9 + i * 20.8;
    if (r[1]) richT(brk, { x: 16, y: ry, size: 12, font: 'ui', wt: 'regular', color: C.ink2, lh: 140, segs: [{ t: r[0], font: 'ui', wt: 'regular', color: C.ink2 }, { t: r[1], font: 'ui', wt: 'regular', color: C.ink3 }] });
    else T(brk, r[0], { x: 16, y: ry, size: 12, color: C.ink2, lh: 140 });
    const vt = T(brk, r[2], { x: 0, y: ry, size: 12, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    vt.x = pw - 16 - vt.width;
  });

  // total
  const ot = F(panel, 'op-total', 0, totalY, pw, totalH, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd') });
  T(ot, 'TOTAL PESANAN', { x: 14, y: 12, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 1.08, lh: 140 });
  T(ot, 'Total tagihan transaksi', { x: 14, y: 26.6, size: 10, color: C.cream, opacity: 0.55, lh: 140 });
  const otv = T(ot, fmt(total), { x: 0, y: 12, size: 29, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.29, lh: 110 });
  otv.x = pw - 14 - otv.width;
  const cta = btn(ot, 14, 12 + 38 + 9, pw - 28, 46, 'Cek Stok & Lanjutkan', { variant: 'lime', size: 'lg', icon: 'arrow-right', iconSide: 'right' });
  if (lineCount === 0) cta.opacity = 0.42;
  else if (oos) act(cta, navTo('gate-B-' + bk.key));
  else act(cta, navTo('gate-A-' + bk.key));
  if (lineCount > 0) act(rst, chg('catalog', 'cat-e'));
}

/* ============================================================
   SCREEN 03 — CEK STOK (GATE, STATE B)
   ============================================================ */
function sGate(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const mode = st.mode === 'A' || st.mode === 'A-ov' ? st.mode : 'B';
  const ok = mode !== 'B';
  const override = mode === 'A-ov';
  headerBar(f);
  stepbar(f, SALES_STEPS, 3, ['ORDER #TP-0824', 'GATE-03']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  // page head compact
  T(f, 'SISTEM MONITOR GUDANG & DAPUR · GATE-03', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  richT(f, {
    x: cx0, y: cy0 + 20, size: 36, lh: 108, ls: -0.54, name: 'H1 · Daftar item pesanan', font: 'serif', wt: 'semibold',
    segs: [{ t: 'Daftar item pesanan ', font: 'serif', wt: 'semibold', color: C.ink }, { t: '(#TP-0824)', font: 'mono', wt: 'regular', color: C.o600, ls: 0 }],
  });
  const subT = T(f, 'Status ketersediaan stok buah & bahan terhubung langsung dengan sensor stasiun dapur.', { x: cx0, y: cy0 + 20 + 39 + 6, w: 800, ts: 'Body/Sub 13.5' });
  const headH = 20 + 39 + 6 + subT.height; // ≈ 86
  // pills kanan
  const rp = F(f, 'Head right', 0, cy0 + (headH - 28) / 2, 400, 28, {});
  const p1 = pill(rp, 0, 0, 'AUTO-SYNC DAPUR', { variant: 'olive', dot: true });
  const p2 = pill(rp, p1.width + 8, 0, bk.cups + ' CUP · ' + bk.nLines + ' BARIS', { mono: true });
  rp.resize(p2.x + p2.width, 28); rp.x = cx0 + cw - rp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  // ---------- kiri: gate card ----------
  const lw = 412;
  const gc = F(f, 'Gate card · ' + (mode === 'B' ? 'State B' : override ? 'State A (Override)' : 'State A'), cx0, gy, lw, gh, {
    fill: ok ? grad([[0, C.card], [0.55, C.card], [1, '#ECF2D6']], 'v') : grad([[0, C.card], [0.55, C.card], [1, '#FBEAE2']], 'v'),
    stroke: C.line, r: 22, clip: true, shadow: [sh(0, 12, 30, '#2B3315', 0.08)],
  });
  const inX = 22, inW = lw - 44;
  let y = 20;
  if (!ok) {
    const gt = tag(gc, inX, y, 'STATE B · KONDISI KENDALA', { fs: 9, padX: 10, padY: 5, fill: C.terraSoft, color: C.terraInk, ls: 0.9, r: 999, name: 'gate-tag' });
    y += gt.height + 7 + 4;
    const ic = E(gc, 'gate-ic', inX, y, 54, 54, { fill: grad([[0, '#D2623F'], [1, C.terra]], 'd2'), shadow: [sh(0, 10, 22, C.terra, 0.3)] });
    icon(gc, 'x', inX + 15, y + 15, 24, C.white, 2.4);
    y += 54 + 7 + 2;
    T(gc, 'Ada item yang habis.', { x: inX, y: y, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.435, lh: 108 });
    y += 31.3 + 7;
    const oosNames = bk.oosLines.map(l => l.name).join(', ');
    const segsB = [{ t: 'Item ', font: 'ui', wt: 'regular', color: C.ink2 }, { t: oosNames, font: 'ui', wt: 'bold', color: C.ink }, { t: ' kosong. Sistem mengharuskan perubahan keranjang agar tidak terjadi komplain pelanggan.', font: 'ui', wt: 'regular', color: C.ink2 }];
    const gp = richT(gc, { x: inX, y: y, w: inW, size: 13, lh: 155, font: 'ui', wt: 'regular', color: C.ink2, segs: segsB });
    y += gp.height + 7 + 4;
    bk.oosLines.forEach(ol => {
      const li = F(gc, 'gate-list item', inX, y, inW, 33, { fill: C.terraSoft, stroke: '#F2C4B4', r: 11 });
      T(li, ol.name + ' · ' + ol.sizeLabel, { x: 11, y: 0, w: 260, h: 33, size: 12, wt: 'semibold', color: C.terraInk, valign: 'CENTER', lh: 140 });
      T(li, '×' + ol.qty, { x: inW - 11 - 40, y: 0, w: 40, h: 33, size: 12, font: 'mono', wt: 'bold', color: C.terraInk, align: 'RIGHT', valign: 'CENTER', lh: 140 });
      y += 33 + 4;
    });

    // bottom stack
    const noteT = T(gc, 'Gunakan opsi ini hanya jika kru dapur mengonfirmasi penggantian bahan mentah secara manual di tempat.', { x: inX, y: 0, w: inW, size: 10.5, lh: 145, color: C.ink3 });
    noteT.y = gh - 18 - noteT.height;
    const gb = btn(gc, inX, noteT.y - 7 - 40, inW, 40, 'Paksa Lanjut Struk (Manual)', { variant: 'ghost', size: 'md' });
    const ob = btn(gc, inX, gb.y - 7 - 46, inW, 46, 'Kembali Pilih Menu', { variant: 'olive', size: 'lg', icon: 'arrow-left', iconSide: 'left' });
    act(gb, chg('gate', bk.key + '|A-ov'));
    act(ob, navTo('catalog', { reset: false }));
  } else {
    const gt = tag(gc, inX, y, 'STATE A · KONDISI NORMAL', { fs: 9, padX: 10, padY: 5, fill: C.o100, stroke: C.o300, color: C.o800, ls: 0.9, r: 999, name: 'gate-tag' });
    y += gt.height + 7 + 4;
    const ic = E(gc, 'gate-ic', inX, y, 54, 54, { fill: grad([[0, '#7FA23C'], [1, C.o600]], 'd2'), shadow: [sh(0, 10, 22, C.o600, 0.3)] });
    icon(gc, 'check', inX + 15, y + 15, 24, C.white, 2.6);
    y += 54 + 7 + 2;
    T(gc, 'Semua item tersedia', { x: inX, y: y, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.435, lh: 108 });
    y += 31.3 + 7;
    T(gc, 'Siap diproses langsung ke perhitungan struk kasir.', { x: inX, y: y, w: inW, size: 13, lh: 155, color: C.ink2 });
    y += 18 + 11;
    const avail = override ? bk.lines : bk.lines.filter(l => !l.oos);
    avail.forEach(it => {
      const row = F(gc, 'gate-ok-item · ' + it.name, inX, y, inW, 33, { fill: C.o50, stroke: C.o200, r: 11 });
      T(row, it.name + ' · ' + it.sizeLabel + ' · ×' + it.qty + ' ✓', { x: 11, y: 0, w: inW - 22, h: 33, size: 11.5, wt: 'semibold', color: C.o800, valign: 'CENTER', lh: 140 });
      y += 33 + 5;
    });
    // bottom stack
    const ob = btn(gc, inX, gh - 18 - 40, inW, 40, 'Ubah Pesanan', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
    const mb = btn(gc, inX, ob.y - 8 - 46, inW, 46, 'Lanjut ke Ringkasan', { variant: 'olive', size: 'lg', icon: 'arrow-right', iconSide: 'right' });
    if (override) {
      const wy = mb.y - 9 - 48;
      const wb = F(gc, 'gate-warn', inX, wy, inW, 48, { fill: C.amberSoft, stroke: C.amberLine, r: 11 });
      icon(wb, 'alert', 10, 9, 14, C.amberInk, 2.1);
      T(wb, 'Override manual aktif — item habis dilanjutkan atas konfirmasi kru dapur.', { x: 31, y: 0, w: inW - 41, h: 48, size: 10.5, wt: 'semibold', color: C.amberInk, valign: 'CENTER', lh: 145 });
    }
    act(mb, override ? navTo('sumov-' + bk.key) : navTo('sum-' + bk.key));
    act(ob, navTo('catalog', { reset: false }));
  }

  // ---------- kanan: tabel ----------
  const rw = cw - lw - 16, rx0 = cx0 + lw + 16;
  const tbl = F(f, 'Gate table', rx0, gy, rw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const tix = 18, tiw = rw - 36;
  T(tbl, 'Daftar item pesanan', { x: tix, y: 16, size: 17, wt: 'extrabold', color: C.ink, lh: 140 });
  const gtm = T(tbl, 'VERIFIKASI FISIK · STASIUN BLENDER #02', { x: 0, y: 16 + 8, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.63, lh: 140 });
  gtm.x = tix + tiw - gtm.width;
  // kolom
  const rowX = 12, rowW = tiw - 24;
  const c4 = 124, c3 = 50, c2 = 92, gap = 10;
  const c1 = rowW - c4 - c3 - c2 - gap * 3;
  const colX = [0, c1 + gap, c1 + gap + c2 + gap, c1 + gap + c2 + gap + c3 + gap];
  const thY = 16 + 23.8 + 8;
  const thH = 27.6;
  ['MENU MINUMAN', 'UKURAN', 'QTY', 'STATUS STOK'].forEach((h, i) => {
    T(tbl, h, { x: rowX + colX[i], y: thY, w: i === 2 ? c3 : (i === 3 ? c4 : c2), h: thH - 1, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, align: i === 2 ? 'CENTER' : 'LEFT', valign: 'CENTER', lh: 140 });
  });
  R(tbl, 'th line', tix, thY + thH - 1, tiw, 1, { fill: C.line });
  let ry = thY + thH;
  const rowsData = (mode === 'A' ? bk.lines.filter(l => !l.oos) : bk.lines).map(l => ({
    it: l, tops: l.tops.length ? l.tops.map(t => t.toUpperCase()).join(' + ') : 'TANPA TOPING TAMBAHAN', inv: l.stock, out: l.oos,
  }));
  rowsData.forEach((r, i) => {
    const rh = 62.3;
    const mi = F(tbl, 'mat-ico', rowX + colX[0], ry + 9, 32, 32, { fill: grad([[0, '#F3F6E6'], [1, '#DDE7BF']], 'd'), r: 9 });
    emojiAt(mi, r.it.emoji, 16, 16, 16);
    const nx = rowX + colX[0] + 42;
    T(tbl, r.it.name, { x: nx, y: ry + 9, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(tbl, r.tops, { x: nx, y: ry + 9 + 17.5 + 1, size: 8.5, font: 'mono', color: C.ink3, ls: 0.255, lh: 140 });
    T(tbl, 'SKU: ' + r.it.sku + ' · Inv: ' + r.inv + ' Porsi', { x: nx, y: ry + 9 + 17.5 + 1 + 11.9 + 1, size: 8.5, font: 'mono', color: C.ink3, ls: 0.255, lh: 140 });
    pill(tbl, rowX + colX[1], ry + (rh - 24) / 2, r.it.sizeUp, { variant: 'navy', mono: true, size: 'sm' });
    T(tbl, String(r.it.qty), { x: rowX + colX[2], y: ry, w: c3, h: rh, size: 12, font: 'mono', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 140 });
    const stt = F(tbl, 'status', rowX + colX[3], ry + (rh - 26) / 2, c4, 26, { fill: r.out ? C.terraSoft : C.successSoft, r: 8 });
    T(stt, r.out ? '✕ HABIS' : '✓ TERSEDIA', { x: 0, y: 0, w: c4, h: 26, size: 10, font: 'mono', wt: 'bold', color: r.out ? C.terraInk : C.successInk, ls: 0.4, align: 'CENTER', valign: 'CENTER', lh: 140 });
    if (i < rowsData.length - 1) R(tbl, 'row line', tix, ry + rh - 1, tiw, 1, { fill: C.lineSoft });
    ry += rh;
  });

  // footer log
  const footT = T(tbl, '*Kasir wajib mengonfirmasi ketersediaan cup, es batu, dan topping secara visual ke kru bar dapur sebelum melanjutkan kalkulasi struk.', { x: tix, y: 0, w: tiw, size: 10, lh: 145, color: C.ink3 });
  footT.y = gh - 14 - footT.height;
  const logY = footT.y - 8 - 45.2;
  R(tbl, 'log rule', tix, logY, tiw, 1, { fill: C.line });
  const ll = T(tbl, 'LOG PENGECEKAN BAHAN BAKU DAPUR', { x: tix, y: logY + 9 + 3, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.63, lh: 140 });
  let lx = tix + ll.width + 7;
  ['CUP: 220+', 'ES: AMAN', 'SUSU: AMAN'].forEach(c => {
    const cg = tag(tbl, lx, logY + 9, c, { fs: 9, padX: 7, padY: 2, fill: C.o50, stroke: C.o200, color: C.o700, ls: 0.54, name: 'log ok' });
    lx += cg.width + 7;
  });
  T(tbl, 'Update Terakhir: 13:42:09 WIB · Stasiun Blender #02', { x: tix, y: logY + 9 + 21 + 5, size: 9, font: 'mono', color: C.ink3, ls: 0.27, lh: 140 });
}

/* ============================================================
   SCREEN 04 — RINGKASAN PESANAN & PRATINJAU STRUK
   ============================================================ */
function receiptPreview(parent, rx, ry, rw, bk) {
  const R1 = F(parent, 'Receipt', rx, ry, rw, 100, { fill: C.card, stroke: C.line, r: 14, shadow: [sh(0, 8, 22, '#2B3315', 0.08)] });
  const ix = 24, iw = rw - 48, mid = rw / 2;
  let y = 18;
  // brand
  const logo = F(R1, 'rc-logo', mid - 20, y, 40, 40, { fill: C.o800, r: 12 });
  T(logo, 'TP', { x: 0, y: 0, w: 40, h: 40, size: 14, wt: 'extrabold', color: C.cream, ls: 0.28, align: 'CENTER', valign: 'CENTER', lh: 120 });
  y += 44;
  const nm = T(R1, 'TUAN PUCOK', { x: 0, y: y, size: 18, wt: 'extrabold', color: C.ink, ls: 1.26, lh: 140 });
  nm.x = mid - nm.width / 2; y += nm.height + 2;
  const tg = T(R1, 'SPESIALIS JUS & KOCOK BUAH ASLI', { x: 0, y: y, size: 8, font: 'mono', wt: 'bold', color: C.o600, ls: 0.96, lh: 140 });
  tg.x = mid - tg.width / 2; y += tg.height + 2;
  const ad = T(R1, 'Outlet Lowokwaru 02 - Malang · Telp: 0812-3344-5566', { x: 0, y: y, size: 10.5, color: C.ink3, lh: 140 });
  ad.x = mid - ad.width / 2; y += ad.height;
  // meta
  y += 10; rule(R1, ix, y, iw, C.line, 1.5, 4, 3); y += 11.5;
  const metaRows = [[['NO. ORDER', '#TP-0824-1430'], ['WAKTU', '24/10/2024 14:30:18']], [['KASIR', 'Siti (Kasir #01)'], ['TIPE PESANAN', 'TAKEAWAY (BUNGKUS)']]];
  const colW = (iw - 16) / 2;
  metaRows.forEach((row, r) => row.forEach((cell, c) => {
    const cxp = ix + c * (colW + 16), cyp = y + r * 32.9;
    T(R1, cell[0], { x: cxp, y: cyp, size: 7.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.675, lh: 140 });
    T(R1, cell[1], { x: cxp, y: cyp + 11.5, size: 11, wt: 'bold', color: C.ink, lh: 140 });
  }));
  y += 59.8 + 10; rule(R1, ix, y, iw, C.line, 1.5, 4, 3); y += 11.5;
  // section
  T(R1, 'AUDIT DETAIL ITEM PESANAN PELANGGAN', { x: ix, y: y, size: 8.5, font: 'mono', wt: 'bold', color: C.o700, ls: 0.765, lh: 140 });
  y += 11.9 + 4;
  const rcItems = bk.lines.map(l => [
    l.name + ' — ' + l.sizeLabel + ' (Cup ' + (l.size === 'jumbo' ? '22oz' : '14oz') + ')',
    fmt(l.unit * l.qty),
    l.qty + '× @ ' + fmt(l.unit) + ' · ' + (l.tops.length ? l.tops.join(', ') : 'TANPA TOPING TAMBAHAN'),
  ]);
  rcItems.forEach((it, i) => {
    T(R1, it[0], { x: ix, y: y + 5, size: 11.5, wt: 'bold', color: C.ink, lh: 140 });
    const pr = T(R1, it[1], { x: 0, y: y + 5, size: 11.5, font: 'mono', color: C.ink, lh: 140 });
    pr.x = ix + iw - pr.width;
    T(R1, it[2], { x: ix, y: y + 5 + 16.1 + 2, size: 9, font: 'mono', color: C.ink3, ls: 0.09, lh: 140 });
    if (i < rcItems.length - 1) rule(R1, ix, y + 40.7 + 1, iw, C.lineSoft, 1.2, 1.5, 2.5);
    y += 41.7;
  });
  y += 10; rule(R1, ix, y, iw, C.line, 1.5, 4, 3); y += 11.5;
  // ringkasan
  [['Subtotal (' + bk.cups + ' item)', fmt(bk.total)], ['Diskon Promo Outlet', '− Rp 0'], ['Biaya Kemasan Kantong', 'Rp 0 (FREE)'], ['Pajak Resto (PB1 0% UMKM)', 'Rp 0']].forEach((r, i) => {
    const ry2 = y + i * 21.1;
    T(R1, r[0], { x: ix, y: ry2, size: 11.5, color: C.ink2, lh: 140 });
    const vt = T(R1, r[1], { x: 0, y: ry2, size: 11.5, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    vt.x = ix + iw - vt.width;
  });
  y += 79.4 + 9;
  // total
  const tot = F(R1, 'rc-total', ix, y, iw, 41.8, { fill: C.o900, r: 10 });
  T(tot, 'TOTAL AKHIR', { x: 12, y: 0, w: 160, h: 41.8, size: 10, wt: 'bold', color: C.cream, ls: 0.8, valign: 'CENTER', lh: 140 });
  const tv = T(tot, fmt(bk.total), { x: 0, y: 0, size: 17, font: 'mono', wt: 'bold', color: C.o200, lh: 140 });
  tv.x = iw - 12 - tv.width; tv.y = (41.8 - tv.height) / 2;
  y += 41.8 + 10;
  // thanks
  const th1 = T(R1, '*** TERIMA KASIH ***', { x: 0, y: y, size: 10.5, wt: 'extrabold', color: C.ink2, ls: 0.63, lh: 140 });
  th1.x = mid - th1.width / 2; y += th1.height + 1;
  const th2 = T(R1, 'Kocokan Buah Asli Segar Setiap Hari', { x: 0, y: y, size: 10, color: C.ink2, lh: 140 });
  th2.x = mid - th2.width / 2; y += th2.height + 1;
  const th3 = T(R1, '@tuanpucok.malang', { x: 0, y: y, size: 8.5, font: 'mono', color: C.ink3, lh: 140 });
  th3.x = mid - th3.width / 2; y += th3.height;
  y += 16;
  R1.resize(rw, y);
  return R1;
}

function sSummary(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const override = !!st.override;
  const modal = !!st.modal;
  const setKey = override ? 'summary-ov' : 'summary';
  headerBar(f);
  stepbar(f, SALES_STEPS, 4, ['ORDER #TP-0824', 'ID TIKET · 1430']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  T(f, 'VERIFIKASI ITEM & TOTAL STRUK', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  T(f, 'Ringkasan pesanan', { x: cx0, y: cy0 + 20, ts: 'Display/H1 36' });
  const headH = 58.9;
  const rp = F(f, 'Head right', 0, cy0 + (headH - 28) / 2, 400, 28, {});
  const p1 = pill(rp, 0, 0, 'ID TIKET · #TP-0824-1430', { mono: true });
  const p2 = pill(rp, p1.width + 8, 0, override ? 'OVERRIDE MANUAL' : 'TABLET POS READY', override ? { variant: 'amber', dot: true } : { dot: true });
  rp.resize(p2.x + p2.width, 28); rp.x = cx0 + cw - rp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  // ---------- kiri: kertas struk ----------
  const lw = cw - 16 - 468, rw2 = 468;
  const paper = F(f, 'Paper card', cx0, gy, lw, gh, { fill: grad([[0, C.card], [1, '#FAF8EE']], 'v'), stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 14, iw = lw - 28;
  T(paper, 'PRATINJAU STRUK · SEBELUM DIBAYAR', { x: ix + 4, y: 12, w: 400, h: 28, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.81, valign: 'CENTER', lh: 140 });
  const pt = pill(paper, 0, 12, 'TAKEAWAY', { mono: true });
  pt.x = ix + iw - 4 - pt.width;
  const footY = gh - 10 - 11.9;
  const footT = T(paper, 'SIMULASI TIKET PRALAYAR SEBELUM DIBAYAR · #TP-0824-1430', { x: ix, y: footY, w: iw, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, align: 'CENTER', lh: 140 });
  rule(paper, ix, footY - 8, iw, C.line, 1.2, 4, 3);
  const scrollTop = 48, scrollH = footY - 8 - scrollTop;
  const rcW = 520;
  const rc = receiptPreview(paper, ix + (iw - rcW) / 2, scrollTop + Math.max(12, (scrollH - 570) / 2), rcW, bk);
  rc.y = scrollTop + Math.max(12, (scrollH - rc.height) / 2);

  // ---------- kanan: ringkasan transaksi ----------
  const rx0 = cx0 + lw + 16;
  const sr = F(f, 'Summary right', rx0, gy, rw2, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const sx = 20, sw = rw2 - 40;
  let y = 18;
  T(sr, 'RINGKASAN TRANSAKSI & KONFIRMASI', { x: sx, y: y, ts: 'Label/Eyebrow' });
  y += 14 + 9;
  const stPill = pill(sr, sx, y, 'SIAP DIBAYAR', { variant: 'olive', dot: true, big: true });
  T(sr, bk.nLines + ' BARIS · ' + bk.cups + ' CUP', { x: sx + sw - 100, y: y + 9, w: 100, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.54, align: 'RIGHT', lh: 140 });
  y += 32 + 9;
  bk.lines.forEach(l => {
    const sub = l.sizeLabel + (l.tops.length ? ' · +' + l.tops.join(' + ') : '');
    const row = F(sr, 'sl-row · ' + l.name, sx, y, sw, 44.1, { fill: C.o50, stroke: C.lineSoft, r: 10 });
    T(row, l.qty + '×', { x: 9, y: 0, w: 24, h: 44.1, size: 10.5, font: 'mono', wt: 'bold', color: C.o700, valign: 'CENTER', lh: 140 });
    T(row, l.name, { x: 41, y: 6, size: 12, wt: 'bold', color: C.ink, lh: 140 });
    T(row, sub, { x: 41, y: 22.8, size: 9.5, wt: 'medium', color: C.ink3, lh: 140 });
    T(row, fmt(l.unit * l.qty), { x: sw - 9 - 84, y: 0, w: 84, h: 44.1, size: 12, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    y += 44.1 + 5;
  });
  y += 4;
  const sumBox = F(sr, 'sum-total', sx, y, sw, 123, { fill: C.o50, stroke: C.o200, r: 16 });
  T(sumBox, 'NOMINAL YANG HARUS DITERIMA', { x: 15, y: 12, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.99, lh: 140 });
  T(sumBox, fmt(bk.total), { x: 15, y: 26.6, size: 44, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.88, lh: 110 });
  let spx = 15;
  [[bk.cups + ' ITEM JUS', { variant: 'dark', mono: true }], ['TANPA DISKON', { mono: true }], ['PB1 0%', { mono: true }]].forEach(p => {
    const px2 = pill(sumBox, spx, 82, p[0], p[1]);
    spx += px2.width + 6;
  });
  y += 123 + 9;
  if (override) {
    const gw = F(sr, 'gate-warn', sx, y, sw, 46, { fill: C.amberSoft, stroke: C.amberLine, r: 12 });
    icon(gw, 'alert', 11, 9, 14, C.amberInk, 2.1);
    T(gw, 'Override manual aktif — item habis dilanjutkan atas konfirmasi kru dapur.', { x: 33, y: 0, w: sw - 44, h: 46, size: 11, wt: 'semibold', color: C.amberInk, valign: 'CENTER', lh: 145 });
    y += 46 + 9;
  }
  const nt = richT(sr, {
    x: sx, y: y, w: sw, size: 11.5, lh: 150, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Periksa kembali pesanan sebelum membayar. Tekan tombol di bawah untuk memilih metode pembayaran ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'tunai', font: 'ui', wt: 'bold', color: C.ink }, { t: ' atau ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'QRIS', font: 'ui', wt: 'bold', color: C.ink }, { t: '.', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });
  y += nt.height + 9;
  const pb = btn(sr, sx, y, sw, 52, 'Pilih Metode Pembayaran', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  act(pb, chg(setKey, bk.key + '|modal', { soft: true }));
  y += 52 + 9;
  const ub = btn(sr, sx, y, sw, 40, 'Ubah Pesanan', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(ub, navTo('catalog', { reset: false }));
  // sign
  const signY = gh - 14 - 13;
  const signT = T(sr, 'SEMUA ITEM TELAH DIKONFIRMASI KASIR SITI', { x: 0, y: signY + 1, size: 8.5, font: 'mono', wt: 'bold', color: C.o700, ls: 0.595, lh: 140 });
  const signW = 13 + 5 + signT.width;
  const signX = sx + (sw - signW) / 2;
  icon(sr, 'check', signX, signY, 13, C.o700, 2.6);
  signT.x = signX + 18;

  if (modal) payOverlay(f, { basket: bk.key, override: override, staticClose: !!st.staticClose });
}

/* ============================================================
   SCREEN 04b — MODAL PILIH METODE PEMBAYARAN (OVERLAY)
   ============================================================ */
function payOverlay(f, opt) {
  opt = opt || {};
  const bk = bsk(opt.basket || 'c');
  const override = !!opt.override;
  const staticClose = !!opt.staticClose;
  const closeSpec = staticClose ? navTo((override ? 'sumov-' : 'sum-') + bk.key, { soft: true }) : chg(override ? 'summary-ov' : 'summary', bk.key, { soft: true });
  F(f, 'Overlay', 0, 0, W, H, { fill: solid('#121808', 0.62) });
  const ov = f.children[f.children.length - 1];
  act(ov, closeSpec);
  const mw = 920, padX = 26, innerW = mw - padX * 2;
  const modal = F(ov, 'Modal · Pilih metode pembayaran', 0, 0, mw, 520, { fill: C.card, r: 26, clip: true, shadow: [sh(0, 40, 90, '#000000', 0.45)] });
  T(modal, 'LANGKAH 5 · PEMBAYARAN', { x: padX, y: 24, ts: 'Label/Eyebrow' });
  T(modal, 'Pilih metode pembayaran', { x: padX, y: 42, size: 33, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.495, lh: 108 });
  richT(modal, {
    x: padX, y: 80.6, size: 12.5, lh: 140, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [{ t: 'Total tagihan ', font: 'ui', wt: 'regular', color: C.ink2 }, { t: fmt(bk.total), font: 'ui', wt: 'bold', color: C.ink }, { t: ' · ' + bk.cups + ' cup · Order #TP-0824', font: 'ui', wt: 'regular', color: C.ink2 }],
  });
  const cb = F(modal, 'icon-btn · tutup', mw - padX - 38, 24, 38, 38, { fill: C.o50, stroke: C.line, r: 12 });
  icon(cb, 'x', 10, 10, 18, C.ink2, 2);
  act(cb, closeSpec);

  const gridY = 114.1, gapC = 14, colW = (innerW - gapC) / 2;
  const cards = [
    { alt: false, icon: 'cash', title: 'Tunai ', span: '(Cash)', desc: 'Terima uang kertas/koin dari pelanggan, input nominal pembayaran, dan hitung kembalian otomatis.', li: ['Kembalian otomatis', 'Rekomendasi pecahan kembalian', 'Drawer kasir otomatis terbuka'], btn: 'Buka Layar Tunai', bv: 'olive', to: 'cash-' + bk.key },
    { alt: true, icon: 'qr', title: 'Non-Tunai ', span: '(QRIS)', desc: 'Tampilkan kode QRIS dinamis langsung pada layar tablet kasir untuk dipindai e-wallet / mobile banking pelanggan.', li: ['QR dinamis per transaksi', 'Semua e-wallet & bank', 'Verifikasi status otomatis'], btn: 'Buka Layar QRIS', bv: 'dark', to: 'qris-' + bk.key },
  ];
  let cardH = 0;
  cards.forEach((c, i) => {
    const cxp = padX + i * (colW + gapC);
    const tw = colW - 36;
    // ukur tinggi paragraf
    const pTmp = T(modal, c.desc, { x: 0, y: 0, w: tw, size: 12, lh: 150, color: C.ink2 });
    const pH = pTmp.height; pTmp.remove();
    const h = 18 + 52 + 2 + 7 + 26.6 + 7 + pH + 7 + (2 + 3 * 16.1 + 2 * 4 + 10) + 7 + 46 + 16;
    cardH = h;
    const card = F(modal, 'pm-card · ' + c.title.trim(), cxp, gridY, colW, h, { fill: grad([[0, C.card], [1, c.alt ? '#EEF1E2' : '#F6F8EC']], 'v'), stroke: C.line, r: 20 });
    let cy = 18;
    const ic = F(card, 'pm-ic', 18, cy, 52, 52, { fill: c.alt ? C.o900 : C.o700, r: 16 });
    icon(ic, c.icon, 12, 12, 28, C.cream, 1.9);
    cy += 52 + 2 + 7;
    richT(card, {
      x: 18, y: cy, size: 19, lh: 140, font: 'ui', wt: 'extrabold', color: C.ink,
      segs: [{ t: c.title, font: 'ui', wt: 'extrabold', color: C.ink }, { t: c.span, font: 'ui', wt: 'semibold', color: C.ink3 }],
    });
    cy += 26.6 + 7;
    T(card, c.desc, { x: 18, y: cy, w: tw, size: 12, lh: 150, color: C.ink2 });
    cy += pH + 7 + 2;
    c.li.forEach(l => {
      icon(card, 'check', 18, cy + 2, 12, C.o600, 2.6);
      T(card, l, { x: 37, y: cy, size: 11.5, color: C.ink2, lh: 140 });
      cy += 16.1 + 4;
    });
    cy += 10 - 4 + 7;
    const mb = btn(card, 18, cy, tw, 46, c.btn, { variant: c.bv, size: 'lg', icon: 'arrow-right', iconSide: 'right' });
    act(mb, navTo(c.to));
  });
  // foot
  const footY = gridY + cardH + 14;
  const ftT = T(modal, 'TRANSAKSI TERENKRIPSI · PB1 UMKM 0% · STRUK THERMAL 58MM', { x: 0, y: footY, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
  const ftW = 12 + 6 + ftT.width;
  const ftX = (mw - ftW) / 2;
  const ftI = icon(modal, 'lock', ftX, footY, 12, C.ink3, 2.1);
  ftT.x = ftX + 18; ftT.y = footY + (12 - ftT.height) / 2;
  const modalH = footY + 12.6 + 20;
  modal.resize(mw, modalH);
  modal.x = Math.round((W - mw) / 2);
  modal.y = Math.round((H - modalH) / 2);
}

/* ============================================================
   SCREEN 05 — PEMBAYARAN TUNAI
   ============================================================ */
function quickBtn(parent, x, y, label, style, iconName) {
  const on = style === 'on', ghost = style === 'ghost';
  const f = F(parent, 'qbtn · ' + label, x, y, 140, 40, {
    fill: on ? C.o700 : ghost ? null : C.o50,
    stroke: on ? C.o700 : ghost ? null : C.o200, sw: 1.5, r: 12,
    shadow: on ? [sh(0, 4, 10, C.o700, 0.25)] : null,
  });
  const col = on ? C.cream : ghost ? C.ink2 : C.o800;
  let ic = null;
  if (iconName) ic = icon(f, iconName, 0, 0, 13, col, 2.1);
  T(f, label, { x: 0, y: 0, size: 12.5, wt: 'bold', color: col, lh: 140 });
  if (ic) f.insertChild(0, ic);
  f.layoutMode = 'HORIZONTAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'FIXED';
  f.counterAxisAlignItems = 'CENTER';
  f.primaryAxisAlignItems = 'CENTER';
  f.itemSpacing = 7;
  f.paddingLeft = 16; f.paddingRight = 16;
  f.resize(f.width, 40);
  f.x = x; f.y = y;
  return f;
}

function sCash(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const val = typeof st.amount === 'number' ? st.amount : 0;
  const TOTAL = bk.total;
  const ck = function (v) { return chg('cash', cashStateKey(bk.key, v)); };
  const change = val - TOTAL;
  const insufficient = val < TOTAL;
  const ready = val > 0 && !insufficient;
  headerBar(f);
  stepbar(f, SALES_STEPS, 5, ['ORDER #TP-0824', { label: 'LACI KASIR SIAP', variant: 'olive', dot: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  T(f, 'PEMBAYARAN TUNAI · ID TRANSAKSI #TRX-20241024-0089', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  richT(f, {
    x: cx0, y: cy0 + 20, size: 36, lh: 108, ls: -0.54, color: C.ink, font: 'serif', wt: 'semibold',
    segs: [{ t: 'Bayar dengan ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'tunai', font: 'serif', wt: 'bold', color: C.ink }],
  });
  const headH = 58.9;
  const hp = F(f, 'Head right', 0, cy0 + 16, 400, 28, {});
  const q1 = pill(hp, 0, 0, 'DRAWER UANG: AKTIF', { variant: 'olive', dot: true });
  const q2 = pill(hp, q1.width + 8, 0, 'AUTO-OPEN SIAP', { mono: true });
  hp.resize(q2.x + q2.width, 28); hp.x = cx0 + cw - hp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 685.8, rw = cw - 16 - lw; // 608.2

  /* ---------- kiri: display & keypad ---------- */
  const lc = F(f, 'Cash left', cx0, gy, lw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 22, iw = lw - 44, iBottom = 18 + (gh - 30); // 783.1
  // display
  const d = F(lc, 'cash-display', ix, 18, iw, 94, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd2'), r: 18, clip: true });
  glow(d, iw + 30, -10, 200, 170, C.o400, 0.22);
  T(d, 'JUMLAH UANG DITERIMA DARI PELANGGAN (IDR)', { x: 20, y: 14, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.9, lh: 140 });
  const inp = T(d, val > 0 ? 'INPUT AKTIF' : 'MENUNGGU INPUT', { x: 0, y: 14, size: 8.5, font: 'mono', wt: 'bold', color: val > 0 ? C.o200 : C.o300, ls: 0.68, lh: 140 });
  inp.x = iw - 20 - inp.width;
  if (val > 0) E(d, 'dot live', inp.x - 12, 18.5, 6, 6, { fill: C.live });
  const rp = T(d, 'Rp', { x: 20, y: 45, size: 24, font: 'mono', wt: 'bold', color: C.o300, ls: 0.24, lh: 110 });
  const digits = T(d, val > 0 ? fmtNum(val) : '0', { x: 20 + rp.width + 8, y: 34, size: 44, font: 'mono', wt: 'bold', color: C.cream, ls: -0.44, lh: 110, opacity: val > 0 ? 1 : 0.4 });
  F(d, 'caret', digits.x + digits.width + 6, 40.2, 3, 36, { fill: C.o300, r: 1.5 });

  // nominal cepat
  T(lc, 'NOMINAL CEPAT', { x: ix, y: 122, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  let qx = ix;
  const qa = quickBtn(lc, qx, 140.6, 'Uang Pas · ' + fmt(TOTAL), val === TOTAL ? 'on' : 'off'); qx += qa.width + 8;
  const qb = quickBtn(lc, qx, 140.6, '+ Rp 50.000', (val === 50000 || val === 150000) ? 'on' : 'off'); qx += qb.width + 8;
  const qc = quickBtn(lc, qx, 140.6, '+ Rp 100.000', (val === 100000 || val === 200000) ? 'on' : 'off');
  const qg = quickBtn(lc, 0, 140.6, 'Hapus', 'ghost', 'trash');
  qg.x = ix + iw - qg.width;
  act(qa, ck(TOTAL));
  act(qb, ck(cashAddFor(TOTAL, val, 50000)));
  act(qc, ck(cashAddFor(TOTAL, val, 100000)));
  act(qg, ck(cashDelFor(TOTAL, val)));

  // keypad
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'Hapus'];
  const kpY = 190.6, kpBottom = iBottom - 11.9 - 8, gapK = 7;
  const colW = (iw - 14) / 3, rowH = (kpBottom - kpY - 21) / 4;
  keys.forEach((k, i) => {
    const kx = ix + (i % 3) * (colW + gapK), ky = kpY + Math.floor(i / 3) * (rowH + gapK);
    const del = k === 'Hapus';
    const fk = F(lc, 'Key · ' + k, kx, ky, colW, rowH, del
      ? { fill: C.terraSoft, stroke: C.terraLine, r: 14 }
      : { fill: grad([[0, '#FFFEF8'], [1, '#F4F2E6']], 'v'), stroke: C.line, r: 14, shadow: [sh(0, 2, 0, '#2B3315', 0.08)] });
    T(fk, k, { x: 0, y: 0, w: colW, h: rowH, size: del ? 13.5 : 23, font: del ? 'ui' : 'mono', wt: 'bold', color: del ? C.terraInk : C.ink, align: 'CENTER', valign: 'CENTER', lh: 120 });
    act(fk, ck(del ? cashDelFor(TOTAL, val) : cashDigitFor(TOTAL, val, k)));
  });
  // foot
  T(lc, 'AUTO-FORMAT CURRENCY', { x: ix + 4, y: iBottom - 11.9, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  T(lc, 'MAKS. Rp 99.999.000', { x: ix + iw - 4 - 160, y: iBottom - 11.9, w: 160, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, align: 'RIGHT', lh: 140 });

  /* ---------- kanan: ringkasan tunai ---------- */
  const rx0 = cx0 + lw + 16;
  const rc = F(f, 'Cash right', rx0, gy, rw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const sx = 20, sw = rw - 40; // 568.2
  let y = 16;
  // head
  T(rc, 'RINGKASAN TRANSAKSI TUNAI', { x: sx, y: y + 7, ts: 'Label/Eyebrow' });
  const hp2 = pill(rc, 0, y, 'ORDER #TP-0824', { mono: true });
  hp2.x = sx + sw - hp2.width;
  y += 28 + 8;
  // rows
  [['Total Tagihan (Nett)', fmt(TOTAL), false], ['Uang Tunai Diterima', fmt(val), val === 0]].forEach(r => {
    const row = F(rc, 'cr-row · ' + r[0], sx, y, sw, 36.9, { fill: C.o50, stroke: C.lineSoft, r: 11 });
    T(row, r[0], { x: 12, y: 0, w: 240, h: 36.9, size: 12.5, color: C.ink2, valign: 'CENTER', lh: 140 });
    T(row, r[1], { x: sw - 12 - 180, y: 0, w: 180, h: 36.9, size: 13.5, font: 'mono', wt: 'bold', color: C.ink, opacity: r[2] ? 0.4 : 1, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    y += 36.9 + 6;
  });
  y += 2;
  // kembalian
  const chH = 105;
  const ch = F(rc, 'cr-change', sx, y, sw, chH, ready
    ? { fill: grad([[0, '#EEF3D5'], [1, '#D6E2A8']], 'd2'), stroke: C.o300, sw: 1.5, r: 18 }
    : { fill: grad([[0, '#F4F5EC'], [1, '#E7E9DB']], 'd2'), stroke: C.line, sw: 1.5, r: 18 });
  T(ch, 'KEMBALIAN PELANGGAN', { x: 16, y: 13, size: 9, font: 'mono', wt: 'bold', color: ready ? C.o700 : C.ink3, ls: 1.08, lh: 140 });
  T(ch, insufficient ? 'Rp 0' : fmt(change), { x: 16, y: 27.6, size: 42, font: 'serif', wt: 'semibold', color: ready ? C.ink : C.ink3, ls: -0.84, lh: 112 });
  const hintTxt = val === 0 ? 'Masukkan nominal uang yang diterima dari pelanggan.'
    : insufficient ? 'Uang tunai kurang ' + fmt(TOTAL - val) + '.'
      : change === 0 ? 'Uang pas — tidak ada kembalian.'
        : 'Kembalian ' + fmt(change) + ' — siap dikonfirmasi.';
  T(ch, hintTxt, { x: 16, y: 78, size: 11.5, color: ready ? C.ink2 : C.ink3, lh: 140 });
  y += chH + 10;
  // pecahan
  T(rc, 'REKOMENDASI PECAHAN KEMBALIAN', { x: sx, y: y, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  y += 12.6 + 7;
  const coins = ready ? changeBreakdown(change) : [];
  if (coins.length === 0) {
    const emp = F(rc, 'coin-empty', sx, y, sw, 34, { fill: C.o50, stroke: C.lineSoft, r: 9 });
    T(emp, insufficient ? 'Kembalian akan dihitung otomatis setelah nominal cukup.' : 'Tidak ada kembalian untuk dipecah.', { x: 12, y: 0, w: sw - 24, h: 34, size: 11, color: C.ink3, valign: 'CENTER', lh: 140 });
  } else {
    coins.forEach(cn => {
      const row = F(rc, 'coin · ' + cn.label, sx, y, sw, 29, { fill: C.o50, stroke: C.lineSoft, r: 9 });
      T(row, cn.q + '×', { x: 10, y: 0, w: 28, h: 29, size: 11.5, font: 'mono', wt: 'bold', color: C.o700, valign: 'CENTER', lh: 140 });
      richT(row, {
        x: 44, y: 0, size: 12, lh: 140, wt: 'semibold', color: C.ink, font: 'ui',
        segs: [{ t: cn.label, font: 'ui', wt: 'semibold', color: C.ink }, { t: ' (' + cn.unit + ')', font: 'ui', wt: 'medium', color: C.ink3 }],
      });
      T(row, cn.sub, { x: sw - 10 - 110, y: 0, w: 110, h: 29, size: 12, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
      y += 29 + 6;
    });
  }
  // aksi bawah
  const btnY = 18 + (gh - 30) - 40 - 8 - 52;
  const cf = btn(rc, sx, btnY, sw, 52, 'Konfirmasi & Cetak Struk', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  if (insufficient) cf.opacity = 0.42;
  else act(cf, navTo('print-' + bk.key + '-' + val));
  const gm = btn(rc, sx, btnY + 60, sw, 40, 'Ganti Metode Pembayaran', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(gm, navTo(bk.oos ? 'sumov-' + bk.key : 'sum-' + bk.key));
}

/* ============================================================
   SCREEN 06 — PEMBAYARAN QRIS
   ============================================================ */
function sQris(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const verifying = !!st.verifying;
  headerBar(f);
  stepbar(f, SALES_STEPS, 5, ['ORDER #TP-0824', verifying ? { label: 'MEMVERIFIKASI PEMBAYARAN', variant: 'olive', dot: true } : { label: 'MENUNGGU PEMBAYARAN', variant: 'amber', dot: true }]);
  const gy = 138, gh = 868;

  /* ---------- kiri: kartu QR gelap ---------- */
  const qc = F(f, 'QRIS code card', 28, gy, 520, gh, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 26, clip: true, shadow: [sh(0, 18, 40, C.o950, 0.3)] });
  glow(qc, 405.6, 0, 420, 260, C.o400, 0.3);
  // top row
  const logo = F(qc, 'qr-logo', 22, 18, 70, 32, { fill: C.cream, r: 10 });
  const logoT = T(logo, 'QRIS', { x: 9, y: 6, size: 14, wt: 'extrabold', color: C.o900, ls: 0.56, lh: 140 });
  logo.resize(9 + logoT.width + 9, 6 + logoT.height + 6);
  T(qc, 'ASPI / BI', { x: 22 + logo.width + 12, y: 19, size: 11, font: 'mono', wt: 'bold', color: C.cream, lh: 140 });
  T(qc, 'TUAN PUCOK · LOWOKWARU 02', { x: 22 + logo.width + 12, y: 36, size: 8, font: 'mono', color: C.o300, lh: 140 });
  T(qc, 'NMID: ID102003928174', { x: 520 - 22 - 230, y: 19, w: 230, size: 10, font: 'mono', wt: 'bold', color: C.cream, align: 'RIGHT', lh: 140 });
  T(qc, 'A01 - REV.2 · TERMINAL-01', { x: 520 - 22 - 230, y: 36, w: 230, size: 8, font: 'mono', color: C.o300, align: 'RIGHT', lh: 140 });

  // tile QR
  const tile = F(qc, 'qr-tile', 74, 238, 372, 372, { fill: C.white, r: 20, shadow: [sh(0, 12, 30, '#000000', 0.25)] });
  const cell = 344 / 264 * 8;
  const gx = 14 + 2 * cell, gyq = 14 + 2 * cell;
  let seed = 20241024;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const n = 29, dark = [];
  for (let r = 0; r < n; r++) {
    dark.push([]);
    for (let c = 0; c < n; c++) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c >= 22) || (r >= 22 && c < 8);
      let on;
      if (inFinder) on = false;
      else if (r === 6 || c === 6) on = ((r + c) % 2 === 0);
      else on = rnd() > 0.52;
      if (r >= 11 && r <= 17 && c >= 11 && c <= 17) on = false;
      dark[r].push(on);
    }
  }
  const rd = v => Math.round(v * 100) / 100;
  let minC = n, maxC = -1, minR = n, maxR = -1;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (dark[r][c]) { if (c < minC) minC = c; if (c > maxC) maxC = c; if (r < minR) minR = r; if (r > maxR) maxR = r; }
  let qd = '';
  for (let r = minR; r <= maxR; r++) {
    let c = 0;
    while (c < n) {
      if (!dark[r][c]) { c++; continue; }
      let c2 = c; while (c2 < n && dark[r][c2]) c2++;
      const px = rd((c - minC) * cell), py = rd((r - minR) * cell), pw = rd((c2 - c) * cell), ph = rd(cell);
      qd += 'M' + px + ' ' + py + 'h' + pw + 'v' + ph + 'h' + (-pw) + 'Z';
      c = c2;
    }
  }
  fillPath(tile, 'qr-modules', gx + minC * cell, gyq + minR * cell, qd, C.o950);
  [[0, 0], [22, 0], [0, 22]].forEach(p => {
    const fx = gx + p[0] * cell, fy = gyq + p[1] * cell;
    F(tile, 'finder', fx, fy, 7 * cell, 7 * cell, { fill: C.o950, r: cell * 1.4 });
    F(tile, 'finder-mid', fx + cell, fy + cell, 5 * cell, 5 * cell, { fill: C.white, r: cell * 0.8 });
    F(tile, 'finder-core', fx + 2 * cell, fy + 2 * cell, 3 * cell, 3 * cell, { fill: C.o950, r: cell * 0.7 });
  });
  F(tile, 'qr-center-bg', 153, 153, 66, 66, { fill: C.white, r: 19 });
  const tpc = F(tile, 'qr-center', 158, 158, 56, 56, { fill: C.o800, r: 14 });
  T(tpc, 'TP', { x: 0, y: 0, w: 56, h: 56, size: 16, wt: 'extrabold', color: C.cream, ls: 0.32, align: 'CENTER', valign: 'CENTER', lh: 120 });
  strokePath(tile, 'qr-corner tl', 6, 6, 'M0 20L0 8C0 3.6 3.6 0 8 0L20 0', C.o500, 3);
  strokePath(tile, 'qr-corner tr', 346, 6, 'M0 0L12 0C16.4 0 20 3.6 20 8L20 20', C.o500, 3);
  strokePath(tile, 'qr-corner bl', 6, 346, 'M0 0L0 12C0 16.4 3.6 20 8 20L20 20', C.o500, 3);
  strokePath(tile, 'qr-corner br', 346, 346, 'M20 0L20 12C20 16.4 16.4 20 12 20L0 20', C.o500, 3);

  // nominal bawah
  const amt = F(qc, 'qr-amt', 22, gh - 18 - 51.4, 476, 51.4, { fill: solid(C.cream, 0.09), stroke: C.o300, strokeA: 0.25, r: 14 });
  T(amt, 'TOTAL TAGIHAN · ORDER #TP-0824', { x: 16, y: 8, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.81, lh: 140 });
  T(amt, fmt(bk.total), { x: 16, y: 22, size: 21, font: 'mono', wt: 'bold', color: C.cream, lh: 120 });

  /* ---------- kanan: instruksi & total ---------- */
  const rr = F(f, 'QRIS right', 566, gy, 772, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const sx = 22, sw = 728;
  let y = 18;
  T(rr, '[ QRIS DINAMIS OUTLET #01 ] · TRANS-ID #TP-884920', { x: sx, y: y, ts: 'Label/Eyebrow' });
  y += 14 + 9;
  const qp = pill(rr, sx, y, verifying ? 'MEMVERIFIKASI PEMBAYARAN…' : 'PEMBAYARAN DIGITAL INSTAN', { variant: verifying ? 'olive' : 'amber', dot: true });
  T(rr, bk.cups + ' CUP', { x: sx + sw - 80, y: y + 7, w: 80, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.54, align: 'RIGHT', lh: 140 });
  y += 28 + 12;
  T(rr, 'Scan QRIS\nuntuk membayar', { x: sx, y: y, size: 50, font: 'serif', wt: 'semibold', color: C.ink, ls: -1.0, lh: 102 });
  y += 102 + 10;
  const subT = T(rr, verifying
    ? 'Pembayaran sedang diverifikasi ke jaringan QRIS. Mohon tunggu beberapa saat, struk akan tercetak otomatis setelah status pembayaran terkonfirmasi lunas.'
    : 'Tunjukkan kode QRIS kepada pelanggan. Status pembayaran terverifikasi otomatis setelah pelanggan menyelesaikan pembayaran dari aplikasi e-wallet atau mobile banking.', { x: sx, y: y, w: sw, size: 13.5, color: C.ink2, lh: 155 });
  y += subT.height + 14;
  // total card
  const qt = F(rr, 'qris-total', sx, y, sw, 111, { fill: grad([[0, '#F3F6E6'], [1, '#E4ECCB']], 'd2'), stroke: C.o200, sw: 1.5, r: 18 });
  T(qt, 'TOTAL TAGIHAN TRANSAKSI', { x: 17, y: 14, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.81, lh: 140 });
  const tmT = T(qt, verifying ? 'VERIFIKASI' : '04:58', { x: 0, y: 0, size: 11, font: 'mono', wt: 'bold', color: C.o200, ls: 0.66, lh: 140 });
  const tmW = 10 + 13 + 5 + tmT.width + 10;
  const tm = F(qt, 'qr-timer', sw - 17 - tmW, 9, tmW, 23, { fill: C.o800, r: 999 });
  tm.appendChild(tmT);
  icon(tm, 'clock', 10, 5, 13, C.o200, 2.1);
  tmT.x = 28; tmT.y = (23 - tmT.height) / 2;
  T(qt, fmt(bk.total), { x: 17, y: 26.6, size: 50, font: 'serif', wt: 'semibold', color: C.ink, ls: -1.0, lh: 110 });
  richT(qt, {
    x: 17, y: 83.6, size: 11, lh: 140, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Kedaluwarsa dalam ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: '04:58', font: 'mono', wt: 'bold', color: C.o800 },
      { t: ' · satu kali scan', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });
  y += 111 + 14;
  if (verifying) {
    const cekV = btn(rr, sx, y, sw, 52, 'Memverifikasi pembayaran…', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });
    cekV.opacity = 0.8;
    act(cekV, { delay: 1.3, nav: 'print-' + bk.key + '-qris' });
  } else {
    const cek = btn(rr, sx, y, sw, 52, 'Cek Status Pembayaran', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
    act(cek, chg('qris', 'q-' + bk.key + '-verifying'));
  }
  y += 52 + 8;
  const bw = (sw - 8) / 2;
  const bt = btn(rr, sx, y, bw, 40, 'Bayar Tunai', { variant: 'ghost', size: 'md', icon: 'cash', iconSide: 'left' });
  const gm = btn(rr, sx + bw + 8, y, bw, 40, 'Ganti Metode', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(bt, navTo('cash-' + bk.key));
  act(gm, navTo(bk.oos ? 'sumov-' + bk.key : 'sum-' + bk.key));
  // banks (bottom)
  const banksY = 18 + (gh - 36) - 51.9;
  rule(rr, sx, banksY, sw, C.line, 1, null, null);
  T(rr, 'DUKUNGAN TRANSAKSI MULTI-PENERBIT (NAPAS QRIS NASIONAL)', { x: sx, y: banksY + 10, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  let bx = sx;
  const chipY = banksY + 10 + 11.9 + 8;
  ['BCA', 'Mandiri', 'BRI', 'BNI', 'GoPay', 'OVO', 'ShopeePay', 'DANA', 'LinkAja'].forEach(b => {
    const c = F(rr, 'bank · ' + b, bx, chipY, 50, 22, { fill: C.o50, stroke: C.line, r: 7 });
    const t = T(c, b, { x: 9, y: 4, size: 10, wt: 'bold', color: C.ink2, lh: 140 });
    c.resize(18 + t.width, 22); c.x = bx; c.y = chipY;
    bx += c.width + 6;
  });
}

/* ============================================================
   SCREEN 07 — CETAK STRUK & NOTA
   ============================================================ */
function buildThermal(f, x, y, w, pay) {
  pay = pay || {};
  const bk = bsk(pay.basket || 'c');
  const method = pay.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  const paid = typeof pay.paid === 'number' ? pay.paid : bk.total;
  const change = typeof pay.change === 'number' ? pay.change : 0;
  const th = F(f, 'Thermal 58mm', x, y, w, 100, { fill: '#FFFEF9', stroke: C.line, r: 14, shadow: [sh(0, 14, 30, '#2B3321', 0.14)] });
  const padX = 16, iw = w - padX * 2, mid = w / 2, rx = padX + iw;
  let cy = 16;
  const ctr = (str, o) => {
    const t = T(th, str, Object.assign({ x: 0, y: cy, lh: 140 }, o));
    t.x = mid - t.width / 2;
    cy += t.height + (o.gap == null ? 2 : o.gap);
    return t;
  };
  ctr('=== TUAN PUCOK ===', { size: 14, font: 'mono', wt: 'bold', color: '#222222', ls: 1.12, gap: 5 });
  ctr('SPESIALIS JUS & KOCOK BUAH', { size: 10, wt: 'bold', color: '#222222', ls: 0.4, gap: 4 });
  ctr('Outlet Lowokwaru 02 - Malang', { size: 9, font: 'mono', color: '#444444', gap: 2 });
  ctr('Jl. Soekarno Hatta No. 44, Malang', { size: 9, font: 'mono', color: '#444444', gap: 0 });
  const dash = g => { cy += g; rule(th, padX, cy, iw, '#C9C6B6', 1.5, 4, 3); cy += 1.5 + g; };
  const row = (l, r, o) => {
    o = o || {};
    const sz = o.size || 9, wt = o.wt || 'regular', col = o.color || '#333333', gap = o.gap == null ? 3.2 : o.gap;
    T(th, l, { x: padX, y: cy, size: sz, font: 'mono', wt: wt, color: col, lh: 140 });
    T(th, r, { x: rx - 150, y: cy, w: 150, size: sz, font: 'mono', wt: o.rwt || wt, color: col, align: 'RIGHT', lh: 140 });
    cy += Math.ceil(sz * 1.4) + gap;
  };
  dash(8);
  row('No: #TP-0824', '14:32 WIB');
  row('Kasir: Siti (Reg-01)', 'Tgl: 24/10/24');
  row('Jenis: Takeaway', 'Shift: Pagi', { gap: 0 });
  dash(8);
  bk.lines.map(l => [
    l.qty + '× ', l.name, fmt(l.unit * l.qty),
    l.sizeUp + ' · ' + (l.tops.length ? l.tops.map(t => '+' + t).join('') : 'TANPA TOPING TAMBAHAN'),
  ]).forEach(it => {
    cy += 3;
    richT(th, {
      x: padX, y: cy, size: 11, lh: 140, wt: 'bold', color: '#222222', font: 'ui',
      segs: [{ t: it[0], font: 'mono', wt: 'bold', color: '#222222' }, { t: it[1], font: 'ui', wt: 'bold', color: '#222222' }],
    });
    T(th, it[2], { x: rx - 80, y: cy, w: 80, size: 11, font: 'mono', color: '#222222', align: 'RIGHT', lh: 140 });
    cy += 16 + 2;
    T(th, it[3], { x: padX, y: cy, size: 8.5, font: 'mono', color: '#555555', lh: 140 });
    cy += 12 + 3;
  });
  dash(8);
  row('Subtotal Item (' + bk.cups + ')', fmt(bk.total), { size: 10, gap: 5 });
  row('Pajak Restoran PB1 (0%)', 'Rp 0', { size: 10, gap: 5 });
  row('Diskon Promosi', '−Rp 0', { size: 10, gap: 0 });
  dash(8);
  row('Total Tagihan:', fmt(bk.total), { size: 12.5, wt: 'bold', color: '#111111', gap: 5 });
  row('Metode Pembayaran:', method, { size: 10, rwt: 'bold', gap: 5 });
  row('Bayar Diterima:', fmt(paid), { size: 10, gap: 5 });
  row('KEMBALIAN:', fmt(change), { size: 12, wt: 'bold', color: '#111111', gap: 0 });
  dash(8);
  ctr('Terima kasih atas kunjungan Anda!', { size: 10.5, wt: 'extrabold', color: '#222222', gap: 3 });
  ctr('Simpan struk ini sebagai bukti pembayaran sah.', { size: 9.5, color: '#333333', gap: 2 });
  ctr('Instagram: @tuanpucok.malang', { size: 9.5, color: '#333333', gap: 0 });
  cy += 8;
  let bd = '';
  for (let bx = 0; bx + 14 <= 186; bx += 17) {
    [[0, 2], [4, 5], [8, 11], [13, 14]].forEach(a => { const bw = a[1] - a[0]; bd += 'M' + (bx + a[0]) + ' 0h' + bw + 'v28h' + (-bw) + 'Z'; });
  }
  fillPath(th, 'barcode', padX + (iw - 186) / 2, cy, bd, '#111111');
  cy += 28 + 5;
  ctr('TRX*20241024*0824*58', { size: 8, font: 'mono', color: '#333333', ls: 0.64, gap: 0 });
  cy += 10;
  th.resize(w, cy);
  return th;
}

function sPrint(f, pay) {
  pay = pay || {};
  const bk = bsk(pay.basket || 'c');
  const method = pay.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  pay = { basket: bk.key, method: method, paid: typeof pay.paid === 'number' ? pay.paid : bk.total, change: typeof pay.change === 'number' ? pay.change : 0 };
  headerBar(f);
  stepbar(f, SALES_STEPS, 6, ['ORDER #TP-0824', { label: 'LUNAS · ' + pay.method, variant: 'olive', dot: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  T(f, 'FASE 7/8 · TRANSAKSI #TP-0824', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  T(f, 'Cetak struk & nota transaksi', { x: cx0, y: cy0 + 20, ts: 'Display/H1 36' });
  const headH = 58.9;
  const hp = F(f, 'Head right', 0, cy0 + 16, 400, 28, {});
  const q1 = pill(hp, 0, 0, 'BT-PRINTER: CONNECTED', { variant: 'olive', dot: true });
  const q2 = pill(hp, q1.width + 8, 0, 'EPSON-58MM', { mono: true });
  hp.resize(q2.x + q2.width, 28); hp.x = cx0 + cw - hp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 876, rw = cw - 16 - lw; // 416
  /* ---------- kiri ---------- */
  const lc = F(f, 'Print left', cx0, gy, lw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 22, iw = lw - 44; // 832
  let y = 18;
  // pl-top
  const okIc = F(lc, 'pl-ic', ix, y, 58, 58, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 8, 18, C.o700, 0.3)] });
  icon(okIc, 'check', 12, 12, 34, C.white, 2.6);
  const colX = ix + 58 + 14;
  pill(lc, colX, y, 'TRANSAKSI BERHASIL', { variant: 'olive-solid', mono: true });
  T(lc, 'Pembayaran berhasil diterima.', { x: colX, y: y + 32, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.43, lh: 108 });
  T(lc, pay.method === 'QRIS' ? 'Sistem mencatat pembayaran non-tunai QRIS pada buku kasir Reg-01.' : 'Sistem mencatat kas masuk otomatis pada buku kasir Reg-01.', { x: colX, y: y + 68, size: 12.5, color: C.ink2, lh: 140 });
  y += 85 + 10;
  // pl-total
  const pt = F(lc, 'pl-total', ix, y, iw, 152, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 20, clip: true });
  T(pt, 'TOTAL TAGIHAN FINAL', { x: 18, y: 17, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.99, lh: 140 });
  const ptPill = pill(pt, 0, 10, pay.method, { variant: 'cream', mono: false });
  ptPill.x = iw - 18 - ptPill.width;
  T(pt, fmt(bk.total), { x: 18, y: 40, size: 44, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.88, lh: 110 });
  R(pt, 'divider', 18, 98.4, iw - 36, 1, { fill: solid(C.o300, 0.2) });
  const cw3 = (iw - 36) / 3;
  [['Metode pembayaran', pay.method === 'QRIS' ? 'NON-TUNAI (QRIS)' : 'TUNAI (CASH)'], ['Dibayar / diterima', fmt(pay.paid)], ['Kembalian', fmt(pay.change)]].forEach((c, i) => {
    T(pt, c[0], { x: 18 + i * cw3, y: 108.4, size: 9.5, color: C.cream, opacity: 0.6, lh: 140 });
    T(pt, c[1], { x: 18 + i * cw3, y: 123.7, size: 12.5, wt: 'bold', color: C.cream, lh: 140 });
  });
  y += 152 + 10;
  // pl-printer
  const pp = F(lc, 'pl-printer', ix, y, iw, 70, { fill: C.o50, stroke: C.o200, r: 16 });
  const ppIc = F(pp, 'pp-ic', 13, 15, 40, 40, { fill: C.o700, r: 12 });
  icon(ppIc, 'printer', 9, 9, 22, C.cream, 1.9);
  T(pp, 'Sistem sedang mencetak struk & nota…', { x: 65, y: 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
  const meter = F(pp, 'meter', 65, 34.5, 420, 6, { fill: C.o100, r: 99 });
  F(meter, 'bar', 0, 0, 420 * 0.38, 6, { fill: C.o500, r: 99 });
  T(pp, '38%', { x: iw - 13 - 60, y: 27, w: 60, size: 11, font: 'mono', wt: 'bold', color: C.o700, align: 'RIGHT', lh: 140 });
  T(pp, 'Koneksi printer thermal 58mm via bluetooth aktif.', { x: 65, y: 45.5, size: 9, font: 'mono', color: C.ink3, lh: 140 });
  y += 70 + 10;
  // pl-actions
  const aw = (iw - 8) / 2;
  btn(lc, ix, y, aw, 40, 'Cetak Ulang Struk', { variant: 'oliveOutline', size: 'md', icon: 'printer', iconSide: 'left' });
  btn(lc, ix + aw + 8, y, aw, 40, 'Kirim WhatsApp', { variant: 'oliveOutline', size: 'md', icon: 'chat', iconSide: 'left' });
  y += 40 + 10;
  const fin = btn(lc, ix, y, iw, 52, 'Selesai & Tutup Transaksi', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  act(fin, navTo('done-' + bk.total + '-' + pay.method));
  // pl-foot
  const footY = 18 + (gh - 30) - 11.9;
  T(lc, 'SPOOLER ID: PRN-EPS-09412', { x: ix, y: footY, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  T(lc, 'BUKTI TRANSAKSI OTOMATIS TERSIMPAN', { x: ix + iw - 300, y: footY, w: 300, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, align: 'RIGHT', lh: 140 });

  /* ---------- kanan: pratinjau termal ---------- */
  const rx0 = cx0 + lw + 16; // 920
  T(f, 'PRATINJAU STRUK THERMAL 58MM · CETAK FISIK', { x: rx0, y: gy, w: rw, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.81, align: 'CENTER', lh: 140 });
  const thX = rx0 + (rw - 300) / 2, thY = gy + 12.6 + 8;
  const thF = buildThermal(f, thX, thY, 300, pay);
  const noteY = thY + thF.height + 8;
  const ntT = T(f, 'PRN-EPS-09412 · 1 LEMBAR · COPY KASIR', { x: 0, y: noteY + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const totW = 13 + 6 + ntT.width;
  const nx = rx0 + (rw - totW) / 2;
  icon(f, 'printer', nx, noteY, 13, C.ink3, 2.1);
  ntT.x = nx + 19;
}

/* ============================================================
   SCREEN 08 — TRANSAKSI SELESAI
   ============================================================ */
function sDone(f, st) {
  st = st || {};
  const method = st.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  const total = typeof st.total === 'number' ? st.total : 40000;
  headerBar(f);
  stepbar(f, SALES_STEPS, 6, [{ label: 'TRANSAKSI SELESAI', variant: 'olive', dot: true }, 'ORDER #TP-0824']);
  const regionY = 138, regionH = 868;
  glow(f, 683, regionY + regionH / 2, 600, 380, C.o400, 0.24);

  const cw = 860, mid = cw / 2;
  const card = F(f, 'Done card', Math.round((W - cw) / 2), regionY, cw, 100, { fill: grad([[0, C.card], [1, '#F7F8EC']], 'v'), stroke: C.line, r: 30, clip: true, shadow: [sh(0, 26, 60, '#2B3321', 0.16)] });
  let y = 32;
  // ikon
  E(card, 'done-ic ring', mid - 50, y - 10, 100, 100, { fill: C.o400, opacity: 0.16 });
  const ok = F(card, 'done-ic', mid - 40, y, 80, 80, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 16, 34, C.o700, 0.35)] });
  icon(ok, 'check', 21, 21, 38, C.white, 2.6);
  y += 80 + 5 + 2;
  // eyebrow
  T(card, 'STATUS AKHIR SISTEM · TRX-007', { x: 50, y: y, w: 760, size: 10, font: 'mono', wt: 'bold', color: C.o600, ls: 1.3, align: 'CENTER', lh: 140 });
  y += 14 + 8;
  // display
  const disp = richT(card, {
    x: 50, y: y, w: 760, size: 48, lh: 103, ls: -1.05, align: 'CENTER', color: C.ink, font: 'serif', wt: 'semibold',
    segs: [{ t: 'Transaksi ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'selesai.', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  y += disp.height + 8;
  // lead
  const lead = T(card, method === 'QRIS'
    ? 'Pembayaran QRIS telah terverifikasi lunas dan seluruh tahapan SOP input penjualan tuntas dicatat dalam buku kas harian Tuan Pucok.'
    : 'Seluruh tahapan SOP input penjualan telah tuntas dicatat dalam buku kas harian Tuan Pucok. Laci kasir otomatis terkunci kembali.', { x: mid - 320, y: y, w: 640, size: 15, color: C.ink2, lh: 155, align: 'CENTER' });
  y += lead.height + 12 + 10;
  // strip
  const strip = F(card, 'done-strip', 50, y, 760, 55, { fill: C.card, stroke: C.line, r: 16 });
  const cells = [
    { l: 'ID BILL', v: 'TP-20241024-007', mono: true },
    { l: 'STATUS PEMBAYARAN', v: 'LUNAS [' + method + ']' },
    { l: 'TOTAL TAGIHAN', v: fmt(total), mono: true },
    { l: 'WAKTU INPUT', v: '14:32 WIB · TAKEAWAY', mono: true },
  ];
  cells.forEach((c, i) => {
    const x0 = i * 190;
    if (i) R(strip, 'divider', x0, 11, 1, 33, { fill: C.lineSoft });
    T(strip, c.l, { x: x0 + 15, y: 11, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
    if (i === 1) {
      richT(strip, {
        x: x0 + 15, y: 24.2, size: 12, lh: 140, wt: 'bold', color: C.ink, font: 'ui',
        segs: [{ t: 'LUNAS ', font: 'ui', wt: 'bold', color: C.ink }, { t: '[' + method + ']', font: 'ui', wt: 'bold', color: C.o600 }],
      });
    } else {
      T(strip, c.v, { x: x0 + 15, y: c.mono ? 25.6 : 24.2, size: 12, font: c.mono ? 'mono' : 'ui', wt: 'bold', color: C.ink, lh: 140 });
    }
  });
  y += 55 + 10;
  // aksi
  const b1 = btn(card, 0, 0, null, 48, 'Pesanan Baru', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  const b2 = btn(card, 0, 0, null, 44, 'Lihat Rekap Shift', { variant: 'ghost', size: 'lg', icon: 'chart', iconSide: 'left' });
  const b3 = btn(card, 0, 0, null, 44, 'Beranda', { variant: 'ghost', size: 'lg', icon: 'home', iconSide: 'left' });
  const totW = b1.width + b2.width + b3.width + 20;
  let ax = Math.round(mid - totW / 2);
  b1.x = ax; b1.y = y; ax += b1.width + 10;
  b2.x = ax; b2.y = y + 2; ax += b2.width + 10;
  b3.x = ax; b3.y = y + 2;
  act(b1, navTo('welcome'));
  act(b2, navTo('recap-report'));
  act(b3, navTo('home'));
  y += 48 + 10;
  // sign
  const sgT = T(card, 'SESI KASIR SITI · REG-01 · SHIFT PAGI · ONLINE', { x: 0, y: y + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const sgW = 12 + 6 + sgT.width;
  const sgX = Math.round(mid - sgW / 2);
  icon(card, 'lock', sgX, y, 12, C.ink3, 2.1);
  sgT.x = sgX + 18;
  y += 12 + 24;

  card.resize(cw, y);
  card.x = Math.round((W - cw) / 2);
  card.y = Math.round(regionY + (regionH - y) / 2);
}

/* ============================================================
   DATA & KOMPONEN — MODUL STOK (09–15) & REKAP SHIFT (16–24)
   ============================================================ */
const STOCK_STEPS = [
  { n: 1, label: 'Beranda' }, { n: 2, label: 'Status Stok' }, { n: 3, label: 'Cek Batas Minimum' }, { n: 4, label: 'Update Database' },
];
const RECAP_STEPS = [
  { n: 1, label: 'Beranda' }, { n: 2, label: 'Rekap Transaksi' }, { n: 3, label: 'Koreksi Transaksi' }, { n: 4, label: 'Tutup Shift' }, { n: 5, label: 'Laporan' },
];
const MATS = [
  { name: 'Mangga Harum Manis', code: 'BAP-001', cat: 'BUAH', unit: 'kg', stock: 12, min: 5, emoji: '🥭' },
  { name: 'Strawberry Segar', code: 'BAP-002', cat: 'BUAH', unit: 'kg', stock: 8, min: 4, emoji: '🍓' },
  { name: 'Alpukat Mentega', code: 'BAP-003', cat: 'BUAH', unit: 'kg', stock: 3, min: 4, emoji: '🥑' },
  { name: 'Durian (Daging)', code: 'BAP-004', cat: 'BUAH', unit: 'kg', stock: 0, min: 3, emoji: '🍈' },
  { name: 'Susu Dancow', code: 'BAP-005', cat: 'BUBUK & TOPPING', unit: 'bungkus', stock: 15, min: 10, emoji: '🥛' },
  { name: 'Oreo Crumb', code: 'BAP-006', cat: 'BUBUK & TOPPING', unit: 'bungkus', stock: 14, min: 6, emoji: '🍪' },
  { name: 'Cup Kecil 14oz', code: 'BAP-007', cat: 'KEMASAN (CUP)', unit: 'pcs', stock: 80, min: 50, emoji: '🥤' },
  { name: 'Cup Jumbo 22oz', code: 'BAP-008', cat: 'KEMASAN (CUP)', unit: 'pcs', stock: 40, min: 50, emoji: '🥤' },
];
function matStatus(m) { return m.stock <= 0 ? 'HABIS' : m.stock <= m.min ? 'MENIPIS' : 'AMAN'; }
function matPct(m) { return m.stock <= 0 ? 0 : Math.max(6, Math.min(100, Math.round(m.stock / (m.min * 2.5) * 100))); }
const TRX = [
  { no: 'TRX-001', jam: '08:12', menu: 'Alpukat Kocok Original', size: 'KECIL', qty: 2, total: 12000, pay: 'TUNAI' },
  { no: 'TRX-002', jam: '08:40', menu: 'Mangga Keju', size: 'JUMBO', qty: 2, total: 24000, pay: 'QRIS' },
  { no: 'TRX-003', jam: '09:05', menu: 'Mangga Yakult', size: 'KECIL', qty: 1, total: 9000, pay: 'TUNAI' },
  { no: 'TRX-004', jam: '09:30', menu: 'Tuan Alpukat Mix Durian', size: 'JUMBO', qty: 1, total: 15000, pay: 'TUNAI' },
  { no: 'TRX-005', jam: '10:10', menu: 'Durian Kocok Original', size: 'JUMBO', qty: 3, total: 45000, pay: 'QRIS' },
  { no: 'TRX-006', jam: '11:20', menu: 'Alpukat Kocok Original + Strawberry Kocok Original', size: 'KECIL', qty: 2, total: 13000, pay: 'TUNAI' },
];

/* kolom grid: tpl berisi angka px (tetap) atau string bobot fr (mis. '1.5') */
function gridCols(x0, total, tpl, gap) {
  gap = gap == null ? 10 : gap;
  let fixed = 0, frs = 0;
  tpl.forEach(t => { if (typeof t === 'number') fixed += t; else frs += parseFloat(t); });
  const free = total - fixed - gap * (tpl.length - 1);
  const out = []; let x = x0;
  tpl.forEach(t => { const w = typeof t === 'number' ? t : free * (parseFloat(t) / frs); out.push({ x: x, w: w }); x += w + gap; });
  return out;
}
function panel(parent, name, x, y, w, h, r) {
  return F(parent, name, x, y, w, h, { fill: C.card, stroke: C.line, r: r || 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
}

/* judul halaman kaya (judul serif + segmen italic olive) — return tinggi head */
function richHead(f, cx0, cy0, cw, eyebrow, segs, sub, rightPills, subW) {
  T(f, eyebrow, { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  const title = richT(f, {
    x: cx0, y: cy0 + 20, size: 36, lh: 108, ls: -0.54, font: 'serif', wt: 'semibold', color: C.ink,
    name: 'H1 · ' + segs.map(s => s.t).join(''),
    segs: segs.map(s => ({ t: s.t, font: 'serif', wt: s.wt || 'semibold', color: s.color || C.ink })),
  });
  let h = 20 + title.height;
  if (sub) { const s = T(f, sub, { x: cx0, y: cy0 + h + 6, w: subW || 800, ts: 'Body/Sub 13.5' }); h = h + 6 + s.height; }
  if (rightPills && rightPills.length) {
    let cx = 0; const box = F(f, 'Head right', 0, 0, 500, 28, {});
    rightPills.forEach(r => {
      if (typeof r === 'string') r = { label: r };
      const p = r.icon ? iconPill(box, cx, 0, r.label, r.icon, { variant: r.variant, mono: r.mono }) : pill(box, cx, 0, r.label, { mono: r.mono !== false, variant: r.variant || 'default', dot: r.dot, live: r.live });
      cx += p.width + 8;
    });
    box.resize(Math.max(0, cx - 8), 28);
    box.x = cx0 + cw - box.width; box.y = cy0 + h - 28;
  }
  return h;
}

function statCard(parent, x, y, w, h, o) {
  o = o || {};
  const v = o.variant || 'default';
  const bg = v === 'amber' ? grad([[0, C.card], [1, '#FEF6E4']], 'd2') : v === 'terra' ? grad([[0, C.card], [1, '#FDEDE7']], 'd2') : v === 'dark' ? grad([[0, '#2E3A14'], [1, C.o950]], 'd2') : C.card;
  const st = v === 'amber' ? C.amberLine : v === 'terra' ? C.terraLine : v === 'dark' ? '#2E3A14' : C.line;
  const f = F(parent, 'stat-card · ' + o.label, x, y, w, h, { fill: bg, stroke: st, r: 18, shadow: [sh(0, 8, 22, '#2B3321', 0.06)] });
  const icBg = v === 'amber' ? C.amberSoft : v === 'terra' ? C.terraSoft : v === 'dark' ? solid(C.o300, 0.16) : C.o100;
  const icFg = v === 'amber' ? C.amberInk : v === 'terra' ? C.terraInk : v === 'dark' ? C.o200 : C.o700;
  const ib = F(f, 'sc-ic', 14, 12, 38, 38, { fill: icBg, r: 11 });
  icon(ib, o.icon, 7, 7, 24, icFg, 1.9);
  const tx = 14 + 38 + 11;
  T(f, o.label, { x: tx, y: 12, size: 8.5, font: 'mono', wt: 'bold', color: v === 'dark' ? C.o300 : C.ink3, ls: 0.765, lh: 140 });
  const numCol = v === 'amber' ? C.amberInk : v === 'terra' ? C.terraInk : v === 'dark' ? C.cream : C.ink;
  T(f, o.num, { x: tx, y: 23, size: o.numSm ? 23 : 31, font: 'serif', wt: 'semibold', color: numCol, ls: o.numSm ? -0.23 : -0.31, lh: 112 });
  T(f, o.sub, { x: tx, y: o.numSm ? 50 : 59, size: 10, color: v === 'dark' ? C.cream : C.ink3, opacity: v === 'dark' ? 0.6 : 1, lh: 135 });
  return f;
}

function statusPill(parent, x, y, label, kind) {
  const V = {
    ok: { fill: C.successSoft, color: '#3A611C' },
    warn: { fill: C.amberSoft, color: C.amberInk },
    bad: { fill: C.terraSoft, color: C.terraInk },
    neutral: { fill: C.lineSoft, color: C.ink3 },
  }[kind || 'neutral'];
  const f = F(parent, 'status · ' + label, x, y, 60, 26, { fill: V.fill, r: 8 });
  const t = T(f, label, { x: 10, y: 0, size: 10, font: 'mono', wt: 'bold', color: V.color, ls: 0.4, lh: 140 });
  t.y = Math.round((26 - t.height) / 2);
  f.resize(Math.ceil(t.width) + 20, 26);
  return f;
}
function payTag(parent, x, y, label, kind) {
  const V = {
    cash: { fill: C.o100, color: C.o800 },
    qr: { fill: '#E7EEF9', color: '#2D4C7C' },
    size: { fill: C.navyBg, color: C.navyInk },
  }[kind || 'cash'];
  const h = kind === 'size' ? 24 : 22, pad = kind === 'size' ? 9 : 8;
  const f = F(parent, (kind === 'size' ? 'size · ' : 'pay · ') + label, x, y, 40, h, { fill: V.fill, r: kind === 'size' ? 999 : 7 });
  const t = T(f, label, { x: pad, y: 0, size: kind === 'size' ? 9.5 : 9, font: 'mono', wt: 'bold', color: V.color, ls: 0.45, lh: 140 });
  t.y = Math.round((h - t.height) / 2);
  f.resize(Math.ceil(t.width) + pad * 2, h);
  return f;
}
function iconPill(parent, x, y, label, iconName, o) {
  o = o || {};
  const v = PILL_VAR[o.variant || 'default'];
  const h = o.h || 28, isz = 13;
  const f = F(parent, 'Pill · ' + label, x, y, 60, h, { fill: v.fill, stroke: v.stroke, r: 999 });
  icon(f, iconName, 11, Math.round((h - isz) / 2), isz, v.color, 2.1);
  const t = T(f, label, { x: 11 + isz + 6, y: 0, size: 10, font: 'mono', wt: 'bold', color: v.color, ls: 0.6, lh: 140 });
  t.y = Math.round((h - t.height) / 2);
  f.resize(11 + isz + 6 + Math.ceil(t.width) + 12, h);
  return f;
}

function matIcon(parent, emoji, x, y, size) {
  const s = size || 36;
  const f = F(parent, 'mat-ico', x, y, s, s, { fill: grad([[0, C.o50], [1, '#DDE7BF']], 'd2'), r: s >= 36 ? 11 : 9 });
  emojiAt(f, emoji, Math.round(s * 0.5), s / 2, s / 2 - 0.5);
  return f;
}
function matCell(parent, x, y, h, m, o) {
  o = o || {};
  const s = o.ico || 36;
  matIcon(parent, m.emoji, x, y + (h - s) / 2, s);
  const tx = x + s + 10, top = y + (h - 30) / 2;
  T(parent, m.name, { x: tx, y: top, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
  T(parent, o.noCat ? m.code : (m.code + ' · ' + m.cat), { x: tx, y: top + 17, size: 8.5, font: 'mono', color: C.ink3, ls: 0.255, lh: 140 });
}
function stepper(parent, x, y, val, o) {
  o = o || {};
  const lg = o.lg !== false;
  const h = lg ? 36 : 28, bw = lg ? 34 : 26, midW = lg ? 38 : 24, w = bw * 2 + midW, isz = lg ? 14 : 13;
  const f = F(parent, 'qty ' + (lg ? 'lg ' : '') + '· ' + val, x, y, w, h, { fill: C.card, stroke: C.line, r: lg ? 11 : 9 });
  icon(f, 'minus', (bw - isz) / 2, (h - isz) / 2, isz, C.o700, 2.4);
  T(f, String(val), { x: bw, y: 0, w: midW, h: h, size: lg ? 15 : 12.5, font: lg ? 'mono' : 'ui', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 120 });
  icon(f, 'plus', bw + midW + (bw - isz) / 2, (h - isz) / 2, isz, C.o700, 2.4);
  return f;
}
function searchBox(parent, x, y, w, placeholder) {
  const f = F(parent, 'search', x, y, w, 40, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  icon(f, 'search', 13, 11.5, 17, C.ink3, 2);
  T(f, placeholder, { x: 38, y: 0, w: w - 50, h: 40, size: 12.5, color: C.ink3, valign: 'CENTER', lh: 140 });
  return f;
}
function chip(parent, x, y, label, on) {
  const h = 32;
  const f = F(parent, 'chip · ' + label, x, y, 60, h, { fill: on ? C.o700 : C.card, stroke: on ? C.o700 : C.line, r: 999 });
  const t = T(f, label, { x: 0, y: 0, size: 12, wt: 'semibold', color: on ? C.cream : C.ink2, lh: 140 });
  f.layoutMode = 'HORIZONTAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'FIXED';
  f.primaryAxisAlignItems = 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  f.paddingLeft = 13; f.paddingRight = 13;
  f.resize(f.width, h);
  f.x = x; f.y = y;
  return f;
}
/* tombol + ikon kanan opsional (ikon kanan absolute agar tidak menggeser teks) */
function btn2(parent, x, y, w, h, label, o) {
  o = o || {};
  const b = btn(parent, x, y, w, h, label, o);
  if (o.iconRight) {
    const v = BTN_VAR[o.variant || 'olive'];
    const sz = o.size || 'lg';
    const isz = o.iconRightSize || (sz === 'xl' ? 18 : 16);
    let bw = w;
    if (w == null) { b.paddingRight = (sz === 'xl' ? 26 : sz === 'lg' ? 20 : 16) + 16; bw = b.width; }
    const ic = icon(b, o.iconRight, 0, 0, isz, v.color, 2.1);
    ic.layoutPositioning = 'ABSOLUTE';
    ic.x = bw - (sz === 'xl' ? 24 : 18) - isz; ic.y = Math.round((h - isz) / 2);
    b.x = x; b.y = y;
  }
  return b;
}
/* angka + satuan sejajar kanan (mono) */
function numUnit(parent, xRight, y, val, unit, o) {
  o = o || {};
  const fs = o.size || 13, us = o.unitSize || 9;
  const un = T(parent, unit, { x: 0, y: 0, size: us, font: 'mono', wt: 'regular', color: o.unitColor || C.ink3, lh: 140 });
  un.x = Math.round(xRight - un.width);
  un.y = Math.round(y + Math.ceil(fs * 1.4) - Math.ceil(us * 1.4) - 1);
  const v = T(parent, val, { x: 0, y: 0, size: fs, font: 'mono', wt: o.wt || 'bold', color: o.color || C.ink, lh: 140 });
  v.x = Math.round(un.x - 4 - v.width); v.y = y;
  return v;
}
function normNum(n) { return String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

/* ============================================================
   SCREEN 09 — STATUS STOK & BAHAN BAKU
   ============================================================ */
function sStockStatus(f, filter) {
  const FILTERS = ['Semua', 'Buah', 'Bubuk & Topping', 'Kemasan (Cup)'];
  const fKey = c => c === 'Semua' ? 'semua' : c === 'Buah' ? 'buah' : c === 'Bubuk & Topping' ? 'bubuk' : 'kemasan';
  const cur = FILTERS.indexOf(filter) >= 0 ? filter : 'Semua';
  const list = MATS.filter(m => cur === 'Semua' || m.cat === cur.toUpperCase());
  headerBar(f);
  stepbar(f, STOCK_STEPS, 2, [{ kind: 'role', active: 'karyawan', act: { toOwner: navTo('stock-owner') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'STATUS STOK & BAHAN BAKU · REAL-TIME · DIPERBARUI BARU SAJA',
    [{ t: 'Status stok & ' }, { t: 'bahan baku', wt: 'italic', color: C.o600 }],
    'Pantau sisa kuota bahan baku buah, bubuk topping, dan kemasan cup di outlet Lowokwaru 02.',
    [{ label: 'LIVE · GUDANG OUTLET', variant: 'olive', dot: true }, { label: 'REG-01 · LOWOKWARU 02', mono: true }]);
  const sy = cy0 + headH + 12, stH = 86, gapS = 12, cwS = (cw - 2 * gapS) / 3;
  statCard(f, cx0, sy, cwS, stH, { icon: 'box', label: 'TOTAL BAHAN BAKU', num: '08', sub: 'Item terdaftar di gudang outlet' });
  // peringatan stok menipis & stok habis dapat diketuk → Cek Batas Minimum (drill-down ala Lo-Fi)
  const cWarn = statCard(f, cx0 + cwS + gapS, sy, cwS, stH, { variant: 'amber', icon: 'alert', label: 'STOK MENIPIS · ≤ MINIMUM', num: '02', sub: 'Alpukat Mentega · Cup Jumbo 22oz' });
  T(cWarn, 'KETUK UNTUK DETAIL →', { x: cwS - 14 - 130, y: 15, w: 130, size: 8.5, font: 'mono', wt: 'bold', color: C.amberInk, ls: 0.51, align: 'RIGHT', lh: 140 });
  act(cWarn, navTo('stock-threshold'));
  const cOut = statCard(f, cx0 + 2 * (cwS + gapS), sy, cwS, stH, { variant: 'terra', icon: 'x', label: 'STOK HABIS', num: '01', sub: 'Durian (Daging)' });
  T(cOut, 'KETUK UNTUK DETAIL →', { x: cwS - 14 - 130, y: 15, w: 130, size: 8.5, font: 'mono', wt: 'bold', color: C.terraInk, ls: 0.51, align: 'RIGHT', lh: 140 });
  act(cOut, navTo('stock-threshold'));

  const cardY = sy + stH + 14, cardH = 1006 - cardY;
  const card = panel(f, 'stock-card', cx0, cardY, cw, cardH, 22);
  const px = 16, iw = cw - 32;
  searchBox(card, px, 14, 320, 'Cari bahan baku, kode, atau kategori…');
  let chx = px + 320 + 10;
  FILTERS.forEach(c => {
    const on = c === cur;
    const cf = chip(card, chx, 18, c, on);
    if (!on) act(cf, chg('stock-status', fKey(c)));
    chx += cf.width + 6;
  });
  const cnt = T(card, list.length + ' / ' + MATS.length + ' BAHAN', { x: 0, y: 0, size: 9.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.665, lh: 140 });
  cnt.x = px + iw - cnt.width; cnt.y = 34 - cnt.height / 2;

  const thY = 14 + 40 + 9, thH = 28;
  const cols = gridCols(px + 12, iw - 24, ['1.5', 86, 108, '1', 118, 122], 10);
  const head = F(card, 'st-thead', 0, thY, cw, thH, {});
  ['BAHAN BAKU', 'SATUAN', 'SISA STOK', 'LEVEL STOK', 'BATAS MINIMUM', 'STATUS'].forEach((l, i) => {
    const c = cols[i];
    T(head, l, { x: c.x, y: 0, w: c.w, h: thH, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, align: i === 4 ? 'RIGHT' : 'LEFT', valign: 'CENTER', lh: 140 });
  });
  R(head, 'thead-line', px, thH - 1, iw, 1, { fill: C.line });

  const rowsY = thY + thH, rowH = 46;
  list.forEach((m, i) => {
    const ry = rowsY + i * rowH, st = matStatus(m), pct = matPct(m);
    matCell(card, cols[0].x, ry, rowH, m, { ico: 34 });
    T(card, m.unit, { x: cols[1].x, y: ry + 15, size: 11, font: 'mono', color: C.ink3, lh: 140 });
    numUnit(card, cols[2].x + 70, ry + 10, String(m.stock), m.unit, { size: 18, wt: 'bold', color: C.ink });
    const barW = cols[3].w - 30 - 8, barY = ry + (rowH - 8) / 2;
    R(card, 'lvl-bar', cols[3].x, barY, barW, 8, { fill: C.o100, r: 99 });
    if (pct > 0) R(card, 'lvl-fill', cols[3].x, barY, Math.max(8, Math.round(barW * pct / 100)), 8, { fill: st === 'AMAN' ? grad([[0, C.o500], [1, C.o400]], 'h') : st === 'MENIPIS' ? grad([[0, C.amber], [1, '#E8B04A']], 'h') : C.terra, r: 99 });
    T(card, pct + '%', { x: cols[3].x + cols[3].w - 30, y: ry, w: 30, h: rowH, size: 9.5, font: 'mono', color: C.ink3, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    T(card, m.min + ' ' + m.unit, { x: cols[4].x, y: ry, w: cols[4].w, h: rowH, size: 11, font: 'mono', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    const sp = statusPill(card, cols[5].x + 4, ry + (rowH - 26) / 2, st === 'AMAN' ? '✓ AMAN' : st === 'MENIPIS' ? '! MENIPIS' : '✕ HABIS', st === 'AMAN' ? 'ok' : st === 'MENIPIS' ? 'warn' : 'bad');
    if (st !== 'AMAN') act(sp, navTo('stock-threshold'));
    rule(card, px + 12, ry + rowH - 1, iw - 24, C.lineSoft, 1);
  });

  const btnY = cardH - 12 - 40;
  rule(card, px, btnY - 9, iw, C.lineSoft, 1);
  // (tombol "Sumber Perubahan Stok" dihapus — layar tersebut tidak dipakai)
  const b = btn2(card, 0, btnY, null, 40, 'Cek Batas Minimum', { variant: 'olive', size: 'md', iconRight: 'arrow-right' });
  b.x = px + iw - b.width;
  act(b, navTo('stock-threshold'));
  const ftT = T(card, 'SINKRONISASI RESEP ENGINE AKTIF · PERUBAHAN STOK TERCATAT OTOMATIS PADA SETIAP TRANSAKSI', { x: px + 22, y: 0, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.51, lh: 140 });
  ftT.y = btnY + 20 - ftT.height / 2;
  icon(card, 'sync', px + 2, btnY + 20 - 7, 14, C.ink3, 2.1);
}

/* ============================================================
   SCREEN 11 — CEK BATAS MINIMUM
   ============================================================ */
function sStockThreshold(f) {
  headerBar(f);
  stepbar(f, STOCK_STEPS, 3, [{ kind: 'role', active: 'karyawan', act: { toOwner: navTo('stock-owner') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'CEK BATAS MINIMUM · AMBANG BATAS KEAMANAN STOK',
    [{ t: 'Sisa stok ≤ ' }, { t: 'batas minimum?', wt: 'italic', color: C.o600 }],
    'Sistem mengevaluasi seluruh bahan baku terhadap ambang batas minimum. Bahan yang menyentuh batas otomatis memicu notifikasi ke Owner.',
    [{ label: '3 BAHAN MENIPIS', variant: 'amber', dot: true }, { label: '1 BAHAN KOSONG', variant: 'terra', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 412, rx0 = cx0 + lw + 14, rw = cw - lw - 14;

  /* kiri: logika keputusan */
  const lc = panel(f, 'th-decision', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'LOGIKA KEPUTUSAN OTOMATIS', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  richT(lc, {
    x: ix, y: 41, size: 27, lh: 115, ls: -0.27, font: 'serif', wt: 'semibold', color: C.ink, name: 'th-root',
    segs: [{ t: 'Sisa stok ', font: 'serif', wt: 'semibold', color: C.ink }, { t: '≤', font: 'serif', wt: 'bold', color: C.o600 }, { t: ' batas minimum?', font: 'serif', wt: 'semibold', color: C.ink }],
  });
  const br1 = F(lc, 'branch · YA (hit)', ix, 81, iw, 58, { fill: grad([[0, '#FEF6E4'], [1, '#FBEAC8']], 'd2'), stroke: C.amber, sw: 1.5, r: 14, shadow: [sh(0, 8, 20, C.amber, 0.16)] });
  tag(br1, 11, 12, 'YA', { fs: 8.5, padX: 6, padY: 4, fill: C.amberSoft, color: C.amberInk, ls: 0.51, r: 7, stroke: C.amberLine });
  T(br1, 'Kirim notifikasi ke Owner', { x: 52, y: 11, size: 12.5, wt: 'extrabold', color: C.ink, lh: 140 });
  T(br1, '2 bahan menipis · 1 bahan kosong terdeteksi.', { x: 52, y: 29, size: 10.5, color: C.ink3, lh: 140 });
  const br2 = F(lc, 'branch · TIDAK', ix, 81 + 58 + 7, iw, 58, { fill: C.o50, stroke: C.line, sw: 1.5, r: 14 });
  tag(br2, 11, 12, 'TIDAK', { fs: 8.5, padX: 6, padY: 4, fill: C.o100, color: C.o800, ls: 0.51, r: 7, stroke: C.o200 });
  T(br2, 'Stok normal & aman', { x: 52, y: 11, size: 12.5, wt: 'extrabold', color: C.ink, lh: 140 });
  T(br2, 'Seluruh bahan berada di atas batas minimum.', { x: 52, y: 29, size: 10.5, color: C.ink3, lh: 140 });

  // CTA bawah
  const gb = btn2(lc, 0, 0, iw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });
  gb.x = ix; gb.y = gh - 16 - 40;
  const ab = btn2(lc, 0, 0, iw, 46, 'Kirim Notifikasi Stok Menipis ke Owner', { variant: 'amber', size: 'lg', icon: 'bell', iconSide: 'left', iconRight: 'arrow-right' });
  ab.x = ix; ab.y = gb.y - 8 - 46;
  act(gb, navTo('stock-sync'));
  act(ab, navTo('stock-notify'));
  const pr = T(lc, '3 bahan berada pada atau di bawah batas minimum. Notifikasi akan dikirim ke Owner agar segera dilakukan pembelian bahan.', { x: ix, y: 0, w: iw, size: 12, color: C.ink2, lh: 150 });
  pr.y = ab.y - 8 - pr.height;

  /* kanan: tabel evaluasi */
  const rc = panel(f, 'th-table', rx0, gy, rw, gh, 22);
  const tx = 18, tw = rw - 36;
  T(rc, 'HASIL EVALUASI · 8 BAHAN BAKU', { x: tx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'Perbandingan sisa stok vs batas minimum', { x: tx, y: 37, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  const pp = pill(rc, 0, 35, 'AMBANG BATAS PER BAHAN', { mono: true });
  pp.x = tx + tw - pp.width;
  const tcols = gridCols(tx + 12, tw - 24, ['1.5', 116, 124, 208], 10);
  const thY = 66, thH = 26;
  const th = F(rc, 'th-thead', 0, thY, rw, thH, {});
  ['BAHAN BAKU', 'SISA STOK', 'BATAS MINIMUM', 'HASIL EVALUASI'].forEach((l, i) => {
    T(th, l, { x: tcols[i].x, y: 0, w: tcols[i].w, h: thH, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, valign: 'CENTER', lh: 140 });
  });
  R(th, 'line', tx + 12, thH - 1, tw - 24, 1, { fill: C.line });
  MATS.forEach((m, i) => {
    const ry = thY + thH + i * 52, st = matStatus(m);
    matCell(rc, tcols[0].x, ry, 52, m, { ico: 36, noCat: true });
    numUnit(rc, tcols[1].x + 80, ry + 17, String(m.stock), m.unit, { size: 13 });
    numUnit(rc, tcols[2].x + 84, ry + 17, String(m.min), m.unit, { size: 13, wt: 'regular', color: C.ink2, unitColor: C.ink2 });
    statusPill(rc, tcols[3].x, ry + 13, st === 'AMAN' ? 'STOK CUKUP ✓' : st === 'MENIPIS' ? '≤ MINIMUM · MENIPIS' : 'KOSONG · DARURAT', st === 'AMAN' ? 'ok' : st === 'MENIPIS' ? 'warn' : 'bad');
  });
}

/* ============================================================
   SCREEN 12 — NOTIFIKASI STOK MENIPIS KE OWNER
   ============================================================ */
function sStockNotify(f) {
  headerBar(f);
  stepbar(f, STOCK_STEPS, 3, [{ kind: 'role', active: 'karyawan', act: { toOwner: navTo('stock-owner') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'NOTIFIKASI STOK MENIPIS KE OWNER · AUTO-TRIGGER',
    [{ t: 'Peringatan terkirim ke ' }, { t: 'Owner.', wt: 'italic', color: C.o600 }],
    'Sistem telah mengirim peringatan stok menipis ke perangkat Owner sesaat setelah kasir menyelesaikan transaksi.',
    [{ label: 'TERKIRIM · 10:46 WIB', variant: 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const rw = 470, lw = cw - rw - 16, rx0 = cx0 + lw + 16;

  /* kiri: status pengiriman */
  const lc = panel(f, 'nf-status', cx0, gy, lw, gh, 22);
  const ix = 22, iw = lw - 44;
  const ci = F(lc, 'nf-ic', ix, 20, 60, 60, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 10, 24, C.o700, 0.3)] });
  icon(ci, 'bell', 15, 15, 30, C.white, 2.2);
  const kx = ix + 60 + 14;
  pill(lc, kx, 20, '✓ NOTIFIKASI TERKIRIM KE OWNER', { variant: 'olive-solid', mono: true });
  T(lc, 'Peringatan diterima Owner.', { x: kx, y: 54, size: 27, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.27, lh: 115 });
  T(lc, 'Owner menerima ringkasan stok menipis melalui dua kanal sekaligus.', { x: kx, y: 90, size: 12, color: C.ink2, lh: 140 });
  let y = 20 + 84 + 11;
  [['chat', 'WhatsApp Gateway', 'Pesan terkirim ke 0812-XXXX-8920', '✓ TERKIRIM'], ['bell', 'Push Notification', 'Terminal App Owner · Online', '✓ DITERIMA']].forEach(ch => {
    const row = F(lc, 'nf-ch · ' + ch[1], ix, y, iw, 54, { fill: C.o50, stroke: C.lineSoft, r: 13 });
    const ib = F(row, 'nf-ch-ic', 11, 10, 34, 34, { fill: C.o100, r: 10 });
    icon(ib, ch[0], 8, 8, 18, C.o700, 2);
    T(row, ch[1], { x: 55, y: 9, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(row, ch[2], { x: 55, y: 27, size: 10, color: C.ink3, lh: 140 });
    const sp = statusPill(row, 0, 14, ch[3], 'ok');
    sp.x = iw - 11 - sp.width;
    y += 54 + 7;
  });
  y += 4;
  T(lc, '100%', { x: ix, y: y, size: 30, font: 'serif', wt: 'semibold', color: C.o700, ls: -0.3, lh: 110 });
  T(lc, 'TINGKAT KEBERHASILAN PENGIRIMAN', { x: ix + 88, y: y + 20, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  y += 33 + 11;
  const tg = F(lc, 'nf-target', ix, y, iw, 76, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 16 });
  T(tg, 'PENERIMA SASARAN', { x: 15, y: 12, size: 8.5, font: 'mono', wt: 'bold', color: C.o300, ls: 0.765, lh: 140 });
  T(tg, 'HENDRA (OWNER TOKO) · ID: OWN-001', { x: 15, y: 27, size: 13.5, wt: 'extrabold', color: C.cream, ls: 0.27, lh: 140 });
  T(tg, 'Dikirim 10:46 WIB · dari Terminal 01 · Shift Pagi', { x: 15, y: 49, size: 9.5, font: 'mono', color: C.o300, lh: 140 });
  icon(lc, 'lock', ix, gh - 16 - 12.5, 13, C.ink3, 2.1);
  T(lc, 'LOG KEAMANAN: TRANSAKSI ID #TRX-9941 · KASIR SHIFT PAGI · NODE: TERMINAL-01', { x: ix + 19, y: gh - 16 - 12, size: 8.5, font: 'mono', color: C.ink3, ls: 0.425, lh: 140 });

  /* kanan: preview push notification + aksi */
  const ob1 = btn2(f, rx0, gy + gh - 52 - 7 - 40, rw, 52, 'Buka Tampilan Owner — Pembelian Bahan', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  act(ob1, navTo('stock-owner'));
  const ob2 = btn2(f, rx0, gy + gh - 40, rw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });
  act(ob2, navTo('stock-sync'));
  const ph = gh - 52 - 7 - 40 - 10;
  const phone = F(f, 'nf-phone', rx0, gy, rw, ph, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd2'), r: 24, clip: true, shadow: [sh(0, 18, 40, C.o950, 0.28)] });
  T(phone, 'PUSH NOTIFICATION · OWNER APP', { x: 14, y: 12, size: 8.5, font: 'mono', wt: 'bold', color: C.o300, ls: 0.85, lh: 140 });
  const pt = T(phone, '10:46 WIB', { x: 0, y: 12, size: 8.5, font: 'mono', wt: 'bold', color: C.o300, ls: 0.85, lh: 140 });
  pt.x = rw - 14 - pt.width;
  const cw2 = rw - 28, ch2 = ph - 12 - 12 - 9 - 8;
  const pc = F(phone, 'nfp-card', 14, 12 + 12 + 9, cw2, ch2, { fill: C.cream, r: 18, clip: true });
  const app = F(pc, 'nfp-app', 14, 12, 32, 32, { fill: C.o800, r: 10 });
  T(app, 'TP', { x: 0, y: 0, w: 32, h: 32, size: 11, wt: 'extrabold', color: C.cream, align: 'CENTER', valign: 'CENTER', lh: 120 });
  T(pc, 'TUAN PUCOK OWNER', { x: 55, y: 13, size: 10.5, wt: 'extrabold', color: C.ink, ls: 0.63, lh: 140 });
  T(pc, 'PRIORITAS: TINGGI', { x: 55, y: 28, size: 8, font: 'mono', wt: 'bold', color: C.terraInk, ls: 0.64, lh: 140 });
  E(pc, 'nfp-dot ring', cw2 - 14 - 16, 20, 16, 16, { fill: solid(C.terra, 0.18) });
  E(pc, 'nfp-dot', cw2 - 14 - 12, 24, 8, 8, { fill: C.terra });
  T(pc, 'STOK MENIPIS — PERHATIAN', { x: 14, y: 52, size: 23, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.23, lh: 115 });
  let py = 52 + 27 + 8;
  [['🥑', 'Alpukat Mentega', 'Sisa: 3 kg / Batas Min: 4 kg', '! MENIPIS', 'warn'], ['🍈', 'Durian (Daging)', 'Sisa: 0 kg / Batas Min: 3 kg', '✕ HABIS', 'bad'], ['🥤', 'Cup Jumbo 22oz', 'Sisa: 40 pcs / Batas Min: 50 pcs', '! MENIPIS', 'warn']].forEach(it => {
    const row = F(pc, 'nfp-row · ' + it[1], 14, py, cw2 - 28, 42, { fill: C.o50, stroke: C.lineSoft, r: 11 });
    emojiAt(row, it[0], 17, 19, 21);
    T(row, it[1], { x: 36, y: 4, size: 11.5, wt: 'bold', color: C.ink, lh: 140 });
    T(row, it[2], { x: 36, y: 21, size: 8.5, font: 'mono', color: C.ink3, lh: 140 });
    const sp = statusPill(row, 0, 8, it[3], it[4]);
    sp.x = cw2 - 28 - 9 - sp.width;
    py += 42 + 5;
  });
  const instr = F(pc, 'nfp-instr', 14, ch2 - 12 - 60, cw2 - 28, 60, { fill: C.amberSoft, stroke: C.amberLine, r: 12 });
  T(instr, 'INSTRUKSI SISTEM', { x: 10, y: 8, size: 8, font: 'mono', wt: 'bold', color: '#A06A12', ls: 0.72, lh: 140 });
  T(instr, 'SEGERA LAKUKAN PEMBELIAN / PEMESANAN KE SUPPLIER AGAR OPERASIONAL KASIR TIDAK TERGANGGU.', { x: 10, y: 22, w: cw2 - 48, size: 9.5, wt: 'bold', color: C.amberInk, ls: 0.19, lh: 145 });
}

/* ============================================================
   SCREEN 13 — TINDAKAN OWNER: PEMBELIAN BAHAN
   ============================================================ */
function sStockOwner(f, st) {
  const selected = !!(st && st.selected);
  headerBar(f);
  stepbar(f, STOCK_STEPS, 3, [{ kind: 'role', active: 'owner', act: { toKaryawan: navTo('stock-status') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'TINDAKAN OWNER · PEMBELIAN BAHAN',
    [{ t: 'Formulir pembelian / ' }, { t: 'restock bahan', wt: 'italic', color: C.o600 }],
    'Lengkapi jumlah pembelian dan pemasok. Setelah dikonfirmasi, stok bahan dipulihkan dan tercatat sebagai mutasi penambahan.',
    [{ label: 'REF · PO-FORM-V1', variant: 'dark', mono: true }, { label: 'OWNER AKTIF', variant: 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 396, rx0 = cx0 + lw + 16, rw = cw - lw - 16;

  /* kiri: kotak notifikasi menipis */
  const lc = panel(f, 'ow-inbox', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'KOTAK NOTIFIKASI MENIPIS', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  T(lc, '3 bahan perlu segera dibeli', { x: ix, y: 37, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  T(lc, 'Diterima 10:46 WIB · dari Terminal 01 · Shift Pagi', { x: ix, y: 64, size: 12, color: C.ink2, lh: 140 });
  let y = 64 + 17 + 7;
  [['🥑', 'Alpukat Mentega', 'Sisa 3 kg · Min 4 kg', '! MENIPIS', 'warn'], ['🍈', 'Durian (Daging)', 'Sisa 0 kg · Min 3 kg', '✕ HABIS', 'bad'], ['🥤', 'Cup Jumbo 22oz', 'Sisa 40 pcs · Min 50 pcs', '! MENIPIS', 'warn']].forEach(it => {
    const row = F(lc, 'ow-item · ' + it[1], ix, y, iw, 48, { fill: C.o50, stroke: C.lineSoft, r: 12 });
    matIcon(row, it[0], 9, 7, 34);
    T(row, it[1], { x: 52, y: 6, size: 12, wt: 'bold', color: C.ink, lh: 140 });
    T(row, it[2], { x: 52, y: 23, size: 9, color: C.ink3, lh: 140 });
    const sp = statusPill(row, 0, 11, it[3], it[4]);
    sp.x = iw - 9 - sp.width;
    y += 48 + 6;
  });
  const prices = [['Alpukat Mentega', 'Rp 30.000 / kg'], ['Durian (Daging)', 'Rp 65.000 / kg'], ['Cup Jumbo 22oz', 'Rp 1.200 / pcs']];
  const pyy = gh - 16 - (9 + 12 + 5 + prices.length * 16 + (prices.length - 1) * 5);
  rule(lc, ix, pyy, iw, C.line, 1, 4, 3);
  T(lc, 'HARGA BELI ACUAN', { x: ix, y: pyy + 9, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  prices.forEach((p, i) => {
    const ry = pyy + 9 + 12 + 5 + i * 21;
    T(lc, p[0], { x: ix, y: ry, size: 11.5, color: C.ink2, lh: 140 });
    const pv = T(lc, p[1], { x: 0, y: ry, size: 11, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    pv.x = ix + iw - pv.width;
  });

  /* kanan: formulir pembelian */
  const rc = panel(f, 'ow-form', rx0, gy, rw, gh, 22);
  const fx = 20, fw = rw - 40;
  T(rc, 'FORMULIR PEMBELIAN BAHAN', { x: fx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'Jumlah pembelian per bahan', { x: fx, y: 35, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  const cp = pill(rc, 0, 34, '3 BAHAN', { mono: true });
  cp.x = fx + fw - cp.width;
  let ry = 35 + 24 + 9;
  [['🥑', 'Alpukat Mentega', 'Rp 30.000 / kg · stok kini 3 kg', 6, 'Rp 180.000', '6 kg × Rp 30.000'],
   ['🍈', 'Durian (Daging)', 'Rp 65.000 / kg · stok kini 0 kg', 5, 'Rp 325.000', '5 kg × Rp 65.000'],
   ['🥤', 'Cup Jumbo 22oz', 'Rp 1.200 / pcs · stok kini 40 pcs', 50, 'Rp 60.000', '50 pcs × Rp 1.200']].forEach(it => {
    const row = F(rc, 'ow-row · ' + it[1], fx, ry, fw, 60, { fill: C.o50, stroke: C.lineSoft, r: 14 });
    matIcon(row, it[0], 11, 12, 36);
    T(row, it[1], { x: 57, y: 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(row, it[2], { x: 57, y: 29, size: 9, color: C.ink3, lh: 140 });
    stepper(row, fw - 11 - 128 - 12 - 106, 12, it[3]);
    T(row, it[4], { x: fw - 11 - 128, y: 11, w: 128, size: 13, font: 'mono', wt: 'bold', color: C.o800, align: 'RIGHT', lh: 140 });
    T(row, it[5], { x: fw - 11 - 128, y: 29, w: 128, size: 8.5, font: 'mono', color: C.ink3, align: 'RIGHT', lh: 140 });
    ry += 60 + 6;
  });
  ry += 3;
  const colW = (fw - 10) / 2;
  T(rc, 'SUPPLIER / PEMASOK', { x: fx, y: ry, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const sb = F(rc, 'select · supplier', fx, ry + 17, colW, 42, { fill: selected ? C.o100 : C.o50, stroke: selected ? C.o600 : C.line, sw: 1.5, r: 12 });
  T(sb, selected ? 'Pasar Induk Buah - Mas Budi' : 'Pilih supplier…', { x: 12, y: 0, w: colW - 44, h: 42, size: 12.5, wt: selected ? 'bold' : 'regular', color: selected ? C.ink : C.ink2, valign: 'CENTER', lh: 140 });
  icon(sb, 'chevron', colW - 32, 12, 17, selected ? C.o700 : C.ink2, 2.1);
  if (!selected) act(sb, chg('stock-owner', 'selected'));
  T(rc, 'NOMOR PURCHASE ORDER (PO)', { x: fx + colW + 10, y: ry, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const po = F(rc, 'input · po', fx + colW + 10, ry + 17, colW, 42, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(po, 'PO-2026-1024', { x: 12, y: 0, w: colW - 24, h: 42, size: 12.5, color: C.ink, valign: 'CENTER', lh: 140 });
  ry += 17 + 42 + 9;
  const tot = F(rc, 'ow-total', fx, ry, fw, 64, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 16 });
  T(tot, 'ESTIMASI HARGA TOTAL', { x: 15, y: 11, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.99, lh: 140 });
  T(tot, '3 bahan · 61 unit', { x: 15, y: 28, size: 10, color: C.cream, opacity: 0.6, lh: 140 });
  T(tot, 'Rp 565.000', { x: 15, y: 0, w: fw - 30, h: 64, size: 31, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.31, align: 'RIGHT', valign: 'CENTER', lh: 112 });
  ry += 64 + 12;
  const cb = btn2(rc, fx, ry, fw, 52, 'Konfirmasi Pembelian', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  if (selected) act(cb, navTo('stock-sync'));
  else cb.opacity = 0.42;
  T(rc, selected ? 'Setelah dikonfirmasi, jumlah pembelian masuk ke database inventaris dan memulihkan stok di atas batas minimum.' : 'Pilih supplier terlebih dahulu untuk mengaktifkan tombol konfirmasi.', { x: fx, y: ry + 52 + 9, w: fw, size: 11, color: selected ? C.o700 : C.ink3, align: 'CENTER', lh: 150 });
}

/* ============================================================
   SCREEN 14 — UPDATE DATABASE (SINKRONISASI MUTASI STOK)
   ============================================================ */
function sStockSync(f, st) {
  const syncing = !!(st && st.syncing);
  headerBar(f);
  stepbar(f, STOCK_STEPS, 4, [{ kind: 'role', active: 'karyawan', act: { toOwner: navTo('stock-owner') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'TAHAP 4/4 · UPDATE DATABASE',
    [{ t: 'Stok diperbarui di ' }, { t: 'database', wt: 'italic', color: C.o600 }],
    syncing ? 'Mengirim seluruh mutasi persediaan ke server pusat cloud POS Tuan Pucok…' : 'Seluruh mutasi persediaan siap disinkronkan ke server pusat cloud POS Tuan Pucok.',
    [syncing ? { label: 'SEDANG SINKRONISASI…', variant: 'amber', dot: true } : { label: '8 MUTASI SIAP SYNC', variant: 'olive', dot: true }]);
  const by = cy0 + headH + 12, bh = 58;
  const rb = F(f, 'restock-bar', cx0, by, cw, bh, { fill: grad([[0, '#EEF3D5'], [1, '#E2EBC4']], 'h'), stroke: C.o400, sw: 1.5, r: 16 });
  const rbI = F(rb, 'rb-ic', 15, 11, 36, 36, { fill: C.o700, r: 10 });
  icon(rbI, 'check', 8, 8, 20, C.white, 2.6);
  T(rb, 'Pembelian terkonfirmasi · PO-2026-1024', { x: 63, y: 11, size: 13, wt: 'extrabold', color: C.ink, lh: 140 });
  T(rb, 'Pasar Induk Buah - Mas Budi · 3 bahan · Total Rp 565.000 · 10:52 WIB', { x: 63, y: 30, size: 9.5, font: 'mono', color: C.ink2, ls: 0.19, lh: 140 });
  const wp = pill(rb, 0, 15, syncing ? 'MENYINKRONKAN…' : 'MENUNGGU SINKRONISASI', { variant: syncing ? 'amber' : 'cream', mono: true });
  wp.x = cw - 15 - wp.width;

  const gy = by + bh + 14, gh = 1006 - gy;
  const rc = panel(f, 'sync-card', cx0, gy, cw, gh, 22);
  const tx = 18, tw = cw - 36;
  T(rc, 'FEED MUTASI PERSEDIAAN · AUDIT TRAIL', { x: tx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'Riwayat perubahan stok', { x: tx, y: 37, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  const bp = pill(rc, 0, 35, 'BATCH #SYNC-2024-0814', { mono: true });
  bp.x = tx + tw - bp.width;
  const cols = gridCols(tx + 12, tw - 24, ['1.3', 100, 150, 104, 60, '1.2'], 10);
  const thY = 66, thH = 26, rowH = 52;
  const th = F(rc, 'sy-thead', 0, thY, cw, thH, {});
  ['BAHAN BAKU', 'STOK LAMA', 'PERUBAHAN (MUTASI)', 'STOK BARU', 'WAKTU', 'KETERANGAN'].forEach((l, i) => {
    T(th, l, { x: cols[i].x, y: 0, w: cols[i].w, h: thH, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, valign: 'CENTER', lh: 140 });
  });
  R(th, 'line', tx + 12, thH - 1, tw - 24, 1, { fill: C.line });
  const mut = [
    ['Mangga Harum Manis', 'BAP-001', '🥭', '13', 'kg', -1, 'KELUAR', 12, '10:45', 'Penjualan TRX-014', false],
    ['Alpukat Mentega', 'BAP-003', '🥑', '4', 'kg', -1, 'KELUAR', 3, '10:45', 'Penjualan TRX-014', false],
    ['Susu Dancow', 'BAP-005', '🥛', '16', 'bungkus', -1, 'KELUAR', 15, '10:45', 'Penjualan TRX-014', false],
    ['Oreo Crumb', 'BAP-006', '🍪', '15', 'bungkus', -1, 'KELUAR', 14, '10:45', 'Penjualan TRX-014', false],
    ['Cup Jumbo 22oz', 'BAP-008', '🥤', '41', 'pcs', -1, 'KELUAR', 40, '10:45', 'Penjualan TRX-014', false],
    ['Alpukat Mentega', 'BAP-003', '🥑', '3', 'kg', 6, 'MASUK', 9, '10:52', 'Pembelian PO-2026-1024', true],
    ['Durian (Daging)', 'BAP-004', '🍈', '0', 'kg', 5, 'MASUK', 5, '10:52', 'Pembelian PO-2026-1024', true],
    ['Cup Jumbo 22oz', 'BAP-008', '🥤', '40', 'pcs', 50, 'MASUK', 90, '10:52', 'Pembelian PO-2026-1024', true],
  ];
  mut.forEach((u, i) => {
    const ry = thY + thH + i * rowH;
    if (u[11]) R(rc, 'row-inc', tx + 12, ry, tw - 24, rowH, { fill: grad([[0, C.o100, 0.75], [1, C.o100, 0]], 'h') });
    matCell(rc, cols[0].x, ry, rowH, { name: u[0], code: u[1], emoji: u[2] }, { ico: 36, noCat: true });
    numUnit(rc, cols[1].x + cols[1].w - 6, ry + 16, u[3], u[4], { size: 13 });
    const neg = u[5] < 0;
    numUnit(rc, cols[2].x + cols[2].w - 6, ry + 15, (neg ? '−' : '+') + Math.abs(u[5]), u[6], { size: 15, color: neg ? C.amberInk : '#3A611C' });
    numUnit(rc, cols[3].x + cols[3].w - 6, ry + 15, String(u[7]), u[4], { size: 15 });
    T(rc, u[8], { x: cols[4].x, y: ry + 18, size: 13, font: 'mono', color: C.ink2, lh: 140 });
    T(rc, u[9], { x: cols[5].x, y: ry + 19, size: 9.5, color: C.ink2, lh: 140 });
    if (i < mut.length - 1) rule(rc, tx + 12, ry + rowH - 1, tw - 24, C.lineSoft, 1);
  });
  const footY = gh - 14 - 52;
  const nY = footY - 9 - 28;
  const nb = F(rc, 'sy-note', tx, nY, tw, 28, { fill: C.o50, stroke: C.o300, r: 11, dash: [4, 3] });
  icon(nb, 'alert', 11, 7.5, 13, C.ink3, 2);
  T(nb, 'CATATAN SISTEM: PEMBARUAN MENCAKUP AKUMULASI MUTASI OTOMATIS (PENJUALAN KASIR) MAUPUN MUTASI PENAMBAHAN MANUAL (PEMBELIAN BAHAN).', { x: 31, y: 0, w: tw - 44, h: 28, size: 8.5, font: 'mono', color: C.ink3, ls: 0.34, valign: 'CENTER', lh: 150 });
  richT(rc, {
    x: tx, y: footY + 8, size: 9, lh: 140, font: 'mono', wt: 'regular', color: C.ink3, ls: 0.45,
    segs: [{ t: 'SERVER TUJUAN: ', font: 'mono', wt: 'regular', color: C.ink3 }, { t: 'CLOUD POS TUAN PUCOK · REG-01', font: 'mono', wt: 'bold', color: C.o800 }],
  });
  T(rc, 'TERAKHIR SINKRON: 10:45 WIB', { x: tx, y: footY + 26, size: 9, font: 'mono', color: C.ink3, ls: 0.45, lh: 140 });
  if (syncing) {
    const sbS = btn2(rc, 0, footY, null, 52, 'Menyinkronkan ke cloud…', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });
    sbS.opacity = 0.78;
    sbS.x = tx + tw - sbS.width;
    act(sbS, { delay: 0.95, nav: 'stock-done' });
  } else {
    const sb2 = btn2(rc, 0, footY, null, 52, 'Simpan Perubahan ke Database', { variant: 'olive', size: 'xl', icon: 'sync', iconSide: 'left' });
    sb2.x = tx + tw - sb2.width;
    act(sb2, chg('stock-sync', 'syncing'));
  }
}

/* ============================================================
   SCREEN 15 — MANAJEMEN STOK SELESAI
   ============================================================ */
function sStockDone(f) {
  headerBar(f);
  stepbar(f, STOCK_STEPS, 5, [{ kind: 'role', active: 'karyawan' }]);
  const regionY = 138, regionH = 868;
  glow(f, 683, regionY + regionH / 2, 600, 380, C.o400, 0.24);
  const cw = 860, mid = cw / 2;
  const card = F(f, 'Done card', Math.round((W - cw) / 2), regionY, cw, 100, { fill: grad([[0, C.card], [1, '#F7F8EC']], 'v'), stroke: C.line, r: 30, clip: true, shadow: [sh(0, 26, 60, '#2B3321', 0.16)] });
  let y = 32;
  E(card, 'done-ic ring', mid - 50, y - 10, 100, 100, { fill: C.o400, opacity: 0.16 });
  const ok = F(card, 'done-ic', mid - 40, y, 80, 80, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 16, 34, C.o700, 0.35)] });
  icon(ok, 'check', 21, 21, 38, C.white, 2.6);
  y += 80 + 5 + 2;
  T(card, 'STATUS ALUR: SELESAI · SINKRONISASI SUKSES', { x: 50, y: y, w: 760, size: 10, font: 'mono', wt: 'bold', color: C.o600, ls: 1.3, align: 'CENTER', lh: 140 });
  y += 14 + 8;
  const disp = richT(card, {
    x: 50, y: y, w: 760, size: 48, lh: 103, ls: -1.05, align: 'CENTER', color: C.ink, font: 'serif', wt: 'semibold',
    segs: [{ t: 'Proses manajemen ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'stok selesai.', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  y += disp.height + 8;
  const lead = T(card, 'Seluruh data persediaan bahan baku telah berhasil diproses dan disinkronkan secara aman ke basis data sentral.', { x: mid - 320, y: y, w: 640, size: 15, color: C.ink2, lh: 155, align: 'CENTER' });
  y += lead.height + 12;
  const bl = F(card, 'done-bullets', 50, y, 760, 60, { fill: C.o50, stroke: C.o200, r: 14 });
  icon(bl, 'check', 16, 13.5, 14, C.o600, 2.4);
  richT(bl, {
    x: 38, y: 10, size: 12, lh: 150, font: 'ui', wt: 'regular', color: C.ink2, w: 760 - 54,
    segs: [{ t: 'Status persediaan terbaru kini aktif dan dapat dipantau di halaman ', font: 'ui', wt: 'regular', color: C.ink2 }, { t: 'Status Stok', font: 'ui', wt: 'bold', color: C.ink }, { t: '.', font: 'ui', wt: 'regular', color: C.ink2 }],
  });
  icon(bl, 'check', 16, 34.5, 14, C.o600, 2.4);
  richT(bl, {
    x: 38, y: 31, size: 12, lh: 150, font: 'ui', wt: 'regular', color: C.ink2, w: 760 - 54,
    segs: [{ t: 'Log mutasi tercatat pada audit trail terminal kasir ', font: 'ui', wt: 'regular', color: C.ink2 }, { t: '(Ref: TXN-STK-202410-0982)', font: 'mono', wt: 'bold', color: C.ink }, { t: '.', font: 'ui', wt: 'regular', color: C.ink2 }],
  });
  y += 60 + 10;
  const strip = F(card, 'done-strip', 50, y, 760, 55, { fill: C.card, stroke: C.line, r: 16 });
  [['DB_REV', '0x892A', true], ['TERMINAL ID', 'TP-POS-01', true], ['STATUS KASIR', 'ACTIVE', false], ['BAHAN DI BAWAH MINIMUM', '0 BAHAN', true]].forEach((c, i) => {
    const x0 = i * 190;
    if (i) R(strip, 'divider', x0, 11, 1, 33, { fill: C.lineSoft });
    T(strip, c[0], { x: x0 + 15, y: 11, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
    T(strip, c[1], { x: x0 + 15, y: c[2] ? 25.6 : 24.2, size: 12, font: c[2] ? 'mono' : 'ui', wt: 'bold', color: C.ink, lh: 140 });
  });
  y += 55 + 10;
  const b1 = btn(card, 0, 0, null, 48, 'Refresh Status Stok', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });
  const b2 = btn(card, 0, 0, null, 44, 'Kembali ke Beranda', { variant: 'ghost', size: 'lg', icon: 'home', iconSide: 'left' });
  act(b1, navTo('stock-status'));
  act(b2, navTo('home'));
  const totW = b1.width + b2.width + 10;
  let ax = Math.round(mid - totW / 2);
  b1.x = ax; b1.y = y; ax += b1.width + 10;
  b2.x = ax; b2.y = y + 2;
  y += 48 + 10;
  const sgT = T(card, 'TXN-STK-202410-0982 · AUDIT TRAIL TERSIMPAN · LOWOKWARU 02', { x: 0, y: y + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const sgW = 18 + sgT.width, sgX = Math.round(mid - sgW / 2);
  icon(card, 'lock', sgX, y, 12, C.ink3, 2.1);
  sgT.x = sgX + 18;
  y += 12 + 24;
  card.resize(cw, y);
  card.x = Math.round((W - cw) / 2);
  card.y = Math.round(regionY + (regionH - y) / 2);
}

/* ============================================================
   SCREEN 16 — REKAP TRANSAKSI (SHIFT AKTIF)
   ============================================================ */
function sRecapReport(f, filter) {
  const cur = filter === 'TUNAI' || filter === 'QRIS' ? filter : 'SEMUA';
  const list = TRX.filter(t => cur === 'SEMUA' || t.pay === cur);
  headerBar(f);
  stepbar(f, RECAP_STEPS, 2, ['SHIFT PAGI · 08:00–16:00', 'TERMINAL 01']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'REKAPITULASI PENJUALAN SHIFT AKTIF',
    [{ t: 'Rekap ' }, { t: 'transaksi', wt: 'italic', color: C.o600 }],
    'Seluruh transaksi shift pagi yang tercatat pada terminal kasir Reg-01, lengkap dengan metode pembayaran dan status verifikasinya.',
    [{ label: 'SHIFT PAGI BERJALAN', variant: 'olive', dot: true }, { label: 'KASIR: TERMINAL 01 (KARYAWAN)', mono: true }]);
  const sy = cy0 + headH + 12, stH = 128, gapS = 12, sw = (cw - 3 * gapS) / 4;
  statCard(f, cx0, sy, sw, stH, { icon: 'receipt', label: 'TOTAL TRANSAKSI', num: '06', sub: 'Struk masuk / 100% sukses' });
  statCard(f, cx0 + (sw + gapS), sy, sw, stH, { icon: 'leaf', label: 'TOTAL CUP', num: '11', sub: 'Kecil: 5 · Jumbo: 6' });
  statCard(f, cx0 + 2 * (sw + gapS), sy, sw, stH, { variant: 'dark', icon: 'chart', label: 'TOTAL PENJUALAN KOTOR', num: 'Rp 118.000', numSm: true, sub: 'Nominal masuk · semua lunas' });
  const px0 = cx0 + 3 * (sw + gapS);
  const pc = F(f, 'stat-card · RINCIAN PEMBAYARAN', px0, sy, sw, stH, { fill: C.card, stroke: C.line, r: 18, shadow: [sh(0, 8, 22, '#2B3321', 0.06)] });
  T(pc, 'RINCIAN PEMBAYARAN', { x: 14, y: 15, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.765, lh: 140 });
  [['TUNAI · 4 TRX', 'Rp 49.000'], ['QRIS · 2 TRX', 'Rp 69.000']].forEach((r, i) => {
    const ry = 35 + i * 17;
    T(pc, r[0], { x: 14, y: ry, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.425, lh: 140 });
    T(pc, r[1], { x: sw - 14 - 110, y: ry - 3, w: 110, size: 12, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
  });
  const tw0 = sw - 28, trY = 76;
  R(pc, 'ratio-track', 14, trY, tw0, 7, { fill: C.o100, r: 99 });
  const cashW = Math.round(tw0 * 0.42);
  R(pc, 'ratio-cash', 14, trY, cashW, 7, { fill: C.o700, r: 99 });
  R(pc, 'ratio-qr', 14 + cashW, trY, tw0 - cashW, 7, { fill: C.o300, rTR: 99, rBR: 99 });
  T(pc, 'TUNAI 42%', { x: 14, y: trY + 12, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.48, lh: 140 });
  const qrL = T(pc, 'QRIS 58%', { x: 0, y: trY + 12, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.48, lh: 140 });
  qrL.x = sw - 14 - qrL.width;

  const cardY = sy + stH + 14, cardH = 1006 - cardY;
  const card = panel(f, 'recap-card', cx0, cardY, cw, cardH, 22);
  const px = 16, iw = cw - 32;
  searchBox(card, px, 14, 320, 'Cari no. transaksi, menu, metode…');
  let chx = px + 320 + 10;
  ['SEMUA', 'TUNAI', 'QRIS'].forEach(c => {
    const on = c === cur;
    const cf = chip(card, chx, 18, c, on);
    if (!on) act(cf, chg('recap-report', c === 'SEMUA' ? 'semua' : c === 'TUNAI' ? 'tunai' : 'qris'));
    chx += cf.width + 6;
  });
  const cnt = T(card, list.length + ' / ' + TRX.length + ' TRANSAKSI', { x: 0, y: 0, size: 9.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.665, lh: 140 });
  cnt.x = px + iw - cnt.width; cnt.y = 34 - cnt.height / 2;

  const thY = 63, thH = 26;
  const cols = gridCols(px + 12, iw - 24, [94, 52, '1.5', 68, 62, 98, 82, 118], 10);
  const head = F(card, 'rc-thead', 0, thY, cw, thH, {});
  ['NO. TRANSAKSI', 'JAM', 'VARIAN MENU', 'UKURAN', 'JUMLAH', 'TOTAL (RP)', 'METODE', 'STATUS'].forEach((l, i) => {
    const c = cols[i];
    T(head, l, { x: c.x, y: 0, w: c.w, h: thH, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, align: i === 4 ? 'CENTER' : i === 5 ? 'RIGHT' : 'LEFT', valign: 'CENTER', lh: 140 });
  });
  R(head, 'thead-line', px, thH - 1, iw, 1, { fill: C.line });
  const rowsY = thY + thH, rowH = 46;
  list.forEach((t, i) => {
    const ry = rowsY + i * rowH;
    T(card, t.no, { x: cols[0].x, y: ry, w: cols[0].w, h: rowH, size: 13, font: 'mono', wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
    T(card, t.jam, { x: cols[1].x, y: ry, w: cols[1].w, h: rowH, size: 13, font: 'mono', color: C.ink3, valign: 'CENTER', lh: 140 });
    T(card, t.menu, { x: cols[2].x, y: ry, w: cols[2].w, h: rowH, size: 12, wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
    payTag(card, cols[3].x, ry + (rowH - 24) / 2, t.size, 'size');
    T(card, String(t.qty), { x: cols[4].x, y: ry, w: cols[4].w, h: rowH, size: 13, font: 'mono', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 140 });
    T(card, fmt(t.total), { x: cols[5].x, y: ry, w: cols[5].w, h: rowH, size: 13, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    payTag(card, cols[6].x, ry + (rowH - 22) / 2, t.pay, t.pay === 'QRIS' ? 'qr' : 'cash');
    statusPill(card, cols[7].x, ry + (rowH - 26) / 2, '✓ NORMAL', 'ok');
    rule(card, px + 12, ry + rowH - 1, iw - 24, C.lineSoft, 1);
  });

  const footY = cardH - 12 - 46;
  rule(card, px, footY - 9, iw, C.lineSoft, 1);
  richT(card, {
    x: px, y: footY + 4, size: 9.5, lh: 140, font: 'mono', wt: 'bold', color: C.ink2, ls: 0.38,
    segs: [
      { t: 'TOTAL PENJUALAN SHIFT: ', font: 'mono', wt: 'bold', color: C.ink2 },
      { t: '6 TRANSAKSI', font: 'mono', wt: 'bold', color: C.o800 },
      { t: ' · ', font: 'mono', wt: 'bold', color: C.ink2 },
      { t: '11 CUP', font: 'mono', wt: 'bold', color: C.o800 },
      { t: ' · ', font: 'mono', wt: 'bold', color: C.ink2 },
      { t: 'Rp 118.000', font: 'mono', wt: 'bold', color: C.o800 },
    ],
  });
  T(card, 'TUNAI: Rp 49.000 · QRIS: Rp 69.000', { x: px, y: footY + 21, size: 9, font: 'mono', color: C.ink3, ls: 0.36, lh: 140 });
  const vb = btn2(card, 0, footY, null, 46, 'Verifikasi Transaksi', { variant: 'olive', size: 'lg', iconRight: 'arrow-right' });
  vb.x = px + iw - vb.width;
  act(vb, navTo('recap-correct'));
  const cb = btn(card, 0, footY + 3, null, 40, 'Cetak Draf Rekap', { variant: 'ghost', size: 'md', icon: 'printer', iconSide: 'left' });
  cb.x = vb.x - 8 - cb.width;
}

/* ============================================================
   SCREEN 17 — CEK TRANSAKSI SALAH INPUT
   ============================================================ */
function sRecapCorrect(f, st) {
  const none = !!(st && st.none);
  headerBar(f);
  stepbar(f, RECAP_STEPS, 3, ['SHIFT PAGI · 08:00–16:00', 'TERMINAL 01']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'ALUR: TERDAPAT TRANSAKSI SALAH INPUT? → PILIH TINDAKAN',
    [{ t: 'Terdapat transaksi ' }, { t: 'salah input?', wt: 'italic', color: C.o600 }],
    none ? 'Tidak ada transaksi yang ditandai. Seluruh transaksi shift dianggap sesuai; lanjutkan ke pengecekan akhir shift. Klik salah satu baris bila menemukan salah input.'
         : 'Periksa daftar transaksi di bawah. Centang transaksi jika kasir salah menginput varian, jumlah cup, atau nominal pembayaran sebelum melanjutkan rekonsiliasi akhir.',
    [{ label: none ? '0 TRANSAKSI DITANDAI' : '1 TRANSAKSI DITANDAI', variant: none ? 'olive' : 'amber', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const card = panel(f, 'cc-card', cx0, gy, cw, gh, 22);
  const px = 14, iw = cw - 28;
  const rx0 = px + 2, rw0 = iw - 2;
  const cols = gridCols(rx0 + 12, rw0 - 24, [82, 84, 52, '1.4', 68, 60, 94, 74, 120], 10);
  const thY = 16, thH = 24;
  const head = F(card, 'cc-thead', 0, thY, cw, thH, {});
  ['TANDAI SALAH', 'NO. TRX', 'JAM', 'VARIAN MENU', 'UKURAN', 'JUMLAH', 'TOTAL (RP)', 'METODE', 'KETERANGAN'].forEach((l, i) => {
    const c = cols[i];
    T(head, l, { x: c.x, y: 0, w: c.w, h: thH, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, align: i === 5 ? 'CENTER' : i === 6 ? 'RIGHT' : 'LEFT', valign: 'CENTER', lh: 140 });
  });
  const rowsY = thY + thH + 6, rowH = 49;
  TRX.forEach((t, i) => {
    const on = !none && t.no === 'TRX-002';
    const row = F(card, 'cc-row · ' + t.no + (on ? ' (ditandai)' : ''), rx0, rowsY + i * rowH, rw0, 44, {
      fill: on ? grad([[0, '#EEF3D5'], [1, '#E4ECCB']], 'h') : C.card,
      stroke: on ? C.o600 : C.lineSoft, sw: 1.5, r: 14,
      shadow: on ? [sh(0, 6, 16, C.o700, 0.14)] : null,
    });
    const mk = F(row, 'mark ' + (on ? '(checked)' : '(empty)'), cols[0].x - rx0, 10, 24, 24, { fill: on ? C.o700 : C.card, stroke: on ? C.o700 : C.line, sw: 1.5, r: 8 });
    if (on) icon(mk, 'check', 5.5, 5.5, 13, C.white, 2.6);
    T(row, t.no, { x: cols[1].x - rx0, y: 0, h: 44, size: 13, font: 'mono', wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
    T(row, t.jam, { x: cols[2].x - rx0, y: 0, h: 44, size: 13, font: 'mono', color: C.ink3, valign: 'CENTER', lh: 140 });
    T(row, t.menu, { x: cols[3].x - rx0, y: 0, h: 44, size: 12, wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
    payTag(row, cols[4].x - rx0, 10, t.size, 'size');
    T(row, String(t.qty), { x: cols[5].x - rx0, y: 0, w: cols[5].w, h: 44, size: 13, font: 'mono', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 140 });
    T(row, fmt(t.total), { x: cols[6].x - rx0, y: 0, w: cols[6].w, h: 44, size: 13, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    payTag(row, cols[7].x - rx0, 11, t.pay, t.pay === 'QRIS' ? 'qr' : 'cash');
    if (on) statusPill(row, cols[8].x - rx0, 9, '! DITANDAI', 'warn');
    else statusPill(row, cols[8].x - rx0, 9, '✓ SESUAI', 'ok');
    if (t.no === 'TRX-002') act(row, chg('recap-correct', none ? 'marked' : 'none'));
    else if (none) act(row, chg('recap-correct', 'marked'));
  });

  const actionsY = gh - 14 - 52;
  const audY = actionsY - 9 - 58;
  const aud = F(card, 'cc-audit', px, audY, iw, 58, none
    ? { fill: C.successSoft, stroke: C.o300, r: 14 }
    : { fill: grad([[0, '#FBF0D8'], [1, '#F8E4B8']], 'h'), stroke: C.amberLine, r: 14 });
  const ai = F(aud, 'cc-a-ic', 13, 12, 34, 34, { fill: none ? C.o700 : C.amber, r: 10 });
  icon(ai, none ? 'check' : 'alert', 8, 8, 18, none ? C.white : '#3A2503', 2);
  T(aud, none ? 'AUDIT TRANSAKSI · SEMUA SESUAI' : 'PERINGATAN AUDIT TRANSAKSI AKTIF', { x: 57, y: 12, size: 10.5, font: 'mono', wt: 'bold', color: none ? '#3A611C' : C.amberInk, ls: 0.735, lh: 140 });
  T(aud, none ? 'Tidak ada transaksi ditandai sebagai salah input. Anda dapat langsung melanjutkan ke pengecekan akhir shift.' : 'Pilih transaksi yang salah input di atas, atau lanjutkan jika semua sudah sesuai.', { x: 57, y: 29, w: iw - 80, size: 11.5, color: none ? '#2F4A14' : '#7A5210', lh: 140 });
  if (none) {
    const ab = btn2(card, 0, actionsY, null, 52, 'Tidak Ada Salah — Lanjut Tutup Shift', { variant: 'olive', size: 'xl', icon: 'check', iconSide: 'left', iconRight: 'arrow-right' });
    ab.x = Math.round(px + (iw - ab.width) / 2);
    act(ab, navTo('recap-check'));
  } else {
    const ab = btn2(card, 0, actionsY, null, 52, 'Ajukan Koreksi TRX-002', { variant: 'amber', size: 'xl', icon: 'edit', iconSide: 'left', iconRight: 'arrow-right' });
    ab.x = Math.round(px + (iw - ab.width) / 2);
    act(ab, navTo('recap-form'));
  }
}

/* ============================================================
   SCREEN 18 — FORM PENGAJUAN KOREKSI TRANSAKSI
   ============================================================ */
function sRecapForm(f, st) {
  st = st || {};
  const checked = !!st.checked, modal = !!st.modal, rejected = !!st.rejected;
  const toggleTarget = rejected ? (checked ? 'rejected' : 'rejected-checked') : (checked ? 'unchecked' : 'checked');
  headerBar(f);
  stepbar(f, RECAP_STEPS, 3, [{ label: rejected ? 'PENGAJUAN DITOLAK OWNER' : 'MENUNGGU PERSETUJUAN OWNER', variant: rejected ? 'terra' : 'amber', dot: true }, { label: 'TRX-002', mono: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'PENGAJUAN KOREKSI TRANSAKSI · DOC POS-KRX-2024-005',
    [{ t: 'Pengajuan koreksi ' }, { t: 'transaksi', wt: 'italic', color: C.o600 }],
    'Ajukan perubahan data transaksi yang salah input. Perubahan hanya berlaku setelah disetujui oleh Owner.',
    [{ label: 'OTORISASI: LEVEL 1 (KASIR)', variant: 'amber', dot: true }, { label: 'REF · CR-2025-005', mono: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 424, rx0 = cx0 + lw + 16, rw = cw - lw - 16;

  /* kiri: detail transaksi asli (read-only) */
  const lc = F(f, 'cf-orig', cx0, gy, lw, gh, { fill: grad([[0, C.card], [1, '#F8F7EE']], 'v'), stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 20, iw = lw - 40;
  T(lc, 'DETAIL TRANSAKSI ASLI · READ-ONLY', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  const lk = F(lc, 'cf-lock', ix, 40, 290, 26, { fill: C.lineSoft, stroke: C.line, r: 8 });
  icon(lk, 'lock', 9, 7, 12, C.ink3, 2.1);
  const lkt = T(lk, 'DATA TERKUNCI · TIDAK DAPAT DIUBAH LANGSUNG', { x: 27, y: 0, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.595, lh: 140 });
  lkt.y = Math.round((26 - lkt.height) / 2);
  lk.resize(27 + Math.ceil(lkt.width) + 10, 26);
  const kv = [
    ['NO. TRANSAKSI', 'TRX-002', 'monoB'],
    ['WAKTU & KANAL', '08:40 WIB', 'qris'],
    ['PRODUK', 'Mangga Keju (Jumbo)', 'uiB'],
    ['HARGA SATUAN', 'Rp 12.000', 'unit'],
    ['TERCATAT', '2 cup', 'monoB'],
    ['TOTAL NOMINAL', 'Rp 24.000', 'monoB'],
    ['KASIR', 'Siti (Kasir #01)', 'uiB'],
  ];
  kv.forEach((r, i) => {
    const ry = 78 + i * 38;
    T(lc, r[0], { x: ix + 2, y: ry + 13, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
    const right = ix + iw - 2;
    if (r[2] === 'qris') {
      const tg = payTag(lc, 0, ry + 8, 'QRIS', 'qr');
      tg.x = right - tg.width;
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
      vt.x = tg.x - 8 - vt.width;
    } else if (r[2] === 'unit') {
      const ut = T(lc, ' / cup', { x: 0, y: ry + 14, size: 9, font: 'mono', color: C.ink3, lh: 140 });
      ut.x = right - ut.width;
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 13, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
      vt.x = ut.x - 2 - vt.width;
    } else if (r[2] === 'monoB') {
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 13, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
      vt.x = right - vt.width;
    } else {
      const vt = T(lc, r[1], { x: 0, y: ry + 10, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
      vt.x = right - vt.width;
    }
    if (i < kv.length - 1) rule(lc, ix, ry + 37, iw, C.lineSoft, 1);
  });
  const prY = gh - 16 - 54;
  const pr = F(lc, 'cf-protect', ix, prY, iw, 54, { fill: C.o50, stroke: C.o200, r: 12 });
  icon(pr, 'lock', 11, 13, 14, C.o600, 2.1);
  richT(pr, {
    x: 34, y: 10, w: iw - 46, size: 10.5, lh: 150, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Data asli diproteksi oleh integritas log kasir. Pengajuan perubahan akan diteruskan ke antrean persetujuan ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'Shift Supervisor / Owner', font: 'ui', wt: 'bold', color: C.ink },
      { t: '.', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });

  /* kanan: formulir pengajuan koreksi */
  const rc = panel(f, 'cf-form', rx0, gy, rw, gh, 22);
  const fx = 22, fw = rw - 44, bx = fx + 36, bw = fw - 36;
  T(rc, 'FORMULIR PENGAJUAN KOREKSI', { x: fx, y: 18, ts: 'Label/Eyebrow' });
  const numBox = (n, y) => {
    const b = F(rc, 'ff-num-' + n, fx, y, 24, 24, { fill: C.o100, r: 8 });
    T(b, String(n), { x: 0, y: 0, w: 24, h: 24, size: 10.5, font: 'mono', wt: 'bold', color: C.o800, align: 'CENTER', valign: 'CENTER', lh: 120 });
  };
  // 1 — jumlah lama
  numBox(1, 32);
  T(rc, 'JUMLAH LAMA (TERCATAT)', { x: bx, y: 32, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const v1 = T(rc, '2 Cup', { x: bx, y: 49, size: 15, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
  T(rc, ' · Rp 24.000', { x: bx + v1.width + 3, y: 52, size: 11, font: 'mono', color: C.ink3, lh: 140 });
  rule(rc, bx, 92, bw, C.lineSoft, 1, 3, 3);
  // 2 — jumlah seharusnya
  numBox(2, 98);
  T(rc, 'JUMLAH SEHARUSNYA', { x: bx, y: 98, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  stepper(rc, bx, 117, 1);
  T(rc, 'Cup · maks. 1 (koreksi pengurangan)', { x: bx + 106 + 14, y: 126, size: 10.5, color: C.ink3, lh: 140 });
  rule(rc, bx, 170, bw, C.lineSoft, 1, 3, 3);
  // 3 — total seharusnya
  numBox(3, 178);
  T(rc, 'TOTAL SEHARUSNYA', { x: bx, y: 178, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const v3 = T(rc, 'Rp 12.000', { x: bx, y: 195, size: 20, font: 'mono', wt: 'bold', color: C.o800, lh: 140 });
  const dsp = pill(rc, bx + v3.width + 14, 197, 'SELISIH − Rp 12.000', { variant: 'terra', mono: true });
  T(rc, '1 cup × Rp 12.000', { x: bx, y: 228, size: 11, font: 'mono', color: C.ink3, lh: 140 });
  rule(rc, bx, 249, bw, C.lineSoft, 1, 3, 3);
  // 4 — jenis kesalahan
  numBox(4, 257);
  T(rc, 'JENIS KESALAHAN', { x: bx, y: 257, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  let chx = bx;
  ['Salah input jumlah cup', 'Salah pilih ukuran', 'Salah varian menu', 'Salah nominal pembayaran'].forEach((c, i) => { const cf = chip(rc, chx, 277, c, i === 0); chx += cf.width + 7; });
  rule(rc, bx, 328, bw, C.lineSoft, 1, 3, 3);
  // 5 — alasan koreksi
  numBox(5, 336);
  T(rc, 'ALASAN KOREKSI', { x: bx, y: 336, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const ta = F(rc, 'ff-reason', bx, 355, bw, 48, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(ta, 'Pelanggan hanya menerima 1 cup; 1 cup tambahan salah ketuk saat input pesanan.', { x: 12, y: 13, size: 12.5, color: C.ink, lh: 150 });
  const ag = F(rc, 'ff-agree', fx, 420, fw, 40, { fill: C.o50, stroke: checked ? C.o500 : C.line, sw: 1.5, r: 12 });
  const am = F(ag, 'check', 10, 9, 22, 22, { fill: checked ? C.o700 : C.card, stroke: checked ? C.o700 : C.line, sw: 1.5, r: 7 });
  if (checked) icon(am, 'check', 4.5, 4.5, 13, C.white, 2.6);
  T(ag, 'SAYA MENYATAKAN KOREKSI DATA TRANSAKSI INI BENAR DAN SESUAI NOTA FISIK PELANGGAN.', { x: 41, y: 0, w: fw - 52, h: 40, size: 9, font: 'mono', wt: 'bold', color: checked ? C.ink2 : C.ink3, ls: 0.405, valign: 'CENTER', lh: 155 });
  act(ag, chg('recap-form', toggleTarget));
  if (rejected) {
    const rb = F(rc, 'cf-reject-banner', fx, 468, fw, 42, { fill: C.amberSoft, stroke: C.amberLine, r: 12 });
    icon(rb, 'alert', 11, 13, 14, C.amberInk, 2);
    T(rb, 'Pengajuan sebelumnya ditolak Owner — data transaksi tidak berubah. Perbaiki pengajuan lalu kirim ulang.', { x: 33, y: 0, w: fw - 44, h: 42, size: 11, wt: 'semibold', color: C.amberInk, valign: 'CENTER', lh: 140 });
  }
  // aksi
  const ay = gh - 14 - 50;
  const batal = btn(rc, fx, ay, null, 50, 'Batal', { variant: 'ghost', size: 'lg', icon: 'arrow-left', iconSide: 'left' });
  act(batal, navTo('recap-correct'));
  const aj = btn2(rc, fx + batal.width + 10, ay, fw - batal.width - 10, 50, 'Ajukan ke Owner', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  if (checked) act(aj, chg('recap-form', 'modal', { soft: true }));
  else aj.opacity = 0.42;
  if (modal) ownerApprovalOverlay(f, !!st.staticModal);
}

/* ============================================================
   SCREEN 18b — MODAL PERSETUJUAN OWNER (OVERLAY di atas form koreksi)
   ============================================================ */
function ownerApprovalOverlay(f, staticMode) {
  F(f, 'Overlay', 0, 0, W, H, { fill: '#121808', fillA: 0.62 });
  const mw = 760, padX = 26, iw = mw - padX * 2;
  const m = F(f, 'Modal · Persetujuan Owner', 0, 0, mw, 441, { fill: C.card, r: 26, clip: true, shadow: [sh(0, 40, 90, '#000000', 0.45)] });
  T(m, 'PERSETUJUAN OWNER · #CR-2025-005', { x: padX, y: 26, ts: 'Label/Eyebrow' });
  const op = pill(m, 0, 22, 'OWNER · HENDRA', { variant: 'dark', mono: true });
  op.x = mw - padX - op.width;
  T(m, 'Persetujuan Owner', { x: padX, y: 46, size: 31, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.31, lh: 112 });
  richT(m, {
    x: padX, y: 88, size: 12.5, lh: 150, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Pengajuan koreksi ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'TRX-002', font: 'ui', wt: 'bold', color: C.ink },
      { t: ' · Mangga Keju (Jumbo) oleh Kasir Siti.', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });
  const rows = F(m, 'om-rows', padX, 116, iw, 154, { stroke: C.line, r: 16, clip: true });
  [['Jumlah cup', '2 cup', '1 cup'], ['Subtotal TRX-002', 'Rp 24.000', 'Rp 12.000'], ['Total penjualan shift', 'Rp 118.000', 'Rp 106.000'], ['Penerimaan QRIS', 'Rp 69.000', 'Rp 57.000']].forEach((r, i) => {
    const ry = i * 38.5;
    if (i) rule(rows, 16, ry, iw - 32, C.lineSoft, 1);
    T(rows, r[0], { x: 16, y: ry, h: 38.5, size: 13, wt: 'semibold', color: C.ink2, valign: 'CENTER', lh: 140 });
    T(rows, r[2], { x: iw - 16 - 104, y: ry, w: 104, h: 38.5, size: 14, font: 'mono', wt: 'bold', color: C.o700, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    icon(rows, 'arrow-right', iw - 16 - 104 - 24, ry + 12, 15, C.ink3, 2);
    const ov = T(rows, r[1], { x: iw - 16 - 104 - 24 - 10 - 120, y: ry, w: 120, h: 38.5, size: 12.5, font: 'mono', color: C.ink3, align: 'RIGHT', valign: 'CENTER', lh: 140 });
    ov.textDecoration = 'STRIKETHROUGH';
  });
  const rsn = F(m, 'om-reason', padX, 282, iw, 56, { fill: C.o50, stroke: C.o200, r: 14 });
  T(rsn, 'ALASAN PENGAJUAN · SALAH INPUT JUMLAH CUP', { x: 14, y: 10, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.72, lh: 140 });
  T(rsn, 'Pelanggan hanya menerima 1 cup; 1 cup tambahan salah ketuk saat input pesanan.', { x: 14, y: 28, size: 12.5, color: C.ink, lh: 145 });
  icon(m, 'alert', 28, 349, 14, C.ink3, 2);
  T(m, 'Jika ditolak, data transaksi tetap. Jika disetujui, rekap shift dan kas sistem diperbarui.', { x: 50, y: 346, size: 11.5, color: C.ink3, lh: 140 });
  const ap = btn(m, 0, 0, null, 48, 'Setujui Koreksi', { variant: 'olive', size: 'xl', icon: 'check', iconSide: 'left' });
  const rj = btn(m, 0, 0, null, 48, 'Tolak', { variant: 'ghost', size: 'lg', icon: 'x', iconSide: 'left' });
  const totalW = rj.width + 10 + ap.width, sx = mw - padX - totalW;
  rj.x = sx; rj.y = 373;
  ap.x = sx + rj.width + 10; ap.y = 373;
  act(ap, navTo('recap-applied'));
  act(rj, staticMode ? navTo('recap-form', { soft: true }) : chg('recap-form', 'rejected', { soft: true }));
  m.resize(mw, 441);
  m.x = Math.round((W - mw) / 2);
  m.y = Math.round((H - 441) / 2);
}

/* ============================================================
   SCREEN 19 — KOREKSI DITERAPKAN OLEH SISTEM
   ============================================================ */
function sRecapApplied(f) {
  headerBar(f);
  stepbar(f, RECAP_STEPS, 3, [{ label: 'KOREKSI DITERAPKAN', variant: 'olive', dot: true }, { label: 'TRX-002', mono: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'KOREKSI DATA DITERAPKAN · AUTO-SYNC',
    [{ t: 'Koreksi diterapkan ' }, { t: 'oleh sistem', wt: 'italic', color: C.o600 }],
    'Sistem telah mengoreksi data transaksi dan buku kas secara otomatis.',
    [{ label: '✓ DISETUJUI · 14:42:09 WIB · AUTO-SYNC', variant: 'olive-solid', mono: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const card = panel(f, 'ap-card', cx0, gy, cw, gh, 22);
  const ix = 22, iw = cw - 44;
  T(card, 'RINGKASAN PERUBAHAN DATA · TRX-002', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  const h2 = T(card, 'Mangga Keju · Jumbo', { x: ix, y: 39, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  pill(card, ix + h2.width + 10, 37, 'SALAH INPUT JUMLAH CUP', { variant: 'amber', mono: true });
  const rp = pill(card, 0, 39, 'OWNER: HENDRA · APPROVED', { mono: true });
  rp.x = ix + iw - rp.width;

  const tbl = F(card, 'ap-tbl', ix, 75, iw, 281, { stroke: C.line, r: 16, clip: true });
  const cols = gridCols(14, iw - 2 - 28, ['1.5', 170, 170, 240], 10);
  R(tbl, 'thead-bg', 0, 0, iw, 30, { fill: C.o50 });
  R(tbl, 'thead-line', 0, 29.5, iw, 1, { fill: C.line });
  ['KOMPONEN DATA', 'SEBELUM KOREKSI', 'SESUDAH KOREKSI', 'STATUS'].forEach((l, i) => {
    T(tbl, l, { x: cols[i].x, y: 0, w: cols[i].w, h: 30, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, valign: 'CENTER', lh: 140 });
  });
  const apRows = [
    ['Jumlah Cup TRX-002', 'Mangga Keju · JUMBO', '2 cup', '1 cup', '✓ DISETUJUI', 'ok'],
    ['Total Nilai TRX-002', 'Subtotal transaksi', 'Rp 24.000', 'Rp 12.000', 'BERKURANG RP 12.000', 'warn'],
    ['Total Penjualan Shift', 'Omzet kotor shift pagi', 'Rp 118.000', 'Rp 106.000', '✓ TERKOREKSI', 'ok'],
    ['Penerimaan QRIS', 'Kas masuk metode QRIS', 'Rp 69.000', 'Rp 57.000', '✓ TERKOREKSI', 'ok'],
    ['Total Akumulasi Cup', 'Seluruh transaksi shift', '11 cup', '10 cup', '✓ TERKOREKSI (−1 CUP)', 'ok'],
  ];
  apRows.forEach((r, i) => {
    const ry = 30 + i * 50;
    if (i) rule(tbl, 14, ry, iw - 28, C.lineSoft, 1);
    T(tbl, r[0], { x: cols[0].x, y: ry + 9, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(tbl, r[1], { x: cols[0].x, y: ry + 27, size: 9, font: 'mono', color: C.ink3, ls: 0.27, lh: 140 });
    const ov = T(tbl, r[2], { x: cols[1].x, y: ry + 16, size: 13, font: 'mono', color: C.ink3, lh: 140 });
    ov.textDecoration = 'STRIKETHROUGH';
    T(tbl, r[3], { x: cols[2].x, y: ry + 15, size: 14.5, font: 'mono', wt: 'bold', color: C.o700, lh: 140 });
    statusPill(tbl, cols[3].x, ry + 12, r[4], r[5]);
  });
  const note = F(card, 'ap-note', ix, 368, iw, 44, { fill: C.o50, stroke: C.o200, r: 14 });
  icon(note, 'sync', 13, 14.5, 15, C.o600, 2);
  richT(note, {
    x: 37, y: 13, w: iw - 50, size: 12, lh: 150, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Buku kas shift berjalan telah disinkronkan secara realtime. Stok buah ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'Durian', font: 'ui', wt: 'bold', color: C.ink },
      { t: ' dan ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'Cup Jumbo', font: 'ui', wt: 'bold', color: C.ink },
      { t: ' telah disesuaikan kembali ke gudang operasional.', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });
  const footY = gh - 16 - 52;
  icon(card, 'lock', ix + 2, footY + 20 - 6.5, 13, C.ink3, 2.1);
  T(card, 'LOG AUDIT: CR-2025-005 · KASIR SITI → OWNER HENDRA · 14:42:09 WIB', { x: ix + 21, y: footY + 20 - 6.3, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.45, lh: 140 });
  const nb = btn2(card, 0, footY, null, 52, 'Lanjut: Pengecekan Akhir Shift', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  nb.x = ix + iw - nb.width;
  act(nb, navTo('recap-check'));
}

/* ============================================================
   SCREEN 20 — PENGECEKAN AKHIR SHIFT (GERBANG YA/TIDAK)
   ============================================================ */
function sRecapCheck(f) {
  headerBar(f);
  stepbar(f, RECAP_STEPS, 4, ['SHIFT PAGI · 08:00–16:00', 'TERMINAL 01']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  T(f, 'PENGECEKAN AKHIR SHIFT · TAHAP VERIFIKASI SEBELUM REKONSILIASI KAS', { x: cx0, y: cy0, w: cw, ts: 'Label/Eyebrow', align: 'CENTER' });
  const disp = richT(f, {
    x: cx0, y: cy0 + 26, w: cw, size: 44, lh: 103, ls: -0.97, align: 'CENTER', font: 'serif', wt: 'semibold', color: C.ink,
    segs: [{ t: 'Shift sudah ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'selesai?', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  const leadY = cy0 + 26 + disp.height + 8;
  const lead = T(f, 'Pastikan seluruh transaksi shift pagi telah diverifikasi sebelum melakukan tutup shift dan rekonsiliasi kas fisik.', { x: 233, y: leadY, w: 900, size: 14.5, color: C.ink2, lh: 155, align: 'CENTER' });
  const areaTop = leadY + lead.height + 14, areaH = 1006 - areaTop;

  /* kiri: konsolidasi operasional */
  const lw = 873, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;
  const lcH = 312;
  const lc = panel(f, 'chk-sum', cx0, 0, lw, lcH, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'KONSOLIDASI OPERASIONAL', { x: ix, y: 16, ts: 'Label/Eyebrow' });
  T(lc, 'Ringkasan Shift Pagi (08:00 – 16:00)', { x: ix, y: 35, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  const cp = iconPill(lc, 0, 35, '08:00 – 16:00 WIB', 'clock', { mono: true });
  cp.x = ix + iw - cp.width;
  const tw = (iw - 24) / 4;
  [['TOTAL TRANSAKSI', '6', 'Semua terekam', null], ['CUP DISAJIKAN', '10', 'Reguler & Large · K 5 / J 5', null], ['PENJUALAN AKHIR', 'Rp 106.000', 'Net sesudah koreksi', 'mono'], ['KOREKSI DISETUJUI', '1', 'Disetujui owner', 'amber']].forEach((t, i) => {
    const am = t[3] === 'amber';
    const tf = F(lc, 'chk-tile · ' + t[0], ix + i * (tw + 8), 68, tw, 74, { fill: am ? C.amberSoft : C.o50, stroke: am ? C.amberLine : C.lineSoft, r: 13 });
    T(tf, t[0], { x: 11, y: 8, size: 8.5, font: 'mono', wt: 'bold', color: am ? C.amberInk : C.ink3, ls: 0.765, lh: 140 });
    if (t[3] === 'mono') T(tf, t[1], { x: 11, y: 26, size: 16, font: 'mono', wt: 'bold', color: C.ink, lh: 130 });
    else {
      const nt = T(tf, t[1], { x: 11, y: 21, size: 25, font: 'serif', wt: 'semibold', color: am ? C.amberInk : C.ink, ls: -0.25, lh: 115 });
      if (am) T(tf, 'Transaksi', { x: Math.round(11 + nt.width + 8), y: 32, size: 10, color: C.amberInk, lh: 140 });
    }
    T(tf, t[2], { x: 11, y: 51, size: 9.5, color: am ? C.amberInk : C.ink3, lh: 130 });
  });
  const dt = F(lc, 'chk-detail', ix, 151, iw, 147, { stroke: C.line, r: 15, clip: true });
  T(dt, 'Kas Modal Awal', { x: 16, y: 9, size: 12.5, color: C.ink2, lh: 140 });
  T(dt, '(Cash Drawer)', { x: 16 + 92, y: 10.5, size: 10, color: C.ink3, lh: 140 });
  T(dt, 'Rp 200.000', { x: iw - 16 - 160, y: 9, w: 160, size: 12.5, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
  rule(dt, 0, 33, iw, C.lineSoft, 1);
  T(dt, 'Penjualan Tunai', { x: 16, y: 41, size: 12.5, color: C.ink2, lh: 140 });
  T(dt, '(4 transaksi)', { x: 16 + 102, y: 42.5, size: 10, color: C.ink3, lh: 140 });
  T(dt, 'Rp 49.000', { x: iw - 16 - 160, y: 41, w: 160, size: 12.5, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
  R(dt, 'row-hl', 0, 62, iw, 40, { fill: C.o900 });
  T(dt, 'TOTAL KAS TUNAI SISTEM DI LACI', { x: 16, y: 0, h: 40, size: 10.5, font: 'mono', wt: 'bold', color: C.cream, ls: 0.63, valign: 'CENTER', lh: 140 }).y = 62;
  T(dt, 'Rp 249.000', { x: iw - 16 - 170, y: 62, w: 170, h: 40, size: 17, font: 'mono', wt: 'bold', color: C.o200, align: 'RIGHT', valign: 'CENTER', lh: 140 });
  rule(dt, 0, 102, iw, C.lineSoft, 1);
  T(dt, 'QRIS', { x: 16, y: 112, size: 12.5, color: C.ink2, lh: 140 });
  T(dt, 'Non-Tunai Masuk Bank · 2 transaksi', { x: 16 + 40, y: 113.5, size: 10, color: C.ink3, lh: 140 });
  T(dt, 'Rp 57.000', { x: iw - 16 - 160, y: 112, w: 160, size: 12.5, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });

  /* kanan: alur loop verifikasi + keputusan */
  const rc2 = F(f, 'chk-loop', rx0, 0, rw, 10, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 22, clip: true, shadow: [sh(0, 16, 36, C.o950, 0.26)] });
  const lp = 18, liw = rw - 40;
  const lic = F(rc2, 'loop-ic', lp, 18, 42, 42, { fill: solid(C.o300, 0.16), r: 12 });
  icon(lic, 'refresh', 10, 10, 22, C.o200, 2);
  T(rc2, 'Alur loop verifikasi', { x: lp, y: 68, size: 15.5, wt: 'extrabold', color: C.cream, ls: 0.15, lh: 140 });
  const pt = richT(rc2, {
    x: lp, y: 97, w: liw, size: 12, lh: 160, font: 'ui', wt: 'regular', color: '#D9D8C6',
    segs: [
      { t: 'Jika shift ', font: 'ui', wt: 'regular', color: '#D9D8C6' },
      { t: 'belum selesai', font: 'ui', wt: 'bold', color: C.o200 },
      { t: ' atau kasir menemukan transaksi salah lainnya, pilih ', font: 'ui', wt: 'regular', color: '#D9D8C6' },
      { t: '“Tidak”', font: 'ui', wt: 'bold', color: C.o200 },
      { t: ' untuk kembali ke Layar 4 (Pemeriksaan Transaksi Salah Input). Pilih ', font: 'ui', wt: 'regular', color: '#D9D8C6' },
      { t: '“Ya”', font: 'ui', wt: 'bold', color: C.o200 },
      { t: ' untuk melanjutkan ke penghitungan fisik uang laci.', font: 'ui', wt: 'regular', color: '#D9D8C6' },
    ],
  });
  const loopH = 97 + pt.height + 18;
  rc2.resize(rw, loopH);
  const b1 = btn(f, rx0, 0, rw, 50, 'TIDAK — Kembali Cek Koreksi', { variant: 'ghost', size: 'xl', icon: 'arrow-left', iconSide: 'left' });
  const b2 = btn2(f, rx0, 0, rw, 50, 'YA — Hitung Kas Fisik', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  act(b1, navTo('recap-correct'));
  act(b2, navTo('recap-cash'));
  const colH = loopH + 10 + 50 + 7 + 50;
  const blockH = Math.max(lcH, colH);
  const top = Math.round(areaTop + (areaH - blockH) / 2);
  lc.y = top; rc2.y = top;
  b1.y = top + loopH + 10;
  b2.y = b1.y + 57;
}

/* ============================================================
   SCREEN 21 — HITUNG KAS FISIK LACI
   ============================================================ */
function sRecapCash(f, fisik) {
  const val = fisik || 0, KAS = RECAP_KAS, diff = val - KAS, absD = Math.abs(diff), kurang = diff < 0, lebih = diff > 0;
  const counts = greedyCounts(val, RECAP_DENOMS);
  const statusTxt = val === 0 ? 'BELUM ADA INPUT' : diff === 0 ? 'SEIMBANG' : kurang ? 'KURANG ' + fmt(absD) : 'LEBIH ' + fmt(diff);
  headerBar(f);
  stepbar(f, RECAP_STEPS, 4, ['SHIFT PAGI · 08:00–16:00', 'LACI 01']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'AUDIT TERMINAL KASIR · INPUT KAS FISIK AKHIR',
    [{ t: 'Hitung kas fisik ' }, { t: 'laci', wt: 'italic', color: C.o600 }],
    'Masukkan jumlah lembar dan koin uang tunai yang ada di laci kasir, atau ketik totalnya langsung pada keypad.',
    [{ label: 'LACI 01', mono: true }, { label: val === 0 ? 'STATUS: BELUM ADA INPUT' : 'STATUS: EDITING', variant: val === 0 ? 'amber' : 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 679, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;

  /* kiri: kas sistem + tabel pecahan */
  const lc = panel(f, 'kf-left', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  const sys = F(lc, 'kf-sys', ix, 16, iw, 118, { fill: C.o50, stroke: C.o200, r: 16 });
  T(sys, 'KAS MENURUT SISTEM', { x: 14, y: 11, ts: 'Label/Eyebrow' });
  [['Modal Awal', 'Rp 200.000'], ['Total Penjualan Tunai', 'Rp 49.000']].forEach((r, i) => {
    const ry = 32 + i * 21;
    T(sys, r[0], { x: 14, y: ry, size: 12.5, color: C.ink2, lh: 140 });
    T(sys, r[1], { x: iw - 14 - 130, y: ry, w: 130, size: 12.5, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
  });
  rule(sys, 14, 79, iw - 28, C.o300, 1, 4, 3);
  T(sys, 'TOTAL KAS SISTEM', { x: 14, y: 91, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.81, lh: 140 });
  T(sys, 'Rp 249.000', { x: iw - 14 - 200, y: 82, w: 200, size: 24, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.24, align: 'RIGHT', lh: 115 });
  T(lc, 'TABEL HITUNG PECAHAN KERTAS / KOIN', { x: ix, y: 146, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  [[100000, 'LEMBAR'], [50000, 'LEMBAR'], [20000, 'LEMBAR'], [10000, 'LEMBAR'], [5000, 'LEMBAR'], [2000, 'KOIN']].forEach((d, i) => {
    const q = counts[d[0]] || 0;
    const row = F(lc, 'dn-row · ' + fmt(d[0]), ix, 166 + i * 52, iw, 48, { fill: C.card, stroke: C.lineSoft, r: 11 });
    T(row, fmt(d[0]), { x: 11, y: 7, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(row, d[1], { x: 11, y: 25, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.48, lh: 140 });
    stepper(row, iw - 11 - 128 - 12 - 106, 6, q);
    T(row, fmt(d[0] * q), { x: iw - 11 - 128, y: 0, w: 128, h: 48, size: 13, font: 'mono', wt: 'bold', color: C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
  });
  rule(lc, ix, 482, iw, C.line, 1, 4, 3);
  T(lc, 'TOTAL FISIK HITUNG MANUAL', { x: ix, y: 492, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
  const sp = statusPill(lc, 0, 484, val === 0 ? 'BELUM DIINPUT' : diff === 0 ? '✓ SEIMBANG' : kurang ? 'KURANG ' + fmt(absD) : 'LEBIH ' + fmt(diff), val === 0 ? 'neutral' : diff === 0 ? 'ok' : kurang ? 'bad' : 'warn');
  sp.x = ix + iw - 14 - sp.width;
  const tvm = T(lc, fmt(val), { x: 0, y: 489, size: 16, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
  tvm.x = sp.x - 10 - tvm.width;
  const noteY = gh - 12 - 28;
  icon(lc, 'alert', ix, noteY + 1, 13, C.ink3, 2);
  T(lc, 'PERHITUNGAN FISIK KAS LACI HARUS DIHITUNG TANPA MANIPULASI. SEGALA SELISIH AKAN OTOMATIS TERCATAT DALAM LEMBAR BERITA ACARA PENUTUPAN SHIFT.', { x: ix + 20, y: noteY, w: iw - 20, size: 8, font: 'mono', color: C.ink3, ls: 0.32, lh: 155 });

  /* kanan: display + keypad */
  const rc = panel(f, 'kf-right', rx0, gy, rw, gh, 22);
  const qx = 20, qw = rw - 40;
  T(rc, 'INPUT UANG FISIK KASIR', { x: qx, y: 16, ts: 'Label/Eyebrow' });
  const disp = F(rc, 'kf-display', qx, 38, qw, 112, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 18, clip: true });
  T(disp, 'JUMLAH UANG FISIK DI LACI KAS', { x: 18, y: 13, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.9, lh: 140 });
  const rpT = T(disp, 'Rp', { x: 18, y: 50, size: 24, font: 'mono', wt: 'bold', color: C.o300, lh: 120 });
  T(disp, val === 0 ? '0' : fmtNum(val), { x: 18 + rpT.width + 9, y: 34, size: 44, font: 'mono', wt: 'bold', color: C.cream, ls: -0.44, lh: 120, opacity: val === 0 ? 0.4 : 1 });
  richT(disp, {
    x: 18, y: 91, size: 9, lh: 140, font: 'mono', wt: 'bold', color: C.o300, ls: 0.45,
    segs: [
      { t: 'TARGET KAS SISTEM: ', font: 'mono', wt: 'bold', color: C.o300 },
      { t: 'Rp 249.000', font: 'mono', wt: 'bold', color: C.cream },
      { t: ' · ' + statusTxt, font: 'mono', wt: 'bold', color: C.o300 },
    ],
  });
  const pas = btn(rc, qx, 162, null, 36, 'Uang Pas (249K)', { variant: 'olive', size: 'md' });
  act(pas, chg('recap-cash', 'v249000'));
  const rst = btn(rc, 0, 162, null, 36, 'Reset', { variant: 'ghost', size: 'md', icon: 'refresh', iconSide: 'left' });
  rst.x = qx + qw - rst.width;
  act(rst, chg('recap-cash', 'v0'));

  const kbY = gh - 14 - 40, cfY = kbY - 7 - 52, stY = cfY - 9 - 38, lbY = stY - 17;
  const kpY = 211, kpBottom = lbY - 11;
  const colW = (qw - 14) / 3, rowH = (kpBottom - kpY - 21) / 4;
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'Hapus'].forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const kx = qx + col * (colW + 7), ky = kpY + row * (rowH + 7);
    if (k === 'Hapus') {
      const kf = F(rc, 'key · Hapus', kx, ky, colW, rowH, { fill: C.terraSoft, stroke: C.terraLine, sw: 1.5, r: 14 });
      T(kf, 'Hapus', { x: 0, y: 0, w: colW, h: rowH, size: 13.5, wt: 'bold', color: C.terraInk, align: 'CENTER', valign: 'CENTER', lh: 140 });
      act(kf, chg('recap-cash', recapCashKey(recapCashDel(val))));
    } else {
      const kf = F(rc, 'key · ' + k, kx, ky, colW, rowH, { fill: grad([[0, '#FFFEF8'], [1, '#F4F2E6']], 'v'), stroke: C.line, sw: 1.5, r: 14, shadow: [sh(0, 2, 0, '#2B3315', 0.08)] });
      T(kf, k, { x: 0, y: 0, w: colW, h: rowH, size: 23, font: 'mono', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 120 });
      act(kf, chg('recap-cash', recapCashKey(recapCashDigit(val, k))));
    }
  });
  T(rc, 'STATUS REKONSILIASI', { x: qx, y: lbY, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const stV = val === 0 ? { fill: C.o50, stroke: C.line, color: C.ink3, msg: 'Masukkan jumlah uang fisik di laci kasir untuk melihat status rekonsiliasi.' }
    : diff === 0 ? { fill: C.successSoft, stroke: C.o300, color: '#3A611C', msg: 'Kas fisik sesuai dengan sistem — Rp 249.000.' }
    : kurang ? { fill: C.terraSoft, stroke: C.terraLine, color: C.terraInk, msg: 'Kas fisik kurang ' + fmt(absD) + ' dari sistem.' }
    : { fill: C.amberSoft, stroke: C.amberLine, color: C.amberInk, msg: 'Kas fisik lebih ' + fmt(diff) + ' dari sistem.' };
  const stt = F(rc, 'kf-status', qx, stY, qw, 38, { fill: stV.fill, stroke: stV.stroke, r: 10 });
  T(stt, stV.msg, { x: 12, y: 0, w: qw - 24, h: 38, size: 11.5, wt: 'semibold', color: stV.color, valign: 'CENTER', lh: 140 });
  const cf = btn2(rc, qx, cfY, qw, 52, 'Konfirmasi Hitung Fisik', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  if (val === 0) cf.opacity = 0.42;
  else act(cf, navTo(val === KAS ? 'recap-reconcile' : 'recon-' + val));
  const kb = btn(rc, qx, kbY, qw, 40, 'Kembali', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(kb, navTo('recap-check'));
}

/* ============================================================
   SCREEN 22 — REKONSILIASI KAS AKHIR
   ============================================================ */
function sRecapReconcile(f, fisik) {
  const fis = fisik || RECAP_KAS, diff = fis - RECAP_KAS, absD = Math.abs(diff), over = diff > 0, under = diff < 0, balanced = diff === 0;
  headerBar(f);
  stepbar(f, RECAP_STEPS, 4, ['SHIFT PAGI · 08:00–16:00', 'REKONSILIASI']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'REKONSILIASI KAS AKHIR · AUDIT SHIFT #0812',
    [{ t: 'Rekonsiliasi ' }, { t: 'kas akhir', wt: 'italic', color: C.o600 }],
    'Sistem membandingkan catatan kas tunai pada buku kasir dengan hasil hitung fisik uang di laci.',
    [{ label: balanced ? 'KAS SEIMBANG' : 'TERDAPAT SELISIH', variant: balanced ? 'olive' : 'terra', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 744, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;

  /* kiri: perbandingan */
  const lc = panel(f, 'rx-left', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'PERBANDINGAN KAS SISTEM VS FISIK', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  const tw = (iw - 20) / 3;
  [['KAS SISTEM', 'Rp 249.000', 'Modal Rp 200.000 + tunai Rp 49.000', 'n'], ['KAS FISIK', fmt(fis), 'Hasil hitung laci kasir', 'n'], ['SELISIH', balanced ? 'Rp 0' : (under ? '− ' : '+ ') + fmt(absD), balanced ? 'SEIMBANG' : over ? 'LEBIH' : 'KURANG', balanced ? 'ok' : 'bad']].forEach((t, i) => {
    const kind = t[3], ok = kind === 'ok', bad = kind === 'bad';
    const tf = F(lc, 'rx-tile · ' + t[0], ix + i * (tw + 10), 41, tw, 84, { fill: ok ? C.successSoft : bad ? C.terraSoft : C.o50, stroke: ok ? C.o300 : bad ? C.terraLine : C.line, r: 16 });
    T(tf, t[0], { x: 13, y: 11, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.765, lh: 140 });
    T(tf, t[1], { x: 13, y: 26, size: 21, font: 'mono', wt: 'bold', color: ok ? '#3A611C' : bad ? C.terraInk : C.ink, ls: -0.21, lh: 120 });
    T(tf, t[2], { x: 13, y: 57, size: 9.5, color: ok ? '#3A611C' : bad ? C.terraInk : C.ink3, lh: 130 });
  });
  if (balanced) {
    const bn = F(lc, 'rx-banner', ix, 135, iw, 66, { fill: grad([[0, '#EEF3D5'], [1, '#E2EBC4']], 'h'), stroke: C.o400, sw: 1.5, r: 16 });
    E(bn, 'rx-ok-ic', 14, 13, 40, 40, { fill: C.o700 });
    icon(bn, 'check', 23, 22, 22, C.white, 2.6);
    T(bn, 'Kas fisik seimbang dengan catatan sistem.', { x: 66, y: 13, size: 13.5, wt: 'extrabold', color: '#2F4A14', lh: 140 });
    T(bn, 'Tidak ada selisih antara buku kas dan uang fisik di laci.', { x: 66, y: 33, size: 11.5, color: '#2F4A14', lh: 140 });
  } else {
    const bn2 = F(lc, 'rx-banner', ix, 135, iw, 66, { fill: grad([[0, '#FBE7DF'], [1, '#F6D5C8']], 'h'), stroke: C.terraLine, sw: 1.5, r: 16 });
    E(bn2, 'rx-bad-ic', 14, 13, 40, 40, { fill: C.terra });
    icon(bn2, 'alert', 23, 22, 22, C.white, 2.6);
    T(bn2, 'Kas fisik ' + (over ? 'lebih ' : 'kurang ') + fmt(absD) + ' dari catatan sistem.', { x: 66, y: 13, size: 13.5, wt: 'extrabold', color: C.terraInk, lh: 140 });
    T(bn2, 'Selisih akan dicatat pada berita acara penutupan shift dan wajib disertai alasan.', { x: 66, y: 33, size: 11.5, color: C.terraInk, lh: 140 });
  }
  const cp = F(lc, 'rx-comp', ix, 211, iw, 58, { fill: C.o50, stroke: C.o300, dash: [4, 3], r: 14 });
  const innerW = iw - 26, slot = (innerW - 66) / 4;
  [['MODAL AWAL', 'Rp 200.000'], ['PENJUALAN TUNAI', 'Rp 49.000'], ['KAS SISTEM', 'Rp 249.000'], ['QRIS (BANK)', 'Rp 57.000']].forEach((it, i) => {
    const sx = 13 + i * (slot + 22);
    T(cp, it[0], { x: sx, y: 14, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.48, lh: 140 });
    T(cp, it[1], { x: sx, y: 27, size: 11.5, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    if (i < 3) {
      const sep = T(cp, ['+', '=', '·'][i], { x: 0, y: 0, size: 15, wt: 'bold', color: C.o500, lh: 140 });
      sep.x = Math.round(sx + slot + 11 - sep.width / 2);
      sep.y = 22;
    }
  });
  rule(lc, ix, gh - 14 - 12 - 9, iw, C.lineSoft, 1);
  T(lc, 'VALIDASI HASH TRANSAKSI: SHA256-TP-0812-OK · TIMESTAMP: 14:02:11 WIB · PARAF: [ TERVERIFIKASI ]', { x: ix, y: gh - 14 - 12, size: 8.5, font: 'mono', color: C.ink3, ls: 0.34, lh: 140 });

  /* kanan: ringkasan rekapitulasi */
  const rc = panel(f, 'rx-right', rx0, gy, rw, gh, 22);
  const qx = 20, qw = rw - 40;
  T(rc, 'RINGKASAN REKAPITULASI', { x: qx, y: 18, ts: 'Label/Eyebrow' });
  let y = 41;
  [['Total transaksi selesai', '6 transaksi', 'n'], ['Total volume minuman', '10 cup', 'n'], ['Total omset penjualan', 'Rp 106.000', 'hl'], ['Realisasi penjualan tunai', 'Rp 49.000', 'n'], ['Realisasi penjualan QRIS', 'Rp 57.000', 'n'], ['Koreksi transaksi kasir', '1 DISETUJUI', 'n']].forEach(r => {
    if (r[2] === 'hl') {
      const hl = F(rc, 'rx-hl · ' + r[0], qx, y, qw, 42, { fill: C.o50, stroke: C.o200, r: 12 });
      T(hl, r[0], { x: 11, y: 0, h: 42, size: 12.5, wt: 'extrabold', color: C.o800, valign: 'CENTER', lh: 140 });
      T(hl, r[1], { x: qw - 11 - 170, y: 0, w: 170, h: 42, size: 14.5, wt: 'bold', color: C.o800, align: 'RIGHT', valign: 'CENTER', lh: 140 });
      y += 42;
    } else {
      T(rc, r[0], { x: qx + 2, y: y + 9, size: 12.5, color: C.ink2, lh: 140 });
      T(rc, r[1], { x: qx + qw - 2 - 170, y: y + 9, w: 170, size: 12.5, wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
      rule(rc, qx, y + 34, qw, C.line, 1, 2, 3);
      y += 35;
    }
  });
  const noteTxt = balanced
    ? 'Kas fisik sudah seimbang. Laporan siap difinalisasi ke dokumen penutupan shift.'
    : 'Terdapat selisih kas fisik sebesar ' + fmt(absD) + ' (' + (over ? 'lebih' : 'kurang') + '). Jika ada salah hitung atau uang terselip, kasir dapat menekan tombol “← Ubah Kas Fisik” sebelum melanjutkan ke finalisasi laporan akhir.';
  const mT = T(rc, noteTxt, { x: 0, y: -500, w: qw - 48, size: 11.5, lh: 150 });
  const nh = Math.max(44, mT.height + 20); mT.remove();
  const nt = F(rc, 'rx-note', qx, y + 14, qw, nh, balanced ? { fill: C.successSoft, stroke: C.o300, r: 13 } : { fill: C.amberSoft, stroke: C.amberLine, r: 13 });
  if (balanced) icon(nt, 'check', 12, Math.round(nh / 2 - 7.5), 15, '#3A611C', 2.4);
  else icon(nt, 'alert', 12, Math.round(nh / 2 - 7.5), 15, C.amberInk, 2.2);
  T(nt, noteTxt, { x: 36, y: Math.round((nh - 34) / 2), w: qw - 48, size: 11.5, lh: 150, color: balanced ? '#3A611C' : C.amberInk });
  const kbY = gh - 14 - 40, nxY = kbY - 7 - 52;
  const nx = btn2(rc, qx, nxY, qw, 52, 'Lanjut ke Laporan', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  act(nx, navTo('recap-document'));
  const kb = btn(rc, qx, kbY, qw, 40, 'Ubah Kas Fisik', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(kb, navTo('recap-cash'));
}

/* ============================================================
   SCREEN 23 — LAPORAN PENUTUPAN SHIFT (DOKUMEN RESMI)
   ============================================================ */
function sRecapDocument(f, st) {
  const xlsx = !!(st && st.xlsx);
  const ext = xlsx ? 'xlsx' : 'pdf';
  headerBar(f);
  stepbar(f, RECAP_STEPS, 5, ['SHIFT PAGI · 08:00–16:00', 'DOKUMEN RESMI']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'DOKUMEN RESMI TUTUP BUKU · ARC-SHFT-20241024',
    [{ t: 'Laporan penutupan shift · ' }, { t: 'Tuan Pucok', wt: 'italic', color: C.o600 }],
    'Dokumen final rekapitulasi penjualan, rekonsiliasi kas, dan peringatan stok untuk diarsipkan serta dikunci ke server pusat.',
    [{ label: 'ARC-SHFT-20241024', mono: true }, { label: 'SIAP DIKUNCI', variant: 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 763, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;

  /* kiri: kertas laporan */
  const lc = F(f, 'doc-paper', cx0, gy, lw, gh, { fill: grad([[0, C.card], [1, '#FAF9F0']], 'v'), stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 22, iw = lw - 44;
  const lg = F(lc, 'doc-logo', ix, 16, 38, 38, { fill: C.o800, r: 11 });
  T(lg, 'TP', { x: 0, y: 0, w: 38, h: 38, size: 13, wt: 'extrabold', color: C.cream, ls: 0.3, align: 'CENTER', valign: 'CENTER', lh: 120 });
  T(lc, 'TUAN PUCOK', { x: ix + 48, y: 17, size: 16, wt: 'extrabold', color: C.ink, ls: 0.96, lh: 120 });
  T(lc, 'SPESIALIS JUS & KOCOK BUAH · LOWOKWARU 02 — MALANG', { x: ix + 48, y: 37, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.56, lh: 140 });
  const dr = pill(lc, 0, 21, 'DOKUMEN RESMI', { variant: 'dark', mono: true });
  dr.x = ix + iw - dr.width;
  R(lc, 'dp-head-line', ix, 64, iw, 2, { fill: C.o800 });
  T(lc, 'LAPORAN PENUTUPAN SHIFT', { x: ix, y: 76, size: 25, font: 'serif', wt: 'semibold', color: C.ink, ls: 0.25, lh: 115 });
  richT(lc, {
    x: ix, y: 110, size: 9, lh: 140, font: 'mono', wt: 'regular', color: C.ink2, ls: 0.18,
    segs: [{ t: 'WAKTU PENCETAKAN / KUNCI: ', font: 'mono', wt: 'regular', color: C.ink2 }, { t: '24 Oktober 2024 · 16:05 WIB', font: 'mono', wt: 'bold', color: C.ink }],
  });
  richT(lc, {
    x: ix, y: 124, size: 9, lh: 140, font: 'mono', wt: 'regular', color: C.ink2, ls: 0.18,
    segs: [{ t: 'UNIT OPERASIONAL / PETUGAS: ', font: 'mono', wt: 'regular', color: C.ink2 }, { t: 'Tuan Pucok Lowokwaru 02 · Kasir: Siti (Kasir #01)', font: 'mono', wt: 'bold', color: C.ink }],
  });
  const sec = (n, label, y) => {
    const b = F(lc, 'sec-num-' + n, ix, y, 19, 19, { fill: C.o700, r: 6 });
    T(b, String(n), { x: 0, y: 0, w: 19, h: 19, size: 9.5, font: 'mono', wt: 'bold', color: C.white, align: 'CENTER', valign: 'CENTER', lh: 120 });
    T(lc, label, { x: ix + 27, y: y + 3, size: 9.5, font: 'mono', wt: 'bold', color: C.o800, ls: 0.76, lh: 140 });
  };
  const dpRow = (box, y, h, label, value, o) => {
    o = o || {};
    if (o.bg) R(box, 'row-bg', 0, y, iw, h, { fill: o.bg });
    T(box, label, { x: 12, y: y, h: h, size: o.hl ? 11.5 : 11.5, wt: o.hl ? 'extrabold' : 'regular', color: o.hl ? C.o800 : C.ink2, valign: 'CENTER', lh: 140 });
    T(box, value, { x: iw - 12 - 220, y: y, w: 220, h: h, size: o.vs || 11.5, font: 'mono', wt: 'bold', color: o.color || C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
  };

  /* bagian 1 */
  sec(1, 'RINGKASAN REKAPITULASI OMZET', 146);
  const b1 = F(lc, 'dp-sec1', ix, 170, iw, 152, { stroke: C.line, r: 12, clip: true });
  dpRow(b1, 0, 30, 'Total Transaksi Struk', '', {});
  const r6 = T(b1, '6 Struk', { x: 0, y: 0, h: 30, size: 11.5, wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
  const r10 = T(b1, ' / 10 Cup Terjual', { x: 0, y: 0, h: 30, size: 10, color: C.ink3, valign: 'CENTER', lh: 140 });
  const r6w = r6.width + r10.width;
  r6.x = iw - 12 - r6w; r10.x = r6.x + r6.width;
  rule(b1, 0, 30, iw, C.lineSoft, 1);
  dpRow(b1, 30, 30, 'Metode Pembayaran — TUNAI', 'Rp 49.000', {});
  rule(b1, 0, 60, iw, C.lineSoft, 1);
  dpRow(b1, 60, 30, 'Metode Pembayaran — NON-TUNAI (QRIS)', 'Rp 57.000', {});
  dpRow(b1, 90, 32, 'TOTAL OMZET BRUTO', 'Rp 106.000', { bg: C.o50, hl: true, vs: 13 });
  rule(b1, 0, 122, iw, C.lineSoft, 1);
  dpRow(b1, 122, 30, 'Catatan Koreksi Transaksi', '1 KOREKSI DISETUJUI', { vs: 10.5 });

  /* bagian 2 */
  sec(2, 'REKONSILIASI KAS LACI', 334);
  const b2 = F(lc, 'dp-sec2', ix, 358, iw, 122, { stroke: C.line, r: 12, clip: true });
  dpRow(b2, 0, 30, 'Modal Awal', 'Rp 200.000', {});
  rule(b2, 0, 30, iw, C.lineSoft, 1);
  dpRow(b2, 30, 30, 'Sistem Masuk (Kas Tunai Sistem)', 'Rp 249.000', {});
  rule(b2, 0, 60, iw, C.lineSoft, 1);
  dpRow(b2, 60, 30, 'Fisik Nyata (Hitung Laci)', 'Rp 249.000', {});
  dpRow(b2, 90, 32, 'STATUS AKHIR', '✓ SEIMBANG · Rp 0', { bg: '#EDF3DA', hl: true, vs: 12.5, color: '#3A611C' });

  /* bagian 3 */
  sec(3, 'PERINGATAN LOGISTIK & BAHAN BAKU MENIPIS', 492);
  const safe = F(lc, 'dp-safe', ix, 516, iw, 38, { fill: C.successSoft, stroke: C.o300, r: 11 });
  icon(safe, 'check', 11, 11, 16, '#3A611C', 2.4);
  T(safe, 'Semua bahan baku berada di atas batas minimum ✓', { x: 35, y: 0, w: iw - 45, h: 38, size: 11.5, wt: 'semibold', color: '#3A611C', valign: 'CENTER', lh: 140 });
  rule(lc, ix, gh - 14 - 16 - 8, iw, C.line, 1, 4, 3);
  T(lc, 'DOKUMEN DIHASILKAN OTOMATIS OLEH SISTEM POS KASIR TUAN PUCOK · REG-01 · @tuanpucok.malang', { x: ix, y: gh - 14 - 16, w: iw, size: 7.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.45, align: 'CENTER', lh: 140 });

  /* kanan: pengaturan arsip & disposisi */
  const rc = panel(f, 'doc-right', rx0, gy, rw, gh, 22);
  const qx = 20, qw = rw - 40;
  T(rc, 'PENGATURAN ARSIP & DISPOSISI', { x: qx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'NAMA BERKAS LAPORAN [AUTO-GENERATED]', { x: qx, y: 42, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const df = F(rc, 'doc-file', qx, 59, qw, 40, { fill: C.o50, stroke: C.o300, sw: 1.5, r: 12, dash: [5, 4] });
  icon(df, 'receipt', 12, 12.5, 15, C.o600, 2);
  T(df, 'Laporan_Shift_Pagi_24102024_Siti.' + ext, { x: 35, y: 0, w: qw - 45, h: 40, size: 11.5, font: 'mono', wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
  T(rc, 'FORMAT DOKUMEN', { x: qx, y: 112, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const fw2 = (qw - 8) / 2;
  const fmtCard = (x, kind, sel) => {
    const isPdf = kind === 'PDF';
    const cf2 = F(rc, 'fmt · ' + kind + (sel ? ' (dipilih)' : ''), x, 129, fw2, 88, sel
      ? { fill: C.o50, stroke: C.o600, sw: 1.5, r: 13, shadow: [sh(0, 0, 0, C.o400, 0.35, 3)] }
      : { fill: C.card, stroke: C.line, r: 13 });
    const ic = F(cf2, 'fmt-ic', 11, 9, 32, 32, { fill: sel ? C.o700 : C.o100, r: 10 });
    icon(ic, isPdf ? 'receipt' : 'grid', 6.5, 6.5, 19, sel ? C.cream : C.o700, 2);
    T(cf2, kind, { x: 11, y: 45, size: 12.5, wt: 'extrabold', color: C.ink, lh: 140 });
    T(cf2, isPdf ? 'DOKUMEN PDF RESMI (.PDF)' : 'SPREADSHEET EXCEL (.XLSX)', { x: 11, y: 64, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.32, lh: 140 });
    if (!sel) act(cf2, chg('recap-document', isPdf ? 'pdf' : 'xlsx'));
  };
  fmtCard(qx, 'PDF', !xlsx);
  fmtCard(qx + fw2 + 8, 'XLSX', xlsx);
  T(rc, 'CATATAN TAMBAHAN SHIFT (OPSIONAL)', { x: qx, y: 229, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const ta = F(rc, 'doc-note-input', qx, 246, qw, 66, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(ta, 'Contoh: shift berjalan lancar, stok buah segar diterima pagi ini…', { x: 12, y: 10, w: qw - 24, size: 12.5, color: C.ink3, lh: 150 });
  const integ = F(rc, 'doc-integrity', qx, 324, qw, 54, { fill: C.o50, stroke: C.o200, r: 13 });
  icon(integ, 'lock', 12, 13, 15, C.o600, 2.1);
  T(integ, 'Laporan telah ditinjau bersama kasir & siap dikunci secara permanen di server terminal.', { x: 36, y: 11, w: qw - 48, size: 10.5, color: C.ink2, lh: 150 });
  const kbY = gh - 14 - 40, svY = kbY - 7 - 52, stY = svY - 9 - 13;
  T(rc, 'STATUS PENYIMPANAN', { x: qx, y: stY, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const svT = T(rc, 'LOKAL & AWAN', { x: 0, y: stY, size: 8.5, font: 'mono', wt: 'bold', color: C.o700, ls: 0.68, lh: 140 });
  svT.x = qx + qw - svT.width;
  const svB = btn(rc, qx, svY, qw, 52, 'Kunci & Simpan Laporan', { variant: 'olive', size: 'xl', icon: 'lock', iconSide: 'left' });
  act(svB, navTo(xlsx ? 'recap-done-xlsx' : 'recap-done'));
  const kb = btn(rc, qx, kbY, qw, 40, 'Kembali ke Rekonsiliasi', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(kb, navTo('recap-reconcile'));
}

/* ============================================================
   SCREEN 24 — LAPORAN TERSIMPAN (SHIFT DITUTUP)
   ============================================================ */
function sRecapDone(f, ext) {
  const file = 'Laporan_Shift_Pagi_24102024_Siti.' + (ext || 'pdf');
  headerBar(f);
  stepbar(f, RECAP_STEPS, 6, [{ label: 'SHIFT DITUTUP', variant: 'olive', dot: true }, { label: 'LAPORAN TERKIRIM', mono: true }]);
  const regionY = 138, regionH = 868;
  glow(f, 683, regionY + regionH / 2, 600, 380, C.o400, 0.24);
  const cw = 860, mid = cw / 2;
  const card = F(f, 'Done card', Math.round((W - cw) / 2), regionY, cw, 100, { fill: grad([[0, C.card], [1, '#F7F8EC']], 'v'), stroke: C.line, r: 30, clip: true, shadow: [sh(0, 26, 60, '#2B3321', 0.16)] });
  let y = 32;
  E(card, 'done-ic ring', mid - 50, y - 10, 100, 100, { fill: C.o400, opacity: 0.16 });
  const ok = F(card, 'done-ic', mid - 40, y, 80, 80, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 16, 34, C.o700, 0.35)] });
  icon(ok, 'check', 21, 21, 38, C.white, 2.6);
  y += 80 + 5 + 2;
  T(card, 'SINKRONISASI SELESAI · SHIFT RESMI DITUTUP', { x: 50, y: y, w: 760, size: 10, font: 'mono', wt: 'bold', color: C.o600, ls: 1.3, align: 'CENTER', lh: 140 });
  y += 14 + 8;
  const disp = richT(card, {
    x: 50, y: y, w: 760, size: 48, lh: 103, ls: -1.05, align: 'CENTER', font: 'serif', wt: 'semibold', color: C.ink,
    segs: [{ t: 'Laporan berhasil ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'disimpan!', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  y += disp.height + 8;
  const lead = T(card, 'Rekapitulasi penjualan shift pagi (08:00 – 16:00) telah dikunci secara permanen dan disinkronkan ke sistem cloud pusat Tuan Pucok.', { x: mid - 320, y: y, w: 640, size: 15, color: C.ink2, lh: 155, align: 'CENTER' });
  y += lead.height + 12;
  const s2 = F(card, 'done-strip2', 50, y, 760, 118, { fill: C.card, stroke: C.line, r: 16 });
  [[0, 0, 'ID LAPORAN', 'RKP-20241024-S1-001', true], [1, 0, 'WAKTU SIMPAN', '24 Okt 2024 · 16:08:42 WIB', true], [0, 1, 'FILE TERBITAN', file, true], [1, 1, 'STATUS TRANSMISI', '100% SUKSES TERKIRIM KE OWNER', false]].forEach(c => {
    const cx = c[0] * 380 + 15, ry = c[1] * 59;
    T(s2, c[2], { x: cx, y: ry + 11, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
    T(s2, c[3], { x: cx, y: ry + 25, size: 12, font: c[4] ? 'mono' : 'ui', wt: 'bold', color: C.ink, lh: 140 });
  });
  R(s2, 'v-div1', 380, 11, 1, 37, { fill: C.lineSoft });
  R(s2, 'v-div2', 380, 70, 1, 37, { fill: C.lineSoft });
  R(s2, 'h-div', 15, 59, 730, 1, { fill: C.lineSoft });
  y += 118 + 10;
  const s3 = F(card, 'done-strip3', 50, y, 760, 55, { fill: C.card, stroke: C.line, r: 16 });
  [['TOTAL PENDAPATAN', 'Rp 106.000'], ['TOTAL TRANSAKSI', '6 Struk · 10 Cup'], ['STATUS SELISIH', 'Rp 0 (SEIMBANG)']].forEach((c, i) => {
    const x0 = Math.round(i * (760 / 3));
    if (i) R(s3, 'divider', x0, 11, 1, 33, { fill: C.lineSoft });
    T(s3, c[0], { x: x0 + 15, y: 11, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
    T(s3, c[1], { x: x0 + 15, y: 25.6, size: 12, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
  });
  y += 55 + 10;
  const note = T(card, 'Laporan dapat ditinjau dan dicetak ulang kapan saja melalui menu riwayat rekapitulasi pada portal analitik owner maupun terminal cabang.', { x: 120, y: y, w: 620, size: 11.5, color: C.ink3, lh: 150, align: 'CENTER' });
  y += note.height + 12;
  const bb = btn2(card, 0, y, null, 48, 'Kembali ke Beranda', { variant: 'olive', size: 'xl', icon: 'home', iconSide: 'left', iconRight: 'arrow-right' });
  bb.x = Math.round(mid - bb.width / 2);
  act(bb, navTo('home'));
  y += 48 + 10;
  const sgT = T(card, 'ARC-SHFT-20241024 · LAPORAN TERKUNCI PERMANEN · CLOUD POS TUAN PUCOK', { x: 0, y: y + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const sgW = 18 + sgT.width, sgX = Math.round(mid - sgW / 2);
  icon(card, 'lock', sgX, y, 12, C.ink3, 2.1);
  sgT.x = sgX + 18;
  y += 12 + 24;
  card.resize(cw, y);
  card.x = Math.round((W - cw) / 2);
  card.y = Math.round(regionY + (regionH - y) / 2);
}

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
