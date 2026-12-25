// Draws a front cover. The canvas is 100 units wide. covers.js says what to draw.
import { COVERS } from './covers.js';
import { drawArt } from './art.js';

const WEIGHT = { Alegreya: 700, Oswald: 500, 'Josefin Sans': 600, 'Archivo Narrow': 700 };
const GOLD = '#a49a3f';

function wrap(g, text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (g.measureText(next).width > max && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next;
  }
  return lines;
}

// Writes text with its top at y. The text gets smaller until it fits. Returns the y below the text.
function write(g, text, x, y, size, color, { font, width = 84, high = 60, center = false, light = false, italic = false, gap = 1.08 } = {}) {
  if (!text) return y;
  let lines;
  for (size *= 1.04; size > 2; size *= .95) {
    g.font = `${italic ? 'italic ' : ''}${light ? 500 : WEIGHT[font]} ${size}px "${font}"`;
    lines = wrap(g, text, width);
    if (lines.length * size * gap <= high && lines.every(line => g.measureText(line).width <= width)) break;
  }
  g.fillStyle = color; g.textBaseline = 'top'; g.textAlign = center ? 'center' : 'left';
  lines.forEach((line, i) => g.fillText(line, x, y + i * size * gap));
  return y + lines.length * size * gap;
}

export const coverColors = b => { const c = COVERS[b.slug]; return c?.[0] !== 'hay' && c ? { bg: c[1], fg: c[2] } : { bg: b.bg, fg: b.fg }; };

export function drawCover(g, b, H) {
  const [layout, bg, ink, art, c1, c2, o = {}] = COVERS[b.slug] || ['over', b.bg, b.fg, null, b.accent, b.accent];
  const font = o.f || b.font, upper = b.title.toLocaleUpperCase('tr'), surname = b.author.split(' ').at(-1);
  const box = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  // Puts the drawing at the bottom of a box: draw keeps all of it in view, fill covers the full width.
  const place = (x, y, w, h, s, behind) => {
    if (!art) return;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x + (w - s) / 2, y + h - s); g.scale(s / 100, s / 100);
    drawArt(g, art, [c1, c2, behind, '#ffffff', '#1c1c1c']);
    g.restore();
  };
  const draw = (x, y, w, h, behind = bg) => place(x, y, w, h, Math.min(w, h), behind);
  const fill = (y, h, behind = bg) => place(0, y, 100, h, Math.max(100, h), behind);
  const T = (text, x, y, size, color, more) => write(g, text, x, y, size, color, { font, ...more });
  if (bg) box(0, 0, 100, H, bg);
  let y;

  switch (layout) {
    case 'hay':
      box(0, 0, 100, H, '#f7f4e6'); box(0, H * .56, 100, H * .44, '#ffffff');
      g.setLineDash([.1, 2.2]); g.lineCap = 'round'; g.lineWidth = 1.6; g.strokeStyle = GOLD; g.strokeRect(6, 6, 88, H * .56 - 6); g.setLineDash([]);
      T(b.author, 50, 15, 8.5, '#222222', { width: 70, high: 20, center: true, light: true });
      T(b.title, 50, H * .3, 11, '#222222', { width: 74, high: H * .2, center: true });
      box(0, H * .53, 100, 7.5, '#1d1d1b'); T('HASAN ÂLİ YÜCEL KLASİKLER DİZİSİ', 50, H * .53 + 2, 4.2, '#f7f4e6', { width: 92, high: 6, center: true, light: true });
      break;
    case 'mid': {
      y = T(b.author, 50, 9, 7, o.au || ink, { center: true, light: true, high: 10 });
      if (o.block) { const h = 34; box(16, 6, 68, h, o.block); T(b.author, 50, 11, 5.5, ink, { center: true, light: true, width: 60 }); y = T(b.title, 50, 19, 10, ink, { center: true, width: 60, high: 19 }) && 6 + h; }
      else y = T(b.title, 50, y + 3, 13, o.t || ink, { center: true, high: H * .3 });
      y += 6;
      if (o.full) { box(0, y, 100, H - y, o.a); fill(y, H - y, o.a); break; }
      const s = Math.min(76, H - y - 10), x = 50 - s / 2, top = y + (H - y - s) / 2;
      if (o.a) box(x, top, s, s, o.a);
      draw(x, top, s, s, o.a);
      break;
    }
    case 'bands':
      box(0, 28, 100, H, bg); fill(38, H - 38);
      box(0, 0, 100, 25, o.a); T(surname, 50, 3, 24, ink, { font: 'Alegreya', italic: true, center: true, width: 92, high: 24 });
      box(0, 25, 100, 13, o.b); T(b.title, 50, 27, 9, '#ffffff', { font: 'Alegreya', center: true, width: 92, high: 10.5 });
      break;
    case 'half': {
      const h = H * .55, x = o.left ? 8 : 50, center = !o.left;
      box(0, 0, 100, h, o.a); draw(8, 4, 84, h - 4, o.a);
      y = T(b.title, x, h + 7, 13, o.t || ink, { center, high: H * .25 });
      T(b.author, x, y + 3, 6.5, ink, { center, light: true, high: 9 });
      break;
    }
    case 'lower': {
      const h = H * .52;
      box(0, 0, 100, h, o.a); draw(12, 5, 76, h - 5, o.a);
      y = T(b.author, 50, h + 6, 7, ink, { center: true, high: 9 });
      T(upper, 50, y + 2, 15, ink, { center: true, high: H * .26 });
      for (let x = 0; x < 100; x += 10) { g.fillStyle = c2; g.beginPath(); g.moveTo(x, H - 10); g.lineTo(x + 5, H - 3); g.lineTo(x + 10, H - 10); g.fill(); }
      break;
    }
    case 'lower2': {
      const h = H * .36;
      box(0, h, 100, H - h, o.a || c1); fill(h, H - h, o.a || c1);
      y = T(b.author, 8, 16, 10, ink, { light: true, high: 13 });
      T(b.title, 8, y + 1, 8.5, ink, { light: true, italic: true, font: 'Alegreya', high: h - y - 4 });
      break;
    }
    case 'card':
      draw(26, 8, 48, H * .46); g.fillStyle = '#1c1c1c'; g.beginPath(); g.roundRect(9, H * .5, 82, 34, 5); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(11, H * .5 + 2, 78, 30, 4); g.fill();
      y = T(b.author, 50, H * .5 + 5, 6.5, ink, { center: true, width: 70, high: 8 }); g.fillStyle = ink; g.fillRect(20, y, 60, .6);
      T(b.title, 50, y + 3, 8.5, ink, { center: true, width: 72, high: 17 });
      break;
    case 'frame':
      g.strokeStyle = ink; g.lineWidth = 1; g.strokeRect(6, 6, 88, H - 12);
      y = T(b.author, 50, 14, 6.5, ink, { center: true, width: 76, light: true, high: 9 });
      y = T(b.title, 50, y + 5, 13, ink, { center: true, width: 76, high: H * .3 });
      draw(16, y + 4, 68, H - y - 12);
      break;
    case 'type': {
      if (art === 'pig' || art === 'pebbles' || art === 'dots') fill(0, H);
      else if (art === 'target') draw(4, 34, 92, H - 60);
      else if (art) draw(40, H - 58, 56, 54);
      const at = art === 'pig' ? 3 : 9;
      if (art === 'pig' || art === 'target') { T(upper, 50, at, 22, ink, { center: true, width: 92, high: 34 }); T(b.author, 50, H - 28, 16, ink, { center: true, width: 92, high: 26, gap: 1 }); break; }
      if (art === 'pebbles') { box(8, 10, 84, 40, bg); y = 14; T(b.title, 50, y + 2, 14, ink, { center: true, width: 76, high: 18 }); T(b.author, 50, y + 21, 9, ink, { center: true, light: true, width: 76, high: 12 }); break; }
      y = T(upper, 8, at, 24, ink, { high: H * .58, gap: 1.04 });
      T(b.author, 8, y + 6, 8, ink, { light: true, high: 11, width: 80 });
      break;
    }
    case 'type2':
      box(0, 0, 100, H * .42, '#141414'); T(b.author.toLocaleLowerCase('tr'), 6, 8, 34, '#f4efe6', { width: 90, high: H * .38, gap: .95 });
      box(14, H * .52, 72, 34, '#f4efe6'); T(b.title.toLocaleLowerCase('tr'), 50, H * .52 + 9, 15, ink, { center: true, width: 64, high: 20 });
      break;
    case 'strokes':
      draw(6, 6, 88, H * .72); T(upper, 8, H - 18, 8, ink, { width: 44, high: 10 }); T(b.author, 62, H - 18, 8, '#1c1c1c', { width: 32, high: 10 });
      break;
    case 'photo': {
      box(0, 0, 100, 14, o.a); T(b.author, 50, 4, 6.5, '#ffffff', { center: true, high: 8 });
      y = T(b.title, 50, 22, 11, ink, { center: true, high: 30 });
      const s = Math.min(70, H - y - 14), x = 50 - s / 2; box(x - 2, y + 5, s + 4, s + 4, '#1c1c1c'); box(x, y + 7, s, s, o.b); draw(x, y + 7, s, s, o.b);
      break;
    }
    case 'memed': {
      box(9, 8, 82, H - 16, o.a);
      y = T(b.author, 50, 14, 8, ink, { center: true, light: true, high: 10 }); T(upper, 50, y + 3, 9, ink, { center: true, light: true, width: 74, high: 12 });
      const top = H * .3, sky = g.createLinearGradient(0, top, 0, H - 11);
      sky.addColorStop(0, '#5a6cb8'); sky.addColorStop(.6, '#b890c8'); sky.addColorStop(1, '#f0b0a0');
      g.fillStyle = sky; g.fillRect(12, top, 76, H - top - 11); draw(12, top, 76, H - top - 11);
      break;
    }
    case 'stamp': {
      box(0, 0, 100, H, o.a); g.fillStyle = bg; g.fillRect(6, 6, 88, H - 12); g.fillStyle = o.a;
      for (let x = 6; x <= 94; x += 5.5) for (const at of [6, H - 6]) { g.beginPath(); g.arc(x, at, 1.8, 0, 7); g.fill(); }
      for (let at = 6; at <= H - 6; at += 5.5) for (const x of [6, 94]) { g.beginPath(); g.arc(x, at, 1.8, 0, 7); g.fill(); }
      y = T(b.title, 50, 12, 12, ink, { center: true, width: 76, high: 34 }); y = T(b.author, 50, y + 2, 6, ink, { center: true, light: true, high: 8 });
      draw(12, y + 2, 76, H - y - 9);
      break;
    }
    case 'initials':
      g.globalAlpha = .22; g.fillStyle = '#ffffff'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      b.author.split(' ').forEach((word, i) => { g.font = `italic 700 ${i ? 118 : 100}px "Alegreya"`; g.fillText(word[0], i ? 22 : 4, i ? H - 14 : 78); });
      g.globalAlpha = 1;
      y = T(b.author, 50, 22, 23, ink, { font: 'Alegreya', center: true, width: 92, high: 46, gap: .95, light: true });
      T(b.title, 50, y + 2, 10, '#1c1c1c', { font: 'Alegreya', center: true, italic: true, light: true, high: 24 });
      break;
    case 'label':
      g.globalAlpha = .5; drawArt(g, 'dots', ['#00000040']); g.globalAlpha = 1; box(0, 0, 8, H, o.strip);
      box(18, 20, 72, 36, '#f2e8cc'); g.strokeStyle = ink; g.lineWidth = .6; g.strokeRect(20, 22, 68, 32);
      y = T(b.author, 54, 25, 8, ink, { center: true, light: true, width: 62, high: 18 }); T(b.title, 54, y + 1.5, 7, ink, { center: true, light: true, width: 62, high: 9 });
      draw(29, H * .47, 50, 46);
      break;
    case 'kutlu':
      box(0, 0, 100, H * .5, '#f6f2ee'); for (let x = 1; x < 100; x += 5) box(x, 0, 1, H * .5, `${o.a}66`);
      fill(H * .5, H * .5); g.fillStyle = o.line; g.beginPath(); g.moveTo(0, H * .5); g.lineTo(100, H * .4); g.lineTo(100, H * .46); g.lineTo(0, H * .56); g.fill();
      box(18, 14, 64, 34, o.a); y = T(b.author, 50, 18, 6.5, ink, { center: true, light: true, width: 58, high: 8 }); T(upper, 50, y + 2, 9, ink, { center: true, width: 58, high: 20 });
      break;
    case 'web':
      g.save(); g.scale(1, H / 100); drawArt(g, art, [c1, c2, bg, '#ffffff', '#1c1c1c']); g.restore();
      box(20, 9, 60, 14, bg); box(17, 34, 66, H * .5, bg);
      y = T(b.author, 50, 12, 9, ink, { center: true, width: 56, high: 12 });
      T(upper, 50, y + 14, 19, o.t || ink, { center: true, width: 66, high: H * .52, gap: 1.2 });
      break;
    case 'pamuk':
      box(0, 42, 100, H - 42, '#a8a8aa'); for (let i = 0; i < 5; i++) { box(i * 21 - 3, 42, 17, H * .36, i % 2 ? '#55555a' : '#7a7a80'); box(i * 21 + 1, 52, 4, 8, '#d8d4c8'); box(i * 21 + 8, 52, 4, 8, '#d8d4c8'); box(i * 21 + 1, 68, 4, 8, '#3a3a40'); box(i * 21 + 8, 68, 4, 8, '#d8d4c8'); }
      T('ORHAN PAMUK', 50, 5, 21, ink, { center: true, width: 90, high: 38, light: true, gap: .92 });
      fill(H * .42, H * .58, '#a8a8aa');
      g.fillStyle = '#f6d020'; g.beginPath(); g.ellipse(54, 62, 32, 17, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 74); g.lineTo(46, 90); g.lineTo(58, 76); g.fill();
      T(upper, 54, 51, 9.5, '#1c1c1c', { font: 'Archivo Narrow', center: true, width: 50, high: 22 });
      break;
    default: { // 'over': text at the top, the drawing goes over the full width
      const left = o.strip ? 14 : 8, width = 92 - left;
      if (o.strip) box(0, 0, 7, H, o.strip);
      if (o.ground) box(0, H * .72, 100, H * .28, o.ground);
      const lines = () => {
        let at = T(b.author, left, 9, o.big ? 17 : 7.5, o.bi || ink, { light: !o.big, width, high: o.big ? 32 : 10 });
        return T(b.title, left, at + 2, o.big ? 12 : 16, o.bi || o.t || ink, { width, high: o.big ? 26 : H * .32 });
      };
      if (o.block) { g.globalAlpha = 0; y = lines(); g.globalAlpha = 1; box(4, 5, 92, y, o.block); }
      y = lines() + 5;
      if (o.pan) { box(5, y, 90, H - y - 5, o.pan); draw(5, y, 90, H - y - 5, o.pan); }
      else if (o.small) draw(10, H * .5, 40, 44);
      else if (H - y >= 92) fill(H - 100, 100); else draw(4, y, 92, H - y);
    }
  }
}
