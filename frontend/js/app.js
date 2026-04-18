// ============================================
// E-LONDRI - SPA Router & Page Renderer
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  handleRoute();
  window.addEventListener('hashchange', handleRoute);
});

// ---- Router ----
function handleRoute() {
  const hash = window.location.hash || '#/';
  const [path, query] = hash.split('?');

  const routes = {
    '#/': renderHomePage,
    '#/login': renderLoginPage,
    '#/register': renderRegisterPage,
    '#/service': () => renderServiceDetail(new URLSearchParams(query).get('id')),
    '#/orders': renderUserOrders,
    '#/partner': renderPartnerDashboard,
    '#/admin': renderAdminDashboard,
  };

  const render = routes[path] || renderHomePage;
  render();
  renderNavbar();
  renderBottomNav();
  window.scrollTo(0, 0);
}

// ---- Navbar ----
function renderNavbar() {
  const user = getUser();
  const nav = document.getElementById('main-navbar');
  if (!nav) return;

  let links = '';
  if (!user) {
    links = `
      <li class="nav-item"><a class="nav-link" href="#/login"><i class="bi bi-box-arrow-in-right me-1"></i>Login</a></li>
      <li class="nav-item"><a class="nav-link" href="#/register"><i class="bi bi-person-plus me-1"></i>Register</a></li>`;
  } else if (user.role === 'user') {
    links = `
      <li class="nav-item"><a class="nav-link" href="#/"><i class="bi bi-house me-1"></i>Home</a></li>
      <li class="nav-item"><a class="nav-link" href="#/orders"><i class="bi bi-bag me-1"></i>Pesanan Saya</a></li>
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown"><i class="bi bi-person-circle me-1"></i>${user.name}</a>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
        </ul>
      </li>`;
  } else if (user.role === 'partner') {
    links = `
      <li class="nav-item"><a class="nav-link" href="#/partner"><i class="bi bi-shop me-1"></i>Dashboard</a></li>
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown"><i class="bi bi-person-circle me-1"></i>${user.name}</a>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
        </ul>
      </li>`;
  } else if (user.role === 'admin') {
    links = `
      <li class="nav-item"><a class="nav-link" href="#/admin"><i class="bi bi-speedometer2 me-1"></i>Dashboard</a></li>
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown"><i class="bi bi-person-circle me-1"></i>${user.name}</a>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
        </ul>
      </li>`;
  }

  nav.innerHTML = `
    <div class="container">
      <a class="navbar-brand navbar-brand-custom" href="#/">🧺 E-Londri</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navContent">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navContent">
        <ul class="navbar-nav ms-auto">${links}</ul>
        <button class="dark-mode-toggle" onclick="toggleDarkMode()" title="Mode Gelap / Terang" id="darkToggleBtn">
          <i class="fa-solid ${document.documentElement.getAttribute('data-theme') === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
        </button>
      </div>
    </div>`;
}

// ---- Bottom Navigation (Mobile) ----
function renderBottomNav() {
  const user = getUser();
  const bottomNav = document.getElementById('mobile-nav');
  if (!bottomNav) return;

  const hash = window.location.hash || '#/';
  const isActive = (path) => hash.startsWith(path) ? 'active' : '';

  let items = '';
  if (!user || user.role === 'user') {
    items = `
      <a href="#/" class="nav-item ${isActive('#/') && hash === '#/' ? 'active' : ''}">
        <i class="bi bi-house"></i>
        <span>Home</span>
      </a>
      <a href="#/orders" class="nav-item ${isActive('#/orders')}">
        <i class="bi bi-bag"></i>
        <span>Pesanan</span>
      </a>
      <a href="#/login" class="nav-item ${isActive('#/login') || isActive('#/register')}">
        <i class="bi bi-person"></i>
        <span>${user ? 'Profil' : 'Masuk'}</span>
      </a>`;
  } else if (user.role === 'partner') {
    items = `
      <a href="#/" class="nav-item ${isActive('#/') && hash === '#/' ? 'active' : ''}">
        <i class="bi bi-house"></i>
        <span>Home</span>
      </a>
      <a href="#/partner" class="nav-item ${isActive('#/partner')}">
        <i class="bi bi-shop"></i>
        <span>Dashboard</span>
      </a>
      <a href="#/login" class="nav-item ${isActive('#/login')}">
        <i class="bi bi-person"></i>
        <span>Profil</span>
      </a>`;
  } else if (user.role === 'admin') {
    items = `
      <a href="#/admin" class="nav-item ${isActive('#/admin')}">
        <i class="bi bi-speedometer2"></i>
        <span>Admin</span>
      </a>
      <a href="#/" class="nav-item ${isActive('#/') && hash === '#/' ? 'active' : ''}">
        <i class="bi bi-house"></i>
        <span>Home</span>
      </a>
      <a href="#" onclick="logout()" class="nav-item">
        <i class="bi bi-box-arrow-right"></i>
        <span>Keluar</span>
      </a>`;
  }

  bottomNav.innerHTML = items;
}

// ---- Dark Mode ----
function toggleDarkMode() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  
  if (isDark) {
    html.removeAttribute('data-theme');
    localStorage.setItem('elondri-theme', 'light');
  } else {
    html.setAttribute('data-theme', 'dark');
    localStorage.setItem('elondri-theme', 'dark');
  }
  
  // Update toggle icon
  const icon = document.querySelector('#darkToggleBtn i');
  if (icon) {
    icon.className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  }
}

function initDarkMode() {
  const saved = localStorage.getItem('elondri-theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
}
// Init dark mode on script load (before DOMContentLoaded for faster paint)
initDarkMode();
