// ============================================================
// NULL FASHIONS — Component Injector
// Injects navbar, footer, modals into every page
// ============================================================
import { Theme, Cart, initSearchModal, initMobileMenu, initScrollAnimations } from '../js/utils.js';
import { onAuthChange, getUserDoc } from '../js/firebase-services.js';

// ─── Determine active nav link ────────────────────────────────
const path = window.location.pathname;
const isActive = (href) => {
  if (href === '/index.html' || href === '/') return path === '/' || path.endsWith('index.html');
  return path.includes(href.replace('.html',''));
};

// ─── Nav Links ────────────────────────────────────────────────
const navLinks = [
  { href: '/index.html', label: 'Home' },
  { href: '/pages/shop.html', label: 'Shop' },
  { href: '/pages/category.html?cat=hoodies', label: 'Hoodies' },
  { href: '/pages/category.html?cat=tees', label: 'Tees' },
  { href: '/pages/category.html?cat=accessories', label: 'Accessories' },
];

// ─── Inject Navbar ────────────────────────────────────────────
function injectNavbar() {
  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.id = 'main-navbar';
  nav.innerHTML = `
    <a href="/index.html" class="nav-logo">NULL FASHIONS</a>
    <div class="nav-links">
      ${navLinks.map(l => `<a href="${l.href}" class="${isActive(l.href) ? 'active' : ''}">${l.label}</a>`).join('')}
    </div>
    <div class="nav-actions">
      <button class="nav-icon-btn" data-search-open aria-label="Search">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
      </button>
      <a href="/pages/wishlist.html" class="nav-icon-btn" aria-label="Wishlist">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </a>
      <a href="/pages/cart.html" class="nav-icon-btn" aria-label="Cart">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <span class="cart-badge" style="display:none">0</span>
      </a>
      <a href="/pages/dashboard.html" class="nav-icon-btn" id="user-icon" aria-label="Account">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
      </a>
      <button class="theme-toggle-btn" id="theme-toggle" aria-label="Toggle theme">
        <span class="theme-toggle-icon">☀</span>
      </button>
      <button class="hamburger" id="mobile-menu-toggle" aria-label="Menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
  `;
  document.body.prepend(nav);

  // Scroll shrink
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => Theme.toggle());
}

// ─── Inject Mobile Menu ───────────────────────────────────────
function injectMobileMenu() {
  const menu = document.createElement('div');
  menu.className = 'mobile-menu';
  menu.id = 'mobile-menu';
  menu.innerHTML = `
    ${navLinks.map(l => `<a href="${l.href}">${l.label}</a>`).join('')}
    <a href="/pages/cart.html">Cart</a>
    <a href="/pages/dashboard.html">My Account</a>
    <a href="/pages/wishlist.html">Wishlist</a>
    <div style="margin-top:auto;padding-top:32px;border-top:1px solid var(--border);display:flex;gap:16px;align-items:center;">
      <button class="theme-toggle-btn" onclick="import('/js/utils.js').then(m=>m.Theme.toggle())">
        <span class="theme-toggle-icon">☀</span>
      </button>
      <span style="font-size:12px;color:var(--text-muted)">Toggle Theme</span>
    </div>
  `;
  document.body.appendChild(menu);
}

// ─── Inject Search Modal ──────────────────────────────────────
function injectSearchModal() {
  const modal = document.createElement('div');
  modal.id = 'search-modal';
  modal.innerHTML = `
    <div class="search-wrap">
      <div class="search-input-wrap">
        <input id="search-input" type="text" placeholder="Search products…" autocomplete="off">
        <button class="search-close-btn" data-search-close>✕</button>
      </div>
      <div id="search-results"></div>
      <p style="font-size:11px;color:var(--text-dim);text-align:center;margin-top:24px;letter-spacing:0.2em;">PRESS ESC TO CLOSE</p>
    </div>
  `;
  document.body.appendChild(modal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') modal.classList.remove('active');
  });
}

// ─── Inject Footer ────────────────────────────────────────────
function injectFooter() {
  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-logo">NULL FASHIONS</div>
          <div class="footer-tagline">Zero Limits</div>
          <p class="footer-desc">Premium streetwear for those who refuse to be defined. Dark empire. Limitless expression.</p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Instagram">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="Twitter/X">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="TikTok">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.16 8.16 0 004.77 1.52V6.76a4.85 4.85 0 01-1-.07z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="WhatsApp">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </a>
          </div>
        </div>
        <div>
          <h4 class="footer-heading">Shop</h4>
          <div class="footer-links">
            <a href="/pages/shop.html">All Products</a>
            <a href="/pages/category.html?cat=hoodies">Hoodies</a>
            <a href="/pages/category.html?cat=tees">Tees</a>
            <a href="/pages/category.html?cat=joggers">Joggers</a>
            <a href="/pages/category.html?cat=caps">Caps</a>
            <a href="/pages/category.html?cat=accessories">Accessories</a>
          </div>
        </div>
        <div>
          <h4 class="footer-heading">Support</h4>
          <div class="footer-links">
            <a href="/pages/faq.html">FAQ</a>
            <a href="/pages/shipping.html">Shipping Info</a>
            <a href="/pages/returns.html">Returns</a>
            <a href="/pages/track.html">Track Order</a>
            <a href="/pages/contact.html">Contact Us</a>
          </div>
        </div>
        <div>
          <h4 class="footer-heading">Stay Updated</h4>
          <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px;">Get exclusive drops, offers and updates.</p>
          <div style="display:flex;gap:0;">
            <input type="email" id="footer-email" placeholder="your@email.com" class="newsletter-input" style="border-radius:4px 0 0 4px;">
            <button id="footer-subscribe" class="btn-gold newsletter-submit" style="border-radius:0 4px 4px 0;padding:12px 20px;font-size:10px;">Subscribe</button>
          </div>
          <p style="font-size:11px;color:var(--text-dim);margin-top:10px;">No spam. Unsubscribe anytime.</p>
        </div>
      </div>
      <div class="gold-divider"></div>
      <div class="footer-bottom" style="margin-top:24px;">
        <span>© ${new Date().getFullYear()} Null Fashions. All rights reserved.</span>
        <div style="display:flex;gap:24px;">
          <a href="/pages/privacy.html" style="color:var(--text-dim);transition:color 0.2s;" onmouseover="this.style.color='var(--gold)'" onmouseout="this.style.color='var(--text-dim)'">Privacy Policy</a>
          <a href="/pages/terms.html" style="color:var(--text-dim);transition:color 0.2s;" onmouseover="this.style.color='var(--gold)'" onmouseout="this.style.color='var(--text-dim)'">Terms of Service</a>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(footer);

  // Footer newsletter
  document.getElementById('footer-subscribe')?.addEventListener('click', async () => {
    const email = document.getElementById('footer-email').value.trim();
    if (!email) return;
    try {
      const { subscribeNewsletter } = await import('../js/firebase-services.js');
      await subscribeNewsletter(email);
      const { Toast } = await import('../js/utils.js');
      Toast.show('Subscribed! Welcome to the empire.', 'success');
      document.getElementById('footer-email').value = '';
    } catch (e) {
      console.error(e);
    }
  });
}

// ─── Inject WhatsApp Float ────────────────────────────────────
function injectWhatsApp() {
  const wa = document.createElement('a');
  wa.href = 'https://wa.me/2347030626048?text=Hi%20Null%20Fashions!';
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  wa.className = 'whatsapp-float';
  wa.setAttribute('aria-label', 'Chat on WhatsApp');
  wa.innerHTML = `<svg width="26" height="26" fill="white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;
  document.body.appendChild(wa);
}

// ─── Auth State Listener ──────────────────────────────────────
async function watchAuth() {
  onAuthChange(async (user) => {
    const userIcon = document.getElementById('user-icon');
    if (!userIcon) return;
    if (user) {
      const initials = (user.displayName || user.email || 'U').charAt(0).toUpperCase();
      userIcon.innerHTML = `<span style="font-family:'Cinzel',serif;font-size:13px;color:var(--gold);font-weight:700;">${initials}</span>`;
    }
  });
}

// ─── Boot ─────────────────────────────────────────────────────
export function initComponents() {
  Theme.init();
  injectNavbar();
  injectMobileMenu();
  injectSearchModal();
  injectFooter();
  injectWhatsApp();
  Cart.updateBadge();
  initSearchModal();
  initMobileMenu();
  initScrollAnimations();
  watchAuth();
}
