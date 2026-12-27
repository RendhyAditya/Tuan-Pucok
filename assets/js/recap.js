/* ============================================================
   TUAN PUCOK POS — Modul Rekapitulasi Penjualan & Tutup Shift
   ============================================================ */

function txnCups(t, size) { return t.items.filter(i => !size || i.size === size).reduce((a, i) => a + i.qty, 0); }
function txnTitle(t) { return t.items.map(i => i.name).join(' + '); }
function txnSize(t) {
  const s = [...new Set(t.items.map(i => i.size))];
  return s.length > 1 ? 'MIX' : s[0];
}
function shiftTotals() {
  let n = S.txns.length, gross = 0, tunai = 0, qris = 0, cups = 0, kecil = 0, jumbo = 0, nTunai = 0, nQris = 0, corr = 0;
  S.txns.forEach(t => {
    gross += t.total;
    if (t.method === 'TUNAI') { tunai += t.total; nTunai++; } else { qris += t.total; nQris++; }
    if (t.status === 'DIKOREKSI') corr++;
    t.items.forEach(it => { cups += it.qty; if (it.size === 'KECIL') kecil += it.qty; else jumbo += it.qty; });
  });
  return { n, gross, tunai, qris, cups, kecil, jumbo, nTunai, nQris, corr };
}

function pad3(n) { return String(n).padStart(3, '0'); }
function cashTotal() { const c = S.cashCounts || {}; return DENOMS.reduce((a, d) => a + (c[d.v] || 0) * d.v, 0); }
function greedyCounts(total) {
  const counts = {}; let rest = Math.max(0, Math.floor(total || 0));
  DENOMS.forEach(d => { const q = Math.floor(rest / d.v); counts[d.v] = q; rest -= q * d.v; });
  return counts;
}
function recapBar(active) {
  return stepbar(RECAP_STEPS, active, `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>`);
}

/* ---------------- 16 · REKAP TRANSAKSI ---------------- */
function recapList() {
  const q = S.recapSearch.trim().toLowerCase();
  return S.txns.filter(t => {
    if (S.recapFilter !== 'SEMUA' && t.method !== S.recapFilter) return false;
    if (!q) return true;
    return (t.no + ' ' + t.time + ' ' + txnTitle(t) + ' ' + t.method + ' ' + t.status).toLowerCase().includes(q);
  });
}
function recapCountText(list) { return `${list.length} / ${S.txns.length} TRANSAKSI`; }
function recapRows(list) {
  if (!list.length) return `<div class="empty-row">Tidak ada transaksi yang cocok dengan filter “${esc(S.recapSearch)}”.</div>`;
  return list.map(t => `<div class="tr rc-row ${t.fresh ? 'fresh' : ''}">
    <span class="mono"><b>${t.no}</b>${t.fresh ? `<small class="fresh-tag mono">BARU</small>` : ''}</span>
    <span class="mono dim">${t.time}</span>
    <span class="rc-menu"><b>${txnTitle(t)}</b>${t.corr ? `<small class="mono corr-note">Koreksi: ${t.corr.from} → ${t.corr.to} cup</small>` : ''}</span>
    <span><span class="pill size mono">${txnSize(t)}</span></span>
    <span class="mono center">${txnCups(t)}</span>
    <span class="mono right strong">${rp(t.total)}</span>
    <span><span class="pay-tag ${t.method === 'TUNAI' ? 'cash' : 'qr'} mono">${t.method}</span></span>
    <span><span class="status ${t.status === 'NORMAL' ? 'ok' : 'warn'}">${t.status === 'NORMAL' ? '✓ NORMAL' : '✎ DIKOREKSI'}</span></span>
  </div>`).join('');
}

function rRecapReport() {
  const t = shiftTotals();
  const list = recapList();
  const pTunai = t.gross ? Math.round(t.tunai / t.gross * 100) : 0;
  const pQris = 100 - pTunai;
  return shell(`
    ${pageHead('REKAPITULASI PENJUALAN SHIFT AKTIF', 'Rekap <em>transaksi</em>', 'Seluruh transaksi shift pagi yang tercatat pada terminal kasir Reg-01, lengkap dengan metode pembayaran dan status verifikasinya.', `<span class="pill olive"><span class="dot"></span>SHIFT PAGI BERJALAN</span><span class="pill mono">KASIR: TERMINAL 01 (KARYAWAN)</span>`)}
    <div class="stat-row four">
      <div class="stat-card">
        <div class="sc-ic">${ico('receipt', 20)}</div>
        <div><span class="mono lbl">TOTAL TRANSAKSI</span><b class="sc-num">${pad2(t.n)}</b><small>Struk masuk / 100% sukses</small></div>
      </div>
      <div class="stat-card">
        <div class="sc-ic">${ico('leaf', 20)}</div>
        <div><span class="mono lbl">TOTAL CUP</span><b class="sc-num">${t.cups}</b><small>Kecil: ${t.kecil} · Jumbo: ${t.jumbo}</small></div>
      </div>
      <div class="stat-card dark">
        <div class="sc-ic">${ico('chart', 20)}</div>
        <div><span class="mono lbl">TOTAL PENJUALAN KOTOR</span><b class="sc-num sm">${rp(t.gross)}</b><small>Nominal masuk · semua lunas</small></div>
      </div>
      <div class="stat-card pay">
        <div class="sc-top"><span class="mono lbl">RINCIAN PEMBAYARAN</span></div>
        <div class="pay-split">
          <div><span class="mono">TUNAI · ${t.nTunai} TRX</span><b class="mono">${rp(t.tunai)}</b></div>
          <div><span class="mono">QRIS · ${t.nQris} TRX</span><b class="mono">${rp(t.qris)}</b></div>
        </div>
        <div class="ratio"><i class="cash" style="width:${pTunai}%"></i><i class="qr" style="width:${pQris}%"></i></div>
        <div class="ratio-lbl mono"><span>TUNAI ${pTunai}%</span><span>QRIS ${pQris}%</span></div>
      </div>
    </div>

    <section class="card recap-card">
      <div class="st-toolbar">
        <div class="search"><span class="s-ic">${ico('search', 16)}</span><input id="recapSearch" data-input="recapSearch" type="text" placeholder="Cari no. transaksi, menu, metode…" value="${esc(S.recapSearch)}" autocomplete="off"><button class="s-clear ${S.recapSearch ? '' : 'hide'}" data-act="recap-search-clear" aria-label="Bersihkan pencarian">${ico('x', 13)}</button></div>
        <div class="chips">${['SEMUA', 'TUNAI', 'QRIS'].map(f => `<button class="chip ${S.recapFilter === f ? 'on' : ''}" data-act="recap-filter" data-f="${f}">${f}</button>`).join('')}</div>
        <span class="mono count" id="recapCount">${recapCountText(list)}</span>
      </div>
      <div class="tbl rc-tbl">
        <div class="tr th"><span>NO. TRANSAKSI</span><span>JAM</span><span>VARIAN MENU</span><span>UKURAN</span><span class="center">JUMLAH</span><span class="right">TOTAL (RP)</span><span>METODE</span><span>STATUS</span></div>
        <div class="rc-rows" id="recapRows">${recapRows(list)}</div>
      </div>
      <div class="rc-foot">
        <div class="rcf-left"><span class="mono">TOTAL PENJUALAN SHIFT: <b>${t.n} TRANSAKSI</b> · <b>${t.cups} CUP</b> · <b>${rp(t.gross)}</b></span><small class="mono">TUNAI: ${rp(t.tunai)} · QRIS: ${rp(t.qris)}</small></div>
        <div class="rcf-right">
          <button class="btn btn-ghost btn-md" data-act="print-recap">${ico('printer', 15)} Cetak Draf Rekap</button>
          <button class="btn btn-olive btn-lg" data-act="go" data-to="recap-correct">Verifikasi Transaksi ${ico('arrow-right', 16)}</button>
        </div>
      </div>
    </section>
  `, { steps: RECAP_STEPS, active: 2, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>` });
}

INPUTS.recapSearch = el => {
  S.recapSearch = el.value;
  const list = recapList();
  const rows = document.getElementById('recapRows'); if (rows) rows.innerHTML = recapRows(list);
  const cnt = document.getElementById('recapCount'); if (cnt) cnt.textContent = recapCountText(list);
  const clr = document.querySelector('.s-clear'); if (clr) clr.classList.toggle('hide', !el.value);
};
Object.assign(ACTIONS, {
  'recap-filter': el => { S.recapFilter = el.dataset.f; render(); },
  'recap-search-clear': () => { S.recapSearch = ''; render(); },
  'print-recap': () => toast('Draf rekap dikirim ke printer thermal…'),
});

/* ---------------- 17 · PENGECEKAN KOREKSI ---------------- */
function rRecapCorrect() {
  const marked = S.txns.find(t => t.no === S.markedTrx);
  const rows = S.txns.map(t => {
    const locked = t.status === 'DIKOREKSI';
    const on = S.markedTrx === t.no;
    return `<button class="tr cc-row ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-act="toggle-mark" data-no="${t.no}">
      <span><span class="mark-box ${on ? 'on' : ''}">${on ? ico('check', 13, 2.8) : locked ? ico('lock', 12) : ''}</span></span>
      <span class="mono"><b>${t.no}</b></span>
      <span class="mono dim">${t.time}</span>
      <span class="rc-menu"><b>${txnTitle(t)}</b></span>
      <span><span class="pill size mono">${txnSize(t)}</span></span>
      <span class="mono center">${txnCups(t)}</span>
      <span class="mono right strong">${rp(t.total)}</span>
      <span><span class="pay-tag ${t.method === 'TUNAI' ? 'cash' : 'qr'} mono">${t.method}</span></span>
      <span><span class="status ${locked ? 'warn' : 'ok'}">${locked ? '✎ DIKOREKSI' : '✓ SESUAI'}</span></span>
    </button>`;
  }).join('');
  return shell(`
    ${pageHead('ALUR: TERDAPAT TRANSAKSI SALAH INPUT? → PILIH TINDAKAN', 'Terdapat transaksi <em>salah input?</em>', 'Periksa daftar transaksi di bawah. Centang transaksi jika kasir salah menginput varian, jumlah cup, atau nominal pembayaran sebelum melanjutkan rekonsiliasi akhir.', `<span class="pill mono">${S.txns.length} TRANSAKSI SHIFT</span>`)}
    <section class="card cc-card">
      <div class="tbl cc-tbl">
        <div class="tr th"><span>TANDAI SALAH</span><span>NO. TRX</span><span>JAM</span><span>VARIAN MENU</span><span>UKURAN</span><span class="center">JUMLAH</span><span class="right">TOTAL (RP)</span><span>METODE</span><span>KETERANGAN</span></div>
        <div class="cc-rows">${rows}</div>
      </div>
      <div class="cc-audit"><span class="cc-a-ic">${ico('alert', 18)}</span><div><b class="mono">PERINGATAN AUDIT TRANSAKSI AKTIF</b><small>Pilih transaksi yang salah input di atas, atau lanjutkan jika semua sudah sesuai.</small></div></div>
      <div class="cc-actions">
        ${marked
      ? `<button class="btn btn-amber btn-xl" data-act="to-correct-form">${ico('edit', 18)} Ajukan Koreksi ${marked.no} ${ico('arrow-right', 18)}</button>`
      : `<button class="btn btn-olive btn-xl" data-act="skip-correction">Tidak Ada Salah — Lanjut Tutup Shift ${ico('arrow-right', 18)}</button>`}
      </div>
    </section>
  `, { steps: RECAP_STEPS, active: 3, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>` });
}

Object.assign(ACTIONS, {
  'toggle-mark': el => {
    const no = el.dataset.no;
    const t = S.txns.find(x => x.no === no);
    if (!t) return;
    if (t.status === 'DIKOREKSI') { toast('Transaksi ini sudah dikoreksi.'); return; }
    S.markedTrx = S.markedTrx === no ? null : no; render();
  },
  'skip-correction': () => go('recap-check'),
  'to-correct-form': () => {
    const t = S.txns.find(x => x.no === S.markedTrx); if (!t) return;
    const item = t.items[0]; const origQty = item.qty;
    const qty = Math.max(1, origQty - 1);
    S.corr = {
      no: t.no, qty, jenis: CORRECTION_JENIS[0], checked: false, rejected: false,
      alasan: `Pelanggan hanya menerima ${qty} cup; 1 cup tambahan salah ketuk saat input pesanan.`,
    };
    S.screen = 'recap-correct-form'; render();
  },
});

/* ---------------- 18 · FORM PENGAJUAN KOREKSI ---------------- */
function rRecapForm() {
  const c = S.corr;
  if (!c) return shell(`<div class="done-wrap"><div class="done-card card pad"><div class="eyebrow">KOREKSI TRANSAKSI</div><h1 class="display sm">Belum ada transaksi <em>yang dipilih.</em></h1><p class="lead">Pilih transaksi yang salah input pada layar Pengecekan Koreksi terlebih dahulu.</p><div class="done-actions"><button class="btn btn-olive btn-xl" data-act="go" data-to="recap-correct">Pilih Transaksi ${ico('arrow-right', 18)}</button></div></div></div>`, { steps: RECAP_STEPS, active: 3, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>` });
  const t = S.txns.find(x => x.no === c.no); const item = t.items[0];
  const origQty = item.qty, price = item.price, origTotal = t.total;
  const newTotal = c.qty * price, diff = newTotal - origTotal;
  return shell(`
    ${pageHead('PENGAJUAN KOREKSI TRANSAKSI · DOC POS-KRX-2024-005', 'Pengajuan koreksi <em>transaksi</em>', 'Ajukan perubahan data transaksi yang salah input. Perubahan hanya berlaku setelah disetujui oleh Owner.', `<span class="pill amber"><span class="dot"></span>OTORISASI: LEVEL 1 (KASIR)</span><span class="pill mono">REF · CR-2025-005</span>`)}
    <div class="corr-grid">
      <section class="card cf-orig">
        <div class="eyebrow">DETAIL TRANSAKSI ASLI · READ-ONLY</div>
        <div class="cf-lock mono">${ico('lock', 12)} DATA TERKUNCI · TIDAK DAPAT DIUBAH LANGSUNG</div>
        <dl class="kv">
          <div><dt class="mono">NO. TRANSAKSI</dt><dd class="mono"><b>${t.no}</b></dd></div>
          <div><dt class="mono">WAKTU &amp; KANAL</dt><dd><b>${t.time} WIB</b> · <span class="pay-tag ${t.method === 'TUNAI' ? 'cash' : 'qr'} mono">${t.method}</span></dd></div>
          <div><dt class="mono">PRODUK</dt><dd><b>${item.name} (${item.size === 'KECIL' ? 'Kecil' : 'Jumbo'})</b></dd></div>
          <div><dt class="mono">HARGA SATUAN</dt><dd class="mono"><b>${rp(price)}</b> / cup</dd></div>
          <div><dt class="mono">TERCATAT</dt><dd class="mono"><b>${origQty} cup</b></dd></div>
          <div><dt class="mono">TOTAL NOMINAL</dt><dd class="mono"><b>${rp(origTotal)}</b></dd></div>
          <div><dt class="mono">KASIR</dt><dd><b>Siti (Kasir #01)</b></dd></div>
        </dl>
        <div class="cf-protect">${ico('lock', 14)} <span>Data asli diproteksi oleh integritas log kasir. Pengajuan perubahan akan diteruskan ke antrean persetujuan <b>Shift Supervisor / Owner</b>.</span></div>
      </section>

      <section class="card cf-form">
        <div class="eyebrow">FORMULIR PENGAJUAN KOREKSI</div>
        <div class="ff-row">
          <span class="ff-no mono">1</span>
          <div class="ff-body"><span class="field-lbl mono">JUMLAH LAMA (TERCATAT)</span><div class="ff-readonly mono">${origQty} Cup <small>· ${rp(origTotal)}</small></div></div>
        </div>
        <div class="ff-row">
          <span class="ff-no mono">2</span>
          <div class="ff-body"><span class="field-lbl mono">JUMLAH SEHARUSNYA</span>
            <div class="ff-step">
              <div class="qty lg"><button data-act="corr-qty-dec" aria-label="Kurangi">${ico('minus', 14, 2.4)}</button><span class="mono">${c.qty}</span><button data-act="corr-qty-inc" aria-label="Tambah">${ico('plus', 14, 2.4)}</button></div>
              <span class="ff-step-lbl">Cup · maks. ${Math.max(1, origQty - 1)} (koreksi pengurangan)</span>
            </div>
          </div>
        </div>
        <div class="ff-row">
          <span class="ff-no mono">3</span>
          <div class="ff-body"><span class="field-lbl mono">TOTAL SEHARUSNYA</span>
            <div class="ff-total"><b class="mono">${rp(newTotal)}</b><span class="pill ${diff < 0 ? 'terra' : 'olive'} mono">SELISIH ${rpSigned(diff)}</span></div>
            <small class="mono dim">${c.qty} cup × ${rp(price)}</small>
          </div>
        </div>
        <div class="ff-row">
          <span class="ff-no mono">4</span>
          <div class="ff-body"><span class="field-lbl mono">JENIS KESALAHAN</span>
            <div class="chips wrap">${CORRECTION_JENIS.map(j => `<button class="chip ${c.jenis === j ? 'on' : ''}" data-act="corr-jenis" data-v="${esc(j)}">${esc(j)}</button>`).join('')}</div>
          </div>
        </div>
        <div class="ff-row">
          <span class="ff-no mono">5</span>
          <div class="ff-body"><span class="field-lbl mono">ALASAN KOREKSI</span>
            <textarea class="ta" id="corrAlasan" data-input="corrAlasan" rows="2" placeholder="Tuliskan alasan koreksi…">${esc(c.alasan)}</textarea>
          </div>
        </div>
        <button class="agree ${c.checked ? 'on' : ''}" data-act="corr-check"><span class="mark-box ${c.checked ? 'on' : ''}">${c.checked ? ico('check', 13, 2.8) : ''}</span><span class="mono">SAYA MENYATAKAN KOREKSI DATA TRANSAKSI INI BENAR DAN SESUAI NOTA FISIK PELANGGAN.</span></button>
        ${c.rejected ? `<div class="gate-warn">${ico('alert', 14)} Pengajuan sebelumnya ditolak Owner — data transaksi tidak berubah. Perbaiki pengajuan lalu kirim ulang.</div>` : ''}
        <div class="ff-actions">
          <button class="btn btn-ghost btn-lg" data-act="go" data-to="recap-correct">${ico('arrow-left', 16)} Batal</button>
          <button class="btn btn-olive btn-xl" data-act="corr-submit">Ajukan ke Owner ${ico('arrow-right', 18)}</button>
        </div>
      </section>
    </div>
  `, { steps: RECAP_STEPS, active: 3, right: `<span class="pill amber"><span class="dot"></span>MENUNGGU PERSETUJUAN OWNER</span><span class="pill mono">${c.no}</span>` });
}

INPUTS.corrAlasan = el => { if (S.corr) S.corr.alasan = el.value; };
Object.assign(ACTIONS, {
  'corr-qty-dec': () => { if (!S.corr) return; S.corr.qty = Math.max(1, S.corr.qty - 1); S.corr.checked = false; render(); },
  'corr-qty-inc': () => { if (!S.corr) return; const t = S.txns.find(x => x.no === S.corr.no); const max = Math.max(1, t.items[0].qty - 1); if (S.corr.qty >= max) { toast('Koreksi hanya untuk pengurangan jumlah cup.'); return; } S.corr.qty++; S.corr.checked = false; render(); },
  'corr-jenis': el => { if (!S.corr) return; S.corr.jenis = el.dataset.v; render(); },
  'corr-check': () => { if (!S.corr) return; S.corr.checked = !S.corr.checked; render(); },
  'corr-submit': () => {
    if (!S.corr) return;
    if (!S.corr.checked) { toast('Centang pernyataan koreksi terlebih dahulu.'); return; }
    if (!S.corr.alasan.trim()) { toast('Tuliskan alasan koreksi.'); return; }
    S.modal = 'owner-approve'; render();
  },
  'corr-reject': () => { if (S.corr) S.corr.rejected = true; S.modal = null; toast('Koreksi ditolak Owner — data transaksi tidak berubah.'); render(); },
  'corr-approve': () => { applyCorrection(); S.modal = null; S.screen = 'recap-correct-applied'; toast('Koreksi disetujui Owner dan diterapkan sistem.'); render(); },
});

/* ---------------- OWNER APPROVAL MODAL ---------------- */
function ownerModal() {
  const c = S.corr; if (!c) return '';
  const t = S.txns.find(x => x.no === c.no); const item = t.items[0];
  const st = shiftTotals();
  const newTotal = c.qty * item.price;
  const newGross = st.gross - t.total + newTotal;
  const isQris = t.method === 'QRIS';
  const newQris = isQris ? st.qris - t.total + newTotal : st.qris;
  const newTunai = isQris ? st.tunai : st.tunai - t.total + newTotal;
  return `<div class="overlay" data-act="overlay-close">
    <div class="modal owner-modal">
      <div class="om-head">
        <div><div class="eyebrow">PERSETUJUAN OWNER · #CR-2025-005</div><h2>Persetujuan Owner</h2><p>Pengajuan koreksi <b>${t.no}</b> · ${item.name} (${item.size === 'KECIL' ? 'Kecil' : 'Jumbo'}) oleh Kasir Siti.</p></div>
        <span class="pill dark mono">OWNER · HENDRA</span>
      </div>
      <div class="om-rows">
        <div class="om-row"><span>Jumlah cup</span><b class="mono old">${item.qty} cup</b>${ico('arrow-right', 15)}<b class="mono new">${c.qty} cup</b></div>
        <div class="om-row"><span>Subtotal ${t.no}</span><b class="mono old">${rp(t.total)}</b>${ico('arrow-right', 15)}<b class="mono new">${rp(newTotal)}</b></div>
        <div class="om-row"><span>Total penjualan shift</span><b class="mono old">${rp(st.gross)}</b>${ico('arrow-right', 15)}<b class="mono new">${rp(newGross)}</b></div>
        <div class="om-row"><span>Penerimaan ${isQris ? 'QRIS' : 'Tunai'}</span><b class="mono old">${rp(isQris ? st.qris : st.tunai)}</b>${ico('arrow-right', 15)}<b class="mono new">${rp(isQris ? newQris : newTunai)}</b></div>
      </div>
      <div class="om-reason"><span class="mono lbl">ALASAN PENGAJUAN · ${esc(c.jenis).toUpperCase()}</span><p>${esc(c.alasan)}</p></div>
      <div class="om-note">${ico('alert', 14)} Jika ditolak, data transaksi tetap. Jika disetujui, rekap shift dan kas sistem diperbarui.</div>
      <div class="om-actions">
        <button class="btn btn-ghost btn-lg" data-act="corr-reject">${ico('x', 16)} Tolak</button>
        <button class="btn btn-olive btn-xl" data-act="corr-approve">${ico('check', 18, 2.4)} Setujui Koreksi</button>
      </div>
    </div>
  </div>`;
}

function applyCorrection() {
  const c = S.corr; if (!c) return null;
  const before = shiftTotals();
  const tx = S.txns.find(t => t.no === c.no); if (!tx) return null;
  const item = tx.items[0];
  const oldQty = item.qty, oldTotal = tx.total;
  item.qty = c.qty; tx.total = c.qty * item.price; tx.status = 'DIKOREKSI'; tx.fresh = false;
  tx.corr = { from: oldQty, to: c.qty, jenis: c.jenis, reason: c.alasan };
  const after = shiftTotals();
  S.corrDone = { no: c.no, name: item.name, size: item.size, jenis: c.jenis, reason: c.alasan, before, after, oldTotal, newTotal: tx.total, oldQty, newQty: c.qty, method: tx.method };
  S.markedTrx = null;
  return S.corrDone;
}

/* ---------------- 19 · KOREKSI DITERAPKAN ---------------- */
function rRecapApplied() {
  const d = S.corrDone;
  if (!d) return shell(`<div class="done-wrap"><div class="done-card card pad"><div class="eyebrow">KOREKSI DITERAPKAN</div><h1 class="display sm">Belum ada koreksi <em>yang diterapkan.</em></h1><p class="lead">Ajukan koreksi transaksi lalu setujui sebagai Owner untuk melihat ringkasan perubahan data.</p><div class="done-actions"><button class="btn btn-olive btn-xl" data-act="go" data-to="recap-correct">Pilih Transaksi ${ico('arrow-right', 18)}</button></div></div></div>`, { steps: RECAP_STEPS, active: 3, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>` });
  const b = d.before, a = d.after;
  const payLabel = b.qris !== a.qris ? 'Penerimaan QRIS' : 'Penerimaan Tunai';
  const payBefore = b.qris !== a.qris ? b.qris : b.tunai;
  const payAfter = b.qris !== a.qris ? a.qris : a.tunai;
  return shell(`
    ${pageHead('KOREKSI DATA DITERAPKAN · AUTO-SYNC', 'Koreksi diterapkan <em>oleh sistem</em>', 'Sistem telah mengoreksi data transaksi dan buku kas secara otomatis.', `<span class="pill olive solid mono">${ico('check', 12, 2.6)} DISETUJUI · 14:42:09 WIB · AUTO-SYNC</span>`)}
    <section class="card ap-card">
      <div class="ap-head">
        <div><div class="eyebrow">RINGKASAN PERUBAHAN DATA · ${d.no}</div><h2 class="h-md">${d.name} · ${d.size === 'KECIL' ? 'Kecil' : 'Jumbo'} <span class="pill amber mono">${esc(d.jenis).toUpperCase()}</span></h2></div>
        <span class="pill mono">OWNER: HENDRA · APPROVED</span>
      </div>
      <div class="tbl ap-tbl">
        <div class="tr th"><span>KOMPONEN DATA</span><span>SEBELUM KOREKSI</span><span>SESUDAH KOREKSI</span><span>STATUS</span></div>
        <div class="tr ap-row"><span><b>Jumlah Cup ${d.no}</b><small class="mono">${d.name} · ${d.size}</small></span><span class="mono old">${d.oldQty} cup</span><span class="mono new">${d.newQty} cup</span><span><span class="status ok">✓ DISETUJUI</span></span></div>
        <div class="tr ap-row"><span><b>Total Nilai ${d.no}</b><small class="mono">Subtotal transaksi</small></span><span class="mono old">${rp(d.oldTotal)}</span><span class="mono new">${rp(d.newTotal)}</span><span><span class="status warn">BERKURANG ${rp(Math.abs(d.newTotal - d.oldTotal)).toUpperCase()}</span></span></div>
        <div class="tr ap-row"><span><b>Total Penjualan Shift</b><small class="mono">Omzet kotor shift pagi</small></span><span class="mono old">${rp(b.gross)}</span><span class="mono new">${rp(a.gross)}</span><span><span class="status ok">✓ TERKOREKSI</span></span></div>
        <div class="tr ap-row"><span><b>${payLabel}</b><small class="mono">Kas masuk metode ${b.qris !== a.qris ? 'QRIS' : 'Tunai'}</small></span><span class="mono old">${rp(payBefore)}</span><span class="mono new">${rp(payAfter)}</span><span><span class="status ok">✓ TERKOREKSI</span></span></div>
        <div class="tr ap-row"><span><b>Total Akumulasi Cup</b><small class="mono">Seluruh transaksi shift</small></span><span class="mono old">${b.cups} cup</span><span class="mono new">${a.cups} cup</span><span><span class="status ok">✓ TERKOREKSI (−${b.cups - a.cups} CUP)</span></span></div>
      </div>
      <div class="ap-note">${ico('sync', 15)} <span>Buku kas shift berjalan telah disinkronkan secara realtime. Stok buah <b>Durian</b> dan <b>Cup Jumbo</b> telah disesuaikan kembali ke gudang operasional.</span></div>
      <div class="ap-foot">
        <div class="mono ap-sign">${ico('lock', 12)} LOG AUDIT: CR-2025-005 · KASIR SITI → OWNER HENDRA · 14:42:09 WIB</div>
        <button class="btn btn-olive btn-xl" data-act="go" data-to="recap-check">Lanjut: Pengecekan Akhir Shift ${ico('arrow-right', 18)}</button>
      </div>
    </section>
  `, { steps: RECAP_STEPS, active: 3, right: `<span class="pill olive"><span class="dot"></span>KOREKSI DITERAPKAN</span><span class="pill mono">${d.no}</span>` });
}

/* ---------------- 20 · PENGECEKAN AKHIR SHIFT ---------------- */
function rRecapCheck() {
  const t = shiftTotals();
  const kas = MODAL_AWAL + t.tunai;
  return shell(`
    <div class="chk-wrap">
      <div class="chk-head">
        <div class="eyebrow">PENGECEKAN AKHIR SHIFT · TAHAP VERIFIKASI SEBELUM REKONSILIASI KAS</div>
        <h1 class="display sm">Shift sudah <em>selesai?</em></h1>
        <p class="lead">Pastikan seluruh transaksi shift pagi telah diverifikasi sebelum melakukan tutup shift dan rekonsiliasi kas fisik.</p>
      </div>
      <div class="chk-grid">
        <section class="card chk-sum">
          <div class="chk-sh"><div><div class="eyebrow">KONSOLIDASI OPERASIONAL</div><h2 class="h-md">Ringkasan Shift Pagi (08:00 – 16:00)</h2></div><span class="pill mono">${ico('clock', 13)} 08:00 – 16:00 WIB</span></div>
          <div class="chk-stats">
            <div class="cs"><span class="mono lbl">TOTAL TRANSAKSI</span><b>${t.n}</b><small>Semua terekam</small></div>
            <div class="cs"><span class="mono lbl">CUP DISAJIKAN</span><b>${t.cups}</b><small>Reguler &amp; Large · K ${t.kecil} / J ${t.jumbo}</small></div>
            <div class="cs"><span class="mono lbl">PENJUALAN AKHIR</span><b class="mono">${rp(t.gross)}</b><small>Net sesudah koreksi</small></div>
            <div class="cs ${t.corr ? 'amber' : ''}"><span class="mono lbl">KOREKSI DISETUJUI</span><b>${t.corr} <small>Transaksi</small></b><small>${t.corr ? 'Disetujui owner' : 'TIDAK ADA'}</small></div>
          </div>
          <div class="chk-detail">
            <div class="ck-row"><span>Kas Modal Awal <small class="mono">(Cash Drawer)</small></span><b class="mono">${rp(MODAL_AWAL)}</b></div>
            <div class="ck-row"><span>Penjualan Tunai <small class="mono">(${t.nTunai} transaksi)</small></span><b class="mono">${rp(t.tunai)}</b></div>
            <div class="ck-row hl"><span>TOTAL KAS TUNAI SISTEM DI LACI</span><b class="mono">${rp(kas)}</b></div>
            <div class="ck-row"><span>QRIS <small class="mono">Non-Tunai Masuk Bank · ${t.nQris} transaksi</small></span><b class="mono">${rp(t.qris)}</b></div>
          </div>
        </section>
        <section class="chk-loop">
          <div class="loop-card">
            <div class="loop-ic">${ico('refresh', 22)}</div>
            <b>Alur loop verifikasi</b>
            <p>Jika shift <b>belum selesai</b> atau kasir menemukan transaksi salah lainnya, pilih <b>“Tidak”</b> untuk kembali ke Layar 4 (Pemeriksaan Transaksi Salah Input). Pilih <b>“Ya”</b> untuk melanjutkan ke penghitungan fisik uang laci.</p>
          </div>
          <div class="chk-actions">
            <button class="btn btn-ghost btn-xl w100" data-act="go" data-to="recap-correct">${ico('arrow-left', 18)} TIDAK — Kembali Cek Koreksi</button>
            <button class="btn btn-olive btn-xl w100" data-act="to-cashcount">YA — Hitung Kas Fisik ${ico('arrow-right', 18)}</button>
          </div>
        </section>
      </div>
    </div>
  `, { steps: RECAP_STEPS, active: 4, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">TERMINAL 01</span>` });
}

Object.assign(ACTIONS, {
  'to-cashcount': () => { S.cashCounts = { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 }; S.cashKeypad = ''; S.screen = 'recap-cashcount'; render(); },
});

/* ---------------- 21 · HITUNG KAS FISIK ---------------- */
function rRecapCash() {
  const t = shiftTotals();
  const kas = MODAL_AWAL + t.tunai;
  if (!S.cashCounts) S.cashCounts = { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 };
  const counts = S.cashCounts;
  const fisik = cashTotal();
  const diff = fisik - kas;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'];
  let pill;
  if (fisik === 0) pill = `<span class="status neutral">BELUM DIINPUT</span>`;
  else if (diff === 0) pill = `<span class="status ok">✓ SEIMBANG</span>`;
  else if (diff < 0) pill = `<span class="status bad">KURANG ${rp(Math.abs(diff))}</span>`;
  else pill = `<span class="status warn">LEBIH ${rp(diff)}</span>`;

  const denomRows = DENOMS.map(d => `<div class="dn-row">
    <span class="dn-name"><b>${d.label}</b><small class="mono">${d.unit.toUpperCase()}</small></span>
    <span class="qty lg"><button data-act="den-dec" data-d="${d.v}" aria-label="Kurangi">${ico('minus', 14, 2.4)}</button><span class="mono">${counts[d.v] || 0}</span><button data-act="den-inc" data-d="${d.v}" aria-label="Tambah">${ico('plus', 14, 2.4)}</button></span>
    <span class="dn-sub mono">${rp((counts[d.v] || 0) * d.v)}</span>
  </div>`).join('');

  return shell(`
    ${pageHead('AUDIT TERMINAL KASIR · INPUT KAS FISIK AKHIR', 'Hitung kas fisik <em>laci</em>', 'Masukkan jumlah lembar dan koin uang tunai yang ada di laci kasir, atau ketik totalnya langsung pada keypad.', `<span class="pill mono">LACI 01</span><span class="pill olive"><span class="dot"></span>STATUS: EDITING</span>`)}
    <div class="kf-grid">
      <section class="card kf-left">
        <div class="kf-sys">
          <div class="eyebrow">KAS MENURUT SISTEM</div>
          <div class="kf-sys-rows">
            <div><span>Modal Awal</span><b class="mono">${rp(MODAL_AWAL)}</b></div>
            <div><span>Total Penjualan Tunai</span><b class="mono">${rp(t.tunai)}</b></div>
          </div>
          <div class="kf-sys-total"><span class="mono">TOTAL KAS SISTEM</span><b class="mono">${rp(kas)}</b></div>
        </div>
        <div class="kf-table">
          <div class="field-lbl mono">TABEL HITUNG PECAHAN KERTAS / KOIN</div>
          ${denomRows}
          <div class="dn-total"><span class="mono">TOTAL FISIK HITUNG MANUAL</span><span class="dn-total-r"><b class="mono">${rp(fisik)}</b>${pill}</span></div>
        </div>
        <div class="kf-note mono">${ico('alert', 13)} PERHITUNGAN FISIK KAS LACI HARUS DIHITUNG TANPA MANIPULASI. SEGALA SELISIH AKAN OTOMATIS TERCATAT DALAM LEMBAR BERITA ACARA PENUTUPAN SHIFT.</div>
      </section>

      <section class="card kf-right">
        <div class="eyebrow">INPUT UANG FISIK KASIR</div>
        <div class="kf-display">
          <span class="field-lbl mono">JUMLAH UANG FISIK DI LACI KAS</span>
          <div class="cd-val"><span class="cd-cur">Rp</span><span class="cd-num">${fmtNum(fisik)}</span></div>
          <div class="kf-target mono">TARGET KAS SISTEM: <b>${rp(kas)}</b> · ${diff === 0 && fisik > 0 ? 'SEIMBANG' : diff < 0 ? `KURANG ${rp(Math.abs(diff))}` : diff > 0 ? `LEBIH ${rp(diff)}` : 'BELUM ADA INPUT'}</div>
        </div>
        <div class="quick-row">
          <button class="quick pas" data-act="cashpas">Uang Pas (${Math.round(kas / 1000)}K)</button>
          <button class="quick ghost" data-act="cash-reset">${ico('refresh', 13)} Reset</button>
        </div>
        <div class="keypad">
          ${keys.map(k => k === 'del' ? `<button class="key del" data-act="cashkey" data-k="del">Hapus</button>` : `<button class="key" data-act="cashkey" data-k="${k}">${k}</button>`).join('')}
        </div>
        <div class="kf-status">
          <span class="mono lbl">STATUS REKONSILIASI</span>
          <div class="kf-status-line ${fisik === 0 ? '' : diff === 0 ? 'ok' : 'bad'}">${fisik === 0 ? 'Masukkan jumlah uang fisik di laci kasir untuk melihat status rekonsiliasi.' : diff === 0 ? `Kas fisik sesuai dengan sistem — ${rp(kas)}.` : diff < 0 ? `Kas fisik kurang ${rp(Math.abs(diff))} dari sistem.` : `Kas fisik lebih ${rp(diff)} dari sistem.`}</div>
        </div>
        <button class="btn btn-olive btn-xl w100" data-act="to-reconcile" ${fisik <= 0 ? 'disabled' : ''}>Konfirmasi Hitung Fisik ${ico('arrow-right', 18)}</button>
        <button class="btn btn-ghost btn-md w100" data-act="go" data-to="recap-check">${ico('arrow-left', 14)} Kembali</button>
      </section>
    </div>
  `, { steps: RECAP_STEPS, active: 4, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">LACI 01</span>` });
}

Object.assign(ACTIONS, {
  'den-inc': el => { if (!S.cashCounts) S.cashCounts = {}; const d = +el.dataset.d; S.cashCounts[d] = (S.cashCounts[d] || 0) + 1; S.cashKeypad = String(cashTotal()); render(); },
  'den-dec': el => { if (!S.cashCounts) S.cashCounts = {}; const d = +el.dataset.d; S.cashCounts[d] = Math.max(0, (S.cashCounts[d] || 0) - 1); S.cashKeypad = String(cashTotal()); render(); },
  'cashpas': () => { const t = shiftTotals(); const kas = MODAL_AWAL + t.tunai; S.cashCounts = greedyCounts(kas); S.cashKeypad = String(cashTotal()); render(); },
  'cash-reset': () => { S.cashCounts = { 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0 }; S.cashKeypad = ''; render(); },
  'cashkey': el => {
    const k = el.dataset.k; let kp = S.cashKeypad || '';
    if (k === 'del') kp = kp.slice(0, -1);
    else if (kp.length < 9) { if (kp === '' && (k === '0' || k === '000')) { /* ignore */ } else kp = (kp + k).slice(0, 9); }
    S.cashKeypad = kp;
    S.cashCounts = greedyCounts(parseInt(kp || '0', 10));
    render();
  },
  'to-reconcile': () => { if (cashTotal() <= 0) { toast('Masukkan jumlah uang fisik terlebih dahulu.'); return; } go('recap-reconcile'); },
});

/* ---------------- 22 · REKONSILIASI KAS ---------------- */
function rRecapReconcile() {
  const t = shiftTotals();
  const kas = MODAL_AWAL + t.tunai;
  const fisik = cashTotal();
  const diff = fisik - kas;
  const balanced = diff === 0;
  return shell(`
    ${pageHead('REKONSILIASI KAS AKHIR · AUDIT SHIFT #0812', 'Rekonsiliasi <em>kas akhir</em>', 'Sistem membandingkan catatan kas tunai pada buku kasir dengan hasil hitung fisik uang di laci.', `<span class="pill ${balanced ? 'olive' : 'terra'}"><span class="dot"></span>${balanced ? 'KAS SEIMBANG' : 'TERDAPAT SELISIH'}</span>`)}
    <div class="rx-grid">
      <section class="card rx-left">
        <div class="eyebrow">PERBANDINGAN KAS SISTEM VS FISIK</div>
        <div class="rx-tiles">
          <div class="rx-tile"><span class="mono">KAS SISTEM</span><b class="mono">${rp(kas)}</b><small>Modal ${rp(MODAL_AWAL)} + tunai ${rp(t.tunai)}</small></div>
          <div class="rx-tile"><span class="mono">KAS FISIK</span><b class="mono">${rp(fisik)}</b><small>Hasil hitung laci kasir</small></div>
          <div class="rx-tile ${balanced ? 'ok' : 'bad'}"><span class="mono">SELISIH</span><b class="mono">${balanced ? 'Rp 0' : rpSigned(diff)}</b><small>${balanced ? 'SEIMBANG' : diff < 0 ? 'KURANG' : 'LEBIH'}</small></div>
        </div>
        <div class="rx-banner ${balanced ? 'ok' : 'bad'}">
          <span class="rx-b-ic">${balanced ? ico('check', 22, 2.4) : ico('alert', 22)}</span>
          <div><b>${balanced ? 'Kas fisik seimbang dengan catatan sistem.' : diff < 0 ? `Kas fisik kurang ${rp(Math.abs(diff))} dari catatan sistem.` : `Kas fisik lebih ${rp(diff)} dari catatan sistem.`}</b><small>${balanced ? 'Tidak ada selisih antara buku kas dan uang fisik di laci.' : 'Selisih akan dicatat pada berita acara penutupan shift dan wajib disertai alasan.'}</small></div>
        </div>
        <div class="rx-comp">
          <div><span class="mono">MODAL AWAL</span><b class="mono">${rp(MODAL_AWAL)}</b></div>
          <span class="plus">+</span>
          <div><span class="mono">PENJUALAN TUNAI</span><b class="mono">${rp(t.tunai)}</b></div>
          <span class="plus">=</span>
          <div><span class="mono">KAS SISTEM</span><b class="mono">${rp(kas)}</b></div>
          <span class="plus qr">·</span>
          <div><span class="mono">QRIS (BANK)</span><b class="mono">${rp(t.qris)}</b></div>
        </div>
        <div class="rx-hash mono">VALIDASI HASH TRANSAKSI: SHA256-TP-0812-OK · TIMESTAMP: 14:02:11 WIB · PARAF: [ TERVERIFIKASI ]</div>
      </section>

      <section class="card rx-right">
        <div class="eyebrow">RINGKASAN REKAPITULASI</div>
        <div class="rx-rows">
          <div><span>Total transaksi selesai</span><b class="mono">${t.n} transaksi</b></div>
          <div><span>Total volume minuman</span><b class="mono">${t.cups} cup</b></div>
          <div class="hl"><span>Total omset penjualan</span><b class="mono">${rp(t.gross)}</b></div>
          <div><span>Realisasi penjualan tunai</span><b class="mono">${rp(t.tunai)}</b></div>
          <div><span>Realisasi penjualan QRIS</span><b class="mono">${rp(t.qris)}</b></div>
          <div><span>Koreksi transaksi kasir</span><b class="mono">${t.corr ? `${t.corr} DISETUJUI` : '— TIDAK ADA'}</b></div>
        </div>
        ${balanced
      ? `<div class="rx-note ok">${ico('check', 15, 2.4)} <span>Kas fisik sudah seimbang. Laporan siap difinalisasi ke dokumen penutupan shift.</span></div>`
      : `<div class="rx-note warn">${ico('alert', 15)} <span>Terdapat selisih kas fisik sebesar <b>${rp(Math.abs(diff))}</b> (${diff < 0 ? 'kurang' : 'lebih'}). Jika ada salah hitung atau uang terselip, kasir dapat menekan tombol <b>“← Ubah Kas Fisik”</b> sebelum melanjutkan ke finalisasi laporan akhir.</span></div>`}
        <button class="btn btn-olive btn-xl w100" data-act="go" data-to="recap-document">Lanjut ke Laporan ${ico('arrow-right', 18)}</button>
        <button class="btn btn-ghost btn-md w100" data-act="go" data-to="recap-cashcount">${ico('arrow-left', 14)} Ubah Kas Fisik</button>
      </section>
    </div>
  `, { steps: RECAP_STEPS, active: 4, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">REKONSILIASI</span>` });
}

/* ---------------- 23 · LAPORAN PENUTUPAN ---------------- */
function rRecapDocument() {
  const t = shiftTotals();
  const kas = MODAL_AWAL + t.tunai;
  const fisik = cashTotal();
  const diff = fisik - kas;
  const balanced = diff === 0;
  const low = lowMats();
  const r = S.report;
  const filename = `Laporan_Shift_Pagi_24102024_Siti.${r.format === 'PDF' ? 'pdf' : 'xlsx'}`;
  const canSave = balanced || !!r.alasan;
  return shell(`
    ${pageHead('DOKUMEN RESMI TUTUP BUKU · ARC-SHFT-20241024', 'Laporan penutupan shift · <em>Tuan Pucok</em>', 'Dokumen final rekapitulasi penjualan, rekonsiliasi kas, dan peringatan stok untuk diarsipkan serta dikunci ke server pusat.', `<span class="pill mono">ARC-SHFT-20241024</span><span class="pill olive"><span class="dot"></span>SIAP DIKUNCI</span>`)}
    <div class="doc-grid">
      <section class="card doc-paper">
        <div class="dp-head">
          <div class="dp-brand"><div class="dp-logo">TP</div><div><b>TUAN PUCOK</b><small class="mono">SPESIALIS JUS &amp; KOCOK BUAH · LOWOKWARU 02 — MALANG</small></div></div>
          <span class="pill dark mono">DOKUMEN RESMI</span>
        </div>
        <div class="dp-title">
          <h2>LAPORAN PENUTUPAN SHIFT</h2>
          <div class="dp-meta mono"><span>WAKTU PENCETAKAN / KUNCI: <b>24 Oktober 2024 · 16:05 WIB</b></span><span>UNIT OPERASIONAL / PETUGAS: <b>Tuan Pucok Lowokwaru 02 · Kasir: Siti (Kasir #01)</b></span></div>
        </div>
        <div class="dp-sec">
          <div class="dp-sec-h mono"><span>1</span> RINGKASAN REKAPITULASI OMZET</div>
          <div class="dp-rows">
            <div><span>Total Transaksi Struk</span><b class="mono">${t.n} Struk <small>/ ${t.cups} Cup Terjual</small></b></div>
            <div><span>Metode Pembayaran — TUNAI</span><b class="mono">${rp(t.tunai)}</b></div>
            <div><span>Metode Pembayaran — NON-TUNAI (QRIS)</span><b class="mono">${rp(t.qris)}</b></div>
            <div class="hl"><span>TOTAL OMZET BRUTO</span><b class="mono">${rp(t.gross)}</b></div>
            <div><span>Catatan Koreksi Transaksi</span><b class="mono">${t.corr ? `${t.corr} KOREKSI DISETUJUI` : 'TIDAK ADA'}</b></div>
          </div>
        </div>
        <div class="dp-sec">
          <div class="dp-sec-h mono"><span>2</span> REKONSILIASI KAS LACI</div>
          <div class="dp-rows">
            <div><span>Modal Awal</span><b class="mono">${rp(MODAL_AWAL)}</b></div>
            <div><span>Sistem Masuk (Kas Tunai Sistem)</span><b class="mono">${rp(kas)}</b></div>
            <div><span>Fisik Nyata (Hitung Laci)</span><b class="mono">${rp(fisik)}</b></div>
            <div class="hl ${balanced ? 'ok' : 'bad'}"><span>STATUS AKHIR</span><b class="mono">${balanced ? '✓ SEIMBANG · Rp 0' : `${diff < 0 ? 'KURANG' : 'LEBIH'} · ${rpSigned(diff)}`}</b></div>
          </div>
        </div>
        <div class="dp-sec">
          <div class="dp-sec-h mono"><span>3</span> PERINGATAN LOGISTIK &amp; BAHAN BAKU MENIPIS</div>
          ${low.length
      ? `<div class="dp-low">${low.map(m => `<div class="dp-low-row"><span class="dp-low-ic">${m.emoji}</span><div><b>${m.name}</b><small class="mono">Batas Minimum: ${m.min} ${m.unit}</small></div><span class="status ${m.stock <= 0 ? 'bad' : 'warn'}">SISA ${m.stock} ${m.unit.toUpperCase()}</span></div>`).join('')}</div>`
      : `<div class="dp-safe">${ico('check', 16, 2.4)} Semua bahan baku berada di atas batas minimum ✓</div>`}
        </div>
        <div class="dp-foot mono">DOKUMEN DIHASILKAN OTOMATIS OLEH SISTEM POS KASIR TUAN PUCOK · REG-01 · ${OUTLET.ig}</div>
      </section>

      <section class="card doc-right">
        <div class="eyebrow">PENGATURAN ARSIP &amp; DISPOSISI</div>
        <div class="field">
          <span class="field-lbl mono">NAMA BERKAS LAPORAN [AUTO-GENERATED]</span>
          <div class="doc-file mono">${ico('receipt', 15)} <span>${filename}</span></div>
        </div>
        <div class="field">
          <span class="field-lbl mono">FORMAT DOKUMEN</span>
          <div class="fmt-grid">
            <button class="fmt-card ${r.format === 'PDF' ? 'on' : ''}" data-act="doc-format" data-f="PDF"><span class="fmt-ic">${ico('receipt', 20)}</span><b>PDF</b><small>DOKUMEN PDF RESMI (.PDF)</small></button>
            <button class="fmt-card ${r.format === 'XLSX' ? 'on' : ''}" data-act="doc-format" data-f="XLSX"><span class="fmt-ic">${ico('grid', 20)}</span><b>XLSX</b><small>SPREADSHEET EXCEL (.XLSX)</small></button>
          </div>
        </div>
        ${balanced ? `
        <div class="field">
          <span class="field-lbl mono">CATATAN TAMBAHAN SHIFT (OPSIONAL)</span>
          <textarea class="ta" data-input="reportCatatan" rows="3" placeholder="Contoh: shift berjalan lancar, stok buah segar diterima pagi ini…">${esc(r.catatan)}</textarea>
        </div>` : `
        <div class="field">
          <span class="field-lbl mono">ALASAN SELISIH KAS (WAJIB · SELISIH ${rpSigned(diff)})</span>
          <div class="chips wrap col">${SELISIH_ALASAN.map(a => `<button class="chip ${r.alasan === a ? 'on' : ''}" data-act="doc-alasan" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div>
          <textarea class="ta" data-input="reportCatatan" rows="2" placeholder="Catatan tambahan (opsional)…">${esc(r.catatan)}</textarea>
        </div>`}
        <div class="doc-integrity">${ico('lock', 15)} <span>Laporan telah ditinjau bersama kasir &amp; siap dikunci secara permanen di server terminal.</span></div>
        <div class="doc-actions">
          ${!canSave ? `<div class="gate-warn">${ico('alert', 14)} Pilih alasan selisih kas terlebih dahulu untuk mengaktifkan tombol kunci laporan.</div>` : ''}
          <button class="btn btn-olive btn-xl w100" data-act="save-report" ${canSave ? '' : 'disabled'}>${ico('lock', 18)} Kunci &amp; Simpan Laporan</button>
          <div class="doc-save-status mono"><span>STATUS PENYIMPANAN</span><b>LOKAL &amp; AWAN</b></div>
          <button class="btn btn-ghost btn-md w100" data-act="go" data-to="recap-reconcile">${ico('arrow-left', 14)} Kembali ke Rekonsiliasi</button>
        </div>
      </section>
    </div>
  `, { steps: RECAP_STEPS, active: 5, right: `<span class="pill mono">SHIFT PAGI · 08:00–16:00</span><span class="pill mono">DOKUMEN RESMI</span>` });
}

INPUTS.reportCatatan = el => { S.report.catatan = el.value; };
Object.assign(ACTIONS, {
  'doc-format': el => { S.report.format = el.dataset.f; render(); },
  'doc-alasan': el => { S.report.alasan = S.report.alasan === el.dataset.v ? '' : el.dataset.v; render(); },
  'save-report': () => {
    const t = shiftTotals(); const kas = MODAL_AWAL + t.tunai; const fisik = cashTotal(); const diff = fisik - kas;
    if (diff !== 0 && !S.report.alasan) { toast('Pilih alasan selisih kas terlebih dahulu.'); return; }
    S.reportSaved = {
      id: 'RKP-20241024-S1-001', at: '24 Okt 2024 · 16:08:42 WIB',
      file: `Laporan_Shift_Pagi_24102024_Siti.${S.report.format === 'PDF' ? 'pdf' : 'xlsx'}`,
      format: S.report.format, diff, gross: t.gross, n: t.n, cups: t.cups, fisik, kas,
    };
    S.screen = 'recap-done'; toast('Laporan penutupan shift berhasil disimpan.'); render();
  },
});

/* ---------------- 24 · LAPORAN TERSIMPAN ---------------- */
function rRecapDone() {
  const sv = S.reportSaved;
  const t = shiftTotals();
  return shell(`
    <div class="done-wrap dark-tint">
      <div class="done-card card success">
        <div class="done-ic">${ico('check', 38, 2.6)}</div>
        <div class="eyebrow">SINKRONISASI SELESAI · SHIFT RESMI DITUTUP</div>
        <h1 class="display sm">Laporan berhasil <em>disimpan!</em></h1>
        <p class="lead">Rekapitulasi penjualan shift pagi (08:00 – 16:00) telah dikunci secara permanen dan disinkronkan ke sistem cloud pusat Tuan Pucok.</p>
        <div class="done-strip two">
          <div><span class="mono">ID LAPORAN</span><b class="mono">${sv ? sv.id : 'RKP-20241024-S1-001'}</b></div>
          <div><span class="mono">WAKTU SIMPAN</span><b class="mono">${sv ? sv.at : '24 Okt 2024 · 16:08:42 WIB'}</b></div>
          <div><span class="mono">FILE TERBITAN</span><b class="mono">${sv ? esc(sv.file) : 'Laporan_Shift_Pagi_24102024_Siti.pdf'}</b></div>
          <div><span class="mono">STATUS TRANSMISI</span><b>100% SUKSES TERKIRIM KE OWNER</b></div>
        </div>
        <div class="done-strip three">
          <div><span class="mono">TOTAL PENDAPATAN</span><b class="mono">${rp(t.gross)}</b></div>
          <div><span class="mono">TOTAL TRANSAKSI</span><b class="mono">${t.n} Struk · ${t.cups} Cup</b></div>
          <div><span class="mono">STATUS SELISIH</span><b class="mono">${sv && sv.diff !== 0 ? `SELISIH ${rpSigned(sv.diff)}` : 'RP 0 (SEIMBANG)'}</b></div>
        </div>
        <p class="done-note">Laporan dapat ditinjau dan dicetak ulang kapan saja melalui menu riwayat rekapitulasi pada portal analitik owner maupun terminal cabang.</p>
        <div class="done-actions">
          <button class="btn btn-olive btn-xl" data-act="go" data-to="home">${ico('home', 18)} Kembali ke Beranda ${ico('arrow-right', 18)}</button>
        </div>
        <div class="done-sign mono">${ico('lock', 12)} ARC-SHFT-20241024 · LAPORAN TERKUNCI PERMANEN · CLOUD POS TUAN PUCOK</div>
      </div>
    </div>
  `, { steps: RECAP_STEPS, active: 6, right: `<span class="pill olive"><span class="dot"></span>SHIFT DITUTUP</span><span class="pill mono">LAPORAN TERKIRIM</span>` });
}
