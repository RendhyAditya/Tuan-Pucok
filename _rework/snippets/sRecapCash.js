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
