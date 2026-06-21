/* ═══════════════════════════════════════════════════════════════
   contacts.js — Personnel contacts view & registration modal
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  const session = checkSession();
  if (!session) return;

  renderUserAccount(session);
  renderContacts();

  // FAB / Add contact button
  const addBtn = document.getElementById('add-contact-fab');
  if (addBtn) {
    addBtn.addEventListener('click', openAddContactModal);
  }

  // Modal close
  const overlay = document.getElementById('contact-modal-overlay');
  const closeBtn = document.getElementById('modal-close-btn');
  if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) closeAddContactModal(); });
  if (closeBtn) closeBtn.addEventListener('click', closeAddContactModal);

  // Modal form submit
  const form = document.getElementById('add-contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleAddContact();
    });
  }

  // Search
  const searchInput = document.getElementById('contact-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderContacts(e.target.value.trim().toLowerCase());
    });
  }
});

function renderContacts(query = '') {
  const listEl = document.getElementById('contact-list');
  if (!listEl) return;

  let contacts = getContacts();
  if (query) {
    contacts = contacts.filter(c =>
      c.name.toLowerCase().includes(query)  ||
      c.role.toLowerCase().includes(query)  ||
      c.email.toLowerCase().includes(query)
    );
  }

  if (contacts.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <h4>No contacts found</h4>
        <p>${query ? `No results for "${query}"` : 'Add your first contact using the + button.'}</p>
      </div>`;
    return;
  }

  listEl.innerHTML = contacts.map(c => buildContactCard(c)).join('');
}

function buildContactCard(c) {
  const initials = c.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

  return `
    <div class="contact-card" id="contact-${c.id}">
      <div class="contact-avatar ${c.avatarClass || ''}">${initials}</div>
      <div class="contact-body">
        <div class="contact-name">${escHtml(c.name)}</div>
        <div class="contact-role">${escHtml(c.role)}</div>
      </div>
      <div class="contact-right">
        <div class="contact-actions">
          <button class="icon-btn-sm" onclick="callContact('${escHtml(c.phone)}')" title="Call">
            <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1 19.79 19.79 0 0 1 1.61 4.5 2 2 0 0 1 3.6 2.3h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.08 6.08l.97-.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </button>
          <button class="icon-btn-sm" onclick="emailContact('${escHtml(c.email)}')" title="Email">
            <svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </button>
          <button class="icon-btn-sm" style="color:var(--color-red)" onclick="handleRemoveContact('${c.id}','${escHtml(c.name)}')" title="Remove">
            <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
        ${c.phone ? `<div style="font-size:0.68rem;color:var(--color-text-muted);text-align:right;">${escHtml(c.phone)}</div>` : ''}
      </div>
    </div>`;
}

function callContact(phone) {
  if (!phone) { showToast('No phone number on record', 'error'); return; }
  window.location.href = `tel:${phone}`;
}

function emailContact(email) {
  if (!email) { showToast('No email on record', 'error'); return; }
  window.location.href = `mailto:${email}`;
}

function handleRemoveContact(id, name) {
  if (!confirm(`Remove contact "${name}"?`)) return;
  removeContact(id);
  renderContacts();
  showToast(`"${name}" removed`, 'success');
}

function openAddContactModal() {
  const overlay = document.getElementById('contact-modal-overlay');
  if (overlay) {
    overlay.classList.add('open');
    document.getElementById('contact-name-input')?.focus();
  }
}

function closeAddContactModal() {
  const overlay = document.getElementById('contact-modal-overlay');
  if (overlay) overlay.classList.remove('open');
  document.getElementById('add-contact-form')?.reset();
}

function handleAddContact() {
  const name  = document.getElementById('contact-name-input')?.value.trim();
  const role  = document.getElementById('contact-role-input')?.value.trim();
  const phone = document.getElementById('contact-phone-input')?.value.trim();
  const email = document.getElementById('contact-email-input')?.value.trim();

  if (!name) { showToast('Name is required', 'error'); return; }

  const classes = ['', 'alt1', 'alt2', 'alt3', 'alt4'];
  const avatarClass = classes[Math.floor(Math.random() * classes.length)];

  addContact({ name, role: role || 'Staff', phone, email, avatarClass });
  closeAddContactModal();
  renderContacts();
  showToast(`"${name}" added to contacts`, 'success');
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
