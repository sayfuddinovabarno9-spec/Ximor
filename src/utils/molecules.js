// Shapes of molecules. ends: where the outer atoms point, lone: where the lone pairs of the centre point.
// x, y, z are lengths along the axes; y is up. angles: [first end, second end, text].
const rad = (degrees) => (degrees * Math.PI) / 180;
const flat = (degrees) => [Math.sin(rad(degrees)), Math.cos(rad(degrees)), 0];
const ring = (degrees, down = 0) => [Math.cos(rad(degrees)) * Math.cos(rad(down)), -Math.sin(rad(down)), Math.sin(rad(degrees)) * Math.cos(rad(down))];
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
// Three bonds under one lone pair, every two of them at the given angle.
const tripod = (angle) => {
  const out = Math.asin(Math.sin(rad(angle / 2)) / Math.sin(rad(60)));
  return [90, 210, 330].map((turn) => [Math.sin(out) * Math.cos(rad(turn)), -Math.cos(out), Math.sin(out) * Math.sin(rad(turn))]);
};

export const MOLECULES = [
  { id: 'CO2', centre: 'C', ends: ['O', 'O'], order: 2, at: [flat(90), flat(-90)], lone: [], shape: 'linear', angles: [[0, 1, '180°']], length: 1.45 },
  { id: 'BF3', centre: 'B', ends: ['F', 'F', 'F'], at: [flat(0), flat(120), flat(240)], lone: [], shape: 'triangle', angles: [[0, 1, '120°']] },
  { id: 'SO2', centre: 'S', ends: ['O', 'O'], order: 2, at: [flat(180 - 59.75), flat(180 + 59.75)], lone: [UP], shape: 'bent', angles: [[0, 1, '119,5°']] },
  { id: 'CH4', centre: 'C', ends: ['H', 'H', 'H', 'H'], at: [UP, ...tripod(109.47)], lone: [], shape: 'tetrahedron', angles: [[0, 1, '109,5°']], length: 1.3 },
  { id: 'NH3', centre: 'N', ends: ['H', 'H', 'H'], at: tripod(107), lone: [UP], shape: 'pyramid', angles: [[1, 2, '107°']], length: 1.3 },
  { id: 'H2O', centre: 'O', ends: ['H', 'H'], at: [flat(180 - 52.25), flat(180 + 52.25)], lone: [[0, 0.58, 0.815], [0, 0.58, -0.815]], shape: 'bent', angles: [[0, 1, '104,5°']], length: 1.3 },
  { id: 'PCl5', centre: 'P', ends: ['Cl', 'Cl', 'Cl', 'Cl', 'Cl'], at: [UP, DOWN, ring(90), ring(210), ring(330)], lone: [], shape: 'bipyramid', angles: [[0, 2, '90°'], [3, 4, '120°']], length: 1.75 },
  { id: 'SF4', centre: 'S', ends: ['F', 'F', 'F', 'F'], at: [flat(3.5), flat(176.5), [Math.cos(rad(50.8)), 0, Math.sin(rad(50.8))], [Math.cos(rad(50.8)), 0, -Math.sin(rad(50.8))]], lone: [[-1, 0, 0]], shape: 'seesaw', angles: [[0, 1, '173°'], [2, 3, '102°']] },
  { id: 'ClF3', centre: 'Cl', ends: ['F', 'F', 'F'], at: [flat(2.5), [1, 0, 0], flat(177.5)], lone: [ring(120), ring(240)], shape: 'tshape', angles: [[0, 1, '87,5°']] },
  { id: 'XeF2', centre: 'Xe', ends: ['F', 'F'], at: [UP, DOWN], lone: [ring(90), ring(210), ring(330)], shape: 'linear', angles: [[0, 1, '180°']], length: 1.75 },
  { id: 'SF6', centre: 'S', ends: ['F', 'F', 'F', 'F', 'F', 'F'], at: [UP, DOWN, ring(0), ring(90), ring(180), ring(270)], lone: [], shape: 'octahedron', angles: [[0, 2, '90°']] },
  { id: 'BrF5', centre: 'Br', ends: ['F', 'F', 'F', 'F', 'F'], at: [UP, ...[0, 90, 180, 270].map((turn) => ring(turn, -5.2))], lone: [DOWN], shape: 'squarepyramid', angles: [[0, 1, '85°']], length: 1.7 },
  { id: 'XeF4', centre: 'Xe', ends: ['F', 'F', 'F', 'F'], at: [0, 90, 180, 270].map((turn) => ring(turn)), lone: [UP, DOWN], shape: 'square', angles: [[0, 1, '90°']], length: 1.75 },
];
// How the molecule is drawn on paper: everything in one plane, evenly around the centre.
export const onPaper = (item) => item.ends.map((_, index) => flat(90 + (360 / item.ends.length) * index));

export const ATOMS = {
  H: [0.4, [0.8, 0.81, 0.83]], B: [0.54, [0.8, 0.22, 0.16]], C: [0.56, [0.018, 0.02, 0.026]], N: [0.54, [0.02, 0.07, 0.62]], O: [0.52, [0.66, 0.008, 0.012]], F: [0.48, [0.03, 0.5, 0.2]],
  P: [0.64, [0.86, 0.16, 0.005]], S: [0.64, [0.9, 0.47, 0.005]], Cl: [0.6, [0.012, 0.32, 0.05]], Br: [0.66, [0.24, 0.018, 0.01]], Xe: [0.72, [0.01, 0.2, 0.36]],
};

export const SHAPES = {
  linear: { uz: 'chiziqli', ru: 'линейная', en: 'linear' },
  triangle: { uz: 'yassi uchburchak', ru: 'плоский треугольник', en: 'trigonal planar' },
  bent: { uz: 'burchakli', ru: 'угловая', en: 'bent' },
  tetrahedron: { uz: 'tetraedr', ru: 'тетраэдр', en: 'tetrahedral' },
  pyramid: { uz: 'uchburchakli piramida', ru: 'треугольная пирамида', en: 'trigonal pyramidal' },
  bipyramid: { uz: 'trigonal bipiramida', ru: 'тригональная бипирамида', en: 'trigonal bipyramidal' },
  seesaw: { uz: "arg'imchoq", ru: '«качели» (дисфеноид)', en: 'seesaw' },
  tshape: { uz: 'T-simon', ru: 'Т-образная', en: 'T-shaped' },
  octahedron: { uz: 'oktaedr', ru: 'октаэдр', en: 'octahedral' },
  squarepyramid: { uz: 'kvadrat piramida', ru: 'квадратная пирамида', en: 'square pyramidal' },
  square: { uz: 'yassi kvadrat', ru: 'плоский квадрат', en: 'square planar' },
};
const ALIKE = {
  linear: ['bent', 'triangle', 'tshape'], triangle: ['pyramid', 'tshape', 'bent'], bent: ['linear', 'triangle', 'pyramid'], tetrahedron: ['square', 'seesaw', 'pyramid'], pyramid: ['triangle', 'tshape', 'tetrahedron'],
  bipyramid: ['squarepyramid', 'octahedron', 'seesaw'], seesaw: ['tetrahedron', 'square', 'bipyramid'], tshape: ['triangle', 'pyramid', 'bent'], octahedron: ['bipyramid', 'squarepyramid', 'square'],
  squarepyramid: ['bipyramid', 'octahedron', 'square'], square: ['tetrahedron', 'seesaw', 'squarepyramid'],
};
const shuffled = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
};
export const newQuiz = () => shuffled(MOLECULES).slice(0, 8).map((item) => ({ item, options: shuffled([item.shape, ...ALIKE[item.shape]]) }));

export const MOLECULE_TEXT = {
  uz: {
    title: 'Molekula shakli', quiz: 'Sinov', atlas: 'Modellar', which: 'Aslida u qanday shaklda?', paper: "Qog'ozda shunday chiziladi. Markazdagi atomning erkin elektron juftlari ham joy egallashini unutmang.",
    right: "To'g'ri", wrong: "Noto'g'ri", next: 'Keyingi molekula', finish: 'Natija', again: "Yana o'ynash", study: "Modellarni ko'rish", score: 'Ball', best: 'Eng yaxshi natija', angle: "Bog'lanish burchagi",
    pairs: "Bog'lar / erkin juftlar", lone: 'Erkin elektron juftlar', turn: 'Barmoq bilan aylantiring', noneLone: "Markazda erkin juft yo'q: bog'lar bir-biridan iloji boricha uzoqlashadi.", someLone: "Erkin juftlar ham joy egallaydi va bog'larni suradi.", fail: '3D bu qurilmada ochilmadi',
  },
  ru: {
    title: 'Форма молекул', quiz: 'Проверка', atlas: 'Модели', which: 'Какая у неё форма на самом деле?', paper: 'Так её рисуют на бумаге. Не забудьте: неподелённые пары центрального атома тоже занимают место.',
    right: 'Верно', wrong: 'Неверно', next: 'Следующая молекула', finish: 'Итог', again: 'Сыграть ещё', study: 'Открыть модели', score: 'Баллы', best: 'Лучший результат', angle: 'Угол между связями',
    pairs: 'Связи / неподелённые пары', lone: 'Неподелённые пары', turn: 'Крутите пальцем', noneLone: 'У центра нет неподелённых пар: связи просто расходятся как можно дальше друг от друга.', someLone: 'Неподелённые пары тоже занимают место и отталкивают связи.', fail: '3D не открылось на этом устройстве',
  },
  en: {
    title: 'Molecule shapes', quiz: 'Test', atlas: 'Models', which: 'What shape is it really?', paper: 'This is how it is drawn on paper. Remember that lone pairs of the central atom take up space too.',
    right: 'Correct', wrong: 'Not quite', next: 'Next molecule', finish: 'Result', again: 'Play again', study: 'Open the models', score: 'Points', best: 'Best result', angle: 'Bond angle',
    pairs: 'Bonds / lone pairs', lone: 'Lone pairs', turn: 'Drag to turn', noneLone: 'The centre has no lone pairs, so the bonds simply move as far apart as they can.', someLone: 'Lone pairs take up space as well and push the bonds.', fail: '3D did not open on this device',
  },
};
