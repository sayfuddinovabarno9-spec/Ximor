import { EFFECTS, SOLUTIONS, mixAny } from './flaskLab';

// The first three have clips of their own; the rest use the clips of the flask games. `reveal` is when the result is clear on the video, in seconds.
export const REACTIONS = [
  {
    id: 'cu',
    done: { uz: "Havorang cho'kma tushdi", ru: 'Выпал голубой осадок', en: 'A blue solid formed' },
    flask: 'CuSO4', added: 'NaOH', reveal: 3.4, answer: 'blue',
    equation: 'CuSO4 + 2NaOH = Cu(OH)2↓ + Na2SO4',
    flaskName: { uz: 'mis(II) sulfat', ru: 'сульфат меди(II)', en: 'copper(II) sulfate' },
    addedName: { uz: 'natriy gidroksid', ru: 'гидроксид натрия', en: 'sodium hydroxide' },
    options: [
      { id: 'gas', text: { uz: 'Gaz pufakchalari chiqadi', ru: 'Пойдут пузырьки газа', en: 'Gas bubbles rise' } },
      { id: 'blue', text: { uz: "Havorang cho'kma tushadi", ru: 'Выпадет голубой осадок', en: 'A blue solid forms' } },
      { id: 'red', text: { uz: 'Eritma qizaradi', ru: 'Раствор покраснеет', en: 'The solution turns red' } },
      { id: 'none', text: { uz: "Hech narsa o'zgarmaydi", ru: 'Ничего не изменится', en: 'Nothing changes' } },
    ],
    why: {
      uz: "Mis(II) gidroksid suvda erimaydi, shuning uchun iviqsimon havorang cho'kma bo'lib tushadi. Eritmaning rangi esa ochladi: mis ionlari cho'kmaga o'tdi.",
      ru: 'Гидроксид меди(II) не растворяется в воде и выпадает студенистым голубым осадком. Раствор при этом светлеет: ионы меди ушли в осадок.',
      en: 'Copper(II) hydroxide does not dissolve in water, so it drops out as a jelly-like blue solid. The solution fades because its copper ions are now in the solid.',
    },
    sped: true,
  },
  {
    id: 'fe',
    done: { uz: 'Eritma qon kabi qizardi', ru: 'Раствор стал кроваво-красным', en: 'The solution turned blood red' },
    flask: 'FeCl3', added: 'KSCN', reveal: 3.2, answer: 'red',
    equation: 'FeCl3 + 3KSCN = Fe(SCN)3 + 3KCl',
    flaskName: { uz: 'temir(III) xlorid', ru: 'хлорид железа(III)', en: 'iron(III) chloride' },
    addedName: { uz: 'kaliy rodanid', ru: 'роданид калия', en: 'potassium thiocyanate' },
    options: [
      { id: 'red', text: { uz: 'Eritma qon kabi qizaradi', ru: 'Раствор станет кроваво-красным', en: 'The solution turns blood red' } },
      { id: 'white', text: { uz: "Oq cho'kma tushadi", ru: 'Выпадет белый осадок', en: 'A white solid forms' } },
      { id: 'clear', text: { uz: 'Eritma rangsizlanadi', ru: 'Раствор обесцветится', en: 'The colour disappears' } },
      { id: 'gas', text: { uz: 'Gaz pufakchalari chiqadi', ru: 'Пойдут пузырьки газа', en: 'Gas bubbles rise' } },
    ],
    why: {
      uz: "Fe³⁺ ionlari rodanid ionlari bilan to'q qizil kompleks hosil qiladi. Bu Fe³⁺ uchun juda sezgir sifat reaksiyasi.",
      ru: 'Ионы Fe³⁺ образуют с роданид-ионами тёмно-красный комплекс. Это очень чувствительная качественная реакция на Fe³⁺.',
      en: 'Fe³⁺ ions form a deep red complex with thiocyanate ions. It is a very sensitive test for Fe³⁺.',
    },
  },
  {
    id: 'co2',
    done: { uz: 'Gaz pufakchalari chiqdi', ru: 'Пошли пузырьки газа', en: 'Gas bubbles rose' },
    flask: 'Na2CO3', added: 'HCl', reveal: 2.9, answer: 'gas',
    equation: 'Na2CO3 + 2HCl = 2NaCl + H2O + CO2↑',
    flaskName: { uz: 'natriy karbonat', ru: 'карбонат натрия', en: 'sodium carbonate' },
    addedName: { uz: 'xlorid kislota', ru: 'соляная кислота', en: 'hydrochloric acid' },
    options: [
      { id: 'white', text: { uz: "Oq cho'kma tushadi", ru: 'Выпадет белый осадок', en: 'A white solid forms' } },
      { id: 'none', text: { uz: "Hech narsa o'zgarmaydi", ru: 'Ничего не изменится', en: 'Nothing changes' } },
      { id: 'blue', text: { uz: "Eritma ko'karadi", ru: 'Раствор посинеет', en: 'The solution turns blue' } },
      { id: 'gas', text: { uz: 'Gaz pufakchalari chiqadi', ru: 'Пойдут пузырьки газа', en: 'Gas bubbles rise' } },
    ],
    why: {
      uz: "Kislota karbonatni parchalaydi: karbonat kislota hosil bo'ladi va darhol suv hamda karbonat angidridga ajraladi. Pufakchalar — CO₂.",
      ru: 'Кислота разрушает карбонат: получается угольная кислота, которая сразу распадается на воду и углекислый газ. Пузырьки — это CO₂.',
      en: 'The acid breaks up the carbonate: carbonic acid forms and at once splits into water and carbon dioxide. The bubbles are CO₂.',
    },
  },
  ...[
    ['KI', 'AgNO3', 'yellow', ['white', 'iodine', 'clear'], {
      uz: "Kumush yodid suvda deyarli erimaydi va sariq bo'ladi. Kumush xlorid esa oq: shu farq bilan yodid va xlorid ionlari ajratiladi.",
      ru: 'Иодид серебра почти не растворяется в воде, и он жёлтый. Хлорид серебра белый: по этой разнице различают иодид и хлорид.',
      en: 'Silver iodide hardly dissolves in water, and it is yellow. Silver chloride is white: this difference tells iodide from chloride.' }],
    ['NaCl', 'Na2SO4', 'clear', ['white', 'gas', 'yellow'], {
      uz: "Ionlarning hech bir juftligi cho'kma, gaz yoki suv hosil qilmaydi. Hammasi eritmada o'z holicha qoladi.",
      ru: 'Ни одна пара ионов не даёт осадка, газа или воды. Все они так и остаются в растворе.',
      en: 'No pair of these ions gives a solid, a gas or water. They all simply stay in the solution.' }],
    ['NaOH', 'AgNO3', 'brown', ['white', 'yellow', 'gas'], {
      uz: "Oq kumush gidroksid kutiladi, lekin u beqaror va darhol qo'ng'ir kumush oksidi hamda suvga parchalanadi.",
      ru: 'Ждёшь белый гидроксид серебра, но он неустойчив и сразу распадается на бурый оксид серебра и воду.',
      en: 'You would expect white silver hydroxide, but it is unstable and at once splits into brown silver oxide and water.' }],
    ['KI', 'FeCl3', 'iodine', ['rust', 'yellow', 'clear'], {
      uz: "Fe³⁺ yodid ionidan elektron oladi: temir Fe²⁺ ga o'tadi, yodid esa yodga aylanadi. Qo'ng'ir rang yoddan.",
      ru: 'Fe³⁺ отбирает электрон у иодид-иона: железо становится Fe²⁺, а иодид превращается в иод. Бурый цвет даёт иод.',
      en: 'Fe³⁺ takes an electron from iodide: iron becomes Fe²⁺ and iodide turns into iodine. The brown colour is iodine.' }],
    ['BaCl2', 'CuSO4', 'whiteblue', ['blue', 'clear', 'gas'], {
      uz: "Bariy sulfat suvda ham, kislotada ham erimaydi va oq cho'kma beradi. Mis ionlari eritmada qoladi, shuning uchun u havorang.",
      ru: 'Сульфат бария не растворяется ни в воде, ни в кислотах и выпадает белым осадком. Ионы меди остаются в растворе, поэтому он голубой.',
      en: 'Barium sulfate dissolves neither in water nor in acids and drops out as a white solid. The copper ions stay in the solution, so it is blue.' }],
    ['HCl', 'NaOH', 'clear', ['gas', 'white', 'yellow'], {
      uz: "Reaksiya ketdi: H⁺ va OH⁻ suvga birikdi. Lekin suv ham, natriy xlorid eritmasi ham rangsiz, shuning uchun indikatorsiz buni ko'rib bo'lmaydi.",
      ru: 'Реакция прошла: H⁺ и OH⁻ соединились в воду. Но и вода, и раствор хлорида натрия бесцветны, поэтому без индикатора этого не увидеть.',
      en: 'A reaction did happen: H⁺ and OH⁻ joined into water. But water and sodium chloride solution are both colourless, so you cannot see it without an indicator.' }],
    ['Na2CO3', 'FeCl3', 'rustgas', ['rust', 'gas', 'white'], {
      uz: "Temir(III) karbonat suvli eritmada mavjud bo'la olmaydi: u darhol gidrolizlanadi. Shuning uchun temir(III) gidroksid cho'kadi va CO₂ chiqadi.",
      ru: 'Карбонат железа(III) в водном растворе не существует: он сразу гидролизуется. Поэтому выпадает гидроксид железа(III) и выделяется CO₂.',
      en: 'Iron(III) carbonate cannot exist in water: it is hydrolysed at once. So iron(III) hydroxide drops out and CO₂ comes off.' }],
    ['KI', 'CuSO4', 'cui', ['blue', 'whiteblue', 'clear'], {
      uz: "Cu²⁺ yodidni yodgacha oksidlaydi, o'zi esa Cu⁺ ga o'tib, oq mis(I) yodid bo'lib cho'kadi. Qo'ng'ir rang yoddan.",
      ru: 'Cu²⁺ окисляет иодид до иода, а сам переходит в Cu⁺ и выпадает белым иодидом меди(I). Бурый цвет даёт иод.',
      en: 'Cu²⁺ oxidises iodide to iodine and itself becomes Cu⁺, which drops out as white copper(I) iodide. The brown colour is iodine.' }],
    ['KSCN', 'CuSO4', 'black', ['red', 'blue', 'whiteblue'], {
      uz: "Mis(II) rodanid qora cho'kma bo'lib tushadi. Rodanid Fe³⁺ bilan qizil rang, Cu²⁺ bilan esa qora cho'kma beradi.",
      ru: 'Роданид меди(II) выпадает чёрным осадком. С Fe³⁺ роданид даёт красный цвет, а с Cu²⁺ чёрный осадок.',
      en: 'Copper(II) thiocyanate drops out as a black solid. Thiocyanate turns red with Fe³⁺ but gives a black solid with Cu²⁺.' }],
  ].map(([flask, added, effect, others, why], index) => {
    const name = (id) => SOLUTIONS.find((item) => item.id === id).name;
    const phrase = (key) => Object.fromEntries(Object.entries(EFFECTS[key]).map(([lang, text]) => [lang, text[0].toUpperCase() + text.slice(1)]));
    const list = [...others]; list.splice((index * 3 + 1) % 4, 0, effect); // the right answer moves about
    return {
      id: `${flask}-${added}`, clip: `/kolba/${effect}.mp4`, before: '/kolba/start.jpg', after: `/kolba/${effect}-end.jpg`, done: phrase(effect),
      flask, added, flaskName: name(flask), addedName: name(added), reveal: effect === 'whiteblue' || effect === 'cui' ? 3.4 : 2.5,
      answer: effect, equation: mixAny(flask, added).equation, options: list.map((key) => ({ id: key, text: phrase(key) })), why,
    };
  }),
];

export const TEXT = {
  uz: {
    title: 'Kun reaksiyasi', day: 'Reaksiya', question: "Nima bo'ladi?", inFlask: 'Kolbada', add: 'Tomizamiz',
    right: 'Topdingiz', wrong: "Bu safar emas", streak: 'Ketma-ket', share: "Do'stlarga yuborish", next: 'Keyingi reaksiya', again: "Qayta ko'rish",
    sped: "Cho'kish tezlashtirib ko'rsatilgan.", watching: 'Kuzating…', copied: 'Nusxalandi', all: 'Hamma reaksiyalar tugadi', restart: 'Boshidan',
    cardRight: "To'g'ri topdim", cardWrong: 'Men topolmadim', cardAsk: "Siz topa olasizmi?",
  },
  ru: {
    title: 'Реакция дня', day: 'Реакция', question: 'Что произойдёт?', inFlask: 'В колбе', add: 'Добавляем',
    right: 'Верно', wrong: 'В этот раз нет', streak: 'Подряд', share: 'Отправить друзьям', next: 'Следующая реакция', again: 'Посмотреть ещё раз',
    sped: 'Оседание показано ускоренно.', watching: 'Смотрите…', copied: 'Скопировано', all: 'Все реакции пройдены', restart: 'Сначала',
    cardRight: 'У меня получилось', cardWrong: 'У меня не получилось', cardAsk: 'А вы угадаете?',
  },
  en: {
    title: 'Reaction of the day', day: 'Reaction', question: 'What will happen?', inFlask: 'In the flask', add: 'We add',
    right: 'Correct', wrong: 'Not this time', streak: 'In a row', share: 'Send to friends', next: 'Next reaction', again: 'Watch again',
    sped: 'Settling is shown sped up.', watching: 'Watch…', copied: 'Copied', all: 'All reactions done', restart: 'Start over',
    cardRight: 'I got it right', cardWrong: 'I got it wrong', cardAsk: 'Can you guess it?',
  },
};
