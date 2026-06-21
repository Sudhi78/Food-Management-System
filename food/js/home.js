/* ═══════════════════════════════════════════════════════════════
   home.js — Dashboard stats & recent products
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // Guard: auth check
  const session = checkSession();
  if (!session) return;

  // Render user account
  renderUserAccount(session);

  // Greeting
  const greetingEl = document.getElementById('greeting-text');
  if (greetingEl) greetingEl.textContent = getGreeting() + ',';

  const greetingName = document.getElementById('greeting-name');
  if (greetingName) greetingName.textContent = session.name.split(' ')[0] + ' 👋';

  // Generate fresh alerts from current product statuses
  generateAlertsFromProducts();

  // Render stats
  renderStats();

  // Render recent products
  renderRecentProducts();
});

function renderStats() {
  const stats = getStats();

  const els = {
    total:    document.getElementById('stat-total'),
    expiring: document.getElementById('stat-expiring'),
    expired:  document.getElementById('stat-expired'),
    fresh:    document.getElementById('stat-fresh'),
  };

  // Animate count-up
  Object.entries(els).forEach(([key, el]) => {
    if (!el) return;
    const target = stats[key] || 0;
    animateCount(el, target);
  });
}

function animateCount(el, target) {
  let current = 0;
  const duration = 600;
  const steps    = 20;
  const stepVal  = target / steps;
  const interval = duration / steps;

  const timer = setInterval(() => {
    current += stepVal;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current);
    }
  }, interval);
}

function renderRecentProducts() {
  const listEl = document.getElementById('recent-product-list');
  if (!listEl) return;

  const products = getProducts();
  const recent   = products.slice(0, 5);

  if (recent.length === 0) {
    listEl.innerHTML = `
      <div class="recent-empty">
        <svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
        <p>No products yet. Add your first item!</p>
      </div>`;
    return;
  }

  listEl.innerHTML = recent.map(p => buildProductCard(p)).join('');
}

function buildProductCard(p) {
  const { label, cls } = getStatusLabel(p);
  const daysLeft       = getDaysLeft(p);
  const meta = [
    p.brand || p.category,
    p.location,
    `${p.qty} ${p.unit}`,
  ].filter(Boolean).join(' · ');

  return `
    <div class="product-card" onclick="window.location.href='products.html'">
      <div class="product-card-left-indicator ${cls}"></div>
      <div class="product-card-icon">${p.emoji || '📦'}</div>
      <div class="product-card-body">
        <div class="product-card-name">${escHtml(p.name)}</div>
        <div class="product-card-meta">${escHtml(meta)}</div>
      </div>
      <div class="product-card-right">
        <span class="status-badge ${cls}">${escHtml(label)}</span>
        ${daysLeft !== null ? `<span class="qty-badge">${daysLeft >= 0 ? daysLeft + 'd left' : Math.abs(daysLeft) + 'd ago'}</span>` : ''}
      </div>
    </div>`;
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
