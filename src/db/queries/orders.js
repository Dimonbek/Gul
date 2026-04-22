// ==========================================
//  Buyurtmalar (Orders) — CRUD (PostgreSQL)
// ==========================================
const { query } = require('../database');

/**
 * Yangi buyurtma yaratish
 */
async function create(customerId, eventId = null, amount = 0, bouquetDescription = '') {
    const result = await query(`
        INSERT INTO orders (customer_id, event_id, amount, bouquet_description)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `, [customerId, eventId, amount, bouquetDescription]);

    return result.rows[0];
}

/**
 * Buyurtma holatini yangilash
 */
async function updateStatus(id, status) {
    return await query(
        'UPDATE orders SET status = $1 WHERE id = $2',
        [status, id]
    );
}

/**
 * To'lov ma'lumotlarini yangilash
 */
async function updatePayment(id, paymentId) {
    return await query(
        "UPDATE orders SET payment_id = $1, status = 'paid', paid_at = CURRENT_TIMESTAMP WHERE id = $2",
        [paymentId, id]
    );
}

/**
 * Buyurtmani id bo'yicha topish
 */
async function findById(id) {
    const res = await query(`
        SELECT o.*, c.telegram_id, c.first_name, c.phone,
               e.person_name, e.relation, e.date as event_date
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        LEFT JOIN events e ON e.id = o.event_id
        WHERE o.id = $1
    `, [id]);
    return res.rows[0];
}

/**
 * Mijozning buyurtmalari
 */
async function findByCustomerId(customerId) {
    const res = await query(
        'SELECT * FROM orders WHERE customer_id = $1 ORDER BY created_at DESC',
        [customerId]
    );
    return res.rows;
}

/**
 * Holat bo'yicha buyurtmalar
 */
async function findByStatus(status) {
    const res = await query(`
        SELECT o.*, c.telegram_id, c.first_name, c.phone
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        WHERE o.status = $1
        ORDER BY o.created_at DESC
    `, [status]);
    return res.rows;
}

/**
 * Statistika — umumiy daromad
 */
async function totalRevenue() {
    const res = await query(
        "SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE status = 'paid'"
    );
    return parseInt(res.rows[0].total);
}

/**
 * Buyurtmalar soni
 */
async function count() {
    const res = await query('SELECT COUNT(*) as total FROM orders');
    return parseInt(res.rows[0].total);
}

/**
 * Oxirgi N ta buyurtma
 */
async function findRecent(limit = 10) {
    const res = await query(`
        SELECT o.*, c.first_name, c.phone
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        ORDER BY o.created_at DESC
        LIMIT $1
    `, [limit]);
    return res.rows;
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
