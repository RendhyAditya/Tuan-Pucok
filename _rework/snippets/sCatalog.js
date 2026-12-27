function sCatalog(f, st) {
  st = st || {};
  const bk = bsk(st.basket || 'c');
  const tab = CATEGORIES.indexOf(st.tab) >= 0 ? st.tab : 'Semua';
  const lines = bk.lines;
  headerBar(f);
  stepbar(f, SALES_STEPS, 2, salesRight());
  const cx0 = 26, cy0 = 134, fullW = 1318, fullH = 876;
  const leftW = fullW - 16 - 478; // 824

  // ---------- head kiri ----------
  T(f, 'KATALOG MENU · 9 VARIAN · 2 UKURAN', { x: cx0, y: cy0, ts: 'Label/Eyebrow' });
  T(f, 'Pilih menu & ukuran cup', { x: cx0, y: cy0 + 18, ts: 'Display/H3 27' });
  const headBottom = cy0 + 48.7;
  const hint = F(f, 'cat-hint', 0, headBottom - 25, 240, 25, { fill: C.o50, stroke: C.o200, r: 999 });
  icon(hint, 'plus', 11, 6, 13, C.o700, 2.4);
  T(hint, 'KETUK UKURAN UNTUK MENAMBAH', { x: 30, y: 0, w: 190, h: 25, size: 9, font: 'mono', wt: 'bold', color: C.o700, ls: 0.63, valign: 'CENTER' });
  hint.resize(30 + 190 + 4, 25);
  hint.x = cx0 + leftW - hint.width;

  // ---------- tabs (filter kategori) ----------
  const tabsY = headBottom + 9;
  let tx = cx0;
  CATEGORIES.forEach(c => {
    const on = c === tab;
    const tf = F(f, 'tab · ' + c, tx, tabsY, 60, 33, { fill: on ? C.o700 : C.card, stroke: on ? C.o700 : C.line, r: 999, shadow: on ? [sh(0, 6, 14, C.o700, 0.25)] : null });
    const tt = T(tf, c, { x: 14, y: 0, w: 200, h: 33, size: 12, wt: 'semibold', color: on ? C.cream : C.ink2, valign: 'CENTER' });
    tt.textAutoResize = 'WIDTH_AND_HEIGHT'; tt.y = (33 - tt.height) / 2; tt.x = 14;
    tf.resize(28 + tt.width, 33);
    if (!on) {
      if (bk.key === 'c') act(tf, chg('catalog', c === 'Semua' ? 'cat-c' : 'tabc-' + TAB_SLUG[c]));
      else if (bk.key === 'e') act(tf, chg('catalog', c === 'Semua' ? 'cat-e' : 'tabe-' + TAB_SLUG[c]));
    }
    tx += tf.width + 7;
  });

  // ---------- grid produk (terfilter sesuai tab) ----------
  const gridY = tabsY + 33 + 9;
  const gx = cx0 + 2, gw = leftW - 2 - 6;
  const colW = (gw - 22) / 3, cardH = 206;
  const visible = PRODUCTS.filter(p => tab === 'Semua' || CAT_OF[p.id] === tab);
  visible.forEach((p, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = gx + col * (colW + 11), y = gridY + 2 + row * (cardH + 11);
    const oos = p.stock <= 0;
    const card = F(f, 'pcard · ' + p.name, x, y, colW, cardH, { fill: oos ? '#F1F0E9' : C.card, stroke: C.line, r: 17, clip: true, shadow: [sh(0, 6, 18, '#2B3315', 0.06)] });
    const illo = F(card, 'illo', 0, 0, colW, 96, { fill: grad([[0, p.accent[0]], [1, p.accent[1]]], 'd'), opacity: oos ? 0.45 : 1 });
    tag(illo, 8, 8, p.series, { fs: 8, padX: 6, padY: 3, fill: solid(C.card, 0.82), color: C.ink2, ls: 0.56, name: 'series' });
    if (oos) tag(illo, 0, 8, '✕ STOK HABIS', { fs: 8, padX: 7, padY: 3, fill: C.terra, color: C.white, ls: 0.4, right: colW - 8, name: 'stock' });
    else tag(illo, 0, 8, 'STOK ' + p.stock, { fs: 8, padX: 7, padY: 3, fill: solid(C.o950, 0.8), color: C.cream, ls: 0.4, right: colW - 8, name: 'stock' });
    if (p.tag) tag(illo, 8, 96 - 8 - 17, p.tag, { fs: 7.5, padX: 6, padY: 3, fill: oos ? '#8A8574' : C.o800, color: C.cream, ls: 0.525, name: 'pcard-tag' });
    const e1 = T(illo, p.emoji, { x: 0, y: 0, emoji: true, size: 42 });
    e1.x = colW / 2 - 31; e1.y = 26;
    if (p.emoji2) { const e2 = T(illo, p.emoji2, { x: 0, y: 0, emoji: true, size: 24 }); e2.x = colW / 2 - 31 + 74 - e2.width; e2.y = 76 - e2.height; }

    T(card, p.name, { x: 11, y: 105, size: 13, wt: 'extrabold', color: oos ? C.ink3 : C.ink, ls: -0.065, lh: 120 });
    T(card, p.note, { x: 11, y: 125, w: colW - 22, size: 10, lh: 135, color: C.ink3 });
    const sizes = [['kecil', 'KECIL', 0], ['jumbo', 'JUMBO', 1]];
    sizes.forEach((s, si) => {
      let has = 0;
      lines.forEach(l => { if (l.pid === p.id && l.size === s[0]) has += l.qty; });
      const bw = (colW - 22 - 5) / 2;
      const sb = F(card, 'size · ' + s[1], 11 + si * (bw + 5), 96 + 110 - 50, bw, 40, {
        fill: has ? C.o100 : (oos ? '#E8E7DE' : C.o50), stroke: has ? C.o500 : C.line, r: 9,
        shadow: has ? [sh(0, 0, 0, C.o500, 1, 1, 'INNER_SHADOW')] : null,
      });
      const stt = T(sb, s[1], { x: 8, y: 6, size: 8, font: 'mono', wt: 'bold', color: has ? C.o800 : C.ink3, ls: 0.48, lh: 140 });
      if (has) {
        const bd = F(sb, 'count', 8 + stt.width + 4, 6, 16, 13, { fill: C.o700, r: 5 });
        T(bd, has + '×', { x: 0, y: 0, w: 16, h: 13, size: 8, font: 'mono', wt: 'bold', color: C.cream, align: 'CENTER', valign: 'CENTER', lh: 120 });
      }
      T(sb, fmt(p.price[si]), { x: 8, y: 21, size: 11.5, wt: 'extrabold', color: oos ? C.ink3 : C.o800, lh: 130 });
      const tgt = tapTarget(bk.key, p.id, s[0]);
      if (tgt) act(sb, chg('catalog', 'cat-' + tgt));
    });
  });

  // ---------- panel pesanan ----------
  const px0 = cx0 + leftW + 16, pw = 478;
  const panel = F(f, 'Order panel', px0, cy0, pw, fullH, { fill: C.card, stroke: C.line, r: 22, clip: true, shadow: [sh(0, 12, 32, '#2B3315', 0.09)] });
  // head
  const headH = 47.6;
  const opHead = F(panel, 'op-head', 0, 0, pw, headH, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd'), clip: true });
  T(opHead, 'PESANAN CUSTOMER', { x: 16, y: 12, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 1.08, lh: 140 });
  richT(opHead, { x: 16, y: 26.6, size: 15, wt: 'bold', color: C.cream, lh: 140, font: 'ui', segs: [{ t: 'Order ', font: 'ui', wt: 'bold', color: C.cream }, { t: '#TP-0824', font: 'mono', wt: 'bold', color: C.o200 }] });
  const rst = F(opHead, 'op-reset', pw - 16 - 78, 11.5, 78, 25, { fill: solid(C.cream, 0.1), stroke: C.o300, strokeA: 0.25, r: 8 });
  icon(rst, 'refresh', 10, 6, 13, C.o200, 2.1);
  T(rst, 'RESET', { x: 28, y: 0, w: 44, h: 25, size: 9, font: 'mono', wt: 'bold', color: C.o200, ls: 0.63, valign: 'CENTER' });
  rst.resize(28 + 44 + 8, 25);
  rst.x = pw - 16 - rst.width;

  // tipe pesanan
  const typeY = headH, typeH = 52;
  R(panel, 'sep', 0, typeY + typeH - 1, pw, 1, { fill: C.lineSoft });
  T(panel, 'TIPE PESANAN', { x: 16, y: typeY + 8 + 11, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const seg = F(panel, 'seg', 0, typeY + 8, 200, 35, { fill: C.o50, stroke: C.line, r: 10 });
  let sx = 4;
  [['Takeaway', true], ['Dine-in · Meja 04', false]].forEach(b => {
    const bt = T(seg, b[0], { x: 0, y: 0, size: 11, wt: 'bold', color: b[1] ? C.cream : C.ink2, lh: 140 });
    const bw = bt.width + 22;
    const bf = F(seg, 'seg btn', sx, 4, bw, 27, { fill: b[1] ? C.o700 : null, r: 8, shadow: b[1] ? [sh(0, 3, 8, C.o700, 0.25)] : null });
    bf.appendChild(bt); bt.x = 11; bt.y = (27 - bt.height) / 2;
    sx += bw + 2;
  });
  seg.resize(sx - 2 + 4, 35);
  seg.x = pw - 16 - seg.width;

  // daftar item (dari state keranjang)
  const lineCount = lines.length;
  const cups = bk.cups, total = bk.total, oos = bk.oos;

  const itemsY = typeY + typeH;
  const totalH = 112, breakH = 75, alertH = 54;
  const totalY = fullH - totalH, breakY = totalY - breakH, alertY = breakY - alertH;
  const itemsH = alertY - itemsY;
  const itemsBox = F(panel, 'op-items', 0, itemsY, pw, itemsH, { clip: true });
  if (lineCount === 0) {
    const ce = F(itemsBox, 'cart-empty', 0, 0, pw, itemsH, {});
    const orb = E(ce, 'ce-orb', pw / 2 - 34, itemsH / 2 - 104, 68, 68, { fill: grad([[0, C.o100], [1, C.o200]], 'd2') });
    const eb = T(ce, '🥤', { x: 0, y: 0, emoji: true, size: 30 });
    eb.x = pw / 2 - eb.width / 2; eb.y = itemsH / 2 - 104 + (68 - eb.height) / 2;
    T(ce, 'Belum ada item pesanan', { x: 30, y: itemsH / 2 - 22, w: pw - 60, size: 15, wt: 'extrabold', color: C.ink, align: 'CENTER', lh: 140 });
    T(ce, 'Pilih menu dan ketuk ukuran Kecil atau Jumbo di sebelah kiri untuk mulai mencatat pesanan.', { x: 54, y: itemsH / 2 + 2, w: pw - 108, size: 11.5, color: C.ink3, align: 'CENTER', lh: 150 });
  } else {
    let iy = 4;
    lines.forEach((it, idx) => {
      const lineH = 86;
      const L = F(itemsBox, 'cart line · ' + it.name, 12, iy, pw - 20, lineH, {});
      const th = F(L, 'thumb', 2, 9, 42, 42, { fill: grad([[0, it.accent[0]], [1, it.accent[1]]], 'd'), r: 11 });
      emojiAt(th, it.emoji, 21, 21, 21);
      const midX = 53;
      T(L, it.name, { x: midX, y: 9, size: 12.5, wt: 'extrabold', color: C.ink, lh: 120 });
      T(L, 'UKURAN: ' + it.sizeUp + ' · ' + it.sku, { x: midX, y: 27, size: 8.5, font: 'mono', color: C.ink3, ls: 0.34, lh: 140 });
      const tl = T(L, 'TOPPING +2K', { x: midX, y: 45 + 5, size: 7.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.375, lh: 140 });
      let chx = midX + tl.width + 5;
      TOPPINGS.forEach(tp => {
        const on = it.tops.indexOf(tp) >= 0;
        const lab = on ? '✓ ' + tp : '+ ' + tp;
        const ct = T(L, lab, { x: 0, y: 0, size: 9.5, wt: 'bold', color: on ? C.white : C.ink2, lh: 140 });
        const cf = F(L, 'top chip · ' + tp, chx, 45, ct.width + 14, 22, { fill: on ? C.o600 : C.o50, stroke: on ? C.o600 : C.line, r: 7 });
        cf.appendChild(ct); ct.x = 7; ct.y = (22 - ct.height) / 2;
        if (tp === 'Keju') {
          const tt = topTarget(bk.key, idx, tp);
          if (tt) act(cf, chg('catalog', 'cat-' + tt));
        }
        chx += cf.width + 4;
      });
      // kolom kanan
      const rx = pw - 8 - 6 - 90;
      const lt = T(L, fmt(it.unit * it.qty), { x: 0, y: 9, size: 13, wt: 'extrabold', color: C.o800, lh: 140 });
      lt.x = rx + 90 - lt.width;
      const qb = F(L, 'qty', rx + 90 - 76, 31, 76, 28, { fill: C.card, stroke: C.line, r: 9 });
      const mi = icon(qb, 'minus', 6.5, 7.5, 13, C.o700, 2.4);
      T(qb, String(it.qty), { x: 26, y: 0, w: 24, h: 28, size: 12.5, wt: 'bold', color: C.ink, align: 'CENTER', valign: 'CENTER', lh: 120 });
      const pi = icon(qb, 'plus', 56.5, 7.5, 13, C.o700, 2.4);
      const tm = qtyTarget(bk.key, idx, -1), tp2 = qtyTarget(bk.key, idx, 1);
      if (tm) act(mi, chg('catalog', 'cat-' + tm));
      if (tp2) act(pi, chg('catalog', 'cat-' + tp2));
      T(L, '@ ' + fmt(it.unit), { x: rx, y: 63, w: 90, size: 8.5, font: 'mono', color: C.ink3, ls: 0.17, align: 'RIGHT', lh: 140 });
      if (idx < lines.length - 1) rule(L, 2, lineH - 1, pw - 20 - 8, C.line, 1, 3);
      iy += lineH;
    });
  }

  // alert hanya muncul jika ada item stok habis di keranjang
  if (oos) {
    const al = F(panel, 'op-alert', 12, alertY, pw - 24, 48, { fill: C.amberSoft, stroke: '#F0D49A', r: 11 });
    icon(al, 'alert', 11, 9, 14, C.amberInk, 2.1);
    richT(al, { x: 33, y: 0, w: pw - 24 - 33 - 11, size: 11, font: 'ui', wt: 'regular', color: C.amberInk, lh: 140, segs: [{ t: bk.oosLines.length + ' item stoknya habis.', font: 'ui', wt: 'bold', color: C.amberInk }, { t: ' Tetap bisa ditambahkan, namun akan diverifikasi di langkah Cek Stok.', font: 'ui', wt: 'regular', color: C.amberInk }] });
    const alT = al.children[al.children.length - 1]; alT.y = (48 - alT.height) / 2;
  }

  // breakdown
  R(panel, 'sep2', 0, breakY, pw, 1, { fill: C.lineSoft });
  const brk = F(panel, 'op-break', 0, breakY, pw, breakH, {});
  [['Subtotal ', '(' + cups + ' item)', fmt(total)], ['Diskon promo', '', '− Rp 0'], ['Pajak PB1 / UMKM (0%)', '', 'Rp 0']].forEach((r, i) => {
    const ry = 9 + i * 20.8;
    if (r[1]) richT(brk, { x: 16, y: ry, size: 12, font: 'ui', wt: 'regular', color: C.ink2, lh: 140, segs: [{ t: r[0], font: 'ui', wt: 'regular', color: C.ink2 }, { t: r[1], font: 'ui', wt: 'regular', color: C.ink3 }] });
    else T(brk, r[0], { x: 16, y: ry, size: 12, color: C.ink2, lh: 140 });
    const vt = T(brk, r[2], { x: 0, y: ry, size: 12, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    vt.x = pw - 16 - vt.width;
  });

  // total
  const ot = F(panel, 'op-total', 0, totalY, pw, totalH, { fill: grad([[0, '#2A3413'], [1, C.o950]], 'd') });
  T(ot, 'TOTAL PESANAN', { x: 14, y: 12, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 1.08, lh: 140 });
  T(ot, 'Total tagihan transaksi', { x: 14, y: 26.6, size: 10, color: C.cream, opacity: 0.55, lh: 140 });
  const otv = T(ot, fmt(total), { x: 0, y: 12, size: 29, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.29, lh: 110 });
  otv.x = pw - 14 - otv.width;
  const cta = btn(ot, 14, 12 + 38 + 9, pw - 28, 46, 'Cek Stok & Lanjutkan', { variant: 'lime', size: 'lg', icon: 'arrow-right', iconSide: 'right' });
  if (lineCount === 0) cta.opacity = 0.42;
  else if (oos) act(cta, navTo('gate-B-' + bk.key));
  else act(cta, navTo('gate-A-' + bk.key));
  if (lineCount > 0) act(rst, chg('catalog', 'cat-e'));
}
