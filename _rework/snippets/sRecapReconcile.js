function sRecapReconcile(f, fisik) {
  const fis = fisik || RECAP_KAS, diff = fis - RECAP_KAS, absD = Math.abs(diff), over = diff > 0, under = diff < 0, balanced = diff === 0;
  headerBar(f);
  stepbar(f, RECAP_STEPS, 4, ['SHIFT PAGI · 08:00–16:00', 'REKONSILIASI']);
  const cx0 = 28, cy0 = 138, cw = 1310;
  const headH = richHead(f, cx0, cy0, cw,
    'REKONSILIASI KAS AKHIR · AUDIT SHIFT #0812',
    [{ t: 'Rekonsiliasi ' }, { t: 'kas akhir', wt: 'italic', color: C.o600 }],
    'Sistem membandingkan catatan kas tunai pada buku kasir dengan hasil hitung fisik uang di laci.',
    [{ label: balanced ? 'KAS SEIMBANG' : 'TERDAPAT SELISIH', variant: balanced ? 'olive' : 'terra', dot: true }]);
  const gy = cy0 + headH + 14, gh = 1006 - gy;
  const lw = 744, rx0 = cx0 + lw + 16, rw = 1310 - lw - 16;

  /* kiri: perbandingan */
  const lc = panel(f, 'rx-left', cx0, gy, lw, gh, 22);
  const ix = 20, iw = lw - 40;
  T(lc, 'PERBANDINGAN KAS SISTEM VS FISIK', { x: ix, y: 18, ts: 'Label/Eyebrow' });
  const tw = (iw - 20) / 3;
  [['KAS SISTEM', 'Rp 249.000', 'Modal Rp 200.000 + tunai Rp 49.000', 'n'], ['KAS FISIK', fmt(fis), 'Hasil hitung laci kasir', 'n'], ['SELISIH', balanced ? 'Rp 0' : (under ? '− ' : '+ ') + fmt(absD), balanced ? 'SEIMBANG' : over ? 'LEBIH' : 'KURANG', balanced ? 'ok' : 'bad']].forEach((t, i) => {
    const kind = t[3], ok = kind === 'ok', bad = kind === 'bad';
    const tf = F(lc, 'rx-tile · ' + t[0], ix + i * (tw + 10), 41, tw, 84, { fill: ok ? C.successSoft : bad ? C.terraSoft : C.o50, stroke: ok ? C.o300 : bad ? C.terraLine : C.line, r: 16 });
    T(tf, t[0], { x: 13, y: 11, size: 8.5, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.765, lh: 140 });
    T(tf, t[1], { x: 13, y: 26, size: 21, font: 'mono', wt: 'bold', color: ok ? '#3A611C' : bad ? C.terraInk : C.ink, ls: -0.21, lh: 120 });
    T(tf, t[2], { x: 13, y: 57, size: 9.5, color: ok ? '#3A611C' : bad ? C.terraInk : C.ink3, lh: 130 });
  });
  if (balanced) {
    const bn = F(lc, 'rx-banner', ix, 135, iw, 66, { fill: grad([[0, '#EEF3D5'], [1, '#E2EBC4']], 'h'), stroke: C.o400, sw: 1.5, r: 16 });
    E(bn, 'rx-ok-ic', 14, 13, 40, 40, { fill: C.o700 });
    icon(bn, 'check', 23, 22, 22, C.white, 2.6);
    T(bn, 'Kas fisik seimbang dengan catatan sistem.', { x: 66, y: 13, size: 13.5, wt: 'extrabold', color: '#2F4A14', lh: 140 });
    T(bn, 'Tidak ada selisih antara buku kas dan uang fisik di laci.', { x: 66, y: 33, size: 11.5, color: '#2F4A14', lh: 140 });
  } else {
    const bn2 = F(lc, 'rx-banner', ix, 135, iw, 66, { fill: grad([[0, '#FBE7DF'], [1, '#F6D5C8']], 'h'), stroke: C.terraLine, sw: 1.5, r: 16 });
    E(bn2, 'rx-bad-ic', 14, 13, 40, 40, { fill: C.terra });
    icon(bn2, 'alert', 23, 22, 22, C.white, 2.6);
    T(bn2, 'Kas fisik ' + (over ? 'lebih ' : 'kurang ') + fmt(absD) + ' dari catatan sistem.', { x: 66, y: 13, size: 13.5, wt: 'extrabold', color: C.terraInk, lh: 140 });
    T(bn2, 'Selisih akan dicatat pada berita acara penutupan shift dan wajib disertai alasan.', { x: 66, y: 33, size: 11.5, color: C.terraInk, lh: 140 });
  }
  const cp = F(lc, 'rx-comp', ix, 211, iw, 58, { fill: C.o50, stroke: C.o300, dash: [4, 3], r: 14 });
  const innerW = iw - 26, slot = (innerW - 66) / 4;
  [['MODAL AWAL', 'Rp 200.000'], ['PENJUALAN TUNAI', 'Rp 49.000'], ['KAS SISTEM', 'Rp 249.000'], ['QRIS (BANK)', 'Rp 57.000']].forEach((it, i) => {
    const sx = 13 + i * (slot + 22);
    T(cp, it[0], { x: sx, y: 14, size: 8, font: 'mono', wt: 'bold', color: C.ink3, ls: 0.48, lh: 140 });
    T(cp, it[1], { x: sx, y: 27, size: 11.5, font: 'mono', wt: 'bold', color: C.ink, lh: 140 });
    if (i < 3) {
      const sep = T(cp, ['+', '=', '·'][i], { x: 0, y: 0, size: 15, wt: 'bold', color: C.o500, lh: 140 });
      sep.x = Math.round(sx + slot + 11 - sep.width / 2);
      sep.y = 22;
    }
  });
  rule(lc, ix, gh - 14 - 12 - 9, iw, C.lineSoft, 1);
  T(lc, 'VALIDASI HASH TRANSAKSI: SHA256-TP-0812-OK · TIMESTAMP: 14:02:11 WIB · PARAF: [ TERVERIFIKASI ]', { x: ix, y: gh - 14 - 12, size: 8.5, font: 'mono', color: C.ink3, ls: 0.34, lh: 140 });

  /* kanan: ringkasan rekapitulasi */
  const rc = panel(f, 'rx-right', rx0, gy, rw, gh, 22);
  const qx = 20, qw = rw - 40;
  T(rc, 'RINGKASAN REKAPITULASI', { x: qx, y: 18, ts: 'Label/Eyebrow' });
  let y = 41;
  [['Total transaksi selesai', '6 transaksi', 'n'], ['Total volume minuman', '10 cup', 'n'], ['Total omset penjualan', 'Rp 106.000', 'hl'], ['Realisasi penjualan tunai', 'Rp 49.000', 'n'], ['Realisasi penjualan QRIS', 'Rp 57.000', 'n'], ['Koreksi transaksi kasir', '1 DISETUJUI', 'n']].forEach(r => {
    if (r[2] === 'hl') {
      const hl = F(rc, 'rx-hl · ' + r[0], qx, y, qw, 42, { fill: C.o50, stroke: C.o200, r: 12 });
      T(hl, r[0], { x: 11, y: 0, h: 42, size: 12.5, wt: 'extrabold', color: C.o800, valign: 'CENTER', lh: 140 });
      T(hl, r[1], { x: qw - 11 - 170, y: 0, w: 170, h: 42, size: 14.5, wt: 'bold', color: C.o800, align: 'RIGHT', valign: 'CENTER', lh: 140 });
      y += 42;
    } else {
      T(rc, r[0], { x: qx + 2, y: y + 9, size: 12.5, color: C.ink2, lh: 140 });
      T(rc, r[1], { x: qx + qw - 2 - 170, y: y + 9, w: 170, size: 12.5, wt: 'bold', color: C.ink, align: 'RIGHT', lh: 140 });
      rule(rc, qx, y + 34, qw, C.line, 1, 2, 3);
      y += 35;
    }
  });
  const noteTxt = balanced
    ? 'Kas fisik sudah seimbang. Laporan siap difinalisasi ke dokumen penutupan shift.'
    : 'Terdapat selisih kas fisik sebesar ' + fmt(absD) + ' (' + (over ? 'lebih' : 'kurang') + '). Jika ada salah hitung atau uang terselip, kasir dapat menekan tombol “← Ubah Kas Fisik” sebelum melanjutkan ke finalisasi laporan akhir.';
  const mT = T(rc, noteTxt, { x: 0, y: -500, w: qw - 48, size: 11.5, lh: 150 });
  const nh = Math.max(44, mT.height + 20); mT.remove();
  const nt = F(rc, 'rx-note', qx, y + 14, qw, nh, balanced ? { fill: C.successSoft, stroke: C.o300, r: 13 } : { fill: C.amberSoft, stroke: C.amberLine, r: 13 });
  if (balanced) icon(nt, 'check', 12, Math.round(nh / 2 - 7.5), 15, '#3A611C', 2.4);
  else icon(nt, 'alert', 12, Math.round(nh / 2 - 7.5), 15, C.amberInk, 2.2);
  T(nt, noteTxt, { x: 36, y: Math.round((nh - 34) / 2), w: qw - 48, size: 11.5, lh: 150, color: balanced ? '#3A611C' : C.amberInk });
  const kbY = gh - 14 - 40, nxY = kbY - 7 - 52;
  const nx = btn2(rc, qx, nxY, qw, 52, 'Lanjut ke Laporan', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });
  act(nx, navTo('recap-document'));
  const kb = btn(rc, qx, kbY, qw, 40, 'Ubah Kas Fisik', { variant: 'ghost', size: 'md', icon: 'arrow-left', iconSide: 'left' });
  act(kb, navTo('recap-cash'));
}
