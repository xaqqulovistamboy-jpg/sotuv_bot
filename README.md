# Telegram Sotuv Manager Bot

Ushbu loyiha biznesingiz uchun Telegram bot yasash, Veb-sayt yaratish va SMM xizmatlarini sotishga mo'ljallangan Telegram bot hisoblanadi. 

Bot foydalanuvchilarga xizmatlarni ko'rsatadi, narxlar bilan tanishtiradi, ulardan buyurtma oladi va bevosita adminning Telegram raqamiga yuboradi.

## Ishga Tushirish Bo'yicha Qo'llanma

### 1-qadam: Kerakli dasturlarni o'rnatish
Sizning kompyuteringizda yoki serverda **Node.js** o'rnatilgan bo'lishi shart. Uni [nodejs.org](https://nodejs.org/) saytidan yuklab olib o'rnatishingiz mumkin.

### 2-qadam: Bot Token va Admin ID ni olish
1. Telegram'ga kiring va **@BotFather** ni qidiring. `/newbot` buyrug'i orqali yangi bot yarating. Jarayon oxirida sizga `HTTP API Token` beriladi.
2. O'zingizning hisobingizdan (admin) **@getmyid_bot** ga kiring va `/start` bosing. O'zingizning ID raqamingizni (faqat raqamlardan iborat) yozib oling.

### 3-qadam: Sozlamalarni kiritish
Loyiha ichidagi `.env.example` faylining nusxasini oling va uni `.env` deb nomlang. (Menda `.env` fayli tayyorlangan). Ichidagi ma'lumotlarni to'ldiring:
```
BOT_TOKEN=Sizning_Bot_Tokeningiz
ADMIN_CHAT_ID=Sizning_Telegram_ID_Raqamingiz
```

### 4-qadam: Kutubxonalarni o'rnatish
Terminalni yoki CMD (Buyruqlar satrini) loyiha papkasida oching va quyidagi buyruqni yozing:
```bash
npm install
```

### 5-qadam: Botni ishga tushirish
Hamma narsa tayyor bo'lgach, quyidagi buyruq orqali botni yoqasiz:
```bash
npm start
```
Terminalda "Bot ishga tushdi!" degan yozuv chiqishi kerak. Shundan keyin botingizga kirib `/start` ni bosishingiz mumkin.

## Xususiyatlar
- Foydalanuvchilar bilan ishlash menyusi
- Buyurtmalarni "Wizard" orqali bosqichma-bosqich qabul qilish
- Adminga bildirishnoma jo'natish
- Admin uchun jami statistika (qancha obunachi, qancha buyurtma bo'lgan) `/admin` buyrug'i orqali.
