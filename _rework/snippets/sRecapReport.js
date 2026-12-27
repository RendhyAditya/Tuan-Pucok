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
