// ==========================================
//  Xabar shablonlari — eslatmalar uchun
// ==========================================
const config = require('../../config');

/**
 * Floristga vazifa — voqeadan 7 kun oldin
 */
function floristReminder({ customerName, personName, relation, eventDate, daysLeft }) {
    const relLabel = config.relations.find(r => r.key === relation)?.label || relation;

    return [
        `📋 *YANGI VAZIFA — GULDASTA TAYYORLASH*`,
        `━━━━━━━━━━━━━━━━━━━━`,
        '',
        `👤 Mijoz: *${customerName}*`,
        `🎂 Voqea: ${relLabel} — *${personName}*`,
        `📅 Sana: *${eventDate}*`,
        `⏰ Qolgan vaqt: *${daysLeft} kun*`,
        '',
        `🌹 Iltimos, shu mijoz uchun chiroyli guldasta tayyorlab, rasmini admin panelga yuboring!`,
        '',
        `━━━━━━━━━━━━━━━━━━━━`,
        `🏪 ${config.shop.name}`,
    ].join('\n');
}

/**
 * Mijozga taklif — voqeadan 3 kun oldin
 */
function customerOffer({ customerName, personName, relation, eventDate, daysLeft }) {
    const relLabel = config.relations.find(r => r.key === relation)?.label || relation;

    return [
        `Assalomu alaykum, ${customerName}! 🌹`,
        '',
        `${daysLeft} kundan keyin *${personName}*ning (${relLabel}) bayramiy kuni ekan!`,
        '',
        `🎁 Biz sizga maxsus guldastalar tayyorlab qo'ydik:`,
        '',
        `💐 Oddiy guldasta — *150,000* so'm`,
        `🌹 Premium guldasta — *300,000* so'm`,
        `👑 VIP guldasta — *500,000* so'm`,
        '',
        `📞 Buyurtma berish uchun: ${config.shop.phone}`,
        `📱 Instagram: @${config.shop.instagram}`,
        '',
        `_Hoziroq buyurtma bering — biz yetkazib beramiz!_ 🚗`,
    ].join('\n');
}

/**
 * Tug'ilgan kun tabrigi — voqea kuni
 */
function birthdayGreeting({ customerName, personName, relation }) {
    const relLabel = config.relations.find(r => r.key === relation)?.label || relation;

    return [
        `🎉 ${customerName}, bugun *${personName}*ning (${relLabel}) bayramiy kuni!`,
        '',
        `Biz sizga eng go'zal guldastalar taklif qilamiz! 🌹`,
        '',
        `💐 Oddiy guldasta — *150,000* so'm`,
        `🌹 Premium guldasta — *300,000* so'm`,
        `👑 VIP guldasta — *500,000* so'm`,
        '',
        `📞 Hoziroq qo'ng'iroq qiling: ${config.shop.phone}`,
        `📱 yoki Instagram: @${config.shop.instagram}`,
        '',
        `_Yaqinlaringizni sevgi bilan quvontiring!_ 💕`,
    ].join('\n');
}

/**
 * Eslatma — voqeadan 1 kun oldin (oxirgi imkoniyat)
 */
function lastChanceReminder({ customerName, personName, relation }) {
    const relLabel = config.relations.find(r => r.key === relation)?.label || relation;

    return [
        `⚠️ ${customerName}, ertaga *${personName}*ning (${relLabel}) bayramiy kuni!`,
        '',
        `Hali guldasta buyurtma qilmadingizmi? Hali kech emas! 🌹`,
        '',
        `📞 Hoziroq: ${config.shop.phone}`,
        `📱 Instagram: @${config.shop.instagram}`,
        '',
        `_Tez buyurtma bering — bugunoq yetkazib beramiz!_ 🚗`,
    ].join('\n');
}

module.exports = {
    floristReminder,
    customerOffer,
    birthdayGreeting,
    lastChanceReminder,
};
