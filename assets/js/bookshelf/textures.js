// Draws the spines and the covers on canvases. No photo and no publisher logo is used.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { coverColors, drawCover } from './cover.js';

const PX = 48; // pixels for one centimetre on a spine
const COVER_PX = 60;
const PAD = 4; // extra edge, so that neighbours do not mix in the small mipmaps
const SWATCH = 12;
const WEIGHT = { Alegreya: 700, Oswald: 500, 'Josefin Sans': 600, 'Archivo Narrow': 700 };

export const loadFonts = () => Promise.all(Object.entries(WEIGHT).flatMap(([font, weight]) =>
  [weight, 500].map(w => document.fonts.load(`${w} 40px "${font}"`, 'AğışçöüĞİŞâ')))
  .concat(document.fonts.load('italic 700 40px Alegreya', 'Ağış'), document.fonts.load('italic 500 40px Alegreya', 'Ağış')));

function canvas(width, height) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(width); c.height = Math.ceil(height);
  return [c, c.getContext('2d')];
}

function texture(c, anisotropy) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = anisotropy;
  return t;
}

// Sets the largest font up to `size` that keeps the text below `max` pixels. Returns the size.
function fit(g, text, size, weight, font, max) {
  g.font = `${weight} ${size}px "${font}"`;
  const width = g.measureText(text).width;
  if (width > max) { size *= max / width; g.font = `${weight} ${size}px "${font}"`; }
  return size;
}

// Cuts a title into two lines of similar length.
function halves(text) {
  const spaces = [...text.matchAll(/ /g)].map(m => m.index);
  if (!spaces.length) return [text];
  const middle = spaces.reduce((a, b) => Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a);
  return [text.slice(0, middle), text.slice(middle + 1)];
}

function drawTitle(g, b, x, size, max, across) {
  const weight = WEIGHT[b.font], lines = halves(b.title);
  if (fit(g, b.title, size, weight, b.font, max) < size * .72 && across > 1.2 * PX && lines.length === 2) {
    const s = Math.min(...lines.map(line => fit(g, line, Math.min(size, across * .4), weight, b.font, max)));
    g.font = `${weight} ${s}px "${b.font}"`;
    lines.forEach((line, i) => g.fillText(line, x, (i - .5) * s * 1.05));
  } else g.fillText(b.title, x, 0);
}

function drawSpine(g, b) {
  const w = b.t * PX, h = b.h * PX;
  g.fillStyle = b.bg; g.fillRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2);
  let top = .07 * h, bottom = .86 * h;
  if (b.style === 'band') { g.fillStyle = b.accent; g.fillRect(-PAD, -PAD, w + PAD * 2, h * .13 + PAD); top = .17 * h; }
  if (b.style === 'foot') { g.fillStyle = b.accent; g.fillRect(-PAD, h * .87, w + PAD * 2, h * .13 + PAD); bottom = .84 * h; }
  if (b.style === 'panel') { g.fillStyle = b.accent; g.fillRect(w * .16, h * .06, w * .68, h * .86); top = .09 * h; }
  if (b.style === 'series') {
    g.fillStyle = '#f3f0e8'; g.fillRect(-PAD, h * .5, w + PAD * 2, h * .5 + PAD);
    g.fillStyle = b.fg; g.fillRect(-PAD, h * .09, w + PAD * 2, h * .15); g.fillRect(-PAD, h * .49, w + PAD * 2, h * .035);
    g.fillStyle = b.accent; g.fillRect(-PAD, h * .075, w + PAD * 2, h * .006); g.fillRect(-PAD, h * .255, w + PAD * 2, h * .006);
    g.fillStyle = b.bg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = b.label.split(' '), size = Math.min(...words.map(word => fit(g, word, .8 * PX, 500, b.font, w * .8)));
    g.font = `500 ${size}px "${b.font}"`;
    words.forEach((word, i) => g.fillText(word, w / 2, h * .165 + (i - (words.length - 1) / 2) * size * 1.05));
    g.textAlign = 'left';
  }

  const part = b.style === 'panel' ? .5 : b.t < 1.2 ? .7 : .6, size = Math.min(part * w, 1.05 * PX), room = bottom - top;
  g.save(); g.translate(w / 2, 0); g.rotate(Math.PI / 2);
  if (b.textUp) { g.translate(top + bottom, 0); g.rotate(Math.PI); }
  g.textBaseline = 'middle';
  if (b.style === 'series') {
    g.fillStyle = b.fg; fit(g, b.author, size * .8, 500, b.font, h * .19); g.fillText(b.author, h * .28, 0);
    drawTitle(g, b, h * .55, size, h * .34, w);
  } else {
    let start = top;
    if (b.author) {
      g.fillStyle = b.style === 'plain' ? b.accent : b.fg; fit(g, b.author, size * .85, 500, b.font, room * .32); g.fillText(b.author, top, 0);
      start += g.measureText(b.author).width + PX * .6;
    }
    g.fillStyle = b.fg; drawTitle(g, b, start, size, bottom - start, w);
  }
  g.restore();

  g.fillStyle = b.style === 'foot' ? b.bg : b.fg;
  g.beginPath(); g.arc(w / 2, h * .94, Math.min(w * .2, PX * .34), 0, 7);
  if (b.style !== 'panel') g.fill();
  const shade = g.createLinearGradient(0, 0, w, 0); // the edges of a spine are round
  for (const [at, alpha] of [[0, .28], [.12, 0], [.86, 0], [1, .3]]) shade.addColorStop(at, `rgba(0,0,0,${alpha})`);
  g.fillStyle = shade; g.fillRect(0, 0, w, h);
}

// One texture for all books of one shelf. Regions are [u0, v0, u1, v1].
export function spineAtlas(books, anisotropy) {
  const pages = 256, width = books.reduce((n, b) => n + b.t * PX + PAD * 2, pages), high = Math.max(...books.map(b => b.h)) * PX + PAD * 2;
  const [c, g] = canvas(width, high + SWATCH);
  const region = (x, y, w, h) => [x / c.width, 1 - (y + h) / c.height, (x + w) / c.width, 1 - y / c.height];
  g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, pages, high);
  for (let x = 0; x < pages; x += 2) { g.fillStyle = `rgba(110,85,50,${.08 + ((x * 53) % 17) / 75})`; g.fillRect(x, 0, 1, high); }
  const regions = new Map();
  let x = pages;
  books.forEach(b => {
    const w = b.t * PX, h = b.h * PX;
    g.save(); g.translate(x + PAD, PAD);
    g.beginPath(); g.rect(-PAD, -PAD, w + PAD * 2, h + PAD * 2); g.clip();
    drawSpine(g, b); g.restore();
    g.fillStyle = b.bg; g.fillRect(x, high, w + PAD * 2, SWATCH);
    const px = Math.min(pages - 4, b.t * PX);
    regions.set(b, { spine: region(x + PAD, PAD, w, h), side: region(x + PAD + w / 2, high + SWATCH / 2, 0, 0), pages: region(2, 2, px, high - 4) });
    x += w + PAD * 2;
  });
  return { texture: texture(c, anisotropy), regions };
}

export function coverTextures(b, anisotropy) {
  const w = b.d * COVER_PX, h = b.h * COVER_PX, u = w / 100, { bg, fg } = coverColors(b);
  const [front, g] = canvas(w, h);
  g.scale(u, u); drawCover(g, b, h / u);

  const [back, k] = canvas(w, h);
  k.fillStyle = bg; k.fillRect(0, 0, w, h);
  k.fillStyle = fg; k.globalAlpha = .6;
  for (let i = 0; i < 9; i++) k.fillRect(12 * u, (24 + i * 5) * u, (i === 8 ? 40 : 76) * u, 1.1 * u);
  k.globalAlpha = 1; k.fillStyle = '#ffffff'; k.fillRect(62 * u, h - 30 * u, 26 * u, 18 * u);
  k.fillStyle = '#111111'; for (let i = 0; i < 20; i++) k.fillRect((64 + i * 1.12) * u, h - 28 * u, (i % 3 ? .4 : .8) * u, 14 * u);
  return { front: texture(front, anisotropy), back: texture(back, anisotropy) };
}
