// ==========================================
//  Admin Panel — Telegram ichida (PostgreSQL async)
// ==========================================
const { Markup } = require('telegraf');
const config = require('../../config');
const customersDb = require('../../db/queries/customers');
const eventsDb = require('../../db/queries/events');
const ordersDb = require('../../db/queries/orders');
const { now, formatDate, daysUntil } = require('../../utils/date');
const logger = require('../../utils/logger');

/**
 * Admin tekshiruvi
 */
async function isAdmin(ctx) {
    const telegramId = String(ctx.from.id);
    if (telegramId === String(config.bot.adminChatId)) return true;

    const customer = await customersDb.findByTelegramId(telegramId);
    return customer && customer.is_admin === 1;
}

function register(bot) {

    // ==========================================
    //  /admin — Asosiy admin menyu
    // ==========================================
    bot.command('admin', async (ctx) => {
        if (!(await isAdmin(ctx))) {
            await customersDb.updateState(ctx.from.id, 'admin_auth');
            return ctx.reply('🔑 Admin paneliga kirish uchun parolni kiriting:');
        }
        sendAdminMenu(ctx);
    });

    // ---- Admin asosiy menyu ----
    bot.action('admin_menu', async (ctx) => {
        if (!(await isAdmin(ctx))) return ctx.answerCbQuery('⛔ Ruxsat yo\'q');
        ctx.answerCbQuery();
        sendAdminMenu(ctx, true);
    });

    // ==========================================
    //  📊 STATISTIKA
    // ==========================================
    bot.action('admin_stats', async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const totalCustomers = await customersDb.count();
        const totalEvents = await eventsDb.count();
        const totalOrders = await ordersDb.count();
        const revenue = await ordersDb.totalRevenue();

        const text = [
            `📊 *STATISTIKA*`,
            `━━━━━━━━━━━━━━━━━━━━`,
            '',
            `👥 Jami mijozlar: *${totalCustomers}* ta`,
            `📅 Saqlangan sanalar: *${totalEvents}* ta`,
            `📦 Buyurtmalar: *${totalOrders}* ta`,
            `💰 Jami daromad: *${revenue.toLocaleString()}* so'm`,
            '',
            `━━━━━━━━━━━━━━━━━━━━`,
            `🕐 ${now().format('DD.MM.YYYY HH:mm')}`,
        ].join('\n');

        editOrSend(ctx, text, backButton());
    });

    // ==========================================
    //  👥 MIJOZLAR RO'YXATI
    // ==========================================
    bot.action('admin_customers', async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const customers = await customersDb.findAll();

        if (!customers.length) {
            return editOrSend(ctx, '👥 Hali mijozlar yo\'q.', backButton());
        }

        const lines = [];
        for (const c of customers.slice(0, 20)) {
            const events = await eventsDb.findByCustomerId(c.id);
            const phone = c.phone || 'tel yo\'q';
            lines.push(`${lines.length + 1}. *${c.first_name}* — ${phone} — 📅 ${events.length} ta sana`);
        }

        const text = [
            `👥 *MIJOZLAR* (${customers.length} ta)`,
            `━━━━━━━━━━━━━━━━━━━━`,
            '',
            ...lines,
            '',
            customers.length > 20 ? `_...va yana ${customers.length - 20} ta_` : '',
        ].join('\n');

        const buttons = Markup.inlineKeyboard([
            ...customers.slice(0, 10).map(c => [
                Markup.button.callback(
                    `👤 ${c.first_name} ${c.phone ? '📞' : ''}`,
                    `admin_customer_${c.id}`
                )
            ]),
            [Markup.button.callback('🔙 Ortga', 'admin_menu')],
        ]);

        editOrSend(ctx, text, buttons);
    });

    // ---- Bitta mijoz tafsiloti ----
    bot.action(/^admin_customer_(\d+)$/, async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const customerId = parseInt(ctx.match[1]);
        const customer = await customersDb.findById(customerId);
        if (!customer) return editOrSend(ctx, '❌ Mijoz topilmadi.', backButton());

        const events = await eventsDb.findByCustomerId(customerId);
        const orders = await ordersDb.findByCustomerId(customerId);

        const eventLines = events.length
            ? events.map(e => {
                const relLabel = config.relations.find(r => r.key === e.relation)?.label || e.relation;
                const days = daysUntil(e.date);
                const daysText = days === 0 ? '🔴 BUGUN!' : days <= 7 ? `⚠️ ${days} kun qoldi` : `${days} kun`;
                return `  📅 ${relLabel} — ${e.person_name} — ${formatDate(e.date)} (${daysText})`;
            })
            : ['  _Sanalar yo\'q_'];

        const text = [
            `👤 *MIJOZ TAFSILOTI*`,
            `━━━━━━━━━━━━━━━━━━━━`,
            '',
            `👤 Ism: *${customer.first_name}*`,
            `📞 Telefon: ${customer.phone || '_kiritilmagan_'}`,
            `📱 Instagram: ${customer.instagram || '_kiritilmagan_'}`,
            `🆔 Telegram ID: \`${customer.telegram_id}\``,
            `📆 Ro'yxatdan o'tgan: ${customer.registered_at || '—'}`,
            '',
            `📅 *Sanalar (${events.length}):*`,
            ...eventLines,
            '',
            `📦 *Buyurtmalar:* ${orders.length} ta`,
        ].join('\n');

        const buttons = Markup.inlineKeyboard([
            [Markup.button.callback('💬 Xabar yuborish', `admin_msg_${customer.telegram_id}`)],
            [Markup.button.callback('🔙 Mijozlar', 'admin_customers')],
            [Markup.button.callback('🏠 Bosh menyu', 'admin_menu')],
        ]);

        editOrSend(ctx, text, buttons);
    });

    // ---- Mijozga xabar yuborish ----
    bot.action(/^admin_msg_(\d+)$/, async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const telegramId = ctx.match[1];
        await customersDb.updateState(ctx.from.id, `admin_msg_${telegramId}`);

        editOrSend(ctx,
            `💬 *Xabar yuborish*\n\nMijoz ID: \`${telegramId}\`\n\nYubormoqchi bo'lgan xabaringizni yozing:`,
            Markup.inlineKeyboard([
                [Markup.button.callback('❌ Bekor qilish', 'admin_customers')],
            ])
        );
    });

    // ==========================================
    //  📅 YAQINLASHAYOTGAN SANALAR
    // ==========================================
    bot.action('admin_upcoming', async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const allEvents = await eventsDb.findAll();

        const upcoming = allEvents
            .map(e => ({
                ...e,
                daysLeft: daysUntil(e.date),
            }))
            .filter(e => e.daysLeft >= 0 && e.daysLeft <= 30)
            .sort((a, b) => a.daysLeft - b.daysLeft);

        if (!upcoming.length) {
            return editOrSend(ctx,
                '📅 Yaqin 30 kun ichida sanalar yo\'q.',
                backButton()
            );
        }

        const lines = upcoming.map(e => {
            const relLabel = config.relations.find(r => r.key === e.relation)?.label || e.relation;
            let icon = '📅';
            if (e.daysLeft === 0) icon = '🔴';
            else if (e.daysLeft <= 3) icon = '🟠';
            else if (e.daysLeft <= 7) icon = '🟡';

            return `${icon} *${e.daysLeft} kun* — ${e.first_name} → ${relLabel} (${e.person_name}) — ${formatDate(e.date)}`;
        });

        const text = [
            `📅 *YAQINLASHAYOTGAN SANALAR*`,
            `━━━━━━━━━━━━━━━━━━━━`,
            '',
            '🔴 Bugun  🟠 3 kun  🟡 7 kun  📅 30 kun',
            '',
            ...lines,
        ].join('\n');

        editOrSend(ctx, text, backButton());
    });

    // ==========================================
    //  📦 BUYURTMALAR
    // ==========================================
    bot.action('admin_orders', async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        const recent = await ordersDb.findRecent(15);

        if (!recent.length) {
            return editOrSend(ctx, '📦 Hali buyurtmalar yo\'q.', backButton());
        }

        const statusIcons = {
            'pending': '⏳',
            'paid': '💳',
            'preparing': '🌹',
            'delivering': '🚗',
            'delivered': '✔️',
            'cancelled': '❌',
        };

        const lines = recent.map(o => {
            const icon = statusIcons[o.status] || '📦';
            return `${icon} #${o.id} — ${o.first_name} — ${o.amount.toLocaleString()} so'm — ${o.status}`;
        });

        const text = [
            `📦 *BUYURTMALAR* (oxirgi 15 ta)`,
            `━━━━━━━━━━━━━━━━━━━━`,
            '',
            ...lines,
        ].join('\n');

        editOrSend(ctx, text, backButton());
    });

    // ==========================================
    //  📢 OMMAVIY XABAR
    // ==========================================
    bot.action('admin_broadcast', async (ctx) => {
        if (!(await isAdmin(ctx))) return;
        ctx.answerCbQuery();

        await customersDb.updateState(ctx.from.id, 'admin_broadcast');

        const total = await customersDb.count();

        editOrSend(ctx, [
            `📢 *OMMAVIY XABAR*`,
            '',
            `Barcha *${total}* ta mijozga xabar yuboriladi.`,
            '',
            `Yubormoqchi bo'lgan xabaringizni yozing:`,
        ].join('\n'),
            Markup.inlineKeyboard([
                [Markup.button.callback('❌ Bekor qilish', 'admin_menu')],
            ])
        );
    });

    // ==========================================
    //  /sanalar — Har bir mijoz o'z sanalarini ko'rishi
    // ==========================================
    bot.command('sanalar', async (ctx) => {
        const customer = await customersDb.findByTelegramId(ctx.from.id);
        if (!customer) {
            return ctx.reply('Avval /start buyrug\'ini yuboring.');
        }

        const events = await eventsDb.findByCustomerId(customer.id);
        if (!events.length) {
            return ctx.reply(
                '📅 Sizda hali saqlangan sanalar yo\'q.\n\nSanalar qo\'shish uchun "📋 Mening sanalarim" tugmasini bosing.'
            );
        }

        const lines = events.map((e, i) => {
            const relLabel = config.relations.find(r => r.key === e.relation)?.label || e.relation;
            const days = daysUntil(e.date);
            const daysText = days === 0 ? '🔴 Bugun!' : `${days} kun qoldi`;
            return `${i + 1}. ${relLabel} — *${e.person_name}* — 📅 ${formatDate(e.date)} (${daysText})`;
        });

        ctx.reply([
            `📅 *Sizning sanalaringiz:*`,
            '',
            ...lines,
            '',
            'Yangi sana qo\'shish uchun "📋 Mening sanalarim" tugmasini bosing.',
        ].join('\n'), { parse_mode: 'Markdown' });
    });
}

// ==========================================
//  Admin matn handler (broadcast va msg uchun)
// ==========================================
async function handleAdminText(ctx) {
    const telegramId = ctx.from.id;
    const customer = await customersDb.findByTelegramId(telegramId);
    if (!customer || !customer.state) return false;

    // ---- Parol tekshiruvi ----
    if (customer.state === 'admin_auth') {
        const password = ctx.message.text;
        if (password === config.bot.adminPassword) {
            await customersDb.setAdmin(telegramId, 1);
            await customersDb.updateState(telegramId, 'done');
            ctx.reply('✅ Parol to\'g\'ri! Siz admin etib belgilandingiz.');
            sendAdminMenu(ctx);
        } else {
            await customersDb.updateState(telegramId, 'new');
            ctx.reply('❌ Noto\'g\'ri parol. Urinish bekor qilindi.');
        }
        return true;
    }

    // Faqat adminlar pastdagi holatlarga kirishi mumkin
    if (!(await isAdmin(ctx))) return false;

    // ---- Ommaviy xabar ----
    if (customer.state === 'admin_broadcast') {
        const message = ctx.message.text;
        const customers = await customersDb.findAll();

        let sent = 0;
        let failed = 0;

        ctx.reply(`📢 Xabar yuborilmoqda... (${customers.length} ta mijoz)`);

        for (const c of customers) {
            try {
                await ctx.telegram.sendMessage(c.telegram_id, [
                    `📢 *${config.shop.name}*`,
                    '',
                    message,
                ].join('\n'), { parse_mode: 'Markdown' });
                sent++;
            } catch (e) {
                failed++;
            }
        }

        await customersDb.updateState(telegramId, 'done');

        ctx.reply([
            `✅ Xabar yuborildi!`,
            '',
            `📨 Yuborildi: ${sent}`,
            `❌ Xatolik: ${failed}`,
        ].join('\n'));

        logger.info(`📢 Broadcast: ${sent} sent, ${failed} failed`);
        return true;
    }

    // ---- Bitta mijozga xabar ----
    if (customer.state.startsWith('admin_msg_')) {
        const targetId = customer.state.replace('admin_msg_', '');
        const message = ctx.message.text;

        try {
            await ctx.telegram.sendMessage(targetId, [
                `💬 *${config.shop.name}* dan xabar:`,
                '',
                message,
            ].join('\n'), { parse_mode: 'Markdown' });

            ctx.reply(`✅ Xabar yuborildi! (ID: ${targetId})`);
        } catch (e) {
            ctx.reply(`❌ Xabar yuborilmadi: ${e.message}`);
        }

        await customersDb.updateState(telegramId, 'done');
        return true;
    }

    return false;
}

// ==========================================
//  Yordamchi funksiyalar
// ==========================================
function sendAdminMenu(ctx, edit = false) {
    const text = [
        `🔧 *${config.shop.name} — ADMIN PANEL*`,
        `━━━━━━━━━━━━━━━━━━━━`,
        '',
        'Quyidagi bo\'limlardan birini tanlang:',
    ].join('\n');

    const buttons = Markup.inlineKeyboard([
        [Markup.button.callback('📊 Statistika', 'admin_stats')],
        [Markup.button.callback('👥 Mijozlar', 'admin_customers')],
        [Markup.button.callback('📅 Yaqin sanalar', 'admin_upcoming')],
        [Markup.button.callback('📦 Buyurtmalar', 'admin_orders')],
        [Markup.button.callback('📢 Ommaviy xabar', 'admin_broadcast')],
    ]);

    if (edit) {
        editOrSend(ctx, text, buttons);
    } else {
        ctx.reply(text, { parse_mode: 'Markdown', ...buttons });
    }
}

function backButton() {
    return Markup.inlineKeyboard([
        [Markup.button.callback('🔙 Ortga', 'admin_menu')],
    ]);
}

function editOrSend(ctx, text, markup) {
    try {
        ctx.editMessageText(text, { parse_mode: 'Markdown', ...markup });
    } catch {
        ctx.reply(text, { parse_mode: 'Markdown', ...markup });
    }
}

module.exports = { register, handleAdminText };
