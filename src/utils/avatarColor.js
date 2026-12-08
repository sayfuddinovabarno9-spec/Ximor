// Telegram-style avatar gradients (top-light to bottom-dark).
const PALETTE = [
  'linear-gradient(160deg, #ff885e, #ff516a)',
  'linear-gradient(160deg, #ffcd6a, #ffa85c)',
  'linear-gradient(160deg, #82b1ff, #665fff)',
  'linear-gradient(160deg, #a0de7e, #54cb68)',
  'linear-gradient(160deg, #53edd6, #28c9b7)',
  'linear-gradient(160deg, #72d5fd, #2a9ef1)',
  'linear-gradient(160deg, #e0a2f3, #d669ed)',
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = str.charCodeAt(i) + ((h << 5) - h);
  }
  return Math.abs(h);
}

export function avatarBg(initials) {
  return PALETTE[hash(initials) % PALETTE.length];
}
