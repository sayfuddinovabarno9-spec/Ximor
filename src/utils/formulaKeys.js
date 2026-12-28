// Keys of the formula keyboard.
// A string is typed as it is. An object draws `tex` on the key and types `insert`, with | where the cursor goes.
const arrow = (sign) => ({ sign, insert: ` ${sign} ` });

export const FORMULA_GROUPS = [
  {
    id: 'chemistry',
    keys: [
      arrow('→'), arrow('⇌'), '↑', '↓',
      { tex: '\\xrightarrow{t^\\circ}', insert: '$\\xrightarrow{t^\\circ}$' },
      { tex: '\\xrightarrow{\\square}', insert: '$\\xrightarrow{|}$' },
      '(s)', '(l)', '(g)', '(aq)',
      '₂', '₃', '₄', '⁺', '⁻', '²⁺', '²⁻', '³⁺',
      'e⁻', 'H⁺', 'OH⁻', 'H₃O⁺', '·', '°C', 'Δ',
      { tex: '{}^{A}_{Z}\\mathrm{X}', insert: '${}^{|}_{}\\mathrm{X}$' },
    ],
  },
  {
    id: 'digits',
    keys: [...'₀₁₂₃₄₅₆₇₈₉₊₋⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'],
  },
  {
    id: 'math',
    keys: [
      { tex: '\\frac{a}{b}', insert: '$\\frac{|}{}$' },
      { tex: '\\sqrt{x}', insert: '$\\sqrt{|}$' },
      { tex: '\\sqrt[n]{x}', insert: '$\\sqrt[n]{|}$' },
      { tex: 'x^{n}', insert: '$x^{|}$' },
      { tex: 'x_{n}', insert: '$x_{|}$' },
      { tex: '10^{n}', insert: '$10^{|}$' },
      '×', '·', '÷', '±', '=', '≈', '≠', '≤', '≥', '∞',
      { tex: '\\lg x', insert: '$\\lg{|}$' },
      { tex: '\\ln x', insert: '$\\ln{|}$' },
      { tex: '\\sum', insert: '$\\sum_{i=1}^{n}{|}$' },
      { tex: '\\int', insert: '$\\int_{a}^{b}{|}\\,dx$' },
      { tex: '\\lim', insert: '$\\lim_{x\\to 0}{|}$' },
      { tex: '\\frac{d}{dx}', insert: '$\\frac{d}{dx}{|}$' },
      { tex: '\\frac{\\partial f}{\\partial x}', insert: '$\\frac{\\partial{|}}{\\partial x}$' },
      { tex: '\\vec{a}', insert: '$\\vec{|}$' },
      { tex: '\\bar{x}', insert: '$\\bar{|}$' },
      { tex: '\\left[\\begin{smallmatrix}a&b\\\\c&d\\end{smallmatrix}\\right]', insert: '$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$' },
      { tex: '\\left\\{\\begin{smallmatrix}x\\\\y\\end{smallmatrix}\\right.', insert: '$\\begin{cases} x \\\\ y \\end{cases}$' },
    ],
  },
  {
    id: 'greek',
    keys: [...'αβγδεηθλμνπρστφχψωΔΣΨΩ'],
  },
  {
    id: 'ready',
    wide: true,
    keys: [
      '\\text{pH} = -\\lg[\\mathrm{H}^+]',
      '\\text{pOH} = -\\lg[\\mathrm{OH}^-]',
      'K_c = \\frac{[C]^c[D]^d}{[A]^a[B]^b}',
      'K_a = \\frac{[\\mathrm{H}^+][A^-]}{[\\mathrm{H}A]}',
      'K_b = \\frac{[B\\mathrm{H}^+][\\mathrm{OH}^-]}{[B]}',
      'K_{sp} = [M^{n+}]^a[X^{m-}]^b',
      '\\text{pH} = \\text{p}K_a + \\lg\\frac{[A^-]}{[\\mathrm{H}A]}',
      '\\Delta G = \\Delta H - T\\Delta S',
      '\\Delta G^\\circ = -RT\\ln K',
      'q = mc\\Delta T',
      'pV = nRT',
      'n = \\frac{m}{M}',
      'c = \\frac{n}{V}',
      'k = Ae^{-E_a/RT}',
      '\\ln\\frac{k_2}{k_1} = -\\frac{E_a}{R}\\left(\\frac{1}{T_2}-\\frac{1}{T_1}\\right)',
      'E = E^\\circ - \\frac{RT}{nF}\\ln Q',
    ].map((tex) => ({ tex, insert: `$${tex}$` })),
  },
  {
    id: 'units',
    keys: ['mol', 'g/mol', 'mol/l', 'J/mol', 'kJ/mol', 'J/(mol·K)', 'g/ml', '°C', 'K', 'atm', 'Pa', 'kPa', 'nm', 'pm', 'eV', '%'],
  },
];

export const QUICK_KEYS = [
  arrow('→'), arrow('⇌'), '₂', '⁺', '⁻',
  { tex: '\\frac{a}{b}', insert: '$\\frac{|}{}$' },
  { tex: '\\sqrt{x}', insert: '$\\sqrt{|}$' },
];
