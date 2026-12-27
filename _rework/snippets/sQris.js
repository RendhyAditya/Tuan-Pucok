function sQris(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const verifying = !!st.verifying;
  headerBar(f);
  stepbar(f, SALES_STEPS, 5, ['ORDER #TP-0824', verifying ? { label: 'MEMVERIFIKASI PEMBAYARAN', variant: 'olive', dot: true } : { label: 'MENUNGGU PEMBAYARAN', variant: 'amber', dot: true }]);
  const gy = 138, gh = 868;

  /* ---------- kiri: kartu QR gelap ---------- */
  const qc = F(f, 'QRIS code card', 28, gy, 520, gh, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 26, clip: true, shadow: [sh(0, 18, 40, C.o950, 0.3)] });
  glow(qc, 405.6, 0, 420, 260, C.o400, 0.3);
  // top row
  const logo = F(qc, 'qr-logo', 22, 18, 70, 32, { fill: C.cream, r: 10 });
  const logoT = T(logo, 'QRIS', { x: 9, y: 6, size: 14, wt: 'extrabold', color: C.o900, ls: 0.56, lh: 140 });
  logo.resize(9 + logoT.width + 9, 6 + logoT.height + 6);
  T(qc, 'ASPI / BI', { x: 22 + logo.width + 12, y: 19, size: 11, font: 'mono', wt: 'bold', color: C.cream, lh: 140 });
  T(qc, 'TUAN PUCOK · LOWOKWARU 02', { x: 22 + logo.width + 12, y: 36, size: 8, font: 'mono', color: C.o300, lh: 140 });
  T(qc, 'NMID: ID102003928174', { x: 520 - 22 - 230, y: 19, w: 230, size: 10, font: 'mono', wt: 'bold', color: C.cream, align: 'RIGHT', lh: 140 });
  T(qc, 'A01 - REV.2 · TERMINAL-01', { x: 520 - 22 - 230, y: 36, w: 230, size: 8, font: 'mono', color: C.o300, align: 'RIGHT', lh: 140 });

  // tile QR
  const tile = F(qc, 'qr-tile', 74, 238, 372, 372, { fill: C.white, r: 20, shadow: [sh(0, 12, 30, '#000000', 0.25)] });
  const cell = 344 / 264 * 8;
  const gx = 14 + 2 * cell, gyq = 14 + 2 * cell;
  let seed = 20241024;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const n = 29, dark = [];
  for (let r = 0; r < n; r++) {
    dark.push([]);
    for (let c = 0; c < n; c++) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c >= 22) || (r >= 22 && c < 8);
      let on;
      if (inFinder) on = false;
      else if (r === 6 || c === 6) on = ((r + c) % 2 === 0);
      else on = rnd() > 0.52;
      if (r >= 11 && r <= 17 && c >= 11 && c <= 17) on = false;
      dark[r].push(on);
    }
  }
  const rd = v => Math.round(v * 100) / 100;
  let minC = n, maxC = -1, minR = n, maxR = -1;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (dark[r][c]) { if (c < minC) minC = c; if (c > maxC) maxC = c; if (r < minR) minR = r; if (r > maxR) maxR = r; }
  let qd = '';
  for (let r = minR; r <= maxR; r++) {
    let c = 0;
    while (c < n) {
      if (!dark[r][c]) { c++; continue; }
      let c2 = c; while (c2 < n && dark[r][c2]) c2++;
      const px = rd((c - minC) * cell), py = rd((r - minR) * cell), pw = rd((c2 - c) * cell), ph = rd(cell);
      qd += 'M' + px + ' ' + py + 'h' + pw + 'v' + ph + 'h' + (-pw) + 'Z';
      c = c2;
    }
  }
  fillPath(tile, 'qr-modules', gx + minC * cell, gyq + minR * cell, qd, C.o950);
  [[0, 0], [22, 0], [0, 22]].forEach(p => {
    const fx = gx + p[0] * cell, fy = gyq + p[1] * cell;
    F(tile, 'finder', fx, fy, 7 * cell, 7 * cell, { fill: C.o950, r: cell * 1.4 });
    F(tile, 'finder-mid', fx + cell, fy + cell, 5 * cell, 5 * cell, { fill: C.white, r: cell * 0.8 });
    F(tile, 'finder-core', fx + 2 * cell, fy + 2 * cell, 3 * cell, 3 * cell, { fill: C.o950, r: cell * 0.7 });
  });
  F(tile, 'qr-center-bg', 153, 153, 66, 66, { fill: C.white, r: 19 });
  const tpc = F(tile, 'qr-center', 158, 158, 56, 56, { fill: C.o800, r: 14 });
  T(tpc, 'TP', { x: 0, y: 0, w: 56, h: 56, size: 16, wt: 'extrabold', color: C.cream, ls: 0.32, align: 'CENTER', valign: 'CENTER', lh: 120 });
  strokePath(tile, 'qr-corner tl', 6, 6, 'M0 20L0 8C0 3.6 3.6 0 8 0L20 0', C.o500, 3);
  strokePath(tile, 'qr-corner tr', 346, 6, 'M0 0L12 0C16.4 0 20 3.6 20 8L20 20', C.o500, 3);
  strokePath(tile, 'qr-corner bl', 6, 346, 'M0 0L0 12C0 16.4 3.6 20 8 20L20 20', C.o500, 3);
  strokePath(tile, 'qr-corner br', 346, 346, 'M20 0L20 12C20 16.4 16.4 20 12 20L0 20', C.o500, 3);

  // nominal bawah
  const amt = F(qc, 'qr-amt', 22, gh - 18 - 51.4, 476, 51.4, { fill: solid(C.cream, 0.09), stroke: C.o300, strokeA: 0.25, r: 14 });
  T(amt, 'TOTAL TAGIHAN · ORDER #TP-0824', { x: 16, y: 8, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.81, lh: 140 });
  T(amt, fmt(bk.total), { x: 16, y: 22, size: 21, font: 'mono', wt: 'bold', color: C.cream, lh: 120 });

  /* ---------- kanan: instruksi & total ---------- */
  const rr = F(f, 'QRIS right', 566, gy, 772, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const sx = 22, sw = 728;
  let y = 18;
  T(rr, '[ QRIS DINAMIS OUTLET #01 ] · TRANS-ID #TP-884920', { x: sx, y: y, ts: 'Label/Eyebrow' });
  y += 14 + 9;
  const qp = pill(rr, sx, y, verifying ? 'MEMVERIFIKASI PEMBAYARAN…' : 'PEMBAYARAN DIGITAL INSTAN', { variant: verifying ? 'olive' : 'amber', dot: true });
  T(rr, bk.cups + ' CUP', { x: sx + sw - 80, y: y + 7, w: 80, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.54, align: 'RIGHT', lh: 140 });
  y += 28 + 12;
  T(rr, 'Scan QRIS\nuntuk membayar', { x: sx, y: y, size: 50, font: 'serif', wt: 'semibold', color: C.ink, ls: -1.0, lh: 102 });
  y += 102 + 10;
  const subT = T(rr, verifying
    ? 'Pembayaran sedang diverifikasi ke jaringan QRIS. Mohon tunggu beberapa saat, struk akan tercetak otomatis setelah status pembayaran terkonfirmasi lunas.'
    : 'Tunjukkan kode QRIS kepada pelanggan. Status pembayaran terverifikasi otomatis setelah pelanggan menyelesaikan pembayaran dari aplikasi e-wallet atau mobile banking.', { x: sx, y: y, w: sw, size: 13.5, color: C.ink2, lh: 155 });
  y += subT.height + 14;
  // total card
  const qt = F(rr, 'qris-total', sx, y, sw, 111, { fill: grad([[0, '#F3F6E6'], [1, '#E4ECCB']], 'd2'), stroke: C.o200, sw: 1.5, r: 18 });
  T(qt, 'TOTAL TAGIHAN TRANSAKSI', { x: 17, y: 14, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.81, lh: 140 });
  const tmT = T(qt, verifying ? 'VERIFIKASI' : '04:58', { x: 0, y: 0, size: 11, font: 'mono', wt: 'bold', color: C.o200, ls: 0.66, lh: 140 });
  const tmW = 10 + 13 + 5 + tmT.width + 10;
  const tm = F(qt, 'qr-timer', sw - 17 - tmW, 9, tmW, 23, { fill: C.o800, r: 999 });
  tm.appendChild(tmT);
  icon(tm, 'clock', 10, 5, 13, C.o200, 2.1);
  tmT.x = 28; tmT.y = (23 - tmT.height) / 2;
  T(qt, fmt(bk.total), { x: 17, y: 26.6, size: 50, font: 'serif', wt: 'semibold', color: C.ink, ls: -1.0, lh: 110 });
  richT(qt, {
    x: 17, y: 83.6, size: 11, lh: 140, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Kedaluwarsa dalam ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: '04:58', font: 'mono', wt: 'bold', color: C.o800 },
      { t: ' · satu kali scan', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });
  y += 111 + 14;
  if (verifying) {
    const cekV = btn(rr, sx, y, sw, 52, 'Memverifikasi pembayaran…', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });
    cekV.opacity = 0.8;
    act(cekV, { delay: 1.3, nav: 'print-' + bk.key + '-qris' });
  } else {
    const cek = btn(rr, sx, y, sw, 52, 'Cek Status Pembayaran', { variant: 'olive', size: 'xl', icon: 'arrow-right', iconSide: 'right' });
    act(cek, chg('qris', 'q-' + bk.key + '-verifying'));
  }
  y += 52 + 8;
  const bw = (sw - 8) / 2;
  const bt = btn(rr, sx, y, bw, 40, 'Bayar Tunai', { variant: 'ghost', size: 'md', icon: 'cash', iconSide: 'left' });
  const gm = btn(rr, sx + bw + 8, y, bw, 40, 'Ganti Metode', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(bt, navTo('cash-' + bk.key));
  act(gm, navTo(bk.oos ? 'sumov-' + bk.key : 'sum-' + bk.key));
  // banks (bottom)
  const banksY = 18 + (gh - 36) - 51.9;
  rule(rr, sx, banksY, sw, C.line, 1, null, null);
  T(rr, 'DUKUNGAN TRANSAKSI MULTI-PENERBIT (NAPAS QRIS NASIONAL)', { x: sx, y: banksY + 10, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  let bx = sx;
  const chipY = banksY + 10 + 11.9 + 8;
  ['BCA', 'Mandiri', 'BRI', 'BNI', 'GoPay', 'OVO', 'ShopeePay', 'DANA', 'LinkAja'].forEach(b => {
    const c = F(rr, 'bank · ' + b, bx, chipY, 50, 22, { fill: C.o50, stroke: C.line, r: 7 });
    const t = T(c, b, { x: 9, y: 4, size: 10, wt: 'bold', color: C.ink2, lh: 140 });
    c.resize(18 + t.width, 22); c.x = bx; c.y = chipY;
    bx += c.width + 6;
  });
}
