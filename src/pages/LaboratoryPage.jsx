import { useEffect, useState } from 'react';
import FlaskStage, { Formula, newRun } from '../components/FlaskStage';
import Layout from '../components/Layout';
import { useLanguage } from '../context/LanguageContext';
import { ALL, EFFECTS, PAIR_KEYS, SWATCH, mixAny } from '../utils/flaskLab';
import { foundReactions, pairName, saveFound } from '../utils/games';
import { neat, react } from '../utils/reactionMass';
import '../daily-reaction.css';
import '../flask-lab.css';

const TEXT = {
  uz: {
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
    setWatching(Boolean(next.effect));
    play(next.effect);
  };
  const shown = result && !watching;
  const label = result?.effect && (result.special === 'dissolved' ? t.dissolvedShort : EFFECTS[result.effect][lang]);
  const heading = label && label[0].toUpperCase() + label.slice(1);
  const weight = (value) => `${neat(value)} ${t.grams}`;

  return (
    <Layout onThemeToggle={onThemeToggle} theme={theme}>
      <main className="kun lab">
        <FlaskStage lang={lang} pair={shown && !result.special ? chosen.map((item) => item.id) : null} run={run} onReveal={() => setWatching(false)} />
        <section className="kun-panel">
          <header className="kun-head">
            <h1>{t.title}</h1>
            {(chosen.length === 0 || shown) && <span className="lab-count">{t.found}: <b>{found.length} / {PAIR_KEYS.length}</b></span>}
            {chosen.length > 0 && !shown && <button className="lab-clear" disabled={watching} onClick={() => { reset(); setChosen([]); }} type="button">{t.clear}</button>}
          </header>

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
                    <span>{ALL.find((entry) => entry.id === item.id).name[lang]}</span>
                    <input
                      aria-invalid={!valid(item.text)} aria-label={`${item.id}, ${t.amount}`} autoComplete="off" disabled={watching} inputMode="decimal" maxLength={7}
                      onChange={(event) => setGrams(item.id, event.target.value.replace(/[^\d.,]/g, ''))} onFocus={(event) => event.target.select()} value={item.text}
                    />
                    <i>{t.grams}</i>
                  </label>
                ))}
                <p className="lab-hint">{t.hint}</p>
              </div>
            )}
            {chosen.length === 2 && (
              <div className="kun-actions"><button className="is-main" disabled={!ready || watching} type="submit">{watching ? t.mixing : t.mix}</button></div>
            )}
          </form>}

          {shown && (
            <div aria-live="polite" className="kun-result">
              {isNew && <p className="kun-verdict is-right"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t.fresh1}</p>}
              {result.effect && <p className="kun-answer lab-effect"><i style={{ background: SWATCH[result.effect] }} />{heading}</p>}
              {!result.effect && <p className="kun-why">{t.noClip}</p>}
              {result.equations.length === 0 && <p className="kun-why">{t.nothing}</p>}
              {result.equations.map((equation) => <p className="kun-equation" key={equation}><Formula text={equation} /></p>)}
              {result.special && <p className="kun-why">{t[result.special]}</p>}
              {result.effect === 'clear' && result.equations.length > 0 && !result.special && <p className="kun-why">{t.invisible}</p>}
              {result.equations.length > 0 && (
                <>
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
                <button className="is-main" onClick={() => { reset(); setChosen([]); window.scrollTo({ top: 0 }); }} type="button">{t.fresh}</button>
                <button onClick={() => { reset(); window.scrollTo({ top: 0 }); }} type="button">{t.change}</button>
                {result.effect && <button onClick={() => play(result.effect)} type="button">{t.again}</button>}
              </div>
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
