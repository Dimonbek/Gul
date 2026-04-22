// ==========================================
//  Telefon raqam qabul qilish handler
// ==========================================
const customersDb = require('../../db/queries/customers');
const keyboards = require('../keyboards/keyboards');
const config = require('../../config');
const logger = require('../../utils/logger');

function register(bot) {
    bot.on('contact', async (ctx) => {
        const contact = ctx.message.contact;
        const telegramId = ctx.from.id;
        const firstName = ctx.from.first_name || 'Mijoz';

        // Telefon raqamni saqlash
        await customersDb.findOrCreate(telegramId, firstName);
        await customersDb.updatePhone(telegramId, contact.phone_number);

        // Holatni anketa bosqichiga o'tkazish
        await customersDb.updateState(telegramId, 'survey_start');

        logger.info(`📞 Yangi kontakt: ${firstName} — ${contact.phone_number}`);

        ctx.reply([
            `Rahmat, ${firstName}! ✅`,
            '',
            `Endi sizga muhim sanalarni eslatib turish uchun yaqinlaringiz haqida bir nechta savol beramiz.`,
            '',
            `👇 Quyidagi ro'yxatdan tanlang — *kimning* tug'ilgan kunini saqlamoqchisiz?`,
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.relationPicker(),
        });
    });
}

module.exports = { register };
