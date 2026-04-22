// ==========================================
//  Callback (inline tugmalar) handler
// ==========================================
const ordersDb = require('../../db/queries/orders');
const logger = require('../../utils/logger');

function register(bot) {
    bot.on('callback_query', async (ctx) => {
        const data = ctx.callbackQuery.data;
        if (!data) return;

        const [action, orderId] = data.split('_');

        const statusMessages = {
            'accept': `✅ Buyurtma #${orderId} qabul qilindi!`,
            'cancel': `❌ Buyurtma #${orderId} bekor qilindi.`,
            'delivery': `🚗 Buyurtma #${orderId} yo'lda!`,
            'done': `✔️ Buyurtma #${orderId} yetkazildi!`,
        };

        const statusMap = {
            'accept': 'preparing',
            'cancel': 'cancelled',
            'delivery': 'delivering',
            'done': 'delivered',
        };

        const msg = statusMessages[action];
        const status = statusMap[action];

        if (msg && status) {
            // Bazada holatni yangilash
            ordersDb.updateStatus(parseInt(orderId), status);

            await ctx.answerCbQuery(msg);

            try {
                const statusIcon = { accept: '✅', cancel: '❌', delivery: '🚗', done: '✔️' }[action];
                await ctx.editMessageText(
                    ctx.callbackQuery.message.text + `\n\n${statusIcon} HOLAT: ${msg}`,
                );
            } catch (e) {
                // Xabar allaqachon o'zgartirilgan
            }

            logger.info(`📦 Buyurtma #${orderId} holati: ${status}`);
        }
    });
}

module.exports = { register };
