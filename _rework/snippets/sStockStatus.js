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
