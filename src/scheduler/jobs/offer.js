// ==========================================
//  Mijozga taklif — voqeadan 3 kun oldin
// ==========================================
const config = require('../../config');
const eventsDb = require('../../db/queries/events');
const { now, formatDate, daysUntil } = require('../../utils/date');
const { customerOffer, lastChanceReminder } = require('../templates/messages');
const logger = require('../../utils/logger');

/**
 * 3 kun va 1 kun oldingi takliflarni tekshirish va mijozga yuborish
 * @param {object} bot — Telegraf bot instance
 */
async function checkOffers(bot) {
    try {
        const allEvents = await eventsDb.findAll();

        let sentCount = 0;

        for (const event of allEvents) {
            const days = daysUntil(event.date);

            let message = null;

            // 3 kun oldin — asosiy taklif
            if (days === config.scheduler.offerDaysBefore) {
                message = customerOffer({
                    customerName: event.first_name,
                    personName: event.person_name,
                    relation: event.relation,
                    eventDate: formatDate(event.date),
                    daysLeft: days,
                });
            }

            // 1 kun oldin — oxirgi imkoniyat
            if (days === 1) {
                message = lastChanceReminder({
                    customerName: event.first_name,
                    personName: event.person_name,
                    relation: event.relation,
                });
            }

            if (message && event.telegram_id) {
                try {
                    await bot.telegram.sendMessage(event.telegram_id, message, {
                        parse_mode: 'Markdown',
                    });
                    sentCount++;
                    logger.info(`🌹 Mijozga taklif yuborildi: ${event.first_name} → ${event.person_name} (${days} kun)`);
                } catch (err) {
                    // Foydalanuvchi botni bloklagan bo'lishi mumkin
                    logger.warn(`⚠️ Mijozga xabar yuborilmadi (${event.telegram_id}):`, err.message);
                }
            }
        }

        if (sentCount > 0) {
            logger.info(`🌹 Jami ${sentCount} ta mijoz taklifi yuborildi`);
        }
    } catch (err) {
        logger.error('❌ Offer job xatosi:', err.message);
    }
}

module.exports = { checkOffers };
