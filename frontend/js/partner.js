// ============================================
// E-LONDRI - Partner Dashboard
// ============================================

async function renderPartnerDashboard() {
  const user = getUser();
  if (!user || user.role !== 'partner') { window.location.hash = '#/login'; return; }
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard-layout">
      <div class="dashboard-sidebar">
        <h5 class="fw-bold px-3 mb-4 mt-2 text-primary">Mitra Area</h5>
        <div class="sidebar-link active" onclick="showPartnerTab('services',this)"><i class="fa-solid fa-list-check"></i> Layanan Saya</div>
        <div class="sidebar-link" onclick="showPartnerTab('orders',this)"><i class="fa-solid fa-cart-flatbed"></i> Pesanan Masuk</div>
        <div class="sidebar-link mt-auto text-danger" onclick="logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</div>
      </div>
      <div class="dashboard-main">
        <h3 style="font-weight:800; margin-bottom: 0.5rem;">Dashboard Mitra</h3>
        <p class="text-muted mb-4">Kelola layanan dan pesanan laundry Anda dengan mudah.</p>
        <div id="partnerContent">
          <div class="row"><div class="col-12"><div class="skeleton" style="height:200px; border-radius:12px;"></div></div></div>
        </div>
      </div>
    </div>`;
  loadPartnerServices();
}

function showPartnerTab(tab, el) {
  event.preventDefault();
  document.querySelectorAll('.dashboard-sidebar .sidebar-link:not(.text-danger)').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
  if (tab === 'services') loadPartnerServices();
  else loadPartnerOrders();
}

async function loadPartnerServices() {
  const container = document.getElementById('partnerContent');
  container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    const data = await api('/services/partner/my-services');
    const services = data.data;
    container.innerHTML = `
      <button class="btn btn-primary-custom mb-3" onclick="showAddServiceModal()"><i class="bi bi-plus-lg me-1"></i>Tambah Layanan</button>
      ${services.length === 0 ? '<div class="empty-state"><i class="bi bi-inbox"></i><h5>Belum ada layanan</h5><p>Tambahkan layanan pertamamu!</p></div>' :
      `<div class="table-custom"><div class="table-responsive"><table class="table">
        <thead><tr><th>Nama</th><th>Kategori</th><th>Harga/kg</th><th>Estimasi</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${services.map(s => `<tr>
          <td><strong>${s.name}</strong></td>
          <td><span class="service-card-badge badge-${s.category}" style="position:static;">${getCategoryLabel(s.category)}</span></td>
          <td>${formatRupiah(s.price_per_kg)}</td>
          <td>${s.estimated_days} hari</td>
          <td>${s.is_active ? '<span class="text-success">Aktif</span>' : '<span class="text-muted">Nonaktif</span>'}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1" onclick='showEditServiceModal(${JSON.stringify(s).replace(/'/g,"&#39;")})'><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteService(${s.id})"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`).join('')}</tbody>
      </table></div></div>`}`;
  } catch (err) {
    container.innerHTML = '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat</h5><p>' + err.message + '</p></div>';
  }
}

async function loadPartnerOrders() {
  const container = document.getElementById('partnerContent');
  container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    const data = await api('/orders/partner-orders');
    const orders = data.data;
    container.innerHTML = orders.length === 0 ?
      '<div class="empty-state"><i class="bi bi-inbox"></i><h5>Belum ada pesanan</h5></div>' :
      `<div class="table-custom"><div class="table-responsive"><table class="table">
        <thead><tr><th>#</th><th>Pelanggan</th><th>Layanan</th><th>Berat</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${orders.map(o => `<tr>
          <td><strong>#${o.id}</strong></td>
          <td>${o.customer_name}<br><small class="text-muted">${o.customer_phone || ''}</small></td>
          <td>${o.service_name}</td>
          <td>${o.weight_kg} kg</td>
          <td><strong>${formatRupiah(o.total_price)}</strong></td>
          <td><span class="status-badge status-${o.status}">${getStatusLabel(o.status)}</span></td>
          <td>
            <select class="form-select form-select-sm" style="width:140px;" onchange="updateOrderStatus(${o.id},this.value)" ${o.status==='delivered'||o.status==='cancelled'?'disabled':''}>
              ${['pending','confirmed','picked_up','washing','drying','ironing','ready','delivered','cancelled'].map(st =>
                `<option value="${st}" ${o.status===st?'selected':''}>${getStatusLabel(st)}</option>`).join('')}
            </select>
          </td>
        </tr>`).join('')}</tbody>
      </table></div></div>`;
  } catch (err) {
    container.innerHTML = '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat</h5><p>' + err.message + '</p></div>';
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await api(`/orders/${orderId}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
    showToast('Status pesanan diperbarui!');
    loadPartnerOrders();
  } catch (err) { showToast(err.message, 'error'); }
}

function showAddServiceModal() {
  showServiceModal('Tambah Layanan', {}, async (formData) => {
    await api('/services', { method: 'POST', body: JSON.stringify(formData) });
    showToast('Layanan berhasil ditambahkan!');
    loadPartnerServices();
  });
}

function showEditServiceModal(service) {
  showServiceModal('Edit Layanan', service, async (formData) => {
    await api(`/services/${service.id}`, { method: 'PUT', body: JSON.stringify(formData) });
    showToast('Layanan berhasil diperbarui!');
    loadPartnerServices();
  });
}

function showServiceModal(title, service, onSubmit) {
  // Remove existing modal
  const existing = document.getElementById('serviceModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'serviceModal';
  modal.className = 'modal fade';
  modal.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header"><h5 class="modal-title">${title}</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body">
          <form id="serviceForm">
            <div class="mb-3"><label class="form-label">Nama Layanan</label><input type="text" class="form-control" id="svcName" value="${service.name||''}" required></div>
            <div class="mb-3"><label class="form-label">Deskripsi</label><textarea class="form-control" id="svcDesc" rows="3">${service.description||''}</textarea></div>
            <div class="row g-3 mb-3">
              <div class="col-6"><label class="form-label">Harga per Kg</label><input type="number" class="form-control" id="svcPrice" value="${service.price_per_kg||''}" required min="1"></div>
              <div class="col-6"><label class="form-label">Estimasi (hari)</label><input type="number" class="form-control" id="svcDays" value="${service.estimated_days||3}" min="1"></div>
            </div>
            <div class="mb-3"><label class="form-label">Kategori</label>
              <select class="form-select" id="svcCategory">
                <option value="regular" ${service.category==='regular'?'selected':''}>Reguler</option>
                <option value="express" ${service.category==='express'?'selected':''}>Express</option>
                <option value="premium" ${service.category==='premium'?'selected':''}>Premium</option>
                <option value="dry_clean" ${service.category==='dry_clean'?'selected':''}>Dry Clean</option>
              </select>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
          <button type="button" class="btn btn-primary-custom" id="svcSubmitBtn" onclick="submitServiceForm()">Simpan</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);

  window._svcSubmitFn = onSubmit;
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
  modal.addEventListener('hidden.bs.modal', () => modal.remove());
}

async function submitServiceForm() {
  const btn = document.getElementById('svcSubmitBtn');
  btn.disabled = true;
  try {
    const formData = {
      name: document.getElementById('svcName').value,
      description: document.getElementById('svcDesc').value,
      price_per_kg: parseFloat(document.getElementById('svcPrice').value),
      estimated_days: parseInt(document.getElementById('svcDays').value),
      category: document.getElementById('svcCategory').value
    };
    await window._svcSubmitFn(formData);
    bootstrap.Modal.getInstance(document.getElementById('serviceModal')).hide();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function deleteService(id) {
  if (!confirm('Yakin ingin menghapus layanan ini?')) return;
  try {
    await api(`/services/${id}`, { method: 'DELETE' });
    showToast('Layanan berhasil dihapus!');
    loadPartnerServices();
  } catch (err) { showToast(err.message, 'error'); }
}
