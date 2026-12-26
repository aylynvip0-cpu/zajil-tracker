const express = require('express');
const cors = require('cors');
const path = require('path');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const BOT_TOKEN = '9176622302:AAFPoI49Q1qEg4x4AIw_VNjUay41mi1siaA';
const CHAT_ID   = '9287088797';

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
bot.on('polling_error', (err) => console.error('Polling error:', err.message));

// ====== الإشعار الأول: عند إدخال رقم الشحنة ======
app.post('/api/check', async (req, res) => {
  const { trackingNumber } = req.body || {};

  if (!trackingNumber || trackingNumber.trim() === '') {
    return res.status(400).json({ error: 'الرجاء إدخال رقم الشحنة' });
  }

  try {
    const message =
      `🔔 *إشعار جديد: فحص شحنة*\n\n` +
      `📦 تم إدخال رمز شحنة جديد\n` +
      `🔢 رقم الشحنة: \`${trackingNumber}\`\n` +
      `🕒 الوقت: ${new Date().toLocaleString('ar-SA')}\n\n` +
      `⏳ بانتظار بيانات العميل...`;

    await bot.sendMessage(CHAT_ID, message, { parse_mode: 'Markdown' });
  } catch (err) {
    console.error('خطأ في إرسال إشعار الفحص:', err.message);
  }

  res.json({
    success: true,
    message: 'تم العثور على رمز الشحنة'
  });
});

// ====== الإشعار الثاني: عند إرسال بيانات العميل ======
app.post('/api/submit', async (req, res) => {
  const { trackingNumber, fullName, phone, region, contents, notes } = req.body || {};

  if (!trackingNumber || !fullName || !phone || !region || !contents) {
    return res.status(400).json({ error: 'الرجاء تعبئة جميع الحقول المطلوبة' });
  }

  try {
    const message =
      `✅ *إشعار جديد: معلومات مكتملة*\n\n` +
      `🔢 رقم الشحنة: \`${trackingNumber}\`\n\n` +
      `👤 الاسم الكامل: ${fullName}\n` +
      `📞 رقم الهاتف: ${phone}\n` +
      `🗺️ المنطقة: ${region}\n` +
      `📋 محتويات الشحنة: ${contents}\n` +
      (notes ? `📝 ملاحظات: ${notes}\n` : `📝 ملاحظات: لا يوجد\n`) +
      `\n🕒 الوقت: ${new Date().toLocaleString('ar-SA')}`;

    await bot.sendMessage(CHAT_ID, message, { parse_mode: 'Markdown' });

    res.json({
      success: true,
      message: 'تم إرسال معلوماتك بنجاح'
    });
  } catch (err) {
    console.error('خطأ في الإرسال:', err.message);
    res.status(500).json({ error: 'حدث خطأ، حاول مرة أخرى' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ السيرفر يعمل على المنفذ ${PORT}`);
});
