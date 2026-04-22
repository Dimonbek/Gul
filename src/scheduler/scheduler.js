// ==========================================
//  Scheduler — Har kunlik avtomatik tekshiruv
// ==========================================
const cron = require('node-cron');
const logger = require('../utils/logger');

const { checkReminders } = require('./jobs/reminder');
const { checkOffers } = require('./jobs/offer');
const { checkBirthdays } = require('./jobs/birthday');

/**
 * Schedulerni ishga tushirish
 * @param {object} bot — Telegraf bot instance
 */
function startScheduler(bot) {
    // ==========================================
    //  Har kuni ertalab 10:00 (Toshkent vaqti)
    //  Cron: daqiqa(0) soat(10) kun(*) oy(*) hafta_kuni(*)
    // ==========================================
    cron.schedule('0 10 * * *', async () => {
        logger.info('⏰ Scheduler ishga tushdi — kunlik tekshiruv...');

        try {
            // 1. Floristga vazifa (7 kun oldin)
            await checkReminders(bot);

            // 2. Mijozga taklif (3 kun va 1 kun oldin)
            await checkOffers(bot);

            // 3. Tug'ilgan kun tabrigi (bugun)
            await checkBirthdays(bot);

            logger.info('✅ Scheduler kunlik tekshiruvni yakunladi');
        } catch (err) {
            logger.error('❌ Scheduler xatosi:', err.message);
        }
    }, {
        timezone: 'Asia/Tashkent'
    });

    logger.info('⏰ Scheduler sozlandi: har kuni 10:00 (Toshkent vaqti)');

    // ==========================================
    //  Kechki eslatma — soat 18:00
    //  1 kun qolganlar uchun qo'shimcha eslatma
    // ==========================================
    cron.schedule('0 18 * * *', async () => {
        logger.info('⏰ Kechki eslatma tekshiruvi...');

        try {
            await checkOffers(bot);
            logger.info('✅ Kechki eslatma tekshiruvi yakunlandi');
        } catch (err) {
            logger.error('❌ Kechki eslatma xatosi:', err.message);
        }
    }, {
        timezone: 'Asia/Tashkent'
    });

    logger.info('⏰ Kechki eslatma sozlandi: har kuni 18:00 (Toshkent vaqti)');
}

module.exports = { startScheduler };
