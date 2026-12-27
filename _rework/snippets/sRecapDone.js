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
