// ============================================
// E-LONDRI - SQLite Database Seeder
// Creates tables and inserts seed data
// Usage: node database/seed.js
// ============================================

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'laundry.db');

// Delete existing DB if you want a fresh start (optional)
// if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const db = new sqlite3.Database(dbPath);

async function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

async function seed() {
  console.log('🧺 E-Londri SQLite Seeder');
  console.log('==========================\n');

  try {
    // 1. Create Tables
    console.log('📋 Creating tables...');
    
    await run('DROP TABLE IF EXISTS orders');
    await run('DROP TABLE IF EXISTS services');
    await run('DROP TABLE IF EXISTS users');

    await run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        phone TEXT,
        role TEXT DEFAULT 'user',
        address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await run(`
      CREATE TABLE services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        partner_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price_per_kg REAL NOT NULL,
        category TEXT DEFAULT 'regular',
        estimated_days INTEGER DEFAULT 3,
        image_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (partner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await run(`
      CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        service_id INTEGER NOT NULL,
        weight_kg REAL NOT NULL,
        total_price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        notes TEXT,
        pickup_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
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
      await run('INSERT INTO users (name, email, password, phone, role, address) VALUES (?,?,?,?,?,?)', u);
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
      await run('INSERT INTO services (partner_id, name, description, price_per_kg, category, estimated_days) VALUES (?,?,?,?,?,?)', s);
    }

    // 5. Insert Orders
    console.log('📦 Inserting sample orders...');
    await run('INSERT INTO orders (user_id, service_id, weight_kg, total_price, status, notes, pickup_address) VALUES (?,?,?,?,?,?,?)', 
      [5, 1, 5.0, 35000, 'washing', 'Pisahkan baju putih', 'Jl. Kebon Jeruk No. 5']);

    console.log('\n🎉 SQLite Seeding Successful!');
    console.log('🚀 File: database/laundry.db has been created.');
    console.log('\nAkun Login:');
    console.log('- Admin: admin@elondri.com (admin123)');
    console.log('- User: budi@email.com (user123)');

  } catch (err) {
    console.error('❌ Seeding Failed:', err.message);
  } finally {
    db.close();
  }
}

seed();
