// The picture people send to friends. It shows the flask before the reaction, so nothing is given away.
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", Roboto, "Segoe UI", Arial, sans-serif';

const loadImage = (src) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

function drawFormula(ctx, text, x, y, size) {
  for (const part of text.split(/(\d+)/)) {
    if (!part) continue;
    const sub = /^\d+$/.test(part);
    ctx.font = `700 ${sub ? size * 0.64 : size}px ${FONT}`;
    ctx.fillText(part, x, y + (sub ? size * 0.16 : 0));
    x += ctx.measureText(part).width;
  }
  return x;
}

export async function makeReactionCard({ reaction, number, correct, streak, t }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const photo = await loadImage(reaction.before || `/kun/${reaction.id}-start.jpg`);
  ctx.fillStyle = '#dcdee3';
  ctx.fillRect(0, 0, 1080, 1350);
  const scale = Math.max(1080 / photo.width, 1350 / photo.height);
  ctx.drawImage(photo, (1080 - photo.width * scale) / 2, -170, photo.width * scale, photo.height * scale);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#10131c';
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText(t.title, 64, 104);
  ctx.fillStyle = '#5b6272';
  ctx.font = `500 34px ${FONT}`;
  ctx.fillText(`#${number}`, 64, 152);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(40, 1030, 1000, 280, 44);
  ctx.fill();
  ctx.fillStyle = '#10131c';
  let x = drawFormula(ctx, reaction.flask, 88, 1122, 60);
  x = drawFormula(ctx, ' + ', x, 1122, 60);
  x = drawFormula(ctx, reaction.added, x, 1122, 60);
  drawFormula(ctx, '  →  ?', x, 1122, 60);
  ctx.font = `600 38px ${FONT}`;
  ctx.fillStyle = correct ? '#1f8a5b' : '#5b6272';
  ctx.fillText(correct ? `${t.cardRight}${streak > 1 ? ` · ${t.streak.toLowerCase()} ${streak}` : ''}` : t.cardWrong, 88, 1194);
  ctx.fillStyle = '#4a66d1';
  ctx.font = `600 38px ${FONT}`;
  ctx.fillText(`${t.cardAsk}  chemolymp.uz/kun`, 88, 1258);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.93));
}
