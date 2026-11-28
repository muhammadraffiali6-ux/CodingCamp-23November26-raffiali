# Tasks — Expense & Budget Visualizer

> Status key: `[x]` = completed · `[ ]` = pending · `[-]` = in-progress
>
> Semua task di bawah telah **selesai diimplementasikan** dan tercermin pada kode yang ada di `index.html`, `css/style.css`, dan `js/script.js`.

---

## Phase 1 — Project Scaffolding

- [x] **T-01** Buat struktur folder sesuai constraint: `index.html` di root, `css/style.css`, `js/script.js`.
- [x] **T-02** Tulis boilerplate `index.html`: doctype, charset, viewport meta, link ke `style.css`, script tag ke `js/script.js` (sebelum `</body>`), dan tag CDN Chart.js.
- [x] **T-03** Pasang atribut `data-theme="light"` pada `<html>` sebagai nilai default tema.

---

## Phase 2 — CSS Foundation & Theming

- [x] **T-04** Deklarasikan semua CSS custom properties token warna di `:root` (light theme): `--bg-page`, `--bg-card`, `--bg-input`, `--border`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-hover`, `--accent-light`, `--danger`, `--danger-light`, `--shadow-sm`, `--shadow-md`, `--radius`, `--radius-sm`, `--transition`.
- [x] **T-05** Override semua token warna di `[data-theme="dark"]` untuk palet gelap.
- [x] **T-06** Tulis CSS reset (`*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0 }`), base body typography, dan `scroll-behavior: smooth`.
- [x] **T-07** Buat layout wrapper `.app-wrapper` (max-width 1100px, centered, padding).
- [x] **T-08** Style `.app-header` sebagai sticky header (z-index 10, border-bottom) dengan flexbox space-between.
- [x] **T-09** Style `.balance-card` dengan gradient aksen, teks putih, padding dan box-shadow.
- [x] **T-10** Implementasikan `.main-grid` sebagai CSS Grid dua kolom dengan gap 20px.
- [x] **T-11** Tulis media query `@media (max-width: 768px)`: single column, `order: -1` pada `.right-col`, font size balance diperkecil, label tema disembunyikan.
- [x] **T-12** Style komponen `.card` (background, border, border-radius, shadow, transisi warna).
- [x] **T-13** Style form: `.form-group`, label uppercase, input/select (focus ring, state invalid merah), `.error-msg` (hidden default, `.visible` = display block).
- [x] **T-14** Style tiga varian tombol: `.btn-primary`, `.btn-secondary`, `.btn-danger` beserta hover dan active state.
- [x] **T-15** Style `.transaction-item` (flex row, animasi `@keyframes slideIn`, hover accent).
- [x] **T-16** Style custom scrollbar pada `.transaction-list` (4px, thumb border-radius).
- [x] **T-17** Style chart section: `.chart-container` (max-width 280px, aspect-ratio 1:1), `.chart-legend`, `.legend-item`.
- [x] **T-18** Style `.category-tag` (pill, warna dinamis via inline style), `.tag-remove` button.
- [x] **T-19** Style `.theme-toggle` button (pill shape, hover accent).

---

## Phase 3 — HTML Structure

- [x] **T-20** Tulis markup `<header>` dengan `.header-left` (logo + judul) dan `#themeToggle` (ikon + label).
- [x] **T-21** Tulis markup `<section class="balance-section">` dengan `#totalBalance` dan `#itemCount`.
- [x] **T-22** Tulis markup card **Add Expense**: `<form id="expenseForm">` dengan tiga `.form-group` (itemName, itemAmount, itemCategory) dan tombol submit.
- [x] **T-23** Tulis markup card **Custom Categories**: `#newCategoryName`, `#newCategoryColor`, `#addCategoryBtn`, `#catAddError`, `#categoryTags`.
- [x] **T-24** Tulis markup card **Transactions**: `.list-header` dengan `#sortSelect`, `<ul id="transactionList">`, `<li id="emptyState">`.
- [x] **T-25** Tulis markup card **Chart**: `<canvas id="expenseChart">`, `#chartLegend`, `#chartEmpty`.

---

## Phase 4 — JavaScript: Core Infrastructure

- [x] **T-26** Deklarasikan konstanta Local Storage keys (`LS_EXPENSES`, `LS_CATEGORIES`, `LS_THEME`, `LS_SORT`) dan array `DEFAULT_CATEGORIES` (Food, Transport, Fun dengan hex color).
- [x] **T-27** Deklarasikan variabel state module-scope: `expenses`, `categories`, `sortMode`, `chart`.
- [x] **T-28** Buat helper selector `$` dan `$$` sebagai alias `document.querySelector` dan `document.querySelectorAll`.
- [x] **T-29** Tangkap semua referensi DOM ke variabel konstanta di awal script.
- [x] **T-30** Implementasikan `loadStorage()`: parse `evb_expenses` dan `evb_categories` dari LS; fallback ke array kosong / `DEFAULT_CATEGORIES` jika key belum ada; baca `evb_sort`.
- [x] **T-31** Implementasikan `saveExpenses()` dan `saveCategories()`.
- [x] **T-32** Implementasikan `formatRp(amount)` menggunakan `toLocaleString('id-ID')`.
- [x] **T-33** Implementasikan `escapeHtml(str)` menggunakan `document.createTextNode` untuk sanitasi XSS.
- [x] **T-34** Implementasikan `formatDate(ts)` menggunakan `toLocaleDateString('id-ID')` dengan opsi `day: '2-digit', month: 'short', year: 'numeric'`.

---

## Phase 5 — JavaScript: Balance

- [x] **T-35** Implementasikan `updateBalance()`: hitung total dengan `reduce`, update `#totalBalance` dengan format Rupiah, update `#itemCount` dengan pluralisasi (`transaction` / `transactions`).

---

## Phase 6 — JavaScript: Theming (FR-7)

- [x] **T-36** Implementasikan `applyTheme(theme)`: set `data-theme`, simpan ke LS, update ikon dan label tombol, panggil `updateChartTheme()` + `chart.update()` jika chart sudah ada.
- [x] **T-37** Implementasikan `getChartTextColor()`: baca `--text-secondary` dari `getComputedStyle`.
- [x] **T-38** Implementasikan `updateChartTheme()`: sinkronkan warna legend dan tooltip chart.
- [x] **T-39** Pasang event listener `click` pada `#themeToggle`: toggle antara `'light'` dan `'dark'`, panggil `applyTheme`.

---

## Phase 7 — JavaScript: Category Management (FR-5)

- [x] **T-40** Implementasikan `getCategoryById(id)`: linear search di `categories[]`, return `null` jika tidak ada.
- [x] **T-41** Implementasikan `categoryNameToId(name)`: lowercase + replace spaces dengan `-`.
- [x] **T-42** Implementasikan `hexToAlpha(hex, alpha)`: parse komponen RGB dari hex, return string `rgba()`.
- [x] **T-43** Implementasikan `populateCategorySelect()`: rebuild semua `<option>` di dropdown form; sertakan disabled placeholder; pulihkan seleksi sebelumnya jika masih valid.
- [x] **T-44** Implementasikan `renderCategoryTags()`: render tag pill untuk setiap kategori; tag default tidak memiliki tombol ✕; tag kustom memiliki tombol ✕ dengan event listener.
- [x] **T-45** Implementasikan `addCustomCategory()`: validasi nama (tidak kosong, tidak duplikat case-insensitive) → buat objek kategori baru → push → save → re-render dropdown, tags, chart.
- [x] **T-46** Implementasikan `removeCategory(id)`: cek apakah digunakan oleh transaksi → konfirmasi dialog → filter array → save → re-render semua komponen terdampak.
- [x] **T-47** Pasang event listener pada `#addCategoryBtn` (click) dan `#newCategoryName` (keydown Enter) untuk memanggil `addCustomCategory`.
- [x] **T-48** Pasang event listener `input` pada `#newCategoryName` untuk menghapus pesan error kategori saat pengguna mengetik.

---

## Phase 8 — JavaScript: Form & Expense (FR-1, FR-2, FR-3)

- [x] **T-49** Implementasikan `clearValidation()`: hapus kelas `invalid` dari semua input dan kelas `visible` dari semua pesan error.
- [x] **T-50** Implementasikan `validateForm()`: cek nama tidak kosong, amount adalah angka > 0, kategori dipilih; tandai field gagal; return boolean.
- [x] **T-51** Pasang event listener `submit` pada `#expenseForm`: `preventDefault` → `clearValidation` → `validateForm` (stop jika gagal) → buat objek expense → push → save → reset form → re-render seluruh UI.
- [x] **T-52** Pasang event listener `input` / `change` per field untuk menghapus error validasi individual saat field diubah.
- [x] **T-53** Implementasikan `deleteExpense(id)`: filter expenses → save → re-render.

---

## Phase 9 — JavaScript: Sort (FR-6)

- [x] **T-54** Implementasikan `getSortedExpenses()`: buat salinan array → pilih algoritma sort berdasarkan `sortMode` (6 kasus: date desc/asc, amount desc/asc, category asc/desc) → return salinan terurut.
- [x] **T-55** Set nilai awal `sortSelect.value` dari `sortMode` saat inisialisasi.
- [x] **T-56** Pasang event listener `change` pada `#sortSelect`: update `sortMode` → save ke LS → panggil `renderTransactions`.

---

## Phase 10 — JavaScript: Transaction Rendering (FR-2)

- [x] **T-57** Implementasikan `renderTransactions()`: kosongkan `<ul>` → panggil `getSortedExpenses()` → jika kosong tampilkan `emptyState` → jika ada data, iterasi dan buat `<li>` per transaksi dengan indikator warna, nama, metadata, nominal, dan tombol hapus.
- [x] **T-58** Pastikan nama item dan nama kategori pada list item di-escape via `escapeHtml` sebelum disisipkan ke DOM.
- [x] **T-59** Pasang event listener `click` pada tombol hapus setiap `<li>` untuk memanggil `deleteExpense(id)`.

---

## Phase 11 — JavaScript: Chart (FR-4)

- [x] **T-60** Implementasikan `buildChartData()`: agregasi total amount per category id dari `expenses[]` → map ke array `labels`, `data`, `colors` menggunakan lookup kategori.
- [x] **T-61** Implementasikan `initChart()`: instansiasi `Chart` bertipe `doughnut` pada `#expenseChart`; konfigurasi `cutout: '62%'`, legend tersembunyi, tooltip kustom (format Rupiah + persentase), animasi rotate.
- [x] **T-62** Implementasikan `updateChart()`: panggil `buildChartData` → jika kosong sembunyikan canvas dan tampilkan `#chartEmpty` → jika ada data, perbarui `chart.data` dan panggil `chart.update()` → render custom legend dengan dot warna, nama, persen, dan nominal.

---

## Phase 12 — Initialization & CDN Guard

- [x] **T-63** Implementasikan fungsi `init()` dengan urutan: `loadStorage` → `applyTheme` → `populateCategorySelect` → `renderCategoryTags` → `renderTransactions` → `updateBalance` → `initChart` → `updateChart`.
- [x] **T-64** Tambahkan guard CDN: jalankan `init()` langsung jika `typeof Chart !== 'undefined'`, atau daftarkan `window.addEventListener('load', init)` sebagai fallback.

---

## Ringkasan Status

| Phase | Task | Status |
|---|---|---|
| 1 — Scaffolding | T-01 s/d T-03 | ✅ Selesai |
| 2 — CSS Foundation | T-04 s/d T-19 | ✅ Selesai |
| 3 — HTML Structure | T-20 s/d T-25 | ✅ Selesai |
| 4 — JS Core | T-26 s/d T-34 | ✅ Selesai |
| 5 — Balance | T-35 | ✅ Selesai |
| 6 — Theming | T-36 s/d T-39 | ✅ Selesai |
| 7 — Category Mgmt | T-40 s/d T-48 | ✅ Selesai |
| 8 — Form & Expense | T-49 s/d T-53 | ✅ Selesai |
| 9 — Sort | T-54 s/d T-56 | ✅ Selesai |
| 10 — Transaction Render | T-57 s/d T-59 | ✅ Selesai |
| 11 — Chart | T-60 s/d T-62 | ✅ Selesai |
| 12 — Init & CDN Guard | T-63 s/d T-64 | ✅ Selesai |

**Total: 64 tasks — 64 completed.**
