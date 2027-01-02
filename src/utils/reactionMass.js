// Masses for the free-mixing lab. Every reaction is taken to run to completion.
import { mix } from './flaskLab';

const ATOM = {
  H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, Al: 26.982, S: 32.06, Cl: 35.45, K: 39.098,
  Fe: 55.845, Cu: 63.546, Ag: 107.868, I: 126.904, Ba: 137.327,
};
const plain = (formula) => formula.replace(/[↓↑]/g, '');

export function molarMass(formula) {
  const stack = [0];
  for (const [, atom, count, open, , group] of plain(formula).matchAll(/([A-Z][a-z]?)(\d*)|([([])|([)\]])(\d*)/g)) {
    if (open) stack.push(0);
    else if (atom) stack[stack.length - 1] += ATOM[atom] * (Number(count) || 1);
    else { const inner = stack.pop(); stack[stack.length - 1] += inner * (Number(group) || 1); }
  }
  return stack[0];
}
const side = (text) => text.split(' + ').map((term) => {
  const [, count, formula] = term.trim().match(/^(\d*)(.+)$/);
  return { count: Number(count) || 1, formula };
});
const parse = (equation) => equation.split(' = ').map(side);

// Runs one reaction as far as the amounts (in moles) allow and returns how far it went.
function run(amounts, equation) {
  const [left, right] = parse(equation);
  // Water comes from the solution, so it never runs out.
  const extent = Math.min(...left.filter(({ formula }) => formula !== 'H2O').map(({ count, formula }) => (amounts[formula] || 0) / count));
  if (extent <= 1e-9) return 0;
  left.forEach(({ count, formula }) => { amounts[formula] = (amounts[formula] || 0) - extent * count; if (formula !== 'H2O' && amounts[formula] < 1e-9) amounts[formula] = 0; });
  right.forEach(({ count, formula }) => { amounts[formula] = (amounts[formula] || 0) + extent * count; });
  return extent;
}

const ALUMINATE = 'Al(OH)3↓ + NaOH = Na[Al(OH)4]';
const TO_BICARBONATE = 'Na2CO3 + HCl = NaHCO3 + NaCl';
const FROM_BICARBONATE = 'NaHCO3 + HCl = NaCl + H2O + CO2↑';

// taken: [{ id, grams }, { id, grams }]
export function react(taken) {
  const [a, b] = taken;
  const amounts = {};
  taken.forEach(({ id, grams }) => { amounts[id] = grams / molarMass(id); });
  // The coloured solution is the one being added, as in the clips.
  const first = mix(a.id, b.id);
  let { effect } = first.effect.endsWith('tint') || mix(b.id, a.id).effect.endsWith('tint')
    ? { effect: [first.effect, mix(b.id, a.id).effect].find((item) => item.endsWith('tint')) } : first;
  const bothColoured = mix(a.id, b.id).effect.endsWith('tint') && mix(b.id, a.id).effect.endsWith('tint');
  const equations = [];
  let special = null;
  const is = (x, y) => (a.id === x && b.id === y) || (a.id === y && b.id === x);

  if (is('HCl', 'Na2CO3')) {
    const ratio = amounts.HCl / amounts.Na2CO3;
    if (ratio >= 2 - 1e-9) { run(amounts, first.equation); equations.push(first.equation); } else {
      run(amounts, TO_BICARBONATE);
      equations.push(TO_BICARBONATE);
      if (run(amounts, FROM_BICARBONATE)) { equations.push(FROM_BICARBONATE); special = 'someGas'; } else { effect = 'clear'; special = 'noGas'; }
    }
  } else if (first.equation) {
    run(amounts, first.equation);
    equations.push(first.equation);
    if (is('NaOH', 'AlCl3') && run(amounts, ALUMINATE)) {
      equations.push(ALUMINATE);
      if (amounts['Al(OH)3↓']) special = 'partlyDissolved'; else { effect = 'clear'; special = 'dissolved'; }
    }
  }
  const grams = (formula) => (amounts[formula] || 0) * molarMass(formula);
  const ids = taken.map((item) => item.id);
  const left = taken.map(({ id, grams: start }) => ({ id, start, rest: grams(id) }));
  const products = Object.keys(amounts).filter((formula) => !ids.includes(formula) && grams(formula) > 1e-6).map((formula) => ({ formula, grams: grams(formula) }));
  const used = equations.length ? left.filter((item) => item.rest < 1e-6).map((item) => item.id) : [];
  const water = Math.max(0, -grams('H2O')); // taken from the solution
  return { water, effect: bothColoured ? null : effect, equations, left, products, used, special };
}
export const neat = (value) => {
  if (value === 0) return '0';
  if (value < 0.01) return '<0.01';
  return String(Number(value.toFixed(value < 1 ? 3 : 2)));
};
