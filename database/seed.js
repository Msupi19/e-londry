// ============================================
// E-LONDRI - Hybrid Database Seeder
// Supports SQLite and Postgres (Vercel)
// Usage: node database/seed.js
// ============================================

const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🧺 E-Londri Database Seeder');
  console.log('==========================\n');

  try {
    // 1. Create Tables
    console.log('📋 Creating tables...');
    
    // Postgres compatible drop
    await db.query('DROP TABLE IF EXISTS orders');
    await db.query('DROP TABLE IF EXISTS services');
    await db.query('DROP TABLE IF EXISTS users');

    // Use SERIAL for Postgres if available, otherwise fallback to SQLite AUTOINCREMENT
    const isPostgres = !!process.env.POSTGRES_URL;
    const pkType = isPostgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';

    await db.query(`
      CREATE TABLE users (
        id ${pkType},
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        phone TEXT,
        role TEXT DEFAULT 'user',
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      CREATE TABLE services (
        id ${pkType},
        partner_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price_per_kg REAL NOT NULL,
        category TEXT DEFAULT 'regular',
        estimated_days INTEGER DEFAULT 3,
        image_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (partner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await db.query(`
      CREATE TABLE orders (
        id ${pkType},
        user_id INTEGER NOT NULL,
        service_id INTEGER NOT NULL,
        weight_kg REAL NOT NULL,
        total_price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        notes TEXT,
        pickup_address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Tables created!');

    // 2. Hash passwords
    console.log('🔐 Hashing passwords...');
    const adminHash = await bcrypt.hash('admin123', 10);
    const partnerHash = await bcrypt.hash('partner123', 10);
    const userHash = await bcrypt.hash('user123', 10);

    // 3. Insert Users
    console.log('👤 Inserting users...');
    const users = [
      ['Admin E-Londri', 'admin@elondri.com', adminHash, '081200000000', 'admin', 'Kantor Pusat'],
      ['Clean & Fresh Laundry', 'cleanfresh@elondri.com', partnerHash, '081211111111', 'partner', 'Jl. Sudirman No. 45'],
      ['Super Wash Express', 'superwash@elondri.com', partnerHash, '081222222222', 'partner', 'Jl. Gatot Subroto No. 12'],
      ['Royal Dry Cleaning', 'royal@elondri.com', partnerHash, '081233333333', 'partner', 'Jl. Thamrin No. 88'],
      ['Budi Santoso', 'budi@email.com', userHash, '081244444444', 'user', 'Jl. Kebon Jeruk No. 5'],
      ['Siti Rahayu', 'siti@email.com', userHash, '081255555555', 'user', 'Jl. Mangga Dua No. 10']
    ];

    for (const u of users) {
      await db.query('INSERT INTO users (name, email, password, phone, role, address) VALUES (?,?,?,?,?,?)', u);
    }

    // 4. Insert Services
    console.log('🧺 Inserting services...');
    const services = [
      [2, 'Cuci Reguler', 'Layanan cuci standar dengan deterjen berkualitas.', 7000, 'regular', 3],
      [2, 'Cuci Express 1 Hari', 'Layanan cuci cepat selesai dalam 1 hari kerja.', 12000, 'express', 1],
      [2, 'Cuci Premium', 'Cuci premium dengan deterjen khusus dan pewangi premium.', 15000, 'premium', 2],
      [3, 'Cuci Kiloan Hemat', 'Paket cuci kiloan paling hemat. Minimum 3kg.', 6000, 'regular', 3],
      [4, 'Dry Cleaning Jas', 'Dry cleaning profesional untuk jas, blazer, dan coat.', 25000, 'dry_clean', 3]
    ];

    for (const s of services) {
      await db.query('INSERT INTO services (partner_id, name, description, price_per_kg, category, estimated_days) VALUES (?,?,?,?,?,?)', s);
    }

    // 5. Insert Orders
    console.log('📦 Inserting sample orders...');
    await db.query('INSERT INTO orders (user_id, service_id, weight_kg, total_price, status, notes, pickup_address) VALUES (?,?,?,?,?,?,?)', 
      [5, 1, 5.0, 35000, 'washing', 'Pisahkan baju putih', 'Jl. Kebon Jeruk No. 5']);

    console.log('\n🎉 Seeding Successful!');
    if (!isPostgres) console.log('🚀 File: database/laundry.db has been updated.');
    console.log('\nAkun Login:');
    console.log('- Admin: admin@elondri.com (admin123)');
    console.log('- User: budi@email.com (user123)');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding Failed:', err.message);
    process.exit(1);
  }
}

seed();

