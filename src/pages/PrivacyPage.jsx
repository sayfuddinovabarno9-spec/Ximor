import { useEffect } from 'react';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';

const EMAIL = 'nuriddinzamolitdinov@gmail.com';

// Describes what the site really does; update it when the data we keep or the services we use change.
const COPY = {
  uz: {
    title: 'Maxfiylik siyosati',
    updated: '2026-yil 28-dekabrda yangilangan',
    intro: "ChOUZ Team (chemolymp.uz) — kimyo forumi. Bu sahifada qanday ma'lumotlarni saqlashimiz va ulardan qanday foydalanishimiz yozilgan.",
    sections: [
      ["Qanday ma'lumotlarni saqlaymiz", [
        "Hisob: ism, username va email. Parol faqat xeshlangan ko'rinishda saqlanadi, uni o'qib bo'lmaydi.",
        "Profil: o'zingiz qo'shgan ma'lumotlar, masalan rasm, bio, joylashuv, sayt va qiziqishlar.",
        "Faoliyat: savollar, javoblar, rasmlar, ovozlar, saqlangan savollar, ball, shaxsiy xabarlar va saytga oxirgi kirgan vaqt.",
        "Texnik ma'lumotlar: xavfsizlik va urinishlar sonini cheklash uchun IP-manzil ishlatiladi. Hosting xizmatlari ham uni o'z jurnallariga yozishi mumkin.",
      ]],
      ['Google orqali kirish', [
        "Google bizga ismingiz, email manzilingiz va Google hisobingiz identifikatorini beradi. Ulardan faqat hisob yaratish va kirish uchun foydalanamiz.",
        "Google parolingiz, xatlaringiz, kontaktlaringiz va fayllaringizni ko'rmaymiz.",
      ]],
      ["Ma'lumotlar nima uchun kerak", [
        "Forum ishlashi, hisobingizga kirish, bildirishnomalar, parolni tiklash xatlari va saytni suiiste'moldan himoya qilish uchun.",
        "Ma'lumotlaringizni sotmaymiz va reklama uchun ishlatmaymiz.",
      ]],
      ["Kim ko'ra oladi", [
        "Hamma: ism, username, profil, ball, savol va javoblar.",
        "Emailingizni boshqa foydalanuvchilar ko'rmaydi, faqat o'zingiz va sayt administratorlari ko'radi.",
        "Shaxsiy xabarlar suhbat ishtirokchilariga ko'rinadi va serverimizda saqlanadi.",
        "Sayt quyidagi xizmatlar yordamida ishlaydi: Vercel va Railway (hosting va ma'lumotlar bazasi), Resend (xatlar), Google (kirish). Serverlar O'zbekistondan tashqarida joylashgan.",
      ]],
      ['Brauzerda saqlanadigan ma\'lumotlar', [
        "Brauzeringizda kirish holati, til va mavzu (yorug' yoki qorong'i) saqlanadi. Reklama yoki kuzatuv cookie'laridan foydalanmaymiz. Google tugmasi ko'rsatilganda Google o'z cookie'laridan foydalanishi mumkin.",
      ]],
      ["Ma'lumotlarni o'chirish", [
        "Ma'lumotlar hisobingiz mavjud bo'lguncha saqlanadi. Ularni olish, tuzatish yoki hisobni o'chirish uchun hisobingizga bog'langan emaildan bizga yozing.",
      ]],
    ],
    contact: 'Aloqa',
  },
  ru: {
    title: 'Политика конфиденциальности',
    updated: 'Обновлено 28 декабря 2026 года',
    intro: 'ChOUZ Team (chemolymp.uz) — форум по химии. Здесь описано, какие данные мы храним и как их используем.',
    sections: [
      ['Какие данные мы храним', [
        'Аккаунт: имя, имя пользователя и email. Пароль хранится только в виде хеша, прочитать его нельзя.',
        'Профиль: то, что вы добавили сами, например фото, описание, город, сайт и интересы.',
        'Активность: вопросы, ответы, изображения, голоса, сохранённые вопросы, баллы, личные сообщения и время последнего посещения.',
        'Технические данные: IP-адрес используется для безопасности и ограничения числа попыток. Хостинг-сервисы также могут записывать его в свои журналы.',
      ]],
      ['Вход через Google', [
        'Google передаёт нам ваше имя, email и идентификатор аккаунта Google. Мы используем их только для создания аккаунта и входа.',
        'Мы не видим ваш пароль Google, письма, контакты и файлы.',
      ]],
      ['Зачем нужны данные', [
        'Для работы форума, входа в аккаунт, уведомлений, писем для сброса пароля и защиты сайта от злоупотреблений.',
        'Мы не продаём ваши данные и не используем их для рекламы.',
      ]],
      ['Кто их видит', [
        'Все: имя, имя пользователя, профиль, баллы, вопросы и ответы.',
        'Ваш email не виден другим пользователям, его видите только вы и администраторы сайта.',
        'Личные сообщения видны участникам переписки и хранятся на нашем сервере.',
        'Сайт работает с помощью сервисов Vercel и Railway (хостинг и база данных), Resend (письма) и Google (вход). Их серверы находятся за пределами Узбекистана.',
      ]],
      ['Данные в браузере', [
        'В браузере хранятся вход в аккаунт, язык и тема (светлая или тёмная). Рекламные и отслеживающие cookie мы не используем. Когда показана кнопка Google, сам Google может использовать свои cookie.',
      ]],
      ['Удаление данных', [
        'Данные хранятся, пока существует ваш аккаунт. Чтобы получить их, исправить или удалить аккаунт, напишите нам с email, к которому он привязан.',
      ]],
    ],
    contact: 'Связь',
  },
  en: {
    title: 'Privacy policy',
    updated: 'Updated 28 December 2026',
    intro: 'ChOUZ Team (chemolymp.uz) is a chemistry forum. This page explains what data we keep and how we use it.',
    sections: [
      ['What we store', [
        'Account: your name, username and email. Your password is stored only as a hash, which cannot be read back.',
        'Profile: anything you add yourself, such as a photo, bio, location, website and interests.',
        'Activity: questions, answers, images, votes, saved questions, score, private messages and when you last visited.',
        'Technical data: your IP address is used for security and to limit repeated attempts. Our hosting services may also record it in their logs.',
      ]],
      ['Signing in with Google', [
        'Google gives us your name, email address and Google account identifier. We use them only to create your account and sign you in.',
        'We cannot see your Google password, emails, contacts or files.',
      ]],
      ['Why we need the data', [
        'To run the forum, sign you in, send notifications and password reset emails, and protect the site from abuse.',
        'We do not sell your data or use it for advertising.',
      ]],
      ['Who can see it', [
        'Everyone: your name, username, profile, score, questions and answers.',
        'Your email is not shown to other users. Only you and the site administrators can see it.',
        'Private messages are visible to the people in the conversation and are stored on our server.',
        'The site runs on Vercel and Railway (hosting and database), Resend (email) and Google (sign-in). Their servers are outside Uzbekistan.',
      ]],
      ['Data in your browser', [
        'Your browser keeps your sign-in, language and light or dark theme. We do not use advertising or tracking cookies. When the Google button is shown, Google may use its own cookies.',
      ]],
      ['Deleting your data', [
        'We keep your data while your account exists. To get a copy, correct it or delete your account, write to us from the email linked to the account.',
      ]],
    ],
    contact: 'Contact',
  },
};

export default function PrivacyPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const copy = COPY[language] || COPY.uz;

  useEffect(() => {
    const previous = document.title;
    document.title = `${copy.title} — ChOUZ Team`;
    return () => { document.title = previous; };
  }, [copy.title]);

  return (
    <Layout theme={theme} onThemeToggle={onThemeToggle}>
      <main className="privacy-page">
        <h1>{copy.title}</h1>
        <p className="privacy-page__date">{copy.updated}</p>
        <p>{copy.intro}</p>
        {copy.sections.map(([heading, items]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {items.map(item => <p key={item}>{item}</p>)}
          </section>
        ))}
        <section>
          <h2>{copy.contact}</h2>
          <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </section>
      </main>
    </Layout>
  );
}
