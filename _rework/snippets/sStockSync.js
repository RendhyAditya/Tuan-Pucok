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
