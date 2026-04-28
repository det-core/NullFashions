// ============================================================
// NULL FASHIONS — Admin Layout Injector
// ============================================================
import { Theme } from '../js/utils.js';
import { onAuthChange, isAdmin, logoutUser } from '../js/firebase-services.js';

const currentPath = window.location.pathname;
const isActive = (href) => currentPath.includes(href);

const navItems = [
  { section: 'Overview', links: [
    { href: '/admin/dashboard.html', icon: '◈', label: 'Dashboard' },
  ]},
  { section: 'Catalog', links: [
    { href: '/admin/products.html', icon: '◉', label: 'Products' },
    { href: '/admin/categories.html', icon: '◫', label: 'Categories' },
  ]},
  { section: 'Commerce', links: [
    { href: '/admin/orders.html', icon: '◐', label: 'Orders' },
    { href: '/admin/coupons.html', icon: '◌', label: 'Coupons' },
  ]},
  { section: 'Users', links: [
    { href: '/admin/users.html', icon: '◯', label: 'Users' },
  ]},
  { section: 'Config', links: [
    { href: '/admin/settings.html', icon: '◎', label: 'Site Settings' },
  ]},
];

export function initAdminLayout(pageTitle = 'Dashboard') {
  Theme.set('dark');

  // Auth guard
  onAuthChange(async (user) => {
    if (!user) { window.location.href = '/admin/login.html'; return; }
    const admin = await isAdmin(user.uid);
    if (!admin) { window.location.href = '/admin/login.html'; return; }
    document.getElementById('admin-user-name').textContent = user.displayName || user.email;
  });

  // Inject sidebar
  const sidebar = document.getElementById('admin-sidebar');
  if (sidebar) {
    sidebar.innerHTML = `
      <div class="admin-sidebar-logo">
        NULL FASHIONS<span>Admin Panel</span>
      </div>
      <nav class="admin-nav">
        ${navItems.map(section => `
          <p class="admin-nav-section">${section.section}</p>
          ${section.links.map(link => `
            <a href="${link.href}" class="${isActive(link.href) ? 'active' : ''}">
              <span class="nav-icon" style="font-size:14px;">${link.icon}</span>
              ${link.label}
            </a>`).join('')}
        `).join('')}
        <p class="admin-nav-section">Store</p>
        <a href="/index.html" target="_blank">
          <span class="nav-icon">⬡</span> View Store
        </a>
        <a href="#" id="admin-logout-btn" style="color:#f87171;">
          <span class="nav-icon">⬢</span> Sign Out
        </a>
      </nav>`;

    document.getElementById('admin-logout-btn').addEventListener('click', async (e) => {
      e.preventDefault();
      await logoutUser();
      window.location.href = '/admin/login.html';
    });
  }

  // Inject topbar
  const topbar = document.getElementById('admin-topbar');
  if (topbar) {
    topbar.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <button id="sidebar-toggle" style="display:none;background:none;border:none;color:var(--text);font-size:20px;cursor:pointer;">☰</button>
        <h1 style="font-family:'Cinzel',serif;font-size:18px;">${pageTitle}</h1>
      </div>
      <div style="display:flex;align-items:center;gap:16px;">
        <button class="theme-toggle-btn" id="admin-theme-toggle"><span class="theme-toggle-icon">☀</span></button>
        <div style="display:flex;align-items:center;gap:8px;">
          <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--gold-dark),var(--gold));display:flex;align-items:center;justify-content:center;font-family:'Cinzel',serif;font-size:13px;color:#000;font-weight:700;">A</div>
          <span id="admin-user-name" style="font-size:13px;color:var(--text-muted);">Admin</span>
        </div>
      </div>`;

    document.getElementById('admin-theme-toggle').addEventListener('click', () => Theme.toggle());

    // Mobile sidebar toggle
    const toggleBtn = document.getElementById('sidebar-toggle');
    if (window.innerWidth < 1025) {
      toggleBtn.style.display = 'block';
      toggleBtn.addEventListener('click', () => {
        document.getElementById('admin-sidebar').classList.toggle('open');
      });
    }
  }
}
