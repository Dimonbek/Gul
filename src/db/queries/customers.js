// ==========================================
//  Mijozlar (Customers) — CRUD (PostgreSQL)
// ==========================================
const { query } = require('../database');

/**
 * Yangi mijoz yaratish yoki mavjudini qaytarish
 */
async function findOrCreate(telegramId, firstName) {
    const existing = await query(
        'SELECT * FROM customers WHERE telegram_id = $1',
        [telegramId]
    );

    if (existing.rows.length > 0) return existing.rows[0];

    const result = await query(
        'INSERT INTO customers (telegram_id, first_name) VALUES ($1, $2) RETURNING *',
        [telegramId, firstName]
    );

    return result.rows[0];
}

/**
 * Mijozni telegram_id bo'yicha topish
 */
async function findByTelegramId(telegramId) {
    const res = await query(
        'SELECT * FROM customers WHERE telegram_id = $1',
        [telegramId]
    );
    return res.rows[0];
}

/**
 * Mijozni id bo'yicha topish
 */
async function findById(id) {
    const res = await query(
        'SELECT * FROM customers WHERE id = $1',
        [id]
    );
    return res.rows[0];
}

/**
 * Telefon raqamni saqlash
 */
async function updatePhone(telegramId, phone) {
    return await query(
        'UPDATE customers SET phone = $1 WHERE telegram_id = $2',
        [phone, telegramId]
    );
}

/**
 * Instagram username saqlash
 */
async function updateInstagram(telegramId, instagram) {
    return await query(
        'UPDATE customers SET instagram = $1 WHERE telegram_id = $2',
        [instagram, telegramId]
    );
}

/**
 * Mijoz holatini yangilash (anketa bosqichi uchun)
 */
async function updateState(telegramId, state) {
    return await query(
        'UPDATE customers SET state = $1 WHERE telegram_id = $2',
        [state, telegramId]
    );
}

/**
 * Barcha mijozlarni olish
 */
async function findAll() {
    const res = await query(
        'SELECT * FROM customers ORDER BY registered_at DESC'
    );
    return res.rows;
}

/**
 * Mijozlar sonini olish
 */
async function count() {
    const res = await query('SELECT COUNT(*) as total FROM customers');
    return parseInt(res.rows[0].total);
}

/**
 * Admin qilib belgilash
 */
async function setAdmin(telegramId, isAdmin = 1) {
    return await query(
        'UPDATE customers SET is_admin = $1 WHERE telegram_id = $2',
        [isAdmin, telegramId]
    );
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
