// ==========================================
//  Floristga vazifa — voqeadan 7 kun oldin
// ==========================================
const config = require('../../config');
const eventsDb = require('../../db/queries/events');
const { now, formatDate, daysUntil } = require('../../utils/date');
const { floristReminder } = require('../templates/messages');
const logger = require('../../utils/logger');

/**
 * 7 kun oldingi eslatmalarni tekshirish va floristga yuborish
 * @param {object} bot — Telegraf bot instance
 */
async function checkReminders(bot) {
    try {
        const allEvents = await eventsDb.findAll();

        let sentCount = 0;

        for (const event of allEvents) {
            const days = daysUntil(event.date);

            // Faqat 7 kun qolganlarni tanlaymiz
            if (days !== config.scheduler.reminderDaysBefore) continue;

            const message = floristReminder({
                customerName: event.first_name,
                personName: event.person_name,
                relation: event.relation,
                eventDate: formatDate(event.date),
                daysLeft: days,
            });

            // Floristga yoki adminga xabar yuborish
            const chatId = config.bot.floristChatId || config.bot.adminChatId;

            if (chatId) {
                try {
                    await bot.telegram.sendMessage(chatId, message, {
                        parse_mode: 'Markdown',
                    });
                    sentCount++;
                    logger.info(`📋 Florist eslatma yuborildi: ${event.first_name} → ${event.person_name} (${days} kun)`);
                } catch (err) {
                    logger.error(`❌ Florist eslatma xatosi:`, err.message);
                }
            }
        }

        if (sentCount > 0) {
            logger.info(`📋 Jami ${sentCount} ta florist eslatma yuborildi`);
        }
    } catch (err) {
        logger.error('❌ Reminder job xatosi:', err.message);
    }
}

module.exports = { checkReminders };
