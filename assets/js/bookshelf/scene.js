// Builds the room, the ENHET frame and one mesh for each book. One unit is one centimetre.
import * as THREE from 'three';
import { SHELF, boardY } from './layout.js';
import { spineAtlas, coverTextures } from './textures.js';

const WALL = '#43636f';
const FLAT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
const TOP_Z = 5, TOP_TURN = .3; // place and angle of the book on top of the shelf
const paint = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...more });

function addRoom(scene, box) {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), paint(WALL, { roughness: 1 }));
  wall.position.set(0, 440, -SHELF.depth / 2 - 2); wall.receiveShadow = true;
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = 512;
  ['#b7aea6', '#aaa19a', '#bfb6ad', '#b1a89f'].forEach((color, i) => {
    g.fillStyle = color; g.fillRect(0, i * 128, 512, 128);
    for (let k = 0; k < 26; k++) {
      const r = n => ((i * 26 + k) * n) % 101 / 101;
      g.fillStyle = `rgba(70,58,50,${.04 + r(37) * .08})`; g.fillRect(r(59) * 300, i * 128 + r(71) * 126, 120 + r(83) * 300, 1 + r(29) * 2);
    }
    g.fillStyle = 'rgba(50,40,35,.5)'; g.fillRect(0, i * 128, 512, 2);
  });
  const planks = new THREE.CanvasTexture(c);
  planks.colorSpace = THREE.SRGBColorSpace; planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(10, 8); planks.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 600), paint('#ffffff', { map: planks }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 280; floor.receiveShadow = true;
  scene.add(wall, floor);
  box(1600, 8, 1.4, paint('#3a5762'), 0, 4, -SHELF.depth / 2 - 1.2);
}

function addFrame(scene, box) {
  const { width, depth, height, post, board, count } = SHELF, white = paint('#f2f1ed', { roughness: .45 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(post, height, post, white, x * (width - post) / 2, height / 2, z * (depth - post) / 2);
  for (let i = -1; i < count; i++) box(width - post * 2, board, depth - .4, white, 0, boardY(i) - board / 2, 0);
  for (const x of [-1, 1]) { // the small plates below the top board
    const plate = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-5 * x, 0), new THREE.Vector2(0, -6)]);
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(plate, { depth: .5, bevelEnabled: false }), white);
    mesh.position.set(x * (width / 2 - post), height - board, -depth / 2 + 1); mesh.castShadow = true;
    scene.add(mesh);
  }
}

function bookGeometry(b, { spine, side, pages }) {
  const geometry = new THREE.BoxGeometry(b.t, b.h, b.d), uv = geometry.attributes.uv;
  geometry.clearGroups(); // front cover (+x), back cover (-x), then the pages and the spine (+z)
  geometry.addGroup(0, 6, 0); geometry.addGroup(6, 6, 1); geometry.addGroup(12, 24, 2);
  const coverUv = uv.array.slice(0, 16);
  [side, side, pages, pages, spine, pages].forEach(([u0, v0, u1, v1], face) => {
    for (let i = face * 4; i < face * 4 + 4; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
  });
  return { geometry, coverUv, sideUv: uv.array.slice(0, 16) };
}

// The book that is read now stands on a small stand on top of the shelf, with its cover to the front.
function addStand(scene, x, turn) {
  const stand = new THREE.Group(), yellow = paint('#ffc94d', { roughness: .55 });
  for (const [w, h, d, y, z] of [[12, .8, 9, .4, 0], [12, 2, .7, 1, 4], [5, 13, .7, 6.5, -2.6]]) {
    const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), yellow);
    part.position.set(0, y, z); part.castShadow = part.receiveShadow = true; stand.add(part);
  }
  stand.position.set(x, SHELF.height, TOP_Z); stand.rotation.y = turn;
  scene.add(stand);
}

// This yellow card keeps the place of that book in its row.
const placeCard = b => ({ ...b, bg: '#ffc94d', fg: '#1d2a2f', accent: '#1d2a2f', style: 'plain', font: 'Archivo Narrow', textUp: false, author: '', title: 'ŞU AN OKUYORUM' });

export function buildScene(canvas, books) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 5, 2000);
  scene.background = new THREE.Color('#34505a');

  const sun = new THREE.DirectionalLight('#fffaf2', 2.1);
  sun.position.set(-130, 290, 300); sun.target.position.set(0, 85, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .12;
  Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 115, bottom: -115, near: 100, far: 700 });
  const glow = new THREE.PointLight('#ffe2b0', 0, 70, 1.6); // lights the shelf under the pointer
  scene.add(new THREE.HemisphereLight('#ffffff', '#c4bdb4', 1.8), sun, sun.target, glow);

  const box = (w, h, d, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  };
  addRoom(scene, box); addFrame(scene, box);

  const meshes = [], parts = new Map(), onTop = books.filter(b => b.reading);
  for (let shelf = 0; shelf < SHELF.count; shelf++) {
    const row = books.filter(b => b.shelf === shelf);
    if (!row.length) continue;
    const cards = new Map(row.filter(b => b.reading).map(b => [b, placeCard(b)]));
    const { texture, regions } = spineAtlas([...row, ...cards.values()], anisotropy), material = paint('#ffffff', { map: texture, roughness: .6 });
    for (const b of row) {
      const inRow = geometry => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.position.set(b.x, b.y, b.z);
        if (b.inPile) mesh.quaternion.copy(FLAT);
        mesh.userData = b; meshes.push(mesh); scene.add(mesh);
        return mesh;
      };
      const part = bookGeometry(b, regions.get(b)), mesh = inRow(part.geometry);
      if (b.reading) {
        b.card = inRow(bookGeometry(b, regions.get(cards.get(b))).geometry);
        b.topX = (onTop.indexOf(b) - (onTop.length - 1) / 2) * 17;
        mesh.position.set(b.topX, SHELF.height + .9 + b.h / 2, TOP_Z);
        mesh.quaternion.setFromEuler(new THREE.Euler(-.1, TOP_TURN - Math.PI / 2, 0));
        addStand(scene, b.topX, TOP_TURN);
      }
      b.mesh = mesh; b.rest = mesh.position.clone(); b.restTurn = mesh.quaternion.clone();
      parts.set(b, { ...part, material });
    }
  }

  // A dark sheet between the open book and the shelf.
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: '#1b2e36', transparent: true, opacity: 0, depthWrite: false }));
  veil.visible = false; scene.add(veil);
  // The floor comes out in front of that sheet, so it has its own sheet. Both use one material.
  const floorVeil = new THREE.Mesh(new THREE.PlaneGeometry(1600, 600), veil.material);
  floorVeil.rotation.x = -Math.PI / 2; floorVeil.position.set(0, .3, SHELF.depth / 2 + 18 + 300);
  scene.add(floorVeil);

  const setUv = (b, values) => { const uv = b.mesh.geometry.attributes.uv; uv.array.set(values, 0); uv.needsUpdate = true; };
  function showCover(b) {
    if (Array.isArray(b.mesh.material)) return;
    const { front, back } = coverTextures(b, anisotropy), { coverUv, material } = parts.get(b);
    b.mesh.material = [front, back].map(map => paint('#ffffff', { map, roughness: .55 })).concat(material);
    setUv(b, coverUv);
  }
  function hideCover(b) {
    if (b.reading || !Array.isArray(b.mesh.material)) return; // the cover of a book on top is always in view
    b.mesh.material.slice(0, 2).forEach(m => { m.map.dispose(); m.dispose(); });
    b.mesh.material = parts.get(b).material;
    setUv(b, parts.get(b).sideUv);
  }
  onTop.forEach(showCover);
  return { renderer, scene, camera, meshes, glow, veil, showCover, hideCover };
}
