// ==========================================
//  PostgreSQL ma'lumotlar bazasi migratsiyasi
//  Jadvallarni yaratish
// ==========================================
const { query, closeDb } = require('./database');
const logger = require('../utils/logger');

async function migrate() {
    try {
        // ---- CUSTOMERS (Mijozlar) ----
        await query(`
            CREATE TABLE IF NOT EXISTS customers (
                id SERIAL PRIMARY KEY,
                telegram_id BIGINT UNIQUE NOT NULL,
                first_name TEXT NOT NULL DEFAULT 'Mehmon',
                phone TEXT,
                instagram TEXT,
                state TEXT DEFAULT 'new',
                is_admin INTEGER DEFAULT 0,
                registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // ---- EVENTS (Muhim sanalar) ----
        await query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
                person_name TEXT NOT NULL,
                relation TEXT NOT NULL,
                event_type TEXT DEFAULT 'birthday',
                date TEXT NOT NULL,
                note TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // ---- ORDERS (Buyurtmalar) ----
        await query(`
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
                event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
                status TEXT DEFAULT 'pending',
                amount INTEGER DEFAULT 0,
                bouquet_description TEXT,
                payment_id TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                paid_at TIMESTAMP
            )
        `);

        // ---- INDEKSLAR ----
        // PostgreSQL'da indekslar avtomatik yaratilishi mumkin, lekin tezlik uchun qo'shamiz
        await query(`CREATE INDEX IF NOT EXISTS idx_customers_telegram_id ON customers(telegram_id)`);
        await query(`CREATE INDEX IF NOT EXISTS idx_events_date ON events(date)`);
        await query(`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`);

        logger.info('✅ PostgreSQL migratsiyasi muvaffaqiyatli bajarildi!');
    } catch (err) {
        logger.error('❌ Migratsiya xatosi:', err.message);
    }
}

// Agar to'g'ridan-to'g'ri ishga tushirilsa
if (require.main === module) {
    migrate().then(() => {
        logger.info('Migratsiya tugadi');
        // Close DB after a short delay to ensure everything is written
        setTimeout(() => process.exit(0), 1000);
    });
}

module.exports = { migrate };
