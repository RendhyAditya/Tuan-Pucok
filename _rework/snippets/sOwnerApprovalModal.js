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
