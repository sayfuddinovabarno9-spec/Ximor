// The three trial reactions. `reveal` is when the result is clear on the video, in seconds.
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
];

export const TEXT = {
  uz: {
    title: 'Kun reaksiyasi', day: 'Reaksiya', question: "Nima bo'ladi?", inFlask: 'Kolbada', add: 'Tomizamiz',
    right: 'Topdingiz', wrong: "Bu safar emas", streak: 'Ketma-ket', share: "Do'stlarga yuborish", next: 'Keyingi reaksiya', again: "Qayta ko'rish",
    sped: "Cho'kish tezlashtirib ko'rsatilgan.", watching: 'Kuzating…', copied: 'Nusxalandi', all: 'Uchala reaksiya tugadi', restart: 'Boshidan',
    cardRight: "To'g'ri topdim", cardWrong: 'Men topolmadim', cardAsk: "Siz topa olasizmi?",
  },
  ru: {
    title: 'Реакция дня', day: 'Реакция', question: 'Что произойдёт?', inFlask: 'В колбе', add: 'Добавляем',
    right: 'Верно', wrong: 'В этот раз нет', streak: 'Подряд', share: 'Отправить друзьям', next: 'Следующая реакция', again: 'Посмотреть ещё раз',
    sped: 'Оседание показано ускоренно.', watching: 'Смотрите…', copied: 'Скопировано', all: 'Все три реакции пройдены', restart: 'Сначала',
    cardRight: 'У меня получилось', cardWrong: 'У меня не получилось', cardAsk: 'А вы угадаете?',
  },
  en: {
    title: 'Reaction of the day', day: 'Reaction', question: 'What will happen?', inFlask: 'In the flask', add: 'We add',
    right: 'Correct', wrong: 'Not this time', streak: 'In a row', share: 'Send to friends', next: 'Next reaction', again: 'Watch again',
    sped: 'Settling is shown sped up.', watching: 'Watch…', copied: 'Copied', all: 'All three reactions done', restart: 'Start over',
    cardRight: 'I got it right', cardWrong: 'I got it wrong', cardAsk: 'Can you guess it?',
  },
};
