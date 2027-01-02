// The particle view of a reaction. Every atom is followed from its ion to the place where it ends up.
// [element, x, y, z]; the first entries of a product take atoms from the ions named in `from`.
const ring = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + (i * 2 * Math.PI) / n; return [r * Math.cos(a), r * Math.sin(a), 0]; });
const TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => x * 0.37));
export const ATOM = { // radius, linear colour
  H: [0.3, [0.82, 0.84, 0.87]], O: [0.45, [0.68, 0.012, 0.014]], C: [0.42, [0.03, 0.032, 0.04]], N: [0.43, [0.03, 0.09, 0.68]], S: [0.5, [0.9, 0.5, 0.01]], Cl: [0.62, [0.03, 0.42, 0.09]], I: [0.74, [0.2, 0.02, 0.36]], Br: [0.66, [0.36, 0.05, 0.015]], P: [0.5, [0.86, 0.2, 0.01]], Pb: [0.64, [0.1, 0.11, 0.15]],
  Ag: [0.55, [0.5, 0.54, 0.6]], Ba: [0.66, [0.02, 0.34, 0.33]], Cu: [0.5, [0.02, 0.2, 0.72]], Fe: [0.5, [0.72, 0.17, 0.02]], Al: [0.44, [0.42, 0.33, 0.36]], Na: [0.46, [0.5, 0.18, 0.66]], K: [0.62, [0.72, 0.1, 0.36]],
};
const ONE = (el) => [[el, 0, 0, 0]];
const CARBONATE = [['C', 0, 0, 0], ...ring(3, 0.6).map((p) => ['O', ...p])];
const HYDROXIDE = [['O', 0, 0, 0], ['H', 0.5, 0, 0]];
const PHOSPHATE = [['P', 0, 0, 0], ...TETRA.map((p) => ['O', ...p])];
const WATER = [['O', 0, 0, 0], ['H', 0.4, 0.31, 0], ['H', -0.4, 0.31, 0]];
const SULFIDE = [['S', 0, 0, 0], ['H', 0.45, 0.33, 0], ['H', -0.45, 0.33, 0]];
const DIOXIDE = [['C', 0, 0, 0], ['O', 0.62, 0, 0], ['O', -0.62, 0, 0]];
export const ION = {
  H: ['H⁺', ONE('H')], Na: ['Na⁺', ONE('Na')], K: ['K⁺', ONE('K')], Ag: ['Ag⁺', ONE('Ag')], Ba: ['Ba²⁺', ONE('Ba')], Cu: ['Cu²⁺', ONE('Cu')], Fe: ['Fe³⁺', ONE('Fe')], Al: ['Al³⁺', ONE('Al')],
  Cl: ['Cl⁻', ONE('Cl')], I: ['I⁻', ONE('I')], OH: ['OH⁻', HYDROXIDE], NO3: ['NO3⁻', [['N', 0, 0, 0], ...ring(3, 0.6).map((p) => ['O', ...p])]], CO3: ['CO3²⁻', CARBONATE], SO4: ['SO4²⁻', [['S', 0, 0, 0], ...TETRA.map((p) => ['O', ...p])]],
  Br: ['Br⁻', ONE('Br')], S: ['S²⁻', ONE('S')], Pb: ['Pb²⁺', ONE('Pb')], PO4: ['PO4³⁻', PHOSPHATE],
  SCN: ['SCN⁻', [['C', 0, 0, 0], ['S', -0.78, 0, 0], ['N', 0.66, 0, 0]]], H2O: ['H2O', WATER],
};
const SALT = { HCl: { H: 1, Cl: 1 }, NaOH: { Na: 1, OH: 1 }, Na2CO3: { Na: 2, CO3: 1 }, Na2SO4: { Na: 2, SO4: 1 }, NaCl: { Na: 1, Cl: 1 }, KI: { K: 1, I: 1 }, KSCN: { K: 1, SCN: 1 }, BaCl2: { Ba: 1, Cl: 2 }, AlCl3: { Al: 1, Cl: 3 }, AgNO3: { Ag: 1, NO3: 1 }, CuSO4: { Cu: 1, SO4: 1 }, FeCl3: { Fe: 1, Cl: 3 }, H2O: { H2O: 1 },
  H2SO4: { H: 2, SO4: 1 }, HNO3: { H: 1, NO3: 1 }, 'Ba(OH)2': { Ba: 1, OH: 2 }, Na2S: { Na: 2, S: 1 }, Na3PO4: { Na: 3, PO4: 1 }, KBr: { K: 1, Br: 1 }, 'Pb(NO3)2': { Pb: 1, NO3: 2 } };

// Products. solid: shape of one unit, laid out on a grid [columns, rows, layers] with the given steps.
const spoke = (p, r) => { const l = Math.hypot(...p); return p.map((x) => (x / l) * r); };
const arms = (centre, n, parts, turn = 0) => [[centre, 0, 0, 0], ...ring(n, 1, turn).flatMap((p) => parts.map(([el, r]) => [el, ...spoke(p, r)]))];
const pairOf = (cation, anion, step) => ({ from: { [cation]: 1, [anion]: 1 }, lattice: [cation, anion, step] });
const MAKE = {
  AgCl: pairOf('Ag', 'Cl', 1.12), AgI: pairOf('Ag', 'I', 1.24), AgSCN: pairOf('Ag', 'SCN', 1.72), BaSO4: pairOf('Ba', 'SO4', 1.62), BaCO3: pairOf('Ba', 'CO3', 1.62),
  Ag2CO3: { from: { Ag: 2, CO3: 1 }, solid: [...CARBONATE, ['Ag', 0, 0, 0.9], ['Ag', 0, 0, -0.9]], steps: [1.9, 1.9, 2.6] },
  Ag2O: { from: { Ag: 2, OH: 2 }, solid: [['O', 0, 0, 0], ['Ag', 0.78, 0.42, 0], ['Ag', -0.78, 0.42, 0]], steps: [2.5, 1.5, 1.5], free: [WATER] },
  CuOH2: { from: { Cu: 1, OH: 2 }, solid: arms('Cu', 2, [['O', 0.82], ['H', 1.2]]), steps: [2.6, 1.15, 1.2] },
  MOH3: (m) => ({ from: { [m]: 1, OH: 3 }, solid: arms(m, 3, [['O', 0.82], ['H', 1.2]], 0.52), steps: [3, 1.9, 1.2] }),
  MOH3gas: (m) => ({ from: { [m]: 2, CO3: 3, H2O: 3 }, solid: arms(m, 3, [['O', 0.82], ['H', 1.2]], 0.52), twice: true, steps: [3, 1.9, 1.2], gas: [DIOXIDE, DIOXIDE, DIOXIDE] }),
  malachite: { from: { Cu: 2, CO3: 2, H2O: 1 }, solid: [...CARBONATE, ['Cu', 1.15, 0.35, 0], ['Cu', -1.15, 0.35, 0], ['O', 1.75, -0.25, 0], ['H', 2.1, -0.45, 0], ['O', -1.75, -0.25, 0], ['H', -2.1, -0.45, 0]], steps: [4.4, 1.7, 1.25], gas: [DIOXIDE] },
  CO2: { from: { CO3: 1, H: 2 }, free: [WATER], gas: [DIOXIDE] },
  water: { from: { H: 1, OH: 1 }, free: [WATER] },
  CuI: { from: { Cu: 2, I: 4 }, solid: [['Cu', 0, 0, 0], ['I', 1.2, 0, 0]], twice: true, steps: [2.4, 1.2, 1.2], shift: true, free: [[['I', 0.6, 0, 0], ['I', -0.6, 0, 0]]] },
  I2: { from: { Fe: 2, I: 2 }, free: [[['I', 0.6, 0, 0], ['I', -0.6, 0, 0]], ONE('Fe'), ONE('Fe')], turns: 'Fe' },
  CuSCN2: { from: { Cu: 1, SCN: 2 }, solid: arms('Cu', 2, [['N', 0.84], ['C', 1.44], ['S', 2.18]]), steps: [5, 1.15, 1.15] },
  FeSCN3: { from: { Fe: 1, SCN: 3 }, free: [arms('Fe', 3, [['N', 0.84], ['C', 1.44], ['S', 2.18]], 0.52)] },
};
const moved = (parts, x, y = 0, z = 0) => parts.map(([el, a, b, c]) => [el, a + x, b + y, c + z]);
const halide = (x, r, y) => ({ from: { Pb: 1, [x]: 2 }, solid: arms('Pb', 2, [[x, r]]), steps: [4, y, y] });
const phosphate3 = (m, r) => ({ from: { [m]: 3, PO4: 2 }, solid: [...moved(PHOSPHATE, -1.25), ...moved(PHOSPHATE, 1.25), [m, 0, 0, 0], [m, -1.25 - r, 0.3, 0], [m, 1.25 + r, 0.3, 0]], steps: [6.4, 1.75, 1.75] });
Object.assign(MAKE, {
  PbSO4: pairOf('Pb', 'SO4', 1.6), PbCO3: pairOf('Pb', 'CO3', 1.6), PbS: pairOf('Pb', 'S', 1.1), CuS: pairOf('Cu', 'S', 1), AgBr: pairOf('Ag', 'Br', 1.16), AlPO4: pairOf('Al', 'PO4', 1.5), FePO4: pairOf('Fe', 'PO4', 1.52),
  PbCl2: halide('Cl', 1.16, 1.3), PbBr2: halide('Br', 1.2, 1.36), PbI2: halide('I', 1.28, 1.5),
  PbOH2: { from: { Pb: 1, OH: 2 }, solid: arms('Pb', 2, [['O', 0.98], ['H', 1.36]]), steps: [3, 1.34, 1.34] },
  PbSCN2: { from: { Pb: 1, SCN: 2 }, solid: arms('Pb', 2, [['N', 0.98], ['C', 1.58], ['S', 2.32]]), steps: [5.4, 1.34, 1.34] },
  Ag2S: { from: { Ag: 2, S: 1 }, solid: [['S', 0, 0, 0], ['Ag', 0.86, 0.44, 0], ['Ag', -0.86, 0.44, 0]], steps: [2.7, 1.5, 1.3] },
  Ag3PO4: { from: { Ag: 3, PO4: 1 }, solid: [...PHOSPHATE, ['Ag', 1.25, 0, 0], ['Ag', -1.25, 0, 0], ['Ag', 0, 0, 1.25]], steps: [3.8, 1.75, 2.5] },
  Ba3PO42: phosphate3('Ba', 1.3), Pb3PO42: phosphate3('Pb', 1.28), Cu3PO42: phosphate3('Cu', 1.15),
  H2S: { from: { S: 1, H: 2 }, gas: [SULFIDE], gasName: 'H2S↑' },
  H3PO4: { from: { PO4: 1, H: 3 }, free: [[...PHOSPHATE, ...TETRA.slice(0, 3).map((p) => ['H', ...p.map((x) => x * 1.72)])]] },
  MOH3sulfide: { from: { Al: 2, S: 3, H2O: 6 }, solid: arms('Al', 3, [['O', 0.82], ['H', 1.2]], 0.52), twice: true, steps: [3, 1.9, 1.2], gas: [SULFIDE, SULFIDE, SULFIDE], gasName: 'H2S↑' },
  FeS: { from: { Fe: 2, S: 3 }, solid: [['Fe', 0, 0, 0], ['S', 1, 0, 0]], twice: true, steps: [2, 1, 1], shift: true, step: 1, free: [ONE('S')], freeName: 'S↓' },
  BaSO4water: { from: { Ba: 1, SO4: 1, H: 2, OH: 2 }, solid: [['Ba', 0, 0, 0], ...moved(ION.SO4[1], 1.62)], steps: [3.3, 1.62, 1.62], free: [WATER, WATER] },
  BaCu: { from: { Ba: 1, SO4: 1, Cu: 1, OH: 2 }, solid: [...moved([['Ba', 0, 0, 0], ...moved(ION.SO4[1], 1.62)], -3), ...moved(arms('Cu', 2, [['O', 0.82], ['H', 1.2]]), 1.3)], steps: [6.4, 1.62, 1.62] },
});
// pair: [portions of each (and of water), product, how many, grid, ionic equation, label of the product]
const SCENES = {
  'HCl+NaOH': [{ HCl: 8, NaOH: 8 }, MAKE.water, 8, null, 'H⁺ + OH⁻ → H2O', 'H2O'],
  'HCl+Na2CO3': [{ HCl: 12, Na2CO3: 6 }, MAKE.CO2, 6, null, 'CO3²⁻ + 2H⁺ → H2O + CO2↑', 'CO2↑'],
  'HCl+AgNO3': [{ HCl: 12, AgNO3: 12 }, MAKE.AgCl, 12, [4, 3, 2], 'Ag⁺ + Cl⁻ → AgCl↓', 'AgCl↓'],
  'NaOH+AlCl3': [{ NaOH: 18, AlCl3: 6 }, MAKE.MOH3('Al'), 6, [2, 1, 3], 'Al³⁺ + 3OH⁻ → Al(OH)3↓', 'Al(OH)3↓'],
  'NaOH+AgNO3': [{ NaOH: 12, AgNO3: 12 }, MAKE.Ag2O, 6, [1, 3, 2], '2Ag⁺ + 2OH⁻ → Ag2O↓ + H2O', 'Ag2O↓'],
  'NaOH+CuSO4': [{ NaOH: 16, CuSO4: 8 }, MAKE.CuOH2, 8, [1, 4, 2], 'Cu²⁺ + 2OH⁻ → Cu(OH)2↓', 'Cu(OH)2↓'],
  'NaOH+FeCl3': [{ NaOH: 18, FeCl3: 6 }, MAKE.MOH3('Fe'), 6, [2, 1, 3], 'Fe³⁺ + 3OH⁻ → Fe(OH)3↓', 'Fe(OH)3↓'],
  'Na2CO3+BaCl2': [{ Na2CO3: 8, BaCl2: 8 }, MAKE.BaCO3, 8, [4, 2, 2], 'Ba²⁺ + CO3²⁻ → BaCO3↓', 'BaCO3↓'],
  'Na2CO3+AlCl3': [{ AlCl3: 4, Na2CO3: 6, H2O: 6 }, MAKE.MOH3gas('Al'), 2, [2, 1, 2], '2Al³⁺ + 3CO3²⁻ + 3H2O → 2Al(OH)3↓ + 3CO2↑', 'Al(OH)3↓'],
  'Na2CO3+AgNO3': [{ Na2CO3: 6, AgNO3: 12 }, MAKE.Ag2CO3, 6, [3, 2, 1], '2Ag⁺ + CO3²⁻ → Ag2CO3↓', 'Ag2CO3↓'],
  'Na2CO3+CuSO4': [{ CuSO4: 8, Na2CO3: 8, H2O: 4 }, MAKE.malachite, 4, [1, 2, 2], '2Cu²⁺ + 2CO3²⁻ + H2O → (CuOH)2CO3↓ + CO2↑', '(CuOH)2CO3↓'],
  'Na2CO3+FeCl3': [{ FeCl3: 4, Na2CO3: 6, H2O: 6 }, MAKE.MOH3gas('Fe'), 2, [2, 1, 2], '2Fe³⁺ + 3CO3²⁻ + 3H2O → 2Fe(OH)3↓ + 3CO2↑', 'Fe(OH)3↓'],
  'Na2SO4+BaCl2': [{ Na2SO4: 8, BaCl2: 8 }, MAKE.BaSO4, 8, [4, 2, 2], 'Ba²⁺ + SO4²⁻ → BaSO4↓', 'BaSO4↓'],
  'NaCl+AgNO3': [{ NaCl: 12, AgNO3: 12 }, MAKE.AgCl, 12, [4, 3, 2], 'Ag⁺ + Cl⁻ → AgCl↓', 'AgCl↓'],
  'KI+AgNO3': [{ KI: 12, AgNO3: 12 }, MAKE.AgI, 12, [4, 3, 2], 'Ag⁺ + I⁻ → AgI↓', 'AgI↓'],
  'KI+CuSO4': [{ KI: 16, CuSO4: 8 }, MAKE.CuI, 4, [2, 2, 2], '2Cu²⁺ + 4I⁻ → 2CuI↓ + I2', 'CuI↓'],
  'KI+FeCl3': [{ KI: 8, FeCl3: 8 }, MAKE.I2, 4, null, '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I2', 'I2'],
  'KSCN+AgNO3': [{ KSCN: 8, AgNO3: 8 }, MAKE.AgSCN, 8, [4, 2, 2], 'Ag⁺ + SCN⁻ → AgSCN↓', 'AgSCN↓'],
  'KSCN+CuSO4': [{ KSCN: 12, CuSO4: 6 }, MAKE.CuSCN2, 6, [1, 3, 2], 'Cu²⁺ + 2SCN⁻ → Cu(SCN)2↓', 'Cu(SCN)2↓'],
  'KSCN+FeCl3': [{ KSCN: 12, FeCl3: 4 }, MAKE.FeSCN3, 4, null, 'Fe³⁺ + 3SCN⁻ → Fe(SCN)3', 'Fe(SCN)3'],
  'BaCl2+AgNO3': [{ BaCl2: 6, AgNO3: 12 }, MAKE.AgCl, 12, [4, 3, 2], 'Ag⁺ + Cl⁻ → AgCl↓', 'AgCl↓'],
  'BaCl2+CuSO4': [{ BaCl2: 8, CuSO4: 8 }, MAKE.BaSO4, 8, [4, 2, 2], 'Ba²⁺ + SO4²⁻ → BaSO4↓', 'BaSO4↓'],
  'AlCl3+AgNO3': [{ AlCl3: 4, AgNO3: 12 }, MAKE.AgCl, 12, [4, 3, 2], 'Ag⁺ + Cl⁻ → AgCl↓', 'AgCl↓'],
  'AgNO3+FeCl3': [{ AgNO3: 12, FeCl3: 4 }, MAKE.AgCl, 12, [4, 3, 2], 'Ag⁺ + Cl⁻ → AgCl↓', 'AgCl↓'],
  'H2SO4+NaOH': [{ H2SO4: 5, NaOH: 10 }, MAKE.water, 10, null, 'H⁺ + OH⁻ → H2O', 'H2O'],
  'H2SO4+Na2CO3': [{ H2SO4: 6, Na2CO3: 6 }, MAKE.CO2, 6, null, 'CO3²⁻ + 2H⁺ → H2O + CO2↑', 'CO2↑'],
  'H2SO4+BaCl2': [{ H2SO4: 8, BaCl2: 8 }, MAKE.BaSO4, 8, [4, 2, 2], 'Ba²⁺ + SO4²⁻ → BaSO4↓', 'BaSO4↓'],
  'H2SO4+Ba(OH)2': [{ H2SO4: 8, 'Ba(OH)2': 8 }, MAKE.BaSO4water, 8, [2, 2, 2], 'Ba²⁺ + 2OH⁻ + 2H⁺ + SO4²⁻ → BaSO4↓ + 2H2O', 'BaSO4↓'],
  'H2SO4+Na2S': [{ H2SO4: 6, Na2S: 6 }, MAKE.H2S, 6, null, 'S²⁻ + 2H⁺ → H2S↑', 'H2S↑'],
  'H2SO4+Na3PO4': [{ H2SO4: 6, Na3PO4: 4 }, MAKE.H3PO4, 4, null, 'PO4³⁻ + 3H⁺ → H3PO4', 'H3PO4'],
  'H2SO4+Pb(NO3)2': [{ H2SO4: 8, 'Pb(NO3)2': 8 }, MAKE.PbSO4, 8, [4, 2, 2], 'Pb²⁺ + SO4²⁻ → PbSO4↓', 'PbSO4↓'],
  'HNO3+NaOH': [{ HNO3: 8, NaOH: 8 }, MAKE.water, 8, null, 'H⁺ + OH⁻ → H2O', 'H2O'],
  'HNO3+Na2CO3': [{ HNO3: 12, Na2CO3: 6 }, MAKE.CO2, 6, null, 'CO3²⁻ + 2H⁺ → H2O + CO2↑', 'CO2↑'],
  'HNO3+Ba(OH)2': [{ HNO3: 10, 'Ba(OH)2': 5 }, MAKE.water, 10, null, 'H⁺ + OH⁻ → H2O', 'H2O'],
  'HNO3+Na2S': [{ HNO3: 12, Na2S: 6 }, MAKE.H2S, 6, null, 'S²⁻ + 2H⁺ → H2S↑', 'H2S↑'],
  'HNO3+Na3PO4': [{ HNO3: 12, Na3PO4: 4 }, MAKE.H3PO4, 4, null, 'PO4³⁻ + 3H⁺ → H3PO4', 'H3PO4'],
  'Ba(OH)2+HCl': [{ 'Ba(OH)2': 5, HCl: 10 }, MAKE.water, 10, null, 'H⁺ + OH⁻ → H2O', 'H2O'],
  'Ba(OH)2+Na2CO3': [{ 'Ba(OH)2': 8, Na2CO3: 8 }, MAKE.BaCO3, 8, [4, 2, 2], 'Ba²⁺ + CO3²⁻ → BaCO3↓', 'BaCO3↓'],
  'Ba(OH)2+Na2SO4': [{ 'Ba(OH)2': 8, Na2SO4: 8 }, MAKE.BaSO4, 8, [4, 2, 2], 'Ba²⁺ + SO4²⁻ → BaSO4↓', 'BaSO4↓'],
  'Ba(OH)2+AlCl3': [{ 'Ba(OH)2': 9, AlCl3: 6 }, MAKE.MOH3('Al'), 6, [2, 1, 3], 'Al³⁺ + 3OH⁻ → Al(OH)3↓', 'Al(OH)3↓'],
  'Ba(OH)2+AgNO3': [{ 'Ba(OH)2': 6, AgNO3: 12 }, MAKE.Ag2O, 6, [1, 3, 2], '2Ag⁺ + 2OH⁻ → Ag2O↓ + H2O', 'Ag2O↓'],
  'Ba(OH)2+CuSO4': [{ 'Ba(OH)2': 6, CuSO4: 6 }, MAKE.BaCu, 6, [1, 3, 2], 'Ba²⁺ + 2OH⁻ + Cu²⁺ + SO4²⁻ → BaSO4↓ + Cu(OH)2↓', 'BaSO4↓ + Cu(OH)2↓'],
  'Ba(OH)2+FeCl3': [{ 'Ba(OH)2': 9, FeCl3: 6 }, MAKE.MOH3('Fe'), 6, [2, 1, 3], 'Fe³⁺ + 3OH⁻ → Fe(OH)3↓', 'Fe(OH)3↓'],
  'Ba(OH)2+Na3PO4': [{ 'Ba(OH)2': 12, Na3PO4: 8 }, MAKE.Ba3PO42, 4, [1, 2, 2], '3Ba²⁺ + 2PO4³⁻ → Ba3(PO4)2↓', 'Ba3(PO4)2↓'],
  'Ba(OH)2+Pb(NO3)2': [{ 'Ba(OH)2': 8, 'Pb(NO3)2': 8 }, MAKE.PbOH2, 8, [1, 4, 2], 'Pb²⁺ + 2OH⁻ → Pb(OH)2↓', 'Pb(OH)2↓'],
  'Na2S+HCl': [{ Na2S: 6, HCl: 12 }, MAKE.H2S, 6, null, 'S²⁻ + 2H⁺ → H2S↑', 'H2S↑'],
  'Na2S+AlCl3': [{ AlCl3: 4, Na2S: 6, H2O: 12 }, MAKE.MOH3sulfide, 2, [2, 1, 2], '2Al³⁺ + 3S²⁻ + 6H2O → 2Al(OH)3↓ + 3H2S↑', 'Al(OH)3↓'],
  'Na2S+AgNO3': [{ Na2S: 6, AgNO3: 12 }, MAKE.Ag2S, 6, [1, 3, 2], '2Ag⁺ + S²⁻ → Ag2S↓', 'Ag2S↓'],
  'Na2S+CuSO4': [{ Na2S: 12, CuSO4: 12 }, MAKE.CuS, 12, [4, 3, 2], 'Cu²⁺ + S²⁻ → CuS↓', 'CuS↓'],
  'Na2S+FeCl3': [{ FeCl3: 8, Na2S: 12 }, MAKE.FeS, 4, [2, 2, 2], '2Fe³⁺ + 3S²⁻ → 2FeS↓ + S↓', 'FeS↓'],
  'Na2S+Pb(NO3)2': [{ Na2S: 12, 'Pb(NO3)2': 12 }, MAKE.PbS, 12, [4, 3, 2], 'Pb²⁺ + S²⁻ → PbS↓', 'PbS↓'],
  'Na3PO4+HCl': [{ Na3PO4: 4, HCl: 12 }, MAKE.H3PO4, 4, null, 'PO4³⁻ + 3H⁺ → H3PO4', 'H3PO4'],
  'Na3PO4+BaCl2': [{ BaCl2: 12, Na3PO4: 8 }, MAKE.Ba3PO42, 4, [1, 2, 2], '3Ba²⁺ + 2PO4³⁻ → Ba3(PO4)2↓', 'Ba3(PO4)2↓'],
  'Na3PO4+AlCl3': [{ AlCl3: 8, Na3PO4: 8 }, MAKE.AlPO4, 8, [4, 2, 2], 'Al³⁺ + PO4³⁻ → AlPO4↓', 'AlPO4↓'],
  'Na3PO4+AgNO3': [{ AgNO3: 18, Na3PO4: 6 }, MAKE.Ag3PO4, 6, [1, 3, 2], '3Ag⁺ + PO4³⁻ → Ag3PO4↓', 'Ag3PO4↓'],
  'Na3PO4+CuSO4': [{ CuSO4: 12, Na3PO4: 8 }, MAKE.Cu3PO42, 4, [1, 2, 2], '3Cu²⁺ + 2PO4³⁻ → Cu3(PO4)2↓', 'Cu3(PO4)2↓'],
  'Na3PO4+FeCl3': [{ FeCl3: 8, Na3PO4: 8 }, MAKE.FePO4, 8, [4, 2, 2], 'Fe³⁺ + PO4³⁻ → FePO4↓', 'FePO4↓'],
  'Na3PO4+Pb(NO3)2': [{ 'Pb(NO3)2': 12, Na3PO4: 8 }, MAKE.Pb3PO42, 4, [1, 2, 2], '3Pb²⁺ + 2PO4³⁻ → Pb3(PO4)2↓', 'Pb3(PO4)2↓'],
  'KBr+AgNO3': [{ KBr: 12, AgNO3: 12 }, MAKE.AgBr, 12, [4, 3, 2], 'Ag⁺ + Br⁻ → AgBr↓', 'AgBr↓'],
  'KBr+Pb(NO3)2': [{ KBr: 16, 'Pb(NO3)2': 8 }, MAKE.PbBr2, 8, [1, 4, 2], 'Pb²⁺ + 2Br⁻ → PbBr2↓', 'PbBr2↓'],
  'Pb(NO3)2+HCl': [{ 'Pb(NO3)2': 8, HCl: 16 }, MAKE.PbCl2, 8, [1, 4, 2], 'Pb²⁺ + 2Cl⁻ → PbCl2↓', 'PbCl2↓'],
  'Pb(NO3)2+NaOH': [{ 'Pb(NO3)2': 8, NaOH: 16 }, MAKE.PbOH2, 8, [1, 4, 2], 'Pb²⁺ + 2OH⁻ → Pb(OH)2↓', 'Pb(OH)2↓'],
  'Pb(NO3)2+Na2CO3': [{ 'Pb(NO3)2': 8, Na2CO3: 8 }, MAKE.PbCO3, 8, [4, 2, 2], 'Pb²⁺ + CO3²⁻ → PbCO3↓', 'PbCO3↓'],
  'Pb(NO3)2+Na2SO4': [{ 'Pb(NO3)2': 8, Na2SO4: 8 }, MAKE.PbSO4, 8, [4, 2, 2], 'Pb²⁺ + SO4²⁻ → PbSO4↓', 'PbSO4↓'],
  'Pb(NO3)2+NaCl': [{ 'Pb(NO3)2': 8, NaCl: 16 }, MAKE.PbCl2, 8, [1, 4, 2], 'Pb²⁺ + 2Cl⁻ → PbCl2↓', 'PbCl2↓'],
  'Pb(NO3)2+KI': [{ 'Pb(NO3)2': 8, KI: 16 }, MAKE.PbI2, 8, [1, 4, 2], 'Pb²⁺ + 2I⁻ → PbI2↓', 'PbI2↓'],
  'Pb(NO3)2+KSCN': [{ 'Pb(NO3)2': 6, KSCN: 12 }, MAKE.PbSCN2, 6, [1, 3, 2], 'Pb²⁺ + 2SCN⁻ → Pb(SCN)2↓', 'Pb(SCN)2↓'],
  'Pb(NO3)2+BaCl2': [{ 'Pb(NO3)2': 8, BaCl2: 8 }, MAKE.PbCl2, 8, [1, 4, 2], 'Pb²⁺ + 2Cl⁻ → PbCl2↓', 'PbCl2↓'],
  'Pb(NO3)2+AlCl3': [{ 'Pb(NO3)2': 9, AlCl3: 6 }, MAKE.PbCl2, 9, [1, 3, 3], 'Pb²⁺ + 2Cl⁻ → PbCl2↓', 'PbCl2↓'],
  'Pb(NO3)2+CuSO4': [{ 'Pb(NO3)2': 8, CuSO4: 8 }, MAKE.PbSO4, 8, [4, 2, 2], 'Pb²⁺ + SO4²⁻ → PbSO4↓', 'PbSO4↓'],
  'Pb(NO3)2+FeCl3': [{ 'Pb(NO3)2': 9, FeCl3: 6 }, MAKE.PbCl2, 9, [1, 3, 3], 'Pb²⁺ + 2Cl⁻ → PbCl2↓', 'PbCl2↓'],
};
export const SCENE_KEYS = Object.keys(SCENES);

const grid = ([nx, ny, nz], [sx, sy, sz]) => {
  const list = [];
  for (let z = 0; z < nz; z += 1) for (let y = 0; y < ny; y += 1) for (let x = 0; x < nx; x += 1) list.push({ at: [(x - (nx - 1) / 2) * sx, (y - (ny - 1) / 2) * sy, (z - (nz - 1) / 2) * sz], odd: (x + y + z) % 2, row: y + z });
  return list;
};
const far = (slot) => Math.hypot(...slot.at);

// Returns groups (ions and molecules) and atoms: { el, from: [group, offset], to: [group, offset], event }.
export function buildScene(a, b) {
  const scene = SCENES[`${a}+${b}`] || SCENES[`${b}+${a}`];
  const portions = scene ? scene[0] : { [a]: 6, [b]: 6 };
  const groups = []; const pool = {};
  Object.entries(portions).forEach(([salt, n]) => Object.entries(SALT[salt]).forEach(([ion, k]) => {
    for (let i = 0; i < n * k; i += 1) { groups.push({ kind: 'free', name: ION[ion][0], ion }); (pool[ion] ||= []).push(groups.length - 1); }
  }));
  const atoms = []; let events = 0;
  const join = (ions, ends) => {
    const taken = ions.flatMap((g) => { groups[g].joins = events; return ION[groups[g].ion][1].map(([el, ...at]) => ({ el, g, at })); });
    ends.forEach(({ g, parts, shift }) => { groups[g].born = events; parts.forEach(([el, ...at]) => {
      const index = taken.findIndex((atom) => atom.el === el);
      if (index < 0) throw new Error(`${a}+${b}: no ${el} left`);
      const [atom] = taken.splice(index, 1);
      atoms.push({ el, from: [atom.g, atom.at], to: [g, shift ? at.map((v, i) => v + shift[i]) : at], event: events });
    }); });
    if (taken.length) throw new Error(`${a}+${b}: ${taken.length} atoms lost`);
    events += 1;
  };
  const add = (kind, name) => { groups.push({ kind, name }); return groups.length - 1; };
  let radius = 0;
  if (scene) {
    const [, make, count, size, , label] = scene;
    if (make.lattice) {
      const [cation, anion, step] = make.lattice;
      const solid = add('solid', label); const slots = grid(size, [step, step, step]).sort((p, q) => far(p) - far(q));
      radius = far(slots.at(-1)) + step * 0.5;
      const even = slots.filter((slot) => !slot.odd); const odd = slots.filter((slot) => slot.odd);
      for (let i = 0; i < count; i += 1) {
        join([pool[cation].shift()], [{ g: solid, parts: ION[cation][1], shift: even[i].at }]);
        join([pool[anion].shift()], [{ g: solid, parts: ION[anion][1], shift: odd[i].at }]);
      }
    } else {
      const solid = make.solid ? add('solid', label) : -1;
      const slots = make.solid ? grid(size, make.steps).sort((p, q) => far(p) - far(q)) : [];
      if (slots.length) radius = far(slots.at(-1)) + 1.3;
      if (make.shift) slots.forEach((slot) => { slot.at[0] -= (make.step || 1.2) / 2; if (slot.row % 2) slot.flip = true; });
      for (let i = 0; i < count; i += 1) {
        const ions = Object.entries(make.from).flatMap(([ion, n]) => pool[ion].splice(0, n));
        const ends = [];
        if (make.solid) (make.twice ? [slots[2 * i], slots[2 * i + 1]] : [slots[i]]).forEach((slot) => ends.push({ g: solid, parts: slot.flip ? [[make.solid[1][0], 0, 0, 0], [make.solid[0][0], make.step || 1.2, 0, 0]] : make.solid, shift: slot.at }));
        (make.free || []).forEach((parts) => ends.push({ g: add('free', parts === WATER ? 'H2O' : make.freeName ? make.freeName : parts.length === 1 ? 'Fe²⁺' : parts[0][0] === 'I' ? 'I2' : label), parts }));
        (make.gas || []).forEach((parts) => ends.push({ g: add('gas', make.gasName || 'CO2↑'), parts }));
        join(ions, ends);
      }
    }
  }
  // Everything else just keeps swimming.
  Object.values(pool).flat().forEach((g) => ION[groups[g].ion][1].forEach(([el, ...at]) => atoms.push({ el, from: [g, at], to: [g, at], event: -1 })));
  const bystanders = [...new Set(Object.entries(pool).filter(([, list]) => list.length).map(([ion]) => ION[ion][0]))];
  return { groups, atoms, events, radius, equation: scene?.[4] || null, bystanders };
}

export const ION_TEXT = {
  uz: { open: "Ionlarni ko'rish", close: 'Kolbaga qaytish', again: 'Boshidan', time: 'Reaksiya vaqti', idle: "Reaksiyada qatnashmaydi", none: "Ionlar birikmaydi: reaksiya yo'q", note: 'Sxema: zarrachalar kattalashtirilgan, erituvchi suv ko\'rsatilmagan', fail: '3D bu qurilmada ochilmadi' },
  ru: { open: 'Увидеть ионы', close: 'Назад к колбе', again: 'Сначала', time: 'Ход реакции', idle: 'Не участвуют', none: 'Ионы не соединяются: реакции нет', note: 'Схема: частицы увеличены, вода-растворитель не показана', fail: '3D не открылось на этом устройстве' },
  en: { open: 'See the ions', close: 'Back to the flask', again: 'Start over', time: 'Course of the reaction', idle: 'Take no part', none: 'The ions do not combine: no reaction', note: 'A diagram: particles are enlarged and the water around them is left out', fail: '3D did not open on this device' },
};
