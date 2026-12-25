# Bookshelf Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/bookshelf/`, a 3D copy of the owner's IKEA ENHET shelf with his 189 books.

**Architecture:** `_data/books.yml` is the only source. Jekyll writes it to the page twice: as an HTML list and as JSON. Pure layout code (slugs, sizes, positions) is one module with Node tests. The Three.js scene, the textures and the page logic are separate modules.

**Tech Stack:** Jekyll (GitHub Pages), Three.js 0.170.0 from jsDelivr, ES modules without a bundler, Ruby checks, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-25-bookshelf-design.md`

## Global Constraints

- No build step besides Jekyll on GitHub Pages.
- Interface text is English. Book titles keep the language on the spine.
- Shelf: 60 x 30 x 180 cm, post 2, board 3, gap 35, 5 compartments, 55.2 cm for books.
- Spine plane: 1 cm is at least 20 CSS px from 1280 px width, and at least 24 on an upright phone.
- Text on a spine below 1.2 cm is 70% of the spine width.
- At most 400 draw calls in the room view. The scene draws only when something moves.
- Do not publish the reading columns, the "2027 Hedefi" sheet or the read status. The Excel file and the photos stay out of git.
- Three.js colour and motion values come from `.superpowers/spikes/bookshelf/index.html`.
- Do not commit until the owner asks for it.

## Review Focus

1. Two books with the same title and author (*Sevgi Duvarı*): each opens at its own address. Test in Task 1.
2. A shelf that gets too full after a new book: the books still fit between the posts. Test in Task 1.
3. An unknown `#slug`: the page opens the room view and shows no error. Check in Task 4.
4. The CDN or WebGL is not available: the list shows. Check in Task 4.
5. A book without an author (*Kıraat*): no empty line and no "undefined". Tests in Tasks 1 and 2.

---

### Task 1: Book data and layout

**Files:** Create `_data/books.yml`, `assets/js/bookshelf/layout.js`, `scripts/bookshelf_layout.test.mjs`. Modify `scripts/test.sh`.

**Interfaces (produces):**
- `SHELF = { width: 60, depth: 30, height: 180, post: 2, board: 3, first: 5, gap: 35, count: 5, room: 55.2, spineZ: 12.5 }`
- `boardY(shelf: number): number`, the top face of the board. Shelf 0 is the top shelf.
- `readBooks(data): Book[]`, with `Book = { index, shelf, inPile, title, author, note, reading, slug, t, h, d, bg, fg, accent, style, font, label, textUp }`
- `placeBooks(books): Book[]`, adds `x, y, z` (centre of the book) and scales `t` on a shelf that is too full.

- [ ] Write the tests: `slug` folds Turkish letters (`Çığlık` gives `ciglik`). Equal slugs get `-2`. `use` takes values from `styles`, and own fields win. A missing author gives `''`. A shelf with 100 cm of books ends at x ≤ 27.6. A pile stands on its board, first item on top. The real file has 39, 33, 31, 50 and 36 books, exactly one `reading` book (*Kafamda Bir Tuhaflık*), and every shelf fits without scaling.
- [ ] Run `node --test scripts/bookshelf_layout.test.mjs`. Expected: FAIL, module not found.
- [ ] Write `layout.js`. Write `_data/books.yml` from the Excel file, with the four corrections in the spec table and colours and sizes from the photos.
- [ ] Run the tests. Expected: PASS. Add the command to `scripts/test.sh`.

### Task 2: Page, list and fallback

**Files:** Create `bookshelf/index.html`, `assets/css/bookshelf.css`, `scripts/checks/80_bookshelf.rb`.

**Interfaces (produces):** `#books-data` (JSON), `#list li[data-book="<index>"]` in the order of `readBooks`, and the class `is-3d` on `<html>`. The class turns the list into a closed panel. Without the class the list is the page.

- [ ] Write the checks: 189 list items, the JSON parses, no read status such as "Okunmadı", one "Reading now" tag, canonical and OG tags, no empty author element.
- [ ] Run `scripts/test.sh`. Expected: FAIL, page not found.
- [ ] Write the page and the CSS. An inline script sets `is-3d` when WebGL2 works. A failed import removes it.
- [ ] Run `scripts/test.sh`. Expected: PASS.

### Task 3: Scene

**Files:** Create `assets/js/bookshelf/textures.js`, `assets/js/bookshelf/scene.js`.

**Interfaces:**
- `spineAtlas(books, anisotropy): { texture, regions }` draws one texture for each shelf.
- `coverTextures(book, anisotropy): { front, back }` draws only for an open book.
- `buildScene(canvas, books): { renderer, scene, camera, meshes, glow, veil, showCover(book), hideCover(book) }`

- [ ] Draw one mesh with one material for each book. An open book gets the two cover materials.
- [ ] A `reading` book stands 2 cm out and has a yellow ribbon. In the pile the ribbon hangs over the spine.
- [ ] Check in the browser: draw calls in the room view ≤ 400, no console errors.

### Task 4: Views, input and addresses

**Files:** Create `assets/js/bookshelf/main.js`.

- [ ] Port the camera, hover, drag, wheel and keyboard code from the prototype. A click on empty space in the shelf view goes to the room view.
- [ ] Open a book: `pushState` with `#slug`. Next and Previous: `replaceState`. Back closes the book. A direct `#slug` address opens the book.
- [ ] List panel and "Reading now" button open a book. Escape closes the panel first.
- [ ] Check in the browser at 1280 x 760 and 375 x 812: three views, list, Back, direct address, unknown slug, keyboard only, blocked CDN, reduced motion.

### Task 5: Links and guide

**Files:** Modify `_data/uses.yml`, `_includes/uses-icon.html`, `index.html`, `llms.txt`, `README.md`. Create `scripts/build_bookshelf_og.sh`, `img/bookshelf/og.png`.

- [ ] Add the "IKEA ENHET" card (kind `Bookshelf`, link `/bookshelf/`), one sentence in About, one line in `llms.txt`, and the README section "Kitaplığa kitap ekle" with the `reading` step.
- [ ] Make the OG image from the page at 1200 x 630.
- [ ] Run `scripts/test.sh`. Expected: `check_site: all checks passed`.
