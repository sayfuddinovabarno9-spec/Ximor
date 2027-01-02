// "What is in the flask?": 12 dilute solutions poured together in equal portions.
// PAIRS lists every pair that reacts; any other pair shows no change.
// HCl + NaOH does react, but nothing can be seen.
export const SOLUTIONS = [
  { id: 'HCl', name: { uz: 'xlorid kislota', ru: 'соляная кислота', en: 'hydrochloric acid' } },
  { id: 'NaOH', name: { uz: 'natriy gidroksid', ru: 'гидроксид натрия', en: 'sodium hydroxide' } },
  { id: 'Na2CO3', name: { uz: 'natriy karbonat', ru: 'карбонат натрия', en: 'sodium carbonate' } },
  { id: 'Na2SO4', name: { uz: 'natriy sulfat', ru: 'сульфат натрия', en: 'sodium sulfate' } },
  { id: 'NaCl', name: { uz: 'natriy xlorid', ru: 'хлорид натрия', en: 'sodium chloride' } },
  { id: 'KI', name: { uz: 'kaliy yodid', ru: 'иодид калия', en: 'potassium iodide' } },
  { id: 'KSCN', name: { uz: 'kaliy rodanid', ru: 'роданид калия', en: 'potassium thiocyanate' } },
  { id: 'BaCl2', name: { uz: 'bariy xlorid', ru: 'хлорид бария', en: 'barium chloride' } },
  { id: 'AlCl3', name: { uz: 'alyuminiy xlorid', ru: 'хлорид алюминия', en: 'aluminium chloride' } },
  { id: 'AgNO3', name: { uz: 'kumush nitrat', ru: 'нитрат серебра', en: 'silver nitrate' } },
  { id: 'CuSO4', name: { uz: 'mis(II) sulfat', ru: 'сульфат меди(II)', en: 'copper(II) sulfate' }, coloured: 'bluetint' },
  { id: 'FeCl3', name: { uz: 'temir(III) xlorid', ru: 'хлорид железа(III)', en: 'iron(III) chloride' }, coloured: 'yellowtint' },
];
// The two coloured solutions would give themselves away, so only colourless ones are hidden.
export const HIDDEN = SOLUTIONS.filter((item) => !item.coloured).map((item) => item.id);

const PAIRS = {
  'HCl+NaOH': ['clear', 'NaOH + HCl = NaCl + H2O'],
  'HCl+Na2CO3': ['gas', 'Na2CO3 + 2HCl = 2NaCl + H2O + CO2↑'],
  'HCl+AgNO3': ['white', 'AgNO3 + HCl = AgCl↓ + HNO3'],
  'NaOH+AlCl3': ['white', 'AlCl3 + 3NaOH = Al(OH)3↓ + 3NaCl'],
  'NaOH+AgNO3': ['brown', '2AgNO3 + 2NaOH = Ag2O↓ + 2NaNO3 + H2O'],
  'NaOH+CuSO4': ['blue', 'CuSO4 + 2NaOH = Cu(OH)2↓ + Na2SO4'],
  'NaOH+FeCl3': ['rust', 'FeCl3 + 3NaOH = Fe(OH)3↓ + 3NaCl'],
  'Na2CO3+BaCl2': ['white', 'BaCl2 + Na2CO3 = BaCO3↓ + 2NaCl'],
  'Na2CO3+AlCl3': ['whitegas', '2AlCl3 + 3Na2CO3 + 3H2O = 2Al(OH)3↓ + 3CO2↑ + 6NaCl'],
  'Na2CO3+AgNO3': ['pale', '2AgNO3 + Na2CO3 = Ag2CO3↓ + 2NaNO3'],
  'Na2CO3+CuSO4': ['tealgas', '2CuSO4 + 2Na2CO3 + H2O = (CuOH)2CO3↓ + CO2↑ + 2Na2SO4'],
  'Na2CO3+FeCl3': ['rustgas', '2FeCl3 + 3Na2CO3 + 3H2O = 2Fe(OH)3↓ + 3CO2↑ + 6NaCl'],
  'Na2SO4+BaCl2': ['white', 'BaCl2 + Na2SO4 = BaSO4↓ + 2NaCl'],
  'NaCl+AgNO3': ['white', 'AgNO3 + NaCl = AgCl↓ + NaNO3'],
  'KI+AgNO3': ['yellow', 'AgNO3 + KI = AgI↓ + KNO3'],
  'KI+CuSO4': ['cui', '2CuSO4 + 4KI = 2CuI↓ + I2 + 2K2SO4'],
  'KI+FeCl3': ['iodine', '2FeCl3 + 2KI = 2FeCl2 + I2 + 2KCl'],
  'KSCN+AgNO3': ['white', 'AgNO3 + KSCN = AgSCN↓ + KNO3'],
  'KSCN+CuSO4': ['black', 'CuSO4 + 2KSCN = Cu(SCN)2↓ + K2SO4'],
  'KSCN+FeCl3': ['red', 'FeCl3 + 3KSCN = Fe(SCN)3 + 3KCl'],
  'BaCl2+AgNO3': ['white', '2AgNO3 + BaCl2 = 2AgCl↓ + Ba(NO3)2'],
  'BaCl2+CuSO4': ['whiteblue', 'BaCl2 + CuSO4 = BaSO4↓ + CuCl2'],
  'AlCl3+AgNO3': ['white', '3AgNO3 + AlCl3 = 3AgCl↓ + Al(NO3)3'],
  'AgNO3+FeCl3': ['whiteyellow', '3AgNO3 + FeCl3 = 3AgCl↓ + Fe(NO3)3'],
};

export const EFFECTS = {
  clear: { uz: "ko'rinadigan o'zgarish yo'q", ru: 'видимых изменений нет', en: 'no visible change' },
  bluetint: { uz: "o'zgarish yo'q, faqat havorang tus", ru: 'реакции нет, только голубой оттенок', en: 'no reaction, only a blue tint' },
  yellowtint: { uz: "o'zgarish yo'q, faqat sariq tus", ru: 'реакции нет, только жёлтый оттенок', en: 'no reaction, only a yellow tint' },
  gas: { uz: 'gaz pufakchalari', ru: 'пузырьки газа', en: 'gas bubbles' },
  white: { uz: "oq cho'kma", ru: 'белый осадок', en: 'white solid' },
  yellow: { uz: "sariq cho'kma", ru: 'жёлтый осадок', en: 'yellow solid' },
  pale: { uz: "och sariq cho'kma", ru: 'бледно-жёлтый осадок', en: 'pale yellow solid' },
  brown: { uz: "to'q jigarrang cho'kma", ru: 'тёмно-бурый осадок', en: 'dark brown solid' },
  blue: { uz: "havorang cho'kma", ru: 'голубой осадок', en: 'blue solid' },
  rust: { uz: "qizg'ish-qo'ng'ir cho'kma", ru: 'ржаво-бурый осадок', en: 'rust-brown solid' },
  black: { uz: "qora cho'kma", ru: 'чёрный осадок', en: 'black solid' },
  whiteblue: { uz: "havorang eritmada oq cho'kma", ru: 'белый осадок в голубом растворе', en: 'white solid in a blue solution' },
  whiteyellow: { uz: "sariq eritmada oq cho'kma", ru: 'белый осадок в жёлтом растворе', en: 'white solid in a yellow solution' },
  cui: { uz: "jigarrang eritma va och cho'kma", ru: 'бурый раствор и светлый осадок', en: 'brown solution and a pale solid' },
  iodine: { uz: "eritma qo'ng'ir tusga kirdi", ru: 'раствор побурел', en: 'the solution turned brown' },
  red: { uz: 'eritma qon kabi qizardi', ru: 'раствор стал кроваво-красным', en: 'the solution turned blood red' },
  whitegas: { uz: "oq cho'kma va gaz", ru: 'белый осадок и газ', en: 'white solid and gas' },
  tealgas: { uz: "yashil-havorang cho'kma va gaz", ru: 'сине-зелёный осадок и газ', en: 'blue-green solid and gas' },
  rustgas: { uz: "qizg'ish-qo'ng'ir cho'kma va gaz", ru: 'ржаво-бурый осадок и газ', en: 'rust-brown solid and gas' },
};
export const SWATCH = {
  clear: '#eef1f5', bluetint: '#bfe0f2', yellowtint: '#f3d67c', gas: '#eef1f5', white: '#ffffff', yellow: '#efcb45', pale: '#efe3a6', brown: '#4a2f20',
  blue: '#58a9dd', rust: '#a84f1d', black: '#26262a', whiteblue: '#ffffff', whiteyellow: '#ffffff', cui: '#b9803f', iodine: '#8a4310', red: '#b3160f',
  whitegas: '#ffffff', tealgas: '#4fb0ab', rustgas: '#a84f1d',
};

export function mix(hidden, added) {
  const pair = PAIRS[`${hidden}+${added}`] || PAIRS[`${added}+${hidden}`];
  if (pair) return { effect: pair[0], equation: pair[1] };
  return { effect: SOLUTIONS.find((item) => item.id === added).coloured || 'clear', equation: null };
}
// Which hidden solutions still agree with everything that has been seen.
export const fits = (tests) => HIDDEN.filter((id) => tests.every((test) => mix(id, test.added).effect === test.effect));
export const PAIR_KEYS = Object.keys(PAIRS);

export const LAB_TEXT = {
  uz: {
    title: 'Kolbada nima?', intro: "Kolbada rangsiz eritma bor. Reaktiv qo'shing, natijani kuzating va moddani toping.", add: "Nima qo'shamiz?", tests: 'Sinovlar', watching: 'Kuzating…',
    guess: 'Javob berish', which: 'Kolbada qaysi modda?', back: 'Yana sinab ko\'rish', right: 'Topdingiz', wrong: 'Bu emas', was: 'Kolbada edi:', used: 'Sinovlar soni', best: 'Eng yaxshi natija',
    again: 'Yangi kolba', show: 'Javobni ko\'rsatish', shown: 'Javob', none: 'reaksiya ketmaydi', penalty: "Noto'g'ri javob bitta sinov hisoblanadi.", note: 'Har safar kolbaga yangi namuna olinadi.',
    daily: 'Kun kolbasi', free: 'Mashq', tomorrow: 'Yangi kolba yarim tunda (Toshkent vaqti)', streak: 'Ketma-ket kunlar', share: "Do'stlarga yuborish", copied: 'Nusxalandi', train: 'Mashq qilish', shareText: 'Sinovlar', shareLost: 'Javob topilmadi',
    missed: 'Kuzatuvlaringiz bu moddaga mos kelmaydi.', unsure: 'Mos keladi, lekin kolbada boshqa modda.',
  },
  ru: {
    title: 'Что в колбе?', intro: 'В колбе бесцветный раствор. Добавляйте реактивы, смотрите, что происходит, и угадайте вещество.', add: 'Что добавим?', tests: 'Пробы', watching: 'Смотрите…',
    guess: 'Назвать вещество', which: 'Какое вещество в колбе?', back: 'Ещё проба', right: 'Верно', wrong: 'Не оно', was: 'В колбе было:', used: 'Проб', best: 'Лучший результат',
    again: 'Новая колба', show: 'Показать ответ', shown: 'Ответ', none: 'реакции нет', penalty: 'Неверный ответ считается за одну пробу.', note: 'Для каждой пробы берём новую порцию раствора.',
    daily: 'Колба дня', free: 'Тренировка', tomorrow: 'Новая колба в полночь по Ташкенту', streak: 'Дней подряд', share: 'Отправить друзьям', copied: 'Скопировано', train: 'Потренироваться', shareText: 'Проб', shareLost: 'Ответ не найден',
    missed: 'Это вещество не подходит к вашим наблюдениям.', unsure: 'К наблюдениям подходит, но в колбе другое.',
  },
  en: {
    title: 'What is in the flask?', intro: 'The flask holds a colourless solution. Add reagents, watch what happens and name the substance.', add: 'What shall we add?', tests: 'Tests', watching: 'Watch…',
    guess: 'Name the substance', which: 'Which substance is in the flask?', back: 'One more test', right: 'Correct', wrong: 'Not this one', was: 'In the flask:', used: 'Tests used', best: 'Best result',
    again: 'New flask', show: 'Show the answer', shown: 'Answer', none: 'no reaction', penalty: 'A wrong answer counts as one test.', note: 'Every test uses a fresh portion of the solution.',
    daily: 'Flask of the day', free: 'Practice', tomorrow: 'New flask at midnight, Tashkent time', streak: 'Days in a row', share: 'Send to friends', copied: 'Copied', train: 'Practise', shareText: 'Tests', shareLost: 'Not solved',
    missed: 'This one does not match what you saw.', unsure: 'It matches what you saw, but the flask holds another one.',
  },
};

// What two solutions look like together, whichever one is added.
export function mixAny(a, b) {
  const one = mix(a, b);
  const two = mix(b, a);
  return one.equation || one.effect !== 'clear' ? one : two;
}
// ↓ a solid forms, ↑ gas comes off.
export const SIGN = {
  gas: '↑', white: '↓', yellow: '↓', pale: '↓', brown: '↓', blue: '↓', rust: '↓', black: '↓', whiteblue: '↓', whiteyellow: '↓', cui: '↓',
  whitegas: '↓↑', tealgas: '↓↑', rustgas: '↓↑',
};

// Squares for the message sent to friends: colours only, so nothing is given away.
export const SQUARE = {
  clear: '▫️', bluetint: '🔹', yellowtint: '🔸', gas: '🫧', white: '⬜', yellow: '🟨', pale: '🟨', brown: '🟫', blue: '🟦', rust: '🟧', black: '⬛',
  whiteblue: '⬜', whiteyellow: '⬜', cui: '🟫', iodine: '🟫', red: '🟥', whitegas: '⬜', tealgas: '🟩', rustgas: '🟧',
};

// --- Flask of the day: the same one for everybody, changing at midnight in Tashkent.
const DAY = 86400000;
const FIRST_DAY = Date.UTC(2027, 0, 3) / DAY; // flask no. 1
export const today = (now = Date.now()) => Math.floor((now + 5 * 3600000) / DAY) - FIRST_DAY + 1;
const random = (seed) => {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
const shuffled = (list, next) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
// Every ten days all ten substances come up once, and none comes up two days running.
export function dailyFlask(day) {
  const size = HIDDEN.length;
  let list = [];
  for (let index = 0; index <= Math.floor((day - 1) / size); index += 1) {
    const next = shuffled(HIDDEN, random(index + 11));
    if (next[0] === list.at(-1)) next.push(next.shift());
    list = next;
  }
  return list[(day - 1) % size];
}

// --- Unlabelled flasks: a set is fair only if the mixtures allow exactly one answer.
const isColoured = (id) => Boolean(SOLUTIONS.find((item) => item.id === id).coloured);
export function answersFor(flasks) {
  const found = [];
  const place = (order) => {
    const at = order.length;
    if (at === flasks.length) { found.push(order); return; }
    for (const id of flasks) {
      if (order.includes(id) || isColoured(id) !== isColoured(flasks[at])) continue;
      if (order.every((other, i) => mixAny(other, id).effect === mixAny(flasks[i], flasks[at]).effect)) place([...order, id]);
    }
  };
  place([]);
  return found.length;
}
export function newSet(size) {
  for (;;) {
    const flasks = shuffled(SOLUTIONS.map((item) => item.id), Math.random).slice(0, size);
    // There is no clip of the two coloured solutions together.
    if (flasks.filter(isColoured).length < 2 && answersFor(flasks) === 1) return flasks;
  }
}
