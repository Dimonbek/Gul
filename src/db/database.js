// ==========================================
//  SQLite ma'lumotlar bazasi ulanishi
// ==========================================
const Database = require('better-sqlite3');
const path = require('path');
const logger = require('../utils/logger');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'flowercrm.db');

let db;

/**
 * Bazaga ulanish (singleton)
 */
function getDb() {
    if (!db) {
        db = new Database(DB_PATH);
        // WAL mode — tezroq yozish
        db.pragma('journal_mode = WAL');
        // Foreign key qo'llab-quvvatlash
        db.pragma('foreign_keys = ON');
        logger.info(`SQLite bazaga ulandi: ${DB_PATH}`);
    }
    return db;
}

/**
 * Bazani yopish
 */
function closeDb() {
    if (db) {
        db.close();
        db = null;
        logger.info('SQLite baza yopildi');
    }
}

module.exports = { getDb, closeDb };
