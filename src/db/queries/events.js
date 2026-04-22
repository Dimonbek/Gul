// ==========================================
//  Muhim sanalar (Events) — CRUD
// ==========================================
const { getDb } = require('../database');

/**
 * Yangi sana qo'shish
 */
function create(customerId, personName, relation, date, eventType = 'birthday', note = null) {
    const db = getDb();
    const result = db.prepare(`
        INSERT INTO events (customer_id, person_name, relation, event_type, date, note)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(customerId, personName, relation, eventType, date, note);

    return db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
}

/**
 * Mijozning barcha sanalarini olish
 */
function findByCustomerId(customerId) {
    return getDb().prepare(
        'SELECT * FROM events WHERE customer_id = ? ORDER BY date'
    ).all(customerId);
}

/**
 * Ma'lum bir sanaga to'g'ri keladigan voqealarni topish
 * @param {string} mmdd - "MM-DD" formatdagi sana
 */
function findByDate(mmdd) {
    return getDb().prepare(`
        SELECT e.*, c.telegram_id, c.first_name, c.phone
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        WHERE e.date = ?
    `).all(mmdd);
}

/**
 * Ma'lum oraliqda bo'lgan sanalarni topish
 * Scheduler uchun — 7 kun va 3 kun oldingi tekshiruv
 * @param {string[]} dates - "MM-DD" formatdagi sanalar ro'yxati
 */
function findByDates(dates) {
    if (!dates.length) return [];

    const placeholders = dates.map(() => '?').join(',');
    return getDb().prepare(`
        SELECT e.*, c.telegram_id, c.first_name, c.phone
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        WHERE e.date IN (${placeholders})
    `).all(...dates);
}

/**
 * Voqeani o'chirish
 */
function remove(id) {
    return getDb().prepare('DELETE FROM events WHERE id = ?').run(id);
}

/**
 * Barcha sanalar sonini olish
 */
function count() {
    return getDb().prepare(
        'SELECT COUNT(*) as total FROM events'
    ).get().total;
}

/**
 * Barcha voqealarni olish (admin uchun)
 */
function findAll() {
    return getDb().prepare(`
        SELECT e.*, c.telegram_id, c.first_name
        FROM events e
        JOIN customers c ON c.id = e.customer_id
        ORDER BY e.date
    `).all();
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
