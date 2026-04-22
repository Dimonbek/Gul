// ==========================================
//  Buyurtmalar (Orders) — CRUD
// ==========================================
const { getDb } = require('../database');

/**
 * Yangi buyurtma yaratish
 */
function create(customerId, eventId = null, amount = 0, bouquetDescription = '') {
    const db = getDb();
    const result = db.prepare(`
        INSERT INTO orders (customer_id, event_id, amount, bouquet_description)
        VALUES (?, ?, ?, ?)
    `).run(customerId, eventId, amount, bouquetDescription);

    return db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
}

/**
 * Buyurtma holatini yangilash
 */
function updateStatus(id, status) {
    return getDb().prepare(
        'UPDATE orders SET status = ? WHERE id = ?'
    ).run(status, id);
}

/**
 * To'lov ma'lumotlarini yangilash
 */
function updatePayment(id, paymentId) {
    return getDb().prepare(
        "UPDATE orders SET payment_id = ?, status = 'paid', paid_at = datetime('now') WHERE id = ?"
    ).run(paymentId, id);
}

/**
 * Buyurtmani id bo'yicha topish
 */
function findById(id) {
    return getDb().prepare(`
        SELECT o.*, c.telegram_id, c.first_name, c.phone,
               e.person_name, e.relation, e.date as event_date
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        LEFT JOIN events e ON e.id = o.event_id
        WHERE o.id = ?
    `).get(id);
}

/**
 * Mijozning buyurtmalari
 */
function findByCustomerId(customerId) {
    return getDb().prepare(
        'SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC'
    ).all(customerId);
}

/**
 * Holat bo'yicha buyurtmalar
 */
function findByStatus(status) {
    return getDb().prepare(`
        SELECT o.*, c.telegram_id, c.first_name, c.phone
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        WHERE o.status = ?
        ORDER BY o.created_at DESC
    `).all(status);
}

/**
 * Statistika — umumiy daromad
 */
function totalRevenue() {
    return getDb().prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE status = 'paid'"
    ).get().total;
}

/**
 * Buyurtmalar soni
 */
function count() {
    return getDb().prepare(
        'SELECT COUNT(*) as total FROM orders'
    ).get().total;
}

/**
 * Oxirgi N ta buyurtma
 */
function findRecent(limit = 10) {
    return getDb().prepare(`
        SELECT o.*, c.first_name, c.phone
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        ORDER BY o.created_at DESC
        LIMIT ?
    `).all(limit);
}

module.exports = {
    create,
    updateStatus,
    updatePayment,
    findById,
    findByCustomerId,
    findByStatus,
    totalRevenue,
    count,
    findRecent,
};
