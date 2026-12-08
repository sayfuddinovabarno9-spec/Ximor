const SUBSCRIPT_DIGITS = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };

export function formatChemicalText(value = '') {
  return String(value)
    .replace(/([A-Za-z)])(\d+)([+-])(?=$|[\s)\]}.,;:])/g, (_, atom, digits, sign) => `${atom}${digits.replace(/\d/g, (digit) => ({ 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[digit])}${sign === '+' ? '⁺' : '⁻'}`)
    .replace(/([A-Za-z)])(\d+)(?=[A-Za-z)\s·]|$)/g, (_, atom, digits) => `${atom}${digits.replace(/\d/g, (digit) => SUBSCRIPT_DIGITS[digit])}`)
    .replace(/([A-Za-z0-9])([+-])(?=$|[\s)\]}.,;:])/g, (_, atom, sign) => `${atom}${sign === '+' ? '⁺' : '⁻'}`);
}
