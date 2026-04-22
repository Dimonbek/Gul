// ==========================================
//  Mijozlar (Customers) — CRUD
// ==========================================
const { getDb } = require('../database');

/**
 * Yangi mijoz yaratish yoki mavjudini qaytarish
 */
function findOrCreate(telegramId, firstName) {
    const db = getDb();

    const existing = db.prepare(
        'SELECT * FROM customers WHERE telegram_id = ?'
    ).get(telegramId);

    if (existing) return existing;

    const result = db.prepare(
        'INSERT INTO customers (telegram_id, first_name) VALUES (?, ?)'
    ).run(telegramId, firstName);

    return db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
}

/**
 * Mijozni telegram_id bo'yicha topish
 */
function findByTelegramId(telegramId) {
    return getDb().prepare(
        'SELECT * FROM customers WHERE telegram_id = ?'
    ).get(telegramId);
}

/**
 * Mijozni id bo'yicha topish
 */
function findById(id) {
    return getDb().prepare(
        'SELECT * FROM customers WHERE id = ?'
    ).get(id);
}

/**
 * Telefon raqamni saqlash
 */
function updatePhone(telegramId, phone) {
    return getDb().prepare(
        'UPDATE customers SET phone = ? WHERE telegram_id = ?'
    ).run(phone, telegramId);
}

/**
 * Instagram username saqlash
 */
function updateInstagram(telegramId, instagram) {
    return getDb().prepare(
        'UPDATE customers SET instagram = ? WHERE telegram_id = ?'
    ).run(instagram, telegramId);
}

/**
 * Mijoz holatini yangilash (anketa bosqichi uchun)
 */
function updateState(telegramId, state) {
    return getDb().prepare(
        'UPDATE customers SET state = ? WHERE telegram_id = ?'
    ).run(state, telegramId);
}

/**
 * Barcha mijozlarni olish
 */
function findAll() {
    return getDb().prepare(
        'SELECT * FROM customers ORDER BY registered_at DESC'
    ).all();
}

/**
 * Mijozlar sonini olish
 */
function count() {
    return getDb().prepare(
        'SELECT COUNT(*) as total FROM customers'
    ).get().total;
}

/**
 * Admin qilib belgilash
 */
function setAdmin(telegramId, isAdmin = 1) {
    return getDb().prepare(
        'UPDATE customers SET is_admin = ? WHERE telegram_id = ?'
    ).run(isAdmin, telegramId);
}

module.exports = {
    findOrCreate,
    findByTelegramId,
    findById,
    updatePhone,
    updateInstagram,
    updateState,
    findAll,
    count,
    setAdmin,
};
