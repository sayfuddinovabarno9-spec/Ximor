import { molarMass } from './reactionMass';

// Tasks for the laboratory. make: [solid, gas or salt, grams]; only: nothing else but these may be left;
// effect: how it has to look; clean: no starting substance left over; not: must not form.
export const ORDERS = [
  { effect: 'black' },
  { effect: 'red' },
  { make: ['BaSO4↓', 2.33] },
  { make: ['CO2↑', 0.44], clean: true },
  { make: ['PbI2↓', 4.61], clean: true },
  { make: ['Cu(OH)2↓', 1.95], clean: true },
  { make: ['NaHCO3', 0.84], not: 'CO2↑' },
  { make: ['Ag3PO4↓', 4.19], clean: true },
  { make: ['Na[Al(OH)4]', 1.18], not: 'Al(OH)3↓' },
  { only: ['BaSO4↓', 'H2O'] },
  { make: ['Fe(OH)3↓', 2.14], clean: true, not: 'CO2↑' },
  { make: ['PbSO4↓', 3.03], only: ['PbSO4↓', 'HNO3'] },
];
const NEAR = 0.02; // two per cent either way
const KEY = 'lab_orders';
export const readStars = () => { try { const list = JSON.parse(localStorage.getItem(KEY)); return ORDERS.map((_, i) => Number(list?.[i]) || 0); } catch { return ORDERS.map(() => 0); } };
export const saveStars = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ } };
export const massOf = (formula) => Number(molarMass(formula).toFixed(1));

// Every condition of the task with whether it is met: [{ kind, ok, ... }]
export function judge(order, result) {
  const grams = (formula) => result.products.find((item) => item.formula === formula)?.grams || 0;
  const rest = result.left.filter((item) => item.rest > item.start * NEAR);
  const checks = [];
  if (order.effect) checks.push({ kind: 'effect', effect: order.effect, ok: result.effect === order.effect });
  if (order.make) { const [formula, want] = order.make; const got = grams(formula); checks.push({ kind: 'make', formula, want, got, ok: Math.abs(got - want) <= want * NEAR + 1e-9 }); }
  if (order.only) {
    const extra = result.products.filter((item) => !order.only.includes(item.formula)).map((item) => item.formula);
    checks.push({ kind: 'only', list: order.only, ok: result.equations.length > 0 && !extra.length && !rest.length && order.only.every((item) => grams(item) > 0) });
  } else if (order.clean) checks.push({ kind: 'clean', ok: result.equations.length > 0 && !rest.length });
  if (order.not) checks.push({ kind: 'not', formula: order.not, ok: grams(order.not) === 0 && result.equations.length > 0 });
  return checks;
}
