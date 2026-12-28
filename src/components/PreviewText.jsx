import { formatChemicalText } from '../utils/chemistryText';
import { KatexSpan, parseLatexSegments } from './Latex';

function plain(text) {
  return text
    .replace(/!?\[([^\]]*)\]\([^)\s]*\)/g, '$1')
    .replace(/\*\*|`+/g, '')
    .replace(/^\s*(?:#{1,6}|>)\s+/gm, '')
    .replace(/\s+/g, ' ');
}

// One flowing line of text for cards, titles and lists: formulas are drawn, markdown marks are dropped.
export default function PreviewText({ chemistry = true, text }) {
  return parseLatexSegments(String(text || '')).map((segment, index) => {
    if (segment.type !== 'text') return <KatexSpan key={index} tex={segment.value} />;
    return <span key={index}>{chemistry ? formatChemicalText(plain(segment.value)) : plain(segment.value)}</span>;
  });
}
