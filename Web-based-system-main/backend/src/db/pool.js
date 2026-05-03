const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbFile = path.resolve(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbFile);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT,
      farm_name TEXT,
      location TEXT,
      soil_threshold INTEGER DEFAULT 30,
      temp_threshold INTEGER DEFAULT 35,
      harvest_threshold INTEGER DEFAULT 80,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS fields (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      crop TEXT,
      size_acres REAL,
      planted_date DATE,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT,
      tag TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS telemetry_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      soil_pct REAL NOT NULL,
      temp_pct REAL NOT NULL,
      harvest_pct REAL NOT NULL,
      sort_pct REAL NOT NULL,
      measured_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS calendar_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      due_date DATE NOT NULL,
      field_name TEXT,
      type TEXT,
      done BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      module TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS profit_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      season TEXT NOT NULL,
      crop TEXT NOT NULL,
      yield_kg REAL NOT NULL,
      raw_revenue REAL NOT NULL,
      packaged_revenue REAL NOT NULL,
      total_costs REAL NOT NULL,
      raw_profit REAL NOT NULL,
      packaged_profit REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

const pool = {
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      let sqliteSql = sql.replace(/NOW\(\)/gi, "datetime('now')");
      sqliteSql = sqliteSql.replace(/\$\d+/g, '?');

      db.all(sqliteSql, params, function(err, rows) {
        if (err) {
          reject(err);
        } else {
          // If INSERT/UPDATE/DELETE with RETURNING isn't supported or returns no rows, mock it
          if (!rows || rows.length === 0) {
            // For insert, 'this.lastID' acts as returning id
            if (sql.trim().toUpperCase().startsWith('INSERT')) {
               rows = [{ id: this.lastID, ...params }]; // minimal mock
            }
          }
          resolve({ rows: rows });
        }
      });
    });
  }
};

module.exports = pool;
