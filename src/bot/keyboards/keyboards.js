// ==========================================
//  Barcha klaviaturalar
// ==========================================
const { Markup } = require('telegraf');
const config = require('../../config');

/**
 * Asosiy menyu
 */
function mainMenu() {
    return Markup.keyboard([
        ['🌹 Guldastalar', '📋 Mening sanalarim'],
        ['📞 Aloqa', 'ℹ️ Yordam'],
    ]).resize();
}

/**
 * Telefon raqam so'rash
 */
function requestContact() {
    return Markup.keyboard([
        [Markup.button.contactRequest('📞 Telefon raqamni yuborish')],
    ]).oneTime().resize();
}

/**
 * Anketa — munosabat turini tanlash
 */
function relationPicker() {
    const buttons = config.relations.map(r => [r.label]);
    buttons.push(['✅ Tayyor — sanalar yetarli']);
    return Markup.keyboard(buttons).oneTime().resize();
}

/**
 * Sana kiritishni o'tkazib yuborish
 */
function skipDate() {
    return Markup.keyboard([
        ['⏩ O\'tkazib yuborish'],
        ['🔙 Ortga'],
    ]).oneTime().resize();
}

/**
 * Ha / Yo'q
 */
function yesNo() {
    return Markup.keyboard([
        ['✅ Ha', '❌ Yo\'q'],
    ]).oneTime().resize();
}

/**
 * Admin inline tugmalari — buyurtma uchun
 */
function orderActions(orderId) {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('✅ Qabul qilindi', `accept_${orderId}`),
            Markup.button.callback('❌ Bekor', `cancel_${orderId}`),
        ],
        [
            Markup.button.callback('🚗 Yo\'lda', `delivery_${orderId}`),
            Markup.button.callback('✔️ Yetkazildi', `done_${orderId}`),
        ],
    ]);
}

/**
 * To'lov tugmasi (URL)
 */
function payButton(url, amount) {
    return Markup.inlineKeyboard([
        [Markup.button.url(`💳 To'lash — ${amount.toLocaleString()} so'm`, url)],
    ]);
}

module.exports = {
    mainMenu,
    requestContact,
    relationPicker,
    skipDate,
    yesNo,
    orderActions,
    payButton,
};
