// Tests for the bookshelf layout. Run: node --test scripts/bookshelf_layout.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { SHELF, boardY, readBooks, placeBooks, heldOnPhone, shelfLift } from '../assets/js/bookshelf/layout.js';
import { COVERS } from '../assets/js/bookshelf/covers.js';
import { ART } from '../assets/js/bookshelf/art.js';

const book = (title, more = {}) => ({ title, author: 'A', thickness: 2, ...more });
const read = (...shelves) => readBooks({ styles: { dizi: { style: 'series', bg: '#111111', height: 20.5 } }, shelves: shelves.map(items => ({ items })) });

test('a slug has only plain letters', () => {
  assert.equal(read([book('Çığlık İle Öğüş', { author: 'Şule Gürbüz' })])[0].slug, 'ciglik-ile-ogus-sule-gurbuz');
});

test('two equal books get different slugs', () => {
  assert.deepEqual(read([book('Sevgi Duvarı'), book('Sevgi Duvarı')]).map(b => b.slug), ['sevgi-duvari-a', 'sevgi-duvari-a-2']);
});

test('a style gives values and the own fields of the book win', () => {
  const [b] = read([book('X', { use: 'dizi', bg: '#222222' })]);
  assert.equal(b.style, 'series'); assert.equal(b.h, 20.5); assert.equal(b.bg, '#222222');
});

test('a book without an author has an empty author', () => {
  const [b] = read([{ title: 'Kıraat', thickness: 1 }]);
  assert.equal(b.author, ''); assert.equal(b.slug, 'kiraat');
});

test('a full shelf gets thinner books that stay between the posts', () => {
  const books = placeBooks(read(Array.from({ length: 50 }, (_, i) => book('B' + i))));
  const last = books.at(-1);
  assert.ok(last.x + last.t / 2 <= SHELF.room / 2 + 1e-6);
  assert.ok(books[0].x - books[0].t / 2 >= -SHELF.room / 2 - 1e-6);
});

test('a pile stands on its board with the first item on top', () => {
  const [a, b, c] = placeBooks(read([{ pile: [book('top'), book('low')] }, book('next')]));
  assert.ok(a.inPile && b.inPile && !c.inPile);
  assert.ok(a.y > b.y);
  assert.ok(Math.abs(b.y - b.t / 2 - boardY(0)) < 1e-6);
  assert.ok(c.x - c.t / 2 >= b.x + b.h / 2);
});

test('on a phone each open book stays between the page link and the card', () => {
  for (const [width, height, top, bottom] of [[320, 568, 64, 340], [375, 667, 64, 490], [390, 844, 64, 668], [768, 1024, 64, 850]]) {
    for (const b of realBooks()) {
      const { high, up } = heldOnPhone(b, top, bottom, width, height), px = height / high;
      const middle = height / 2 - up * px, half = b.h * px / 2;
      assert.ok(middle - half >= top && middle + half <= bottom, `${b.title} at ${width}x${height}`);
      assert.ok(b.d * px <= width * .62 + 1e-6, `${b.title} is not too wide at ${width}x${height}`);
    }
  }
});

test('on a phone the board stays above the shelf buttons', () => {
  for (const [height, bar] of [[568, 500], [667, 599], [844, 776]]) {
    const high = 33, lift = shelfLift(bar, height, high);
    assert.ok(height / 2 + lift * height / high <= bar, `${height}`);
    assert.ok(lift <= 13);
  }
});

const realBooks = () => readBooks(JSON.parse(execFileSync('ruby', ['-ryaml', '-rjson', '-e', 'puts JSON.generate(YAML.load(File.read(ARGV[0], encoding: "UTF-8")))', '_data/books.yml'], { encoding: 'utf8' })));

test('each cover belongs to a book and has a known drawing', () => {
  const slugs = new Set(realBooks().map(b => b.slug));
  for (const [slug, cover] of Object.entries(COVERS)) {
    assert.ok(slugs.has(slug), `${slug} is a book`);
    if (cover[3]) assert.ok(ART[cover[3]], `${cover[3]} is a drawing`);
  }
});

test('the real shelf', () => {
  const books = realBooks();
  const thick = books.map(b => b.t);
  placeBooks(books);
  assert.deepEqual([0, 1, 2, 3, 4].map(s => books.filter(b => b.shelf === s).length), [39, 33, 31, 50, 36]);
  assert.equal(new Set(books.map(b => b.slug)).size, books.length);
  assert.deepEqual(books.map(b => b.t), thick, 'every shelf fits without scaling');
  for (const b of books) {
    const top = b.inPile ? b.y + b.t / 2 : b.y + b.h / 2;
    assert.ok(top < boardY(b.shelf) + SHELF.gap - SHELF.board, `${b.title} fits under the next board`);
    for (const c of [b.bg, b.fg, b.accent]) assert.match(c, /^#[0-9a-f]{6}$/, b.title);
  }
});
