/* =============================================
   EXPENSE & BUDGET VISUALIZER — script.js
   Vanilla JS · LocalStorage · Chart.js
   ============================================= */

'use strict';

/* --------------------------------------------------
   CONSTANTS & STORAGE KEYS
-------------------------------------------------- */
const LS_EXPENSES   = 'evb_expenses';
const LS_CATEGORIES = 'evb_categories';
const LS_THEME      = 'evb_theme';
const LS_SORT       = 'evb_sort';

const DEFAULT_CATEGORIES = [
  { id: 'food',      name: 'Food',      color: '#2ecc71', isDefault: true },
  { id: 'transport', name: 'Transport', color: '#3498db', isDefault: true },
  { id: 'fun',       name: 'Fun',       color: '#e67e22', isDefault: true },
];

/* --------------------------------------------------
   STATE
-------------------------------------------------- */
let expenses   = [];
let categories = [];
let sortMode   = 'date-desc';
let chart      = null;

/* --------------------------------------------------
   DOM REFERENCES
-------------------------------------------------- */
const $ = (id) => document.getElementById(id);

const totalBalanceEl   = $('totalBalance');
const itemCountEl      = $('itemCount');
const expenseForm      = $('expenseForm');
const itemNameInput    = $('itemName');
const itemAmountInput  = $('itemAmount');
const itemCategoryEl   = $('itemCategory');
const nameError        = $('nameError');
const amountError      = $('amountError');
const categoryError    = $('categoryError');
const transactionList  = $('transactionList');
const emptyState       = $('emptyState');
const sortSelect       = $('sortSelect');
const themeToggle      = $('themeToggle');
const themeIcon        = $('themeIcon');
const themeLabel       = $('themeLabel');
const toggleCatPanel   = $('toggleCatPanel');
const catPanel         = $('catPanel');
const categoryTags     = $('categoryTags');
const newCategoryName  = $('newCategoryName');
const newCategoryColor = $('newCategoryColor');
const addCategoryBtn   = $('addCategoryBtn');
const catAddError      = $('catAddError');
const chartEmpty       = $('chartEmpty');
const chartLegend      = $('chartLegend');
const chartCanvas      = $('expenseChart');

/* --------------------------------------------------
   LOCAL STORAGE HELPERS
-------------------------------------------------- */
function loadStorage() {
  const rawExp = localStorage.getItem(LS_EXPENSES);
  expenses = rawExp ? JSON.parse(rawExp) : [];

  const rawCat = localStorage.getItem(LS_CATEGORIES);
  categories = rawCat ? JSON.parse(rawCat) : [...DEFAULT_CATEGORIES];

  sortMode = localStorage.getItem(LS_SORT) || 'date-desc';
}

function saveExpenses()   { localStorage.setItem(LS_EXPENSES,   JSON.stringify(expenses));   }
function saveCategories() { localStorage.setItem(LS_CATEGORIES, JSON.stringify(categories)); }

/* --------------------------------------------------
   THEME
-------------------------------------------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(LS_THEME, theme);
  if (theme === 'dark') {
    themeIcon.textContent  = '☀️';
    themeLabel.textContent = 'Light Mode';
  } else {
    themeIcon.textContent  = '🌙';
    themeLabel.textContent = 'Dark Mode';
  }
  if (chart) { chart.update(); }
}

themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

/* --------------------------------------------------
   CURRENCY FORMATTER
-------------------------------------------------- */
function formatRp(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

/* --------------------------------------------------
   XSS-SAFE ESCAPE
-------------------------------------------------- */
function esc(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

/* --------------------------------------------------
   DATE FORMATTER
-------------------------------------------------- */
function formatDate(ts) {
  return new Date(ts).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

/* --------------------------------------------------
   BALANCE & COUNT
-------------------------------------------------- */
function updateBalance() {
  const total = expenses.reduce((acc, e) => acc + Number(e.amount), 0);
  totalBalanceEl.textContent = formatRp(total);
  const n = expenses.length;
  itemCountEl.textContent = n + (n === 1 ? ' transaction' : ' transactions');
}

/* --------------------------------------------------
   CATEGORY HELPERS
-------------------------------------------------- */
function getCatById(id) {
  return categories.find(c => c.id === id) || null;
}

function hexToAlpha(hex, a) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function populateCategorySelect() {
  const cur = itemCategoryEl.value;
  itemCategoryEl.innerHTML = '';

  const ph = document.createElement('option');
  ph.value = ''; ph.textContent = '— select category —'; ph.disabled = true;
  itemCategoryEl.appendChild(ph);

  categories.forEach(cat => {
    const o = document.createElement('option');
    o.value = cat.id; o.textContent = cat.name;
    itemCategoryEl.appendChild(o);
  });

  if (cur && categories.find(c => c.id === cur)) {
    itemCategoryEl.value = cur;
  } else {
    itemCategoryEl.value = '';
  }
}

function renderCategoryTags() {
  categoryTags.innerHTML = '';
  categories.forEach(cat => {
    const tag = document.createElement('div');
    tag.className = 'cat-tag';
    tag.style.background  = hexToAlpha(cat.color, 0.13);
    tag.style.borderColor = hexToAlpha(cat.color, 0.4);
    tag.style.color       = cat.color;

    const dot = document.createElement('span');
    dot.className = 'tag-dot';
    dot.style.background = cat.color;

    const lbl = document.createElement('span');
    lbl.textContent = cat.name;

    tag.appendChild(dot);
    tag.appendChild(lbl);

    if (!cat.isDefault) {
      const rm = document.createElement('button');
      rm.className = 'tag-remove';
      rm.textContent = '✕';
      rm.title = 'Remove category';
      rm.addEventListener('click', () => removeCategory(cat.id));
      tag.appendChild(rm);
    }

    categoryTags.appendChild(tag);
  });
}

/* --------------------------------------------------
   CUSTOM CATEGORY: ADD
-------------------------------------------------- */
function addCustomCategory() {
  const name  = newCategoryName.value.trim();
  const color = newCategoryColor.value;

  const dup = categories.some(c => c.name.toLowerCase() === name.toLowerCase());
  if (!name || dup) {
    catAddError.classList.add('visible');
    return;
  }
  catAddError.classList.remove('visible');

  const id = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
  categories.push({ id, name, color, isDefault: false });
  saveCategories();
  populateCategorySelect();
  renderCategoryTags();
  updateChart();

  newCategoryName.value  = '';
  newCategoryColor.value = '#6366f1';
}

/* --------------------------------------------------
   CUSTOM CATEGORY: REMOVE
-------------------------------------------------- */
function removeCategory(id) {
  const inUse = expenses.some(e => e.category === id);
  if (inUse) {
    const cat = getCatById(id);
    if (!confirm(`"${cat ? cat.name : id}" is used by existing transactions. They will show "Unknown". Continue?`)) return;
  }
  categories = categories.filter(c => c.id !== id);
  saveCategories();
  populateCategorySelect();
  renderCategoryTags();
  renderTransactions();
  updateChart();
}

/* Category panel toggle */
toggleCatPanel.addEventListener('click', () => {
  const open = catPanel.classList.toggle('open');
  toggleCatPanel.classList.toggle('active', open);
});

addCategoryBtn.addEventListener('click', addCustomCategory);
newCategoryName.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); addCustomCategory(); }
});
newCategoryName.addEventListener('input', () => catAddError.classList.remove('visible'));

/* --------------------------------------------------
   FORM VALIDATION
-------------------------------------------------- */
function clearValidation() {
  [itemNameInput, itemAmountInput, itemCategoryEl].forEach(el => el.classList.remove('invalid'));
  [nameError, amountError, categoryError].forEach(el => el.classList.remove('visible'));
}

function validateForm() {
  let ok = true;

  if (!itemNameInput.value.trim()) {
    itemNameInput.classList.add('invalid');
    nameError.classList.add('visible');
    ok = false;
  }

  const amt = parseFloat(itemAmountInput.value);
  if (!itemAmountInput.value || isNaN(amt) || amt <= 0) {
    itemAmountInput.classList.add('invalid');
    amountError.classList.add('visible');
    ok = false;
  }

  if (!itemCategoryEl.value) {
    itemCategoryEl.classList.add('invalid');
    categoryError.classList.add('visible');
    ok = false;
  }

  return ok;
}

expenseForm.addEventListener('submit', e => {
  e.preventDefault();
  clearValidation();
  if (!validateForm()) return;

  expenses.push({
    id:       Date.now().toString(),
    name:     itemNameInput.value.trim(),
    amount:   parseFloat(itemAmountInput.value),
    category: itemCategoryEl.value,
    date:     Date.now(),
  });

  saveExpenses();
  itemNameInput.value  = '';
  itemAmountInput.value = '';
  itemCategoryEl.value  = '';

  renderTransactions();
  updateBalance();
  updateChart();
  transactionList.scrollTop = 0;
});

/* Clear per-field errors on change */
itemNameInput.addEventListener('input', () => {
  itemNameInput.classList.remove('invalid');
  nameError.classList.remove('visible');
});
itemAmountInput.addEventListener('input', () => {
  itemAmountInput.classList.remove('invalid');
  amountError.classList.remove('visible');
});
itemCategoryEl.addEventListener('change', () => {
  itemCategoryEl.classList.remove('invalid');
  categoryError.classList.remove('visible');
});

/* --------------------------------------------------
   DELETE EXPENSE
-------------------------------------------------- */
function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses();
  renderTransactions();
  updateBalance();
  updateChart();
}

/* --------------------------------------------------
   SORT
-------------------------------------------------- */
function getSortedExpenses() {
  const list = [...expenses];
  switch (sortMode) {
    case 'date-desc':     return list.sort((a, b) => b.date   - a.date);
    case 'date-asc':      return list.sort((a, b) => a.date   - b.date);
    case 'amount-desc':   return list.sort((a, b) => b.amount - a.amount);
    case 'amount-asc':    return list.sort((a, b) => a.amount - b.amount);
    case 'category-asc':  return list.sort((a, b) => {
      return (getCatById(a.category)?.name || '').localeCompare(getCatById(b.category)?.name || '');
    });
    case 'category-desc': return list.sort((a, b) => {
      return (getCatById(b.category)?.name || '').localeCompare(getCatById(a.category)?.name || '');
    });
    default: return list;
  }
}

sortSelect.addEventListener('change', () => {
  sortMode = sortSelect.value;
  localStorage.setItem(LS_SORT, sortMode);
  renderTransactions();
});

/* --------------------------------------------------
   RENDER TRANSACTION LIST
-------------------------------------------------- */
function renderTransactions() {
  transactionList.innerHTML = '';
  const sorted = getSortedExpenses();

  if (sorted.length === 0) {
    transactionList.appendChild(emptyState);
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  sorted.forEach(exp => {
    const cat      = getCatById(exp.category);
    const catName  = cat ? cat.name  : 'Unknown';
    const catColor = cat ? cat.color : '#9ba3b2';

    const li = document.createElement('li');
    li.className = 'tx-item';
    li.dataset.id = exp.id;

    li.innerHTML = `
      <div class="tx-body">
        <div class="tx-name">${esc(exp.name)}</div>
        <div class="tx-amount">${formatRp(exp.amount)}</div>
        <span class="tx-badge">${esc(catName)}</span>
      </div>
      <button class="tx-delete" aria-label="Delete ${esc(exp.name)}">Delete</button>
    `;

    li.querySelector('.tx-delete').addEventListener('click', () => deleteExpense(exp.id));
    transactionList.appendChild(li);
  });
}

/* --------------------------------------------------
   CHART
-------------------------------------------------- */
function buildChartData() {
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + Number(e.amount);
  });

  const labels = [], data = [], colors = [];
  Object.entries(totals).forEach(([catId, amount]) => {
    const cat = getCatById(catId);
    labels.push(cat ? cat.name  : 'Unknown');
    data.push(amount);
    colors.push(cat ? cat.color : '#9ba3b2');
  });

  return { labels, data, colors };
}

function initChart() {
  const ctx = chartCanvas.getContext('2d');
  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: [],
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1a1d2a',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 10,
          callbacks: {
            label: ctx => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct   = ((ctx.parsed / total) * 100).toFixed(1);
              return `  ${formatRp(ctx.parsed)} (${pct}%)`;
            }
          }
        }
      },
      animation: { animateRotate: true, duration: 400 },
    }
  });
}

function updateChart() {
  if (!chart) return;
  const { labels, data, colors } = buildChartData();
  const hasData = data.length > 0;

  chartCanvas.style.display   = hasData ? 'block' : 'none';
  chartEmpty.style.display    = hasData ? 'none'  : 'block';
  chartLegend.innerHTML       = '';

  if (!hasData) {
    chart.data.labels = [];
    chart.data.datasets[0].data = [];
    chart.update();
    return;
  }

  chart.data.labels = labels;
  chart.data.datasets[0].data            = data;
  chart.data.datasets[0].backgroundColor = colors;
  chart.update();

  /* Render horizontal legend */
  const total = data.reduce((a, b) => a + b, 0);
  labels.forEach((label, i) => {
    const pct  = ((data[i] / total) * 100).toFixed(1);
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `
      <span class="legend-dot" style="background:${colors[i]}"></span>
      <span class="legend-name">${esc(label)}</span>
      <span class="legend-pct">${pct}%</span>
    `;
    chartLegend.appendChild(item);
  });
}

/* --------------------------------------------------
   INIT
-------------------------------------------------- */
function init() {
  loadStorage();

  const savedTheme = localStorage.getItem(LS_THEME) || 'light';
  applyTheme(savedTheme);

  sortSelect.value = sortMode;

  populateCategorySelect();
  renderCategoryTags();
  renderTransactions();
  updateBalance();

  initChart();
  updateChart();
}

/* CDN guard */
if (typeof Chart !== 'undefined') {
  init();
} else {
  window.addEventListener('load', init);
}
