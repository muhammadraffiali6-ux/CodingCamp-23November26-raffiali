# Requirements — Expense & Budget Visualizer

## Overview

Expense & Budget Visualizer adalah aplikasi web satu halaman (single-page application) yang berjalan sepenuhnya di browser. Pengguna dapat mencatat pengeluaran harian, melihat total pengeluaran secara real-time, memvisualisasikan distribusi pengeluaran per kategori melalui pie chart, dan mengelola kategori secara bebas. Semua data disimpan di browser sehingga tidak memerlukan server atau database eksternal.

---

## Constraints

| # | Constraint |
|---|---|
| C-1 | Hanya menggunakan HTML, CSS, dan Vanilla JavaScript — tanpa framework front-end (React, Vue, Angular, dsb.) dan tanpa back-end. |
| C-2 | Seluruh persistensi data menggunakan browser **Local Storage API**. |
| C-3 | Visualisasi chart menggunakan library **Chart.js** yang dimuat via CDN (`cdn.jsdelivr.net/npm/chart.js@4.4.0`). |
| C-4 | Struktur folder wajib: `index.html` di root, folder `css/` berisi tepat 1 file `style.css`, folder `js/` berisi tepat 1 file `script.js`. |
| C-5 | Tampilan harus mobile-friendly dan responsif (breakpoint utama ≤ 768px). |

---

## Functional Requirements

### FR-1 — Input Form (Tambah Pengeluaran)

**FR-1.1** Formulir menyediakan tiga field input:
- **Item Name** — teks bebas, deskripsi pengeluaran.
- **Amount** — angka numerik, satuan Rupiah (Rp), nilai minimum 1.
- **Category** — dropdown yang diisi dari daftar kategori aktif.

**FR-1.2** Semua field bersifat wajib. Formulir tidak boleh memproses submission jika ada field yang kosong atau tidak valid.

**FR-1.3** Validasi dijalankan saat tombol submit ditekan. Setiap field yang gagal validasi ditandai secara visual (border merah) dan menampilkan pesan kesalahan di bawahnya:
- Item Name kosong → *"Item name is required."*
- Amount kosong, bukan angka, atau ≤ 0 → *"Enter a valid amount greater than 0."*
- Category tidak dipilih → *"Please select a category."*

**FR-1.4** Pesan kesalahan per field hilang secara individual begitu pengguna mulai mengetik atau mengubah field yang bersangkutan.

**FR-1.5** Setelah submission berhasil, semua field direset ke kondisi kosong dan daftar transaksi serta balance diperbarui segera.

---

### FR-2 — Transaction List (Daftar Transaksi)

**FR-2.1** Semua transaksi yang tersimpan ditampilkan sebagai daftar vertikal yang dapat di-scroll (max-height 400 px, overflow-y auto).

**FR-2.2** Setiap item transaksi menampilkan:
- Indikator warna kategori (titik berwarna).
- Nama item.
- Nama kategori dan tanggal pencatatan.
- Nominal pengeluaran dalam format Rupiah Indonesia (mis. `−Rp 25.000`).
- Tombol hapus (🗑).

**FR-2.3** Klik tombol hapus pada suatu item akan menghapus transaksi tersebut dari state dan Local Storage, lalu memperbarui balance dan chart secara langsung.

**FR-2.4** Jika tidak ada transaksi, daftar menampilkan pesan kosong: *"No expenses yet. Add one above!"*

**FR-2.5** Setiap item baru yang ditambahkan mendapat animasi masuk (`slideIn`) agar transisi terasa responsif.

---

### FR-3 — Total Balance

**FR-3.1** Kartu balance di bagian atas halaman menampilkan jumlah total semua pengeluaran yang tercatat dalam format `Rp X.XXX`.

**FR-3.2** Kartu balance juga menampilkan jumlah transaksi (mis. `5 transactions` / `1 transaction`).

**FR-3.3** Nilai balance dan jumlah transaksi diperbarui secara otomatis setiap kali ada penambahan atau penghapusan transaksi — tanpa perlu reload halaman.

---

### FR-4 — Visual Chart (Pie/Doughnut Chart)

**FR-4.1** Chart bertipe **doughnut** (via Chart.js) menampilkan distribusi total pengeluaran per kategori.

**FR-4.2** Setiap slice chart menggunakan warna yang sama dengan warna kategori yang telah ditetapkan.

**FR-4.3** Tooltip pada hover menampilkan nominal (`Rp X.XXX`) dan persentase (`X.X%`) dari total pengeluaran.

**FR-4.4** Di bawah chart terdapat **custom legend** yang menampilkan: titik warna, nama kategori, persentase, dan nominal total per kategori.

**FR-4.5** Jika belum ada data, chart disembunyikan dan digantikan oleh pesan *"Add expenses to see the chart."*

**FR-4.6** Chart dan legend diperbarui otomatis setiap kali data berubah (tambah, hapus, atau perubahan kategori).

---

### FR-5 — Custom Categories (Optional Challenge #1)

**FR-5.1** Pengguna dapat membuat kategori baru dengan mengisi nama kategori (maks. 30 karakter) dan memilih warna melalui color picker.

**FR-5.2** Kategori baru dapat ditambahkan dengan menekan tombol **Add** atau menekan Enter di field nama.

**FR-5.3** Sistem menolak penambahan kategori jika nama kosong atau sudah ada kategori dengan nama yang sama (case-insensitive). Pesan error: *"Category name cannot be empty or duplicate."*

**FR-5.4** Semua kategori aktif ditampilkan sebagai tag berwarna di bawah form kategori.

**FR-5.5** Kategori default (`Food`, `Transport`, `Fun`) tidak dapat dihapus (tidak memiliki tombol hapus pada tag-nya).

**FR-5.6** Kategori kustom dapat dihapus melalui tombol ✕ pada tag-nya. Jika kategori yang dihapus masih digunakan oleh transaksi, sistem menampilkan dialog konfirmasi sebelum menghapus.

**FR-5.7** Transaksi yang kategorinya telah dihapus tetap tersimpan dan ditampilkan dengan label *"Unknown"* pada kategori.

**FR-5.8** Daftar kategori (termasuk kustom) disimpan di Local Storage dan dimuat kembali saat halaman dibuka ulang.

---

### FR-6 — Sort Transactions (Optional Challenge #2)

**FR-6.1** Di atas daftar transaksi tersedia dropdown **Sort by** dengan enam opsi urutan:

| Value | Label |
|---|---|
| `date-desc` | Date ↓ (terbaru dulu) |
| `date-asc` | Date ↑ (terlama dulu) |
| `amount-desc` | Amount ↓ (terbesar dulu) |
| `amount-asc` | Amount ↑ (terkecil dulu) |
| `category-asc` | Category A–Z |
| `category-desc` | Category Z–A |

**FR-6.2** Urutan default adalah `date-desc`.

**FR-6.3** Perubahan sort diterapkan langsung ke daftar yang tampil tanpa perlu refresh.

**FR-6.4** Pilihan sort terakhir disimpan di Local Storage (`evb_sort`) dan dipulihkan saat halaman dibuka ulang.

---

### FR-7 — Dark/Light Mode Toggle (Optional Challenge #3)

**FR-7.1** Tombol toggle tema berada di pojok kanan header, selalu terlihat (sticky header).

**FR-7.2** Saat tema **light** aktif, tombol menampilkan ikon 🌙 dan label *"Dark Mode"*.

**FR-7.3** Saat tema **dark** aktif, tombol menampilkan ikon ☀️ dan label *"Light Mode"*.

**FR-7.4** Peralihan tema mengubah seluruh palet warna UI melalui CSS custom properties yang dideklarasikan pada atribut `data-theme` di elemen `<html>`.

**FR-7.5** Transisi warna menggunakan CSS transition (`.2s ease`) agar pergantian tema terasa halus.

**FR-7.6** Tema yang dipilih disimpan di Local Storage (`evb_theme`) dan dipulihkan saat halaman dibuka ulang.

**FR-7.7** Pada layar ≤ 768px, label teks tombol tema disembunyikan; hanya ikon yang ditampilkan.

---

## Non-Functional Requirements

| # | Requirement |
|---|---|
| NFR-1 | Semua data (expenses, categories, theme, sort) persisten di Local Storage; tidak ada yang hilang saat tab ditutup dan dibuka kembali. |
| NFR-2 | Setiap output yang disisipkan ke DOM dari input pengguna harus di-escape untuk mencegah XSS (via `document.createTextNode`). |
| NFR-3 | Halaman harus dapat dibuka langsung sebagai file (`file://`) tanpa server lokal. |
| NFR-4 | Tampilan dua-kolom pada desktop (≥ 769px) dan satu-kolom pada mobile (≤ 768px); chart muncul di atas form pada mobile. |
| NFR-5 | Tidak ada dependensi NPM, build tool, atau bundler — aplikasi cukup dijalankan dengan membuka `index.html` di browser. |
