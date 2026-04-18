// ============================================
// Database Configuration - Hybrid (SQLite/Postgres)
// Supports local development and Vercel Postgres
// ============================================

const path = require('path');
const fs = require('fs');

let pool;

if (process.env.POSTGRES_URL) {
  // --- Vercel Postgres / Production ---
  const { Pool } = require('pg');
  const pgPool = new Pool({
    connectionString: process.env.POSTGRES_URL + "?sslmode=require",
  });

  pool = {
    query: async (sql, params = []) => {
      // Convert SQLite '?' placeholders to Postgres '$1, $2...' if needed
      // Note: This is a simple conversion, might need more robust logic for complex queries
      let pgSql = sql;
      let count = 1;
      while (pgSql.includes('?')) {
        pgSql = pgSql.replace('?', `$${count++}`);
      }

      const res = await pgPool.query(pgSql, params);
      
      // Return format compatible with existing code
      const sqlLower = sql.trim().toLowerCase();
      if (sqlLower.startsWith('select') || sqlLower.startsWith('show')) {
        return [res.rows];
      } else {
        return [{
          insertId: res.rows[0] ? res.rows[0].id : null,
          affectedRows: res.rowCount
        }];
      }
    }
  };
  console.log('✅ Connected to Vercel Postgres');
} else {
  // --- SQLite / Local Development ---
  const sqlite3 = require('sqlite3').verbose();
  const dbPath = path.join(__dirname, '..', '..', 'database', 'laundry.db');

  // Ensure database directory exists
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('❌ SQLite connection failed:', err.message);
    } else {
      console.log('✅ SQLite Connected: database/laundry.db');
    }
  });

  pool = {
    query: (sql, params = []) => {
      return new Promise((resolve, reject) => {
        const sqlLower = sql.trim().toLowerCase();
        if (sqlLower.startsWith('select') || sqlLower.startsWith('show')) {
          db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve([rows]);
          });
        } else {
          db.run(sql, params, function (err) {
            if (err) reject(err);
            else {
              resolve([{
                insertId: this.lastID,
                affectedRows: this.changes
              }]);
            }
          });
        }
      });
    }
  };
}

module.exports = pool;

