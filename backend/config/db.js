// ============================================
// Database Configuration - SQLite Version
// No XAMPP/MySQL required!
// ============================================

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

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

// Helper to use Promises with SQLite (mimics mysql2 API)
const pool = {
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      // Replace MySQL '?' placeholders with SQLite if necessary 
      // (actually sqlite3 supports '?' placeholders same as mysql2)

      const sqlLower = sql.trim().toLowerCase();

      if (sqlLower.startsWith('select') || sqlLower.startsWith('show')) {
        db.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve([rows]); // Return [rows] to match mysql2's [rows, fields]
        });
      } else {
        db.run(sql, params, function (err) {
          if (err) reject(err);
          else {
            // Return dummy object with insertId/affectedRows to match mysql2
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

module.exports = pool;
