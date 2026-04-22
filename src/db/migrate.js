// ==========================================
//  Ma'lumotlar bazasi migratsiyasi
//  Jadvallarni yaratish
// ==========================================
const { getDb, closeDb } = require('./database');
const logger = require('../utils/logger');

function migrate() {
    const db = getDb();

    // ---- CUSTOMERS (Mijozlar) ----
    db.exec(`
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            telegram_id INTEGER UNIQUE NOT NULL,
            first_name TEXT NOT NULL DEFAULT 'Mehmon',
            phone TEXT,
            instagram TEXT,
            state TEXT DEFAULT 'new',
            registered_at TEXT DEFAULT (datetime('now'))
        )
    `);

    try {
        db.exec("ALTER TABLE customers ADD COLUMN is_admin INTEGER DEFAULT 0");
    } catch (e) {
        // ustun allaqachon mavjud bo'lishi mumkin, buni e'tiborsiz qoldiramiz
    }

    // ---- EVENTS (Muhim sanalar) ----
    db.exec(`
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            person_name TEXT NOT NULL,
            relation TEXT NOT NULL,
            event_type TEXT DEFAULT 'birthday',
            date TEXT NOT NULL,
            note TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
        )
    `);

    // ---- ORDERS (Buyurtmalar) ----
    db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            event_id INTEGER,
            status TEXT DEFAULT 'pending',
            amount INTEGER DEFAULT 0,
            bouquet_description TEXT,
            payment_id TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            paid_at TEXT,
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
            FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
        )
    `);

    // ---- INDEKSLAR ----
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customers_telegram_id ON customers(telegram_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_events_customer_id ON events(customer_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_events_date ON events(date)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`);

    logger.info('✅ Migratsiya muvaffaqiyatli bajarildi!');
}

// Agar to'g'ridan-to'g'ri ishga tushirilsa
if (require.main === module) {
    migrate();
    closeDb();
    console.log('✅ Jadvallar yaratildi!');
}

module.exports = { migrate };
