function sRecapDocument(f, st) {
  const xlsx = !!(st && st.xlsx);
  const ext = xlsx ? 'xlsx' : 'pdf';
  headerBar(f);
  stepbar(f, RECAP_STEPS, 5, ['SHIFT PAGI · 08:00–16:00', 'DOKUMEN RESMI']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'DOKUMEN RESMI TUTUP BUKU · ARC-SHFT-20241024',
    [{ t: 'Laporan penutupan shift · ' }, { t: 'Tuan Pucok', wt: 'italic', color: C.o600 }],
    'Dokumen final rekapitulasi penjualan, rekonsiliasi kas, dan peringatan stok untuk diarsipkan serta dikunci ke server pusat.',
    [{ label: 'ARC-SHFT-20241024', mono: true }, { label: 'SIAP DIKUNCI', variant: 'olive', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 763, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;

  /* kiri: kertas laporan */
  const lc = F(f, 'doc-paper', cx0, gy, lw, gh, { fill: grad([[0, C.card], [1, '#FAF9F0']], 'v'), stroke: C.line, r: 22, clip: true, shadow: [sh(0, 10, 30, '#2B3315', 0.07)] });
  const ix = 22, iw = lw - 44;
  const lg = F(lc, 'doc-logo', ix, 16, 38, 38, { fill: C.o800, r: 11 });
  T(lg, 'TP', { x: 0, y: 0, w: 38, h: 38, size: 13, wt: 'extrabold', color: C.cream, ls: 0.3, align: 'CENTER', valign: 'CENTER', lh: 120 });
  T(lc, 'TUAN PUCOK', { x: ix + 48, y: 17, size: 16, wt: 'extrabold', color: C.ink, ls: 0.96, lh: 120 });
  T(lc, 'SPESIALIS JUS & KOCOK BUAH · LOWOKWARU 02 — MALANG', { x: ix + 48, y: 37, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.56, lh: 140 });
  const dr = pill(lc, 0, 21, 'DOKUMEN RESMI', { variant: 'dark', mono: true });
  dr.x = ix + iw - dr.width;
  R(lc, 'dp-head-line', ix, 64, iw, 2, { fill: C.o800 });
  T(lc, 'LAPORAN PENUTUPAN SHIFT', { x: ix, y: 76, size: 25, font: 'serif', wt: 'semibold', color: C.ink, ls: 0.25, lh: 115 });
  richT(lc, {
    x: ix, y: 110, size: 9, lh: 140, font: 'mono', wt: 'regular', color: C.ink2, ls: 0.18,
    segs: [{ t: 'WAKTU PENCETAKAN / KUNCI: ', font: 'mono', wt: 'regular', color: C.ink2 }, { t: '24 Oktober 2024 · 16:05 WIB', font: 'mono', wt: 'bold', color: C.ink }],
  });
  richT(lc, {
    x: ix, y: 124, size: 9, lh: 140, font: 'mono', wt: 'regular', color: C.ink2, ls: 0.18,
    segs: [{ t: 'UNIT OPERASIONAL / PETUGAS: ', font: 'mono', wt: 'regular', color: C.ink2 }, { t: 'Tuan Pucok Lowokwaru 02 · Kasir: Siti (Kasir #01)', font: 'mono', wt: 'bold', color: C.ink }],
  });
  const sec = (n, label, y) => {
    const b = F(lc, 'sec-num-' + n, ix, y, 19, 19, { fill: C.o700, r: 6 });
    T(b, String(n), { x: 0, y: 0, w: 19, h: 19, size: 9.5, font: 'mono', wt: 'bold', color: C.white, align: 'CENTER', valign: 'CENTER', lh: 120 });
    T(lc, label, { x: ix + 27, y: y + 3, size: 9.5, font: 'mono', wt: 'bold', color: C.o800, ls: 0.76, lh: 140 });
  };
  const dpRow = (box, y, h, label, value, o) => {
    o = o || {};
    if (o.bg) R(box, 'row-bg', 0, y, iw, h, { fill: o.bg });
    T(box, label, { x: 12, y: y, h: h, size: o.hl ? 11.5 : 11.5, wt: o.hl ? 'extrabold' : 'regular', color: o.hl ? C.o800 : C.ink2, valign: 'CENTER', lh: 140 });
    T(box, value, { x: iw - 12 - 220, y: y, w: 220, h: h, size: o.vs || 11.5, font: 'mono', wt: 'bold', color: o.color || C.ink, align: 'RIGHT', valign: 'CENTER', lh: 140 });
  };

  /* bagian 1 */
  sec(1, 'RINGKASAN REKAPITULASI OMZET', 146);
  const b1 = F(lc, 'dp-sec1', ix, 170, iw, 152, { stroke: C.line, r: 12, clip: true });
  dpRow(b1, 0, 30, 'Total Transaksi Struk', '', {});
  const r6 = T(b1, '6 Struk', { x: 0, y: 0, h: 30, size: 11.5, wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
  const r10 = T(b1, ' / 10 Cup Terjual', { x: 0, y: 0, h: 30, size: 10, color: C.ink3, valign: 'CENTER', lh: 140 });
  const r6w = r6.width + r10.width;
  r6.x = iw - 12 - r6w; r10.x = r6.x + r6.width;
  rule(b1, 0, 30, iw, C.lineSoft, 1);
  dpRow(b1, 30, 30, 'Metode Pembayaran — TUNAI', 'Rp 49.000', {});
  rule(b1, 0, 60, iw, C.lineSoft, 1);
  dpRow(b1, 60, 30, 'Metode Pembayaran — NON-TUNAI (QRIS)', 'Rp 57.000', {});
  dpRow(b1, 90, 32, 'TOTAL OMZET BRUTO', 'Rp 106.000', { bg: C.o50, hl: true, vs: 13 });
  rule(b1, 0, 122, iw, C.lineSoft, 1);
  dpRow(b1, 122, 30, 'Catatan Koreksi Transaksi', '1 KOREKSI DISETUJUI', { vs: 10.5 });

  /* bagian 2 */
  sec(2, 'REKONSILIASI KAS LACI', 334);
  const b2 = F(lc, 'dp-sec2', ix, 358, iw, 122, { stroke: C.line, r: 12, clip: true });
  dpRow(b2, 0, 30, 'Modal Awal', 'Rp 200.000', {});
  rule(b2, 0, 30, iw, C.lineSoft, 1);
  dpRow(b2, 30, 30, 'Sistem Masuk (Kas Tunai Sistem)', 'Rp 249.000', {});
  rule(b2, 0, 60, iw, C.lineSoft, 1);
  dpRow(b2, 60, 30, 'Fisik Nyata (Hitung Laci)', 'Rp 249.000', {});
  dpRow(b2, 90, 32, 'STATUS AKHIR', '✓ SEIMBANG · Rp 0', { bg: '#EDF3DA', hl: true, vs: 12.5, color: '#3A611C' });

  /* bagian 3 */
  sec(3, 'PERINGATAN LOGISTIK & BAHAN BAKU MENIPIS', 492);
  const safe = F(lc, 'dp-safe', ix, 516, iw, 38, { fill: C.successSoft, stroke: C.o300, r: 11 });
  icon(safe, 'check', 11, 11, 16, '#3A611C', 2.4);
  T(safe, 'Semua bahan baku berada di atas batas minimum ✓', { x: 35, y: 0, w: iw - 45, h: 38, size: 11.5, wt: 'semibold', color: '#3A611C', valign: 'CENTER', lh: 140 });
  rule(lc, ix, gh - 14 - 16 - 8, iw, C.line, 1, 4, 3);
  T(lc, 'DOKUMEN DIHASILKAN OTOMATIS OLEH SISTEM POS KASIR TUAN PUCOK · REG-01 · @tuanpucok.malang', { x: ix, y: gh - 14 - 16, w: iw, size: 7.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.45, align: 'CENTER', lh: 140 });

  /* kanan: pengaturan arsip & disposisi */
  const rc = panel(f, 'doc-right', rx0, gy, rw, gh, 22);
  const qx = 20, qw = rw - 40;
  T(rc, 'PENGATURAN ARSIP & DISPOSISI', { x: qx, y: 16, ts: 'Label/Eyebrow' });
  T(rc, 'NAMA BERKAS LAPORAN [AUTO-GENERATED]', { x: qx, y: 42, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const df = F(rc, 'doc-file', qx, 59, qw, 40, { fill: C.o50, stroke: C.o300, sw: 1.5, r: 12, dash: [5, 4] });
  icon(df, 'receipt', 12, 12.5, 15, C.o600, 2);
  T(df, 'Laporan_Shift_Pagi_24102024_Siti.' + ext, { x: 35, y: 0, w: qw - 45, h: 40, size: 11.5, font: 'mono', wt: 'bold', color: C.ink, valign: 'CENTER', lh: 140 });
  T(rc, 'FORMAT DOKUMEN', { x: qx, y: 112, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const fw2 = (qw - 8) / 2;
  const fmtCard = (x, kind, sel) => {
    const isPdf = kind === 'PDF';
    const cf2 = F(rc, 'fmt · ' + kind + (sel ? ' (dipilih)' : ''), x, 129, fw2, 88, sel
      ? { fill: C.o50, stroke: C.o600, sw: 1.5, r: 13, shadow: [sh(0, 0, 0, C.o400, 0.35, 3)] }
      : { fill: C.card, stroke: C.line, r: 13 });
    const ic = F(cf2, 'fmt-ic', 11, 9, 32, 32, { fill: sel ? C.o700 : C.o100, r: 10 });
    icon(ic, isPdf ? 'receipt' : 'grid', 6.5, 6.5, 19, sel ? C.cream : C.o700, 2);
    T(cf2, kind, { x: 11, y: 45, size: 12.5, wt: 'extrabold', color: C.ink, lh: 140 });
    T(cf2, isPdf ? 'DOKUMEN PDF RESMI (.PDF)' : 'SPREADSHEET EXCEL (.XLSX)', { x: 11, y: 64, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.32, lh: 140 });
    if (!sel) act(cf2, chg('recap-document', isPdf ? 'pdf' : 'xlsx'));
  };
  fmtCard(qx, 'PDF', !xlsx);
  fmtCard(qx + fw2 + 8, 'XLSX', xlsx);
  T(rc, 'CATATAN TAMBAHAN SHIFT (OPSIONAL)', { x: qx, y: 229, size: 9, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.9, lh: 140 });
  const ta = F(rc, 'doc-note-input', qx, 246, qw, 66, { fill: C.o50, stroke: C.line, sw: 1.5, r: 12 });
  T(ta, 'Contoh: shift berjalan lancar, stok buah segar diterima pagi ini…', { x: 12, y: 10, w: qw - 24, size: 12.5, color: C.ink3, lh: 150 });
  const integ = F(rc, 'doc-integrity', qx, 324, qw, 54, { fill: C.o50, stroke: C.o200, r: 13 });
  icon(integ, 'lock', 12, 13, 15, C.o600, 2.1);
  T(integ, 'Laporan telah ditinjau bersama kasir & siap dikunci secara permanen di server terminal.', { x: 36, y: 11, w: qw - 48, size: 10.5, color: C.ink2, lh: 150 });
  const kbY = gh - 14 - 40, svY = kbY - 7 - 52, stY = svY - 9 - 13;
  T(rc, 'STATUS PENYIMPANAN', { x: qx, y: stY, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.68, lh: 140 });
  const svT = T(rc, 'LOKAL & AWAN', { x: 0, y: stY, size: 8.5, font: 'mono', wt: 'bold', color: C.o700, ls: 0.68, lh: 140 });
  svT.x = qx + qw - svT.width;
  const svB = btn(rc, qx, svY, qw, 52, 'Kunci & Simpan Laporan', { variant: 'olive', size: 'xl', icon: 'lock', iconSide: 'left' });
  act(svB, navTo(xlsx ? 'recap-done-xlsx' : 'recap-done'));
  const kb = btn(rc, qx, kbY, qw, 40, 'Kembali ke Rekonsiliasi', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(kb, navTo('recap-reconcile'));
}
