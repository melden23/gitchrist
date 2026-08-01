const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const port = process.env.PORT || 3001;
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'food-orders.db');

require('fs').mkdirSync(dataDir, { recursive: true });
const db = new Database(dbPath);

const menuItems = [
  { id: 1, name: 'Burger', price: 7.5 },
  { id: 2, name: 'Pizza', price: 10.5 },
  { id: 3, name: 'Pasta', price: 8.5 },
  { id: 4, name: 'Salad', price: 6.5 }
];

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerName TEXT NOT NULL,
    foodItem TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    totalAmount REAL NOT NULL,
    createdAt TEXT NOT NULL
  );
`);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/food-items', (_req, res) => {
  res.json(menuItems);
});

app.post('/api/orders', (req, res) => {
  const { customerName, foodItem, quantity } = req.body;

  if (!customerName || !foodItem || !quantity) {
    return res.status(400).json({ error: 'Customer name, food item, and quantity are required.' });
  }

  const selectedItem = menuItems.find((item) => item.name === foodItem);
  if (!selectedItem) {
    return res.status(400).json({ error: 'Selected food item is not available.' });
  }

  const parsedQuantity = Number(quantity);
  if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive whole number.' });
  }

  const totalAmount = Number((selectedItem.price * parsedQuantity).toFixed(2));
  const createdAt = new Date().toISOString();

  const insert = db.prepare(`
    INSERT INTO orders (customerName, foodItem, quantity, totalAmount, createdAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = insert.run(customerName.trim(), foodItem, parsedQuantity, totalAmount, createdAt);

  const order = {
    id: result.lastInsertRowid,
    customerName: customerName.trim(),
    foodItem,
    quantity: parsedQuantity,
    totalAmount,
    createdAt
  };

  res.status(201).json(order);
});

app.get('/api/orders', (_req, res) => {
  const select = db.prepare(`
    SELECT id, customerName, foodItem, quantity, totalAmount, createdAt
    FROM orders
    ORDER BY id DESC
  `);

  const orders = select.all();
  res.json(orders);
});

app.listen(port, () => {
  console.log(`Food order API listening on http://localhost:${port}`);
});
