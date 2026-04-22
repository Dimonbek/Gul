// ==========================================
//  Bot yaratish va barcha handlerlarni ulash
// ==========================================
const { Telegraf } = require('telegraf');
const config = require('../config');
const logger = require('../utils/logger');

// Commands
const startCommand = require('./commands/start');
const helpCommand = require('./commands/help');
const adminCommand = require('./commands/admin');

// Handlers
const contactHandler = require('./handlers/contact');
const surveyHandler = require('./handlers/survey');
const callbackHandler = require('./handlers/callback');
const textHandler = require('./handlers/text');

/**
 * Botni yaratish va barcha handlerlarni ro'yxatdan o'tkazish
 */
function createBot() {
    const bot = new Telegraf(config.bot.token);

    // ---- Xatoliklarni ushlash ----
    bot.catch((err, ctx) => {
        logger.error(`Bot xatolik [${ctx.updateType}]:`, err.message);
    });

    // ---- Buyruqlar ----
    startCommand.register(bot);
    helpCommand.register(bot);
    adminCommand.register(bot);

    // ---- Handlerlar (tartib muhim!) ----
    contactHandler.register(bot);    // 1. Telefon raqam
    surveyHandler.register(bot);     // 2. Anketa (hears handlerlar)
    callbackHandler.register(bot);   // 3. Inline tugmalar
    textHandler.register(bot);       // 4. Matn (oxirida bo'lishi kerak!)

    logger.info('Bot handlerlar ro\'yxatdan o\'tkazildi');

    return bot;
}

module.exports = { createBot };
