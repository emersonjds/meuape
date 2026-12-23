
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Metres. Origin: inner corner of the kitchen beside the front door; +x to the suite, +z to the terrace.
const H = 2.5, CUT = 1.25;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById('stage').append(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
const low = new THREE.Group(), up = new THREE.Group(), roof = new THREE.Group(), city = new THREE.Group();
scene.add(low, up, roof, city);

// ---------- textures ----------
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvasTex = (w, h, metresW, metresH, draw, srgb = true) => {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / metresW, 1 / metresH);
  texture.anisotropy = 8;
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
const woodTex = (hue, light, plank) => canvasTex(1024, 1024, 2.4, 1.6, (g, w, h) => {
  const rows = plank ? 8 : 2, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const off = plank ? rnd() * w : 0;
    for (let k = 0; k < (plank ? 2 : 1); k++) {
      const pw = plank ? w / 2 : w, x = off + k * pw, l = light + (plank ? (rnd() - .5) * 7 : 0);
      for (const dx of [0, -w]) { g.fillStyle = 'hsl(' + hue + ' 27% ' + l + '%)'; g.fillRect(x + dx, r * rh, pw, rh); }
      for (let i = 0; i < 46; i++) {
        const y = r * rh + rnd() * rh, a = rnd() * .16, dark = rnd() > .35;
        g.strokeStyle = dark ? 'rgba(20,10,4,' + a + ')' : 'rgba(255,220,180,' + a * .45 + ')'; g.lineWidth = .5 + rnd() * 2;
        for (const dx of [0, -w]) { g.beginPath(); g.moveTo(x + dx, y); g.bezierCurveTo(x + dx + pw * .3, y + rnd() * 9 - 4, x + dx + pw * .7, y + rnd() * 9 - 4, x + dx + pw, y); g.stroke(); }
      }
      if (plank) { g.fillStyle = 'rgba(10,5,2,.6)'; for (const dx of [0, -w]) g.fillRect(x + dx, r * rh, 2, rh); }
    }
    if (plank) { g.fillStyle = 'rgba(10,5,2,.6)'; g.fillRect(0, r * rh, w, 2); }
  }
});
const tileTex = (base, grout, tw, th, vein) => canvasTex(1024, 1024, tw * 2, th * 2, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(' + (rnd() > .5 ? '255,255,255,' : '0,0,0,') + rnd() * .011 + ')'; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 34, 0, 7); g.fill(); }
  for (let i = 0; i < vein; i++) { g.strokeStyle = 'rgba(225,215,205,' + (.04 + rnd() * .15) + ')'; g.lineWidth = .6 + rnd() * 2; let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { const nx = x + 60 + rnd() * 130, ny = y + 30 + rnd() * 90; g.quadraticCurveTo(x + 70 * rnd(), y + 60 * rnd(), nx, ny); x = nx; y = ny; } g.stroke(); }
  g.fillStyle = grout; for (const p of [0, .5]) { g.fillRect(p * w, 0, 3, h); g.fillRect(0, p * h, w, 3); }
});
const noiseTex = (metres, contrast) => canvasTex(256, 256, metres, metres, (g, w, h) => {
  const img = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const weave = ((i % w) + ((i / w) | 0)) % 4 < 2 ? 8 : -8, v = 215 + weave + (rnd() - .5) * contrast; img.data.set([v, v, v, 255], i * 4); }
  g.putImageData(img, 0, 0);
});
const fabric = noiseTex(.25, 46), pile = noiseTex(.5, 120);

// ---------- materials ----------
const M = (color, roughness, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const m = {
  wall: M(0x98979a, .92), cap: M(0x1b1b1d, .9), charcoal: M(0x3b3c40, .9), ceil: M(0xe4e3e0, .95),
  silver: M(0xc6c9ce, .26, 1), lacquer: M(0xc8cbd0, .3, .92), mirror: M(0xdfe3e8, .05, 1),
  black: M(0x141416, .5), blackGloss: M(0x0b0b0d, .12, .1), stone: M(0xffffff, .22, 0, { map: tileTex('#161618', '#161618', 1, 1, 12) }),
  floorWood: M(0xffffff, .55, 0, { map: woodTex(24, 20, true) }), wood: M(0xffffff, .5, 0, { map: woodTex(22, 17, false) }),
  tile: M(0xffffff, .34, 0, { map: tileTex('#737274', '#59585a', .8, .8, 5) }), bathTile: M(0xffffff, .3, 0, { map: tileTex('#4a4a4d', '#333335', .6, .6, 16) }),
  showerTile: M(0xffffff, .28, 0, { map: tileTex('#4b3426', '#2e2018', .6, 1.2, 14) }),
  sofa: M(0x9fa3aa, .62, .25, { map: fabric }), greyCloth: M(0x77787c, .9, 0, { map: fabric }), lightCloth: M(0xaeaeb2, .9, 0, { map: fabric }),
  blackCloth: M(0x222225, .92, 0, { map: fabric }), leather: M(0x3e281a, .52), rug: M(0x5d5d61, 1, 0, { map: pile }), rugBrown: M(0x5b4231, 1, 0, { map: pile }),
  curtain: M(0x85868a, .95, 0, { side: THREE.DoubleSide }), white: M(0xeeeeec, .22), leaf: M(0x3f5a38, .75, 0, { side: THREE.DoubleSide }),
  glass: new THREE.MeshStandardMaterial({ color: 0xcfdadf, roughness: .04, metalness: .3, transparent: true, opacity: .16, depthWrite: false }),
  screen: M(0x08090b, .16, .2), glow: M(0xfff1dc, 1, 0, { emissive: 0xffc98a, emissiveIntensity: .4 }),
};

const metals = [m.silver, m.lacquer, m.mirror]; for (const metal of metals) metal.envMap = scene.environment;

// ---------- helpers: every solid is given by its extents ----------
const colliders = [];
const scaleUv = (geometry, w, h, d) => {
  const uv = geometry.attributes.uv, normal = geometry.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i));
    const [su, sv] = nx > ny && nx > nz ? [d, h] : ny > nz ? [w, d] : [w, h];
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  return geometry;
};
const add = (parent, geometry, material, x, y, z) => {
  const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z);
  mesh.castShadow = material !== m.glass; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const box = (parent, x0, x1, y0, y1, z0, z1, material, radius = 0) => {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const geometry = radius ? new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  return add(parent, scaleUv(geometry, w, h, d), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
};
const cyl = (parent, x, z, y0, y1, r, material, rTop = r) => add(parent, new THREE.CylinderGeometry(rTop, r, y1 - y0, 40), material, x, (y0 + y1) / 2, z);
const split = (x0, x1, y0, y1, z0, z1, material) => {
  if (y0 < CUT) box(low, x0, x1, y0, Math.min(y1, CUT), z0, z1, material);
  if (y1 > CUT) box(up, x0, x1, Math.max(y0, CUT), y1, z0, z1, material);
};
const solid = (x0, x1, z0, z1) => colliders.push([x0, x1, z0, z1]);
const wallMaterials = [m.wall, m.wall, m.cap, m.wall, m.wall, m.wall];
const wall = (x0, x1, z0, z1, openings = []) => {
  const alongX = x1 - x0 > z1 - z0;
  const piece = (a, b, y0, y1) => {
    if (b - a < .001 || y1 - y0 < .001) return;
    const [px0, px1, pz0, pz1] = alongX ? [a, b, z0, z1] : [x0, x1, a, b];
    split(px0, px1, y0, y1, pz0, pz1, wallMaterials);
    if (y0 < 1) solid(px0, px1, pz0, pz1);
  };
  let cursor = alongX ? x0 : z0;
  for (const [a, b, y0, y1] of openings) { piece(cursor, a, 0, H); piece(a, b, 0, y0); piece(a, b, y1, H); cursor = b; }
  piece(cursor, alongX ? x1 : z1, 0, H);
};

// ---------- shell, measures from the developer floor plan ----------
wall(-.14, 7.34, -.14, 0, [[.73, 1.57, 0, 2.1]]);
wall(-.14, 0, 0, 5.64);
wall(0, 2.42, 4.6, 4.74, [[.51, 1.99, 0, 2.15]]);
wall(2.42, 2.55, 0, 1.2); wall(2.42, 2.55, 2.1, 4.74);
wall(2.06, 2.42, 0, .55);
wall(2.55, 4.65, 1.1, 1.2, [[2.63, 3.24, 0, 2.1]]); wall(4.65, 4.8, 0, 1.2); wall(4.8, 7.2, 1.1, 1.2, [[4.89, 5.51, 0, 2.1]]);
wall(3.97, 4.65, 0, .28); wall(6.52, 7.2, 0, .28);
wall(2.55, 4.8, 2.1, 2.2, [[3.12, 3.87, 0, 2.1]]);
wall(3.97, 4.05, 1.2, 2.1, [[1.28, 2.02, 0, 2.1]]);
wall(2.55, 4.65, 4.6, 4.74, [[3.17, 4.32, 1, 2.15]]);
wall(4.65, 4.8, 2.2, 4.74);
wall(4.8, 7.34, 4.1, 4.24, [[5.41, 6.59, 1, 2.15]]);
wall(7.2, 7.34, 0, 4.1, [[.39, .96, 1.5, 2.1]]);
const slab = (x0, x1, z0, z1, material, y = 0) => box(low, x0, x1, y - .02, y, z0, z1, material);
box(low, -.14, 4.8, -.22, -.03, -.14, 4.74, m.cap); box(low, 4.8, 7.34, -.22, -.03, -.14, 4.24, m.cap); box(low, -.14, 2.62, -.22, -.03, 4.74, 5.72, m.cap);
slab(0, 2.42, 0, 4.74, m.tile); slab(2.42, 7.2, 1.1, 2.2, m.floorWood); slab(2.55, 4.65, 2.2, 4.6, m.floorWood); slab(4.8, 7.2, 2.2, 4.1, m.floorWood);
slab(2.55, 4.65, 0, 1.1, m.bathTile); slab(4.8, 7.2, 0, 1.1, m.bathTile); slab(-.02, 2.62, 4.74, 5.72, m.tile, -.01);
slab(.73, 1.57, -.14, 0, m.stone);
box(roof, -.14, 4.8, H, H + .12, -.14, 4.74, m.ceil); box(roof, 4.8, 7.34, H, H + .12, -.14, 4.24, m.ceil); box(roof, -.14, 2.62, H, H + .12, 4.74, 5.72, m.ceil);

// doors, windows, terrace guard
split(.73, 1.57, 0, 2.1, -.1, -.05, m.wood); box(low, 1.44, 1.47, .98, 1.12, -.05, 0, m.silver);
const leafAlongZ = (x, z0, z1) => { split(x, x + .035, 0, 2.08, z0, z1, m.wood); };
leafAlongZ(2.64, .5, 1.1); leafAlongZ(4.9, .5, 1.1); leafAlongZ(3.13, 2.2, 2.92);
split(4.05, 4.78, 0, 2.08, 1.24, 1.275, m.wood);
const windowX = (x0, x1, y0, y1, z) => {
  const f = .04, mid = (x0 + x1) / 2;
  for (const [a, b, c, d] of [[x0, x1, y0, y0 + f], [x0, x1, y1 - f, y1], [x0, x0 + f, y0, y1], [x1 - f, x1, y0, y1], [mid - f / 2, mid + f / 2, y0, y1]]) box(up, a, b, c, d, z - .03, z + .03, m.black);
  box(up, x0, x1, y0, y1, z - .004, z + .004, m.glass);
};
windowX(.51, 1.99, 0, 2.15, 4.69); windowX(3.17, 4.32, 1, 2.15, 4.69); windowX(5.41, 6.59, 1, 2.15, 4.19);
box(up, 7.25, 7.26, 1.5, 2.1, .39, .96, m.glass);
box(low, 0, 2.6, .05, 1.06, 5.64, 5.65, m.glass); box(low, 2.59, 2.6, .05, 1.06, 4.74, 5.64, m.glass);
box(low, 0, 2.62, 1.06, 1.1, 5.62, 5.67, m.silver); box(low, 2.57, 2.62, 1.06, 1.1, 4.74, 5.64, m.silver);
for (const x of [.02, 1.3, 2.57]) box(low, x, x + .04, 0, 1.06, 5.625, 5.665, m.silver);
solid(-.2, 2.7, 5.6, 5.8); solid(2.55, 2.8, 4.7, 5.8); solid(.73, 1.57, -.14, 0);
const curtain = (x0, x1, z, y0 = .04) => {
  const g = new THREE.PlaneGeometry(x1 - x0, 2.38 - y0, 90, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * .028);
  g.computeVertexNormals(); add(up, g, m.curtain, (x0 + x1) / 2, (2.38 + y0) / 2, z);
};
const rail = (x0, x1, z) => box(up, x0, x1, 2.38, 2.41, z - .015, z + .015, m.silver);
curtain(.08, .5, 4.53); curtain(2, 2.36, 4.53); rail(.05, 2.38, 4.53);
curtain(4.85, 5.38, 4.03); curtain(6.62, 7.15, 4.03); rail(4.84, 7.17, 4.03);
curtain(2.6, 3.12, 4.53, .8); curtain(4.34, 4.62, 4.53, .8); rail(2.58, 4.63, 4.53);

// ---------- furniture ----------
const legs = (x0, x1, y, z0, z1, material, t = .025) => { for (const x of [x0, x1 - t]) for (const z of [z0, z1 - t]) box(low, x, x + t, 0, y, z, z + t, material); };
const pillow = (x, y, z, size, material, ry, rz) => { const p = add(low, new RoundedBoxGeometry(.13, size, size, 5, .06), material, x, y, z); p.rotation.set(0, ry, rz); };
const slats = (x, z0, z1, y0, y1) => { split(x + .012, x + .02, y0, y1, z0, z1, m.black); for (let z = z0; z < z1 - .02; z += .045) split(x - .012, x + .012, y0, y1, z, z + .028, m.wood); };
const chair = (x, z, angle) => {
  const g = new THREE.Group(); low.add(g); g.position.set(x, 0, z); g.rotation.y = angle;
  box(g, -.2, .2, .43, .49, -.2, .2, m.blackCloth, .025); box(g, -.22, -.18, .5, .84, -.2, .2, m.blackCloth, .02);
  for (const a of [-.19, .17]) for (const b of [-.19, .17]) box(g, a, a + .02, 0, .43, b, b + .02, m.silver);
};
const plant = (x, z, r, h, y = 0) => {
  cyl(low, x, z, y, y + h * .34, r * .42, m.silver, r * .55);
  for (let i = 0; i < 26; i++) {
    const g = new THREE.SphereGeometry(1, 10, 6); g.scale(h * .035, h * .24, h * .012); g.translate(0, h * .24, 0);
    const leaf = add(low, g, m.leaf, x, y + h * .32, z); leaf.rotation.set(.15 + rnd() * .8, i * 2.4, 0, 'YXZ');
  }
};

// kitchen
box(low, .04, .55, 0, .1, .06, 1.86, m.black);
box(low, 0, .58, .1, .86, .06, 1.86, m.lacquer);
box(low, 0, .62, .86, .9, .04, 1.88, m.stone);
for (const z of [.68, 1.27]) box(low, .58, .584, .1, .86, z - .003, z + .003, m.black);
for (const [a, b] of [[.72, 1.23], [1.31, 1.82]]) box(low, .59, .605, .78, .795, a, b, m.silver);
box(low, .58, .597, .14, .74, .1, .64, m.blackGloss, .008); box(low, .6, .625, .77, .79, .14, .6, m.silver);
box(low, .06, .56, .9, .91, .1, .64, m.blackGloss);
for (const x of [.2, .43]) for (const z of [.24, .5]) { const ring = add(low, new THREE.TorusGeometry(.075, .004, 8, 40), m.greyCloth, x, .912, z); ring.rotation.x = Math.PI / 2; }
box(low, .13, .5, .893, .904, 1.26, 1.7, m.silver, .004); box(low, .16, .47, .9, .906, 1.29, 1.67, m.black);
cyl(low, .08, 1.48, .9, 1.18, .012, m.silver); box(low, .08, .25, 1.165, 1.185, 1.47, 1.49, m.silver);
split(0, .012, .9, 1.52, .04, 1.88, m.showerTile);
box(up, 0, .34, 1.52, 2.25, .7, 1.86, m.lacquer); box(up, .34, .344, 1.52, 2.25, 1.277, 1.283, m.black);
box(up, 0, .38, 1.6, 1.68, .1, .66, m.silver); box(up, 0, .24, 1.68, H, .26, .5, m.silver);
box(up, .02, .32, 1.512, 1.52, .72, 1.84, m.glow);
box(low, 0, .66, .02, 1.82, 1.92, 2.56, m.silver, .02); box(low, .66, .664, .02, 1.82, 1.92, 2.56, m.lacquer); box(low, .661, .667, .66, .67, 1.92, 2.56, m.black);
box(low, .67, .69, .75, 1.35, 1.98, 2.0, m.black); box(low, .67, .69, .3, .6, 1.98, 2.0, m.black);
solid(0, .66, 0, 2.58);
box(low, 1.68, 2.05, .5, .88, .02, .48, m.white, .03); box(low, 1.73, 2.0, .872, .884, .08, .42, m.greyCloth); box(low, 1.72, 2.02, 0, .5, .06, .42, m.lacquer);
box(low, 1.82, 2.41, 0, .85, .58, 1.18, m.lacquer, .02);
{ const door = add(low, new THREE.TorusGeometry(.19, .025, 14, 48), m.silver, 1.815, .42, .88); door.rotation.y = Math.PI / 2; const pane = cyl(low, 1.815, .88, .41, .43, .175, m.blackGloss); pane.rotation.z = Math.PI / 2; box(low, 1.812, 1.822, .72, .81, .64, 1.12, m.black); }
solid(1.66, 2.42, 0, 1.18);

// living and dining
split(0, .008, 0, H, 2.6, 4.6, m.charcoal);
box(low, .02, .84, .1, .4, 2.68, 4.5, m.sofa, .05); box(low, .02, .24, .3, .84, 2.68, 4.5, m.sofa, .08);
for (const z of [2.66, 4.34]) box(low, .02, .86, .1, .6, z, z + .18, m.sofa, .06);
for (const z of [2.85, 3.6]) { box(low, .2, .87, .38, .52, z, z + .735, m.sofa, .05); box(low, .2, .38, .5, .86, z + .01, z + .725, m.sofa, .07); }
legs(.06, .82, .1, 2.72, 4.46, m.silver, .03);
pillow(.46, .7, 2.98, .4, m.leather, .25, .3); pillow(.5, .67, 3.28, .34, m.blackCloth, -.15, .35); pillow(.46, .7, 4.14, .4, m.blackCloth, -.25, .3); pillow(.52, .67, 3.87, .32, m.leather, .1, .35);
box(low, .55, .9, .51, .535, 3.35, 3.8, m.leather, .012);
solid(0, .86, 2.64, 4.55);
box(low, .7, 2.02, 0, .014, 3.0, 4.42, m.rug);
cyl(low, 1.32, 3.86, .36, .385, .27, m.silver); cyl(low, 1.32, 3.86, .012, .03, .19, m.silver); cyl(low, 1.32, 3.86, .03, .36, .022, m.silver);
box(low, 1.22, 1.42, .385, .41, 3.76, 3.92, m.leather); cyl(low, 1.4, 3.98, .385, .46, .035, m.black);
solid(1.1, 1.54, 3.64, 4.08);
slats(2.4, 3.32, 4.58, 0, H);
box(low, 2.06, 2.385, .2, .5, 3.36, 4.52, m.lacquer, .01); box(low, 2.055, 2.06, .345, .352, 3.38, 4.5, m.black); box(low, 2.1, 2.385, .19, .2, 3.4, 4.48, m.glow);
box(low, 2.33, 2.36, .84, 1.47, 3.4, 4.5, m.blackGloss, .008); box(low, 2.327, 2.331, .855, 1.455, 3.415, 4.485, m.screen);
box(low, 2.16, 2.28, .5, .56, 3.74, 4.2, m.black, .02); plant(2.22, 3.5, .09, .3, .5);
solid(2.05, 2.42, 3.34, 4.55);
box(low, 1.7, 2.41, .72, .75, 2.2, 3.22, m.wood); legs(1.74, 2.38, .72, 2.24, 3.18, m.silver, .035);
box(low, 1.74, 2.38, .69, .72, 2.24, 3.18, m.silver);
chair(1.7, 2.46, 0); chair(1.7, 2.97, 0);
chair(2.06, 3.17, Math.PI / 2);
cyl(low, 2.06, 2.7, .75, .775, .12, m.silver, .15); for (const [a, b] of [[-.04, 0], [.05, .03], [0, -.06]]) add(low, new THREE.SphereGeometry(.036, 18, 12), m.leather, 2.06 + a, .8, 2.7 + b);
solid(1.48, 2.42, 2.2, 3.3);
for (const z of [2.45, 2.97]) { cyl(up, 2.06, z, 1.85, 2.5, .004, m.black); cyl(up, 2.06, z, 1.72, 1.86, .085, m.silver, .022); add(up, new THREE.SphereGeometry(.026, 16, 12), m.glow, 2.06, 1.725, z).castShadow = false; }
box(up, 2.4, 2.42, 1.4, 2.0, 2.36, 3.06, m.black); box(up, 2.396, 2.4, 1.43, 1.97, 2.39, 3.03, m.greyCloth); box(up, 2.392, 2.396, 1.5, 1.76, 2.5, 2.8, m.leather); box(up, 2.388, 2.392, 1.66, 1.9, 2.68, 2.93, m.silver);

// terrace
cyl(low, .82, 5.25, .7, .72, .27, m.silver); cyl(low, .82, 5.25, .02, .7, .02, m.silver); cyl(low, .82, 5.25, -.01, .02, .18, m.silver);
chair(.32, 5.25, 0); plant(2.28, 5.32, .24, 1.05); cyl(low, .82, 5.25, .72, .8, .04, m.leather);
solid(.1, 1.09, 4.95, 5.6); solid(2.1, 2.5, 5.1, 5.6);

// hall
box(low, 2.62, 3.9, 0, .012, 1.42, 1.88, m.rugBrown);

// suite
split(7.188, 7.2, 0, H, 1.8, 4.1, m.charcoal);
box(low, 5.62, 7.19, 0, 2.3, 1.22, 1.74, m.lacquer); box(low, 5.64, 6.4, .04, 2.26, 1.74, 1.755, m.mirror); box(low, 6.41, 7.17, .04, 2.26, 1.755, 1.77, m.lacquer);
for (const x of [5.63, 6.4, 7.17]) box(low, x - .01, x + .01, .02, 2.28, 1.74, 1.78, m.black);
solid(5.6, 7.2, 1.2, 1.78);
box(low, 5.0, 7.1, 0, .016, 1.98, 3.86, m.rug);
box(low, 5.24, 7.12, .1, .34, 2.2, 3.6, m.lacquer, .02); box(low, 5.26, 7.1, .33, .55, 2.22, 3.58, m.lightCloth, .06);
box(low, 5.22, 6.52, .38, .62, 2.17, 3.63, m.greyCloth, .07); box(low, 5.3, 5.78, .42, .645, 2.155, 3.645, m.leather, .06);
box(low, 6.4, 6.66, .5, .65, 2.18, 3.62, m.lightCloth, .06);
for (const z of [2.56, 3.24]) { const p = add(low, new RoundedBoxGeometry(.14, .4, .58, 5, .065), m.lightCloth, 6.98, .74, z); p.rotation.z = -.32; const q = add(low, new RoundedBoxGeometry(.13, .33, .48, 5, .06), m.blackCloth, 6.83, .72, z); q.rotation.z = -.42; }
pillow(6.7, .73, 2.9, .3, m.leather, 0, -.45);
for (let i = 0; i < 6; i++) split(7.12, 7.188, .3, 1.24, 1.98 + i * .315, 2.285 + i * .315, m.leather);
for (const [a, b] of [[1.82, 2.14], [3.66, 3.98]]) { box(low, 6.82, 7.18, .22, .5, a, b, m.silver, .012); box(low, 6.814, 6.82, .355, .362, a + .01, b - .01, m.black); legs(6.84, 7.16, .22, a + .02, b - .02, m.silver, .02); const z = (a + b) / 2; cyl(low, 7.02, z, .5, .52, .055, m.black); cyl(low, 7.02, z, .52, .68, .01, m.silver); cyl(low, 7.02, z, .66, .84, .1, m.glow, .07); }
solid(5.2, 7.2, 1.8, 4.0);
slats(4.814, 2.4, 3.45, .3, 1.9); box(up, 4.84, 4.87, 1.25, 1.62, 2.44, 3.4, m.blackGloss); box(low, 4.84, 4.87, 1.07, 1.25, 2.44, 3.4, m.blackGloss);
solid(4.8, 4.87, 2.4, 3.45);

// second bedroom: office plus single bed
split(2.55, 2.562, 0, H, 2.2, 4.6, m.charcoal);
box(low, 2.57, 3.14, .72, .75, 3.0, 4.42, m.wood); box(low, 2.6, 3.1, 0, .72, 3.02, 3.05, m.silver); box(low, 2.6, 3.1, .08, .72, 4.0, 4.4, m.lacquer); for (const y of [.3, .51]) box(low, 3.1, 3.104, y, y + .006, 4.0, 4.4, m.black);
box(low, 2.68, 2.71, .92, 1.27, 3.2, 4.0, m.blackGloss, .008); box(low, 2.71, 2.713, .935, 1.255, 3.215, 3.985, m.screen); box(low, 2.63, 2.69, .75, 1.05, 3.57, 3.63, m.silver); box(low, 2.6, 2.8, .75, .762, 3.45, 3.75, m.silver);
box(low, 2.88, 3.01, .75, .768, 3.38, 3.8, m.silver, .006); box(low, 2.9, 2.99, .75, .775, 3.88, 3.94, m.black, .012); cyl(low, 2.72, 4.26, .75, .77, .06, m.black); cyl(low, 2.72, 4.26, .77, 1.08, .008, m.silver); cyl(low, 2.72, 4.26, 1.04, 1.16, .07, m.glow, .04);
for (const y of [1.62, 1.98]) { box(up, 2.562, 2.78, y, y + .03, 3.05, 4.4, m.wood); for (let i = 0; i < 9; i++) { const z = 3.12 + i * .042 + (y > 1.9 ? .7 : 0), h = .18 + rnd() * .07; box(up, 2.58, 2.73, y + .03, y + .03 + h, z, z + .034, [m.black, m.greyCloth, m.leather, m.lacquer][i % 4]); } }
{ const g = new THREE.Group(); low.add(g); g.position.set(3.32, 0, 3.58); g.rotation.y = Math.PI + .2; box(g, -.23, .23, .43, .51, -.23, .23, m.blackCloth, .035); box(g, -.25, -.19, .56, 1.05, -.21, .21, m.blackCloth, .03); cyl(g, 0, 0, .1, .43, .025, m.silver); for (let i = 0; i < 5; i++) { const leg = box(g, 0, .27, .06, .09, -.015, .015, m.silver); const a = i * Math.PI * .4; leg.position.set(Math.cos(a) * .135, .075, Math.sin(a) * .135); leg.rotation.y = -a; } box(g, -.25, -.2, .4, .6, -.03, .03, m.silver); }
solid(2.55, 3.14, 3.0, 4.6);
box(low, 3.78, 4.64, .1, .32, 2.68, 4.56, m.lacquer, .02); box(low, 3.8, 4.62, .31, .5, 2.7, 4.54, m.lightCloth, .06); box(low, 3.77, 4.64, .36, .56, 2.67, 3.95, m.greyCloth, .06); box(low, 3.765, 4.64, .4, .575, 2.75, 3.15, m.leather, .05);
{ const p = add(low, new RoundedBoxGeometry(.6, .14, .38, 5, .065), m.lightCloth, 4.2, .58, 4.3); p.rotation.x = .3; const q = add(low, new RoundedBoxGeometry(.42, .13, .3, 5, .06), m.blackCloth, 4.2, .66, 4.17); q.rotation.x = .8; }
solid(3.76, 4.65, 2.66, 4.6);
{ const rug = cyl(low, 3.5, 3.5, 0, .012, .5, m.rugBrown); rug.scale.set(.75, 1, 1.4); }
box(up, 4.63, 4.65, 1.4, 1.95, 3.2, 3.95, m.black); box(up, 4.626, 4.63, 1.43, 1.92, 3.23, 3.92, m.leather); box(up, 4.622, 4.626, 1.5, 1.72, 3.35, 3.8, m.silver);

// bathrooms
const bath = (x, x1) => {
  const glassX = x1 - .8;
  split(glassX, x1 - .001, 0, 2.3, .28, .29, m.showerTile); split(x1 - .012, x1, 0, x1 > 7 ? 1.5 : 2.3, .29, 1.1, m.showerTile);
  split(x + .002, glassX, 0, 1.25, .001, .012, m.bathTile);
  box(low, x + .16, x + .68, .45, .8, .012, .4, m.lacquer, .01); box(low, x + .14, x + .7, .8, .83, .012, .42, m.stone); box(low, x + .16, x + .68, .62, .625, .4, .404, m.black);
  cyl(low, x + .42, .22, .83, .92, .13, m.white, .17); cyl(low, x + .42, .22, .905, .922, .13, m.greyCloth, .15); cyl(low, x + .42, .05, .83, 1.05, .012, m.silver); box(low, x + .41, x + .43, 1.035, 1.055, .05, .16, m.silver);
  const mirror = cyl(up, x + .42, .02, 1.6, 1.62, .27, m.mirror); mirror.rotation.x = Math.PI / 2; mirror.position.y = 1.62; const ring = add(up, new THREE.TorusGeometry(.275, .012, 10, 60), m.black, x + .42, 1.62, .03); ring.castShadow = false;
  box(low, x + .86, x + 1.22, .38, .8, .012, .19, m.white, .03); box(low, x + .87, x + 1.21, 0, .4, .16, .6, m.white, .1); box(low, x + .865, x + 1.215, .39, .43, .17, .63, m.white, .018); box(low, x + 1.02, x + 1.06, .8, .806, .08, .12, m.silver);
  box(low, glassX, glassX + .008, .02, CUT, .3, .72, m.glass); box(up, glassX, glassX + .008, CUT, 2.0, .3, .72, m.glass); box(low, glassX - .01, glassX + .02, 0, .03, .29, 1.1, m.silver); split(glassX - .005, glassX + .013, 0, 2.0, .72, .735, m.silver);
  const cx = (glassX + x1) / 2; cyl(up, cx, .5, 2.08, 2.1, .11, m.silver); box(up, cx - .01, cx + .01, 2.1, 2.12, .29, .5, m.silver); box(low, cx - .06, cx + .06, 1.02, 1.08, .29, .33, m.silver);
  solid(x, x + 1.25, 0, .5);
};
bath(2.55, 4.65); bath(4.8, 7.2);

// ceiling spots
const spots = [[.95, .7], [.95, 1.7], [.75, 2.9], [1.5, 2.9], [.75, 4], [1.5, 4], [2.9, 1.65], [3.6, 1.65], [3.3, .6], [5.6, .6], [3.6, 2.9], [3.6, 3.9], [5.2, 2.3], [5.2, 3.6], [6.2, 2.3], [6.2, 3.6]];
for (const [x, z] of spots) { const s = cyl(roof, x, z, H - .008, H + .001, .045, m.glow); s.castShadow = false; }

// ---------- illustrative city view ----------
{
  const texture = canvasTex(4096, 1024, 1, 1, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7f9bb5'); sky.addColorStop(.55, '#d3d9db'); sky.addColorStop(.62, '#b9bbb9'); sky.addColorStop(1, '#77756f'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 3; layer++) for (let x = 0; x < w; x += 24 + rnd() * 46) {
      const bw = 22 + rnd() * 52, bh = (60 + rnd() * 150) * (1 - layer * .2), base = h * (.68 + layer * .13), l = 70 - layer * 11 + rnd() * 8;
      g.fillStyle = 'hsl(30 5% ' + l + '%)'; g.fillRect(x, base - bh, bw, bh + h);
      g.fillStyle = 'hsl(215 12% ' + (l - 17) + '%)'; for (let yy = base - bh + 8; yy < base + 60; yy += 11) for (let xx = x + 4; xx < x + bw - 5; xx += 9) g.fillRect(xx, yy, 4, 6);
    }
  });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 70, 64, 1, true), new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, toneMapped: false })); dome.position.y = 3; city.add(dome);
}

// ---------- light ----------
const sun = new THREE.DirectionalLight(0xfff0dc, 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0003; sun.shadow.normalBias = .015; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.target.position.set(3.6, 0, 2.5); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x6b5a4c, 1); scene.add(hemi);
const lamps = [[1.2, 3.6, 1, true], [1.2, 1.2, .8, true], [3.2, 1.65, .4, true], [5.8, 2.9, 1, true], [3.6, 3.4, .8, true], [3.4, .65, .4, false], [5.9, .65, .4, false]].map(([x, z, power, shadow]) => {
  const lamp = new THREE.PointLight(0xffe2c2, 1, shadow ? 6 : 1.9, 1.6); lamp.position.set(x, 2.32, z); lamp.userData.power = power;
  if (shadow) { lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -.004; lamp.shadow.normalBias = .03; lamp.shadow.radius = 5; }
  scene.add(lamp); return lamp;
});

// ---------- views ----------
const orbitCamera = new THREE.PerspectiveCamera(34, 1, .1, 200), eye = new THREE.PerspectiveCamera(70, 1, .04, 200);
eye.rotation.order = 'YXZ';
const orbit = new OrbitControls(orbitCamera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.45, minDistance: 3, maxDistance: 38 }); orbit.target.set(3.5, .3, 2.6);
const views = {
  maquete: { label: 'Maquete' },
  cima: { label: 'De cima' },
  sala: { label: 'Sala', at: [1.2, 1.5, 1.7], look: [1.2, .95, 4.3] },
  tv: { label: 'TV', at: [.42, 1.4, 4.35], look: [2.3, .95, 3.15] },
  cozinha: { label: 'Cozinha', at: [1.62, 1.5, 2.05], look: [.4, 1.08, .55] },
  suite: { label: 'Suíte', at: [4.98, 1.55, 3.9], look: [6.7, .75, 2.35] },
  closet: { label: 'Suíte, TV', at: [6.9, 1.5, 3.85], look: [4.9, .95, 2.2] },
  quarto: { label: 'Escritório', at: [4.5, 1.6, 2.5], look: [2.85, .9, 3.75] },
  banho: { label: 'Banho', at: [5.0, 1.62, .95], look: [6.35, .95, .42] },
  terraco: { label: 'Terraço', at: [1.95, 1.55, 4.9], look: [.6, .75, 5.55] },
};
let current = 'maquete', night = false, measures = false, inside = false, frames = 4, yaw = 0, pitch = 0;
const wake = (count = 4) => { frames = Math.max(frames, count); };
const applyLight = () => {
  sun.intensity = night ? 0 : 2.6; sun.position.set(...(inside ? [1.2, 5.6, 13] : [8.5, 12, 9.5]));
  hemi.intensity = night ? .1 : inside ? .75 : .7; scene.environmentIntensity = night ? .16 : inside ? .42 : .5;
  for (const lamp of lamps) { lamp.intensity = lamp.userData.power * (night ? 7 : inside ? 1.6 : 0); lamp.visible = lamp.intensity > 0; }
  for (const metal of metals) metal.envMapIntensity = night ? .4 : inside ? .85 : .7;
  m.glow.emissiveIntensity = night ? 3 : inside ? 1.4 : .3;
  renderer.toneMappingExposure = night ? 1.05 : 1;
  city.children[0].material.color.set(night ? 0x1c2436 : 0xffffff);
  scene.background = new THREE.Color(night ? 0x121214 : 0xa3a2a0);
  document.body.classList.toggle('night', night); renderer.shadowMap.needsUpdate = true; wake();
};
const go = (name) => {
  current = name; const view = views[name]; inside = Boolean(view.at);
  up.visible = roof.visible = city.visible = inside; orbit.enabled = !inside;
  if (inside) {
    eye.position.set(...view.at); const [x, y, z] = view.look, dx = x - view.at[0], dy = y - view.at[1], dz = z - view.at[2];
    yaw = Math.atan2(-dx, -dz); pitch = Math.atan2(dy, Math.hypot(dx, dz));
  } else {
    const portrait = innerWidth < innerHeight, reach = portrait ? Math.min(3, 1.32 * innerHeight / innerWidth) : Math.max(1, 1.5 * innerHeight / innerWidth);
    orbit.target.set(3.6, 0, name === 'cima' ? 3 : 2.9);
    orbitCamera.position.set(...(name === 'cima' ? [3.6, 12.6 * reach, 3.01] : [3.6 + 4.2 * reach, 8.6 * reach, 2.75 + 7.4 * reach]));
    orbit.update();
  }
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === name));
  document.body.classList.toggle('inside', inside); document.body.classList.toggle('top', name === 'cima'); applyLight(); wake(8);
};

const nav = document.getElementById('views');
for (const [name, view] of Object.entries(views)) { const b = document.createElement('button'); b.textContent = view.label; b.dataset.view = name; b.onclick = () => go(name); nav.append(b); }
const toggle = (id, action) => { const b = document.getElementById(id); b.onclick = () => { b.setAttribute('aria-pressed', String(action())); wake(); }; };
toggle('night', () => { night = !night; applyLight(); return night; });
toggle('measures', () => (measures = !measures));

// labels
const labels = [['Estar, jantar e cozinha', '2,40 × 4,60 m', 1.25, 2.1], ['Suíte', '2,40 × 2,90 m', 6, 3], ['Dormitório', '2,10 × 2,40 m', 3.6, 3.4], ['Banho 1', '2,38 × 1,10 m', 6, .55], ['Banho 2', '2,08 × 1,10 m', 3.6, .55], ['Terraço', '2,55 × 0,90 m', 1.3, 5.2], ['Circulação', '1,55 × 0,90 m', 3.2, 1.65]].map(([title, size, x, z]) => {
  const node = document.createElement('div'); node.className = 'label'; node.innerHTML = '<b>' + title + '</b>' + size; document.getElementById('labels').append(node); return { node, point: new THREE.Vector3(x, .9, z) };
});

// look and walk
const keys = new Set(), keyMap = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr' };
addEventListener('keydown', (e) => { if (keyMap[e.code] && inside) { keys.add(keyMap[e.code]); e.preventDefault(); wake(); } });
addEventListener('keyup', (e) => keys.delete(keyMap[e.code])); addEventListener('blur', () => keys.clear());
for (const b of document.querySelectorAll('[data-key]')) { b.onpointerdown = (e) => { e.preventDefault(); keys.add(b.dataset.key); wake(); }; for (const type of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(type, () => keys.delete(b.dataset.key)); }
let drag = null; const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => { if (inside) { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', (e) => { if (!drag || !inside) return; yaw += (e.clientX - drag[0]) * .0042; pitch = Math.max(-1.2, Math.min(1.1, pitch + (e.clientY - drag[1]) * .0042)); drag = [e.clientX, e.clientY]; wake(); });
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });
canvas.addEventListener('wheel', (e) => { if (inside) { eye.fov = Math.max(40, Math.min(85, eye.fov + e.deltaY * .03)); eye.updateProjectionMatrix(); wake(); } }, { passive: true });
orbit.addEventListener('change', () => wake());
const blocked = (x, z) => { const r = .13; return x < 0 || z < 0 || colliders.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r); };
const walk = (dt) => {
  if (!inside || !keys.size) return;
  const has = (k) => (keys.has(k) ? 1 : 0); yaw += (has('tl') - has('tr')) * dt * 1.7;
  const f = has('f') - has('b'), s = has('r') - has('l'), step = dt * 1.35;
  const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * step, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * step, p = eye.position;
  const stuck = blocked(p.x, p.z);
  if (stuck || !blocked(p.x + dx, p.z)) p.x = Math.max(.15, Math.min(7.05, p.x + dx)); if (stuck || !blocked(p.x, p.z + dz)) p.z = Math.max(.15, Math.min(5.5, p.z + dz));
  wake();
};
const resize = () => { renderer.setSize(innerWidth, innerHeight); for (const c of [orbitCamera, eye]) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); } wake(); };
addEventListener('resize', resize);
let last = performance.now(); const projected = new THREE.Vector3();
const tick = () => {
  requestAnimationFrame(tick); const now = performance.now(), dt = Math.min((now - last) / 1000, .05); last = now; walk(dt); if (orbit.enabled) orbit.update();
  if (frames <= 0) return; frames--;
  eye.rotation.set(pitch, yaw, 0); const camera = inside ? eye : orbitCamera; renderer.render(scene, camera);
  for (const { node, point } of labels) { const show = measures && !inside; node.hidden = !show; if (show) { projected.copy(point).project(camera); node.style.transform = 'translate(-50%,-50%) translate(' + (projected.x + 1) / 2 * innerWidth + 'px,' + (1 - projected.y) / 2 * innerHeight + 'px)'; } }
};
const flags = location.hash.slice(1).split(',');
resize(); go(views[flags[0]] ? flags[0] : 'maquete');
if (flags.includes('noite')) document.getElementById('night').click();
if (flags.includes('medidas')) document.getElementById('measures').click();
if (flags.includes('limpo')) document.body.classList.add('clean');
window.apartment = { go, blocked, views, eye, keys };
tick();
