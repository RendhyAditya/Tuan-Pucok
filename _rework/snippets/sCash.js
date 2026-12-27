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
