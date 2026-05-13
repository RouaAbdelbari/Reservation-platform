const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'bookings.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id         TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL,
    resource   TEXT NOT NULL,
    date       TEXT NOT NULL,
    time_slot  TEXT NOT NULL,
    status     TEXT DEFAULT 'confirmed',
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

console.log('[ms-bookings] SQLite3 initialisé');
module.exports = db;