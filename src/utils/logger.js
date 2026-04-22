// ==========================================
//  Logger utility
// ==========================================

const { now } = require('./date');

const LEVELS = {
    info: '📗',
    warn: '📙',
    error: '📕',
    debug: '📘',
};

function log(level, message, data = null) {
    const timestamp = now().format('YYYY-MM-DD HH:mm:ss');
    const icon = LEVELS[level] || '📓';
    const prefix = `${icon} [${timestamp}] [${level.toUpperCase()}]`;

    if (data) {
        console.log(`${prefix} ${message}`, data);
    } else {
        console.log(`${prefix} ${message}`);
    }
}

module.exports = {
    info: (msg, data) => log('info', msg, data),
    warn: (msg, data) => log('warn', msg, data),
    error: (msg, data) => log('error', msg, data),
    debug: (msg, data) => log('debug', msg, data),
};
