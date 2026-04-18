// ============================================
// E-LONDRI - API Helper & Utilities
// ============================================

const API_BASE = '/api';

// ---- Auth Token Management ----
function getToken() { return localStorage.getItem('elondri_token'); }
function setToken(token) { localStorage.setItem('elondri_token', token); }
function removeToken() { localStorage.removeItem('elondri_token'); }
function getUser() {
  const u = localStorage.getItem('elondri_user');
  return u ? JSON.parse(u) : null;
}
function setUser(user) { localStorage.setItem('elondri_user', JSON.stringify(user)); }
function removeUser() { localStorage.removeItem('elondri_user'); }
function isLoggedIn() { return !!getToken(); }
function logout() { removeToken(); removeUser(); window.location.hash = '#/'; }

// ---- API Fetch Wrapper ----
async function api(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        // Token expired or invalid
        if (res.status === 401) { removeToken(); removeUser(); }
      }
      throw new Error(data.message || 'Request failed');
    }
    return data;
  } catch (err) {
    throw err;
  }
}

// ---- Toast Notifications ----
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;
  const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill';
  toast.innerHTML = `<i class="bi ${icon}" style="color:${type === 'success' ? 'var(--success)' : 'var(--danger)'}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3500);
}

// ---- Format Currency ----
function formatRupiah(num) {
  return 'Rp ' + Number(num).toLocaleString('id-ID');
}

// ---- Format Date ----
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ---- Category Labels ----
function getCategoryLabel(cat) {
  const labels = { regular: 'Reguler', express: 'Express', premium: 'Premium', dry_clean: 'Dry Clean' };
  return labels[cat] || cat;
}

// ---- Category Icons ----
function getCategoryIcon(cat) {
  const icons = { regular: '🧺', express: '⚡', premium: '✨', dry_clean: '👔' };
  return icons[cat] || '🧺';
}

// ---- Status Label ----
function getStatusLabel(status) {
  const labels = {
    pending: 'Menunggu', confirmed: 'Dikonfirmasi', picked_up: 'Dijemput',
    washing: 'Dicuci', drying: 'Dikeringkan', ironing: 'Disetrika',
    ready: 'Siap Antar', delivered: 'Selesai', cancelled: 'Dibatalkan'
  };
  return labels[status] || status;
}
