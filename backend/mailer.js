// Sends email over Resend's HTTPS API (plain SMTP ports can be blocked on hosts like Railway).
const isConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

const COPY = {
  uz: {
    subject: 'Parolni tiklash — chemolymp.uz',
    text: "Yangi parol o'rnatish uchun havolani oching. Havola 1 soat amal qiladi va faqat bir marta ishlaydi.",
    button: "Yangi parol o'rnatish",
    ignore: "Agar buni siz so'ramagan bo'lsangiz, xatga e'tibor bermang — parolingiz o'zgarmaydi.",
  },
  ru: {
    subject: 'Сброс пароля — chemolymp.uz',
    text: 'Откройте ссылку, чтобы задать новый пароль. Она действует 1 час и срабатывает только один раз.',
    button: 'Задать новый пароль',
    ignore: 'Если вы этого не запрашивали, просто проигнорируйте письмо — пароль не изменится.',
  },
  en: {
    subject: 'Reset your password — chemolymp.uz',
    text: 'Open the link to set a new password. It is valid for 1 hour and works only once.',
    button: 'Set a new password',
    ignore: "If you didn't ask for this, ignore this email and your password will stay the same.",
  },
};

async function sendPasswordReset({ to, link, language }) {
  const copy = COPY[language] || COPY.uz;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: [to],
      subject: copy.subject,
      text: `${copy.text}\n\n${link}\n\n${copy.ignore}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1c1c1e;max-width:480px">
<p>${copy.text}</p>
<p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#3390ec;color:#fff;text-decoration:none;font-weight:bold">${copy.button}</a></p>
<p style="color:#707579;font-size:14px">${copy.ignore}</p></div>`,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

module.exports = { isConfigured, sendPasswordReset };
