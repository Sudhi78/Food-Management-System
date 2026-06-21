/* ═══════════════════════════════════════════════════════════════
   scanner.js — ZXing barcode scanner + manual fallback
   ═══════════════════════════════════════════════════════════════ */

let _codeReader  = null;
let _scanning    = false;
let _torchOn     = false;
let _stream      = null;

document.addEventListener('DOMContentLoaded', async () => {
  const session = checkSession();
  if (!session) return;

  // Pre-fill from URL (?barcode=...)
  const params = new URLSearchParams(window.location.search);
  const preCode = params.get('barcode');
  if (preCode) {
    handleBarcodeResult(preCode);
  }

  // Manual toggle
  const toggleBtn = document.getElementById('manual-toggle-btn');
  const manualForm = document.getElementById('manual-entry-form');
  if (toggleBtn && manualForm) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = manualForm.classList.contains('hidden');
      manualForm.classList.toggle('hidden', !isHidden);
      toggleBtn.innerHTML = isHidden
        ? `<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg> Close Manual Entry`
        : `<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> Enter Barcode Manually`;
    });
  }

  // Manual submit
  const manualInput  = document.getElementById('manual-barcode-input');
  const manualSubmit = document.getElementById('manual-barcode-submit');
  if (manualSubmit && manualInput) {
    manualSubmit.addEventListener('click', () => {
      const code = manualInput.value.trim();
      if (!code) { showToast('Please enter a barcode', 'error'); return; }
      handleBarcodeResult(code);
    });
    manualInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') manualSubmit.click();
    });
  }

  // Rescan button
  const rescanBtn = document.getElementById('rescan-btn');
  if (rescanBtn) {
    rescanBtn.addEventListener('click', () => {
      clearResult();
      startScanning();
    });
  }

  // Save & add to inventory
  const saveBtn = document.getElementById('save-to-inventory-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', handleSaveToInventory);
  }

  // Torch toggle
  const torchBtn = document.getElementById('torch-btn');
  if (torchBtn) {
    torchBtn.addEventListener('click', toggleTorch);
  }

  // Start camera scanning
  await startScanning();
});

async function startScanning() {
  const statusEl = document.getElementById('scanner-status');
  const videoEl  = document.getElementById('scanner-video');

  if (!videoEl) return;

  setStatus('Initializing camera…', false);

  // Check if ZXing is available
  if (typeof ZXing === 'undefined') {
    setStatus('Camera library loading…', false);
    // Try again after a moment
    setTimeout(startScanning, 1000);
    return;
  }

  try {
    _codeReader = new ZXing.BrowserMultiFormatReader();
    const devices = await ZXing.BrowserCodeReader.listVideoInputDevices();

    if (!devices || devices.length === 0) {
      setStatus('No camera found. Use manual entry.', false);
      showManualForm();
      return;
    }

    // Prefer back camera
    const preferred = devices.find(d =>
      d.label.toLowerCase().includes('back') ||
      d.label.toLowerCase().includes('rear') ||
      d.label.toLowerCase().includes('environment')
    ) || devices[devices.length - 1];

    setStatus('Scanning… hold barcode steady', true);
    _scanning = true;

    await _codeReader.decodeFromVideoDevice(
      preferred.deviceId,
      videoEl,
      (result, err) => {
        if (result) {
          const code = result.getText();
          if (_scanning) {
            _scanning = false;
            _codeReader.reset();
            handleBarcodeResult(code);
          }
        }
        // Ignore not found errors (continuous scanning)
      }
    );
  } catch (err) {
    console.warn('Camera error:', err);
    setStatus('Camera unavailable. Use manual entry below.', false);
    showManualForm();
  }
}

function setStatus(msg, isScanning) {
  const el = document.getElementById('scanner-status');
  if (!el) return;
  el.textContent = msg;
  el.className   = 'scanner-status' + (isScanning ? ' scanning' : '');
}

function showManualForm() {
  const form = document.getElementById('manual-entry-form');
  const toggle = document.getElementById('manual-toggle-btn');
  if (form) form.classList.remove('hidden');
  if (toggle) toggle.classList.add('hidden');
}

function handleBarcodeResult(code) {
  const resultSection = document.getElementById('scan-result-section');
  const resultCard    = document.getElementById('scan-result-card');

  if (!resultSection || !resultCard) return;

  const product = lookupBarcode(code);

  // Store for save
  window._scannedCode    = code;
  window._scannedProduct = product;

  if (product) {
    resultCard.innerHTML = `
      <div class="result-label">✅ Product Found</div>
      <div class="result-name">${escHtml(product.name)}</div>
      <div class="result-meta">${escHtml(product.brand)} · ${escHtml(product.category)}</div>
      <div class="result-meta" style="margin-top:4px;">Barcode: <code>${escHtml(code)}</code> · Default shelf: ${product.defaultShelfDays}d</div>
    `;
  } else {
    resultCard.innerHTML = `
      <div class="result-label" style="color:var(--color-amber);">⚠️ Unknown Barcode</div>
      <div class="result-name">Code: ${escHtml(code)}</div>
      <div class="result-meta">Product not in database. You can still save it manually.</div>
    `;
  }

  resultSection.classList.remove('hidden');
  setStatus('Barcode detected!', false);

  // Auto-fill expiry if default shelf days known
  const expiryInput = document.getElementById('scanned-expiry');
  if (expiryInput && product) {
    const d = new Date();
    d.setDate(d.getDate() + product.defaultShelfDays);
    expiryInput.value = d.toISOString().split('T')[0];
  }

  // Scroll to result
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function clearResult() {
  const resultSection = document.getElementById('scan-result-section');
  if (resultSection) resultSection.classList.add('hidden');
  window._scannedCode    = null;
  window._scannedProduct = null;
  setStatus('Scanning…', true);
  _scanning = true;
}

function handleSaveToInventory() {
  const code    = window._scannedCode    || '';
  const product = window._scannedProduct || null;
  const expiry  = document.getElementById('scanned-expiry')?.value || '';
  const qty     = document.getElementById('scanned-qty')?.value || '1';
  const location= document.getElementById('scanned-location')?.value || '';

  if (!code) { showToast('No barcode scanned', 'error'); return; }
  if (!expiry) { showToast('Please set an expiry date', 'error'); return; }

  const data = {
    name:       product?.name      || 'Unknown Product',
    category:   product?.category  || 'General',
    brand:      product?.brand     || '',
    emoji:      product?.emoji     || '📦',
    qty:        parseInt(qty) || 1,
    unit:       'pcs',
    expiryDate: expiry,
    location:   location,
    barcode:    code,
    notes:      `Scanned on ${new Date().toLocaleDateString()}`,
  };

  const saved = addProduct(data);
  addMessage({
    type:      'success',
    title:     `${data.emoji} ${data.name} — Added`,
    body:      `Product scanned and added to inventory. Expires ${expiry}.`,
    productId: saved.id,
  });

  showToast(`"${data.name}" added to inventory!`, 'success');
  setTimeout(() => { window.location.href = 'products.html'; }, 1200);
}

function toggleTorch() {
  // Note: torch requires MediaTrackConstraints support
  showToast('Torch toggle requires HTTPS & supported device', 'default');
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (_codeReader) { try { _codeReader.reset(); } catch(e) {} }
});
