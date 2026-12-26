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

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

// ====== الخطوة 1: التحقق من رمز الشحنة ======
app.post('/api/check', async (req, res) => {
  const { trackingNumber } = req.body || {};

  if (!trackingNumber || trackingNumber.trim() === '') {
    return res.status(400).json({ error: 'الرجاء إدخال رقم الشحنة' });
  }

  // أي رقم يُقبل حالياً (يمكنك لاحقاً تقييده بقائمة أرقام معينة)
  res.json({
    success: true,
    message: 'تم العثور على رمز الشحنة'
  });
});

// ====== الخطوة 2: استقبال بيانات العميل وإرسالها للبوت ======
app.post('/api/submit', async (req, res) => {
  const { trackingNumber, fullName, phone, governorate, contents } = req.body || {};

  if (!trackingNumber || !fullName || !phone || !governorate || !contents) {
    return res.status(400).json({ error: 'الرجاء تعبئة جميع الحقول' });
  }

  try {
    const message =
      `📦 *طلب معلومات شحنة جديد*\n\n` +
      `🔢 رقم الشحنة: \`${trackingNumber}\`\n\n` +
      `👤 الاسم الكامل: ${fullName}\n` +
      `📞 رقم الهاتف: ${phone}\n` +
      `🗺️ المحافظة: ${governorate}\n` +
      `📋 محتويات الشحنة: ${contents}\n\n` +
      `🕒 الوقت: ${new Date().toLocaleString('ar-SA')}`;

    await bot.sendMessage(CHAT_ID, message, { parse_mode: 'Markdown' });

    res.json({
      success: true,
      message: 'تم إرسال معلوماتك بنجاح! سيتم التواصل معك قريباً.'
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
