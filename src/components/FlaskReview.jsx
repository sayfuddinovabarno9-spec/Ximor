import { EFFECTS, fits, mix } from '../utils/flaskLab';
import { Formula } from './FlaskStage';

const TEXT = {
  uz: { title: 'Qanday topish mumkin edi', start: 'Boshida', after: 'dan keyin', proven: "Sinovlaringiz javobni to'liq isbotladi.", open: (n) => `Sinovlaringizga ${n} ta modda mos kelardi: javobni taxmin qilishga to'g'ri kelardi.`, short: 'Eng qisqa yo\'l', tests: 'sinov', same: "Bundan qisqa yo'l yo'q." },
  ru: { title: 'Как это можно было вычислить', start: 'Вначале', after: 'после', proven: 'Ваши пробы полностью доказали ответ.', open: (n) => `Под ваши пробы подходило веществ: ${n}. Оставалось только угадывать.`, short: 'Самый короткий путь', tests: 'проб', same: 'Короче пути нет.' },
  en: { title: 'How it could be worked out', start: 'At the start', after: 'after', proven: 'Your tests proved the answer completely.', open: (n) => `${n} substances matched your tests, so the rest was a guess.`, short: 'Shortest way', tests: 'tests', same: 'There is no shorter way.' },
};
// The fewest reagents that leave only the hidden substance.
export function shortest(hidden, shelf, suspects) {
  const alone = (ids) => fits(ids.map((id) => ({ added: id, effect: mix(hidden, id).effect })), suspects).length === 1;
  let sets = [[]];
  for (let size = 1; size <= 4; size += 1) {
    sets = sets.flatMap((set) => shelf.slice(set.length ? shelf.indexOf(set.at(-1)) + 1 : 0).map((id) => [...set, id]));
    const good = sets.find(alone);
    if (good) return good;
  }
  return null;
}
export default function FlaskReview({ hidden, lang, shelf, suspects, tests }) {
  const t = TEXT[lang];
  const steps = tests.map((_, i) => fits(tests.slice(0, i + 1), suspects));
  const left = steps.at(-1) || suspects;
  const gone = (id) => steps.findIndex((list) => !list.includes(id));
  const best = shortest(hidden, shelf, suspects);
  return (
    <section className="lab-review">
      <h2>{t.title}</h2>
      <ol>
        {[suspects, ...steps].map((list, i) => (
          <li key={i}>
            <span>{i ? <>{lang !== 'uz' && `${t.after} `}<b><Formula text={tests[i - 1].added} /></b>{lang === 'uz' && ` ${t.after}`}</> : t.start}</span>
            <i>{suspects.map((id) => <u className={list.includes(id) ? (id === hidden ? 'is-it' : 'is-in') : ''} key={id} />)}</i>
            <em>{list.length}</em>
          </li>
        ))}
      </ol>
      <div className="lab-suspects">{suspects.map((id) => <span className={id === hidden ? 'is-it' : gone(id) < 0 ? '' : 'is-gone'} key={id}><Formula text={id} /></span>)}</div>
      <p className="kun-why">{left.length === 1 ? t.proven : t.open(left.length)}</p>
      {best && (best.length < tests.length || left.length > 1
        ? <p className="kun-why">{t.short}: {best.map((id, i) => <span key={id}>{i > 0 && ', '}<b><Formula text={id} /></b> ({EFFECTS[mix(hidden, id).effect][lang]})</span>)}</p>
        : <p className="kun-why">{t.same}</p>)}
    </section>
  );
}
