// ==========================================
//  /help buyrug'i
// ==========================================
const config = require('../../config');

function register(bot) {
    bot.help((ctx) => {
        ctx.reply([
            `📋 *${config.shop.name} CRM Bot — Yordam*`,
            '',
            '🌹 Bu bot sizning yaqinlaringizning muhim sanalarini eslab qoladi va gul buyurtma qilishni osonlashtiradi!',
            '',
            '*Qanday ishlaydi:*',
            '1️⃣ Telefon raqamingizni yuboring',
            '2️⃣ Yaqinlaringizning tug\'ilgan kunlarini kiriting',
            '3️⃣ Biz siz uchun eslatma yuboramiz va tayyor guldasta taklif qilamiz!',
            '',
            '*Buyruqlar:*',
            '/start — Botni qayta ishga tushirish',
            '/help — Yordam',
            '/sanalar — Saqlangan sanalarimni ko\'rish',
            '',
            `📞 Aloqa: ${config.shop.phone}`,
            `📱 Instagram: @${config.shop.instagram}`,
        ].join('\n'), { parse_mode: 'Markdown' });
    });
}

module.exports = { register };
