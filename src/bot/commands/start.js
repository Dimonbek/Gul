// ==========================================
//  /start buyrug'i
// ==========================================
const config = require('../../config');
const keyboards = require('../keyboards/keyboards');
const customersDb = require('../../db/queries/customers');
const logger = require('../../utils/logger');

function register(bot) {
    bot.start(async (ctx) => {
        const telegramId = ctx.from.id;
        const firstName = ctx.from.first_name || 'Mehmon';

        // Mijozni bazaga qo'shish yoki mavjudini topish
        const customer = await customersDb.findOrCreate(telegramId, firstName);
        logger.info(`/start — ${firstName} (${telegramId}), state: ${customer.state}`);

        // Agar allaqachon ro'yxatdan o'tgan bo'lsa
        if (customer.phone) {
            return ctx.reply([
                `Assalomu alaykum, ${firstName}! 🌹`,
                '',
                `🏪 *${config.shop.name}* botiga xush kelibsiz!`,
                '',
                `Sizning barcha muhim sanalaringiz saqlanmoqda.`,
                `Quyidagi menyudan foydalaning:`,
            ].join('\n'), {
                parse_mode: 'Markdown',
                ...keyboards.mainMenu(),
            });
        }

        // Yangi foydalanuvchi — telefon raqam so'rash
        ctx.reply([
            `Assalomu alaykum, ${firstName}! 🌹`,
            '',
            `🏪 *${config.shop.name}* botiga xush kelibsiz!`,
            '',
            `Biz sizga yaqinlaringizning muhim sanalarini eslatib turamiz va tayyor guldastalar taklif qilamiz! 💐`,
            '',
            `Boshlash uchun telefon raqamingizni yuboring:`,
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.requestContact(),
        });
    });
}

module.exports = { register };
