// Masses for the free-mixing lab. Every reaction is taken to run to completion.
import { mix } from './flaskLab';

const ATOM = {
  H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, Al: 26.982, S: 32.06, Cl: 35.45, K: 39.098,
  Fe: 55.845, Cu: 63.546, Ag: 107.868, I: 126.904, Ba: 137.327, P: 30.974, Br: 79.904, Pb: 207.2,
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

// Too much alkali dissolves these solids again.
const DISSOLVE = {
  'AlCl3+NaOH': 'Al(OH)3↓ + NaOH = Na[Al(OH)4]', 'AlCl3+Ba(OH)2': '2Al(OH)3↓ + Ba(OH)2 = Ba[Al(OH)4]2',
  'Pb(NO3)2+NaOH': 'Pb(OH)2↓ + 2NaOH = Na2[Pb(OH)4]', 'Pb(NO3)2+Ba(OH)2': 'Pb(OH)2↓ + Ba(OH)2 = Ba[Pb(OH)4]',
};
// An acid takes these salts apart step by step; gas comes off only at the last one.
const STEPS = {
  'Na2CO3+HCl': ['Na2CO3 + HCl = NaHCO3 + NaCl', 'NaHCO3 + HCl = NaCl + H2O + CO2↑'],
  'Na2CO3+HNO3': ['Na2CO3 + HNO3 = NaHCO3 + NaNO3', 'NaHCO3 + HNO3 = NaNO3 + H2O + CO2↑'],
  'Na2CO3+H2SO4': ['2Na2CO3 + H2SO4 = 2NaHCO3 + Na2SO4', '2NaHCO3 + H2SO4 = Na2SO4 + 2H2O + 2CO2↑'],
  'Na2S+HCl': ['Na2S + HCl = NaHS + NaCl', 'NaHS + HCl = NaCl + H2S↑'],
  'Na2S+HNO3': ['Na2S + HNO3 = NaHS + NaNO3', 'NaHS + HNO3 = NaNO3 + H2S↑'],
  'Na2S+H2SO4': ['2Na2S + H2SO4 = 2NaHS + Na2SO4', '2NaHS + H2SO4 = Na2SO4 + 2H2S↑'],
  'Na3PO4+HCl': ['Na3PO4 + HCl = Na2HPO4 + NaCl', 'Na2HPO4 + HCl = NaH2PO4 + NaCl', 'NaH2PO4 + HCl = H3PO4 + NaCl'],
  'Na3PO4+HNO3': ['Na3PO4 + HNO3 = Na2HPO4 + NaNO3', 'Na2HPO4 + HNO3 = NaH2PO4 + NaNO3', 'NaH2PO4 + HNO3 = H3PO4 + NaNO3'],
  'Na3PO4+H2SO4': ['2Na3PO4 + H2SO4 = 2Na2HPO4 + Na2SO4', '2Na2HPO4 + H2SO4 = 2NaH2PO4 + Na2SO4', '2NaH2PO4 + H2SO4 = 2H3PO4 + Na2SO4'],
};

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
  const find = (table) => table[`${a.id}+${b.id}`] || table[`${b.id}+${a.id}`];
  const steps = find(STEPS);
  const dissolve = find(DISSOLVE);

  if (steps) {
    // Enough acid for everything: the usual single equation says it all.
    const [left] = parse(first.equation);
    const salt = left.find(({ formula }) => steps[0].includes(formula) && formula.startsWith('Na'));
    const acid = left.find((item) => item !== salt);
    if (amounts[acid.formula] / acid.count >= amounts[salt.formula] / salt.count - 1e-9) { run(amounts, first.equation); equations.push(first.equation); } else {
      steps.forEach((step) => { if (run(amounts, step)) equations.push(step); });
      if (effect === 'gas') {
        const name = salt.formula === 'Na2S' ? 'Sulfide' : '';
        if (equations.length === steps.length) special = `someGas${name}`; else { effect = 'clear'; special = `noGas${name}`; }
      }
    }
  } else if (first.equation) {
    run(amounts, first.equation);
    equations.push(first.equation);
    if (dissolve && run(amounts, dissolve)) {
      equations.push(dissolve);
      if (['Al(OH)3↓', 'Pb(OH)2↓'].some((solid) => amounts[solid])) special = 'partlyDissolved'; else { effect = 'clear'; special = 'dissolved'; }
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
