import { useEffect, useState } from 'react';
import MassBars from '../components/MassBars';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { ALL, EFFECTS, PAIR_KEYS, SWATCH, mixAny } from '../utils/flaskLab';
import { foundReactions, pairName, saveFound } from '../utils/games';
import { ORDERS, judge, massOf, readStars, saveStars } from '../utils/labOrders';
import { neat, react } from '../utils/reactionMass';
import '../daily-reaction.css';
import '../flask-lab.css';

const TEXT = {
  uz: {
    free: 'Erkin', orders: 'Buyurtmalar', order: 'Buyurtma', molar: 'M, g/mol', want_effect: "Kolbada shu ko'rinsin", want_make: 'Hosil qiling', want_clean: "Boshlang'ich moddalardan hech narsa qolmasin", want_only: 'Kolbada faqat shular qolsin', want_not: "Hosil bo'lmasin", near: 'Xato 2% gacha mumkin.', got1: 'chiqdi', ok: 'Buyurtma bajarildi', bad: 'Hali emas', nextOrder: 'Keyingi buyurtma', retry: "Grammni to'g'rilash", other: 'Boshqa moddalar', all: 'Hamma buyurtma bajarildi', before: 'Oldin', after: 'Keyin', stars: 'Yulduzlar',
    noGasSulfide: 'Kislota kam: sulfid faqat gidrosulfidga aylandi, gaz chiqmadi.', someGasSulfide: 'Kislota hammasiga yetmadi: gidrosulfidning bir qismi qoldi.', found: 'Ochildi', fresh1: 'Yangi reaksiya ochildi', acids: 'Kislotalar', bases: 'Asoslar', salts: 'Tuzlar',
    title: 'Laboratoriya', pick: 'Ikkita modda tanlang', grams: 'g', amount: 'massasi, gramm', mix: 'Aralashtirish', mixing: 'Kuzating…', clear: 'Tozalash', again: "Yana ko'rish", fresh: 'Yangi aralashma', change: "Grammni o'zgartirish",
    hint: 'Erigan moddaning massasi, suvsiz.', took: 'Olindi', left: 'Qoldi', got: "Hosil bo'ldi", usedUp: 'Birinchi tugadi', both: 'Ikkalasi ham qoldiqsiz reaksiyaga kirishdi',
    nothing: "Reaksiya ketmaydi: ikkala modda ham eritmada o'zgarishsiz qoladi.", water: 'Reaksiyaga eritmadan suv ham kirishdi',
    note: "Hisob reaksiya oxirigacha boradi deb olingan. Video reaksiyaning ko'rinishini ko'rsatadi, miqdorini emas.", noClip: "Ikkala eritma ham rangli. Bu aralashma uchun video hali yo'q.",
    invisible: "Reaksiya ketdi, lekin uni ko'z bilan ko'rib bo'lmaydi.",
    noGas: "Kislota kam: karbonat faqat gidrokarbonatga aylandi, gaz chiqmadi.", someGas: 'Kislota hammasiga yetmadi: gidrokarbonatning bir qismi qoldi.',
    dissolvedShort: "cho'kma tushib, erib ketdi", dissolved: "Ishqor ortiqcha: oq cho'kma tushib, keyin to'liq erib ketdi. Videoda faqat oxirgi, tiniq eritma ko'rinadi.", partlyDissolved: "Ishqor biroz ortiqcha: cho'kmaning bir qismi erib ketdi.",
  },
  ru: {
    free: 'Свободно', orders: 'Заказы', order: 'Заказ', molar: 'M, г/моль', want_effect: 'В колбе должно быть видно', want_make: 'Получите', want_clean: 'Исходных веществ не должно остаться', want_only: 'В колбе должны остаться только', want_not: 'Не должно образоваться', near: 'Допускается ошибка до 2%.', got1: 'вышло', ok: 'Заказ выполнен', bad: 'Пока нет', nextOrder: 'Следующий заказ', retry: 'Исправить граммы', other: 'Другие вещества', all: 'Все заказы выполнены', before: 'До', after: 'После', stars: 'Звёзды',
    noGasSulfide: 'Кислоты мало: сульфид перешёл только в гидросульфид, газ не выделился.', someGasSulfide: 'Кислоты не хватило на всё: часть гидросульфида осталась.', found: 'Открыто', fresh1: 'Открыта новая реакция', acids: 'Кислоты', bases: 'Основания', salts: 'Соли',
    title: 'Лаборатория', pick: 'Выберите два вещества', grams: 'г', amount: 'масса, граммы', mix: 'Смешать', mixing: 'Смотрите…', clear: 'Очистить', again: 'Посмотреть ещё раз', fresh: 'Новая смесь', change: 'Изменить граммы',
    hint: 'Масса растворённого вещества, без воды.', took: 'Взяли', left: 'Осталось', got: 'Получилось', usedUp: 'Закончилось первым', both: 'Оба вещества израсходованы полностью',
    nothing: 'Реакции нет: оба вещества остаются в растворе без изменений.', water: 'В реакцию вступила и вода из раствора',
    note: 'Расчёт для реакции, которая идёт до конца. Видео показывает вид реакции, а не количество.', noClip: 'Оба раствора цветные. Для этой смеси видео пока нет.',
    invisible: 'Реакция прошла, но глазом её не видно.',
    noGas: 'Кислоты мало: карбонат перешёл только в гидрокарбонат, газ не выделился.', someGas: 'Кислоты не хватило на всё: часть гидрокарбоната осталась.',
    dissolvedShort: 'осадок выпал и растворился', dissolved: 'Щёлочь в избытке: белый осадок выпал, а потом полностью растворился. На видео только итоговый прозрачный раствор.', partlyDissolved: 'Щёлочи чуть больше, чем нужно: часть осадка растворилась.',
  },
  en: {
    free: 'Free', orders: 'Orders', order: 'Order', molar: 'M, g/mol', want_effect: 'The flask must show', want_make: 'Make', want_clean: 'None of the starting substances may be left', want_only: 'Only these may be left in the flask', want_not: 'Must not form', near: 'An error of up to 2% is allowed.', got1: 'you got', ok: 'Order completed', bad: 'Not yet', nextOrder: 'Next order', retry: 'Correct the grams', other: 'Other substances', all: 'All orders completed', before: 'Before', after: 'After', stars: 'Stars',
    noGasSulfide: 'Too little acid: the sulfide only turned into hydrosulfide, so no gas came off.', someGasSulfide: 'Not enough acid for everything: some hydrosulfide is left.', found: 'Discovered', fresh1: 'New reaction discovered', acids: 'Acids', bases: 'Bases', salts: 'Salts',
    title: 'Laboratory', pick: 'Choose two substances', grams: 'g', amount: 'mass, grams', mix: 'Mix', mixing: 'Watch…', clear: 'Clear', again: 'Watch again', fresh: 'New mixture', change: 'Change the grams',
    hint: 'Mass of the dissolved substance, without water.', took: 'Taken', left: 'Left over', got: 'Formed', usedUp: 'Ran out first', both: 'Both substances were used up completely',
    nothing: 'No reaction: both substances stay in the solution unchanged.', water: 'Water from the solution also took part',
    note: 'Calculated for a reaction that runs to completion. The video shows how the reaction looks, not the amount.', noClip: 'Both solutions are coloured. There is no video of this mixture yet.',
    invisible: 'The reaction took place, but it cannot be seen.',
    noGas: 'Too little acid: the carbonate only turned into bicarbonate, so no gas came off.', someGas: 'Not enough acid for everything: some bicarbonate is left.',
    dissolvedShort: 'a solid formed and dissolved', dissolved: 'Too much alkali: a white solid formed and then dissolved completely. The video shows only the final clear solution.', partlyDissolved: 'Slightly too much alkali: part of the solid dissolved.',
  },
};
const SHELVES = [['acids', ['HCl', 'H2SO4', 'HNO3']], ['bases', ['NaOH', 'Ba(OH)2']], ['salts', ALL.map((item) => item.id).filter((id) => !/^H|OH/.test(id))]];
const Mark = ({ ok }) => <svg aria-hidden="true" className={ok === undefined ? '' : ok ? 'is-ok' : 'is-no'} viewBox="0 0 24 24">{ok !== undefined && <path d={ok ? 'm5 12.5 4.5 4.5L19 7.5' : 'm7 7 10 10M17 7 7 17'} />}</svg>;
const Stars = ({ value }) => <span aria-label={`${value} / 3`} className="order-stars" role="img">{[1, 2, 3].map((n) => <svg className={n <= value ? 'is-on' : ''} key={n} viewBox="0 0 24 24"><path d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.6l6.5-.9z" /></svg>)}</span>;
// The task itself, and after the experiment what came of each condition.
function Order({ order, checks, lang, t }) {
  const list = checks || judge(order, { products: [], left: [], equations: [] });
  return (
    <ul className="order-list">
      {list.map((item) => (
        <li key={item.kind}>
          <Mark ok={checks ? item.ok : undefined} />
          <span>
            {t[`want_${item.kind}`]}{item.kind === 'clean' ? '' : ': '}
            {item.kind === 'effect' && <b>{EFFECTS[item.effect][lang]}</b>}
            {item.kind === 'make' && <><b>{neat(item.want)} {t.grams} <Formula text={item.formula} /></b> <small>M = {massOf(item.formula)}</small>{checks && !item.ok && <em>{t.got1} {neat(item.got)} {t.grams}</em>}</>}
            {item.kind === 'only' && <b>{item.list.map((id, i) => <span key={id}>{i > 0 && ', '}<Formula text={id} /></span>)}</b>}
            {item.kind === 'not' && <b><Formula text={item.formula} /></b>}
          </span>
        </li>
      ))}
    </ul>
  );
}
const MAX = 1000;
const number = (text) => Number(String(text).replace(',', '.'));
const valid = (text) => String(text).trim() !== '' && number(text) >= 0.01 && number(text) <= MAX;

export default function LaboratoryPage({ theme, onThemeToggle }) {
  const { language } = useLanguage();
  const lang = TEXT[language] ? language : 'uz';
  const t = TEXT[lang];
  const [chosen, setChosen] = useState([]); // { id, text }
  const [result, setResult] = useState(null);
  const [run, setRun] = useState(null);
  const [watching, setWatching] = useState(false);
  const [found, setFound] = useState(foundReactions);
  const [isNew, setIsNew] = useState(false);
  const [stars, setStars] = useState(readStars);
  const [level, setLevel] = useState(null); // number of the order, or null in free mode
  const [tries, setTries] = useState(0);
  const [checks, setChecks] = useState(null);

  useEffect(() => { document.title = `${t.title} — ChOUZ Team`; }, [t]);

  const reset = () => { setResult(null); setRun(null); setWatching(false); };
  const toggle = (id) => {
    reset();
    setChosen((current) => {
      if (current.some((item) => item.id === id)) return current.filter((item) => item.id !== id);
      return current.length < 2 ? [...current, { id, text: '5' }] : current;
    });
  };
  const setGrams = (id, text) => {
    reset();
    setChosen((current) => current.map((item) => (item.id === id ? { ...item, text } : item)));
  };
  const play = (effect) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!effect) return;
    setRun(newRun(effect));
  };
  const open = (next) => { reset(); setChosen([]); setLevel(next); setTries(0); window.scrollTo({ top: 0 }); };
  const ready = chosen.length === 2 && chosen.every((item) => valid(item.text));
  const start = (event) => {
    event.preventDefault();
    if (!ready || watching) return;
    const next = react(chosen.map((item) => ({ id: item.id, grams: number(item.text) })));
    setResult(next);
    const name = pairName(chosen[0].id, chosen[1].id);
    const first = Boolean(name) && !found.includes(name);
    setIsNew(first);
    if (first) { const list = [...found, name]; setFound(list); saveFound(list); }
    if (level !== null) {
      const list = judge(ORDERS[level], next);
      setChecks(list);
      const good = list.every((item) => item.ok);
      if (good) { const won = stars.map((value, i) => (i === level ? Math.max(value, Math.max(1, 3 - tries)) : value)); setStars(won); saveStars(won); }
      setTries(tries + 1);
    }
    setWatching(Boolean(next.effect));
    play(next.effect);
  };
  const shown = result && !watching;
  const label = result?.effect && (result.special === 'dissolved' ? t.dissolvedShort : EFFECTS[result.effect][lang]);
  const heading = label && label[0].toUpperCase() + label.slice(1);
  const solved = level !== null && Boolean(checks?.every((item) => item.ok));
  const firstOpen = Math.max(0, stars.indexOf(0));
  const weight = (value) => `${neat(value)} ${t.grams}`;

  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab">
        <FlaskStage lang={lang} pair={shown && !result.special ? chosen.map((item) => item.id) : null} run={run} onReveal={() => setWatching(false)} />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            {level !== null && (chosen.length === 0 || shown) && <span className="lab-count">{t.stars}: <b>{stars.reduce((a, b) => a + b, 0)} / {ORDERS.length * 3}</b></span>}
            {level === null && (chosen.length === 0 || shown) && <span className="lab-count">{t.found}: <b>{found.length} / {PAIR_KEYS.length}</b></span>}
            {chosen.length > 0 && !shown && <button className="lab-clear" disabled={watching} onClick={() => { reset(); setChosen([]); }} type="button">{t.clear}</button>}
          </header>
          <div className="lab-tabs">
            <button aria-pressed={level === null} disabled={watching} onClick={() => level !== null && open(null)} type="button">{t.free}</button>
            <button aria-pressed={level !== null} disabled={watching} onClick={() => level === null && open(firstOpen)} type="button">{t.orders}</button>
          </div>
          {level !== null && (
            <div className="order">
              <div className="order-days">{ORDERS.map((_, i) => <button aria-current={i === level} aria-label={`${t.order} ${i + 1}, ${stars[i]} / 3`} className={stars[i] ? 'is-done' : ''} disabled={watching} key={i} onClick={() => open(i)} type="button">{i + 1}</button>)}</div>
              {shown && <p className={`kun-verdict ${solved ? 'is-right' : 'is-wrong'}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={solved ? 'm5 12.5 4.5 4.5L19 7.5' : 'm7 7 10 10M17 7 7 17'} /></svg>{solved ? (stars.every(Boolean) ? t.all : t.ok) : t.bad}{solved && <Stars value={Math.max(1, 4 - tries)} />}</p>}
              <Order checks={shown ? checks : null} lang={lang} order={ORDERS[level]} t={t} />
            </div>
          )}

          {!shown && <form className="lab-form" onSubmit={start}>
            {chosen.length < 2 && !watching && <h2 className="kun-question">{t.pick}</h2>}
            {!watching && SHELVES.map(([kind, ids]) => (
              <div className="lab-group" key={kind}>
                <h3>{t[kind]}</h3>
                <div className="lab-shelf">
                  {ids.map((id) => {
                    const on = chosen.some((entry) => entry.id === id);
                    const other = !on && chosen.length === 1 && found.includes(pairName(chosen[0].id, id)) ? mixAny(chosen[0].id, id).effect : null;
                    const label = ALL.find((item) => item.id === id).name[lang];
                    return (
                      <button
                        aria-label={`${id}, ${label}${other ? `, ${EFFECTS[other][lang]}` : ''}`} aria-pressed={on} className={on ? 'is-now' : ''} disabled={!on && chosen.length === 2}
                        key={id} onClick={() => toggle(id)} title={label} type="button"
                      ><Formula text={id} />{other && <i style={{ background: SWATCH[other] }} />}</button>
                    );
                  })}
                </div>
              </div>
            ))}
            {chosen.length > 0 && (
              <div className="lab-weigh">
                {chosen.map((item) => (
                  <label key={item.id}>
                    <b><Formula text={item.id} /></b>
                    <span>{ALL.find((entry) => entry.id === item.id).name[lang]}{level !== null && <small>M = {massOf(item.id)}</small>}</span>
                    <input
                      aria-invalid={!valid(item.text)} aria-label={`${item.id}, ${t.amount}`} autoComplete="off" disabled={watching} inputMode="decimal" maxLength={7}
                      onChange={(event) => setGrams(item.id, event.target.value.replace(/[^\d.,]/g, ''))} onFocus={(event) => event.target.select()} value={item.text}
                    />
                    <i>{t.grams}</i>
                  </label>
                ))}
                <p className="lab-hint">{t.hint}{ORDERS[level]?.make ? ` ${t.near}` : ''}</p>
              </div>
            )}
            {chosen.length === 2 && (
              <div className="kun-actions"><button className="is-main" disabled={!ready || watching} type="submit">{watching ? t.mixing : t.mix}</button></div>
            )}
          </form>}

          {shown && (
            <div aria-live="polite" className="kun-result">
              {isNew && level === null && <p className="kun-verdict is-right"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t.fresh1}</p>}
              {result.effect && <p className="kun-answer lab-effect"><i style={{ background: SWATCH[result.effect] }} />{heading}</p>}
              {!result.effect && <p className="kun-why">{t.noClip}</p>}
              {result.equations.length === 0 && <p className="kun-why">{t.nothing}</p>}
              {result.equations.map((equation) => <p className="kun-equation" key={equation}><Formula text={equation} /></p>)}
              {result.special && <p className="kun-why">{t[result.special]}</p>}
              {result.effect === 'clear' && result.equations.length > 0 && !result.special && <p className="kun-why">{t.invisible}</p>}
              {result.equations.length > 0 && (
                <>
                  <MassBars after={t.after} before={t.before} result={result} />
                  <table className="lab-table">
                    <thead><tr><th /><th>{t.took}</th><th>{t.left}</th></tr></thead>
                    <tbody>
                      {result.left.map((item) => <tr key={item.id}><th><Formula text={item.id} /></th><td>{weight(item.start)}</td><td>{weight(item.rest)}</td></tr>)}
                    </tbody>
                    <thead><tr><th colSpan="2">{t.got}</th><th /></tr></thead>
                    <tbody>
                      {result.products.map((item) => <tr key={item.formula}><th colSpan="2"><Formula text={item.formula} /></th><td>{weight(item.grams)}</td></tr>)}
                    </tbody>
                  </table>
                  {result.used.length === 1 && <p className="kun-why">{t.usedUp}: <b><Formula text={result.used[0]} /></b></p>}
                  {result.used.length === 2 && !result.special && <p className="kun-why">{t.both}</p>}
                  {result.water > 0 && <p className="kun-why">{t.water}: {weight(result.water)}</p>}
                  <p className="lab-hint">{t.note}</p>
                </>
              )}
              <div className="kun-actions">
                {level !== null && solved && level + 1 < ORDERS.length && <button className="is-main" onClick={() => open(level + 1)} type="button">{t.nextOrder}</button>}
                {level !== null && !solved && <button className="is-main" onClick={() => { reset(); window.scrollTo({ top: 0 }); }} type="button">{t.retry}</button>}
                {(level === null || !solved) && <button className={level === null ? 'is-main' : ''} onClick={() => { reset(); setChosen([]); window.scrollTo({ top: 0 }); }} type="button">{level === null ? t.fresh : t.other}</button>}
                {level === null && <button onClick={() => { reset(); window.scrollTo({ top: 0 }); }} type="button">{t.change}</button>}
                {result.effect && <button onClick={() => play(result.effect)} type="button">{t.again}</button>}
              </div>
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
