// ==========================================
//  Anketa handler — muhim sanalar to'plash
// ==========================================
const customersDb = require('../../db/queries/customers');
const eventsDb = require('../../db/queries/events');
const keyboards = require('../keyboards/keyboards');
const config = require('../../config');
const { parseDate, formatDate } = require('../../utils/date');
const logger = require('../../utils/logger');

function register(bot) {

    // ---- "Tayyor" tugmasi — anketani tugatish ----
    bot.hears('✅ Tayyor — sanalar yetarli', (ctx) => {
        const customer = customersDb.findByTelegramId(ctx.from.id);
        if (!customer) return;

        customersDb.updateState(ctx.from.id, 'done');
        const events = eventsDb.findByCustomerId(customer.id);

        if (events.length === 0) {
            return ctx.reply([
                '😊 Yaxshi! Sanalarni keyinroq ham qo\'shishingiz mumkin.',
                '',
                '"📋 Mening sanalarim" tugmasini bosib istalgan vaqtda qo\'shishingiz mumkin.',
            ].join('\n'), keyboards.mainMenu());
        }

        const lines = events.map((e, i) => {
            const relLabel = config.relations.find(r => r.key === e.relation)?.label || e.relation;
            return `  ${i + 1}. ${relLabel} — *${e.person_name}* — 📅 ${formatDate(e.date)}`;
        });

        ctx.reply([
            `✅ Ajoyib! ${events.length} ta sana saqlandi:`,
            '',
            ...lines,
            '',
            `🔔 Har bir sana yaqinlashganda sizga eslatma va tayyor guldasta taklif yuboramiz!`,
            '',
            `Quyidagi menyudan foydalaning:`,
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.mainMenu(),
        });

        logger.info(`✅ Anketa tugadi: ${ctx.from.first_name} — ${events.length} ta sana`);
    });

    // ---- O'tkazib yuborish ----
    bot.hears('⏩ O\'tkazib yuborish', (ctx) => {
        const customer = customersDb.findByTelegramId(ctx.from.id);
        if (!customer || !customer.state?.startsWith('survey_')) return;

        // Tanlangan munosabatni o'tkazib yuboramiz, keyingi tanlashga o'tamiz
        customersDb.updateState(ctx.from.id, 'survey_start');

        ctx.reply(
            '⏩ O\'tkazib yuborildi.\n\nYana boshqa kimni qo\'shmoqchisiz?',
            keyboards.relationPicker()
        );
    });

    // ---- Ortga tugmasi ----
    bot.hears('🔙 Ortga', (ctx) => {
        const customer = customersDb.findByTelegramId(ctx.from.id);
        if (!customer) return;

        customersDb.updateState(ctx.from.id, 'survey_start');
        ctx.reply('👇 Kimning sanasini saqlamoqchisiz?', keyboards.relationPicker());
    });

    // ---- Munosabat tanlandi (👰 Xotinim, 👩 Onam va h.k.) ----
    for (const relation of config.relations) {
        bot.hears(relation.label, (ctx) => {
            const customer = customersDb.findByTelegramId(ctx.from.id);
            if (!customer) return;

            // Holatni yangilash — qaysi munosabat tanlanganligi
            customersDb.updateState(ctx.from.id, `survey_name_${relation.key}`);

            ctx.reply(
                `${relation.label}\n\n📝 *${relation.label}*ning ismini yozing:`,
                {
                    parse_mode: 'Markdown',
                    ...keyboards.skipDate(),
                }
            );
        });
    }

    // ---- "📋 Mening sanalarim" tugmasi ----
    bot.hears('📋 Mening sanalarim', (ctx) => {
        const customer = customersDb.findByTelegramId(ctx.from.id);
        if (!customer) return ctx.reply('Avval /start buyrug\'ini yuboring.');

        const events = eventsDb.findByCustomerId(customer.id);

        if (events.length === 0) {
            // Anketa boshlash
            customersDb.updateState(ctx.from.id, 'survey_start');
            return ctx.reply(
                '📅 Sizda hali saqlangan sanalar yo\'q.\n\n👇 Quyidagi ro\'yxatdan tanlang:',
                keyboards.relationPicker()
            );
        }

        const lines = events.map((e, i) => {
            const relLabel = config.relations.find(r => r.key === e.relation)?.label || e.relation;
            return `${i + 1}. ${relLabel} — *${e.person_name}* — 📅 ${formatDate(e.date)}`;
        });

        ctx.reply([
            `📅 *Sizning sanalaringiz:*`,
            '',
            ...lines,
            '',
            'Yana qo\'shish uchun quyidan tanlang:',
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.relationPicker(),
        });

        customersDb.updateState(ctx.from.id, 'survey_start');
    });
}

/**
 * Matnli xabarni qayta ishlash (anketa oqimi uchun)
 * Bu bot.js dan chaqiriladi
 */
function handleSurveyText(ctx) {
    const customer = customersDb.findByTelegramId(ctx.from.id);
    if (!customer || !customer.state) return false;

    const state = customer.state;

    // ---- Bosqich: Ism kiritish ----
    if (state.startsWith('survey_name_')) {
        const relationKey = state.replace('survey_name_', '');
        const name = ctx.message.text.trim();

        if (name.length < 2) {
            ctx.reply('❌ Ism juda qisqa. Iltimos, to\'liq ismni yozing:');
            return true;
        }

        // Holatda ism va munosabatni saqlash
        customersDb.updateState(ctx.from.id, `survey_date_${relationKey}_${name}`);

        const relation = config.relations.find(r => r.key === relationKey);
        ctx.reply([
            `👤 Ism: *${name}*`,
            '',
            `📅 Endi *${name}*ning tug'ilgan kunini kiriting:`,
            '',
            `_Format: 25.03 yoki 25 mart_`,
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.skipDate(),
        });

        return true;
    }

    // ---- Bosqich: Sana kiritish ----
    if (state.startsWith('survey_date_')) {
        const parts = state.replace('survey_date_', '');
        const firstUnderscore = parts.indexOf('_');
        const relationKey = parts.substring(0, firstUnderscore);
        const personName = parts.substring(firstUnderscore + 1);

        const dateStr = parseDate(ctx.message.text);

        if (!dateStr) {
            ctx.reply([
                '❌ Sanani tushunolmadim.',
                '',
                'Iltimos, quyidagi formatlardan birida yozing:',
                '• 25.03',
                '• 25/03',
                '• 25 mart',
                '• mart 25',
            ].join('\n'));
            return true;
        }

        // Sanani bazaga saqlash
        eventsDb.create(customer.id, personName, relationKey, dateStr);

        const relation = config.relations.find(r => r.key === relationKey);
        const relLabel = relation?.label || relationKey;

        logger.info(`📅 Sana saqlandi: ${personName} (${relLabel}) — ${formatDate(dateStr)}`);

        ctx.reply([
            `✅ Saqlandi!`,
            '',
            `${relLabel} — *${personName}* — 📅 *${formatDate(dateStr)}*`,
            '',
            `Yana boshqa kimni qo'shmoqchisiz? 👇`,
        ].join('\n'), {
            parse_mode: 'Markdown',
            ...keyboards.relationPicker(),
        });

        customersDb.updateState(ctx.from.id, 'survey_start');
        return true;
    }

    return false;
}

module.exports = { register, handleSurveyText };
