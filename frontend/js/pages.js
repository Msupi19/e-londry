// ============================================
// E-LONDRI - Page Renderers (Home, Auth, Service Detail)
// ============================================

// ---- HOME PAGE ----
async function renderHomePage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="hero-section">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6 hero-content">
            <div class="badge bg-primary-glow text-primary px-3 py-2 rounded-pill mb-3 fw-bold" style="font-size: 0.8rem; letter-spacing: 1px;">#1 LAUNDRY MARKETPLACE</div>
            <h1>Manjakan Pakaian Anda,<br><span>Sempurnakan Gaya!</span></h1>
            <p>E-Londri menghadirkan pengalaman laundry eksklusif dengan kurasi mitra terbaik untuk perawatan pakaian premium Anda. Bersih, higienis, dan elegan.</p>
            <div class="hero-search mb-4">
              <input type="text" id="heroSearch" placeholder="Cari layanan laundry terbaik..." onkeyup="if(event.key==='Enter')searchServices()">
              <button onclick="searchServices()">Cari Layanan</button>
            </div>
            <div class="d-flex gap-4 align-items-center">
              <div class="d-flex align-items-center gap-2"><i class="bi bi-shield-check text-primary"></i> <span class="fw-600 small">Terpercaya</span></div>
              <div class="d-flex align-items-center gap-2"><i class="bi bi-clock-history text-primary"></i> <span class="fw-600 small">Tepat Waktu</span></div>
              <div class="d-flex align-items-center gap-2"><i class="bi bi-gem text-primary"></i> <span class="fw-600 small">Kualitas Premium</span></div>
            </div>
          </div>
          <div class="col-lg-6 hero-image-container">
            <img src="https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&q=80&w=800" alt="Premium Laundry" style="border-radius: 40px; object-fit: cover; height: 450px; box-shadow: var(--shadow-lg); border: 8px solid white;">
          </div>
        </div>
      </div>
    </section>

    <div class="category-container">
      <div class="container">
        <div class="category-pills" id="categoryPills">
          <button class="category-pill active" onclick="filterCategory('all',this)"><i class="bi bi-grid-fill"></i> Semua Layanan</button>
          <button class="category-pill" onclick="filterCategory('regular',this)"><i class="bi bi-basket-fill"></i> Reguler</button>
          <button class="category-pill" onclick="filterCategory('express',this)"><i class="bi bi-lightning-charge-fill"></i> Express</button>
          <button class="category-pill" onclick="filterCategory('premium',this)"><i class="bi bi-stars"></i> Premium</button>
          <button class="category-pill" onclick="filterCategory('dry_clean',this)"><i class="bi bi-suit-heart-fill"></i> Dry Clean</button>
        </div>
      </div>
    </div>

    <section class="container pb-5 mt-5">
      <div class="section-header">
        <span class="text-primary fw-bold text-uppercase" style="letter-spacing: 2px; font-size: 0.85rem;">Eksplorasi</span>
        <h2 class="mt-2">Koleksi Layanan Kami</h2>
        <p>Pilih perawatan yang tepat untuk setiap helai kain berharga Anda.</p>
      </div>
      <div class="row g-4" id="servicesList">
        <!-- Skeleton Loading Initial State -->
        <div class="col-6 col-md-4 col-lg-3"><div class="skeleton skeleton-card"></div></div>
        <div class="col-6 col-md-4 col-lg-3"><div class="skeleton skeleton-card"></div></div>
        <div class="col-6 col-md-4 col-lg-3"><div class="skeleton skeleton-card"></div></div>
        <div class="col-6 col-md-4 col-lg-3"><div class="skeleton skeleton-card"></div></div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <div class="row g-4">
          <div class="col-md-5">
            <h5><i class="bi bi-basket-fill me-2 text-primary"></i> E-Londri</h5>
            <p class="pe-md-5">Platform marketplace laundry premium terpercaya. Kami memberikan kemudahan, kecepatan, dan hasil cucian yang luar biasa.</p>
          </div>
          <div class="col-md-3">
            <h5>Tautan Cepat</h5>
            <div class="mb-2"><a href="#/">Beranda</a></div>
            <div class="mb-2"><a href="#/login">Masuk Akun</a></div>
            <div class="mb-2"><a href="#/register">Daftar Mitra</a></div>
          </div>
          <div class="col-md-4">
            <h5>Layanan Unggulan</h5>
            <div class="mb-2"><i class="bi bi-check2-circle text-primary me-2"></i> Cuci Reguler Harian</div>
            <div class="mb-2"><i class="bi bi-check2-circle text-primary me-2"></i> Express Wash 1 Hari</div>
            <div class="mb-2"><i class="bi bi-check2-circle text-primary me-2"></i> Premium Dry Cleaning</div>
            <div class="mb-2"><i class="bi bi-check2-circle text-primary me-2"></i> Perawatan Sepatu & Tas</div>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="mb-0">&copy; 2024 E-Londri Premium Marketplace. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>`;

  loadServices();
}

let currentCategory = 'all';
let currentSearch = '';

async function loadServices() {
  try {
    let url = '/services';
    const params = [];
    if (currentCategory !== 'all') params.push(`category=${currentCategory}`);
    if (currentSearch) params.push(`search=${encodeURIComponent(currentSearch)}`);
    if (params.length) url += '?' + params.join('&');

    const data = await api(url);
    renderServiceCards(data.data);
  } catch (err) {
    document.getElementById('servicesList').innerHTML =
      '<div class="empty-state"><i class="bi bi-exclamation-circle"></i><h5>Gagal memuat layanan</h5><p>' + err.message + '</p></div>';
  }
}

function renderServiceCards(services) {
  const container = document.getElementById('servicesList');
  if (!services || services.length === 0) {
    container.innerHTML = '<div class="empty-state"><i class="bi bi-inbox"></i><h5>Belum ada layanan</h5><p>Layanan belum tersedia untuk kategori ini.</p></div>';
    return;
  }
  container.innerHTML = services.map(s => `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="service-card" onclick="window.location.hash='#/service?id=${s.id}'">
        <div class="service-card-img">
          ${getCategoryIcon(s.category)}
          <span class="service-card-badge badge-${s.category}">${getCategoryLabel(s.category)}</span>
        </div>
        <div class="service-card-body">
          <h5>${s.name}</h5>
          <div class="d-flex align-items-center mb-2" style="font-size: 0.85rem;">
            <div class="text-warning me-2"><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star-half-stroke"></i></div>
            <span class="text-muted fw-bold">4.8</span> <span class="text-muted ms-1">(120+)</span>
          </div>
          <div class="service-card-partner"><i class="bi bi-shop-window"></i>${s.partner_name}</div>
          <div class="service-card-footer mt-auto pt-3 border-top">
            <div class="service-card-price">
              <span class="price-value">${formatRupiah(s.price_per_kg)}<small>/kg</small></span>
            </div>
            <button class="btn btn-sm btn-primary-custom" style="padding: 0.5rem 1.2rem; font-size: 0.8rem;">Pesan <i class="fa-solid fa-arrow-right ms-1" style="font-size: 0.7rem;"></i></button>
          </div>
        </div>
      </div>
    </div>`).join('');
}

function filterCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll('.category-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  loadServices();
}

function searchServices() {
  currentSearch = document.getElementById('heroSearch').value.trim();
  loadServices();
}

// ---- LOGIN PAGE ----
function renderLoginPage() {
  if (isLoggedIn()) { window.location.hash = '#/'; return; }
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-logo">🧺 E-<span>Londri</span></div>
        <h2>Selamat Datang!</h2>
        <p class="subtitle">Masuk ke akun kamu</p>
        <form id="loginForm" onsubmit="handleLogin(event)">
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input type="email" class="form-control" id="loginEmail" placeholder="email@contoh.com" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" id="loginPassword" placeholder="Masukkan password" required>
          </div>
          <button type="submit" class="btn btn-primary-custom w-100 py-2 mb-3" id="loginBtn">
            <i class="bi bi-box-arrow-in-right me-1"></i>Login
          </button>
          <p class="text-center mb-0" style="font-size:0.9rem;">
            Belum punya akun? <a href="#/register">Daftar sekarang</a>
          </p>
        </form>
        <hr>
        <p class="text-center text-muted" style="font-size:0.78rem;">
          Demo: <b>admin@elondri.com</b> / admin123<br>
          Partner: <b>cleanfresh@elondri.com</b> / partner123<br>
          User: <b>budi@email.com</b> / user123
        </p>
      </div>
    </div>`;
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
      })
    });
    setToken(data.data.token);
    setUser(data.data.user);
    showToast('Login berhasil!');
    const role = data.data.user.role;
    window.location.hash = role === 'admin' ? '#/admin' : role === 'partner' ? '#/partner' : '#/';
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false; btn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i>Login';
  }
}

// ---- REGISTER PAGE ----
function renderRegisterPage() {
  if (isLoggedIn()) { window.location.hash = '#/'; return; }
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-logo">🧺 E-<span>Londri</span></div>
        <h2>Buat Akun Baru</h2>
        <p class="subtitle">Daftar untuk mulai menggunakan E-Londri</p>
        <form id="registerForm" onsubmit="handleRegister(event)">
          <div class="mb-3">
            <label class="form-label">Nama Lengkap</label>
            <input type="text" class="form-control" id="regName" placeholder="Nama kamu" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input type="email" class="form-control" id="regEmail" placeholder="email@contoh.com" required>
          </div>
          <div class="mb-3">
            <label class="form-label">No. Telepon</label>
            <input type="text" class="form-control" id="regPhone" placeholder="08xxxxxxxxxx">
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" id="regPassword" placeholder="Min. 6 karakter" required minlength="6">
          </div>
          <div class="mb-3">
            <label class="form-label">Daftar Sebagai</label>
            <select class="form-select" id="regRole">
              <option value="user">Pelanggan (User)</option>
              <option value="partner">Mitra Laundry (Partner)</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label">Alamat</label>
            <textarea class="form-control" id="regAddress" rows="2" placeholder="Alamat lengkap"></textarea>
          </div>
          <button type="submit" class="btn btn-primary-custom w-100 py-2 mb-3" id="regBtn">
            <i class="bi bi-person-plus me-1"></i>Daftar
          </button>
          <p class="text-center mb-0" style="font-size:0.9rem;">
            Sudah punya akun? <a href="#/login">Login di sini</a>
          </p>
        </form>
      </div>
    </div>`;
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('regBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';
  try {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        phone: document.getElementById('regPhone').value,
        password: document.getElementById('regPassword').value,
        role: document.getElementById('regRole').value,
        address: document.getElementById('regAddress').value
      })
    });
    setToken(data.data.token);
    setUser(data.data.user);
    showToast('Registrasi berhasil!');
    const role = data.data.user.role;
    window.location.hash = role === 'partner' ? '#/partner' : '#/';
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false; btn.innerHTML = '<i class="bi bi-person-plus me-1"></i>Daftar';
  }
}

// ---- SERVICE DETAIL PAGE ----
async function renderServiceDetail(id) {
  const app = document.getElementById('app');
  if (!id) { window.location.hash = '#/'; return; }
  app.innerHTML = '<div class="loading-spinner" style="min-height:60vh"><div class="spinner"></div></div>';

  try {
    const data = await api(`/services/${id}`);
    const s = data.data;
    const user = getUser();

    app.innerHTML = `
      <div class="container py-5">
        <a href="#/" class="btn btn-outline-custom mb-4" style="padding: 0.5rem 1.2rem;"><i class="bi bi-arrow-left me-2"></i>Kembali</a>
        <div class="detail-card">
          <div class="row g-5">
            <div class="col-lg-5">
              <div class="detail-icon-box">
                ${getCategoryIcon(s.category)}
                <span class="service-card-badge badge-${s.category}" style="font-size:0.9rem;padding:0.5rem 1.2rem;top:20px;right:20px;">${getCategoryLabel(s.category)}</span>
              </div>
            </div>
            <div class="col-lg-7">
              <h2 style="font-size: 2.2rem; font-weight: 800; margin-bottom: 0.5rem;">${s.name}</h2>
              <div class="d-flex flex-column gap-2 mb-4">
                <div style="font-weight: 600; color: var(--text-muted);"><i class="bi bi-shop-window text-primary me-2"></i>${s.partner_name}</div>
                <div style="font-size: 0.95rem; color: var(--text-muted);"><i class="bi bi-geo-alt me-2 text-primary"></i>${s.partner_address || '-'}</div>
                <div style="font-size: 0.95rem; color: var(--text-muted);"><i class="bi bi-telephone me-2 text-primary"></i>${s.partner_phone || '-'}</div>
              </div>
              
              <div class="p-3 mb-4 rounded-3" style="background: var(--bg-subtle);">
                <h6 style="font-weight: 700; margin-bottom: 0.5rem;">Deskripsi Layanan</h6>
                <p style="margin-bottom: 0; line-height: 1.6; color: var(--text-muted);">${s.description || 'Layanan laundry berkualitas tinggi.'}</p>
              </div>

              <div class="d-flex gap-5 mb-4 p-4 rounded-4" style="background: rgba(255, 90, 54, 0.05); border: 1px solid var(--primary-light);">
                <div>
                  <div style="font-size:0.85rem; color:var(--text-muted); font-weight: 600; text-transform: uppercase;">Harga Mulai</div>
                  <div><span style="font-size:1.8rem; font-weight:800; color:var(--primary);">${formatRupiah(s.price_per_kg)}</span><span style="color:var(--text-muted); font-weight:600;">/kg</span></div>
                </div>
                <div>
                  <div style="font-size:0.85rem; color:var(--text-muted); font-weight: 600; text-transform: uppercase;">Estimasi Waktu</div>
                  <div><span style="font-size:1.8rem; font-weight:800; color:var(--text-main);">${s.estimated_days}</span><span style="color:var(--text-muted); font-weight:600;"> Hari</span></div>
                </div>
              </div>

              ${user && user.role === 'user' ? `
                <hr style="opacity: 0.1; margin: 2rem 0;">
                <h5 style="font-weight:800; margin-bottom: 1.5rem;"><i class="bi bi-box-seam text-primary me-2"></i>Buat Pesanan Baru</h5>
                <form onsubmit="confirmOrder(event, ${s.id}, ${s.price_per_kg})">
                  <div class="row g-4 mb-4">
                    <div class="col-sm-6">
                      <label class="form-label">Estimasi Berat (kg)</label>
                      <input type="number" class="form-control" id="orderWeight" min="0.5" step="0.5" value="1" required oninput="calcPrice(${s.price_per_kg})">
                    </div>
                    <div class="col-sm-6">
                      <label class="form-label">Total Harga</label>
                      <div id="orderTotal" style="font-size:1.6rem; font-weight:800; color:var(--primary); background: var(--bg-card); padding: 0.3rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-light); display: inline-block;">${formatRupiah(s.price_per_kg)}</div>
                    </div>
                  </div>
                  <div class="mb-4">
                    <label class="form-label">Alamat Penjemputan</label>
                    <textarea class="form-control" id="orderAddress" rows="2" placeholder="Masukkan detail alamat untuk kurir...">${user.address || ''}</textarea>
                  </div>
                  <div class="mb-4">
                    <label class="form-label">Catatan Tambahan (Opsional)</label>
                    <textarea class="form-control" id="orderNotes" rows="2" placeholder="Misal: Pisahkan baju putih, atau setrika jangan terlalu panas..."></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary-custom w-100 py-3" id="orderBtn" style="font-size: 1.1rem;"><i class="bi bi-cart-check me-2"></i>Konfirmasi Pesanan</button>
                </form>` : !user ? '<div class="text-center p-4 rounded-3" style="background: var(--bg-subtle);"><h6 class="mb-3">Mulai Pesan Layanan Ini</h6><a href="#/login" class="btn btn-primary-custom px-5">Login / Daftar Sekarang</a></div>' : ''}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Confirmation Modal -->
      <div class="modal fade" id="confirmOrderModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fw-bold">Konfirmasi Pesanan</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body text-center pt-4 pb-5">
              <i class="fa-solid fa-circle-question text-warning mb-3" style="font-size: 4rem;"></i>
              <h5 class="fw-bold mb-2">Apakah pesanan sudah benar?</h5>
              <p class="text-muted mb-0">Pastikan detail pesanan dan alamat penjemputan sudah sesuai sebelum melanjutkan.</p>
            </div>
            <div class="modal-footer border-0 pt-0 d-flex gap-2">
              <button type="button" class="btn btn-outline-custom flex-fill" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn btn-primary-custom flex-fill" id="btnConfirmFinal" onclick="submitOrder()">Ya, Pesan Sekarang</button>
            </div>
          </div>
        </div>
      </div>
      `;
  } catch (err) {
    app.innerHTML = `<div class="container py-5"><div class="empty-state"><i class="bi bi-exclamation-circle text-danger"></i><h5>Layanan tidak ditemukan</h5><p>${err.message}</p><a href="#/" class="btn btn-outline-custom mt-3">Kembali ke Beranda</a></div></div>`;
  }
}

let pendingOrderData = null;

function confirmOrder(e, serviceId, pricePerKg) {
  e.preventDefault();
  pendingOrderData = {
    service_id: serviceId,
    weight_kg: parseFloat(document.getElementById('orderWeight').value),
    pickup_address: document.getElementById('orderAddress').value,
    notes: document.getElementById('orderNotes').value
  };
  const modal = new bootstrap.Modal(document.getElementById('confirmOrderModal'));
  modal.show();
}

async function submitOrder() {
  if (!pendingOrderData) return;
  const btn = document.getElementById('btnConfirmFinal');
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses...';
  try {
    await api('/orders', {
      method: 'POST',
      body: JSON.stringify(pendingOrderData)
    });
    bootstrap.Modal.getInstance(document.getElementById('confirmOrderModal')).hide();
    showToast('Pesanan berhasil dibuat!');
    setTimeout(() => { window.location.hash = '#/orders'; }, 1000);
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false; btn.innerHTML = 'Ya, Pesan Sekarang';
  }
}

function calcPrice(pricePerKg) {
  const w = parseFloat(document.getElementById('orderWeight').value) || 0;
  document.getElementById('orderTotal').textContent = formatRupiah(w * pricePerKg);
}

async function handleOrder(e, serviceId, pricePerKg) {
  e.preventDefault();
  const btn = document.getElementById('orderBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Memproses...';
  try {
    await api('/orders', {
      method: 'POST',
      body: JSON.stringify({
        service_id: serviceId,
        weight_kg: parseFloat(document.getElementById('orderWeight').value),
        pickup_address: document.getElementById('orderAddress').value,
        notes: document.getElementById('orderNotes').value
      })
    });
    showToast('Pesanan berhasil dibuat!');
    window.location.hash = '#/orders';
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false; btn.innerHTML = '<i class="bi bi-cart-plus me-1"></i>Pesan Sekarang';
  }
}
