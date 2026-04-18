// ============================================
// E-LONDRI - Admin Dashboard
// ============================================

async function renderAdminDashboard() {
  const user = getUser();
  if (!user || user.role !== 'admin') { window.location.hash = '#/login'; return; }
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard-layout">
      <div class="dashboard-sidebar">
        <h5 class="fw-bold px-3 mb-4 mt-2 text-primary">Admin Control</h5>
        <div class="sidebar-link active" onclick="showAdminTab('stats',this)"><i class="fa-solid fa-chart-pie"></i> Statistik</div>
        <div class="sidebar-link" onclick="showAdminTab('users',this)"><i class="fa-solid fa-users"></i> Semua Pengguna</div>
        <div class="sidebar-link" onclick="showAdminTab('orders',this)"><i class="fa-solid fa-boxes-stacked"></i> Semua Pesanan</div>
        <div class="sidebar-link mt-auto text-danger" onclick="logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</div>
      </div>
      <div class="dashboard-main">
        <h3 style="font-weight:800; margin-bottom: 0.5rem;">Admin Dashboard</h3>
        <p class="text-muted mb-4">Ringkasan operasional platform E-Londri.</p>
        <div class="row g-4 mb-4" id="statsRow"><div class="col-12"><div class="skeleton" style="height:120px; border-radius:12px;"></div></div></div>
        <div id="adminContent">
          <div class="row"><div class="col-12"><div class="skeleton" style="height:200px; border-radius:12px;"></div></div></div>
        </div>
      </div>
    </div>`;
  loadAdminStats();
  loadAdminUsers();
}

function showAdminTab(tab, el) {
  event.preventDefault();
  document.querySelectorAll('.dashboard-sidebar .sidebar-link:not(.text-danger)').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
  
  // Hide/Show statsRow based on tab
  const statsRow = document.getElementById('statsRow');
  if (tab === 'stats') {
    statsRow.style.display = 'flex';
    loadAdminStats();
    loadAdminUsers(); // Show users as default content in stats view
  } else {
    statsRow.style.display = 'none';
    if (tab === 'users') loadAdminUsers();
    else loadAdminOrders();
  }
}

async function loadAdminStats() {
  try {
    const data = await api('/admin/stats');
    const s = data.data;
    document.getElementById('statsRow').innerHTML = `
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#fff0ec;color:var(--primary);"><i class="bi bi-people-fill"></i></div><div class="number">${s.totalUsers}</div><div class="label">Total User</div></div></div>
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#e8f5e9;color:var(--success);"><i class="bi bi-shop"></i></div><div class="number">${s.totalPartners}</div><div class="label">Mitra</div></div></div>
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#e3f2fd;color:var(--info);"><i class="bi bi-grid-fill"></i></div><div class="number">${s.totalServices}</div><div class="label">Layanan</div></div></div>
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#fff3e0;color:var(--warning);"><i class="bi bi-bag-fill"></i></div><div class="number">${s.totalOrders}</div><div class="label">Pesanan</div></div></div>
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#fce4ec;color:var(--danger);"><i class="bi bi-clock-fill"></i></div><div class="number">${s.pendingOrders}</div><div class="label">Pending</div></div></div>
      <div class="col-md-2 col-6"><div class="stat-card"><div class="icon" style="background:#f3e5f5;color:#9b59b6;"><i class="bi bi-cash-stack"></i></div><div class="number" style="font-size:1.1rem;">${formatRupiah(s.totalRevenue)}</div><div class="label">Revenue</div></div></div>`;
  } catch (err) {
    document.getElementById('statsRow').innerHTML = '<p class="text-danger">Gagal memuat statistik</p>';
  }
}

async function loadAdminUsers() {
  const container = document.getElementById('adminContent');
  container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    const data = await api('/admin/users');
    const users = data.data;
    const roleColors = { user: 'primary', partner: 'success', admin: 'danger' };
    container.innerHTML = `<div class="table-custom"><div class="table-responsive"><table class="table">
      <thead><tr><th>ID</th><th>Nama</th><th>Email</th><th>Telepon</th><th>Role</th><th>Terdaftar</th><th>Aksi</th></tr></thead>
      <tbody>${users.map(u => `<tr>
        <td>${u.id}</td>
        <td><strong>${u.name}</strong></td>
        <td>${u.email}</td>
        <td>${u.phone || '-'}</td>
        <td><span class="badge bg-${roleColors[u.role]}">${u.role}</span></td>
        <td>${formatDate(u.created_at)}</td>
        <td>${u.role !== 'admin' ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${u.id})"><i class="bi bi-trash"></i></button>` : ''}</td>
      </tr>`).join('')}</tbody>
    </table></div></div>`;
  } catch (err) {
    container.innerHTML = '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat</h5><p>' + err.message + '</p></div>';
  }
}

async function loadAdminOrders() {
  const container = document.getElementById('adminContent');
  container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    const data = await api('/admin/orders');
    const orders = data.data;
    container.innerHTML = orders.length === 0 ?
      '<div class="empty-state"><i class="bi bi-inbox"></i><h5>Belum ada pesanan</h5></div>' :
      `<div class="table-custom"><div class="table-responsive"><table class="table">
        <thead><tr><th>#</th><th>Pelanggan</th><th>Layanan</th><th>Partner</th><th>Berat</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
        <tbody>${orders.map(o => `<tr>
          <td><strong>#${o.id}</strong></td>
          <td>${o.customer_name}</td>
          <td>${o.service_name}</td>
          <td>${o.partner_name}</td>
          <td>${o.weight_kg} kg</td>
          <td><strong>${formatRupiah(o.total_price)}</strong></td>
          <td><span class="status-badge status-${o.status}">${getStatusLabel(o.status)}</span></td>
          <td>${formatDate(o.created_at)}</td>
        </tr>`).join('')}</tbody>
      </table></div></div>`;
  } catch (err) {
    container.innerHTML = '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat</h5><p>' + err.message + '</p></div>';
  }
}

async function deleteUser(id) {
  if (!confirm('Yakin ingin menghapus user ini?')) return;
  try {
    await api(`/admin/users/${id}`, { method: 'DELETE' });
    showToast('User berhasil dihapus!');
    loadAdminUsers();
    loadAdminStats();
  } catch (err) { showToast(err.message, 'error'); }
}
