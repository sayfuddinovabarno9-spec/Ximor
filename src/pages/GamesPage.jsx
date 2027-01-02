import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { today } from '../utils/flaskLab';
import '../flask-lab.css';

const TEXT = {
  uz: {
    title: "Kimyo o'yinlari", intro: "Reaksiyalarni yodlamang, o'zingiz sinab ko'ring.",
    jang: ['Sinf jangi', "Butun sinf bir vaqtda o'ynaydi. Kod bilan kiring, ro'yxatdan o'tish shart emas."],
    alanga: ['Alanga rangi', 'Tuz alangani qaysi rangga bo\'yaydi? Elementni toping.'],
    molekula: ['Molekula shakli', 'Molekulani 3D da aylantiring va shaklini toping.'],
    kolba: ['Kolbada nima?', "Har kuni bitta noma'lum modda. Reaktiv qo'shib, uni toping."], yorliqsiz: ['Yorliqsiz kolbalar', "Olimpiada masalasi: kolbalarni faqat o'zaro aralashtiring."],
    laboratoriya: ['Laboratoriya', 'Ikki moddani grammlari bilan aralashtiring.'], kun: ["Nima bo'ladi?", "O'n ikkita reaksiya: natijani oldindan ayting."],
  },
  ru: {
    title: 'Игры по химии', intro: 'Не зубрите реакции, попробуйте их сами.',
    jang: ['Битва класса', 'Весь класс играет одновременно. Вход по коду, без регистрации.'],
    alanga: ['Цвет пламени', 'Соль окрашивает огонь. Узнайте элемент по цвету и спектру.'],
    molekula: ['Форма молекул', 'Крутите молекулу в 3D и угадайте её форму.'],
    kolba: ['Что в колбе?', 'Каждый день одно неизвестное вещество. Добавляйте реактивы и найдите его.'], yorliqsiz: ['Без этикеток', 'Олимпиадная задача: смешивайте колбы только между собой.'],
    laboratoriya: ['Лаборатория', 'Смешайте два вещества и посчитайте граммы.'], kun: ['Что произойдёт?', 'Двенадцать реакций: угадайте результат заранее.'],
  },
  en: {
    title: 'Chemistry games', intro: 'Do not memorise reactions, try them yourself.',
    jang: ['Class battle', 'The whole class plays at once. Join with a code, no account needed.'],
    alanga: ['Flame test', 'A salt colours the fire. Name the element by its colour and spectrum.'],
    molekula: ['Molecule shapes', 'Turn the molecule in 3D and name its shape.'],
    kolba: ['What is in the flask?', 'One unknown substance every day. Add reagents and find it.'], yorliqsiz: ['Unlabelled flasks', 'An olympiad problem: mix the flasks only with each other.'],
    laboratoriya: ['Laboratory', 'Mix two substances and work out the grams.'], kun: ['What will happen?', 'Twelve reactions: predict the result.'],
  },
};
const GAMES = [['jang', '/kolba/rustgas-end.jpg'], ['alanga', '/alanga/cu.jpg'], ['molekula', '/molekula.jpg'], ['kolba', '/kolba/red-end.jpg'], ['yorliqsiz', '/kolba/whiteblue-end.jpg'], ['laboratoriya', '/kolba/tealgas-end.jpg'], ['kun', '/kun/cu-end.jpg']];

export default function GamesPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.uz;
  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);
  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="games">
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <div className="games-list">
          {GAMES.map(([id, image]) => (
            <Link className={id === 'jang' ? 'is-wide' : undefined} key={id} to={`/${id}`}>
              <img alt="" src={image} />
              <div><h2>{t[id][0]}{id === 'kolba' && <small>#{today()}</small>}</h2><p>{t[id][1]}</p></div>
            </Link>
          ))}
        </div>
      </main>
    </Layout>
  );
}
