/* ============================================================
   TUAN PUCOK POS — Modul Manajemen Stok & Bahan Baku
   ============================================================ */

function matStatus(m) { return m.stock <= 0 ? 'HABIS' : m.stock <= m.min ? 'MENIPIS' : 'AMAN'; }
function lowMats() { return S.materials.filter(m => matStatus(m) !== 'AMAN'); }
function stockList() {
  const q = S.stockSearch.trim().toLowerCase();
  return S.materials.filter(m => {
    if (S.stockFilter !== 'Semua' && catLabel(m.cat) !== S.stockFilter) return false;
    if (!q) return true;
    return (m.name + ' ' + m.code + ' ' + catLabel(m.cat) + ' ' + m.unit).toLowerCase().includes(q);
  });
}
function stockCountText(list) { return `${list.length} / ${S.materials.length} BAHAN`; }
function roleToggle() {
  return `<div class="role-toggle"><span class="rt-lbl mono">PERAN</span><button class="${S.role === 'karyawan' ? 'on' : ''}" data-act="role" data-role="karyawan">KARYAWAN</button><button class="${S.role === 'owner' ? 'on' : ''}" data-act="role" data-role="owner">OWNER</button></div>`;
}
function stockBar() {
  return stepbar(STOCK_STEPS, S.screen === 'stock-done' ? 6 : S.screen === 'stock-sync' ? 5 : S.screen === 'stock-owner' || S.screen === 'stock-notify' || S.screen === 'stock-threshold' ? 4 : S.screen === 'stock-change' ? 3 : 2, roleToggle());
}

/* ---------------- 09 · STATUS STOK ---------------- */
function stockRows(list) {
  if (!list.length) return `<div class="empty-row">Tidak ada bahan baku yang cocok dengan pencarian “${esc(S.stockSearch)}”.</div>`;
  return list.map(m => {
    const st = matStatus(m);
    const cls = st === 'AMAN' ? 'ok' : st === 'MENIPIS' ? 'warn' : 'bad';
    const pct = st === 'HABIS' ? 0 : Math.max(6, Math.min(100, Math.round(m.stock / (m.min * 2.5) * 100)));
    return `<div class="tr st-row">
      <span class="cell-mat"><span class="mat-ico">${m.emoji}</span><span><b>${m.name}</b><small class="mono">${m.code} · ${catLabel(m.cat).toUpperCase()}</small></span></span>
      <span class="mono dim">${m.unit}</span>
      <span class="st-stock"><b class="mono">${m.stock}</b><small class="mono">${m.unit}</small></span>
      <span class="lvl"><span class="lvl-bar"><i class="${cls}" style="width:${pct}%"></i></span><small class="mono">${pct}%</small></span>
      <span class="mono">${m.min} ${m.unit}</span>
      <span><span class="status ${cls}">${st === 'AMAN' ? '✓ AMAN' : st === 'MENIPIS' ? '! MENIPIS' : '✕ HABIS'}</span></span>
    </div>`;
  }).join('');
}

function rStockStatus() {
  const list = stockList();
  const low = lowMats();
  const habis = S.materials.filter(m => m.stock <= 0);
  return shell(`
    ${pageHead('STATUS STOK &amp; BAHAN BAKU · REAL-TIME · DIPERBARUI BARU SAJA', 'Status stok &amp; <em>bahan baku</em>', 'Pantau sisa kuota bahan baku buah, bubuk topping, dan kemasan cup di outlet Lowokwaru 02.', `<span class="pill olive"><span class="dot"></span>LIVE · GUDANG OUTLET</span><span class="pill mono">${OUTLET.terminal} · LOWOKWARU 02</span>`)}
    <div class="stat-row three">
      <div class="stat-card">
        <div class="sc-ic">${ico('box', 20)}</div>
        <div><span class="mono lbl">TOTAL BAHAN BAKU</span><b class="sc-num">${pad2(S.materials.length)}</b><small>Item terdaftar di gudang outlet</small></div>
      </div>
      <div class="stat-card amber">
        <div class="sc-ic">${ico('alert', 20)}</div>
        <div><span class="mono lbl">STOK MENIPIS · ≤ MINIMUM</span><b class="sc-num">${pad2(low.filter(m => m.stock > 0).length)}</b><small>${low.filter(m => m.stock > 0).map(m => m.name).join(' · ') || 'Tidak ada bahan menipis'}</small></div>
      </div>
      <div class="stat-card terra">
        <div class="sc-ic">${ico('x', 20)}</div>
        <div><span class="mono lbl">STOK HABIS</span><b class="sc-num">${pad2(habis.length)}</b><small>${habis.map(m => m.name).join(' · ') || 'Tidak ada bahan kosong'}</small></div>
      </div>
    </div>

    <section class="card stock-card">
      <div class="st-toolbar">
        <div class="search"><span class="s-ic">${ico('search', 16)}</span><input id="stockSearch" data-input="stockSearch" type="text" placeholder="Cari bahan baku, kode, atau kategori…" value="${esc(S.stockSearch)}" autocomplete="off"><button class="s-clear ${S.stockSearch ? '' : 'hide'}" data-act="stock-search-clear" aria-label="Bersihkan pencarian">${ico('x', 13)}</button></div>
        <div class="chips">${STOCK_CATS.map(c => `<button class="chip ${S.stockFilter === c.label ? 'on' : ''}" data-act="stock-filter" data-f="${c.label}">${c.label}</button>`).join('')}</div>
        <span class="mono count" id="stockCount">${stockCountText(list)}</span>
      </div>
      <div class="tbl st-tbl">
        <div class="tr th"><span>BAHAN BAKU</span><span>SATUAN</span><span>SISA STOK</span><span>LEVEL STOK</span><span>BATAS MINIMUM</span><span>STATUS</span></div>
        <div class="st-rows" id="stockRows">${stockRows(list)}</div>
      </div>
      <div class="st-foot">
        <span class="mono">${ico('sync', 13)} SINKRONISASI RESEP ENGINE AKTIF · PERUBAHAN STOK TERCATAT OTOMATIS PADA SETIAP TRANSAKSI</span>
        <button class="btn btn-olive btn-md" data-act="go" data-to="stock-change">Sumber Perubahan Stok ${ico('arrow-right', 15)}</button>
      </div>
    </section>
  `, { steps: STOCK_STEPS, active: 2, right: roleToggle() });
}

INPUTS.stockSearch = el => {
  S.stockSearch = el.value;
  const list = stockList();
  const rows = document.getElementById('stockRows'); if (rows) rows.innerHTML = stockRows(list);
  const cnt = document.getElementById('stockCount'); if (cnt) cnt.textContent = stockCountText(list);
  const clr = document.querySelector('.s-clear'); if (clr) clr.classList.toggle('hide', !el.value);
};
Object.assign(ACTIONS, {
  'stock-filter': el => { S.stockFilter = el.dataset.f; render(); },
  'stock-search-clear': () => { S.stockSearch = ''; render(); },
});

/* ---------------- 10 · SUMBER PERUBAHAN ---------------- */
function rStockChange() {
  const muts = S.mutations.filter(m => m.note.startsWith('Penjualan TRX-014'));
  const rows = muts.map(m => {
    const mm = mat(m.id);
    return `<div class="tr chg-row">
      <span class="cell-mat"><span class="mat-ico">${mm.emoji}</span><span><b>${mm.name}</b><small class="mono">${mm.code}</small></span></span>
      <span class="mono center">${m.before} <small>${mm.unit}</small></span>
      <span class="mono center minus">−${Math.abs(m.delta)} <small>${mm.unit}</small></span>
      <span class="mono center strong">${mm.stock} <small>${mm.unit}</small></span>
    </div>`;
  }).join('');
  return shell(`
    ${pageHead('SUMBER PERUBAHAN STOK · RECIPE-ENGINE AKTIF', 'Stok berkurang <em>otomatis</em> dari setiap transaksi', 'Setiap transaksi penjualan yang terkonfirmasi langsung memotong kuota bahan baku sesuai resep standar menu.', `<span class="pill olive"><span class="dot"></span>RECIPE-ENGINE: ACTIVE</span>`)}
    <div class="flow-banner dark">
      <div class="fb-step"><span class="fb-ic">${ico('receipt', 18)}</span><div><b>TRANSAKSI PENJUALAN</b><small class="mono">TERKONFIRMASI · STRUK TERBIT</small></div></div>
      <span class="fb-arrow">${ico('arrow-right', 20)}</span>
      <div class="fb-step"><span class="fb-ic">${ico('sync', 18)}</span><div><b>RESEP TERBACA OTOMATIS</b><small class="mono">RECIPE-ENGINE MEMOTONG BAHAN</small></div></div>
      <span class="fb-arrow">${ico('arrow-right', 20)}</span>
      <div class="fb-step"><span class="fb-ic">${ico('box', 18)}</span><div><b>STOK BAHAN BAKU BERKURANG</b><small class="mono">LEDGER MUTASI TERCATAT REAL-TIME</small></div></div>
    </div>
    <div class="chg-grid">
      <section class="card chg-trx">
        <div class="eyebrow">TRANSAKSI TERAKHIR</div>
        <div class="ct-head">
          <div><div class="ct-no">TRX-014</div><div class="mono ct-time">${ico('clock', 13)} 10:45 WIB · SHIFT PAGI</div></div>
          <span class="pill olive solid mono">TUNAI</span>
        </div>
        <div class="ct-items">
          <div class="ct-item"><span class="mat-ico">🥤</span><div><b>Alpukat Kocok Original</b><small class="mono">JUMBO · CUP 22OZ</small></div><span class="mono qty">×1</span></div>
          <div class="ct-item"><span class="mat-ico">🥤</span><div><b>Mangga Keju</b><small class="mono">JUMBO · CUP 22OZ</small></div><span class="mono qty">×1</span></div>
        </div>
        <div class="ct-foot">
          <div><span class="mono lbl">TOTAL BAYAR</span><b class="mono">Rp 30.000</b></div>
          <span class="pill olive mono">${ico('check', 12, 2.6)} RESEP OK · 5 BAHAN TERPOTONG</span>
        </div>
        <div class="ct-note">Sistem membaca resep dari setiap varian menu yang terbayar. Tidak ada input stok manual untuk penjualan — kasir tidak perlu mengurangi stok sendiri.</div>
      </section>
      <section class="card chg-table">
        <div class="ct-head plain"><div><div class="eyebrow">MUTASI OTOMATIS · TRX-014</div><h2 class="h-md">Rincian bahan baku terpotong</h2></div><span class="pill mono">5 BARIS MUTASI</span></div>
        <div class="tbl chg-tbl">
          <div class="tr th"><span>BAHAN BAKU</span><span class="center">STOK SEBELUM</span><span class="center">DIPAKAI</span><span class="center">STOK SEKARANG</span></div>
          ${rows}
        </div>
        <div class="chg-foot">
          <span class="mono">${ico('clock', 13)} DICATAT PUKUL 10:45 WIB · NODE TERMINAL-01</span>
          <button class="btn btn-olive btn-md" data-act="go" data-to="stock-threshold">Cek Batas Minimum ${ico('arrow-right', 15)}</button>
        </div>
      </section>
    </div>
  `, { steps: STOCK_STEPS, active: 3, right: roleToggle() });
}

/* ---------------- 11 · CEK BATAS MINIMUM ---------------- */
function rStockThreshold() {
  const low = lowMats();
  const menipis = low.filter(m => m.stock > 0);
  const habis = low.filter(m => m.stock <= 0);
  const hasLow = low.length > 0;
  const rows = S.materials.map(m => {
    const st = matStatus(m);
    const cls = st === 'AMAN' ? 'ok' : st === 'MENIPIS' ? 'warn' : 'bad';
    const ev = st === 'AMAN' ? 'STOK CUKUP ✓' : st === 'MENIPIS' ? '≤ MINIMUM · MENIPIS' : 'KOSONG · DARURAT';
    return `<div class="tr th-row">
      <span class="cell-mat"><span class="mat-ico">${m.emoji}</span><span><b>${m.name}</b><small class="mono">${m.code}</small></span></span>
      <span class="mono">${m.stock} ${m.unit}</span>
      <span class="mono">${m.min} ${m.unit}</span>
      <span><span class="status ${cls}">${ev}</span></span>
    </div>`;
  }).join('');
  return shell(`
    ${pageHead('CEK BATAS MINIMUM · AMBANG BATAS KEAMANAN STOK', 'Sisa stok ≤ <em>batas minimum?</em>', 'Sistem mengevaluasi seluruh bahan baku terhadap ambang batas minimum. Bahan yang menyentuh batas otomatis memicu notifikasi ke Owner.', `<span class="pill amber"><span class="dot"></span>${low.length} BAHAN MENIPIS</span><span class="pill terra"><span class="dot"></span>${habis.length} BAHAN KOSONG</span>`)}
    <div class="th-grid">
      <section class="card th-decision">
        <div class="eyebrow">LOGIKA KEPUTUSAN OTOMATIS</div>
        <div class="th-root">Sisa stok <b>≤</b> batas minimum?</div>
        <div class="th-branches">
          <div class="th-branch ${hasLow ? 'hit' : ''}">
            <span class="tb-tag amber mono">YA</span>
            <b>Kirim notifikasi ke Owner</b>
            <small>${menipis.length} bahan menipis · ${habis.length} bahan kosong terdeteksi.</small>
          </div>
          <div class="th-branch ${hasLow ? '' : 'hit ok'}">
            <span class="tb-tag olive mono">TIDAK</span>
            <b>Stok normal &amp; aman</b>
            <small>Seluruh bahan berada di atas batas minimum.</small>
          </div>
        </div>
        ${hasLow
      ? `<div class="th-cta-box">
              <p>${low.length} bahan berada pada atau di bawah batas minimum. Notifikasi akan dikirim ke Owner agar segera dilakukan pembelian bahan.</p>
              ${S.notifySent
          ? `<button class="btn btn-olive btn-lg w100" data-act="go" data-to="stock-notify">${ico('bell', 16)} Lihat Notifikasi Terkirim ${ico('arrow-right', 16)}</button>`
          : `<button class="btn btn-amber btn-lg w100" data-act="notify-owner">${ico('bell', 16)} Kirim Notifikasi Stok Menipis ke Owner ${ico('arrow-right', 16)}</button>`}
              <button class="btn btn-ghost btn-md w100" data-act="go" data-to="stock-sync">Lewati &amp; Lanjut ke Update Database ${ico('arrow-right', 14)}</button>
            </div>`
      : `<div class="th-cta-box">
              <div class="safe-banner">${ico('check', 20, 2.4)} <div><b>Status stok normal &amp; aman</b><small>Semua bahan di atas batas minimum. Tidak perlu notifikasi ke Owner.</small></div></div>
              <button class="btn btn-olive btn-lg w100" data-act="go" data-to="stock-sync">Lanjut ke Update Database ${ico('arrow-right', 16)}</button>
            </div>`}
      </section>
      <section class="card th-table">
        <div class="ct-head plain"><div><div class="eyebrow">HASIL EVALUASI · ${S.materials.length} BAHAN BAKU</div><h2 class="h-md">Perbandingan sisa stok vs batas minimum</h2></div><span class="pill mono">AMBANG BATAS PER BAHAN</span></div>
        <div class="tbl th-tbl">
          <div class="tr th"><span>BAHAN BAKU</span><span>SISA STOK</span><span>BATAS MINIMUM</span><span>HASIL EVALUASI</span></div>
          ${rows}
        </div>
      </section>
    </div>
  `, { steps: STOCK_STEPS, active: 4, right: roleToggle() });
}

/* ---------------- 12 · NOTIFIKASI OWNER ---------------- */
function rStockNotify() {
  const low = lowMats();
  return shell(`
    ${pageHead('NOTIFIKASI STOK MENIPIS KE OWNER · AUTO-TRIGGER', 'Peringatan terkirim ke <em>Owner.</em>', 'Sistem telah mengirim peringatan stok menipis ke perangkat Owner sesaat setelah kasir menyelesaikan transaksi.', `<span class="pill olive"><span class="dot"></span>TERKIRIM · 10:46 WIB</span>`)}
    <div class="nf-grid">
      <section class="card nf-status">
        <div class="nf-ok">
          <div class="nf-ic">${ico('bell', 30)}</div>
          <div><span class="pill olive solid mono">${ico('check', 12, 2.6)} NOTIFIKASI TERKIRIM KE OWNER</span><h2>Peringatan diterima Owner.</h2><p>Owner menerima ringkasan stok menipis melalui dua kanal sekaligus.</p></div>
        </div>
        <div class="nf-channels">
          <div class="nf-ch"><span class="nf-ch-ic">${ico('chat', 18)}</span><div><b>WhatsApp Gateway</b><small>Pesan terkirim ke 0812-XXXX-8920</small></div><span class="status ok">✓ TERKIRIM</span></div>
          <div class="nf-ch"><span class="nf-ch-ic">${ico('bell', 18)}</span><div><b>Push Notification</b><small>Terminal App Owner · Online</small></div><span class="status ok">✓ DITERIMA</span></div>
        </div>
        <div class="nf-stat"><b>100%</b><span class="mono">TINGKAT KEBERHASILAN PENGIRIMAN</span></div>
        <div class="nf-target">
          <span class="mono lbl">PENERIMA SASARAN</span>
          <b>HENDRA (OWNER TOKO) · ID: OWN-001</b>
          <small class="mono">Dikirim 10:46 WIB · dari Terminal 01 · Shift Pagi</small>
        </div>
        <div class="nf-log mono">${ico('lock', 12)} LOG KEAMANAN: TRANSAKSI ID #TRX-9941 · KASIR SHIFT PAGI · NODE: TERMINAL-01</div>
      </section>
      <section class="nf-right">
        <div class="nf-phone">
          <div class="nfp-top mono"><span>PUSH NOTIFICATION · OWNER APP</span><span>10:46 WIB</span></div>
          <div class="nfp-card">
            <div class="nfp-head"><span class="nfp-app">TP</span><div><b>TUAN PUCOK OWNER</b><small class="mono">PRIORITAS: TINGGI</small></div><span class="nfp-dot"></span></div>
            <div class="nfp-title">STOK MENIPIS — PERHATIAN</div>
            <div class="nfp-list">${low.map(m => `<div class="nfp-row"><span class="nfp-emoji">${m.emoji}</span><div><b>${m.name}</b><small class="mono">Sisa: ${m.stock} ${m.unit} / Batas Min: ${m.min} ${m.unit}</small></div><span class="status ${m.stock <= 0 ? 'bad' : 'warn'}">${m.stock <= 0 ? '✕ HABIS' : '! MENIPIS'}</span></div>`).join('')}</div>
            <div class="nfp-instr"><span class="mono">INSTRUKSI SISTEM</span>SEGERA LAKUKAN PEMBELIAN / PEMESANAN KE SUPPLIER AGAR OPERASIONAL KASIR TIDAK TERGANGGU.</div>
          </div>
        </div>
        <div class="nf-actions">
          <button class="btn btn-olive btn-xl w100" data-act="open-owner">Buka Tampilan Owner — Pembelian Bahan ${ico('arrow-right', 18)}</button>
          <button class="btn btn-ghost btn-md w100" data-act="go" data-to="stock-sync">Lewati &amp; Lanjut ke Update Database ${ico('arrow-right', 14)}</button>
        </div>
      </section>
    </div>
  `, { steps: STOCK_STEPS, active: 4, right: roleToggle() });
}

/* ---------------- 13 · PEMBELIAN BAHAN (OWNER) ---------------- */
function buyRows() {
  return lowMats().map(m => {
    const q = S.buyQty[m.id] != null ? S.buyQty[m.id] : m.buyStep;
    return { m, q, sub: q * m.buyPrice };
  });
}

function rStockOwner() {
  const rows = buyRows();
  const total = rows.reduce((a, r) => a + r.sub, 0);
  const low = lowMats();
  const canBuy = rows.length > 0 && !!S.buySupplier && total > 0;
  return shell(`
    ${pageHead('TINDAKAN OWNER · PEMBELIAN BAHAN', 'Formulir pembelian / <em>restock bahan</em>', 'Lengkapi jumlah pembelian dan pemasok. Setelah dikonfirmasi, stok bahan dipulihkan dan tercatat sebagai mutasi penambahan.', `<span class="pill dark mono">REF · PO-FORM-V1</span><span class="pill olive"><span class="dot"></span>OWNER AKTIF</span>`)}
    <div class="ow-grid">
      <section class="card ow-inbox">
        <div class="eyebrow">KOTAK NOTIFIKASI MENIPIS</div>
        <h2 class="h-md">${low.length} bahan perlu segera dibeli</h2>
        <p class="sub">Diterima 10:46 WIB · dari Terminal 01 · Shift Pagi</p>
        <div class="ow-list">
          ${low.map(m => `<div class="ow-item"><span class="mat-ico">${m.emoji}</span><div><b>${m.name}</b><small class="mono">Sisa ${m.stock} ${m.unit} · Min ${m.min} ${m.unit}</small></div><span class="status ${m.stock <= 0 ? 'bad' : 'warn'}">${m.stock <= 0 ? '✕ HABIS' : '! MENIPIS'}</span></div>`).join('') || `<div class="empty-row">Semua bahan berada di atas batas minimum. Tidak ada pembelian yang diperlukan.</div>`}
        </div>
        <div class="ow-prices">
          <div class="mono lbl">HARGA BELI ACUAN</div>
          ${low.map(m => `<div><span>${m.name}</span><b class="mono">${rp(m.buyPrice)} / ${m.unit}</b></div>`).join('')}
        </div>
      </section>
      <section class="card ow-form">
        <div class="ct-head plain"><div><div class="eyebrow">FORMULIR PEMBELIAN BAHAN</div><h2 class="h-md">Jumlah pembelian per bahan</h2></div><span class="pill mono">${rows.length} BAHAN</span></div>
        ${rows.length ? `
        <div class="ow-rows">
          ${rows.map(r => `<div class="ow-row">
            <div class="ow-row-info"><span class="mat-ico">${r.m.emoji}</span><div><b>${r.m.name}</b><small class="mono">${rp(r.m.buyPrice)} / ${r.m.unit} · stok kini ${r.m.stock} ${r.m.unit}</small></div></div>
            <div class="qty lg"><button data-act="buy-dec" data-id="${r.m.id}" aria-label="Kurangi">${ico('minus', 14, 2.4)}</button><span class="mono">${r.q}</span><button data-act="buy-inc" data-id="${r.m.id}" aria-label="Tambah">${ico('plus', 14, 2.4)}</button></div>
            <div class="ow-row-sub"><b class="mono">${rp(r.sub)}</b><small class="mono">${r.q} ${r.m.unit} × ${rp(r.m.buyPrice)}</small></div>
          </div>`).join('')}
        </div>
        <div class="ow-fields">
          <label class="field"><span class="field-lbl mono">SUPPLIER / PEMASOK</span>
            <select id="buySupplier" data-change="buySupplier">
              <option value="" ${S.buySupplier ? '' : 'selected'}>Pilih supplier…</option>
              ${SUPPLIERS.map(s => `<option value="${esc(s)}" ${S.buySupplier === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
          </label>
          <label class="field"><span class="field-lbl mono">NOMOR PURCHASE ORDER (PO)</span>
            <input id="buyPO" data-input="buyPO" type="text" value="${esc(S.buyPO)}" placeholder="PO-2026-1024" autocomplete="off">
          </label>
        </div>
        <div class="ow-total">
          <div><span class="mono">ESTIMASI HARGA TOTAL</span><small>${rows.length} bahan · ${rows.reduce((a, r) => a + r.q, 0)} unit</small></div>
          <b>${rp(total)}</b>
        </div>
        <button class="btn btn-olive btn-xl w100" data-act="buy-confirm" ${canBuy ? '' : 'disabled'}>Konfirmasi Pembelian ${ico('arrow-right', 18)}</button>
        <div class="ow-note">${S.buySupplier ? 'Setelah dikonfirmasi, jumlah pembelian masuk ke database inventaris dan memulihkan stok di atas batas minimum.' : 'Pilih supplier terlebih dahulu untuk mengaktifkan tombol konfirmasi.'}</div>
        ` : `
        <div class="empty-row">Tidak ada bahan di bawah batas minimum. Stok seluruh bahan sudah aman.</div>
        <button class="btn btn-olive btn-lg w100" data-act="go" data-to="stock-sync">Lanjut ke Update Database ${ico('arrow-right', 16)}</button>`}
      </section>
    </div>
  `, { steps: STOCK_STEPS, active: 4, right: roleToggle() });
}

Object.assign(ACTIONS, {
  'notify-owner': () => { S.notifySent = true; S.screen = 'stock-notify'; toast('Notifikasi stok menipis terkirim ke Owner.'); render(); },
  'open-owner': () => { S.role = 'owner'; S.notifySent = true; S.screen = 'stock-owner'; render(); },
  'role': el => {
    const r = el.dataset.role; S.role = r;
    if (r === 'owner') { if (lowMats().length === 0) { toast('Stok seluruh bahan sudah aman — tidak ada pembelian yang diperlukan.'); S.screen = 'stock-sync'; } else S.screen = 'stock-owner'; }
    else if (S.screen === 'stock-owner') S.screen = 'stock-status';
    render();
  },
  'buy-inc': el => { const m = mat(el.dataset.id); const q = S.buyQty[m.id] != null ? S.buyQty[m.id] : m.buyStep; S.buyQty[m.id] = q + m.buyStep; render(); },
  'buy-dec': el => { const m = mat(el.dataset.id); const q = S.buyQty[m.id] != null ? S.buyQty[m.id] : m.buyStep; S.buyQty[m.id] = Math.max(m.buyStep, q - m.buyStep); render(); },
  'buy-confirm': () => {
    const rows = buyRows();
    if (!rows.length) return;
    if (!S.buySupplier) { toast('Pilih supplier / pemasok terlebih dahulu.'); return; }
    const po = (S.buyPO || '').trim() || 'PO-2026-1024'; S.buyPO = po;
    rows.forEach(r => {
      const m = mat(r.m.id); const before = m.stock;
      m.stock = before + r.q;
      S.mutations.push({ id: m.id, before, delta: r.q, after: m.stock, time: '10:52', note: 'Pembelian ' + po });
    });
    S.restock = {
      supplier: S.buySupplier, po, time: '10:52', total: rows.reduce((a, r) => a + r.sub, 0),
      rows: rows.map(r => ({ name: r.m.name, q: r.q, unit: r.m.unit, sub: r.sub })),
    };
    S.notifySent = true; S.role = 'karyawan';
    S.screen = 'stock-sync';
    toast('Pembelian dikonfirmasi — stok bahan dipulihkan.');
    render();
  },
});
INPUTS.buyPO = el => { S.buyPO = el.value; };
CHANGES.buySupplier = el => { S.buySupplier = el.value; render(); };

/* ---------------- 14 · UPDATE DATABASE ---------------- */
function rStockSync() {
  const rs = S.restock;
  const rows = S.mutations.map(mu => {
    const m = mat(mu.id); if (!m) return '';
    const inc = mu.delta > 0;
    return `<div class="tr sy-row ${inc ? 'inc' : ''}">
      <span class="cell-mat"><span class="mat-ico">${m.emoji}</span><span><b>${m.name}</b><small class="mono">${m.code}</small></span></span>
      <span class="mono center">${mu.before} <small>${m.unit}</small></span>
      <span class="center"><b class="delta ${inc ? 'plus' : 'minus'} mono">${inc ? '+' : '−'}${Math.abs(mu.delta)}</b> <small class="mono dim">${inc ? 'MASUK' : 'KELUAR'}</small></span>
      <span class="mono center strong">${mu.after} <small>${m.unit}</small></span>
      <span class="mono dim">${mu.time}</span>
      <span class="mono note">${mu.note}</span>
    </div>`;
  }).join('');
  return shell(`
    ${pageHead('TAHAP 4/4 · UPDATE DATABASE', 'Stok diperbarui di <em>database</em>', 'Seluruh mutasi persediaan siap disinkronkan ke server pusat cloud POS Tuan Pucok.', `<span class="pill olive"><span class="dot"></span>${S.mutations.length} MUTASI SIAP SYNC</span>`)}
    ${rs ? `<div class="restock-bar">
      <span class="rb-ic">${ico('check', 20, 2.4)}</span>
      <div class="rb-mid"><b>Pembelian terkonfirmasi · ${esc(rs.po)}</b><small class="mono">${esc(rs.supplier)} · ${rs.rows.length} bahan · Total ${rp(rs.total)} · ${rs.time} WIB</small></div>
      <span class="pill cream mono">MENUNGGU SINKRONISASI</span>
    </div>` : ''}
    <section class="card sync-card">
      <div class="ct-head plain"><div><div class="eyebrow">FEED MUTASI PERSEDIAAN · AUDIT TRAIL</div><h2 class="h-md">Riwayat perubahan stok</h2></div><span class="pill mono">BATCH #SYNC-2024-0814</span></div>
      <div class="tbl sy-tbl">
        <div class="tr th"><span>BAHAN BAKU</span><span class="center">STOK LAMA</span><span class="center">PERUBAHAN (MUTASI)</span><span class="center">STOK BARU</span><span>WAKTU</span><span>KETERANGAN</span></div>
        <div class="sy-rows">${rows}</div>
      </div>
      <div class="sy-note mono">${ico('alert', 13)} CATATAN SISTEM: PEMBARUAN MENCAKUP AKUMULASI MUTASI OTOMATIS (PENJUALAN KASIR) MAUPUN MUTASI PENAMBAHAN MANUAL (PEMBELIAN BAHAN).</div>
      <div class="sy-foot">
        <div class="sy-target mono"><span>SERVER TUJUAN: <b>CLOUD POS TUAN PUCOK · REG-01</b></span><span>TERAKHIR SINKRON: 10:45 WIB</span></div>
        <button class="btn btn-olive btn-xl" data-act="sync-save" ${S.syncing ? 'disabled' : ''}>${S.syncing ? '<span class="spinner"></span> Menyinkronkan ke cloud…' : ico('sync', 18) + ' Simpan Perubahan ke Database'}</button>
      </div>
    </section>
  `, { steps: STOCK_STEPS, active: 5, right: roleToggle() });
}

Object.assign(ACTIONS, {
  'sync-save': () => {
    if (S.syncing) return;
    S.syncing = true; render();
    setTimeout(() => {
      S.syncing = false;
      if (S.screen !== 'stock-sync') return;
      S.screen = 'stock-done'; toast('Database stok berhasil disinkronkan.'); render();
    }, 950);
  },
  'stock-refresh': () => { S.stockSearch = ''; S.stockFilter = 'Semua'; go('stock-status'); toast('Status stok diperbarui dari server.'); },
});

/* ---------------- 15 · MANAJEMEN STOK SELESAI ---------------- */
function rStockDone() {
  return shell(`
    <div class="done-wrap">
      <div class="done-card card success">
        <div class="done-ic">${ico('check', 38, 2.6)}</div>
        <div class="eyebrow">STATUS ALUR: SELESAI · SINKRONISASI SUKSES</div>
        <h1 class="display sm">Proses manajemen <em>stok selesai.</em></h1>
        <p class="lead">Seluruh data persediaan bahan baku telah berhasil diproses dan disinkronkan secara aman ke basis data sentral.</p>
        <ul class="done-bullets">
          <li>${ico('check', 14, 2.6)}<span>Status persediaan terbaru kini aktif dan dapat dipantau di halaman <b>Status Stok</b>.</span></li>
          <li>${ico('check', 14, 2.6)}<span>Log mutasi tercatat pada audit trail terminal kasir <b class="mono">(Ref: TXN-STK-202410-0982)</b>.</span></li>
        </ul>
        <div class="done-strip">
          <div><span class="mono">DB_REV</span><b class="mono">0x892A</b></div>
          <div><span class="mono">TERMINAL ID</span><b class="mono">TP-POS-01</b></div>
          <div><span class="mono">STATUS KASIR</span><b>ACTIVE</b></div>
          <div><span class="mono">BAHAN DI BAWAH MINIMUM</span><b class="mono">${lowMats().length} BAHAN</b></div>
        </div>
        <div class="done-actions">
          <button class="btn btn-olive btn-xl" data-act="stock-refresh">${ico('refresh', 17)} Refresh Status Stok</button>
          <button class="btn btn-ghost btn-lg" data-act="go" data-to="home">${ico('home', 16)} Kembali ke Beranda</button>
        </div>
        <div class="done-sign mono">${ico('lock', 12)} TXN-STK-202410-0982 · AUDIT TRAIL TERSIMPAN · LOWOKWARU 02</div>
      </div>
    </div>
  `, { steps: STOCK_STEPS, active: 6, right: roleToggle() });
}
