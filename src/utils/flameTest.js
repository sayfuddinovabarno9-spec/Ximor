// Flame test. main: the wavelengths worth remembering (nm). Clips and spectra live in /public/alanga.
export const METALS = [
  { id: 'li', symbol: 'Li', main: [610, 671], tint: '#e0325f',
    name: { uz: 'litiy', ru: 'литий', en: 'lithium' }, colour: { uz: "to'q qizil (karmin)", ru: 'карминово-красный', en: 'carmine red' },
    fact: { uz: "Eng kuchli chizig'i 671 nm. Litiy tuzlari telefon batareyalarida ham bor.", ru: 'Самая сильная линия 671 нм. Соединения лития есть и в аккумуляторах телефонов.', en: 'Its strongest line is at 671 nm. Lithium compounds are also in phone batteries.' } },
  { id: 'na', symbol: 'Na', main: [589], tint: '#f2b632',
    name: { uz: 'natriy', ru: 'натрий', en: 'sodium' }, colour: { uz: 'yorqin sariq', ru: 'ярко-жёлтый', en: 'bright yellow' },
    fact: { uz: "589 nm chizig'i juda kuchli: ozgina natriy ham boshqa ranglarni yopib qo'yadi.", ru: 'Линия 589 нм такая сильная, что даже следы натрия перебивают другие цвета.', en: 'The 589 nm line is so strong that mere traces of sodium hide other colours.' } },
  { id: 'k', symbol: 'K', main: [404, 767], tint: '#9a55d6',
    name: { uz: 'kaliy', ru: 'калий', en: 'potassium' }, colour: { uz: 'binafsha', ru: 'фиолетовый', en: 'violet' },
    fact: { uz: "Chiziqlari ko'rish chegarasida: 404 va 767 nm. Shuning uchun kaliyni kobalt shisha orqali qidirishadi.", ru: 'Линии на краю видимости: 404 и 767 нм. Поэтому калий ищут через кобальтовое стекло.', en: 'Its lines sit at the edges of vision, 404 and 767 nm, so potassium is looked for through cobalt glass.' } },
  { id: 'ca', symbol: 'Ca', main: [554, 622], tint: '#e8743a',
    name: { uz: 'kalsiy', ru: 'кальций', en: 'calcium' }, colour: { uz: "g'isht rang", ru: 'кирпично-красный', en: 'brick red' },
    fact: { uz: "Rangni asosan CaOH molekulalari beradi: yashil (554 nm) va to'q sariq-qizil (622 nm) sohalar.", ru: 'Цвет дают в основном молекулы CaOH: зелёная (554 нм) и оранжево-красная (622 нм) полосы.', en: 'The colour comes mostly from CaOH molecules: a green band at 554 nm and an orange-red one at 622 nm.' } },
  { id: 'sr', symbol: 'Sr', main: [461, 606, 675], tint: '#e5303a',
    name: { uz: 'stronsiy', ru: 'стронций', en: 'strontium' }, colour: { uz: 'alvon qizil', ru: 'ярко-красный', en: 'scarlet' },
    fact: { uz: "Qizil mushaklar va signal mash'alalari aynan stronsiy bilan yonadi.", ru: 'Красные фейерверки и сигнальные огни горят именно со стронцием.', en: 'Red fireworks and signal flares burn with strontium.' } },
  { id: 'ba', symbol: 'Ba', main: [513, 524, 554], tint: '#9ccc2e',
    name: { uz: 'bariy', ru: 'барий', en: 'barium' }, colour: { uz: 'sarg\'ish-yashil', ru: 'жёлто-зелёный', en: 'yellow-green' },
    fact: { uz: "Yashil mushaklar rangi. Spektrida bitta chiziq emas, keng sohalar ko'rinadi.", ru: 'Цвет зелёных фейерверков. В спектре не одна линия, а широкие полосы.', en: 'The colour of green fireworks. Its spectrum has broad bands, not one line.' } },
  { id: 'cu', symbol: 'Cu', main: [435, 524, 549], tint: '#35b6cf',
    name: { uz: 'mis', ru: 'медь', en: 'copper' }, colour: { uz: 'yashil-havorang', ru: 'сине-зелёный', en: 'blue-green' },
    fact: { uz: "Xloridlar ishtirokida alanga ko'proq ko'karadi, xloridsiz esa yashil bo'ladi.", ru: 'С хлоридами пламя становится синее, без них зеленее.', en: 'With chlorides the flame turns bluer, without them greener.' } },
  { id: 'b', symbol: 'B', main: [492, 518, 546], tint: '#2fc57e',
    name: { uz: 'bor', ru: 'бор', en: 'boron' }, colour: { uz: 'yashil', ru: 'зелёный', en: 'green' },
    fact: { uz: "Bor metall emas, lekin alangani yashil rangga bo'yaydi. Borat kislota shunday aniqlanadi.", ru: 'Бор не металл, но пламя окрашивает в зелёный. Так узнают борную кислоту.', en: 'Boron is not a metal, yet it turns a flame green. This is how boric acid is recognised.' } },
  { id: 'nak', symbol: 'Na + K', main: [404, 589, 767], tint: '#f2b632',
    name: { uz: 'natriy va kaliy', ru: 'натрий и калий', en: 'sodium and potassium' }, colour: { uz: "sariq, kobalt shisha orqali binafsha", ru: 'жёлтый, а через кобальтовое стекло фиолетовый', en: 'yellow, but violet through cobalt glass' },
    fact: { uz: "Sariq rang binafshani yopib qo'yadi. Kobalt shisha sariqni yutadi, kaliy esa ko'rinib qoladi.", ru: 'Жёлтый забивает фиолетовый. Кобальтовое стекло поглощает жёлтый, и калий становится виден.', en: 'Yellow drowns the violet. Cobalt glass absorbs the yellow and potassium shows.' } },
];
export const metal = (id) => METALS.find((item) => item.id === id);

// Wrong answers worth thinking about: the colours people really mix up.
const ALIKE = { li: ['sr', 'ca', 'k'], na: ['nak', 'ca', 'k'], k: ['cu', 'li', 'nak'], ca: ['sr', 'li', 'na'], sr: ['li', 'ca', 'na'], ba: ['b', 'cu', 'na'], cu: ['b', 'ba', 'k'], b: ['ba', 'cu', 'k'], nak: ['na', 'k', 'ca'] };
const shuffled = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
};
export const newRound = () => shuffled(METALS.map((item) => item.id)).map((id) => ({ id, options: shuffled([id, ...ALIKE[id]]) }));

export const FLAME_TEXT = {
  uz: {
    title: 'Alanga rangi', test: 'Sinov', atlas: 'Jadval', which: 'Alangada qaysi element bor?', intro: "Tuz alangaga kiritiladi. Rangiga qarab elementni toping.", wait: 'Alangaga qarang…', glass: 'Kobalt shisha', scope: 'Spektroskop',
    scopeNote: "Spektroskop bilan javob 1 ball, usiz 2 ball. Kobalt shisha bepul.", right: "To'g'ri", wrong: "Noto'g'ri", next: 'Keyingi namuna', finish: 'Natija', again: 'Yana o\'ynash', score: 'Ball', best: 'Eng yaxshi natija', study: "Jadvalni ko'rish",
    seen: 'Alanga', lines: 'Asosiy chiziqlar', nm: 'nm', through: 'Kobalt shisha sariq nurni yutadi',
  },
  ru: {
    title: 'Цвет пламени', test: 'Проверка', atlas: 'Таблица', which: 'Какой элемент в пламени?', intro: 'В огонь вносят соль. Определите элемент по цвету.', wait: 'Смотрите на пламя…', glass: 'Кобальтовое стекло', scope: 'Спектроскоп',
    scopeNote: 'Ответ со спектроскопом даёт 1 балл, без него 2. Кобальтовое стекло бесплатно.', right: 'Верно', wrong: 'Неверно', next: 'Следующая проба', finish: 'Итог', again: 'Сыграть ещё', score: 'Баллы', best: 'Лучший результат', study: 'Открыть таблицу',
    seen: 'Пламя', lines: 'Главные линии', nm: 'нм', through: 'Кобальтовое стекло поглощает жёлтый свет',
  },
  en: {
    title: 'Flame test', test: 'Test', atlas: 'Table', which: 'Which element is in the flame?', intro: 'A salt goes into the flame. Name the element by its colour.', wait: 'Watch the flame…', glass: 'Cobalt glass', scope: 'Spectroscope',
    scopeNote: 'An answer with the spectroscope gives 1 point, without it 2. Cobalt glass is free.', right: 'Correct', wrong: 'Not quite', next: 'Next sample', finish: 'Result', again: 'Play again', score: 'Points', best: 'Best result', study: 'Open the table',
    seen: 'Flame', lines: 'Main lines', nm: 'nm', through: 'Cobalt glass absorbs yellow light',
  },
};
