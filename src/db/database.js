// ==========================================
//  PostgreSQL ma'lumotlar bazasi ulanishi
// ==========================================
const { Pool } = require('pg');
const logger = require('../utils/logger');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Render va boshqa hostinglar uchun kerak
    }
});

/**
 * Bazaga so'rov yuborish funksiyasi
 * @param {string} text - SQL so'rov
 * @param {any[]} params - Parametrlar
 */
async function query(text, params) {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        // logger.debug('SQL bajarildi', { text, duration, rows: res.rowCount });
        return res;
    } catch (err) {
        logger.error('SQL xatolik:', err.message);
        throw err;
    }
}

/**
 * Bazani yopish
 */
async function closeDb() {
    await pool.end();
    logger.info('PostgreSQL ulanishi yopildi');
}

module.exports = { query, closeDb };
