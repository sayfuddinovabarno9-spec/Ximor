// Event dates are plain calendar days (YYYY-MM-DD), so they are never converted between time zones.
const MONTHS = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const MONTHS_RU_OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const SHORT = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
export const WEEKDAYS = {
  uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

const pad = (number) => String(number).padStart(2, '0');
const parts = (day) => day.split('-').map(Number);
const utc = (day) => { const [y, m, d] = parts(day); return Date.UTC(y, m - 1, d); };

export function today() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const monthOf = (day) => day.slice(0, 7);

export function shiftMonth(month, by) {
  const [y, m] = month.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function monthTitle(month, language) {
  const [y, m] = month.split('-').map(Number);
  const name = (MONTHS[language] || MONTHS.en)[m - 1];
  return `${name[0].toUpperCase()}${name.slice(1)} ${y}`;
}

export function shortMonth(day, language) {
  return (SHORT[language] || SHORT.en)[parts(day)[1] - 1];
}

function dayMonth(day, language) {
  const [, m, d] = parts(day);
  if (language === 'uz') return `${d}-${MONTHS.uz[m - 1]}`;
  if (language === 'ru') return `${d} ${MONTHS_RU_OF[m - 1]}`;
  return `${d} ${MONTHS.en[m - 1]}`;
}

export function fullDay(day, language) {
  return `${dayMonth(day, language)}${language === 'uz' ? ',' : ''} ${day.slice(0, 4)}`;
}

export function fullRange(event, language) {
  if (event.month_only) return monthTitle(monthOf(event.start_date), language);
  if (!event.end_date) return fullDay(event.start_date, language);
  if (monthOf(event.start_date) === monthOf(event.end_date)) {
    return `${parts(event.start_date)[2]}–${fullDay(event.end_date, language)}`;
  }
  return `${dayMonth(event.start_date, language)} – ${fullDay(event.end_date, language)}`;
}

export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / 86400000);

export function lastDay(event) {
  if (!event.start_date) return '9999-12-31';
  if (event.month_only) {
    const [y, m] = parts(event.start_date);
    return `${event.start_date.slice(0, 8)}${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
  }
  return event.end_date || event.start_date;
}

export const isOnDay = (event, day) => (
  Boolean(event.start_date) && !event.month_only && event.start_date <= day && day <= (event.end_date || event.start_date)
);

export const isInMonth = (event, month) => (
  Boolean(event.start_date) && monthOf(event.start_date) <= month && month <= monthOf(lastDay(event))
);

// The weeks of a month from Monday, with null for days that belong to its neighbours.
export function monthGrid(month) {
  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  return cells;
}

// A Russian or English text may be missing; Uzbek is always there.
export const localText = (field, language) => field?.[language] || field?.uz || '';
