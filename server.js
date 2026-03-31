const express = require('express');
const cors = require('cors');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

let db;

(async () => {
    db = await open({
        filename: path.join(__dirname, 'database.db'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS invoices (
            id TEXT PRIMARY KEY,
            clientName TEXT,
            total REAL,
            date TEXT
        );
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            amount REAL,
            date TEXT
        );
    `);
    console.log("-----------------------------------------");
    console.log(" SYSTEMS ARCHITECT ERP: ONLINE");
    console.log(" PORT: 3000 | SQLITE: READY");
    console.log("-----------------------------------------");
})();

app.post('/api/invoices', async (req, res) => {
    const { id, clientName, total } = req.body;
    await db.run(`INSERT OR REPLACE INTO invoices VALUES (?, ?, ?, ?)`, [id, clientName, total, new Date().toISOString()]);
    res.json({ status: "success" });
});

app.get('/api/invoices', async (req, res) => {
    const data = await db.all(`SELECT * FROM invoices ORDER BY date DESC`);
    res.json(data);
});

app.delete('/api/invoices/:id', async (req, res) => {
    await db.run(`DELETE FROM invoices WHERE id = ?`, [req.params.id]);
    res.json({ status: "purged" });
});

app.post('/api/expenses', async (req, res) => {
    const { title, amount } = req.body;
    await db.run(`INSERT INTO expenses (title, amount, date) VALUES (?, ?, ?)`, [title, amount, new Date().toISOString()]);
    res.json({ status: "logged" });
});

app.get('/api/summary', async (req, res) => {
    const rev = await db.get(`SELECT SUM(total) as s FROM invoices`);
    const exp = await db.get(`SELECT SUM(amount) as s FROM expenses`);
    const r = rev.s || 0; const e = exp.s || 0;
    res.json({ revenue: r, expenses: e, profit: r - e });
});

app.listen(3000);
