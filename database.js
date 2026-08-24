const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

// App data folder me db file banayein taaki build (.exe) banne ke baad bhi path corrupt na ho
const dbPath = path.join(app ? app.getPath('userData') : __dirname, 'radhemai_erp.db');
const db = new Database(dbPath);

// App start hote hi tables create karein (Party & Stock)
function initDatabase() {
  // Party Table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS parties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT,
      address TEXT
    )
  `).run();

  // Stock / Inventory Table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS stock (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_name TEXT NOT NULL,
      quantity INTEGER DEFAULT 0,
      price REAL
    )
  `).run();

  console.log('Database Initialized at:', dbPath);
}

// ---------------- PARTY FUNCTIONS ----------------
function addOrUpdateParty(name, contact, address, id = null) {
  if (id) {
    const stmt = db.prepare('UPDATE parties SET name = ?, contact = ?, address = ? WHERE id = ?');
    return stmt.run(name, contact, address, id);
  } else {
    const stmt = db.prepare('INSERT INTO parties (name, contact, address) VALUES (?, ?, ?)');
    return stmt.run(name, contact, address);
  }
}

function getParties() {
  return db.prepare('SELECT * FROM parties').all();
}

// ---------------- STOCK / RESTOCK FUNCTIONS ----------------
function restockItem(itemName, qtyToAdd, price) {
  const existing = db.prepare('SELECT * FROM stock WHERE item_name = ?').get(itemName);

  if (existing) {
    // Agar item pehle se hai toh quantity plus / restock kar do
    const newQty = existing.quantity + parseInt(qtyToAdd);
    const stmt = db.prepare('UPDATE stock SET quantity = ?, price = ? WHERE id = ?');
    return stmt.run(newQty, price, existing.id);
  } else {
    // Naya stock item add kar do
    const stmt = db.prepare('INSERT INTO stock (item_name, quantity, price) VALUES (?, ?, ?)');
    return stmt.run(itemName, qtyToAdd, price);
  }
}

function getStockList() {
  return db.prepare('SELECT * FROM stock').all();
}

module.exports = {
  initDatabase,
  addOrUpdateParty,
  getParties,
  restockItem,
  getStockList
};