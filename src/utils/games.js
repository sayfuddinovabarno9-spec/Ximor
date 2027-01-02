import { PAIR_KEYS, today } from './flaskLab';
import { REACTIONS } from './dailyReactions';

// What this browser has reached in each game: [done, out of].
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const FOUND = 'lab_found';
export const foundReactions = () => { const list = read(FOUND); return Array.isArray(list) ? list.filter((key) => PAIR_KEYS.includes(key)) : []; };
export const saveFound = (list) => { try { localStorage.setItem(FOUND, JSON.stringify(list)); } catch { /* private mode */ } };
export const pairName = (a, b) => (PAIR_KEYS.includes(`${a}+${b}`) ? `${a}+${b}` : PAIR_KEYS.includes(`${b}+${a}`) ? `${b}+${a}` : null);

export function progressOf(id) {
  if (id === 'laboratoriya') return [foundReactions().length, PAIR_KEYS.length];
  if (id === 'kun') { const answers = read('kun_reaksiyasi')?.answers || {}; return [REACTIONS.filter((item) => answers[item.id] === item.answer).length, REACTIONS.length]; }
  if (id === 'alanga') return [Math.min(18, Number(read('alanga_best')) || 0), 18];
  if (id === 'molekula') return [Math.min(8, Number(read('molekula_best')) || 0), 8];
  return null;
}
export const dailyState = () => { const saved = read('kolba_day') || {}; return { day: today(), done: saved.day === today() && Boolean(saved.end), streak: saved.lastWin >= today() - 1 ? saved.streak || 0 : 0 }; };

export const GAMES = [
  { id: 'kolba', image: '/kolba/red-end.jpg', video: '/kolba/red.mp4' },
  { id: 'jang', image: '/kolba/rustgas-end.jpg', video: '/kolba/rustgas.mp4' },
  { id: 'laboratoriya', image: '/kolba/tealgas-end.jpg', video: '/kolba/tealgas.mp4' },
  { id: 'alanga', image: '/alanga/cu.jpg', video: '/alanga/cu.mp4' },
  { id: 'molekula', image: '/molekula.jpg' },
  { id: 'yorliqsiz', image: '/kolba/whiteblue-end.jpg', video: '/kolba/whiteblue.mp4' },
  { id: 'kun', image: '/kun/cu-end.jpg', video: '/kun/cu.mp4' },
];
export const GAMES_TEXT = {
  uz: {
    title: "Kimyo o'yinlari", nav: "O'yinlar", intro: "Reaksiyalarni yodlamang, o'zingiz sinab ko'ring.", all: 'Hammasi', play: "O'ynash", solved: 'Bugun topildi', streak: 'Ketma-ket kunlar', today: 'Bugungi kolba',
    jang: ['Sinf jangi', "Butun sinf bir vaqtda o'ynaydi. Kod bilan kiring."], alanga: ['Alanga rangi', 'Elementni alanga rangi va spektridan toping.'], molekula: ['Molekula shakli', "Molekulani 3D da yig'ing va shaklini toping."],
    kolba: ['Kolbada nima?', "Har kuni bitta noma'lum modda. Reaktiv qo'shib, uni toping."], yorliqsiz: ['Yorliqsiz kolbalar', "Kolbalarni faqat o'zaro aralashtirib, hammasini aniqlang."],
    laboratoriya: ['Laboratoriya', '19 modda, 71 reaksiya va 12 ta buyurtma.'], kun: ["Nima bo'ladi?", "O'n ikkita reaksiya: natijani oldindan ayting."],
  },
  ru: {
    title: 'Игры по химии', nav: 'Игры', intro: 'Не зубрите реакции, попробуйте их сами.', all: 'Все', play: 'Играть', solved: 'Сегодня разгадана', streak: 'Дней подряд', today: 'Колба дня',
    jang: ['Битва класса', 'Весь класс играет одновременно. Вход по коду.'], alanga: ['Цвет пламени', 'Узнайте элемент по цвету огня и спектру.'], molekula: ['Форма молекул', 'Собирайте молекулы в 3D и угадывайте их форму.'],
    kolba: ['Что в колбе?', 'Каждый день одно неизвестное вещество. Добавляйте реактивы и найдите его.'], yorliqsiz: ['Без этикеток', 'Смешивайте колбы только между собой и определите все.'],
    laboratoriya: ['Лаборатория', '19 веществ, 71 реакция и 12 заказов на точные граммы.'], kun: ['Что произойдёт?', 'Двенадцать реакций: угадайте результат заранее.'],
  },
  en: {
    title: 'Chemistry games', nav: 'Games', intro: 'Do not memorise reactions, try them yourself.', all: 'All', play: 'Play', solved: 'Solved today', streak: 'Days in a row', today: 'Flask of the day',
    jang: ['Class battle', 'The whole class plays at once. Join with a code.'], alanga: ['Flame test', 'Name the element by its flame and spectrum.'], molekula: ['Molecule shapes', 'Build molecules in 3D and name their shapes.'],
    kolba: ['What is in the flask?', 'One unknown substance every day. Add reagents and find it.'], yorliqsiz: ['Unlabelled flasks', 'Mix the flasks only with each other and identify them all.'],
    laboratoriya: ['Laboratory', '19 substances, 71 reactions and 12 orders to weigh out.'], kun: ['What will happen?', 'Twelve reactions: predict the result.'],
  },
};
