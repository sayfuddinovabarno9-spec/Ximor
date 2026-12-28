import { useEffect, useState } from 'react';

const MAX_LENGTH = 600;

function quotable(node) {
  const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
  return element?.closest('[data-quote-target]') || null;
}

// A formula is drawn as many small pieces; quote its source instead of the pieces.
function expandFormulas(range) {
  const closest = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest('.katex');
  const first = closest(range.startContainer);
  const last = closest(range.endContainer);
  if (first) range.setStartBefore(first);
  if (last) range.setEndAfter(last);
  return range;
}

function selectedText(range) {
  const holder = document.createElement('div');
  holder.append(expandFormulas(range.cloneRange()).cloneContents());
  holder.querySelectorAll('.katex').forEach((formula) => {
    const tex = formula.querySelector('annotation')?.textContent;
    formula.replaceWith(tex ? `$${tex.trim()}$` : formula.textContent);
  });
  // Formulas are recognised from plain text ("H2SO4"), so undo the drawn small digits.
  holder.querySelectorAll('.chem-formula').forEach((formula) => {
    formula.replaceWith(formula.textContent.replace(/[₀-₉]/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)));
  });
  holder.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  holder.querySelectorAll('p, li, blockquote, pre, h1, h2, h3, h4, tr').forEach((block) => block.append('\n'));
  const text = holder.textContent.replace(/[ \t]+/g, ' ').replace(/ *\n\s*/g, '\n').trim();
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH).trimEnd()}…` : text;
}

export default function QuoteSelection({ label, onQuote }) {
  const [quote, setQuote] = useState(null);

  useEffect(() => {
    let timer;
    const read = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) { setQuote(null); return; }
      const range = selection.getRangeAt(0);
      const box = quotable(range.commonAncestorContainer);
      const text = box ? selectedText(range) : '';
      if (!text) { setQuote(null); return; }
      const rect = range.getBoundingClientRect();
      setQuote({
        target: box.dataset.quoteTarget,
        author: box.dataset.quoteAuthor,
        text,
        // Below the selection: phones show their own copy menu above it.
        top: Math.min(rect.bottom + 8, window.innerHeight - 52),
        left: Math.min(Math.max(rect.left + rect.width / 2, 70), window.innerWidth - 70),
      });
    };
    const schedule = () => { clearTimeout(timer); timer = setTimeout(read, 120); };
    document.addEventListener('selectionchange', schedule);
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', schedule);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  if (!quote) return null;

  return (
    <button
      className="quote-button"
      onClick={() => {
        onQuote(quote);
        window.getSelection()?.removeAllRanges();
        setQuote(null);
      }}
      // Keep the selection while the button is being pressed.
      onPointerDown={(event) => event.preventDefault()}
      style={{ top: quote.top, left: quote.left }}
      type="button"
    >
      {label}
    </button>
  );
}
