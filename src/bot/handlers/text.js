// ==========================================
//  Matnli xabarlar handler
// ==========================================
const config = require('../../config');
const { handleSurveyText } = require('./survey');
const { handleAdminText } = require('../commands/admin');

function register(bot) {
    // ---- Aloqa ----
    bot.hears('📞 Aloqa', (ctx) => {
        ctx.reply([
            `📍 *${config.shop.name}*`,
            '',
            `📞 Telefon: ${config.shop.phone}`,
            `📱 Instagram: @${config.shop.instagram}`,
            '',
            `🗺 Bizga tashrif buyuring!`,
        ].join('\n'), { parse_mode: 'Markdown' });
    });

    // ---- Yordam ----
    bot.hears('ℹ️ Yordam', (ctx) => {
        ctx.reply([
            `📋 *${config.shop.name} — Yordam*`,
            '',
            '🌹 Bu bot sizning yaqinlaringizning muhim sanalarini eslab qoladi!',
            '',
            '*Buyruqlar:*',
            '/start — Qayta boshlash',
            '/help — Yordam',
            '/sanalar — Saqlangan sanalarim',
            '',
            `📞 Murojaat uchun: ${config.shop.phone}`,
        ].join('\n'), { parse_mode: 'Markdown' });
    });

    // ---- Guldastalar (hozircha ma'lumot) ----
    bot.hears('🌹 Guldastalar', (ctx) => {
        ctx.reply([
            `🌹 *${config.shop.name} Guldastalari*`,
            '',
            'Bizning guldastalar narxlari:',
            '',
            '💐 Oddiy guldasta — 150,000 so\'mdan',
            '🌹 Premium guldasta — 300,000 so\'mdan',
            '👑 VIP guldasta — 500,000 so\'mdan',
            '',
            `📱 Buyurtma uchun: ${config.shop.phone}`,
            `📷 Instagram: @${config.shop.instagram}`,
        ].join('\n'), { parse_mode: 'Markdown' });
    });

    // ---- Umumiy matn handler (admin + anketa oqimi uchun) ----
    bot.on('text', async (ctx) => {
        // 1. Admin broadcast/xabar yuborish tekshiruvi
        if (await handleAdminText(ctx)) return;

        // 2. Anketa oqimida bo'lsa, survey handler qayta ishlaydi
        const handled = await handleSurveyText(ctx);
        if (handled) return;

        // Agar hech qanday handler ishlamasa
    });
}

module.exports = { register };
