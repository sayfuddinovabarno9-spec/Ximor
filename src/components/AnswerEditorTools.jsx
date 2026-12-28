import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FORMULA_GROUPS, QUICK_KEYS } from '../utils/formulaKeys';
import { KatexSpan, hasLatex } from './Latex';
import RichText from './RichText';

function isEscaped(value, index) {
  let slashCount = 0;
  for (let i = index - 1; i >= 0 && value[i] === '\\'; i -= 1) slashCount += 1;
  return slashCount % 2 === 1;
}

// "$" or "$$" when the position is inside a formula, otherwise null.
function getMathModeAt(value, position) {
  let mode = null;
  for (let i = 0; i < position; i += 1) {
    if (value[i] !== '$' || isEscaped(value, i)) continue;
    const delimiter = value[i + 1] === '$' && !isEscaped(value, i + 1) ? '$$' : '$';
    if (delimiter === '$$') i += 1;
    if (mode === delimiter) mode = null;
    else if (!mode) mode = delimiter;
  }
  return mode;
}

function insertKey(value, start, end, key) {
  const insideMath = Boolean(getMathModeAt(value, start) && getMathModeAt(value, end));
  let text = typeof key === 'string' ? key : key.insert;
  const isFormula = text.startsWith('$');
  if (isFormula && insideMath) text = text.slice(1, -1);
  if (text.startsWith(' ') && (start === 0 || /\s/.test(value[start - 1]))) text = text.trimStart();
  if (text.endsWith(' ') && /\s/.test(value[end] || '')) text = text.trimEnd();

  if (isFormula && !insideMath) {
    if (start > 0 && !/\s/.test(value[start - 1])) text = ` ${text}`;
    if (end < value.length && !/\s/.test(value[end])) text = `${text} `;
  }

  const slot = isFormula ? text.indexOf('|') : -1;
  const selected = value.slice(start, end);
  if (slot >= 0) text = text.replace('|', () => selected);
  return {
    value: value.slice(0, start) + text + value.slice(end),
    cursor: start + (slot >= 0 ? slot + selected.length : text.length),
  };
}

// The next empty place of the formula, then the text after it.
function nextPlace(value, position) {
  const mode = getMathModeAt(value, position);
  if (!mode) return value.length;
  const close = value.indexOf(mode, position);
  const end = close < 0 ? value.length : close;
  const empty = value.slice(position, end).search(/\{\s*\}/);
  return empty >= 0 ? position + empty + 1 : Math.min(end + mode.length, value.length);
}

// Removes one sign. A formula goes as a whole when taking a piece of it out would break it.
function removeBefore(value, start, end) {
  if (start !== end) return { value: value.slice(0, start) + value.slice(end), cursor: start };
  const before = value.slice(0, start);
  const mode = getMathModeAt(value, start);
  if (mode && /[${}\]&]$/.test(before)) {
    const open = before.lastIndexOf(mode);
    const close = value.indexOf(mode, start);
    return { value: value.slice(0, open) + (close < 0 ? '' : value.slice(close + mode.length)), cursor: open };
  }
  const piece = before.match(mode ? /(?:\\[a-zA-Z]+\s?|[\s\S])$/u : /(?:\$\$(?:(?!\$\$)[\s\S])+\$\$|\$[^$]+\$|[\s\S])$/u);
  const cut = start - (piece ? piece[0].length : 0);
  return { value: value.slice(0, cut) + value.slice(end), cursor: cut };
}

const isTouch = () => window.matchMedia('(pointer: coarse)').matches;
const keepFocus = (event) => event.preventDefault();

function Key({ item, onPress }) {
  return (
    <button className="fk-key" onClick={() => onPress(item)} onMouseDown={keepFocus} type="button">
      {typeof item !== 'string' ? item.sign || <KatexSpan tex={item.tex} /> : (
        // A small raised or lowered sign is shown next to a pale letter, or it could not be told apart.
        <span>{/^[₀-₉₊₋⁰¹²³⁴-⁹⁺⁻]+$/.test(item) && <i aria-hidden="true">x</i>}{item}</span>
      )}
    </button>
  );
}

export default function AnswerEditorTools({
  className = '',
  defaultKeyboardOpen = false,
  onChange,
  onKeyboardOpen,
  // Chat: only the keyboard, with a preview of the message above the keys.
  standalone = false,
  textareaRef,
  value,
}) {
  const { t } = useLanguage();
  const [keyboardOpen, setKeyboardOpen] = useState(defaultKeyboardOpen);
  const [groupId, setGroupId] = useState(FORMULA_GROUPS[0].id);
  const panelRef = useRef(null);
  const openedByHandRef = useRef(false);
  // The keyboard opens under the text, so bring it into view when it lands below the edge.
  useEffect(() => {
    if (keyboardOpen && openedByHandRef.current) panelRef.current?.scrollIntoView({ block: 'nearest' });
  }, [keyboardOpen]);
  const group = FORMULA_GROUPS.find((item) => item.id === groupId);

  const place = (nextValue, cursor) => {
    const wasFocused = document.activeElement === textareaRef.current;
    if (nextValue !== undefined) onChange(nextValue);
    window.requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      // On a phone focusing would bring up its own keyboard over this one.
      if (wasFocused || !isTouch()) textarea.focus();
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const current = () => {
    const textarea = textareaRef.current;
    const text = textarea?.value ?? value ?? '';
    return [text, textarea?.selectionStart ?? text.length, textarea?.selectionEnd ?? text.length];
  };

  const press = (item) => {
    const next = insertKey(...current(), item);
    place(next.value, next.cursor);
  };
  const remove = () => {
    const next = removeBefore(...current());
    place(next.value, next.cursor);
  };
  const goNext = () => {
    const [text, , end] = current();
    place(undefined, nextPlace(text, end));
  };

  return (
    <div className={`answer-editor-tools ${className}`.trim()}>
      {!standalone && (
        <div aria-label={t('composer.mathKeyboard')} className="fk-quick" role="group">
          {QUICK_KEYS.map((item, index) => <Key item={item} key={index} onPress={press} />)}
          <button
            aria-expanded={onKeyboardOpen ? undefined : keyboardOpen}
            aria-haspopup={onKeyboardOpen ? 'dialog' : undefined}
            className="fk-toggle"
            onClick={() => {
              if (onKeyboardOpen) { onKeyboardOpen(); return; }
              openedByHandRef.current = true;
              setKeyboardOpen((open) => !open);
            }}
            type="button"
          >
            <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
              <path d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM7 10h.01M11 10h.01M15 10h.01M17 14h.01M7 14h.01M10 14h4" />
            </svg>
            {t('composer.mathKeyboard')}
          </button>
        </div>
      )}

      {(standalone || keyboardOpen) && (
        <section aria-label={t('composer.mathKeyboard')} className="fk-panel" ref={panelRef}>
          {standalone && hasLatex(value || '') && (
            <div aria-label={t('composer.previewLabel')} className="fk-preview"><RichText text={value} /></div>
          )}
          <div className="fk-head">
            <div className="fk-tabs">
              {FORMULA_GROUPS.map((item) => (
                <button
                  aria-pressed={item.id === groupId}
                  key={item.id}
                  onClick={() => setGroupId(item.id)}
                  onMouseDown={keepFocus}
                  type="button"
                >
                  {t(`composer.keys_${item.id}`)}
                </button>
              ))}
            </div>
          </div>
          <div className={`fk-grid ${group.wide ? 'is-wide' : ''}`}>
            {group.keys.map((item, index) => <Key item={item} key={`${group.id}-${index}`} onPress={press} />)}
          </div>
          <div className="fk-actions">
            <button onClick={goNext} onMouseDown={keepFocus} type="button">{t('composer.keyNext')} →</button>
            <button onClick={() => press(' ')} onMouseDown={keepFocus} type="button">{t('composer.keySpace')}</button>
            <button aria-label={t('composer.keyDelete')} onClick={remove} onMouseDown={keepFocus} title={t('composer.keyDelete')} type="button">
              <svg aria-hidden="true" fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20">
                <path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7 6-7ZM11.5 9.5l5 5M16.5 9.5l-5 5" />
              </svg>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
