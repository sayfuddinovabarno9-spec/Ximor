// A small QR maker for one job: the link to a battle room (up to 53 bytes, version 3, level L).
const SIZE = 29;
const DATA = 55;
const CHECK = 15;

// Remainder that lets a phone repair a badly seen code (Reed-Solomon over GF(256)).
function checkBytes(data) {
  const multiply = (a, b) => {
    let product = 0;
    for (let bit = 7; bit >= 0; bit -= 1) {
      product = (product << 1) ^ ((product >>> 7) * 0x11d);
      if ((b >>> bit) & 1) product ^= a;
    }
    return product & 255;
  };
  const divisor = Array(CHECK).fill(0);
  divisor[CHECK - 1] = 1;
  let root = 1;
  for (let i = 0; i < CHECK; i += 1) {
    for (let j = 0; j < CHECK; j += 1) divisor[j] = multiply(divisor[j], root) ^ (divisor[j + 1] || 0);
    root = multiply(root, 2);
  }
  const rest = Array(CHECK).fill(0);
  data.forEach((byte) => {
    const factor = byte ^ rest.shift();
    rest.push(0);
    divisor.forEach((value, i) => { rest[i] ^= multiply(value, factor); });
  });
  return rest;
}

// Returns rows of true (dark) and false (light).
export function qrRows(text) {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 53) throw new Error('Too long for this QR code');
  const bits = [];
  const put = (value, length) => { for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach((byte) => put(byte, 8)); put(0, 4);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xec; data.length < DATA; pad ^= 0xec ^ 0x11) data.push(pad);
  const stream = [...data, ...checkBytes(data)].flatMap((byte) => [7, 6, 5, 4, 3, 2, 1, 0].map((bit) => (byte >>> bit) & 1));

  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const set = (x, y, dark) => { if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) grid[y][x] = Boolean(dark); };
  for (let i = 0; i < SIZE; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const square = (cx, cy, reach, light) => {
    for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) set(cx + dx, cy + dy, !light.includes(Math.max(Math.abs(dx), Math.abs(dy))));
  };
  square(3, 3, 4, [2, 4]); square(SIZE - 4, 3, 4, [2, 4]); square(3, SIZE - 4, 4, [2, 4]);
  square(22, 22, 2, [1]);

  // Format: level L, mask 0.
  const format = 0b01 << 3;
  let rest = format;
  for (let i = 0; i < 10; i += 1) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
  const code = ((format << 10) | rest) ^ 0x5412;
  const bit = (i) => (code >>> i) & 1;
  for (let i = 0; i <= 5; i += 1) set(8, i, bit(i));
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i += 1) set(SIZE - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i += 1) set(8, SIZE - 15 + i, bit(i));
  set(8, SIZE - 8, true);

  let next = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < SIZE; step += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? SIZE - 1 - step : step;
        if (grid[y][x] === null) { grid[y][x] = Boolean((stream[next] || 0) ^ ((x + y) % 2 === 0)); next += 1; }
      }
    }
  }
  return grid;
}
