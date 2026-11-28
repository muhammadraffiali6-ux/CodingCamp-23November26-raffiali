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
  { id: 'food',      name: 'Food',      color: '#f97316', isDefault: true },
  { id: 'transport', name: 'Transport', color: '#3b82f6', isDefault: true },
  { id: 'fun',       name: 'Fun',       color: '#a855f7', isDefault: true },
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
const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const totalBalance   = $('#totalBalance');
const itemCount      = $('#itemCount');
const expenseForm    = $('#expenseForm');
const itemNameInput  = $('#itemName');
const itemAmountInput= $('#itemAmount');
const itemCategorySelect = $('#itemCategory');
const nameError      = $('#nameError');
const amountError    = $('#amountError');
const categoryError  = $('#categoryError');
const transactionList= $('#transactionList');
const emptyState     = $('#emptyState');
const sortSelect     = $('#sortSelect');
const themeToggle    = $('#themeToggle');
const themeIcon      = $('#themeIcon');
const themeLabel     = $('#themeLabel');
const categoryTags   = $('#categoryTags');
const newCategoryName= $('#newCategoryName');
const newCategoryColor= $('#newCategoryColor');
const addCategoryBtn = $('#addCategoryBtn');
const catAddError    = $('#catAddError');
const chartEmpty     = $('#chartEmpty');
const chartLegend    = $('#chartLegend');
const chartCanvas    = $('#expenseChart');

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

function saveExpenses() {
  localStorage.setItem(LS_EXPENSES, JSON.stringify(expenses));
}

function saveCategories() {
  localStorage.setItem(LS_CATEGORIES, JSON.stringify(categories));
}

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
  // Update chart colors if exists
  if (chart) {
    updateChartTheme();
    chart.update();
  }
}

function getChartTextColor() {
  return getComputedStyle(document.documentElement)
    .getPropertyValue('--text-secondary').trim() || '#64748b';
}

function updateChartTheme() {
  if (!chart) return;
  chart.options.plugins.legend.labels.color = getChartTextColor();
  chart.options.plugins.tooltip.bodyColor   = '#fff';
  chart.options.plugins.tooltip.titleColor  = '#fff';
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* --------------------------------------------------
   CURRENCY FORMATTER
-------------------------------------------------- */
function formatRp(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

/* --------------------------------------------------
   BALANCE & COUNTER
-------------------------------------------------- */
function updateBalance() {
  const total = expenses.reduce((acc, e) => acc + Number(e.amount), 0);
  totalBalance.textContent = formatRp(total);
  itemCount.textContent = expenses.length + (expenses.length === 1 ? ' transaction' : ' transactions');
}

/* --------------------------------------------------
   CATEGORY HELPERS
-------------------------------------------------- */
function getCategoryById(id) {
  return categories.find(c => c.id === id) || null;
}

function categoryNameToId(name) {
  return name.toLowerCase().replace(/\s+/g, '-');
}

function populateCategorySelect() {
  const current = itemCategorySelect.value;
  itemCategorySelect.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = '— select category —';
  placeholder.disabled = true;
  itemCategorySelect.appendChild(placeholder);

  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.name;
    itemCategorySelect.appendChild(opt);
  });

  // restore selection if still valid
  if (current && categories.find(c => c.id === current)) {
    itemCategorySelect.value = current;
  } else {
    itemCategorySelect.value = '';
  }
}

function renderCategoryTags() {
  categoryTags.innerHTML = '';
  categories.forEach(cat => {
    const tag = document.createElement('div');
    tag.className = 'category-tag' + (cat.isDefault ? ' is-default' : '');
    tag.style.background  = hexToAlpha(cat.color, 0.12);
    tag.style.borderColor = hexToAlpha(cat.color, 0.4);
    tag.style.color       = cat.color;

    const dot = document.createElement('span');
    dot.className = 'tag-dot';
    dot.style.background = cat.color;

    const label = document.createElement('span');
    label.textContent = cat.name;

    tag.appendChild(dot);
    tag.appendChild(label);

    if (!cat.isDefault) {
      const removeBtn = document.createElement('button');
      removeBtn.className = 'tag-remove';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove category';
      removeBtn.addEventListener('click', () => removeCategory(cat.id));
      tag.appendChild(removeBtn);
    }

    categoryTags.appendChild(tag);
  });
}

function hexToAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function addCustomCategory() {
  const name  = newCategoryName.value.trim();
  const color = newCategoryColor.value;

  const isDuplicate = categories.some(
    c => c.name.toLowerCase() === name.toLowerCase()
  );

  if (!name || isDuplicate) {
    catAddError.classList.add('visible');
    return;
  }

  catAddError.classList.remove('visible');

  const newCat = {
    id:        categoryNameToId(name) + '-' + Date.now(),
    name:      name,
    color:     color,
    isDefault: false,
  };

  categories.push(newCat);
  saveCategories();
  populateCategorySelect();
  renderCategoryTags();
  updateChart();

  newCategoryName.value  = '';
  newCategoryColor.value = '#6366f1';
}

function removeCategory(id) {
  // If category is used by any expense, warn user
  const inUse = expenses.some(e => e.category === id);
  if (inUse) {
    const cat = getCategoryById(id);
    if (!confirm(`The category "${cat ? cat.name : id}" is used by existing transactions. Removing it won't delete those transactions but they will show "Unknown" category. Continue?`)) {
      return;
    }
  }
  categories = categories.filter(c => c.id !== id);
  saveCategories();
  populateCategorySelect();
  renderCategoryTags();
  renderTransactions();
  updateChart();
}

addCategoryBtn.addEventListener('click', addCustomCategory);
newCategoryName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); addCustomCategory(); }
});
newCategoryName.addEventListener('input', () => catAddError.classList.remove('visible'));

/* --------------------------------------------------
   FORM VALIDATION & SUBMISSION
-------------------------------------------------- */
function clearValidation() {
  [itemNameInput, itemAmountInput, itemCategorySelect].forEach(el => el.classList.remove('invalid'));
  [nameError, amountError, categoryError].forEach(el => el.classList.remove('visible'));
}

function validateForm() {
  let valid = true;

  if (!itemNameInput.value.trim()) {
    itemNameInput.classList.add('invalid');
    nameError.classList.add('visible');
    valid = false;
  }

  const amt = parseFloat(itemAmountInput.value);
  if (!itemAmountInput.value || isNaN(amt) || amt <= 0) {
    itemAmountInput.classList.add('invalid');
    amountError.classList.add('visible');
    valid = false;
  }

  if (!itemCategorySelect.value) {
    itemCategorySelect.classList.add('invalid');
    categoryError.classList.add('visible');
    valid = false;
  }

  return valid;
}

expenseForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearValidation();

  if (!validateForm()) return;

  const expense = {
    id:       Date.now().toString(),
    name:     itemNameInput.value.trim(),
    amount:   parseFloat(itemAmountInput.value),
    category: itemCategorySelect.value,
    date:     Date.now(),
  };

  expenses.push(expense);
  saveExpenses();

  // Reset form
  itemNameInput.value      = '';
  itemAmountInput.value    = '';
  itemCategorySelect.value = '';

  renderTransactions();
  updateBalance();
  updateChart();

  // scroll list into view on mobile
  transactionList.scrollTop = 0;
});

// Clear individual field errors on input
itemNameInput.addEventListener('input', () => {
  itemNameInput.classList.remove('invalid');
  nameError.classList.remove('visible');
});
itemAmountInput.addEventListener('input', () => {
  itemAmountInput.classList.remove('invalid');
  amountError.classList.remove('visible');
});
itemCategorySelect.addEventListener('change', () => {
  itemCategorySelect.classList.remove('invalid');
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
    case 'date-desc':
      return list.sort((a,b) => b.date - a.date);
    case 'date-asc':
      return list.sort((a,b) => a.date - b.date);
    case 'amount-desc':
      return list.sort((a,b) => b.amount - a.amount);
    case 'amount-asc':
      return list.sort((a,b) => a.amount - b.amount);
    case 'category-asc':
      return list.sort((a,b) => {
        const ca = getCategoryById(a.category)?.name || '';
        const cb = getCategoryById(b.category)?.name || '';
        return ca.localeCompare(cb);
      });
    case 'category-desc':
      return list.sort((a,b) => {
        const ca = getCategoryById(a.category)?.name || '';
        const cb = getCategoryById(b.category)?.name || '';
        return cb.localeCompare(ca);
      });
    default:
      return list;
  }
}

sortSelect.value = sortMode;
sortSelect.addEventListener('change', () => {
  sortMode = sortSelect.value;
  localStorage.setItem(LS_SORT, sortMode);
  renderTransactions();
});

/* --------------------------------------------------
   RENDER TRANSACTION LIST
-------------------------------------------------- */
function formatDate(ts) {
  return new Date(ts).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function renderTransactions() {
  // Remove existing items (keep emptyState li if present)
  transactionList.innerHTML = '';

  const sorted = getSortedExpenses();

  if (sorted.length === 0) {
    transactionList.appendChild(emptyState);
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  sorted.forEach(expense => {
    const cat = getCategoryById(expense.category);
    const catName  = cat ? cat.name  : 'Unknown';
    const catColor = cat ? cat.color : '#94a3b8';

    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = expense.id;

    li.innerHTML = `
      <span class="item-dot" style="background:${catColor}"></span>
      <div class="item-info">
        <div class="item-name">${escapeHtml(expense.name)}</div>
        <div class="item-meta">${escapeHtml(catName)} · ${formatDate(expense.date)}</div>
      </div>
      <span class="item-amount">−${formatRp(expense.amount)}</span>
      <button class="btn btn-danger" aria-label="Delete ${escapeHtml(expense.name)}">🗑</button>
    `;

    li.querySelector('.btn-danger').addEventListener('click', () => deleteExpense(expense.id));
    transactionList.appendChild(li);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/* --------------------------------------------------
   PIE CHART (Chart.js)
-------------------------------------------------- */
function buildChartData() {
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + Number(e.amount);
  });

  const labels = [];
  const data   = [];
  const colors = [];

  Object.entries(totals).forEach(([catId, amount]) => {
    const cat = getCategoryById(catId);
    labels.push(cat ? cat.name : 'Unknown');
    data.push(amount);
    colors.push(cat ? cat.color : '#94a3b8');
  });

  return { labels, data, colors };
}

function initChart() {
  const ctx = chartCanvas.getContext('2d');
  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels:   [],
      datasets: [{
        data:             [],
        backgroundColor: [],
        borderColor:     [],
        borderWidth:     3,
        hoverOffset:     8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '62%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1c1f2e',
          titleColor: '#fff',
          bodyColor:  '#fff',
          padding: 10,
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a,b) => a+b, 0);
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

  chartCanvas.style.display  = hasData ? 'block' : 'none';
  chartEmpty.style.display   = hasData ? 'none'  : 'block';

  if (!hasData) {
    chartLegend.innerHTML = '';
    chart.data.labels = [];
    chart.data.datasets[0].data = [];
    chart.update();
    return;
  }

  // Add slight transparency border between slices
  const borders = colors.map(c => c);

  chart.data.labels = labels;
  chart.data.datasets[0].data            = data;
  chart.data.datasets[0].backgroundColor = colors;
  chart.data.datasets[0].borderColor     = borders;
  chart.update();

  // Render custom legend
  const total = data.reduce((a,b) => a+b, 0);
  chartLegend.innerHTML = '';
  labels.forEach((label, i) => {
    const pct  = ((data[i] / total) * 100).toFixed(1);
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `
      <span class="legend-dot" style="background:${colors[i]}"></span>
      <span class="legend-label">${escapeHtml(label)}</span>
      <span class="legend-pct">${pct}%</span>
      <span class="legend-amt">${formatRp(data[i])}</span>
    `;
    chartLegend.appendChild(item);
  });
}

/* --------------------------------------------------
   INIT
-------------------------------------------------- */
function init() {
  // Load persisted data
  loadStorage();

  // Apply saved theme
  const savedTheme = localStorage.getItem(LS_THEME) || 'light';
  applyTheme(savedTheme);

  // Populate UI
  populateCategorySelect();
  renderCategoryTags();
  renderTransactions();
  updateBalance();

  // Init chart after DOM is ready
  initChart();
  updateChart();
}

// Wait for Chart.js to be available (CDN load)
if (typeof Chart !== 'undefined') {
  init();
} else {
  window.addEventListener('load', init);
}
