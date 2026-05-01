require('dotenv').config();
const { Telegraf, Scenes, session, Markup } = require('telegraf');
const fs = require('fs');
const path = require('path');

// `.env` fayldan ma'lumotlarni o'qiymiz
const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;

if (!BOT_TOKEN) {
    console.error("XATOLIK: BOT_TOKEN topilmadi. Iltimos .env faylni tekshiring.");
    process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Ma'lumotlar bazasi (db.json) bilan ishlash uchun funksiyalar
const dbPath = path.join(__dirname, 'db.json');

function readDb() {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return { users: [], ordersCount: 0 };
    }
}

function writeDb(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
}

// ==========================================
// WIZARD SCENE: Buyurtma berish jarayoni
// ==========================================

const orderWizard = new Scenes.WizardScene(
    'order-wizard',
    (ctx) => {
        ctx.reply("Buyurtma berish uchun quyidagi savollarga javob bering.\n\nIsmingiz nima?", Markup.removeKeyboard());
        return ctx.wizard.next();
    },
    (ctx) => {
        if (!ctx.message || !ctx.message.text) return ctx.reply("Iltimos, ismingizni matn ko'rinishida yozing.");
        ctx.wizard.state.name = ctx.message.text;
        ctx.reply("Telefon raqamingizni kiriting (masalan: +998901234567):");
        return ctx.wizard.next();
    },
    (ctx) => {
        if (!ctx.message || !ctx.message.text) return ctx.reply("Iltimos, telefon raqamingizni kiriting.");
        ctx.wizard.state.phone = ctx.message.text;
        ctx.reply("Qaysi xizmat kerak? (Telegram bot, Veb-sayt, SMM yoki boshqa):");
        return ctx.wizard.next();
    },
    (ctx) => {
        if (!ctx.message || !ctx.message.text) return ctx.reply("Iltimos, xizmat turini yozing.");
        ctx.wizard.state.service = ctx.message.text;
        ctx.reply("Qo'shimcha izoh bormi? (Agar yo'q bo'lsa, 'yoq' deb yozishingiz mumkin):");
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (!ctx.message || !ctx.message.text) return ctx.reply("Iltimos, izoh yozing.");
        ctx.wizard.state.comment = ctx.message.text;

        const orderData = ctx.wizard.state;
        
        // Adminga xabar yuborish
        if (ADMIN_CHAT_ID) {
            const adminMessage = `📦 <b>YANGI BUYURTMA</b>\n\n` +
                                 `👤 <b>Ism:</b> ${orderData.name}\n` +
                                 `📞 <b>Telefon:</b> ${orderData.phone}\n` +
                                 `🛠 <b>Xizmat:</b> ${orderData.service}\n` +
                                 `📝 <b>Izoh:</b> ${orderData.comment}\n` +
                                 `Username: @${ctx.from.username || "yo'q"}`;
            
            try {
                await bot.telegram.sendMessage(ADMIN_CHAT_ID, adminMessage, { parse_mode: 'HTML' });
            } catch (err) {
                console.error("Adminga xabar yuborishda xatolik:", err);
            }
        }

        // Statistikani yangilash
        const db = readDb();
        db.ordersCount += 1;
        writeDb(db);

        await ctx.reply("✅ Buyurtmangiz qabul qilindi! Tez orada aloqaga chiqamiz.", getMainMenu());
        return ctx.scene.leave();
    }
);

const stage = new Scenes.Stage([orderWizard]);
bot.use(session());
bot.use(stage.middleware());

// ==========================================
// ASOSIY MENYU VA KOMANDALAR
// ==========================================

function getMainMenu() {
    return Markup.keyboard([
        ['📦 Xizmatlarimiz', '💰 Narxlar'],
        ['📝 Buyurtma berish', '📞 Bog\'lanish'],
        ['❓ Savollar']
    ]).resize();
}

bot.start((ctx) => {
    const userId = ctx.from.id;
    const db = readDb();
    
    // Yangi foydalanuvchini ro'yxatga qo'shish
    if (!db.users.includes(userId)) {
        db.users.push(userId);
        writeDb(db);
    }

    ctx.reply(
        `Assalomu alaykum, ${ctx.from.first_name}! Sizning biznesingiz uchun IT xizmatlar ko'rsatamiz.\nQuyidagi menyudan kerakli bo'limni tanlang:`,
        getMainMenu()
    );
});

// Admin komandasi
bot.command('admin', (ctx) => {
    if (ctx.from.id.toString() !== ADMIN_CHAT_ID) {
        return ctx.reply("Siz admin emassiz.");
    }
    const db = readDb();
    ctx.reply(`📊 <b>STATISTIKA</b>\n\n👥 Jami bot foydalanuvchilari: ${db.users.length}\n📦 Jami buyurtmalar: ${db.ordersCount}`, { parse_mode: 'HTML' });
});

// ==========================================
// TUGMALAR REAKSIYALARI
// ==========================================

bot.hears('📦 Xizmatlarimiz', (ctx) => {
    ctx.reply(
        "Biz quyidagi xizmatlarni taqdim etamiz. Batafsil ma'lumot uchun tugmalarni bosing:",
        Markup.inlineKeyboard([
            [Markup.button.callback("🤖 Telegram bot yasash", "service_bot")],
            [Markup.button.callback("🌐 Veb-sayt yasash", "service_web")],
            [Markup.button.callback("📱 SMM xizmati", "service_smm")]
        ])
    );
});

bot.action('service_bot', (ctx) => {
    ctx.answerCbQuery();
    ctx.reply("🤖 <b>Telegram bot yasash</b>\n\nSizning biznesingiz uchun qulay va avtomatlashgan bot yasab beramiz. Savdo botlari, admin panellar, guruh boshqaruvi botlari.", { parse_mode: 'HTML' });
});

bot.action('service_web', (ctx) => {
    ctx.answerCbQuery();
    ctx.reply("🌐 <b>Veb-sayt yasash</b>\n\nZamonaviy, tez ishlaydigan va mijozlarni jalb qiladigan veb-sayt yasab beramiz. Landing page, korporativ saytlar va e-commerce.", { parse_mode: 'HTML' });
});

bot.action('service_smm', (ctx) => {
    ctx.answerCbQuery();
    ctx.reply("📱 <b>SMM xizmati</b>\n\nIjtimoiy tarmoqlarni boshqaramiz. Instagram, Telegram va boshqa platformalarda brendingizni rivojlantiramiz.", { parse_mode: 'HTML' });
});

bot.hears('💰 Narxlar', (ctx) => {
    ctx.reply(
        "Xizmatlarimiz narxlari:\n\n" +
        "🤖 Telegram bot: 200 dollardan\n" +
        "🌐 Veb-sayt: 300 dollardan\n" +
        "📱 SMM: oyiga 150 dollardan",
        Markup.inlineKeyboard([
            [Markup.button.callback("🛒 Bot uchun buyurtma berish", "order_btn")],
            [Markup.button.callback("🛒 Sayt uchun buyurtma berish", "order_btn")],
            [Markup.button.callback("🛒 SMM uchun buyurtma berish", "order_btn")]
        ])
    );
});

bot.action('order_btn', (ctx) => {
    ctx.answerCbQuery();
    ctx.scene.enter('order-wizard');
});

bot.hears('📝 Buyurtma berish', (ctx) => {
    ctx.scene.enter('order-wizard');
});

bot.hears('📞 Bog\'lanish', (ctx) => {
    ctx.reply(
        "Biz bilan bog'lanish uchun kontaktlar:\n\n" +
        "✈️ Telegram: @username\n" +
        "📞 Telefon: +998901234567\n" +
        "🕒 Ish vaqti: 09:00 — 18:00"
    );
});

bot.hears('❓ Savollar', (ctx) => {
    ctx.reply(
        "<b>Ko'p beriladigan savollar:</b>\n\n" +
        "❓ <i>Qancha vaqtda tayyor bo'ladi?</i>\n" +
        "💬 3 kundan 14 kungacha (loyihaga qarab).\n\n" +
        "❓ <i>To'lov qanday?</i>\n" +
        "💬 Yarmi oldindan, yarmi ish topshirilgandan keyin.\n\n" +
        "❓ <i>Kafolat bormi?</i>\n" +
        "💬 Ha, ish topshirilgandan keyin 30 kun bepul texnik xizmat ko'rsatamiz va xatoliklarni tuzatamiz.",
        { parse_mode: 'HTML' }
    );
});

// Botni ishga tushirish
bot.launch().then(() => {
    console.log("Bot ishga tushdi!");
});

// Xatoliklarni ushlab qolish va botni o'chirish uchun
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
