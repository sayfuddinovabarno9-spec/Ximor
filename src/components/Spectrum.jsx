import { metal } from '../utils/flameTest';

const FROM = 390;
const SPAN = 390;
const at = (nm) => `${((nm - FROM) / SPAN) * 100}%`;

// What a spectroscope shows for one element, with a scale in nanometres.
export default function Spectrum({ id, lines, small, label }) {
  return (
    <figure aria-label={label} className={`spectrum ${small ? 'is-small' : ''}`}>
      <img alt="" src={`/alanga/spektr-${id}.png`} />
      {!small && (
        <div aria-hidden="true">
          {lines
            ? metal(id).main.map((nm) => <b key={nm} style={{ left: at(nm) }}>{nm}</b>)
            : [400, 500, 600, 700].map((nm) => <span key={nm} style={{ left: at(nm) }}>{nm}</span>)}
        </div>
      )}
    </figure>
  );
}
