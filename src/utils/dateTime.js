const LOCALES = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

export function formatQuestionCreatedAt(value, language = 'uz') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const day = date.getDate();
  const year = date.getFullYear();
  if (language === 'uz') {
    const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
    return `${day}-${months[date.getMonth()]}, ${year}`;
  }
  if (language === 'ru') {
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return `${day} ${months[date.getMonth()]} ${year}`;
  }
  return new Intl.DateTimeFormat(LOCALES.en, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
