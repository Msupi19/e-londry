# 🧺 E-Londri - Laundry Marketplace

Platform marketplace laundry online mirip Shopee, dibangun dengan Node.js, Express, MySQL, dan vanilla HTML/CSS/JS + Bootstrap 5.

## 📁 Struktur Project

```
e-londri/
├── backend/
│   ├── config/
│   │   └── db.js            # Konfigurasi MySQL
│   ├── middleware/
│   │   └── auth.js           # JWT authentication
│   ├── routes/
│   │   ├── auth.js           # Register, Login, Profile
│   │   ├── services.js       # CRUD Layanan
│   │   ├── orders.js         # Pesanan
│   │   └── admin.js          # Admin management
│   └── app.js                # Express server entry
├── frontend/
│   ├── css/
│   │   └── style.css         # Custom styling
│   ├── js/
│   │   ├── utils.js          # API helper & utilities
│   │   ├── app.js            # SPA router
│   │   ├── pages.js          # Home, Auth, Detail pages
│   │   ├── user.js           # User orders page
│   │   ├── partner.js        # Partner dashboard
│   │   └── admin.js          # Admin dashboard
│   └── index.html            # Main HTML shell
├── database/
│   ├── schema.sql            # Database schema (tables only)
│   └── seed.js               # Seeder script (tables + data)
├── .env                      # Environment config
├── .env.example              # Environment template
├── package.json
└── README.md
```

## 🚀 Cara Install & Menjalankan

### 1. Prerequisites
- Node.js (v14+)
- MySQL Server

### 2. Clone & Install Dependencies
```bash
npm install
```

### 3. Setup Database
Pastikan MySQL berjalan, lalu jalankan seeder:
```bash
node database/seed.js
```
Ini akan membuat database, tabel, dan data sample secara otomatis.

### 4. Konfigurasi Environment
Edit file `.env` sesuai MySQL kamu:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password_kamu
DB_NAME=e_londri
JWT_SECRET=e-londri-super-secret-key-2024
```

### 5. Jalankan Server
```bash
node backend/app.js
```

### 6. Buka Browser
```
http://localhost:3000
```

## 👤 Akun Demo

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@elondri.com        | admin123    |
| Partner | cleanfresh@elondri.com   | partner123  |
| Partner | superwash@elondri.com    | partner123  |
| User    | budi@email.com           | user123     |

## ✨ Fitur

- **Auth**: Register & Login dengan JWT
- **User**: Browse layanan, order, lihat status
- **Partner**: CRUD layanan, kelola pesanan
- **Admin**: Dashboard statistik, kelola user & pesanan
- **UI**: Responsive, tema orange ala Shopee
