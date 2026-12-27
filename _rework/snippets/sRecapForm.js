function sRecapForm(f, st) {
  st = st || {};
  const checked = !!st.checked, modal = !!st.modal, rejected = !!st.rejected;
  const toggleTarget = rejected ? (checked ? 'rejected' : 'rejected-checked') : (checked ? 'unchecked' : 'checked');
  headerBar(f);
  stepbar(f, RECAP_STEPS, 3, [{ label: rejected ? 'PENGAJUAN DITOLAK OWNER' : 'MENUNGGU PERSETUJUAN OWNER', variant: rejected ? 'terra' : 'amber', dot: true }, { label: 'TRX-002', mono: true }]);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'PENGAJUAN KOREKSI TRANSAKSI · DOC POS-KRX-2024-005',
    [{ t: 'Pengajuan koreksi ' }, { t: 'transaksi', wt: 'italic', color: C.o600 }],
    'Ajukan perubahan data transaksi yang salah input. Perubahan hanya berlaku setelah disetujui oleh Owner.',
    [{ label: 'OTORISASI: LEVEL 1 (KASIR)', variant: 'amber', dot: true }, { label: 'REF · CR-2025-005', mono: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 424, rx0 = cx0 + lw + 16, rw = cw - lw - 16;

  /* kiri: detail transaksi asli (read-only) */
  const lc = F(f, 'cf-orig', cx0, gy, lw, gh, { fill: grad([[0, C.card], [1, '#F8F7EE']], 'v'), stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 20, iw = lw - 40;
  T(lc, 'DETAIL TRANSAKSI ASLI · READ-ONLY', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  const lk = F(lc, 'cf-lock', ix, 40, 290, 26, { fill: C.lineSoft, stroke: C.line, r: 8 });
  icon(lk, 'lock', 9, 7, 12, C.ink3, 2.1);
  const lkt = T(lk, 'DATA TERKUNCI · TIDAK DAPAT DIUBAH LANGSUNG', { x: 27, y: 0, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.595, lh: 140 });
  lkt.y = Math.round((26 - lkt.height) / 2);
  lk.resize(27 + Math.ceil(lkt.width) + 10, 26);
  const kv = [
    ['NO. TRANSAKSI', 'TRX-002', 'monoB'],
    ['WAKTU & KANAL', '08:40 WIB', 'qris'],
    ['PRODUK', 'Mangga Keju (Jumbo)', 'uiB'],
    ['HARGA SATUAN', 'Rp 12.000', 'unit'],
    ['TERCATAT', '2 cup', 'monoB'],
    ['TOTAL NOMINAL', 'Rp 24.000', 'monoB'],
    ['KASIR', 'Siti (Kasir #01)', 'uiB'],
  ];
  kv.forEach((r, i) => {
    const ry = 78 + i * 38;
    T(lc, r[0], { x: ix + 2, y: ry + 13, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
    const right = ix + iw - 2;
    if (r[2] === 'qris') {
      const tg = payTag(lc, 0, ry + 8, 'QRIS', 'qr');
      tg.x = right - tg.width;
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
      vt.x = tg.x - 8 - vt.width;
    } else if (r[2] === 'unit') {
      const ut = T(lc, ' / cup', { x: 0, y: ry + 14, size: 9, font: 'mono', color: C.ink3, lh: 140 });
      ut.x = right - ut.width;
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 13, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
      vt.x = ut.x - 2 - vt.width;
    } else if (r[2] === 'monoB') {
      const vt = T(lc, r[1], { x: 0, y: ry + 11, size: 13, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
      vt.x = right - vt.width;
    } else {
      const vt = T(lc, r[1], { x: 0, y: ry + 10, size: 12.5, wt: 'bold', color: C.ink, lh: 140 });
      vt.x = right - vt.width;
    }
    if (i < kv.length - 1) rule(lc, ix, ry + 37, iw, C.lineSoft, 1);
  });
  const prY = gh - 16 - 54;
  const pr = F(lc, 'cf-protect', ix, prY, iw, 54, { fill: C.o50, stroke: C.o200, r: 12 });
  icon(pr, 'lock', 11, 13, 14, C.o600, 2.1);
  richT(pr, {
    x: 34, y: 10, w: iw - 46, size: 10.5, lh: 150, font: 'ui', wt: 'regular', color: C.ink2,
    segs: [
      { t: 'Data asli diproteksi oleh integritas log kasir. Pengajuan perubahan akan diteruskan ke antrean persetujuan ', font: 'ui', wt: 'regular', color: C.ink2 },
      { t: 'Shift Supervisor / Owner', font: 'ui', wt: 'bold', color: C.ink },
      { t: '.', font: 'ui', wt: 'regular', color: C.ink2 },
    ],
  });

  /* kanan: formulir pengajuan koreksi */
  const rc = panel(f, 'cf-form', rx0, gy, rw, gh, 22);
  const fx = 22, fw = rw - 44, bx = fx + 36, bw = fw - 36;
  T(rc, 'FORMULIR PENGAJUAN KOREKSI', { x: fx, y: 18, ts: 'Label/Eyebrow' });
  const numBox = (n, y) => {
    const b = F(rc, 'ff-num-' + n, fx, y, 24, 24, { fill: C.o100, r: 8 });
    T(b, String(n), { x: 0, y: 0, w: 24, h: 24, size: 10.5, font: 'mono', wt: 'bold', color: C.o800, align: 'CENTER', valign: 'CENTER', lh: 120 });
  };
  // 1 — jumlah lama
  numBox(1, 32);
  T(rc, 'JUMLAH LAMA (TERCATAT)', { x: bx, y: 32, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const v1 = T(rc, '2 Cup', { x: bx, y: 49, size: 15, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
  T(rc, ' · Rp 24.000', { x: bx + v1.width + 3, y: 52, size: 11, font: 'mono', color: C.ink3, lh: 140 });
  rule(rc, bx, 92, bw, C.lineSoft, 1, 3, 3);
  // 2 — jumlah seharusnya
  numBox(2, 98);
  T(rc, 'JUMLAH SEHARUSNYA', { x: bx, y: 98, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  stepper(rc, bx, 117, 1);
  T(rc, 'Cup · maks. 1 (koreksi pengurangan)', { x: bx + 106 + 14, y: 126, size: 10.5, color: C.ink3, lh: 140 });
  rule(rc, bx, 170, bw, C.lineSoft, 1, 3, 3);
  // 3 — total seharusnya
  numBox(3, 178);
  T(rc, 'TOTAL SEHARUSNYA', { x: bx, y: 178, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const v3 = T(rc, 'Rp 12.000', { x: bx, y: 195, size: 20, font: 'mono', wt: 'bold', color: C.o800, lh: 140 });
  const dsp = pill(rc, bx + v3.width + 14, 197, 'SELISIH − Rp 12.000', { variant: 'terra', mono: true });
  T(rc, '1 cup × Rp 12.000', { x: bx, y: 228, size: 11, font: 'mono', color: C.ink3, lh: 140 });
  rule(rc, bx, 249, bw, C.lineSoft, 1, 3, 3);
  // 4 — jenis kesalahan
  numBox(4, 257);
  T(rc, 'JENIS KESALAHAN', { x: bx, y: 257, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  let chx = bx;
  ['Salah input jumlah cup', 'Salah pilih ukuran', 'Salah varian menu', 'Salah nominal pembayaran'].forEach((c, i) => { const cf = chip(rc, chx, 277, c, i === 0); chx += cf.width + 7; });
  rule(rc, bx, 328, bw, C.lineSoft, 1, 3, 3);
  // 5 — alasan koreksi
  numBox(5, 336);
  T(rc, 'ALASAN KOREKSI', { x: bx, y: 336, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const ta = F(rc, 'ff-reason', bx, 355, bw, 48, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(ta, 'Pelanggan hanya menerima 1 cup; 1 cup tambahan salah ketuk saat input pesanan.', { x: 12, y: 13, size: 12.5, color: C.ink, lh: 150 });
  const ag = F(rc, 'ff-agree', fx, 420, fw, 40, { fill: C.o50, stroke: checked ? C.o500 : C.line, sw: 1.5, r: 12 });
  const am = F(ag, 'check', 10, 9, 22, 22, { fill: checked ? C.o700 : C.card, stroke: checked ? C.o700 : C.line, sw: 1.5, r: 7 });
  if (checked) icon(am, 'check', 4.5, 4.5, 13, C.white, 2.6);
  T(ag, 'SAYA MENYATAKAN KOREKSI DATA TRANSAKSI INI BENAR DAN SESUAI NOTA FISIK PELANGGAN.', { x: 41, y: 0, w: fw - 52, h: 40, size: 9, font: 'mono', wt: 'bold', color: checked ? C.ink2 : C.ink3, ls: 0.405, valign: 'CENTER', lh: 155 });
  act(ag, chg('recap-form', toggleTarget));
  if (rejected) {
    const rb = F(rc, 'cf-reject-banner', fx, 468, fw, 42, { fill: C.amberSoft, stroke: C.amberLine, r: 12 });
    icon(rb, 'alert', 11, 13, 14, C.amberInk, 2);
    T(rb, 'Pengajuan sebelumnya ditolak Owner — data transaksi tidak berubah. Perbaiki pengajuan lalu kirim ulang.', { x: 33, y: 0, w: fw - 44, h: 42, size: 11, wt: 'semibold', color: C.amberInk, valign: 'CENTER', lh: 140 });
  }
  // aksi
  const ay = gh - 14 - 50;
  const batal = btn(rc, fx, ay, null, 50, 'Batal', { variant: 'ghost', size: 'lg', icon: 'arrow-left', iconSide: 'left' });
  act(batal, navTo('recap-correct'));
  const aj = btn2(rc, fx + batal.width + 10, ay, fw - batal.width - 10, 50, 'Ajukan ke Owner', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  if (checked) act(aj, chg('recap-form', 'modal', { soft: true }));
  else aj.opacity = 0.42;
  if (modal) ownerApprovalOverlay(f, !!st.staticModal);
}
