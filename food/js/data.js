/* ═══════════════════════════════════════════════════════════════
   data.js — Central data store with localStorage sync
   ═══════════════════════════════════════════════════════════════ */

const DATA_KEY = 'fss_data';

/* ─── Barcode Lookup Database ───────────────────────────────── */
const BARCODE_DB = {
  '89010307':  { name: 'Whole Milk 1L',        category: 'Dairy',    brand: 'FreshFarm',   emoji: '🥛', defaultShelfDays: 7  },
  '8901030':   { name: 'Low-Fat Yogurt 500g',  category: 'Dairy',    brand: 'CoolCulture', emoji: '🥗', defaultShelfDays: 14 },
  '0123456789':{ name: 'Organic Eggs (12pk)',  category: 'Produce',  brand: 'NatureCoop',  emoji: '🥚', defaultShelfDays: 21 },
  '5012345678901': { name: 'Cheddar Cheese 200g', category: 'Dairy', brand: 'GoldenBlock', emoji: '🧀', defaultShelfDays: 30 },
  '4011':      { name: 'Banana Bunch',         category: 'Produce',  brand: 'Tropical',    emoji: '🍌', defaultShelfDays: 5  },
  '3800031608399': { name: 'White Bread 600g', category: 'Bakery',   brand: 'GrainMaster', emoji: '🍞', defaultShelfDays: 5  },
  '4002515229377': { name: 'Orange Juice 1L',  category: 'Beverages',brand: 'SunPure',     emoji: '🍊', defaultShelfDays: 10 },
  '7613034626844': { name: 'Instant Noodles',  category: 'Dry Goods',brand: 'QuickBite',   emoji: '🍜', defaultShelfDays: 730},
  '8710398508003': { name: 'Tomato Sauce 400g',category: 'Canned',   brand: 'VerdeMio',    emoji: '🍅', defaultShelfDays: 365},
  '0049000028904': { name: 'Cola 2L',          category: 'Beverages',brand: 'CoolSip',     emoji: '🥤', defaultShelfDays: 180},
};

/* ─── Default / Seed Data ────────────────────────────────────── */
const DEFAULT_DATA = {
  products: [
    {
      id: 'p1',
      name: 'Whole Milk 1L',
      category: 'Dairy',
      brand: 'FreshFarm',
      emoji: '🥛',
      qty: 6,
      unit: 'pcs',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().split('T')[0]; })(),
      location: 'Refrigerator A',
      barcode: '89010307',
      notes: '',
      addedAt: Date.now() - 3 * 86400000,
    },
    {
      id: 'p2',
      name: 'Organic Eggs (12pk)',
      category: 'Produce',
      brand: 'NatureCoop',
      emoji: '🥚',
      qty: 2,
      unit: 'pcs',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() + 10); return d.toISOString().split('T')[0]; })(),
      location: 'Refrigerator B',
      barcode: '0123456789',
      notes: '',
      addedAt: Date.now() - 1 * 86400000,
    },
    {
      id: 'p3',
      name: 'Cheddar Cheese 200g',
      category: 'Dairy',
      brand: 'GoldenBlock',
      emoji: '🧀',
      qty: 3,
      unit: 'pcs',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().split('T')[0]; })(),
      location: 'Walk-in Cooler',
      barcode: '5012345678901',
      notes: 'Check for mold',
      addedAt: Date.now() - 7 * 86400000,
    },
    {
      id: 'p4',
      name: 'White Bread 600g',
      category: 'Bakery',
      brand: 'GrainMaster',
      emoji: '🍞',
      qty: 4,
      unit: 'loaves',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; })(),
      location: 'Dry Storage',
      barcode: '3800031608399',
      notes: '',
      addedAt: Date.now() - 2 * 86400000,
    },
    {
      id: 'p5',
      name: 'Orange Juice 1L',
      category: 'Beverages',
      brand: 'SunPure',
      emoji: '🍊',
      qty: 8,
      unit: 'bottles',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() + 18); return d.toISOString().split('T')[0]; })(),
      location: 'Refrigerator A',
      barcode: '4002515229377',
      notes: '',
      addedAt: Date.now() - 500000,
    },
    {
      id: 'p6',
      name: 'Tomato Sauce 400g',
      category: 'Canned',
      brand: 'VerdeMio',
      emoji: '🍅',
      qty: 12,
      unit: 'cans',
      expiryDate: (() => { const d = new Date(); d.setDate(d.getDate() + 200); return d.toISOString().split('T')[0]; })(),
      location: 'Pantry Shelf 3',
      barcode: '8710398508003',
      notes: '',
      addedAt: Date.now() - 10 * 86400000,
    },
  ],
  contacts: [
    { id: 'c1', name: 'Dr. Priya Nair',    role: 'Food Safety Officer',     phone: '+91 98765 43210', email: 'priya.nair@fns.gov',  avatarClass: 'alt1' },
    { id: 'c2', name: 'James Okafor',      role: 'Quality Inspector',       phone: '+91 97890 12345', email: 'j.okafor@fns.gov',    avatarClass: 'alt2' },
    { id: 'c3', name: 'Sunita Rao',        role: 'Supply Chain Manager',    phone: '+91 96543 21098', email: 'sunita.rao@fns.gov',  avatarClass: 'alt3' },
    { id: 'c4', name: 'Ravi Mehta',        role: 'Lab Technician',          phone: '+91 95432 10987', email: 'ravi.mehta@fns.gov',  avatarClass: 'alt4' },
    { id: 'c5', name: 'Anjali Sharma',     role: 'Health Inspector',        phone: '+91 94321 09876', email: 'a.sharma@fns.gov',    avatarClass: '' },
  ],
  messages: [],
};

/* ─── Load / Save ────────────────────────────────────────────── */

function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) return resetData();
    return JSON.parse(raw);
  } catch {
    return resetData();
  }
}

function saveData(data) {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

function resetData() {
  const fresh = JSON.parse(JSON.stringify(DEFAULT_DATA));
  saveData(fresh);
  return fresh;
}

/* ─── Global Store ───────────────────────────────────────────── */
let _store = loadData();

function getStore() { return _store; }

/* ─── Products ───────────────────────────────────────────────── */

function getProducts() {
  return _store.products || [];
}

function getProductById(id) {
  return _store.products.find(p => p.id === id) || null;
}

function addProduct(productData) {
  const product = {
    id:         'p' + Date.now(),
    name:       productData.name       || 'Unknown Product',
    category:   productData.category   || 'General',
    brand:      productData.brand      || '',
    emoji:      productData.emoji      || '📦',
    qty:        parseInt(productData.qty) || 1,
    unit:       productData.unit       || 'pcs',
    expiryDate: productData.expiryDate || '',
    location:   productData.location   || '',
    barcode:    productData.barcode    || '',
    notes:      productData.notes      || '',
    addedAt:    Date.now(),
  };
  _store.products.unshift(product);
  saveData(_store);
  return product;
}

function removeProduct(id) {
  const idx = _store.products.findIndex(p => p.id === id);
  if (idx !== -1) {
    _store.products.splice(idx, 1);
    saveData(_store);
    return true;
  }
  return false;
}

function updateProduct(id, updates) {
  const product = _store.products.find(p => p.id === id);
  if (!product) return false;
  Object.assign(product, updates);
  saveData(_store);
  return true;
}

/* ─── Status Helpers ─────────────────────────────────────────── */

function getDaysLeft(product) {
  if (!product.expiryDate) return null;
  const today    = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry   = new Date(product.expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.round((expiry - today) / 86400000);
}

function getStatusLabel(product) {
  const daysLeft = getDaysLeft(product);
  if (daysLeft === null)    return { label: 'No Date',              cls: 'success', daysLeft: null };
  if (daysLeft < 0)         return { label: 'Expired',              cls: 'danger',  daysLeft };
  if (daysLeft === 0)       return { label: 'Expires Today',        cls: 'danger',  daysLeft };
  if (daysLeft <= 3)        return { label: `Expires in ${daysLeft}d`, cls: 'warning', daysLeft };
  return                           { label: 'Fresh',                cls: 'success', daysLeft };
}

function getAlertType(product) {
  const { cls } = getStatusLabel(product);
  return cls;
}

/* ─── Stats ──────────────────────────────────────────────────── */

function getStats() {
  const products = getProducts();
  let total = 0, expiring = 0, expired = 0, fresh = 0;
  products.forEach(p => {
    total++;
    const daysLeft = getDaysLeft(p);
    if (daysLeft === null || daysLeft > 3) fresh++;
    else if (daysLeft < 0)                 expired++;
    else                                   expiring++;
  });
  return { total, expiring, expired, fresh };
}

/* ─── Contacts ───────────────────────────────────────────────── */

function getContacts() { return _store.contacts || []; }

function addContact(data) {
  const contact = {
    id: 'c' + Date.now(),
    name:        data.name        || 'Unknown',
    role:        data.role        || 'Staff',
    phone:       data.phone       || '',
    email:       data.email       || '',
    avatarClass: data.avatarClass || '',
  };
  _store.contacts.unshift(contact);
  saveData(_store);
  return contact;
}

function removeContact(id) {
  const idx = _store.contacts.findIndex(c => c.id === id);
  if (idx !== -1) {
    _store.contacts.splice(idx, 1);
    saveData(_store);
    return true;
  }
  return false;
}

/* ─── Barcode Lookup ─────────────────────────────────────────── */

function lookupBarcode(code) {
  return BARCODE_DB[code.trim()] || null;
}

/* ─── Alert Message Builder ──────────────────────────────────── */

function buildAlertMessage(product) {
  const { label, daysLeft } = getStatusLabel(product);
  const session = typeof getSession === 'function' ? getSession() : null;
  const inspector = session ? session.name : 'Inspector';

  if (daysLeft === null) {
    return `[FNS Alert] Product "${product.name}" (${product.category}) has no expiry date set. Please verify. — ${inspector}`;
  }
  if (daysLeft < 0) {
    return `🚨 [URGENT] "${product.name}" in ${product.location || 'storage'} EXPIRED ${Math.abs(daysLeft)} day(s) ago. Immediate removal required. — ${inspector}, ${new Date().toLocaleDateString()}`;
  }
  if (daysLeft === 0) {
    return `⚠️ [ALERT] "${product.name}" (${product.category}) expires TODAY. Prioritize use or disposal. — ${inspector}`;
  }
  if (daysLeft <= 3) {
    return `⚠️ [WARNING] "${product.name}" (Qty: ${product.qty} ${product.unit}) expires in ${daysLeft} day(s) on ${product.expiryDate}. Location: ${product.location || 'N/A'}. Review required. — ${inspector}`;
  }
  return `✅ [INFO] "${product.name}" is fresh. Expires ${product.expiryDate} (${daysLeft} days). No action needed. — ${inspector}`;
}

/* ─── Messages / Alerts Log ──────────────────────────────────── */

function getMessages() { return _store.messages || []; }

function addMessage(msg) {
  const message = {
    id:        'm' + Date.now(),
    type:      msg.type      || 'info',  // 'danger' | 'warning' | 'info' | 'success'
    title:     msg.title     || 'Alert',
    body:      msg.body      || '',
    productId: msg.productId || null,
    createdAt: Date.now(),
  };
  _store.messages.unshift(message);
  // Keep max 50 messages
  if (_store.messages.length > 50) _store.messages = _store.messages.slice(0, 50);
  saveData(_store);
  return message;
}

function generateAlertsFromProducts() {
  const products = getProducts();
  const existingIds = new Set(getMessages().map(m => m.productId + '_' + new Date().toDateString()));

  products.forEach(p => {
    const key = p.id + '_' + new Date().toDateString();
    if (existingIds.has(key)) return;

    const daysLeft = getDaysLeft(p);
    if (daysLeft === null) return;

    if (daysLeft < 0) {
      addMessage({ type: 'danger',  title: `${p.emoji} ${p.name} — Expired`,         body: buildAlertMessage(p), productId: p.id });
    } else if (daysLeft <= 3) {
      addMessage({ type: 'warning', title: `${p.emoji} ${p.name} — Expiring Soon`,    body: buildAlertMessage(p), productId: p.id });
    }
  });
}

/* ─── Toast Utility ──────────────────────────────────────────── */

function showToast(message, type = 'default') {
  const iconMap = {
    success: `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`,
    error:   `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>`,
    default: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>`,
  };

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = (iconMap[type] || iconMap.default) + `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3200);
}
