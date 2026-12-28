// First events of the calendar. Dates checked on the organisers' pages on 2026-12-28.
// National team selection months come from the Science Olympiad Center's 2026–2027 plan.
const SELECTION_PLAN = 'https://xalqaroolimpiadareja.netlify.app/';
const UZBEKISTAN = { uz: "O'zbekiston", ru: 'Узбекистан', en: 'Uzbekistan' };

module.exports = [
  {
    type: 'olympiad', start_date: '2027-02-01', month_only: true, in_uzbekistan: true, location: UZBEKISTAN, url: SELECTION_PLAN,
    title: { uz: 'IChO-2027: milliy jamoa saralashi, 2-bosqich', ru: 'IChO-2027: отбор в сборную, 2-й этап', en: 'IChO 2027: national team selection, stage 2' },
    description: {
      uz: "Xalqaro kimyo olimpiadasiga milliy jamoani saralash. Aniq kunini Fan olimpiadalari markazi e'lon qiladi.",
      ru: 'Отбор национальной сборной на Международную химическую олимпиаду. Точный день объявит Центр предметных олимпиад.',
      en: 'Selection of the national team for the International Chemistry Olympiad. The Science Olympiad Center will announce the exact day.',
    },
  },
  {
    type: 'conference', start_date: '2027-02-16', online: true, url: 'https://iupac.org/gwb/',
    title: { uz: "IUPAC Global Women's Breakfast 2027", ru: 'Global Women’s Breakfast 2027 (IUPAC)', en: "IUPAC Global Women's Breakfast 2027" },
    location: { uz: 'Butun dunyo', ru: 'Весь мир', en: 'Worldwide' },
    description: {
      uz: "Kimyogarlarning butun dunyo bo'ylab bir kunda o'tadigan uchrashuvi. Maktab va universitetlar o'z tadbirini ro'yxatdan o'tkazishi mumkin.",
      ru: 'Встречи химиков по всему миру в один день. Школы и университеты могут зарегистрировать своё мероприятие.',
      en: 'Chemists meet around the world on the same day. Schools and universities can register an event of their own.',
    },
  },
  {
    type: 'olympiad', start_date: '2027-03-01', month_only: true, in_uzbekistan: true, location: UZBEKISTAN, url: SELECTION_PLAN,
    title: { uz: 'Mendeleyev olimpiadasi: milliy jamoa saralashi', ru: 'Менделеевская олимпиада: отбор в сборную', en: 'Mendeleev Olympiad: national team selection' },
    description: {
      uz: "Xalqaro Mendeleyev olimpiadasiga saralash bosqichi. Aniq kunini Fan olimpiadalari markazi e'lon qiladi.",
      ru: 'Отборочный этап на Международную Менделеевскую олимпиаду. Точный день объявит Центр предметных олимпиад.',
      en: 'Selection stage for the International Mendeleev Olympiad. The Science Olympiad Center will announce the exact day.',
    },
  },
  {
    type: 'conference', start_date: '2027-03-21', end_date: '2027-03-25', url: 'https://www.acs.org/events/spring.html',
    title: { uz: 'ACS Spring 2027', ru: 'ACS Spring 2027', en: 'ACS Spring 2027' },
    location: { uz: 'Yangi Orlean, AQSH', ru: 'Новый Орлеан, США', en: 'New Orleans, USA' },
    description: {
      uz: 'Amerika kimyo jamiyatining bahorgi konferensiyasi.',
      ru: 'Весенняя конференция Американского химического общества.',
      en: 'Spring meeting of the American Chemical Society.',
    },
  },
  {
    type: 'olympiad', start_date: '2027-04-01', month_only: true, in_uzbekistan: true, location: UZBEKISTAN, url: SELECTION_PLAN,
    title: { uz: 'IChO-2027: milliy jamoa saralashi, 3-bosqich', ru: 'IChO-2027: отбор в сборную, 3-й этап', en: 'IChO 2027: national team selection, stage 3' },
    description: {
      uz: "Xalqaro kimyo olimpiadasiga saralashning oxirgi bosqichi. Aniq kunini Fan olimpiadalari markazi e'lon qiladi.",
      ru: 'Последний этап отбора на Международную химическую олимпиаду. Точный день объявит Центр предметных олимпиад.',
      en: 'Last selection stage for the International Chemistry Olympiad. The Science Olympiad Center will announce the exact day.',
    },
  },
  {
    type: 'olympiad', start_date: '2027-04-27', end_date: '2027-05-05', url: 'https://mendeleevolympiad.org/eng',
    title: { uz: '61-Xalqaro Mendeleyev kimyo olimpiadasi (IMChO)', ru: '61-я Международная Менделеевская олимпиада (IMChO)', en: '61st International Mendeleev Chemistry Olympiad (IMChO)' },
    location: { uz: "Cho'lponota, Qirg'iziston", ru: 'Чолпон-Ата, Кыргызстан', en: 'Cholpon-Ata, Kyrgyzstan' },
    description: {
      uz: "Maktab o'quvchilari uchun xalqaro olimpiada: ikkita nazariy va bitta amaliy tur.",
      ru: 'Международная олимпиада для школьников: два теоретических тура и один практический.',
      en: 'International olympiad for school students: two theoretical rounds and one practical round.',
    },
  },
  {
    type: 'conference', start_date: '2027-07-09', end_date: '2027-07-16', url: 'https://iupac.org/event/iupac-world-chemistry-congress-2027/',
    title: { uz: 'IUPAC Butunjahon kimyo kongressi 2027', ru: 'Всемирный химический конгресс IUPAC 2027', en: 'IUPAC World Chemistry Congress 2027' },
    location: { uz: 'Monreal, Kanada', ru: 'Монреаль, Канада', en: 'Montréal, Canada' },
    description: {
      uz: "Dunyodagi eng yirik kimyo kongresslaridan biri. Tezislar 2027-yil 15-fevralgacha qabul qilinadi.",
      ru: 'Один из крупнейших химических конгрессов в мире. Тезисы принимают до 15 февраля 2027 года.',
      en: "One of the world's largest chemistry congresses. Abstracts are accepted until 15 February 2027.",
    },
  },
  {
    type: 'olympiad', start_date: '2027-07-19', end_date: '2027-07-28', url: 'https://2027icho.k12ea.gov.tw/',
    title: { uz: '59-Xalqaro kimyo olimpiadasi (IChO)', ru: '59-я Международная химическая олимпиада (IChO)', en: '59th International Chemistry Olympiad (IChO)' },
    location: { uz: 'Taypey, Tayvan', ru: 'Тайбэй, Тайвань', en: 'Taipei, Taiwan' },
    description: {
      uz: "Maktab o'quvchilari uchun dunyodagi eng nufuzli kimyo olimpiadasi.",
      ru: 'Самая престижная в мире олимпиада по химии для школьников.',
      en: 'The most prestigious chemistry olympiad in the world for school students.',
    },
  },
  {
    type: 'conference', start_date: '2027-08-22', end_date: '2027-08-26', url: 'https://www.acs.org/events/fall.html',
    title: { uz: 'ACS Fall 2027', ru: 'ACS Fall 2027', en: 'ACS Fall 2027' },
    location: { uz: 'San-Diego, AQSH', ru: 'Сан-Диего, США', en: 'San Diego, USA' },
    description: {
      uz: 'Amerika kimyo jamiyatining kuzgi konferensiyasi.',
      ru: 'Осенняя конференция Американского химического общества.',
      en: 'Fall meeting of the American Chemical Society.',
    },
  },
  {
    type: 'exhibition', start_date: '2027-09-15', end_date: '2027-09-17', in_uzbekistan: true,
    url: 'https://uzbekistanchemicalshow.com/en/for-visitors/location-and-time-of-the-exhibition',
    title: { uz: 'Uzbekistan Chemical Show 2027', ru: 'Uzbekistan Chemical Show 2027', en: 'Uzbekistan Chemical Show 2027' },
    location: { uz: 'Toshkent, Anhor Park', ru: 'Ташкент, Anhor Park', en: 'Tashkent, Anhor Park' },
    description: {
      uz: "Kimyo sanoati, texnologiyalari va uskunalari xalqaro ko'rgazmasi.",
      ru: 'Международная выставка химической промышленности, технологий и оборудования.',
      en: 'International exhibition of the chemical industry, its technologies and equipment.',
    },
  },
  {
    type: 'olympiad', in_uzbekistan: true, location: UZBEKISTAN, url: 'https://olympcenter.uz/uz/olympiads/mintaqaviy',
    title: { uz: '24-Xalqaro yoshlar tabiiy fanlar olimpiadasi (IJSO 2027)', ru: '24-я Международная юниорская научная олимпиада (IJSO 2027)', en: '24th International Junior Science Olympiad (IJSO 2027)' },
    description: {
      uz: "2027-yilda O'zbekiston mezbonlik qiladi. Fizika, kimyo va biologiya, 16 yoshgacha bo'lgan o'quvchilar uchun. Sanasi hali e'lon qilinmagan.",
      ru: 'В 2027 году принимает Узбекистан. Физика, химия и биология, для школьников до 16 лет. Даты ещё не объявлены.',
      en: 'Hosted by Uzbekistan in 2027. Physics, chemistry and biology, for students under 16. The dates have not been announced yet.',
    },
  },
];
