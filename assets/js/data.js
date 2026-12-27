/* ============================================================
   TUAN PUCOK POS — Hi-Fi Data Model
   ============================================================ */

const OUTLET = {
  brand: 'Tuan Pucok',
  tagline: 'Spesialis Jus & Kocok Buah',
  outlet: 'Lowokwaru 02 - Malang',
  address: 'Jl. Soekarno Hatta No. 44, Malang',
  phone: '0812-3344-5566',
  ig: '@tuanpucok.malang',
  terminal: 'REG-01',
  shift: 'Pagi (08:00 – 16:00)',
  kasir: 'Siti',
  kasirId: 'Kasir #01',
  tanggal: '24 Oktober 2024',
  tanggalShort: '24/10/24',
  waktu: '14:32 WIB',
};

const TAX_RATE = 0; // PB1 UMKM 0%
const MODAL_AWAL = 200000;

const TOPPINGS = [
  { id: 'keju', name: 'Keju', price: 2000 },
  { id: 'coklat', name: 'Coklat', price: 2000 },
  { id: 'oreo', name: 'Oreo', price: 2000 },
];

const CATEGORIES = [
  'Semua',
  'Mangga Series',
  'Strawberry Kocok',
  'Tuan (Alpukat Mix)',
  'Durian Kocok',
  'Alpukat Kocok',
];

const PRODUCTS = [
  {
    id: 'ap-orig', series: 'SERI-A1', name: 'Alpukat Kocok Original', cat: 'Alpukat Kocok',
    sku: ['AP-KC-01', 'AP-KC-02'], price: { kecil: 6000, jumbo: 10000 }, stock: 24,
    emoji: '🥑', emoji2: '', accent: ['#EEF3D5', '#C6DD8B'], note: 'Alpukat mentega + susu kental manis', tag: 'TERLARIS',
  },
  {
    id: 'mg-keju', series: 'SERI-A2', name: 'Mangga Keju', cat: 'Mangga Series',
    sku: ['MG-KJ-01', 'MG-KJ-02'], price: { kecil: 8000, jumbo: 12000 }, stock: 18,
    emoji: '🥭', emoji2: '🧀', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga harum manis + parutan keju', tag: '',
  },
  {
    id: 'dr-orig', series: 'SERI-A3', name: 'Durian Kocok Original', cat: 'Durian Kocok',
    sku: ['DR-KC-01', 'DR-KC-02'], price: { kecil: 8000, jumbo: 12000 }, stock: 0,
    emoji: '🍈', emoji2: '', accent: ['#F2EFCF', '#D5CE86'], note: 'Daging durian medan asli', tag: '',
  },
  {
    id: 'mg-oreo', series: 'SERI-A4', name: 'Mangga Oreo', cat: 'Mangga Series',
    sku: ['MG-OR-01', 'MG-OR-02'], price: { kecil: 8000, jumbo: 12000 }, stock: 20,
    emoji: '🥭', emoji2: '🍪', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga lembut + crumble oreo', tag: '',
  },
  {
    id: 'mg-milo', series: 'SERI-A5', name: 'Mangga Milo', cat: 'Mangga Series',
    sku: ['MG-ML-01', 'MG-ML-02'], price: { kecil: 8000, jumbo: 12000 }, stock: 16,
    emoji: '🥭', emoji2: '🍫', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga + bubuk milo cokelat', tag: '',
  },
  {
    id: 'mg-yakult', series: 'SERI-A6', name: 'Mangga Yakult', cat: 'Mangga Series',
    sku: ['MG-YK-01', 'MG-YK-02'], price: { kecil: 9000, jumbo: 13000 }, stock: 22,
    emoji: '🥭', emoji2: '🍶', accent: ['#FFF0C6', '#FFD166'], note: 'Mangga segar + yakult dingin', tag: '',
  },
  {
    id: 'sb-orig', series: 'SERI-B1', name: 'Strawberry Kocok Original', cat: 'Strawberry Kocok',
    sku: ['SB-KC-01', 'SB-KC-02'], price: { kecil: 7000, jumbo: 11000 }, stock: 15,
    emoji: '🍓', emoji2: '', accent: ['#FFE5DF', '#FFB3A6'], note: 'Strawberry segar + susu manis', tag: '',
  },
  {
    id: 'sb-oreo', series: 'SERI-B2', name: 'Strawberry Oreo', cat: 'Strawberry Kocok',
    sku: ['SB-OR-01', 'SB-OR-02'], price: { kecil: 8000, jumbo: 12000 }, stock: 12,
    emoji: '🍓', emoji2: '🍪', accent: ['#FFE5DF', '#FFB3A6'], note: 'Strawberry kocok + oreo crumble', tag: '',
  },
  {
    id: 'tn-mix', series: 'SERI-C1', name: 'Tuan Alpukat Mix Durian', cat: 'Tuan (Alpukat Mix)',
    sku: ['TN-AD-01', 'TN-AD-02'], price: { kecil: 10000, jumbo: 15000 }, stock: 0,
    emoji: '🥑', emoji2: '🍈', accent: ['#EDF2D3', '#D4D083'], note: 'Alpukat + durian, resep khas Tuan', tag: 'SIGNATURE',
  },
];

const STOCK_CATS = [
  { key: 'SEMUA', label: 'Semua' },
  { key: 'BUAH', label: 'Buah' },
  { key: 'BUBUK & TOPPING', label: 'Bubuk & Topping' },
  { key: 'KEMASAN (CUP)', label: 'Kemasan (Cup)' },
];

const INITIAL_MATERIALS = [
  { id: 'mangga', name: 'Mangga Harum Manis', cat: 'BUAH', unit: 'kg', stock: 12, min: 5, emoji: '🥭', code: 'BAP-001', buyPrice: 25000, buyStep: 1 },
  { id: 'strawberry', name: 'Strawberry Segar', cat: 'BUAH', unit: 'kg', stock: 8, min: 4, emoji: '🍓', code: 'BAP-002', buyPrice: 40000, buyStep: 1 },
  { id: 'alpukat', name: 'Alpukat Mentega', cat: 'BUAH', unit: 'kg', stock: 3, min: 4, emoji: '🥑', code: 'BAP-003', buyPrice: 30000, buyStep: 1 },
  { id: 'durian', name: 'Durian (Daging)', cat: 'BUAH', unit: 'kg', stock: 0, min: 3, emoji: '🍈', code: 'BAP-004', buyPrice: 65000, buyStep: 1 },
  { id: 'susu', name: 'Susu Dancow', cat: 'BUBUK & TOPPING', unit: 'bungkus', stock: 15, min: 10, emoji: '🥛', code: 'BAP-005', buyPrice: 12000, buyStep: 1 },
  { id: 'oreo', name: 'Oreo Crumb', cat: 'BUBUK & TOPPING', unit: 'bungkus', stock: 14, min: 6, emoji: '🍪', code: 'BAP-006', buyPrice: 15000, buyStep: 1 },
  { id: 'cupkecil', name: 'Cup Kecil 14oz', cat: 'KEMASAN (CUP)', unit: 'pcs', stock: 80, min: 50, emoji: '🥤', code: 'BAP-007', buyPrice: 800, buyStep: 50 },
  { id: 'cupjumbo', name: 'Cup Jumbo 22oz', cat: 'KEMASAN (CUP)', unit: 'pcs', stock: 40, min: 50, emoji: '🥤', code: 'BAP-008', buyPrice: 1200, buyStep: 50 },
];

/* Mutasi otomatis dari transaksi terakhir (resep engine) */
const INITIAL_MUTATIONS = [
  { id: 'mangga', before: 13, delta: -1, after: 12, time: '10:45', note: 'Penjualan TRX-014' },
  { id: 'alpukat', before: 4, delta: -1, after: 3, time: '10:45', note: 'Penjualan TRX-014' },
  { id: 'susu', before: 16, delta: -1, after: 15, time: '10:45', note: 'Penjualan TRX-014' },
  { id: 'oreo', before: 15, delta: -1, after: 14, time: '10:45', note: 'Penjualan TRX-014' },
  { id: 'cupjumbo', before: 41, delta: -1, after: 40, time: '10:45', note: 'Penjualan TRX-014' },
];

/* Riwayat transaksi shift pagi — total cocok dengan seluruh layar rekap Lo-Fi:
   6 transaksi · 11 cup · Rp 118.000 · TUNAI 4 trx Rp 49.000 · QRIS 2 trx Rp 69.000 */
const INITIAL_TRANSACTIONS = [
  {
    no: 'TRX-001', time: '08:12', method: 'TUNAI', status: 'NORMAL', total: 12000,
    items: [{ name: 'Alpukat Kocok Original', size: 'KECIL', qty: 2, price: 6000 }],
  },
  {
    no: 'TRX-002', time: '08:40', method: 'QRIS', status: 'NORMAL', total: 24000,
    items: [{ name: 'Mangga Keju', size: 'JUMBO', qty: 2, price: 12000 }],
  },
  {
    no: 'TRX-003', time: '09:05', method: 'TUNAI', status: 'NORMAL', total: 9000,
    items: [{ name: 'Mangga Yakult', size: 'KECIL', qty: 1, price: 9000 }],
  },
  {
    no: 'TRX-004', time: '09:30', method: 'TUNAI', status: 'NORMAL', total: 15000,
    items: [{ name: 'Tuan Alpukat Mix Durian', size: 'JUMBO', qty: 1, price: 15000 }],
  },
  {
    no: 'TRX-005', time: '10:10', method: 'QRIS', status: 'NORMAL', total: 45000,
    items: [{ name: 'Durian Kocok Original', size: 'JUMBO', qty: 3, price: 15000 }],
  },
  {
    no: 'TRX-006', time: '11:20', method: 'TUNAI', status: 'NORMAL', total: 13000,
    items: [
      { name: 'Alpukat Kocok Original', size: 'KECIL', qty: 1, price: 6000 },
      { name: 'Strawberry Kocok Original', size: 'KECIL', qty: 1, price: 7000 },
    ],
  },
];

const SUPPLIERS = [
  'Pasar Induk Buah - Mas Budi',
  'CV Segar Jaya Abadi (Buah & Frozen)',
  'UD Berkah Kemasan & Bahan Kering',
];

const DENOMS = [
  { v: 100000, label: 'Rp 100.000', unit: 'lembar' },
  { v: 50000, label: 'Rp 50.000', unit: 'lembar' },
  { v: 20000, label: 'Rp 20.000', unit: 'lembar' },
  { v: 10000, label: 'Rp 10.000', unit: 'lembar' },
  { v: 5000, label: 'Rp 5.000', unit: 'lembar' },
  { v: 2000, label: 'Rp 2.000', unit: 'koin' },
];

const CHANGE_DENOMS = [
  { v: 100000, label: 'Rp 100.000', unit: 'lembar' },
  { v: 50000, label: 'Rp 50.000', unit: 'lembar' },
  { v: 20000, label: 'Rp 20.000', unit: 'lembar' },
  { v: 10000, label: 'Rp 10.000', unit: 'lembar' },
  { v: 5000, label: 'Rp 5.000', unit: 'lembar' },
  { v: 2000, label: 'Rp 2.000', unit: 'koin' },
  { v: 1000, label: 'Rp 1.000', unit: 'koin' },
];

const CORRECTION_JENIS = [
  'Salah input jumlah cup',
  'Salah pilih ukuran',
  'Salah varian menu',
  'Salah nominal pembayaran',
];

const SELISIH_ALASAN = [
  'Kekurangan / kelebihan uang kembali pada transaksi tunai',
  'Kesalahan menghitung pecahan uang saat menerima pembayaran',
  'Pengeluaran kecil operasional (es batu, plastik) belum dicatat',
  'Pelanggan tidak mengambil uang kembali (tip) tanpa pencatatan',
];
