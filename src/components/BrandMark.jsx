// The ChOUZ Team logo, drawn as vectors so it stays sharp and can follow the theme.
// `mark` is the flask alone; the default is the whole name.
const LETTERS = [
  'M414 350C425 314 455 291 492 291C541 291 573 323 573 378V510H529V390A57.5 57.5 0 0 0 414 390V510H370V200H414Z',
  'M1238 295H1417V370L1254 471H1417V510H1238V438L1402 335H1238Z',
];

function Flask() {
  return (
    <>
      <g fill="var(--logo-ink)">
        <path d="M701 217.6A153 153 0 1 0 822 215.4V250.8A121 121 0 1 1 701 253.7Z" />
        <path d="M631 510Q633 476 668 476H857Q892 476 894 510Z" />
        <path d="M726 112H801V123H791V157H736V123H726Z" />
        <path d="M726 164H801V200A25 25 0 1 1 801 250V274H726ZM797 215a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z" fillRule="evenodd" />
        <path d="M715 281H812V294H715ZM743 302H756V342H743ZM767 302H780V329H767Z" />
      </g>
      <g fill="var(--logo-liquid)">
        <path d="M660 352C662 343 673 342 682 350C720 386 747 388 785 369C812 354 840 349 867 349C868 412 825 461 763 461C701 461 660 412 660 352ZM768 400.5a15.5 15.5 0 1 0 0 31a15.5 15.5 0 1 0 0-31ZM815 403a13 13 0 1 0 0 26a13 13 0 1 0 0-26ZM801 377a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z" fillRule="evenodd" />
        <circle cx="745" cy="71" r="14" /><circle cx="771" cy="45" r="9" /><circle cx="779" cy="86" r="11" /><circle cx="706" cy="322" r="13" />
      </g>
      <path d="M737 128H746V152H737ZM733 169H751V269H733Z" fill="#fff" opacity=".2" />
    </>
  );
}

export default function BrandMark({ className = '', alt = 'ChOUZ Team', variant = 'wordmark' }) {
  const mark = variant === 'mark';
  return (
    <svg
      aria-hidden={alt ? undefined : true}
      aria-label={alt || undefined}
      className={`brand-mark ${className}`.trim()}
      role={alt ? 'img' : undefined}
      viewBox={mark ? '601 31 326 484' : '40 34 1378 480'}
      xmlns="http://www.w3.org/2000/svg"
    >
      {!mark && (
        <>
          <g fill="none" stroke="var(--logo-ink)">
            <path d="M306.6 304.1A127.5 127.5 0 1 0 306.6 415.9" strokeWidth="47" />
            <path d="M976.5 212V387A99.5 99.5 0 0 0 1175.5 387V212" strokeWidth="47" />
            <path d="M1240 216H1279M1259.5 216V262M1285 243.5H1318A16.5 16.5 0 1 0 1314 255M1331 237C1333 225 1355 224 1355 239V262M1355 243H1344C1328 243 1328 259 1342 259C1350 259 1355 255 1355 248M1371 262V226M1371 242C1371 225 1392 225 1392 242V262M1392 242C1392 225 1413.5 225 1413.5 242V262" strokeWidth="7" />
          </g>
          {LETTERS.map((d) => <path d={d} fill="var(--logo-ink)" key={d} />)}
        </>
      )}
      <Flask />
    </svg>
  );
}
