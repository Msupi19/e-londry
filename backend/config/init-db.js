// ============================================
// Database Initialization & Auto-Migration
// ============================================

const db = require('./db');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
  try {
    console.log('🔍 Checking database status...');
    
    // Check if users table exists
    const [tables] = await db.query(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='users'
      UNION
      SELECT table_name FROM information_schema.tables WHERE table_name='users'
    `);

    if (tables && tables.length > 0) {
      console.log('✅ Database already initialized.');
      return;
    }

    console.log('🚀 Initializing database (First time setup)...');

    // 1. Create Tables
    const isPostgres = !!process.env.POSTGRES_URL;
    const pkType = isPostgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';

    await db.query(`CREATE TABLE IF NOT EXISTS users (
      id ${pkType},
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      role TEXT DEFAULT 'user',
      address TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS services (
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
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS orders (
      id ${pkType},
      user_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      total_price REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      pickup_address TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    // 2. Insert Initial Data
    const adminHash = await bcrypt.hash('admin123', 10);
    const partnerHash = await bcrypt.hash('partner123', 10);
    const userHash = await bcrypt.hash('user123', 10);

    // Insert Admin
    await db.query('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)', 
      ['Admin E-Londri', 'admin@elondri.com', adminHash, 'admin']);
    
    // Insert Partner
    await db.query('INSERT INTO users (name, email, password, role, address) VALUES (?,?,?,?,?)', 
      ['Clean & Fresh', 'cleanfresh@elondri.com', partnerHash, 'partner', 'Jl. Sudirman No. 45']);
    
    // Insert Sample User
    await db.query('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)', 
      ['Budi Santoso', 'budi@email.com', userHash, 'user']);

    // Insert Sample Service
    await db.query('INSERT INTO services (partner_id, name, price_per_kg, category) VALUES (?,?,?,?)', 
      [2, 'Cuci Reguler', 7000, 'regular']);

    console.log('✨ Database initialization complete!');
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
  }
}

module.exports = initializeDatabase;
