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
