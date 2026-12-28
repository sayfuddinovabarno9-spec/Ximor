// Keep in step with backend/passwordPolicy.js, which enforces the same rules on the server.
export const MIN_LENGTH = 8;

const COMMON = new Set(`password passw0rd password1 password12 password123 parol123 parol1234 parol12345 parolparol
12345678 123456789 1234567890 87654321 987654321 0987654321 12341234 11223344 12344321 123123123 123321123 147258369
qwertyui qwertyuiop qwerty12 qwerty123 qwerty1234 qwerty12345 1q2w3e4r 1q2w3e4r5t q1w2e3r4 1qaz2wsx qazwsxedc asdfghjk asdfghjkl zxcvbnm1
iloveyou sunshine princess football baseball superman welcome1 welcome123 admin123 admin1234 letmein1 abc12345 abcd1234 a1234567 a12345678
uzbekistan toshkent tashkent samarqand chemolymp kimyo123 kimyo1234 chemistry salom123 assalom1 bismillah alhamdulillah 
йцукенгш йцукен123 пароль123 привет123`.split(/\s+/).filter(Boolean));

/** Returns null when the password is fine, otherwise 'short_password' or 'weak_password'. */
export function checkPassword(password, { username = '', email = '' } = {}) {
  if (typeof password !== 'string' || password.length < MIN_LENGTH) return 'short_password';
  const p = password.toLowerCase();
  const own = [username, email, email.split('@')[0]].map(v => String(v).toLowerCase().trim()).filter(Boolean);
  if (COMMON.has(p) || own.includes(p) || new Set(p).size < 4) return 'weak_password';
  return null;
}

/** 0 = not accepted, 1 = acceptable, 2 = strong. */
export function passwordScore(password, owner) {
  if (checkPassword(password, owner)) return 0;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter(re => re.test(password)).length;
  const strong = password.length >= 16 || (password.length >= 12 && kinds >= 2) || (password.length >= 10 && kinds >= 3);
  return strong ? 2 : 1;
}
