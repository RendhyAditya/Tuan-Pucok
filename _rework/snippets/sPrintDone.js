function buildThermal(f, x, y, w, pay) {
  pay = pay || {};
  const bk = bsk(pay.basket || 'c');
  const method = pay.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  const paid = typeof pay.paid === 'number' ? pay.paid : bk.total;
  const change = typeof pay.change === 'number' ? pay.change : 0;
  const th = F(f, 'Thermal 58mm', x, y, w, 100, { fill: '#FFFEF9', stroke: C.line, r: 14, shadow: [sh(0, 14, 30, '#2B3321', 0.14)] });
  const padX = 16, iw = w - padX * 2, mid = w / 2, rx = padX + iw;
  let cy = 16;
  const ctr = (str, o) => {
    const t = T(th, str, Object.assign({ x: 0, y: cy, lh: 140 }, o));
    t.x = mid - t.width / 2;
    cy += t.height + (o.gap == null ? 2 : o.gap);
    return t;
  };
  ctr('=== TUAN PUCOK ===', { size: 14, font: 'mono', wt: 'bold', color: '#222222', ls: 1.12, gap: 5 });
  ctr('SPESIALIS JUS & KOCOK BUAH', { size: 10, wt: 'bold', color: '#222222', ls: 0.4, gap: 4 });
  ctr('Outlet Lowokwaru 02 - Malang', { size: 9, font: 'mono', color: '#444444', gap: 2 });
  ctr('Jl. Soekarno Hatta No. 44, Malang', { size: 9, font: 'mono', color: '#444444', gap: 0 });
  const dash = g => { cy += g; rule(th, padX, cy, iw, '#C9C6B6', 1.5, 4, 3); cy += 1.5 + g; };
  const row = (l, r, o) => {
    o = o || {};
    const sz = o.size || 9, wt = o.wt || 'regular', col = o.color || '#333333', gap = o.gap == null ? 3.2 : o.gap;
    T(th, l, { x: padX, y: cy, size: sz, font: 'mono', wt: wt, color: col, lh: 140 });
    T(th, r, { x: rx - 150, y: cy, w: 150, size: sz, font: 'mono', wt: o.rwt || wt, color: col, align: 'RIGHT', lh: 140 });
    cy += Math.ceil(sz * 1.4) + gap;
  };
  dash(8);
  row('No: #TP-0824', '14:32 WIB');
  row('Kasir: Siti (Reg-01)', 'Tgl: 24/10/24');
  row('Jenis: Takeaway', 'Shift: Pagi', { gap: 0 });
  dash(8);
  bk.lines.map(l => [
    l.qty + '× ', l.name, fmt(l.unit * l.qty),
    l.sizeUp + ' · ' + (l.tops.length ? l.tops.map(t => '+' + t).join('') : 'TANPA TOPING TAMBAHAN'),
  ]).forEach(it => {
    cy += 3;
    richT(th, {
      x: padX, y: cy, size: 11, lh: 140, wt: 'bold', color: '#222222', font: 'ui',
      segs: [{ t: it[0], font: 'mono', wt: 'bold', color: '#222222' }, { t: it[1], font: 'ui', wt: 'bold', color: '#222222' }],
    });
    T(th, it[2], { x: rx - 80, y: cy, w: 80, size: 11, font: 'mono', color: '#222222', align: 'RIGHT', lh: 140 });
    cy += 16 + 2;
    T(th, it[3], { x: padX, y: cy, size: 8.5, font: 'mono', color: '#555555', lh: 140 });
    cy += 12 + 3;
  });
  dash(8);
  row('Subtotal Item (' + bk.cups + ')', fmt(bk.total), { size: 10, gap: 5 });
  row('Pajak Restoran PB1 (0%)', 'Rp 0', { size: 10, gap: 5 });
  row('Diskon Promosi', '−Rp 0', { size: 10, gap: 0 });
  dash(8);
  row('Total Tagihan:', fmt(bk.total), { size: 12.5, wt: 'bold', color: '#111111', gap: 5 });
  row('Metode Pembayaran:', method, { size: 10, rwt: 'bold', gap: 5 });
  row('Bayar Diterima:', fmt(paid), { size: 10, gap: 5 });
  row('KEMBALIAN:', fmt(change), { size: 12, wt: 'bold', color: '#111111', gap: 0 });
  dash(8);
  ctr('Terima kasih atas kunjungan Anda!', { size: 10.5, wt: 'extrabold', color: '#222222', gap: 3 });
  ctr('Simpan struk ini sebagai bukti pembayaran sah.', { size: 9.5, color: '#333333', gap: 2 });
  ctr('Instagram: @tuanpucok.malang', { size: 9.5, color: '#333333', gap: 0 });
  cy += 8;
  let bd = '';
  for (let bx = 0; bx + 14 <= 186; bx += 17) {
    [[0, 2], [4, 5], [8, 11], [13, 14]].forEach(a => { const bw = a[1] - a[0]; bd += 'M' + (bx + a[0]) + ' 0h' + bw + 'v28h' + (-bw) + 'Z'; });
  }
  fillPath(th, 'barcode', padX + (iw - 186) / 2, cy, bd, '#111111');
  cy += 28 + 5;
  ctr('TRX*20241024*0824*58', { size: 8, font: 'mono', color: '#333333', ls: 0.64, gap: 0 });
  cy += 10;
  th.resize(w, cy);
  return th;
}

function sPrint(f, pay) {
  pay = pay || {};
  const bk = bsk(pay.basket || 'c');
  const method = pay.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  pay = { basket: bk.key, method: method, paid: typeof pay.paid === 'number' ? pay.paid : bk.total, change: typeof pay.change === 'number' ? pay.change : 0 };
  headerBar(f);
  stepbar(f, SALES_STEPS, 6, ['ORDER #TP-0824', { label: 'LUNAS · ' + pay.method, variant: 'olive', dot: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  T(f, 'FASE 7/8 · TRANSAKSI #TP-0824', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  T(f, 'Cetak struk & nota transaksi', { x: cx0, y: cy0 + 20, ts: 'Display/H1 36' });
  const headH = 58.9;
  const hp = F(f, 'Head right', 0, cy0 + 16, 400, 28, {});
  const q1 = pill(hp, 0, 0, 'BT-PRINTER: CONNECTED', { variant: 'olive', dot: true });
  const q2 = pill(hp, q1.width + 8, 0, 'EPSON-58MM', { mono: true });
  hp.resize(q2.x + q2.width, 28); hp.x = cx0 + cw - hp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 876, rw = cw - 16 - lw; // 416
  /* ---------- kiri ---------- */
  const lc = F(f, 'Print left', cx0, gy, lw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 22, iw = lw - 44; // 832
  let y = 18;
  // pl-top
  const okIc = F(lc, 'pl-ic', ix, y, 58, 58, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 8, 18, C.o700, 0.3)] });
  icon(okIc, 'check', 12, 12, 34, C.white, 2.6);
  const colX = ix + 58 + 14;
  pill(lc, colX, y, 'TRANSAKSI BERHASIL', { variant: 'olive-solid', mono: true });
  T(lc, 'Pembayaran berhasil diterima.', { x: colX, y: y + 32, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.43, lh: 108 });
  T(lc, pay.method === 'QRIS' ? 'Sistem mencatat pembayaran non-tunai QRIS pada buku kasir Reg-01.' : 'Sistem mencatat kas masuk otomatis pada buku kasir Reg-01.', { x: colX, y: y + 68, size: 12.5, color: C.ink2, lh: 140 });
  y += 85 + 10;
  // pl-total
  const pt = F(lc, 'pl-total', ix, y, iw, 152, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 20, clip: true });
  T(pt, 'TOTAL TAGIHAN FINAL', { x: 18, y: 17, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.99, lh: 140 });
  const ptPill = pill(pt, 0, 10, pay.method, { variant: 'cream', mono: false });
  ptPill.x = iw - 18 - ptPill.width;
  T(pt, fmt(bk.total), { x: 18, y: 40, size: 44, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.88, lh: 110 });
  R(pt, 'divider', 18, 98.4, iw - 36, 1, { fill: solid(C.o300, 0.2) });
  const cw3 = (iw - 36) / 3;
  [['Metode pembayaran', pay.method === 'QRIS' ? 'NON-TUNAI (QRIS)' : 'TUNAI (CASH)'], ['Dibayar / diterima', fmt(pay.paid)], ['Kembalian', fmt(pay.change)]].forEach((c, i) => {
    T(pt, c[0], { x: 18 + i * cw3, y: 108.4, size: 9.5, color: C.cream, opacity: 0.6, lh: 140 });
    T(pt, c[1], { x: 18 + i * cw3, y: 123.7, size: 12.5, wt: 'bold', color: C.cream, lh: 140 });
  });
  y += 152 + 10;
  // pl-printer
  const pp = F(lc, 'pl-printer', ix, y, iw, 70, { fill: C.o50, stroke: C.o200, r: 16 });
  const ppIc = F(pp, 'pp-ic', 13, 15, 40, 40, { fill: C.o700, r: 12 });
  icon(ppIc, 'printer', 9, 9, 22, C.cream, 1.9);
  T(pp, 'Sistem sedang mencetak struk & nota…', { x: 65, y: 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
  const meter = F(pp, 'meter', 65, 34.5, 420, 6, { fill: C.o100, r: 99 });
  F(meter, 'bar', 0, 0, 420 * 0.38, 6, { fill: C.o500, r: 99 });
  T(pp, '38%', { x: iw - 13 - 60, y: 27, w: 60, size: 11, font: 'mono', wt: 'bold', color: C.o700, align: 'RIGHT', lh: 140 });
  T(pp, 'Koneksi printer thermal 58mm via bluetooth aktif.', { x: 65, y: 45.5, size: 9, font: 'mono', color: C.ink3, lh: 140 });
  y += 70 + 10;
  // pl-actions
  const aw = (iw - 8) / 2;
  btn(lc, ix, y, aw, 40, 'Cetak Ulang Struk', { variant: 'oliveOutline', size: 'md', icon: 'printer', iconSide: 'left' });
  btn(lc, ix + aw + 8, y, aw, 40, 'Kirim WhatsApp', { variant: 'oliveOutline', size: 'md', icon: 'chat', iconSide: 'left' });
  y += 40 + 10;
  const fin = btn(lc, ix, y, iw, 52, 'Selesai & Tutup Transaksi', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  act(fin, navTo('done-' + bk.total + '-' + pay.method));
  // pl-foot
  const footY = 18 + (gh - 30) - 11.9;
  T(lc, 'SPOOLER ID: PRN-EPS-09412', { x: ix, y: footY, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  T(lc, 'BUKTI TRANSAKSI OTOMATIS TERSIMPAN', { x: ix + iw - 300, y: footY, w: 300, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, align: 'RIGHT', lh: 140 });

  /* ---------- kanan: pratinjau termal ---------- */
  const rx0 = cx0 + lw + 16; // 920
  T(f, 'PRATINJAU STRUK THERMAL 58MM · CETAK FISIK', { x: rx0, y: gy, w: rw, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.81, align: 'CENTER', lh: 140 });
  const thX = rx0 + (rw - 300) / 2, thY = gy + 12.6 + 8;
  const thF = buildThermal(f, thX, thY, 300, pay);
  const noteY = thY + thF.height + 8;
  const ntT = T(f, 'PRN-EPS-09412 · 1 LEMBAR · COPY KASIR', { x: 0, y: noteY + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const totW = 13 + 6 + ntT.width;
  const nx = rx0 + (rw - totW) / 2;
  icon(f, 'printer', nx, noteY, 13, C.ink3, 2.1);
  ntT.x = nx + 19;
}

function sDone(f, st) {
  st = st || {};
  const method = st.method === 'QRIS' ? 'QRIS' : 'TUNAI';
  const total = typeof st.total === 'number' ? st.total : 40000;
  headerBar(f);
  stepbar(f, SALES_STEPS, 6, [{ label: 'TRANSAKSI SELESAI', variant: 'olive', dot: true }, 'ORDER #TP-0824']);
  const regionY = 138, regionH = 868;
  glow(f, 683, regionY + regionH / 2, 600, 380, C.o400, 0.24);

  const cw = 860, mid = cw / 2;
  const card = F(f, 'Done card', Math.round((W - cw) / 2), regionY, cw, 100, { fill: grad([[0, C.card], [1, '#F7F8EC']], 'v'), stroke: C.line, r: 30, clip: true, shadow: [sh(0, 26, 60, '#2B3321', 0.16)] });
  let y = 32;
  // ikon
  E(card, 'done-ic ring', mid - 50, y - 10, 100, 100, { fill: C.o400, opacity: 0.16 });
  const ok = F(card, 'done-ic', mid - 40, y, 80, 80, { fill: grad([[0, C.o500], [1, C.o700]], 'd2'), r: 999, shadow: [sh(0, 16, 34, C.o700, 0.35)] });
  icon(ok, 'check', 21, 21, 38, C.white, 2.6);
  y += 80 + 5 + 2;
  // eyebrow
  T(card, 'STATUS AKHIR SISTEM · TRX-007', { x: 50, y: y, w: 760, size: 10, font: 'mono', wt: 'bold', color: C.o600, ls: 1.3, align: 'CENTER', lh: 140 });
  y += 14 + 8;
  // display
  const disp = richT(card, {
    x: 50, y: y, w: 760, size: 48, lh: 103, ls: -1.05, align: 'CENTER', color: C.ink, font: 'serif', wt: 'semibold',
    segs: [{ t: 'Transaksi ', font: 'serif', wt: 'semibold', color: C.ink }, { t: 'selesai.', font: 'serif', wt: 'italic', color: C.o600 }],
  });
  y += disp.height + 8;
  // lead
  const lead = T(card, method === 'QRIS'
    ? 'Pembayaran QRIS telah terverifikasi lunas dan seluruh tahapan SOP input penjualan tuntas dicatat dalam buku kas harian Tuan Pucok.'
    : 'Seluruh tahapan SOP input penjualan telah tuntas dicatat dalam buku kas harian Tuan Pucok. Laci kasir otomatis terkunci kembali.', { x: mid - 320, y: y, w: 640, size: 15, color: C.ink2, lh: 155, align: 'CENTER' });
  y += lead.height + 12 + 10;
  // strip
  const strip = F(card, 'done-strip', 50, y, 760, 55, { fill: C.card, stroke: C.line, r: 16 });
  const cells = [
    { l: 'ID BILL', v: 'TP-20241024-007', mono: true },
    { l: 'STATUS PEMBAYARAN', v: 'LUNAS [' + method + ']' },
    { l: 'TOTAL TAGIHAN', v: fmt(total), mono: true },
    { l: 'WAKTU INPUT', v: '14:32 WIB · TAKEAWAY', mono: true },
  ];
  cells.forEach((c, i) => {
    const x0 = i * 190;
    if (i) R(strip, 'divider', x0, 11, 1, 33, { fill: C.lineSoft });
    T(strip, c.l, { x: x0 + 15, y: 11, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, lh: 140 });
    if (i === 1) {
      richT(strip, {
        x: x0 + 15, y: 24.2, size: 12, lh: 140, wt: 'bold', color: C.ink, font: 'ui',
        segs: [{ t: 'LUNAS ', font: 'ui', wt: 'bold', color: C.ink }, { t: '[' + method + ']', font: 'ui', wt: 'bold', color: C.o600 }],
      });
    } else {
      T(strip, c.v, { x: x0 + 15, y: c.mono ? 25.6 : 24.2, size: 12, font: c.mono ? 'mono' : 'ui', wt: 'bold', color: C.ink, lh: 140 });
    }
  });
  y += 55 + 10;
  // aksi
  const b1 = btn(card, 0, 0, null, 48, 'Pesanan Baru', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
  const b2 = btn(card, 0, 0, null, 44, 'Lihat Rekap Shift', { variant: 'ghost', size: 'lg', icon: 'chart', iconSide: 'left' });
  const b3 = btn(card, 0, 0, null, 44, 'Beranda', { variant: 'ghost', size: 'lg', icon: 'home', iconSide: 'left' });
  const totW = b1.width + b2.width + b3.width + 20;
  let ax = Math.round(mid - totW / 2);
  b1.x = ax; b1.y = y; ax += b1.width + 10;
  b2.x = ax; b2.y = y + 2; ax += b2.width + 10;
  b3.x = ax; b3.y = y + 2;
  act(b1, navTo('welcome'));
  act(b2, navTo('recap-report'));
  act(b3, navTo('home'));
  y += 48 + 10;
  // sign
  const sgT = T(card, 'SESI KASIR SITI · REG-01 · SHIFT PAGI · ONLINE', { x: 0, y: y + 0.5, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const sgW = 12 + 6 + sgT.width;
  const sgX = Math.round(mid - sgW / 2);
  icon(card, 'lock', sgX, y, 12, C.ink3, 2.1);
  sgT.x = sgX + 18;
  y += 12 + 24;

  card.resize(cw, y);
  card.x = Math.round((W - cw) / 2);
  card.y = Math.round(regionY + (regionH - y) / 2);
}
