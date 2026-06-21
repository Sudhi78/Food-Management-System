/* ═══════════════════════════════════════════════════════════════
   products.js — Inventory listing, filtering & deletion
   ═══════════════════════════════════════════════════════════════ */

let _currentFilter = 'all';
let _searchQuery   = '';

document.addEventListener('DOMContentLoaded', () => {
  const session = checkSession();
  if (!session) return;

  renderUserAccount(session);

  // Read ?filter= from URL
  const params = new URLSearchParams(window.location.search);
  _currentFilter = params.get('filter') || 'all';

  // Activate correct tab
  setActiveTab(_currentFilter);

  // Render list
  renderProductList();

  // Search input
  const searchInput = document.getElementById('product-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      _searchQuery = e.target.value.trim().toLowerCase();
      renderProductList();
    });
  }

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      _currentFilter = tab.dataset.filter;
      setActiveTab(_currentFilter);
      renderProductList();
      // Update URL without reload
      const url = new URL(window.location.href);
      if (_currentFilter === 'all') url.searchParams.delete('filter');
      else url.searchParams.set('filter', _currentFilter);
      history.replaceState({}, '', url.toString());
    });
  });

  // Update tab counts
  updateTabCounts();
});

function setActiveTab(filter) {
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === filter);
  });
}

function updateTabCounts() {
  const products = getProducts();
  let allC = 0, expiringC = 0, expiredC = 0, freshC = 0;
  products.forEach(p => {
    allC++;
    const daysLeft = getDaysLeft(p);
    if (daysLeft === null || daysLeft > 3) freshC++;
    else if (daysLeft < 0)                 expiredC++;
    else                                   expiringC++;
  });

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('count-all',      allC);
  set('count-expiring', expiringC);
  set('count-expired',  expiredC);
  set('count-fresh',    freshC);
}

function getFilteredProducts() {
  let list = getProducts();

  // Filter by status
  if (_currentFilter === 'expiring') {
    list = list.filter(p => { const d = getDaysLeft(p); return d !== null && d >= 0 && d <= 3; });
  } else if (_currentFilter === 'expired') {
    list = list.filter(p => { const d = getDaysLeft(p); return d !== null && d < 0; });
  } else if (_currentFilter === 'fresh') {
    list = list.filter(p => { const d = getDaysLeft(p); return d === null || d > 3; });
  }

  // Filter by search
  if (_searchQuery) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(_searchQuery)    ||
      p.category.toLowerCase().includes(_searchQuery)||
      p.brand.toLowerCase().includes(_searchQuery)   ||
      p.location.toLowerCase().includes(_searchQuery)
    );
  }

  return list;
}

function renderProductList() {
  const listEl = document.getElementById('product-list');
  if (!listEl) return;

  const list = getFilteredProducts();
  updateTabCounts();

  if (list.length === 0) {
    const label = _searchQuery ? `"${_searchQuery}"` : _currentFilter;
    listEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
        <h4>No products found</h4>
        <p>No results for ${escHtml(label)}. Try a different filter or add a product.</p>
      </div>`;
    return;
  }

  listEl.innerHTML = list.map(p => buildProductCardFull(p)).join('');
}

function buildProductCardFull(p) {
  const { label, cls } = getStatusLabel(p);
  const daysLeft       = getDaysLeft(p);
  const meta = [p.brand, p.location].filter(Boolean).join(' · ');

  return `
    <div class="product-card" id="card-${p.id}">
      <div class="product-card-left-indicator ${cls}"></div>
      <div class="product-card-icon">${p.emoji || '📦'}</div>
      <div class="product-card-body">
        <div class="product-card-name">${escHtml(p.name)}</div>
        <div class="product-card-meta">${escHtml(meta)}</div>
        <div class="product-card-meta" style="margin-top:4px; font-size:0.7rem;">
          Exp: ${p.expiryDate || 'N/A'} · Qty: ${p.qty} ${p.unit}
        </div>
      </div>
      <div class="product-card-right">
        <span class="status-badge ${cls}">${escHtml(label)}</span>
        ${daysLeft !== null ? `<span class="qty-badge">${daysLeft >= 0 ? daysLeft + 'd left' : Math.abs(daysLeft) + 'd ago'}</span>` : ''}
        <button class="delete-btn" onclick="handleDelete('${p.id}')" title="Remove product">
          <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    </div>`;
}

function handleDelete(id) {
  const product = getProductById(id);
  if (!product) return;
  if (!confirm(`Remove "${product.name}" from inventory?`)) return;

  removeProduct(id);
  const card = document.getElementById('card-' + id);
  if (card) {
    card.style.transition = 'all 0.3s ease';
    card.style.opacity    = '0';
    card.style.transform  = 'translateX(40px)';
    setTimeout(() => {
      renderProductList();
    }, 300);
  }
  showToast(`"${product.name}" removed`, 'success');
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
