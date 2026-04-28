// ============================================================
// NULL FASHIONS — Core Utilities
// ============================================================

// ─── Cart ────────────────────────────────────────────────────
export const Cart = {
  get() {
    try { return JSON.parse(localStorage.getItem('nf_cart') || '[]'); }
    catch { return []; }
  },
  save(items) {
    localStorage.setItem('nf_cart', JSON.stringify(items));
    Cart.updateBadge();
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  },
  add(product, size, qty = 1) {
    const items = Cart.get();
    const key = `${product.id}_${size}`;
    const existing = items.find(i => i.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ key, id: product.id, name: product.name, price: product.price,
        image: product.image, size, qty, supplier: product.supplier || 'manual' });
    }
    Cart.save(items);
    Toast.show('Added to cart!', 'success');
  },
  remove(key) {
    Cart.save(Cart.get().filter(i => i.key !== key));
  },
  updateQty(key, qty) {
    const items = Cart.get();
    const item = items.find(i => i.key === key);
    if (item) { item.qty = Math.max(1, qty); Cart.save(items); }
  },
  clear() { localStorage.removeItem('nf_cart'); Cart.updateBadge(); },
  total() { return Cart.get().reduce((s, i) => s + i.price * i.qty, 0); },
  count() { return Cart.get().reduce((s, i) => s + i.qty, 0); },
  updateBadge() {
    const c = Cart.count();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = c;
      el.style.display = c > 0 ? 'flex' : 'none';
    });
  }
};

// ─── Toast ───────────────────────────────────────────────────
export const Toast = {
  container: null,
  init() {
    if (document.getElementById('toast-container')) return;
    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    this.container.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:99999;display:flex;flex-direction:column;gap:10px;`;
    document.body.appendChild(this.container);
  },
  show(msg, type = 'info', duration = 3500) {
    if (!this.container) this.init();
    const t = document.createElement('div');
    const colors = { success: '#22c55e', error: '#ef4444', info: '#D4AF37', warning: '#f59e0b' };
    t.style.cssText = `
      background: rgba(10,10,10,0.95); color:#fff; padding:14px 20px;
      border-left: 3px solid ${colors[type] || colors.info};
      border-radius: 6px; font-family:'Montserrat',sans-serif; font-size:13px;
      backdrop-filter:blur(10px); box-shadow:0 8px 32px rgba(0,0,0,0.5);
      transform:translateX(120%); transition:transform 0.35s cubic-bezier(.22,1,.36,1);
      max-width:320px; line-height:1.5; display:flex; align-items:center; gap:10px;
    `;
    const icons = { success: '✓', error: '✕', info: '◆', warning: '⚠' };
    t.innerHTML = `<span style="color:${colors[type]};font-size:16px;">${icons[type]}</span><span>${msg}</span>`;
    this.container.appendChild(t);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { t.style.transform = 'translateX(0)'; });
    });
    setTimeout(() => {
      t.style.transform = 'translateX(120%)';
      setTimeout(() => t.remove(), 400);
    }, duration);
  }
};

// ─── Theme ───────────────────────────────────────────────────
export const Theme = {
  get() { return localStorage.getItem('nf_theme') || 'dark'; },
  set(t) {
    localStorage.setItem('nf_theme', t);
    document.documentElement.setAttribute('data-theme', t);
    document.querySelectorAll('.theme-toggle-icon').forEach(el => {
      el.textContent = t === 'dark' ? '☀' : '☾';
    });
  },
  toggle() { Theme.set(Theme.get() === 'dark' ? 'light' : 'dark'); },
  init() { Theme.set(Theme.get()); }
};

// ─── Formatters ──────────────────────────────────────────────
export const fmt = {
  price: (n) => `₦${Number(n).toLocaleString('en-NG')}`,
  date: (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  ago: (ts) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }
};

// ─── Recently Viewed ─────────────────────────────────────────
export const RecentlyViewed = {
  add(productId) {
    let list = JSON.parse(localStorage.getItem('nf_recently_viewed') || '[]');
    list = [productId, ...list.filter(id => id !== productId)].slice(0, 8);
    localStorage.setItem('nf_recently_viewed', JSON.stringify(list));
  },
  get() {
    return JSON.parse(localStorage.getItem('nf_recently_viewed') || '[]');
  }
};

// ─── Skeleton ────────────────────────────────────────────────
export const Skeleton = {
  productCard: () => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton skeleton-text" style="width:70%;margin-top:12px;"></div>
      <div class="skeleton skeleton-text" style="width:40%;margin-top:8px;"></div>
      <div class="skeleton skeleton-text" style="width:55%;margin-top:8px;"></div>
    </div>`,
  show(container, count = 8) {
    container.innerHTML = Array(count).fill(Skeleton.productCard()).join('');
  }
};

// ─── Paystack ────────────────────────────────────────────────
export const PaystackPay = {
  initiate({ email, amount, orderId, onSuccess, onCancel }) {
    const handler = PaystackPop.setup({
      key: window.__NF_PAYSTACK_KEY || 'pk_test_YOUR_KEY',
      email,
      amount: amount * 100, // kobo
      ref: `NF-${orderId}-${Date.now()}`,
      currency: 'NGN',
      metadata: { orderId },
      callback(response) { onSuccess && onSuccess(response); },
      onClose() { onCancel && onCancel(); }
    });
    handler.openIframe();
  }
};

// ─── Printful ────────────────────────────────────────────────
export const PrintfulService = {
  async createOrder(order) {
    // In production, this goes through your Cloud Function / backend
    // to keep your API key secure
    console.warn('[Printful] Order creation should be handled server-side:', order);
    return { success: true, printful_id: 'mock' };
  }
};

// ─── Printify ────────────────────────────────────────────────
export const PrintifyService = {
  async createOrder(order) {
    console.warn('[Printify] Order creation should be handled server-side:', order);
    return { success: true, printify_id: 'mock' };
  }
};

// ─── Scroll Animation ────────────────────────────────────────
export function initScrollAnimations() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ─── Search Modal ────────────────────────────────────────────
export function initSearchModal() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('search-input');
  if (!modal || !input) return;

  document.querySelectorAll('[data-search-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('active');
      setTimeout(() => input.focus(), 100);
    });
  });
  document.querySelectorAll('[data-search-close]').forEach(btn => {
    btn.addEventListener('click', () => modal.classList.remove('active'));
  });
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('active'); });

  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(async () => {
      const q = input.value.trim().toLowerCase();
      const res = document.getElementById('search-results');
      if (!res) return;
      if (!q) { res.innerHTML = ''; return; }
      res.innerHTML = `<div class="search-spinner">Searching…</div>`;
      try {
        const { getProducts } = await import('./firebase-services.js');
        const products = await getProducts({ limitCount: 20 });
        const filtered = products.filter(p =>
          p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
        );
        if (!filtered.length) { res.innerHTML = `<p class="search-empty">No results for "${q}"</p>`; return; }
        res.innerHTML = filtered.slice(0, 6).map(p => `
          <a href="/pages/product.html?id=${p.id}" class="search-result-item">
            <img src="${p.image}" alt="${p.name}" onerror="this.src='/assets/placeholder.jpg'">
            <div>
              <p class="result-name">${p.name}</p>
              <p class="result-price">₦${Number(p.price).toLocaleString()}</p>
            </div>
          </a>`).join('');
      } catch { res.innerHTML = `<p class="search-empty">Search unavailable.</p>`; }
    }, 300);
  });
}

// ─── Mobile Menu ─────────────────────────────────────────────
export function initMobileMenu() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) menu.classList.remove('open');
  });
}

// ─── Star Rating ─────────────────────────────────────────────
export function renderStars(rating) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span style="color:${i < rating ? '#D4AF37' : '#555'}">★</span>`
  ).join('');
}

// ─── Validate email ──────────────────────────────────────────
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
