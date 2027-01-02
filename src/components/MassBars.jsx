import { useEffect, useState } from 'react';
import { SWATCH } from '../utils/flaskLab';
import { Formula } from './FlaskStage';

const TONES = ['#4f66cf', '#2e9c8c', '#c9873a', '#8a5bb5'];
// Mass before and after the reaction: the same length, divided differently.
export const parts = (result, start) => {
  const before = result.left.map((item, i) => ({ formula: item.id, grams: item.start, colour: TONES[i] }));
  const after = [
    ...result.products.map((item, i) => ({ formula: item.formula, grams: item.grams, colour: item.formula.endsWith('↓') && SWATCH[result.effect] && !['clear', 'gas'].includes(result.effect) ? SWATCH[result.effect] : TONES[2 + (i % 2)], solid: item.formula.endsWith('↓') })),
    ...result.left.filter((item) => item.rest > 1e-6).map((item) => ({ formula: item.id, grams: item.rest, colour: TONES[result.left.indexOf(item)] })),
  ];
  if (result.water > 0) before.push({ formula: 'H2O', grams: result.water, colour: '#9fb4c8' });
  return start ? before : after;
};
function Bar({ list, name, open }) {
  const total = list.reduce((sum, item) => sum + item.grams, 0);
  return (
    <div className="mass-row">
      <span>{name}</span>
      <div>{list.map((item) => {
        const share = item.grams / total;
        return <i className={item.solid ? 'is-solid' : ''} key={item.formula} style={{ flexGrow: open ? Math.max(share, 0.012) : 0.5, background: item.colour }}>{share > 0.2 && <b><Formula text={item.formula} /></b>}</i>;
      })}</div>
    </div>
  );
}
export default function MassBars({ result, before, after }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const frame = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true))); return () => cancelAnimationFrame(frame); }, []);
  return <div aria-hidden="true" className="mass-bars"><Bar list={parts(result, true)} name={before} open={open} /><Bar list={parts(result, false)} name={after} open={open} /></div>;
}
