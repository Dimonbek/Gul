// ==========================================
//  Muhim sanalar (Events) — CRUD (PostgreSQL)
// ==========================================
const { query } = require('../database');

/**
 * Yangi sana qo'shish
 */
async function create(customerId, personName, relation, date, eventType = 'birthday', note = null) {
    const result = await query(`
        INSERT INTO events (customer_id, person_name, relation, event_type, date, note)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `, [customerId, personName, relation, eventType, date, note]);

    return result.rows[0];
}

/**
 * Mijozning barcha sanalarini olish
 */
async function findByCustomerId(customerId) {
    const res = await query(
        'SELECT * FROM events WHERE customer_id = $1 ORDER BY date',
        [customerId]
    );
    return res.rows;
}

/**
 * Ma'lum bir sanaga to'g'ri keladigan voqealarni topish
 */
async function findByDate(mmdd) {
    const res = await query(`
        SELECT e.*, c.telegram_id, c.first_name, c.phone
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        WHERE e.date = $1
    `, [mmdd]);
    return res.rows;
}

/**
 * Ma'lum oraliqda bo'lgan sanalarni topish
 */
async function findByDates(dates) {
    if (!dates.length) return [];

    const placeholders = dates.map((_, i) => `$${i + 1}`).join(',');
    const res = await query(`
        SELECT e.*, c.telegram_id, c.first_name, c.phone
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        WHERE e.date IN (${placeholders})
    `, dates);
    return res.rows;
}

/**
 * Voqeani o'chirish
 */
async function remove(id) {
    return await query('DELETE FROM events WHERE id = $1', [id]);
}

/**
 * Barcha sanalar sonini olish
 */
async function count() {
    const res = await query('SELECT COUNT(*) as total FROM events');
    return parseInt(res.rows[0].total);
}

/**
 * Barcha voqealarni olish (admin uchun)
 */
async function findAll() {
    const res = await query(`
        SELECT e.*, c.telegram_id, c.first_name
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        ORDER BY e.date
    `);
    return res.rows;
}

module.exports = {
    create,
    findByCustomerId,
    findByDate,
    findByDates,
    remove,
    count,
    findAll,
};
