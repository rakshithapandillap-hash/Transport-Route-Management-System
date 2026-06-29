const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

let pool = null;
let sqliteDb = null;
let useSqlite = false;

// DDL for SQLite tables setup if fallback is triggered
const sqliteDDL = [
  `CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS parents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    route_name TEXT NOT NULL,
    route_number TEXT NOT NULL UNIQUE,
    start_location TEXT NOT NULL,
    end_location TEXT NOT NULL,
    distance REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS buses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bus_number TEXT NOT NULL UNIQUE,
    capacity INTEGER NOT NULL,
    route_id INTEGER,
    status TEXT CHECK(status IN ('Active', 'Maintenance', 'Inactive')) DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    driver_id_card TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    license_number TEXT NOT NULL UNIQUE,
    experience INTEGER NOT NULL,
    bus_id INTEGER UNIQUE,
    status TEXT CHECK(status IN ('Active', 'On Leave', 'Suspended')) DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS pickup_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    landmark TEXT NOT NULL,
    route_id INTEGER NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id_card TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    class_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    parent_id INTEGER NOT NULL,
    address TEXT NOT NULL,
    route_id INTEGER,
    bus_id INTEGER,
    pickup_point_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE SET NULL,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE SET NULL,
    FOREIGN KEY (pickup_point_id) REFERENCES pickup_points(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS bus_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bus_id INTEGER NOT NULL UNIQUE,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    speed REAL DEFAULT 0.00,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    status TEXT CHECK(status IN ('Paid', 'Pending', 'Overdue')) DEFAULT 'Pending',
    due_date TEXT NOT NULL,
    paid_date TEXT DEFAULT NULL,
    remarks TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT CHECK(type IN ('Delay', 'Fee Due', 'Route Change', 'General')) NOT NULL,
    message TEXT NOT NULL,
    target_role TEXT CHECK(target_role IN ('All', 'Parent', 'Admin')) DEFAULT 'All',
    target_id INTEGER DEFAULT NULL,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`
];

async function initDb() {
  const dbType = process.env.DB_TYPE || 'mysql';
  
  if (dbType === 'mysql') {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'transport_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      // Test connection
      const conn = await pool.getConnection();
      console.log('--- DATABASE INFO ---');
      console.log('Successfully connected to MySQL database on localhost.');
      console.log('---------------------');
      conn.release();
      return;
    } catch (err) {
      console.warn('--- DATABASE WARNING ---');
      console.warn('MySQL connection failed. Falling back to SQLite for local development...');
      console.warn('MySQL Error:', err.message);
      console.warn('------------------------');
      useSqlite = true;
    }
  } else {
    useSqlite = true;
  }

  if (useSqlite) {
    const sqlitePath = path.join(__dirname, '../database.sqlite');
    return new Promise((resolve, reject) => {
      sqliteDb = new sqlite3.Database(sqlitePath, async (err) => {
        if (err) {
          console.error('Failed to open SQLite database:', err.message);
          return reject(err);
        }
        
        console.log('--- DATABASE INFO ---');
        console.log('Connected to local SQLite database at:', sqlitePath);
        
        // Enable foreign keys
        sqliteDb.run('PRAGMA foreign_keys = ON;');

        // Create tables if they do not exist
        try {
          for (const ddl of sqliteDDL) {
            await new Promise((res, rej) => {
              sqliteDb.run(ddl, (err) => {
                if (err) rej(err);
                else res();
              });
            });
          }
          console.log('SQLite tables initialized successfully.');
          console.log('---------------------');
          resolve();
        } catch (setupErr) {
          console.error('Error establishing SQLite tables:', setupErr.message);
          reject(setupErr);
        }
      });
    });
  }
}

async function query(sql, params = []) {
  if (!pool && !sqliteDb) {
    await initDb();
  }

  // Handle minor syntax translations between MySQL and SQLite if necessary
  let querySql = sql;
  if (useSqlite) {
    // Replace standard MySQL variables/functions if any appear in code
    // For general queries, standard ANSI SQL is used.
    // Replace ON DUPLICATE KEY UPDATE or similar if we ever use them (we will avoid them and use UPSERT / standard checks)
  }

  if (!useSqlite) {
    const [result] = await pool.query(querySql, params);
    return result;
  } else {
    return new Promise((resolve, reject) => {
      const sqlTrimmed = querySql.trim().toLowerCase();
      
      if (sqlTrimmed.startsWith('select') || 
          sqlTrimmed.startsWith('show') || 
          sqlTrimmed.startsWith('describe') || 
          sqlTrimmed.startsWith('pragma') ||
          sqlTrimmed.startsWith('explain')) {
        
        sqliteDb.all(querySql, params, (err, rows) => {
          if (err) {
            console.error('SQLite query error: ', err, 'SQL:', querySql);
            return reject(err);
          }
          resolve(rows);
        });
      } else {
        sqliteDb.run(querySql, params, function(err) {
          if (err) {
            console.error('SQLite execute error: ', err, 'SQL:', querySql);
            return reject(err);
          }
          resolve({
            insertId: this.lastID,
            affectedRows: this.changes
          });
        });
      }
    });
  }
}

module.exports = {
  query,
  isSqlite: () => useSqlite
};
