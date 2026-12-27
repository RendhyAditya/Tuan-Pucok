function sGate(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const mode = st.mode === 'A' || st.mode === 'A-ov' ? st.mode : 'B';
  const ok = mode !== 'B';
  const override = mode === 'A-ov';
  headerBar(f);
  stepbar(f, SALES_STEPS, 3, ['ORDER #TP-0824', 'GATE-03']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  // page head compact
  T(f, 'SISTEM MONITOR GUDANG & DAPUR · GATE-03', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  richT(f, {
    x: cx0, y: cy0 + 20, size: 36, lh: 108, ls: -0.54, name: 'H1 · Daftar item pesanan', font: 'serif', wt: 'semibold',
    segs: [{ t: 'Daftar item pesanan ', font: 'serif', wt: 'semibold', color: C.ink }, { t: '(#TP-0824)', font: 'mono', wt: 'regular', color: C.o600, ls: 0 }],
  });
  const subT = T(f, 'Status ketersediaan stok buah & bahan terhubung langsung dengan sensor stasiun dapur.', { x: cx0, y: cy0 + 20 + 39 + 6, w: 800, ts: 'Body/Sub 13.5' });
  const headH = 20 + 39 + 6 + subT.height; // ≈ 86
  // pills kanan
  const rp = F(f, 'Head right', 0, cy0 + (headH - 28) / 2, 400, 28, {});
  const p1 = pill(rp, 0, 0, 'AUTO-SYNC DAPUR', { variant: 'olive', dot: true });
  const p2 = pill(rp, p1.width + 8, 0, bk.cups + ' CUP · ' + bk.nLines + ' BARIS', { mono: true });
  rp.resize(p2.x + p2.width, 28); rp.x = cx0 + cw - rp.width;

  const gy = cy0 + headH + 14, gh = 1006 - gy;
  // ---------- kiri: gate card ----------
  const lw = 412;
  const gc = F(f, 'Gate card · ' + (mode === 'B' ? 'State B' : override ? 'State A (Override)' : 'State A'), cx0, gy, lw, gh, {
    fill: ok ? grad([[0, C.card], [0.55, C.card], [1, '#ECF2D6']], 'v') : grad([[0, C.card], [0.55, C.card], [1, '#FBEAE2']], 'v'),
    stroke: C.line, r: 22, clip: true, shadow: [sh(0, 12, 30, '#2B3315', 0.08)],
  });
  const inX = 22, inW = lw - 44;
  let y = 20;
  if (!ok) {
    const gt = tag(gc, inX, y, 'STATE B · KONDISI KENDALA', { fs: 9, padX: 10, padY: 5, fill: C.terraSoft, color: C.terraInk, ls: 0.9, r: 999, name: 'gate-tag' });
    y += gt.height + 7 + 4;
    const ic = E(gc, 'gate-ic', inX, y, 54, 54, { fill: grad([[0, '#D2623F'], [1, C.terra]], 'd2'), shadow: [sh(0, 10, 22, C.terra, 0.3)] });
    icon(gc, 'x', inX + 15, y + 15, 24, C.white, 2.4);
    y += 54 + 7 + 2;
    T(gc, 'Ada item yang habis.', { x: inX, y: y, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.435, lh: 108 });
    y += 31.3 + 7;
    const oosNames = bk.oosLines.map(l => l.name).join(', ');
    const segsB = [{ t: 'Item ', font: 'ui', wt: 'regular', color: C.ink2 }, { t: oosNames, font: 'ui', wt: 'bold', color: C.ink }, { t: ' kosong. Sistem mengharuskan perubahan keranjang agar tidak terjadi komplain pelanggan.', font: 'ui', wt: 'regular', color: C.ink2 }];
    const gp = richT(gc, { x: inX, y: y, w: inW, size: 13, lh: 155, font: 'ui', wt: 'regular', color: C.ink2, segs: segsB });
    y += gp.height + 7 + 4;
    bk.oosLines.forEach(ol => {
      const li = F(gc, 'gate-list item', inX, y, inW, 33, { fill: C.terraSoft, stroke: '#F2C4B4', r: 11 });
      T(li, ol.name + ' · ' + ol.sizeLabel, { x: 11, y: 0, w: 260, h: 33, size: 12, wt: 'semibold', color: C.terraInk, valign: 'CENTER', lh: 140 });
      T(li, '×' + ol.qty, { x: inW - 11 - 40, y: 0, w: 40, h: 33, size: 12, font: 'mono', wt: 'bold', color: C.terraInk, align: 'RIGHT', valign: 'CENTER', lh: 140 });
      y += 33 + 4;
    });

    // bottom stack
    const noteT = T(gc, 'Gunakan opsi ini hanya jika kru dapur mengonfirmasi penggantian bahan mentah secara manual di tempat.', { x: inX, y: 0, w: inW, size: 10.5, lh: 145, color: C.ink3 });
    noteT.y = gh - 18 - noteT.height;
    const gb = btn(gc, inX, noteT.y - 7 - 40, inW, 40, 'Paksa Lanjut Struk (Manual)', { variant: 'ghost', size: 'md' });
    const ob = btn(gc, inX, gb.y - 7 - 46, inW, 46, 'Kembali Pilih Menu', { variant: 'olive', size: 'lg', icon: 'arrow-left', iconSide: 'left' });
    act(gb, chg('gate', bk.key + '|A-ov'));
    act(ob, navTo('catalog', { reset: false }));
  } else {
    const gt = tag(gc, inX, y, 'STATE A · KONDISI NORMAL', { fs: 9, padX: 10, padY: 5, fill: C.o100, stroke: C.o300, color: C.o800, ls: 0.9, r: 999, name: 'gate-tag' });
    y += gt.height + 7 + 4;
    const ic = E(gc, 'gate-ic', inX, y, 54, 54, { fill: grad([[0, '#7FA23C'], [1, C.o600]], 'd2'), shadow: [sh(0, 10, 22, C.o600, 0.3)] });
    icon(gc, 'check', inX + 15, y + 15, 24, C.white, 2.6);
    y += 54 + 7 + 2;
    T(gc, 'Semua item tersedia', { x: inX, y: y, size: 29, font: 'serif', wt: 'semibold', color: C.ink, ls: -0.435, lh: 108 });
    y += 31.3 + 7;
    T(gc, 'Siap diproses langsung ke perhitungan struk kasir.', { x: inX, y: y, w: inW, size: 13, lh: 155, color: C.ink2 });
    y += 18 + 11;
    const avail = override ? bk.lines : bk.lines.filter(l => !l.oos);
    avail.forEach(it => {
      const row = F(gc, 'gate-ok-item · ' + it.name, inX, y, inW, 33, { fill: C.o50, stroke: C.o200, r: 11 });
      T(row, it.name + ' · ' + it.sizeLabel + ' · ×' + it.qty + ' ✓', { x: 11, y: 0, w: inW - 22, h: 33, size: 11.5, wt: 'semibold', color: C.o800, valign: 'CENTER', lh: 140 });
      y += 33 + 5;
    });
    // bottom stack
    const ob = btn(gc, inX, gh - 18 - 40, inW, 40, 'Ubah Pesanan', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
    const mb = btn(gc, inX, ob.y - 8 - 46, inW, 46, 'Lanjut ke Ringkasan', { variant: 'olive', size: 'lg', icon: 'arrow-right', iconSide: 'right' });
    if (override) {
      const wy = mb.y - 9 - 48;
      const wb = F(gc, 'gate-warn', inX, wy, inW, 48, { fill: C.amberSoft, stroke: C.amberLine, r: 11 });
      icon(wb, 'alert', 10, 9, 14, C.amberInk, 2.1);
      T(wb, 'Override manual aktif — item habis dilanjutkan atas konfirmasi kru dapur.', { x: 31, y: 0, w: inW - 41, h: 48, size: 10.5, wt: 'semibold', color: C.amberInk, valign: 'CENTER', lh: 145 });
    }
    act(mb, override ? navTo('sumov-' + bk.key) : navTo('sum-' + bk.key));
    act(ob, navTo('catalog', { reset: false }));
  }

  // ---------- kanan: tabel ----------
  const rw = cw - lw - 16, rx0 = cx0 + lw + 16;
  const tbl = F(f, 'Gate table', rx0, gy, rw, gh, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const tix = 18, tiw = rw - 36;
  T(tbl, 'Daftar item pesanan', { x: tix, y: 16, size: 17, wt: 'extrabold', color: C.ink, lh: 140 });
  const gtm = T(tbl, 'VERIFIKASI FISIK · STASIUN BLENDER #02', { x: 0, y: 16 + 8, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.63, lh: 140 });
  gtm.x = tix + tiw - gtm.width;
  // kolom
  const rowX = 12, rowW = tiw - 24;
  const c4 = 124, c3 = 50, c2 = 92, gap = 10;
  const c1 = rowW - c4 - c3 - c2 - gap * 3;
  const colX = [0, c1 + gap, c1 + gap + c2 + gap, c1 + gap + c2 + gap + c3 + gap];
  const thY = 16 + 23.8 + 8;
  const thH = 27.6;
  ['MENU MINUMAN', 'UKURAN', 'QTY', 'STATUS STOK'].forEach((h, i) => {
    T(tbl, h, { x: rowX + colX[i], y: thY, w: i === 2 ? c3 : (i === 3 ? c4 : c2), h: thH - 1, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.72, align: i === 2 ? 'CENTER' : 'LEFT', valign: 'CENTER', lh: 140 });
  });
  R(tbl, 'th line', tix, thY + thH - 1, tiw, 1, { fill: C.line });
  let ry = thY + thH;
  const rowsData = (mode === 'A' ? bk.lines.filter(l => !l.oos) : bk.lines).map(l => ({
    it: l, tops: l.tops.length ? l.tops.map(t => t.toUpperCase()).join(' + ') : 'TANPA TOPING TAMBAHAN', inv: l.stock, out: l.oos,
  }));
  rowsData.forEach((r, i) => {
    const rh = 62.3;
    const mi = F(tbl, 'mat-ico', rowX + colX[0], ry + 9, 32, 32, { fill: grad([[0, '#F3F6E6'], [1, '#DDE7BF']], 'd'), r: 9 });
    emojiAt(mi, r.it.emoji, 16, 16, 16);
    const nx = rowX + colX[0] + 42;
    T(tbl, r.it.name, { x: nx, y: ry + 9, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(tbl, r.tops, { x: nx, y: ry + 9 + 17.5 + 1, size: 8.5, font: 'mono', color: C.ink3, ls: 0.255, lh: 140 });
    T(tbl, 'SKU: ' + r.it.sku + ' · Inv: ' + r.inv + ' Porsi', { x: nx, y: ry + 9 + 17.5 + 1 + 11.9 + 1, size: 8.5, font: 'mono', color: C.ink3, ls: 0.255, lh: 140 });
    pill(tbl, rowX + colX[1], ry + (rh - 24) / 2, r.it.sizeUp, { variant: 'navy', mono: true, size: 'sm' });
    T(tbl, String(r.it.qty), { x: rowX + colX[2], y: ry, w: c3, h: rh, size: 12, font: 'mono', wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 140 });
    const stt = F(tbl, 'status', rowX + colX[3], ry + (rh - 26) / 2, c4, 26, { fill: r.out ? C.terraSoft : C.successSoft, r: 8 });
    T(stt, r.out ? '✕ HABIS' : '✓ TERSEDIA', { x: 0, y: 0, w: c4, h: 26, size: 10, font: 'mono', wt: 'bold', color: r.out ? C.terraInk : C.successInk, ls: 0.4, align: 'CENTER', valign: 'CENTER', lh: 140 });
    if (i < rowsData.length - 1) R(tbl, 'row line', tix, ry + rh - 1, tiw, 1, { fill: C.lineSoft });
    ry += rh;
  });

  // footer log
  const footT = T(tbl, '*Kasir wajib mengonfirmasi ketersediaan cup, es batu, dan topping secara visual ke kru bar dapur sebelum melanjutkan kalkulasi struk.', { x: tix, y: 0, w: tiw, size: 10, lh: 145, color: C.ink3 });
  footT.y = gh - 14 - footT.height;
  const logY = footT.y - 8 - 45.2;
  R(tbl, 'log rule', tix, logY, tiw, 1, { fill: C.line });
  const ll = T(tbl, 'LOG PENGECEKAN BAHAN BAKU DAPUR', { x: tix, y: logY + 9 + 3, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.63, lh: 140 });
  let lx = tix + ll.width + 7;
  ['CUP: 220+', 'ES: AMAN', 'SUSU: AMAN'].forEach(c => {
    const cg = tag(tbl, lx, logY + 9, c, { fs: 9, padX: 7, padY: 2, fill: C.o50, stroke: C.o200, color: C.o700, ls: 0.54, name: 'log ok' });
    lx += cg.width + 7;
  });
  T(tbl, 'Update Terakhir: 13:42:09 WIB · Stasiun Blender #02', { x: tix, y: logY + 9 + 21 + 5, size: 9, font: 'mono', color: C.ink3, ls: 0.27, lh: 140 });
}
