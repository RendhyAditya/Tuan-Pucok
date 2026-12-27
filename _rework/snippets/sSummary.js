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
