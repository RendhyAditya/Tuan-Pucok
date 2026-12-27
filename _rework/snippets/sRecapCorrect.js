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
