# Design — Expense & Budget Visualizer

## 1. Arsitektur Umum

Aplikasi adalah **static single-page application (SPA)** tanpa server. Seluruh logika berjalan di browser dengan tiga lapisan yang jelas:

```
index.html          → Struktur DOM & pemuatan aset
css/style.css       → Presentasi (layout, tema, animasi)
js/script.js        → State management, logika bisnis, rendering
```

Tidak ada modul ES, bundler, atau build step. Script dimuat di bawah `</body>` sehingga DOM sudah tersedia saat script dieksekusi.

---

## 2. Struktur File

```
project-root/
├── index.html
├── css/
│   └── style.css
└── js/
    └── script.js
```

---

## 3. Desain Data (State)

### 3.1 Struktur Data In-Memory

Dua array JavaScript yang hidup di module-scope `script.js`:

#### `expenses[]` — daftar transaksi
```js
{
  id:       string,   // Date.now().toString() — unik per transaksi
  name:     string,   // nama item
  amount:   number,   // nilai Rupiah, > 0
  category: string,   // id kategori (foreign key ke categories[])
  date:     number,   // Unix timestamp (ms) saat transaksi dibuat
}
```

#### `categories[]` — daftar kategori aktif
```js
{
  id:        string,   // slug unik; default: 'food'|'transport'|'fun'; custom: slug + timestamp
  name:      string,   // nama tampil (maks 30 karakter)
  color:     string,   // hex color (#rrggbb)
  isDefault: boolean,  // true = tidak bisa dihapus
}
```

### 3.2 Variabel State Lain
```js
let sortMode = 'date-desc';  // opsi sort aktif
let chart    = null;          // referensi instance Chart.js
```

### 3.3 Skema Local Storage

| Key | Tipe nilai | Deskripsi |
|---|---|---|
| `evb_expenses` | JSON string (`expenses[]`) | Semua transaksi |
| `evb_categories` | JSON string (`categories[]`) | Semua kategori (default + kustom) |
| `evb_theme` | `'light'` \| `'dark'` | Tema aktif |
| `evb_sort` | string (sort key) | Preferensi urutan transaksi |

---

## 4. Arsitektur HTML (DOM)

```
<html data-theme="light|dark">
└── <body>
    └── .app-wrapper                    (max-width 1100px, centered)
        ├── <header>.app-header         (sticky, z-index 10)
        │   ├── .header-left            (logo + judul)
        │   └── #themeToggle            (tombol tema)
        ├── <section>.balance-section
        │   └── .balance-card           (#totalBalance, #itemCount)
        └── <main>.main-grid            (CSS Grid 2 kolom)
            ├── .left-col
            │   ├── .card               → Form tambah expense (#expenseForm)
            │   ├── .card               → Manajemen kategori kustom
            │   └── .card               → Daftar transaksi + sort controls
            └── .right-col
                └── .card.chart-card    → Doughnut chart + custom legend
```

### Atribut `data-theme`
Tema dikontrol eksklusif melalui atribut `data-theme` pada `<html>`. CSS merespons via selector `[data-theme="dark"]` yang menimpa custom properties di `:root`.

---

## 5. Desain CSS

### 5.1 Sistem Warna (Custom Properties)

Semua warna dideklarasikan sebagai CSS custom properties di `:root` (light theme) dan ditimpa di `[data-theme="dark"]`. Komponen hanya merujuk ke variabel; tidak ada nilai warna hardcoded di luar dua blok ini.

**Token utama:**

| Token | Light | Dark | Penggunaan |
|---|---|---|---|
| `--bg-page` | `#f0f2f7` | `#0f1117` | Background halaman |
| `--bg-card` | `#ffffff` | `#1c1f2e` | Background kartu |
| `--bg-input` | `#f7f8fc` | `#252839` | Background input/item |
| `--border` | `#e2e6f0` | `#2e3350` | Border semua elemen |
| `--text-primary` | `#1a1d2e` | `#e2e8f0` | Teks utama |
| `--text-secondary` | `#64748b` | `#94a3b8` | Label, metadata |
| `--text-muted` | `#94a3b8` | `#64748b` | Placeholder, hint |
| `--accent` | `#6366f1` | `#818cf8` | Warna brand utama |
| `--danger` | `#ef4444` | `#f87171` | Error, delete, nominal |
| `--transition` | `.2s ease` | `.2s ease` | Semua transisi warna |

### 5.2 Layout

- **Wrapper:** `max-width: 1100px`, `margin: 0 auto`, `padding: 0 16px 48px`.
- **Header:** `position: sticky; top: 0; z-index: 10` — selalu terlihat saat scroll.
- **Balance card:** gradient `var(--accent) → #8b5cf6`, tidak mengikuti tema dark/light untuk accent.
- **Main grid:** `display: grid; grid-template-columns: 1fr 1fr; gap: 20px` pada desktop.
- **Breakpoint 768px:**
  - Grid menjadi `1fr` (satu kolom).
  - `.right-col` mendapat `order: -1` sehingga chart tampil di atas form.
  - Label teks tombol tema disembunyikan (`display: none`).

### 5.3 Komponen Kunci

**Card** — unit visual dasar. Border radius 12px, shadow tipis, transisi warna.

**Form inputs** — border 1.5px, focus ring 3px dengan opacity 15%. State invalid: border merah + ring merah.

**Transaction item** — flex row, hover mengubah background ke `--accent-light` dan border ke `--accent`. Animasi `slideIn` 0.2s saat item baru ditambahkan.

**Category tag** — pill berbentuk capsule, background dan border warna kategori dengan alpha (12% dan 40%).

**Chart card** — `position: sticky; top: 90px` pada kolom kanan agar tetap terlihat saat daftar transaksi panjang di-scroll.

---

## 6. Arsitektur JavaScript

### 6.1 Pola Umum

Script menggunakan **procedural module pattern** dengan `'use strict'`. Tidak ada class; fungsi dikelompokkan berdasarkan domain dan diberi komentar separator yang jelas.

Seluruh mutasi state mengikuti pola satu arah:

```
User action → update state array → saveToLocalStorage() → re-render UI → updateChart()
```

### 6.2 Kelompok Fungsi

#### Local Storage
| Fungsi | Deskripsi |
|---|---|
| `loadStorage()` | Baca semua key LS ke variabel state; gunakan default jika key belum ada |
| `saveExpenses()` | Serialisasi `expenses[]` ke `evb_expenses` |
| `saveCategories()` | Serialisasi `categories[]` ke `evb_categories` |

#### Theme
| Fungsi | Deskripsi |
|---|---|
| `applyTheme(theme)` | Set `data-theme`, update LS, update ikon & label tombol, panggil `updateChartTheme()` |
| `getChartTextColor()` | Baca `--text-secondary` dari computed style untuk warna teks chart |
| `updateChartTheme()` | Sinkronkan warna legend dan tooltip chart ke tema aktif |

#### Category
| Fungsi | Deskripsi |
|---|---|
| `getCategoryById(id)` | Lookup O(n) ke `categories[]`; return `null` jika tidak ada |
| `categoryNameToId(name)` | Slug: lowercase + replace spasi dengan `-` |
| `populateCategorySelect()` | Rebuild semua `<option>` di dropdown form; pulihkan seleksi sebelumnya jika masih valid |
| `renderCategoryTags()` | Render tag pill untuk setiap kategori di panel kustom |
| `hexToAlpha(hex, alpha)` | Konversi hex ke `rgba()` untuk background/border tag |
| `addCustomCategory()` | Validasi → buat objek kategori baru → push ke array → save → re-render |
| `removeCategory(id)` | Konfirmasi jika digunakan → filter dari array → save → re-render semua komponen terdampak |

#### Form & Validation
| Fungsi | Deskripsi |
|---|---|
| `clearValidation()` | Hapus semua kelas `invalid` dan `visible` dari semua field |
| `validateForm()` | Periksa setiap field; set kelas error jika gagal; return boolean |
| Event: `expenseForm submit` | Jalankan `clearValidation` → `validateForm` → buat objek expense → push → save → reset form → re-render |

#### Transaction
| Fungsi | Deskripsi |
|---|---|
| `deleteExpense(id)` | Filter `expenses[]` → save → re-render seluruh komponen |
| `getSortedExpenses()` | Return salinan `expenses[]` yang diurutkan sesuai `sortMode` |
| `renderTransactions()` | Rebuild seluruh `<ul>` dari `getSortedExpenses()`; tampilkan empty state jika kosong |
| `formatDate(ts)` | Format Unix timestamp ke `DD Mmm YYYY` (locale `id-ID`) |
| `escapeHtml(str)` | Sanitasi XSS via `document.createTextNode` → `innerHTML` |
| `formatRp(amount)` | Format angka ke `Rp X.XXX` (locale `id-ID`) |

#### Chart
| Fungsi | Deskripsi |
|---|---|
| `buildChartData()` | Agregasi `expenses[]` per kategori → return `{ labels, data, colors }` |
| `initChart()` | Instansiasi `Chart` dengan konfigurasi doughnut; simpan di `chart` |
| `updateChart()` | Update data chart + render custom legend; toggle visibilitas canvas/empty state |

#### Init
| Fungsi | Deskripsi |
|---|---|
| `init()` | Urutan: `loadStorage` → `applyTheme` → `populateCategorySelect` → `renderCategoryTags` → `renderTransactions` → `updateBalance` → `initChart` → `updateChart` |

Script mengecek `typeof Chart !== 'undefined'` untuk menangani kasus CDN belum selesai dimuat; fallback ke `window.addEventListener('load', init)`.

---

## 7. Alur Data Utama

### Tambah Transaksi
```
submit form
  → validateForm() — gagal: tampilkan error, berhenti
  → buat objek expense {id, name, amount, category, date}
  → expenses.push(expense)
  → saveExpenses()
  → reset form fields
  → renderTransactions()
  → updateBalance()
  → updateChart()
```

### Hapus Transaksi
```
klik tombol 🗑
  → deleteExpense(id)
  → expenses = expenses.filter(e => e.id !== id)
  → saveExpenses()
  → renderTransactions()
  → updateBalance()
  → updateChart()
```

### Tambah Kategori Kustom
```
klik Add (atau tekan Enter)
  → addCustomCategory()
  → validasi nama (tidak kosong, tidak duplikat)
  → buat objek kategori {id, name, color, isDefault: false}
  → categories.push(newCat)
  → saveCategories()
  → populateCategorySelect()
  → renderCategoryTags()
  → updateChart()
```

### Ganti Tema
```
klik themeToggle
  → baca data-theme dari <html>
  → applyTheme(newTheme)
    → setAttribute('data-theme', newTheme)
    → localStorage.setItem('evb_theme', newTheme)
    → update ikon & label
    → updateChartTheme() + chart.update()
```

---

## 8. Keamanan & Kualitas

| Aspek | Implementasi |
|---|---|
| **XSS prevention** | Semua string dari input pengguna disisipkan ke DOM via `escapeHtml()` yang menggunakan `document.createTextNode`, bukan `innerHTML` langsung. |
| **Input validation** | Validasi sisi klien sebelum setiap mutasi data; pengecekan tipe dan range untuk amount. |
| **Strict mode** | `'use strict'` di awal script mencegah kesalahan variable hoisting dan assignment pada undeclared variables. |
| **No eval / no dynamic script** | Tidak ada `eval()`, `Function()`, atau eksekusi kode dinamis. |

---

## 9. Responsivitas

| Lebar layar | Perilaku |
|---|---|
| ≥ 769px | 2-kolom grid: form+list di kiri, chart di kanan (sticky). |
| ≤ 768px | 1-kolom; chart pindah ke atas (order: -1). Balance font lebih kecil. Label tombol tema disembunyikan. |

Custom scrollbar tipis (4px) pada `.transaction-list` agar tidak memakan ruang di layar kecil.
