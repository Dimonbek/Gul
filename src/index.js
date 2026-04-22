// ==========================================
//  FlowerCRM Bot — Asosiy kirish nuqtasi
// ==========================================
const http = require('http');
const config = require('./config');
const logger = require('./utils/logger');
const { migrate } = require('./db/migrate');
const { closeDb } = require('./db/database');
const { createBot } = require('./bot/bot');
const { startScheduler } = require('./scheduler/scheduler');

// ---- Ma'lumotlar bazasini tayyorlash ----
migrate().then(() => {
    logger.info('✅ Ma\'lumotlar bazasi tayyor!');
}).catch(err => {
    logger.error('❌ Ma\'lumotlar bazasini tayyorlashda xato:', err.message);
});

// ---- Botni yaratish va ishga tushirish ----
const bot = createBot();

// ---- Health-check server ----
const server = http.createServer((req, res) => {
    if (req.url === '/health' || req.url === '/') {
        const { now, isWorkingHours } = require('./utils/date');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'ok',
            bot: `${config.shop.name} CRM Bot`,
            uptime: Math.floor(process.uptime()) + 's',
            workingHours: isWorkingHours(config.workingHours.open, config.workingHours.close)
                ? '✅ Ochiq' : '😴 Yopiq',
            time: now().format('YYYY-MM-DD HH:mm:ss'),
        }));
    } else {
        res.writeHead(404);
        res.end('Not found');
    }
});

server.listen(config.port, () => {
    logger.info(`🌐 Health-check server: http://localhost:${config.port}/health`);
});

// ---- Bot ishga tushirish ----
bot.launch().then(() => {
    logger.info(`🤖 ${config.shop.name} CRM Bot ishga tushdi!`);
    logger.info(`📡 Admin Chat ID: ${config.bot.adminChatId}`);

    // ---- Schedulerni ishga tushirish ----
    startScheduler(bot);
});

// ---- Graceful shutdown ----
function shutdown(signal) {
    logger.info(`${signal} signali qabul qilindi, bot to'xtatilmoqda...`);
    bot.stop(signal);
    closeDb();
    server.close();
    process.exit(0);
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
