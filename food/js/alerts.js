/* ═══════════════════════════════════════════════════════════════
   alerts.js — Alert log rendering & filtering
   ═══════════════════════════════════════════════════════════════ */

let _alertFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  const session = checkSession();
  if (!session) return;

  renderUserAccount(session);

  // Generate fresh alerts
  generateAlertsFromProducts();

  // Render alerts
  renderAlerts();

  // Filter buttons
  document.querySelectorAll('.alert-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _alertFilter = btn.dataset.type;
      document.querySelectorAll('.alert-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAlerts();
    });
  });

  // Clear all button
  const clearBtn = document.getElementById('clear-alerts-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!confirm('Clear all alert messages?')) return;
      getStore().messages = [];
      saveData(getStore());
      renderAlerts();
      showToast('Alert log cleared', 'success');
    });
  }
});

function renderAlerts() {
  const container = document.getElementById('alert-timeline');
  if (!container) return;

  let messages = getMessages();

  if (_alertFilter !== 'all') {
    messages = messages.filter(m => m.type === _alertFilter);
  }

  const countEl = document.getElementById('alert-count');
  if (countEl) countEl.textContent = messages.length;

  if (messages.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3z"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <h4>No alerts</h4>
        <p>All products are within safe parameters. Well done!</p>
      </div>`;
    return;
  }

  container.innerHTML = messages.map(m => buildAlertCard(m)).join('');
}

function buildAlertCard(msg) {
  const iconMap = {
    danger:  `<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    warning: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    info:    `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    success: `<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  };

  const timeAgo = formatTimeAgo(msg.createdAt);
  const type = msg.type || 'info';

  return `
    <div class="alert-card">
      <div class="alert-card-indicator ${type}"></div>
      <div class="alert-card-icon ${type}">
        ${iconMap[type] || iconMap.info}
      </div>
      <div class="alert-card-body">
        <div class="alert-card-title">${escHtml(msg.title)}</div>
        <div class="alert-card-msg">${escHtml(msg.body)}</div>
        <div class="alert-card-time">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${escHtml(timeAgo)}
        </div>
      </div>
    </div>`;
}

function formatTimeAgo(timestamp) {
  if (!timestamp) return 'Just now';
  const diff = Date.now() - timestamp;
  const secs  = Math.floor(diff / 1000);
  const mins  = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  const days  = Math.floor(hours / 24);

  if (days > 0)  return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (mins > 0)  return `${mins}m ago`;
  return 'Just now';
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
