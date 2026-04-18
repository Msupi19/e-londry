// ============================================
// E-LONDRI - User Orders Page
// ============================================

async function renderUserOrders() {
  const user = getUser();
  if (!user || user.role !== 'user') { window.location.hash = '#/login'; return; }
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard-layout">
      <div class="dashboard-sidebar">
        <h5 class="fw-bold px-3 mb-4 mt-2 text-primary">Menu Pelanggan</h5>
        <div class="sidebar-link active"><i class="fa-solid fa-bag-shopping"></i> Pesanan Saya</div>
        <div class="sidebar-link" onclick="window.location.hash='#/'"><i class="fa-solid fa-house"></i> Beranda</div>
        <div class="sidebar-link text-danger mt-auto" onclick="logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</div>
      </div>
      <div class="dashboard-main">
        <h3 style="font-weight:800; margin-bottom: 0.5rem;">Pesanan Saya</h3>
        <p class="text-muted mb-4">Lacak status pesanan laundry Anda di sini.</p>
        <div id="ordersContent">
          <div class="row"><div class="col-12"><div class="skeleton" style="height:200px; border-radius:12px;"></div></div></div>
        </div>
      </div>
    </div>`;

  try {
    const data = await api('/orders/my-orders');
    const orders = data.data;
    const container = document.getElementById('ordersContent');

    if (!orders.length) {
      container.innerHTML = '<div class="empty-state"><i class="bi bi-inbox"></i><h5>Belum ada pesanan</h5><p>Mulai pesan layanan laundry favoritmu!</p><a href="#/" class="btn btn-primary-custom mt-2">Jelajahi Layanan</a></div>';
      return;
    }

    container.innerHTML = `<div class="table-custom"><div class="table-responsive"><table class="table">
      <thead><tr><th>#</th><th>Layanan</th><th>Partner</th><th>Berat</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
      <tbody>${orders.map(o => `<tr>
        <td><strong>#${o.id}</strong></td>
        <td>${o.service_name}</td>
        <td>${o.partner_name}</td>
        <td>${o.weight_kg} kg</td>
        <td><strong>${formatRupiah(o.total_price)}</strong></td>
        <td><span class="status-badge status-${o.status}">${getStatusLabel(o.status)}</span></td>
        <td>${formatDate(o.created_at)}</td>
      </tr>`).join('')}</tbody>
    </table></div></div>`;
  } catch (err) {
    document.getElementById('ordersContent').innerHTML = '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat</h5><p>' + err.message + '</p></div>';
  }
}
