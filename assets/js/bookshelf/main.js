// Views, input and addresses of the /bookshelf/ page.
import { Raycaster, Vector2, Vector3, Quaternion, Euler, Plane, MathUtils } from 'three';
import { SHELF, boardY, readBooks, placeBooks, heldOnPhone, shelfLift } from './layout.js';
import { loadFonts } from './textures.js';
import { buildScene } from './scene.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = MathUtils.clamp, near = (dt, speed) => 1 - Math.exp(-dt * speed);
const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

const books = placeBooks(readBooks(JSON.parse($('books-data').textContent)));
const onShelf = shelf => books.filter(b => b.shelf === shelf);
for (const b of books) Object.assign(b, { out: 0, lift: 0, yaw: 0, pitch: 0, spin: 0 });

await loadFonts().catch(() => {}); // without the web fonts the spines use a system font
const canvas = $('scene');
const { renderer, scene, camera, meshes, glow, veil, showCover, hideCover } = buildScene(canvas, books);

/* ---------- camera ---------- */
const FRONT = SHELF.depth / 2, TAN = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)); // view height at distance 1
const state = { view: 'room', shelf: 0, pan: 0, open: null, hover: null, hoverShelf: -1 };
const cam = { now: new Vector3(), from: new Vector3(), t: 1, seconds: 1 }; // x, y and distance from the shelf front
const aspect = () => innerWidth / innerHeight, upright = () => aspect() < 1;

// One centimetre on a spine is 20 px on a wide screen and 24 px on an upright phone.
function shelfDistance() {
  const seen = Math.min(66, innerWidth / (upright() ? 24 : 20));
  return Math.max(seen / (TAN * aspect()), 31 / TAN) - (FRONT - SHELF.spineZ);
}
const panLimit = () => Math.max(0, SHELF.width / 2 + 2 - shelfDistance() * TAN * aspect() / 2);
const limitPan = x => clamp(x, -panLimit(), panLimit());
// The place of an open book: its distance from the camera, and how far it is from the middle of the view.
function held(b) {
  if (upright()) { const { high, up } = heldOnPhone(b, edge.home, edge.card, innerWidth, innerHeight); return { d: high / TAN, x: 0, y: up }; }
  const d = Math.max(b.h / (.66 * TAN), b.d / (.34 * TAN * aspect()));
  return { d, x: -d * TAN * aspect() * .2, y: 0 };
}

const topRoom = Math.max(0, ...books.filter(b => b.reading).map(b => b.h + 2)); // space for the book on top of the shelf
const edge = { intro: 0, home: 0, card: 0, bar: 0 }; // in pixels: lower edge of the title and the page link, upper edge of the card and the shelf buttons
function measure() {
  const box = selector => document.querySelector(selector).getBoundingClientRect();
  edge.intro = box('.intro').bottom; edge.home = box('.home').bottom; edge.card = box('.card').top; edge.bar = box('.shelf-only').top;
}
function goal(v) {
  if (state.view === 'room') {
    if (upright()) { // the shelf stands below the title
      const free = Math.max(.4, 1 - (edge.intro + 16) / innerHeight), d = Math.max((SHELF.height + topRoom + 10) / free / TAN, 72 / (TAN * aspect()));
      return v.set(0, d * TAN / 2 - 10, d);
    }
    const d = (SHELF.height + topRoom + 16) / TAN;
    return v.set(-d * TAN * aspect() * .15, d * TAN / 2 - 9, d);
  }
  const lift = upright() ? shelfLift(edge.bar, innerHeight, (shelfDistance() + FRONT - SHELF.spineZ) * TAN) : 14.5;
  return v.set(state.pan, boardY(state.shelf) + lift, state.view === 'shelf' ? shelfDistance() : held(state.open).d + 42);
}
function travel(seconds) { cam.from.copy(cam.now); cam.t = 0; cam.seconds = calm.matches ? .01 : seconds; }

/* ---------- views ---------- */
const spoken = b => b.author ? `${b.title}, ${b.author}` : b.title;

function setView(view, seconds) {
  state.view = view; document.body.dataset.view = view;
  if (view !== 'book') state.open = null;
  $('where').textContent = `Raf ${state.shelf + 1} / ${SHELF.count}`;
  $('up').disabled = state.shelf === 0; $('down').disabled = state.shelf === SHELF.count - 1;
  setHover(null); travel(seconds);
}
const toRoom = () => setView('room', 1.1);
function toShelf(shelf, x = 0) {
  if (shelf < 0 || shelf >= SHELF.count) return;
  const seconds = state.view === 'room' ? 1.1 : .7;
  state.shelf = shelf; state.pan = limitPan(x);
  setView('shelf', seconds);
}
let fromRoom = false; // the book on top of the shelf opens from the room view and goes back to it
function toBook(b) {
  if (state.view !== 'book') fromRoom = state.view === 'room' && b.reading;
  showCover(b);
  b.yaw = b.pitch = b.spin = 0;
  state.open = b; state.shelf = b.shelf; state.pan = limitPan(b.x);
  $('card-title').textContent = b.title;
  for (const [id, text] of [['card-author', b.author], ['card-note', b.note]]) { $(id).textContent = text; $(id).hidden = !text; }
  $('card-tag').hidden = !b.reading;
  $('prev').disabled = b.index === 0; $('next').disabled = b.index === books.length - 1;
  measure(); // the height of the card changes with the text
  setView('book', .9);
  $('say').textContent = spoken(b);
}

/* ---------- addresses: the open book is in the hash ---------- */
let closing = false;
function openBook(b) {
  if (!b || closing) return;
  const step = state.view === 'book'; // Next and Previous do not add history entries
  history[step ? 'replaceState' : 'pushState']({ opened: step ? history.state?.opened : true }, '', `#${b.slug}`);
  toBook(b);
}
function closeBook() {
  if (closing) return;
  canvas.focus({ preventScroll: true });
  if (history.state?.opened) { closing = true; history.back(); } // popstate closes the book
  else { history.replaceState(null, '', location.pathname); followAddress(); }
}
function followAddress() {
  closing = false;
  const b = books.find(k => k.slug === location.hash.slice(1));
  if (b) { if (b !== state.open) toBook(b); } else if (state.view === 'book') { if (fromRoom && state.open.reading) toRoom(); else toShelf(state.open.shelf, state.pan); }
}
addEventListener('popstate', followAddress);

/* ---------- labels ---------- */
const label = $('label'), at = new Vector3();
function setHover(b, shelf = -1) {
  state.hover = b; state.hoverShelf = shelf;
  const lines = b ? [b.title, b.author] : shelf >= 0 ? [`${shelf + 1}. raf`, `${onShelf(shelf).length} kitap`] : null;
  label.style.opacity = lines ? 1 : 0;
  if (!lines) return;
  label.textContent = lines[0];
  if (lines[1]) { const small = document.createElement('small'); small.textContent = lines[1]; label.append(small); }
}
function placeLabel() {
  const b = state.hover;
  let move;
  if (b?.inPile) { at.set(b.x - b.h / 2, b.y, SHELF.spineZ); move = 'translate(-100%,-50%) translateX(-14px)'; }
  else if (b) { at.set(b.x, b.y + b.h / 2, SHELF.spineZ); move = 'translate(-50%,-100%) translateY(-16px)'; }
  else if (state.hoverShelf >= 0) { at.set(SHELF.width / 2, boardY(state.hoverShelf) + 14, FRONT); move = 'translate(16px,-50%)'; }
  else return;
  at.project(camera);
  const half = label.offsetWidth / 2 + 8, x = (at.x + 1) / 2 * innerWidth;
  label.style.transform = `translate(${b && !b.inPile ? clamp(x, half, innerWidth - half) : x}px,${(1 - at.y) / 2 * innerHeight}px) ${move}`;
}

/* ---------- list ---------- */
const list = $('list');
function showList(open) {
  list.classList.toggle('is-open', open); $('open-list').setAttribute('aria-expanded', open);
  (open ? $('close-list') : $('open-list')).focus({ preventScroll: true });
}
for (const item of list.querySelectorAll('li')) {
  const link = document.createElement('a'), b = books[item.dataset.book];
  link.href = `#${b.slug}`; link.append(...item.childNodes); item.append(link);
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); showList(false); canvas.focus({ preventScroll: true }); openBook(b);
  });
}
$('open-list').onclick = () => showList(!list.classList.contains('is-open'));
$('close-list').onclick = () => showList(false);

// The tag next to the book on top of the shelf.
const reading = books.filter(b => b.reading), now = $('now');
if (reading.length) {
  const title = document.createElement('strong');
  title.textContent = reading.map(b => b.title).join(', ');
  now.append(title); now.hidden = false;
  now.onclick = () => openBook(reading[0]);
}
function placeNow() {
  if (!reading.length || state.view !== 'room') return;
  const b = reading.at(-1);
  at.set(b.topX + b.d / 2 + 2, SHELF.height + b.h * .55, SHELF.depth / 2).project(camera);
  now.style.transform = `translate(${(at.x + 1) / 2 * innerWidth}px,${(1 - at.y) / 2 * innerHeight}px) translateY(-50%)`;
}

/* ---------- input ---------- */
const ray = new Raycaster(), point = new Vector2(), mouse = new Vector2(), shelfPlane = new Plane(new Vector3(0, 0, 1), -FRONT), hit = new Vector3();
function aim(e) { point.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(point, camera); }
const bookAt = () => ray.intersectObjects(meshes, false)[0]?.object.userData || null;
const topBookAt = () => { const hit = ray.intersectObjects(meshes, false)[0]?.object; return hit && hit === hit.userData.mesh && hit.userData.reading ? hit.userData : null; };
function shelfAt() {
  if (!ray.ray.intersectPlane(shelfPlane, hit) || Math.abs(hit.x) > SHELF.width / 2 + 2 || hit.y < 0 || hit.y > SHELF.height) return -1;
  return clamp(SHELF.count - 1 - Math.floor((hit.y - SHELF.first + SHELF.board) / SHELF.gap), 0, SHELF.count - 1);
}

let down = null;
canvas.addEventListener('pointerdown', e => {
  down = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, pan: state.pan, drag: false };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  if (down) {
    const dx = e.clientX - down.x;
    if (!down.drag && Math.hypot(dx, e.clientY - down.y) > 6) { down.drag = true; setHover(null); }
    if (down.drag && state.view === 'shelf' && cam.t >= 1) state.pan = limitPan(down.pan - dx / innerWidth * shelfDistance() * TAN * aspect());
    if (down.drag && state.view === 'book') {
      const b = state.open;
      b.spin = (e.clientX - down.lastX) * .009; b.yaw += b.spin;
      b.pitch = clamp(b.pitch + (e.clientY - down.lastY) * .006, -.9, .9);
    }
    down.lastX = e.clientX; down.lastY = e.clientY;
    return;
  }
  if (e.pointerType !== 'mouse') return;
  aim(e);
  let cursor = 'grab';
  if (state.view === 'room') {
    const shelf = shelfAt();
    if (shelf !== state.hoverShelf) setHover(null, shelf);
    cursor = shelf >= 0 || topBookAt() ? 'pointer' : '';
  } else if (state.view === 'shelf') {
    const b = cam.t < 1 ? null : bookAt(), own = b?.shelf === state.shelf ? b : null;
    if (own !== state.hover) setHover(own);
    cursor = b ? 'pointer' : '';
  }
  canvas.style.cursor = cursor;
});
canvas.addEventListener('pointercancel', () => { down = null; });
canvas.addEventListener('pointerleave', () => { if (!down) setHover(null); });
canvas.addEventListener('pointerup', e => {
  const start = down;
  down = null;
  if (!start) return;
  if (start.drag) {
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (state.view === 'shelf' && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4) toShelf(state.shelf - Math.sign(dy), state.pan);
    return;
  }
  aim(e);
  const b = bookAt();
  if (state.view === 'room') { const shelf = shelfAt(), top = topBookAt(); if (top) openBook(top); else if (shelf >= 0) toShelf(shelf, hit.x); }
  else if (state.view === 'book') { if (b !== state.open) closeBook(); }
  else if (!b) toRoom();
  else if (b.shelf === state.shelf) openBook(b);
  else toShelf(b.shelf, state.pan);
});

let turned = 0, quietUntil = 0;
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (state.view !== 'shelf') return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { state.pan = limitPan(state.pan + e.deltaX * .04); return; }
  const now = performance.now();
  if (now < quietUntil) return;
  turned += e.deltaY;
  if (Math.abs(turned) > 60) { toShelf(state.shelf + Math.sign(turned), state.pan); turned = 0; quietUntil = now + 750; }
}, { passive: false });

addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (list.classList.contains('is-open')) showList(false);
    else if (state.view === 'book') closeBook();
    else if (state.view === 'shelf') toRoom();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target !== canvas && e.target !== document.body)) return;
  const x = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, y = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
  if (!x && !y && e.key !== 'Enter') return;
  e.preventDefault();
  if (state.view === 'book') { if (x) openBook(books[state.open.index + x]); return; }
  if (state.view === 'room') {
    if (y) { setHover(null, clamp(state.hoverShelf + y, 0, SHELF.count - 1)); $('say').textContent = label.innerText; }
    if (e.key === 'Enter') toShelf(Math.max(0, state.hoverShelf));
    return;
  }
  if (y) toShelf(state.shelf + y, state.pan);
  if (x) {
    const row = onShelf(state.shelf), b = row[state.hover ? clamp(row.indexOf(state.hover) + x, 0, row.length - 1) : 0];
    setHover(b); state.pan = limitPan(b.x); $('say').textContent = spoken(b);
  }
  if (e.key === 'Enter' && state.hover) openBook(state.hover);
});
$('up').onclick = () => toShelf(state.shelf - 1, state.pan);
$('down').onclick = () => toShelf(state.shelf + 1, state.pan);
$('out').onclick = toRoom;
$('back').onclick = closeBook;
$('prev').onclick = () => openBook(books[state.open.index - 1]);
$('next').onclick = () => openBook(books[state.open.index + 1]);

/* ---------- drawing: only when something moves ---------- */
const want = new Vector3(), sway = new Vector2(), turn = new Quaternion(), angles = new Euler();
let last = performance.now(), resized = true;
addEventListener('resize', () => { resized = true; });
document.fonts.ready.then(() => { resized = true; }); // a late web font changes the height of the card

function moveBook(b, dt, speed) {
  const opened = b === state.open, target = opened ? 1 : 0, lift = b === state.hover ? 1 : 0;
  if (!opened && b.out === 0 && b.lift === lift) return false;
  const before = b.out;
  b.out = opened ? Math.min(1, b.out + dt * speed / 1.05) : Math.max(0, b.out - dt * speed / .85);
  if (before > 0 && b.out === 0) hideCover(b);
  b.lift += (lift - b.lift) * near(dt, 16 * speed);
  if (Math.abs(lift - b.lift) < .004) b.lift = lift;
  if (opened && !down?.drag) { b.spin *= Math.exp(-dt * 3.5); b.yaw += b.spin; }

  const slide = ease(clamp(b.out / .45, 0, 1)), fly = ease(clamp((b.out - .25) / .75, 0, 1));
  b.mesh.position.copy(b.rest); b.mesh.quaternion.copy(b.restTurn);
  (b.card || b.mesh).position.z = (b.card ? b.z : b.rest.z) + b.lift * 2.4 * (b.card ? 1 : 1 - slide);
  b.mesh.position.z += slide * (b.d + 2);
  if (fly) {
    if (opened) {
      const { d, x, y } = held(b);
      b.held = (b.held || new Vector3()).set(want.x + x, want.y + y, FRONT + want.z - d);
    }
    turn.setFromEuler(angles.set(b.pitch, -Math.PI / 2 + .42 + b.yaw, 0));
    b.mesh.position.lerp(b.held, fly); b.mesh.quaternion.slerp(turn, fly);
  }
  // A still open book needs no new picture.
  const pose = [b.out, b.lift, b.yaw.toFixed(4), b.pitch, b.held?.x, b.held?.y, b.held?.z].join();
  const moved = pose !== b.pose || target !== b.out;
  b.pose = pose;
  return moved;
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), speed = calm.matches ? 100 : 1;
  last = now;
  let draw = resized, shadows = resized;
  if (resized) {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = aspect(); camera.updateProjectionMatrix();
    measure();
    state.pan = limitPan(state.pan); resized = false;
  }

  goal(want);
  if (cam.t < 1) { cam.t = Math.min(1, cam.t + dt / cam.seconds); cam.now.lerpVectors(cam.from, want, ease(cam.t)); draw = true; }
  else if (cam.now.distanceToSquared(want) > 1e-4) { cam.now.lerp(want, near(dt, 14)); draw = true; }
  const reach = calm.matches ? 0 : { room: 26, shelf: 3, book: 0 }[state.view], sx = mouse.x * reach, sy = mouse.y * reach / 2;
  if (Math.abs(sx - sway.x) + Math.abs(sy - sway.y) > .01) { sway.x += (sx - sway.x) * near(dt, 5); sway.y += (sy - sway.y) * near(dt, 5); draw = true; }
  camera.position.set(cam.now.x + sway.x, cam.now.y + sway.y, FRONT + cam.now.z); camera.lookAt(cam.now.x, cam.now.y, FRONT);

  for (const b of books) if (moveBook(b, dt, speed)) draw = shadows = true;

  const dark = state.view === 'book' ? .94 : 0, sheet = veil.material;
  if (sheet.opacity !== dark) {
    sheet.opacity += (dark - sheet.opacity) * near(dt, 5 * speed);
    if (Math.abs(dark - sheet.opacity) < .004) sheet.opacity = dark;
    veil.visible = sheet.opacity > 0; draw = true;
  }
  veil.position.set(cam.now.x, cam.now.y, FRONT + 18);

  const light = state.view === 'room' && state.hoverShelf >= 0 ? 260 : 0;
  if (light) glow.position.set(0, boardY(state.hoverShelf) + 27, FRONT + 4);
  if (Math.abs(glow.intensity - light) > .5) { glow.intensity += (light - glow.intensity) * near(dt, 9); draw = true; }

  if (draw) { if (shadows) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
  placeLabel(); placeNow();
  requestAnimationFrame(frame);
}
measure();
goal(cam.now); goal(want);
followAddress();
requestAnimationFrame(frame);
