function sStockOwner(f, st) {
  const selected = !!(st && st.selected);
  headerBar(f);
  stepbar(f, STOCK_STEPS, 3, [{ kind: 'role', active: 'owner', act: { toKaryawan: navTo('stock-status') } }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'TINDAKAN OWNER · PEMBELIAN BAHAN',
    [{ t: 'Formulir pembelian / ' }, { t: 'restock bahan', wt: 'italic', color: C.o600 }],
    'Lengkapi jumlah pembelian dan pemasok. Setelah dikonfirmasi, stok bahan dipulihkan dan tercatat sebagai mutasi penambahan.',
    [{ label: 'REF · PO-FORM-V1', variant: 'dark', mono: true }, { label: 'OWNER AKTIF', variant: 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 396, rx0 = cx0 + lw + 16, rw = cw - lw - 16;

  /* kiri: kotak notifikasi menipis */
  const lc = panel(f, 'ow-inbox', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'KOTAK NOTIFIKASI MENIPIS', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  T(lc, '3 bahan perlu segera dibeli', { x: ix, y: 37, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  T(lc, 'Diterima 10:46 WIB · dari Terminal 01 · Shift Pagi', { x: ix, y: 64, size: 12, color: C.ink2, lh: 140 });
  let y = 64 + 17 + 7;
  [['🥑', 'Alpukat Mentega', 'Sisa 3 kg · Min 4 kg', '! MENIPIS', 'warn'], ['🍈', 'Durian (Daging)', 'Sisa 0 kg · Min 3 kg', '✕ HABIS', 'bad'], ['🥤', 'Cup Jumbo 22oz', 'Sisa 40 pcs · Min 50 pcs', '! MENIPIS', 'warn']].forEach(it => {
    const row = F(lc, 'ow-item · ' + it[1], ix, y, iw, 48, { fill: C.o50, stroke: C.lineSoft, r: 12 });
    matIcon(row, it[0], 9, 7, 34);
    T(row, it[1], { x: 52, y: 6, size: 12, wt: 'bold', color: C.ink, lh: 140 });
    T(row, it[2], { x: 52, y: 23, size: 9, color: C.ink3, lh: 140 });
    const sp = statusPill(row, 0, 11, it[3], it[4]);
    sp.x = iw - 9 - sp.width;
    y += 48 + 6;
  });
  const prices = [['Alpukat Mentega', 'Rp 30.000 / kg'], ['Durian (Daging)', 'Rp 65.000 / kg'], ['Cup Jumbo 22oz', 'Rp 1.200 / pcs']];
  const pyy = gh - 16 - (9 + 12 + 5 + prices.length * 16 + (prices.length - 1) * 5);
  rule(lc, ix, pyy, iw, C.line, 1, 4, 3);
  T(lc, 'HARGA BELI ACUAN', { x: ix, y: pyy + 9, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  prices.forEach((p, i) => {
    const ry = pyy + 9 + 12 + 5 + i * 21;
    T(lc, p[0], { x: ix, y: ry, size: 11.5, color: C.ink2, lh: 140 });
    const pv = T(lc, p[1], { x: 0, y: ry, size: 11, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    pv.x = ix + iw - pv.width;
  });

  /* kanan: formulir pembelian */
  const rc = panel(f, 'ow-form', rx0, gy, rw, gh, 22);
  const fx = 20, fw = rw - 40;
  T(rc, 'FORMULIR PEMBELIAN BAHAN', { x: fx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'Jumlah pembelian per bahan', { x: fx, y: 35, size: 19, wt: 'extrabold', color: C.ink, ls: -0.19, lh: 125 });
  const cp = pill(rc, 0, 34, '3 BAHAN', { mono: true });
  cp.x = fx + fw - cp.width;
  let ry = 35 + 24 + 9;
  [['🥑', 'Alpukat Mentega', 'Rp 30.000 / kg · stok kini 3 kg', 6, 'Rp 180.000', '6 kg × Rp 30.000'],
   ['🍈', 'Durian (Daging)', 'Rp 65.000 / kg · stok kini 0 kg', 5, 'Rp 325.000', '5 kg × Rp 65.000'],
   ['🥤', 'Cup Jumbo 22oz', 'Rp 1.200 / pcs · stok kini 40 pcs', 50, 'Rp 60.000', '50 pcs × Rp 1.200']].forEach(it => {
    const row = F(rc, 'ow-row · ' + it[1], fx, ry, fw, 60, { fill: C.o50, stroke: C.lineSoft, r: 14 });
    matIcon(row, it[0], 11, 12, 36);
    T(row, it[1], { x: 57, y: 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
    T(row, it[2], { x: 57, y: 29, size: 9, color: C.ink3, lh: 140 });
    stepper(row, fw - 11 - 128 - 12 - 106, 12, it[3]);
    T(row, it[4], { x: fw - 11 - 128, y: 11, w: 128, size: 13, font: 'mono', wt: 'bold', color: C.o800, align: 'RIGHT', lh: 140 });
    T(row, it[5], { x: fw - 11 - 128, y: 29, w: 128, size: 8.5, font: 'mono', color: C.ink3, align: 'RIGHT', lh: 140 });
    ry += 60 + 6;
  });
  ry += 3;
  const colW = (fw - 10) / 2;
  T(rc, 'SUPPLIER / PEMASOK', { x: fx, y: ry, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const sb = F(rc, 'select · supplier', fx, ry + 17, colW, 42, { fill: selected ? C.o100 : C.o50, stroke: selected ? C.o600 : C.line, sw: 1.5, r: 12 });
  T(sb, selected ? 'Pasar Induk Buah - Mas Budi' : 'Pilih supplier…', { x: 12, y: 0, w: colW - 44, h: 42, size: 12.5, wt: selected ? 'bold' : 'regular', color: selected ? C.ink : C.ink2, valign: 'CENTER', lh: 140 });
  icon(sb, 'chevron', colW - 32, 12, 17, selected ? C.o700 : C.ink2, 2.1);
  if (!selected) act(sb, chg('stock-owner', 'selected'));
  T(rc, 'NOMOR PURCHASE ORDER (PO)', { x: fx + colW + 10, y: ry, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const po = F(rc, 'input · po', fx + colW + 10, ry + 17, colW, 42, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(po, 'PO-2026-1024', { x: 12, y: 0, w: colW - 24, h: 42, size: 12.5, color: C.ink, valign: 'CENTER', lh: 140 });
  ry += 17 + 42 + 9;
  const tot = F(rc, 'ow-total', fx, ry, fw, 64, { fill: grad([[0, '#2E3A14'], [1, C.o950]], 'd2'), r: 16 });
  T(tot, 'ESTIMASI HARGA TOTAL', { x: 15, y: 11, size: 9, font: 'mono', wt: 'bold', color: C.o300, ls: 0.99, lh: 140 });
  T(tot, '3 bahan · 61 unit', { x: 15, y: 28, size: 10, color: C.cream, opacity: 0.6, lh: 140 });
  T(tot, 'Rp 565.000', { x: 15, y: 0, w: fw - 30, h: 64, size: 31, font: 'serif', wt: 'semibold', color: C.cream, ls: -0.31, align: 'RIGHT', valign: 'CENTER', lh: 112 });
  ry += 64 + 12;
  const cb = btn2(rc, fx, ry, fw, 52, 'Konfirmasi Pembelian', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  if (selected) act(cb, navTo('stock-sync'));
  else cb.opacity = 0.42;
  T(rc, selected ? 'Setelah dikonfirmasi, jumlah pembelian masuk ke database inventaris dan memulihkan stok di atas batas minimum.' : 'Pilih supplier terlebih dahulu untuk mengaktifkan tombol konfirmasi.', { x: fx, y: ry + 52 + 9, w: fw, size: 11, color: selected ? C.o700 : C.ink3, align: 'CENTER', lh: 150 });
}
