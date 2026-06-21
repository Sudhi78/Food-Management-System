# FoodSafe — Food Safety Management System

> A mobile-first, multi-page progressive web application for monitoring food inventory expiry, generating safety alerts, and managing personnel contacts.

---

## 🚀 Quick Start

1. Open `index.html` in your browser (Chrome recommended)
2. Click **"Continue with Google"** to sign in instantly
3. You'll be taken to the dashboard — all demo data is pre-loaded

> **No server required.** Everything runs locally using `localStorage`.

---

## 🗂 Project Structure

```
food/
├── index.html              ← Sign-in page (entry point)
├── README.md
│
├── css/
│   └── styles.css          ← Complete design system
│
├── js/
│   ├── auth.js             ← Session management
│   ├── data.js             ← Data store + localStorage sync
│   ├── home.js             ← Dashboard stats & recent list
│   ├── products.js         ← Inventory CRUD & filtering
│   ├── scanner.js          ← ZXing barcode integration
│   ├── alerts.js           ← Alert log rendering
│   └── contacts.js         ← Personnel contacts
│
└── pages/
    ├── home.html           ← Dashboard
    ├── products.html       ← Inventory list
    ├── scanner.html        ← Barcode scanner
    ├── add-product.html    ← Add product form
    ├── alerts.html         ← Alert log
    └── contacts.html       ← Contact records
```

---

## 🔐 Authentication

The system uses simulated authentication via `localStorage`. Sessions expire after **8 hours**.

| Method | Behaviour |
|--------|-----------|
| **Google Sign-In** | One-click, signs in as "Alex Johnson" (Admin) |
| **Email Sign-In** | Any non-empty email/password works; name is derived from email |
| **Session Guard** | All `/pages/` redirect to `index.html` if no valid session |
| **Sign Out** | Available in the avatar dropdown on every page |

---

## 📱 Pages

### Sign In — `index.html`
- Google OAuth simulation button
- Email + password form
- Auto-redirects to dashboard if already signed in

### Dashboard — `pages/home.html`
- **Greeting** with time-aware message (morning/afternoon/evening)
- **2×2 Stats Grid**: Total Items, Expiring Soon, Expired, Fresh & Safe
- Each stat card is clickable → navigates to filtered inventory
- **Recent Products** list (last 5 added)
- Floating **+** button → Add Product

### Inventory — `pages/products.html`
- **Search** across name, brand, category, location
- **Filter Tabs**: All | Expiring Soon (≤3d) | Expired | Fresh
- URL query: `?filter=expiring` auto-activates that tab
- Product cards with color-coded left indicators and status badges
- **Delete** with confirmation and slide-out animation

### Barcode Scanner — `pages/scanner.html`
- Live camera feed using **ZXing BrowserMultiFormatReader**
- Animated scan frame with green laser sweep
- Auto-lookup against built-in barcode database (10 products)
- **Manual Entry** fallback — type barcode and press Look Up
- Auto-fills expiry date from default shelf days
- Save directly to inventory

#### Built-in Barcode Database
| Barcode | Product |
|---------|---------|
| `89010307` | Whole Milk 1L |
| `0123456789` | Organic Eggs (12pk) |
| `5012345678901` | Cheddar Cheese 200g |
| `4011` | Banana Bunch |
| `3800031608399` | White Bread 600g |
| `4002515229377` | Orange Juice 1L |
| `7613034626844` | Instant Noodles |
| `8710398508003` | Tomato Sauce 400g |
| `0049000028904` | Cola 2L |

### Add Product — `pages/add-product.html`
- Emoji icon picker (20 options)
- Category, brand, quantity, unit
- **Live days-remaining preview** — changes color (green/amber/red) as you pick dates
- **Alert message preview** — shows the exact alert text that will be logged
- Storage location and notes fields

### Alerts — `pages/alerts.html`
- Auto-generates alerts from current product statuses on load
- Filter by: All | 🚨 Expired | ⚠️ Expiring | ✅ Added | ℹ️ Info
- Color-coded left border indicators
- Time-ago timestamps
- Clear All button

### Contacts — `pages/contacts.html`
- Personnel contact cards with gradient avatars
- Search by name, role, or email
- **Call** and **Email** action buttons
- **Add Contact** via bottom-sheet modal (slide-up animation)
- Remove contact with confirmation

---

## 📊 Data & Storage

All data is stored in `localStorage` under these keys:

| Key | Contents |
|-----|---------|
| `fss_session` | Logged-in user session |
| `fss_data` | Products, contacts, alert messages |

### Product Status Logic

| Days Left | Status | Badge Color |
|-----------|--------|-------------|
| `< 0` | Expired | 🔴 Red |
| `0 – 3` | Expiring Soon | 🟡 Amber |
| `> 3` | Fresh | 🟢 Green |

---

## 🛡 Food Safety Compliance Notes

- Products with ≤ 3 days to expiry automatically generate warning alerts
- Expired products generate urgent danger alerts
- Alert messages include inspector name, date, location, and recommended action
- All alerts are logged and timestamped for audit trail

---

## 🔧 Reset Data

To reset all demo data, open your browser console and run:

```javascript
localStorage.removeItem('fss_data');
location.reload();
```

To sign out and clear session:

```javascript
localStorage.removeItem('fss_session');
location.href = '/index.html';
```

---

*FoodSafe v2.0 — Demo Environment. Not for production use without a real backend.*
