import { Fragment } from 'react';
import { EFFECTS, SIGN, SOLUTIONS, SWATCH } from '../utils/flaskLab';

// The results table and the "what is where" fields, shared by the unlabelled flasks and the class battle.
export const BOARD_TEXT = {
  uz: {
    table: 'Ikki kolbani aralashtirish uchun katakni bosing', assign: 'Qaysi kolbada nima?', flask: 'Kolba', choose: 'tanlang', given: 'Kolbalarda', mixing: 'Kuzating…',
    fixed: "{n} tadan {k} tasi to'g'ri. Xato tekshiruv bitta sinov hisoblanadi.", check: 'Tekshirish', sign: "↓ cho'kma, ↑ gaz, – o'zgarish yo'q, belgisiz rang: eritmaning o'z rangi",
  },
  ru: {
    table: 'Нажмите на клетку, чтобы смешать две колбы', assign: 'Что в какой колбе?', flask: 'Колба', choose: 'выберите', given: 'В колбах', mixing: 'Смотрите…',
    fixed: 'Верно {k} из {n}. Неудачная проверка считается за одну пробу.', check: 'Проверить', sign: '↓ осадок, ↑ газ, – без изменений, цвет без знака: окраска раствора',
  },
  en: {
    table: 'Tap a square to mix two flasks', assign: 'What is in each flask?', flask: 'Flask', choose: 'choose', given: 'In the flasks', mixing: 'Watch…',
    fixed: '{k} of {n} correct. A failed check counts as one test.', check: 'Check', sign: '↓ solid, ↑ gas, – no change, colour without a sign means a coloured solution',
  },
};
export const fill = (text, values) => text.replace(/\{(\w)\}/g, (_, key) => values[key]);

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const flat = (formula) => formula.replace(/\d/g, (digit) => SUB[digit]); // <option> cannot hold <sub>
const DARK = new Set(['brown', 'rust', 'black', 'red', 'iodine', 'rustgas', 'cui', 'blue', 'tealgas']);
export const pairKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const inOrder = (ids) => SOLUTIONS.map((item) => item.id).filter((id) => ids.includes(id));

// One substance can only be in one flask.
export const withName = (names, index, id) => {
  const next = Object.fromEntries(Object.entries(names).filter(([, value]) => value !== id));
  if (id) next[index] = id; else delete next[index];
  return next;
};

// results: { "0-1": effect }, colours: the colour of each flask or null.
export function MixGrid({ colours, results, open, locked, frozen, onTap, lang, hint }) {
  const t = BOARD_TEXT[lang];
  const numbers = colours.map((_, index) => index);
  return (
    <>
      <div aria-label={t.table} className="lab-grid" role="group" style={{ '--n': colours.length }}>
        <span />
        {numbers.map((index) => <b key={index}>{index + 1}</b>)}
        {numbers.map((row) => (
          <Fragment key={row}>
            <b>{row + 1}</b>
            {numbers.map((column) => {
              if (row === column) return <i key={column} style={colours[row] ? { background: SWATCH[colours[row]] } : undefined} />;
              const key = pairKey(row, column);
              const effect = results[key];
              return (
                <button
                  aria-label={`${t.flask} ${Math.min(row, column) + 1} + ${Math.max(row, column) + 1}${effect ? `: ${EFFECTS[effect][lang]}` : ''}`}
                  className={`${effect ? 'is-known' : ''} ${open === key ? 'is-open' : ''}`} disabled={locked || (frozen && !effect)} key={column} onClick={() => onTap(row, column)}
                  style={effect && effect !== 'clear' ? { background: SWATCH[effect], color: DARK.has(effect) ? '#fff' : '#1b2233' } : undefined} type="button"
                >{effect ? SIGN[effect] || (effect === 'clear' ? '–' : '') : ''}</button>
              );
            })}
          </Fragment>
        ))}
      </div>
      <p aria-live="polite" className="lab-hint">
        {hint || (locked ? t.mixing : open && results[open]
          ? <><b>{open.split('-').map((value) => Number(value) + 1).join(' + ')}</b>: {EFFECTS[results[open]][lang]}</>
          : t.table)}
      </p>
      {Object.keys(results).length > 0 && <p className="lab-hint">{t.sign}</p>}
    </>
  );
}

export function NameFields({ size, given, names, onName, disabled, lang }) {
  const t = BOARD_TEXT[lang];
  return (
    <>
      <h2 className="kun-question">{t.assign}</h2>
      <div className="lab-names">
        {Array.from({ length: size }, (_, index) => (
          <label key={index}>
            <span>{index + 1}</span>
            <select aria-label={`${t.flask} ${index + 1}`} disabled={disabled} onChange={(event) => onName(index, event.target.value)} value={names[index] || ''}>
              <option value="">{t.choose}</option>
              {given.map((option) => <option key={option} value={option}>{flat(option)}</option>)}
            </select>
          </label>
        ))}
      </div>
    </>
  );
}
