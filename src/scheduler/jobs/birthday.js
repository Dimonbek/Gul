// ==========================================
//  Tug'ilgan kun tabrigi — voqea kuni
// ==========================================
const eventsDb = require('../../db/queries/events');
const { daysUntil } = require('../../utils/date');
const { birthdayGreeting } = require('../templates/messages');
const logger = require('../../utils/logger');

/**
 * Bugungi voqealarni tekshirish va mijozga tabrik yuborish
 * @param {object} bot — Telegraf bot instance
 */
async function checkBirthdays(bot) {
    try {
        const allEvents = await eventsDb.findAll();

        let sentCount = 0;

        for (const event of allEvents) {
            const days = daysUntil(event.date);

            // Faqat bugungilarni tanlaymiz
            if (days !== 0) continue;

            const message = birthdayGreeting({
                customerName: event.first_name,
                personName: event.person_name,
                relation: event.relation,
            });

            if (event.telegram_id) {
                try {
                    await bot.telegram.sendMessage(event.telegram_id, message, {
                        parse_mode: 'Markdown',
                    });
                    sentCount++;
                    logger.info(`🎉 Tabrik yuborildi: ${event.first_name} → ${event.person_name}`);
                } catch (err) {
                    logger.warn(`⚠️ Tabrik yuborilmadi (${event.telegram_id}):`, err.message);
                }
            }
        }

        if (sentCount > 0) {
            logger.info(`🎉 Jami ${sentCount} ta tabrik yuborildi`);
        }
    } catch (err) {
        logger.error('❌ Birthday job xatosi:', err.message);
    }
}

module.exports = { checkBirthdays };
