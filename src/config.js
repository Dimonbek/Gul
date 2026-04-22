// ==========================================
//  FlowerCRM Bot — Konfiguratsiya
// ==========================================
require('dotenv').config();

const config = {
    // Telegram
    bot: {
        token: process.env.BOT_TOKEN,
        adminChatId: process.env.ADMIN_CHAT_ID,
        adminPassword: process.env.ADMIN_PASSWORD || 'monoflowers2026', // Standart parol
        floristChatId: process.env.FLORIST_CHAT_ID,
    },

    // Do'kon ma'lumotlari
    shop: {
        name: process.env.SHOP_NAME || 'Monoflowers.uz',
        phone: process.env.SHOP_PHONE || '+998 90 123 45 67',
        instagram: process.env.SHOP_INSTAGRAM || 'monoflowers.uz',
    },

    // Database
    db: {
        url: process.env.DATABASE_URL
    },

    // Server
    port: parseInt(process.env.PORT) || 3001,

    // Ish vaqti (soat)
    workingHours: {
        open: 9,   // 09:00
        close: 23,  // 23:00
    },

    // Scheduler sozlamalari
    scheduler: {
        reminderDaysBefore: 7,  // Floristga necha kun oldin xabar
        offerDaysBefore: 3,     // Mijozga necha kun oldin taklif
    },

    // Munosabat turlari (anketa uchun)
    relations: [
        { key: 'wife', label: '👰 Xotinim', question: 'Xotiningizning tug\'ilgan kuni qachon?' },
        { key: 'mother', label: '👩 Onam', question: 'Onangizning tug\'ilgan kuni qachon?' },
        { key: 'mother_in_law', label: '👵 Qaynonam', question: 'Qaynonangizning tug\'ilgan kuni qachon?' },
        { key: 'girlfriend', label: '💕 Sevgilim', question: 'Sevgilingizning tug\'ilgan kuni qachon?' },
        { key: 'sister', label: '👧 Singlim/Opam', question: 'Singliz/Opangizning tug\'ilgan kuni qachon?' },
        { key: 'daughter', label: '👶 Qizim', question: 'Qizingizning tug\'ilgan kuni qachon?' },
    ],
};

// Token tekshiruvi
if (!config.bot.token) {
    console.error('❌ BOT_TOKEN topilmadi! .env faylini tekshiring.');
    process.exit(1);
}

module.exports = config;
