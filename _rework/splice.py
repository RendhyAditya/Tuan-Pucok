# -*- coding: utf-8 -*-
"""Splice _rework/snippets/* into figma-plugin/code.js (idempotent guard: refuses to run twice)."""
import os, sys, io

ROOT = r"C:\Users\Pongo\Documents\Qoder\2026-12-27\7deb56e5"
SNIP = os.path.join(ROOT, "_rework", "snippets")
TARGET = os.path.join(ROOT, "figma-plugin", "code.js")


def rd(p):
    with io.open(p, "r", encoding="utf-8", newline="") as f:
        return f.read()


def wr(p, s):
    with io.open(p, "w", encoding="utf-8", newline="") as f:
        f.write(s)


def norm(s):
    return s.replace("\r\n", "\n")


src = norm(rd(TARGET))
if "const PENDING_LINKS" in src or "KOMPONEN STATE INTERAKTIF" in src:
    print("ABORT: code.js sudah di-splice sebelumnya (backup di code.orig.js?)")
    sys.exit(1)

# backup once
orig_backup = os.path.join(ROOT, "_rework", "code.before-stateful.js")
if not os.path.exists(orig_backup):
    wr(orig_backup, src)

n_snip = lambda name: norm(rd(os.path.join(SNIP, name)))


def extract_fn(snippet_text, fn_name, file_label):
    marker = "function " + fn_name + "("
    i = snippet_text.find(marker)
    if i < 0 or (i > 0 and snippet_text[i - 1] != "\n"):
        raise SystemExit("snippet %s: function %s tidak ditemukan" % (file_label, fn_name))
    j = snippet_text.find("\n}\n", i)
    if j < 0:
        j = snippet_text.find("\n}", i)
        if j < 0:
            raise SystemExit("snippet %s: penutup function %s tidak ditemukan" % (file_label, fn_name))
        return snippet_text[i:j + 2]
    return snippet_text[i:j + 2]


def extract_top_fn(code_text, fn_name):
    marker = "function " + fn_name + "("
    i = code_text.find("\n" + marker)
    if i < 0:
        if code_text.startswith(marker):
            i = -1
        else:
            raise SystemExit("code.js: function %s tidak ditemukan" % fn_name)
    else:
        i += 1
    j = code_text.find("\n}", i)
    if j < 0:
        raise SystemExit("code.js: penutup function %s tidak ditemukan" % fn_name)
    # pastikan benar-benar col 0
    return i, j + 2


# ---------------------------------------------------------------- 1) infra
anchor = "/* ---------------- app frame & latar ---------------- */"
if src.count(anchor) != 1:
    raise SystemExit("anchor infra tidak unik: %d" % src.count(anchor))
src = src.replace(anchor, n_snip("infra.js").rstrip("\n") + "\n\n" + anchor)

# ---------------------------------------------------------------- 2) replace functions
REPL = [
    ("buildThermal", "sPrintDone.js", "buildThermal"),
    ("sPrint", "sPrintDone.js", "sPrint"),
    ("sDone", "sPrintDone.js", "sDone"),
    ("sCatalog", "sCatalog.js", "sCatalog"),
    ("sGate", "sGate.js", "sGate"),
    ("receiptPreview", "sSummary.js", "receiptPreview"),
    ("sSummary", "sSummary.js", "sSummary"),
    ("sPayModal", "sPayModal.js", "payOverlay"),
    ("sCash", "sCash.js", "sCash"),
    ("sQris", "sQris.js", "sQris"),
    ("sStockStatus", "sStockStatus.js", "sStockStatus"),
    ("sStockOwner", "sStockOwner.js", "sStockOwner"),
    ("sStockSync", "sStockSync.js", "sStockSync"),
    ("sRecapReport", "sRecapReport.js", "sRecapReport"),
    ("sRecapCorrect", "sRecapCorrect.js", "sRecapCorrect"),
    ("sRecapForm", "sRecapForm.js", "sRecapForm"),
    ("sOwnerApprovalModal", "sOwnerApprovalModal.js", "ownerApprovalOverlay"),
    ("sRecapCash", "sRecapCash.js", "sRecapCash"),
    ("sRecapReconcile", "sRecapReconcile.js", "sRecapReconcile"),
    ("sRecapDocument", "sRecapDocument.js", "sRecapDocument"),
    ("sRecapDone", "sRecapDone.js", "sRecapDone"),
]
done = []
for old, snipf, newname in REPL:
    i, j = extract_top_fn(src, old)
    newfn = extract_fn(n_snip(snipf), newname, snipf)
    src = src[:i] + newfn + src[j:]
    done.append("%s -> %s" % (old, newname))
print("fungsi diganti (%d): %s" % (len(done), ", ".join(done)))

# buang layar "Sumber Perubahan Stok" (tidak dipakai) beserta komentar bloknya
i, j = extract_top_fn(src, "sStockChange")
cstart = src.rfind("/* ============================================================\n   SCREEN 10", 0, i)
if cstart > 0:
    i = cstart
src = src[:i].rstrip("\n") + "\n\n" + src[j:].lstrip("\n")
print("sStockChange dihapus (%d karakter)" % (j - i))

# ---------------------------------------------------------------- 3) exact patches
PATCHES = [
    ("header",
     "   Membangun 27 frame native 1366×1024 (25 layar + 2 overlay modal, frame, teks, vektor,\n   color styles & text styles) dari sistem desain HTML/CSS + wireflow prototipe.\n",
     "   Membangun layar Hi-Fi 1366×1024 native (frame, teks, vektor, color styles & text styles)\n   + komponen state interaktif (variant set) dengan prototipe bercabang & stateful seperti website prototipe\n   (semua menu × ukuran bisa dipilih, stok habis abu-abu + peringatan, rincian pesanan, transaksi tunai/QRIS)\n   dipadukan dengan wireflow stok Lo-Fi (peringatan stok menipis/habis dapat diklik).\n",
     "one"),
    ("hdr raw",
     "function headerBar(f) {\n  const hdr = F(f, 'Header', 0, 0, W, HDR_H,",
     "function headerBarRaw(f) {\n  const hdr = F(f, 'Header', 0, 0, W, HDR_H,",
     "one"),
    ("step raw",
     "function stepbar(f, steps, activeN, right) {\n  const sb = F(f, 'Stepbar', 0, HDR_H, W, STEP_H, { fill: C.card });",
     "function stepbarRaw(f, steps, activeN, right) {\n  const sb = F(f, 'Stepbar', 0, HDR_H, W, STEP_H, { fill: C.card });",
     "one"),
    ("stock steps",
     "const STOCK_STEPS = [\n  { n: 1, label: 'Beranda' }, { n: 2, label: 'Status Stok' }, { n: 3, label: 'Sumber Perubahan' }, { n: 4, label: 'Cek Batas Minimum' }, { n: 5, label: 'Update Database' },\n];",
     "const STOCK_STEPS = [\n  { n: 1, label: 'Beranda' }, { n: 2, label: 'Status Stok' }, { n: 3, label: 'Cek Batas Minimum' }, { n: 4, label: 'Update Database' },\n];",
     "one"),
    ("role call",
     "      if (r.kind === 'role') { const rt = roleTogglePill(rp, cx, r.active); cx += rt.width + 8; return; }",
     "      if (r.kind === 'role') { const rt = roleTogglePill(rp, cx, r.active, r.act); cx += rt.width + 8; return; }",
     "one"),
    ("role sig",
     "function roleTogglePill(parent, x, active) {",
     "function roleTogglePill(parent, x, active, o) {",
     "one"),
    ("role link",
     "    const b = F(f, 'role · ' + nm + (on ? ' (on)' : ''), 0, 0, 80, 28, { fill: on ? C.o700 : null, r: 999, shadow: on ? [sh(0, 4, 10, C.o700, 0.25)] : null });\n",
     "    const b = F(f, 'role · ' + nm + (on ? ' (on)' : ''), 0, 0, 80, 28, { fill: on ? C.o700 : null, r: 999, shadow: on ? [sh(0, 4, 10, C.o700, 0.25)] : null });\n    if (!on && o) act(b, nm === 'OWNER' ? o.toOwner : o.toKaryawan);\n",
     "one"),
    ("sHome cta",
     "    btn(card, 18, btnY, innerW, 46, c.btn, { variant: c.bv, size: 'lg', icon: 'arrow-right', iconSide: 'right' });\n\n    // area ilustrasi",
     "    const cta = btn(card, 18, btnY, innerW, 46, c.btn, { variant: c.bv, size: 'lg', icon: 'arrow-right', iconSide: 'right' });\n    act(cta, navTo(['welcome', 'stock-status', 'recap-report'][i]));\n\n    // area ilustrasi",
     "one"),
    ("sWelcome start",
     "  const b = btn(card, 0, y, null, 52, 'Mulai Pesanan Baru', { variant: 'lime', size: 'xl', icon: 'arrow-right', iconSide: 'right' });\n  b.x = (830 - b.width) / 2;",
     "  const b = btn(card, 0, y, null, 52, 'Mulai Pesanan Baru', { variant: 'lime', size: 'xl', icon: 'arrow-right', iconSide: 'right' });\n  b.x = (830 - b.width) / 2;\n  act(b, navTo(2));",
     "one"),
    ("sWelcome back",
     "  ft1.x = inX + (inW - totalW) / 2;\n  ft2.x = ft1.x + ft1.width + 18;\n}",
     "  ft1.x = inX + (inW - totalW) / 2;\n  ft2.x = ft1.x + ft1.width + 18;\n  act(ft2, navTo(0));\n}",
     "one"),
    ("stock step 4",
     "  stepbar(f, STOCK_STEPS, 4, [{ kind: 'role', active: 'karyawan' }]);",
     "  stepbar(f, STOCK_STEPS, 3, [{ kind: 'role', active: 'karyawan', act: { toOwner: navTo('stock-owner') } }]);",
     "2"),
    ("stock threshold btns",
     "  const gb = btn2(lc, 0, 0, iw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });\n  gb.x = ix; gb.y = gh - 16 - 40;\n  const ab = btn2(lc, 0, 0, iw, 46, 'Kirim Notifikasi Stok Menipis ke Owner', { variant: 'amber', size: 'lg', icon: 'bell', iconSide: 'left', iconRight: 'arrow-right' });\n  ab.x = ix; ab.y = gb.y - 8 - 46;",
     "  const gb = btn2(lc, 0, 0, iw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });\n  gb.x = ix; gb.y = gh - 16 - 40;\n  const ab = btn2(lc, 0, 0, iw, 46, 'Kirim Notifikasi Stok Menipis ke Owner', { variant: 'amber', size: 'lg', icon: 'bell', iconSide: 'left', iconRight: 'arrow-right' });\n  ab.x = ix; ab.y = gb.y - 8 - 46;\n  act(gb, navTo('stock-sync'));\n  act(ab, navTo('stock-notify'));",
     "one"),
    ("stock notify btns",
     "  btn2(f, rx0, gy + gh - 52 - 7 - 40, rw, 52, 'Buka Tampilan Owner — Pembelian Bahan', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });\n  btn2(f, rx0, gy + gh - 40, rw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });",
     "  const ob1 = btn2(f, rx0, gy + gh - 52 - 7 - 40, rw, 52, 'Buka Tampilan Owner — Pembelian Bahan', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });\n  act(ob1, navTo('stock-owner'));\n  const ob2 = btn2(f, rx0, gy + gh - 40, rw, 40, 'Lewati & Lanjut ke Update Database', { variant: 'ghost', size: 'md', iconRight: 'arrow-right' });\n  act(ob2, navTo('stock-sync'));",
     "one"),
    ("stock done step",
     "  stepbar(f, STOCK_STEPS, 6, [{ kind: 'role', active: 'karyawan' }]);",
     "  stepbar(f, STOCK_STEPS, 5, [{ kind: 'role', active: 'karyawan' }]);",
     "one"),
    ("stock done btns",
     "  const b1 = btn(card, 0, 0, null, 48, 'Refresh Status Stok', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });\n  const b2 = btn(card, 0, 0, null, 44, 'Kembali ke Beranda', { variant: 'ghost', size: 'lg', icon: 'home', iconSide: 'left' });",
     "  const b1 = btn(card, 0, 0, null, 48, 'Refresh Status Stok', { variant: 'olive', size: 'xl', icon: 'refresh', iconSide: 'left' });\n  const b2 = btn(card, 0, 0, null, 44, 'Kembali ke Beranda', { variant: 'ghost', size: 'lg', icon: 'home', iconSide: 'left' });\n  act(b1, navTo('stock-status'));\n  act(b2, navTo('home'));",
     "one"),
    ("recap applied nb",
     "  const nb = btn2(card, 0, footY, null, 52, 'Lanjut: Pengecekan Akhir Shift', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });\n  nb.x = ix + iw - nb.width;",
     "  const nb = btn2(card, 0, footY, null, 52, 'Lanjut: Pengecekan Akhir Shift', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });\n  nb.x = ix + iw - nb.width;\n  act(nb, navTo('recap-check'));",
     "one"),
    ("recap check btns",
     "  const b1 = btn(f, rx0, 0, rw, 50, 'TIDAK — Kembali Cek Koreksi', { variant: 'ghost', size: 'xl', icon: 'arrow-left', iconSide: 'left' });\n  const b2 = btn2(f, rx0, 0, rw, 50, 'YA — Hitung Kas Fisik', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });",
     "  const b1 = btn(f, rx0, 0, rw, 50, 'TIDAK — Kembali Cek Koreksi', { variant: 'ghost', size: 'xl', icon: 'arrow-left', iconSide: 'left' });\n  const b2 = btn2(f, rx0, 0, rw, 50, 'YA — Hitung Kas Fisik', { variant: 'olive', size: 'xl', iconRight: 'arrow-right' });\n  act(b1, navTo('recap-correct'));\n  act(b2, navTo('recap-cash'));",
     "one"),
]
for label, old, new, mode in PATCHES:
    c = src.count(old)
    want = 1 if mode == "one" else 2
    if c != want:
        raise SystemExit("PATCH '%s' gagal: ditemukan %d (harap %d)" % (label, c, want))
    src = src.replace(old, new)
print("patch exact: %d ok" % len(PATCHES))

# ---------------------------------------------------------------- 4) tail
marker = "/* ============================================================\n   WIREFLOW"
k = src.find(marker)
if k < 0:
    raise SystemExit("marker WIREFLOW tidak ditemukan")
src = src[:k] + n_snip("tail.js").rstrip("\n") + "\n"

wr(TARGET, src)
print("OK -> %s (%d baris)" % (TARGET, src.count("\n") + 1))
