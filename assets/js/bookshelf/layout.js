// Turns the book data into sizes and positions. All values are in centimetres.
// The outer size of the ENHET frame comes from IKEA. The other sizes are estimates from photos.
export const SHELF = { width: 60, depth: 30, height: 180, post: 2, board: 3, first: 5, gap: 35, count: 5, room: 55.2, spineZ: 12.5 };

const SPACE = .04; // between two books

// The top face of the board. Shelf 0 is the top shelf.
export const boardY = shelf => SHELF.first + SHELF.gap * (SHELF.count - 1 - shelf);

const slugOf = text => text.replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function readBooks({ styles = {}, shelves }) {
  const books = [], used = new Map();
  const add = (item, shelf, inPile) => {
    const v = { ...styles[item.use], ...item };
    const base = slugOf(`${v.title} ${v.author || ''}`), n = (used.get(base) || 0) + 1;
    used.set(base, n);
    books.push({
      index: books.length, shelf, inPile, title: String(v.title), author: v.author || '', note: v.note || '', reading: v.reading === true,
      slug: n > 1 ? `${base}-${n}` : base, t: v.thickness, h: v.height || 20, d: v.depth || 13,
      bg: v.bg || '#f4f2ec', fg: v.fg || '#222222', accent: v.accent || v.fg || '#222222',
      style: v.style || 'plain', font: v.font || 'Alegreya', label: v.label || '', textUp: v.text_up === true,
    });
  };
  shelves.forEach(({ items }, shelf) => items.forEach(item =>
    item.pile ? item.pile.forEach(b => add(b, shelf, true)) : add(item, shelf, false)));
  return books;
}

export function placeBooks(books) {
  for (let shelf = 0; shelf < SHELF.count; shelf++) {
    const row = books.filter(b => b.shelf === shelf), groups = []; // a group is one standing book or one pile
    for (const b of row) {
      if (b.inPile && groups.at(-1)?.[0].inPile) groups.at(-1).push(b); else groups.push([b]);
    }
    const width = g => g[0].inPile ? Math.max(...g.map(b => b.h)) : g[0].t;
    const sum = f => groups.filter(f).reduce((n, g) => n + width(g), 0);
    const free = SHELF.room - SPACE * (groups.length - 1) - sum(g => g[0].inPile), need = sum(g => !g[0].inPile);
    if (need > free) row.forEach(b => { if (!b.inPile) b.t *= free / need; });

    let x = -SHELF.room / 2;
    for (const g of groups) {
      const w = width(g);
      let y = boardY(shelf);
      for (const b of [...g].reverse()) {
        const high = b.inPile ? b.t : b.h;
        b.x = x + w / 2; b.y = y + high / 2;
        // Real books do not stand in a perfect line.
        b.z = SHELF.spineZ - b.d / 2 - ((b.index * 37) % 10) * .035;
        y += high;
      }
      x += w + SPACE;
    }
  }
  return books;
}

// The next two functions are for an upright screen. top, bottom, bar, width and height are pixels.
// high is the height of the view in centimetres at the distance of the books.

// An open book fills the space between the page link (top) and the card (bottom).
// up is the distance from the middle of the view to the middle of the book.
export function heldOnPhone(b, top, bottom, width, height) {
  const space = Math.max(bottom - top, height * .2); // a long card must not make the book vanish
  const high = Math.max(b.h * height / (space * .88), b.d * height / (width * .62)); // .88 keeps space for the near edge of a turned book
  return { high, up: (.5 - (top + bottom) / 2 / height) * high };
}

// The distance from the board to the middle of the view. The board stays above the buttons (bar).
export const shelfLift = (bar, height, high) => Math.min(13, ((bar - 10) / height - .5) * high);
