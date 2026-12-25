// 夏の夜の森と、縦の幹。カメラもここで動かす。
import * as THREE from '../vendor/three.min.js';
import { TUNING as T } from './tuning.js';
import { merge, mat4, detail } from './beetle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const R = 3.2, GROUND = -20;
const AZ = 0.6; // 幹の正面から横へずらす角度。左右の足が両方見える
const LIGHT = V(5, 6.5, 8);
const rnd = (a, b) => a + Math.random() * (b - a);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 上下左右がつながる、なめらかな乱数の模様
function noise(px, py) {
  const T = Float32Array.from({ length: px * py }, Math.random), f = (t) => t * t * (3 - 2 * t);
  return (u, v) => { // u, v は 0〜1 で1周
    const x = (u - Math.floor(u)) * px, y = (v - Math.floor(v)) * py, i = x | 0, j = y | 0, a = f(x - i), b = f(y - j);
    const i1 = (i + 1) % px, j0 = (j % py) * px, j1 = ((j + 1) % py) * px, i0 = i % px;
    return (T[j0 + i0] * (1 - a) + T[j0 + i1] * a) * (1 - b) + (T[j1 + i0] * (1 - a) + T[j1 + i1] * a) * b;
  };
}
// クヌギの樹皮。先に凹凸を作り、色と陰影（法線）の両方をそこから決める
function bark(n) {
  const warp = noise(5, 6), warp2 = noise(20, 26), A = noise(22, 4), A2 = noise(15, 5), B = noise(56, 16), C = noise(18, 40), D = noise(150, 40), M = noise(4, 5), G = noise(256, 256);
  const H = new Float32Array(n * n), col = new Uint8Array(n * n * 4), nor = new Uint8Array(n * n * 4);
  const ridge = (x, w) => Math.min(1, Math.abs(2 * x - 1) / w);
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) {
    const v = y / n, u = x / n + (warp(x / n, v) - 0.5) * 0.09 + (warp2(x / n, v) - 0.5) * 0.03;
    const deep = Math.min(ridge(A(u, v), 0.62), 0.25 + ridge(A2(u + 0.31, v), 0.4)), fine = ridge(B(u, v), 0.6), crack = ridge(C(u, v), 0.2);
    H[k] = Math.pow(deep, 0.8) * (0.5 + 0.3 * fine) * (0.72 + 0.28 * crack) + D(u, v) * 0.2 + G(x / n, v) * 0.07;
  }
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) {
    const h = H[k], dx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], dy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x];
    const nx = -dx * 2.7, ny = -dy * 2.7, l = 1 / Math.hypot(nx, ny, 1), o = k * 4;
    nor[o] = (nx * l * 0.5 + 0.5) * 255; nor[o + 1] = (ny * l * 0.5 + 0.5) * 255; nor[o + 2] = (l * 0.5 + 0.5) * 255; nor[o + 3] = 255;
    const m = M(x / n, y / n), t = Math.min(1, h), moss = Math.max(0, m - 0.6) * 1.5 * t, g = 0.85 + G(x / n, y / n) * 0.3;
    const c = (d, e, f) => (t < 0.5 ? d + (e - d) * t * 2 : e + (f - e) * (t * 2 - 1)) * g; // 溝の黒、地の茶、山の灰
    col[o] = Math.min(255, c(17, 78, 138) * (1 - moss * 0.5)); col[o + 1] = Math.min(255, c(11, 57, 116) * (1 - moss * 0.1)); col[o + 2] = Math.min(255, c(8, 43, 94) * (1 - moss * 0.35)); col[o + 3] = 255;
  }
  const tex = (d) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.repeat.set(4, 7); t.needsUpdate = true; return t; };
  const map = tex(col); map.colorSpace = THREE.SRGBColorSpace;
  return { map, normalMap: tex(nor) };
}
// まわりの景色の映り込み。月明かりの空、手前のあかり、落ち葉の地面
function surround() {
  const t = canvasTex(256, 128, (g, w, h) => {
    const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#5f9aa0'); b.addColorStop(0.42, '#1f4a50'); b.addColorStop(0.55, '#16241f'); b.addColorStop(1, '#2a1d10'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    const spot = (x, y, r, c) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(0.45, c); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); };
    g.fillStyle = 'rgba(4,16,18,.75)'; for (let i = 0; i < 16; i++) g.fillRect(rnd(0, w), 0, rnd(2, 8), h * 0.6);
    spot(40, 30, 20, '#e4fbff'); spot(150, 34, 22, '#ffe6bd'); spot(98, 14, 14, '#cfe9e6'); spot(215, 40, 10, '#9fd8dc');
  });
  t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
// クヌギの葉：細長く、ふちがぎざぎざ、まん中で折れる
function leafShape() {
  const P = [], U = [], n = 7, w = (t) => 0.27 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8), z = (t) => 0.05 - 0.32 * (t - 0.4) * (t - 0.4);
  const put = (x, t) => { P.push(x, t * 1.2, z(t) + Math.abs(x) * 0.3); U.push(0.5 + x * 1.6, t); };
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, xa = i ? w(a) * 0.86 * s : 0, xb = i < n - 1 ? w(b) * s : 0;
    const q = [[0, a], [xa, a], [xb, b], [0, a], [xb, b], [0, b]]; if (s < 0) q.reverse();
    for (const [x, t] of q) put(x, t);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.computeVertexNormals(); return g;
}
const leafTex = () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#dcdcd0'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '90,80,40' : '255,255,230'},.10)`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(2, 9), 0, 7); g.fill(); }
  const vein = (c, wd, o) => { g.strokeStyle = c; for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const y = h - 8 - i * 16; g.lineWidth = wd; g.beginPath(); g.moveTo(w / 2, y + o); g.quadraticCurveTo(w / 2 + s * 24, y - 12 + o, w / 2 + s * 62, y - 34 + o); g.stroke(); } g.lineWidth = wd * 2.2; g.beginPath(); g.moveTo(w / 2 + o, 0); g.lineTo(w / 2 + o, h); g.stroke(); };
  vein('rgba(20,30,10,.45)', 2, 2); vein('rgba(255,255,225,.75)', 1.5, 0);
});
const glow = () => canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const litter = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#17130d'; g.fillRect(0, 0, w, h);
  const cs = ['#6b4727', '#7f5a30', '#4d3620', '#8f6b3c', '#5c4a2a', '#3d3a22', '#74502f'];
  for (let i = 0; i < 1500; i++) { // 重なった落ち葉。下に影、まん中に葉脈
    const l = rnd(26, 46), b = l * rnd(0.2, 0.3), a = rnd(0, 6.3), x = rnd(0, w), y = rnd(0, h), k = 0.35 + 0.65 * i / 1500;
    const leaf = () => { g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * 0.2, -b * 1.7, l, 0); g.quadraticCurveTo(-l * 0.2, b * 1.7, -l, 0); g.fill(); };
    g.save(); g.translate(x + 3, y + 5); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.5)'; leaf(); g.restore();
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 1; g.fillStyle = cs[i % 7]; leaf(); g.fillStyle = `rgba(0,0,0,${(1 - k) * 0.8})`; leaf();
    g.strokeStyle = 'rgba(235,200,140,.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); for (let j = -3; j < 4; j++) { g.moveTo(j * l / 5, 0); g.lineTo(j * l / 5 + 7, -b * 0.6); g.moveTo(j * l / 5, 0); g.lineTo(j * l / 5 + 7, b * 0.6); } g.stroke(); g.restore();
  }
});

export class Stage {
  constructor(canvas, lite, level) {
    this.lite = lite; this.level = level;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: level < T.quality.weak, powerPreference: 'high-performance', stencil: false });
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color('#174a52'); s.fog = new THREE.Fog('#174a52', 9, 46);
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.3, 90);
    s.environment = surround(); s.environmentIntensity = 0.85;
    s.add(new THREE.HemisphereLight('#a9d9dc', '#3a3020', 1.15));
    const key = this.key = new THREE.DirectionalLight('#ffdcaa', 3.5); s.add(key, key.target);
    key.shadow.mapSize.set(lite ? 768 : 1024, lite ? 768 : 1024); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03; key.shadow.radius = 3;
    Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -6, near: 2, far: 26 });
    this.renderer.shadowMap.enabled = true;
    const moon = new THREE.DirectionalLight('#8fd6ff', 3.4); moon.position.set(-8, 6, -3); s.add(moon);
    this.buildTrunk(); this.buildForest(); this.buildParticles();
    this.camPos = V(0, 0, 0); this.camLook = V(0, 0, 0); this.shake = 0; this.roll = 0;
    this.home(0, true); this.setQuality(level);
  }
  buildTrunk() {
    const skin = bark(512);
    const g = new THREE.CylinderGeometry(R, R + 0.05, 52, this.lite ? 40 : 72, this.lite ? 42 : 94, true);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z);
      let k = Math.sin(a * 17 + Math.sin(y * 0.6) * 0.8) * 0.045 + Math.sin(a * 7 + y * 0.9) * 0.04 - 0.05;
      if (y < GROUND + 4) k += Math.pow((GROUND + 4 - y) / 4, 2) * 0.7 * (1 + 0.4 * Math.sin(a * 5));
      P.setX(i, x * (1 + k * 0.6)); P.setZ(i, z * (1 + k * 0.6));
    }
    g.computeVertexNormals();
    this.skin = skin; const trunk = this.trunk = new THREE.Mesh(g, new THREE.MeshLambertMaterial(skin)); trunk.receiveShadow = true; this.scene.add(trunk);
    // 樹液：幹の割れ目からにじみ、溝をつたって垂れる。しずくの丸みを足し合わせて、ひとつながりの表面にする
    const drops = [[0.5, 1.15, 0.3, 0.42], [0.62, 0.55, 0.17, 0.5], [0.36, 0.7, 0.12, 0.42], [0.66, -0.1, 0.08, 0.5], [0.35, 0.2, 0.07, 0.4], [0.67, -0.62, 0.1, 0.15], [0.34, -0.2, 0.085, 0.13], [0.52, 0.3, 0.05, 0.5], [0.5, -0.12, 0.07, 0.1], [0.7, 1.35, 0.14, 0.2]];
    const W = 46, H = 92, SP = [], SC = [], I = [];
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const u = -0.05 + i / W * 1.15, v = -1.0 + j / H * 2.8; let f = 0;
      for (const [x, y, w, h] of drops) { const d = ((u - x) / w) ** 2 + ((v - y) / h) ** 2; f += Math.exp(-d * 1.35); }
      const k = f - 0.3, a = (u + 0.75) / R, d = R - 0.06 + (k > 0 ? 0.2 * Math.sqrt(Math.min(1, k)) + 0.05 * f * Math.min(1, k) : Math.max(-0.3, k * 2.5));
      SP.push(Math.sin(a) * d, v + 2.75, Math.cos(a) * d);
      const e = Math.max(0, Math.min(1, k * 1.5)); SC.push(1 - e * 0.45, 0.62 - e * 0.42, 0.16 - e * 0.14); // 薄いところは黄色く、厚いところは深い琥珀色
      if (i < W && j < H) { const q = j * (W + 1) + i; I.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1); }
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SP), 3)); sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SC), 3)); sg.setIndex(I); sg.computeVertexNormals();
    const sap = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.45, emissive: '#6a2600', emissiveIntensity: 0.35, envMapIntensity: 1.6, transparent: true, opacity: 0.9 }));
    sap.receiveShadow = true; this.scene.add(sap);
    const wound = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshLambertMaterial({ color: '#1c0c07' }));
    wound.applyMatrix4(mat4([1.25, 3.7, 2.92], [0.5, 0.8, 0.12], [0, 0.4, 0])); this.scene.add(wound);
    // 割れ目のふちの、盛り上がった皮
    const lip = [];
    for (let i = 0; i < 60; i++) {
      const t = i * 2.399, k = rnd(0.94, 1.16), x = 1.25 + Math.cos(t) * 0.5 * k, y = 3.7 + Math.sin(t) * 0.8 * k, q = Math.asin(Math.min(0.95, x / R));
      lip.push({ geo: new THREE.SphereGeometry(1, 8, 6), color: ['#3f2a1e', '#33221a', '#4c3628'][i % 3], m: mat4([Math.sin(q) * (R - 0.03), y, Math.cos(q) * (R - 0.03)], [rnd(0.06, 0.12), rnd(0.2, 0.42), rnd(0.04, 0.08)], [0, q, rnd(-0.2, 0.2)]) });
    }
    const rim = new THREE.Mesh(merge(lip), new THREE.MeshLambertMaterial({ vertexColors: true })); rim.receiveShadow = true; this.scene.add(rim);
  }
  buildForest() {
    // 遠くの木は、ピントが外れたように輪郭をぼかす
    const s = this.scene, n = this.lite ? 11 : 22, soft = canvasTex(64, 4, (g) => { const r = g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.3, '#fff'); r.addColorStop(0.62, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 4); });
    for (let i = 0; i < n; i++) {
      const a = rnd(-2.9, -0.5), d = a > -1.8 ? rnd(25, 38) : rnd(13, 36), t = new THREE.Mesh(new THREE.PlaneGeometry(rnd(1.3, 4.2), 60), new THREE.MeshBasicMaterial({ map: soft, color: '#081a1f', transparent: true, depthWrite: false }));
      t.position.set(Math.sin(a) * d, 8, Math.cos(a) * d - 4); t.rotation.set(0, Math.atan2(6 - t.position.x, 10 - t.position.z), rnd(-0.06, 0.06)); s.add(t);
    }
    const gt = litter(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(9, 9);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshLambertMaterial({ map: gt, color: '#c4c8b8' }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; ground.receiveShadow = true; s.add(ground);
    const gl = this.glow = glow();
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: gl, color: '#9fe6d4', transparent: true, opacity: 0.55, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    moon.position.set(-23, 7, -24); moon.lookAt(4, 0, 9); s.add(moon); this.moon = moon;
    // 葉：1つの形をまとめて描く
    const leaf = this.leafGeo = leafShape(), lm = this.leafMat = new THREE.MeshLambertMaterial({ map: leafTex(), side: THREE.DoubleSide });
    const N = this.lite ? 70 : 150, L = new THREE.InstancedMesh(leaf, lm, N), o = new THREE.Object3D();
    const greens = ['#4a7f35', '#356b34', '#6d9440', '#2c5a34'];
    const spots = [[-5.2, 4.6, 1.2, 1.4], [-5.6, -6.6, 1.5, 1.7], [-4.8, 7.6, 0, 1.6], [-7.6, -3.6, -3, 1.7]];
    for (let i = 0; i < N; i++) {
      const [x, y, z, r] = spots[i % spots.length];
      o.position.set(x + rnd(-r, r), y + rnd(-r, r) * 0.45, z + rnd(-r, r)); o.rotation.set(rnd(1, 2.4), rnd(-0.6, 0.6), rnd(0, 6.3)); o.scale.setScalar(rnd(0.5, 1.05)); o.updateMatrix();
      L.setMatrixAt(i, o.matrix); L.setColorAt(i, new THREE.Color(greens[i % 4]));
    }
    s.add(L); this.decor = L;
    // 地面の落ち葉。虫が落ちるあたりに、立体の葉をちらす
    const GN = this.lite ? 150 : 320, fallen = new THREE.InstancedMesh(leaf, lm, GN), dry = ['#a06a34', '#7d5128', '#b98a48', '#5f4424', '#8a7a3a'];
    for (let i = 0; i < GN; i++) { o.position.set(rnd(-15, 4), GROUND + rnd(0.02, 0.16), rnd(1.5, 13)); o.rotation.set(-Math.PI / 2 + rnd(-0.45, 0.45), rnd(-0.4, 0.4), rnd(0, 6.3)); o.scale.setScalar(rnd(0.7, 1.35)); o.updateMatrix(); fallen.setMatrixAt(i, o.matrix); fallen.setColorAt(i, new THREE.Color(dry[i % 5])); }
    fallen.receiveShadow = true; s.add(fallen);
    const br = [[[-5.2, 4.6, 1.2], 4], [[-5.6, -6.6, 1.5], 4.4]].map(([p, len]) => ({ geo: new THREE.CylinderGeometry(0.05, 0.14, len, 5), color: '#4b3428', m: mat4([p[0] + len / 2 - 0.6, p[1] - 0.25, p[2] - 0.2], [1, 1, 1], [0, 0, Math.PI / 2 - 0.15]) }));
    this.twigs = new THREE.Mesh(merge(br), new THREE.MeshLambertMaterial({ vertexColors: true })); s.add(this.twigs);
    // 落ちる途中で当たる枝。投げた瞬間に、軌道の上へ置く
    this.branches = [0, 1].map(() => {
      const list = [{ geo: new THREE.CylinderGeometry(0.05, 0.17, 8, 5), color: '#5a3d2c', m: mat4([3.2, -0.1, -1.2], [1, 1, 1], [0, 0.32, Math.PI / 2 - 0.1]) }];
      for (let i = 0; i < (this.lite ? 20 : 34); i++) list.push({ leaf: true, geo: leaf.clone(), color: greens[i % 4], m: mat4([rnd(-1.8, 2.4), rnd(-0.5, 0.35), rnd(-1.5, 1.2)], Array(3).fill(rnd(0.8, 1.5)), [rnd(1, 2.3), rnd(-0.5, 0.5), rnd(0, 6.3)]) });
      const g = new THREE.Mesh(merge(list), new THREE.MeshLambertMaterial({ map: lm.map, vertexColors: true, side: THREE.DoubleSide }));
      g.visible = false; g.swing = 9; s.add(g); return g;
    });
    // ほたる
    const F = this.lite ? 16 : 34, fp = new Float32Array(F * 3);
    this.flyBase = Array.from({ length: F }, () => [rnd(-13, -3), rnd(-19, 7), rnd(-9, 3), rnd(0, 6)]);
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    this.flies = new THREE.Points(fg, new THREE.PointsMaterial({ map: gl, color: '#d8ff7a', size: 0.42, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.flies.frustumCulled = false; s.add(this.flies);
  }
  buildParticles() {
    this.N = 30; this.parts = Array.from({ length: this.N }, () => ({ life: 0, p: V(0, 0, 0), v: V(0, 0, 0), r: 0, s: 0 }));
    this.pm = new THREE.InstancedMesh(this.leafGeo, this.leafMat, this.N);
    this.pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.pm.frustumCulled = false;
    for (let i = 0; i < this.N; i++) this.pm.setColorAt(i, new THREE.Color('#fff'));
    this.scene.add(this.pm); this.pi = 0; this.tmp = new THREE.Object3D();
  }
  burst(at, n, { color, size, speed, up = 0 }) {
    for (let i = 0; i < n; i++) {
      const k = this.pi = (this.pi + 1) % this.N, p = this.parts[k];
      p.p.copy(at); p.v.set(rnd(-1, 1), rnd(-0.6, 1) + up, rnd(0, 1)).multiplyScalar(speed); p.life = rnd(0.7, 1.3); p.s = size * rnd(0.6, 1.2); p.r = rnd(0, 6);
      this.pm.setColorAt(k, new THREE.Color(Array.isArray(color) ? color[i % color.length] : color));
    }
    this.pm.instanceColor.needsUpdate = true;
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.fov = 2 * Math.atan(Math.tan(24 * Math.PI / 180) * Math.max(1, 0.6 * h / w)) * 180 / Math.PI; // 縦長の端末でも横に写る幅を保つ
    this.camera.updateProjectionMatrix();
  }
  setQuality(level) {
    const q = T.quality.steps[level]; this.level = level;
    this.dpr = Math.min(window.devicePixelRatio || 1, q.dpr);
    this.decor.visible = this.twigs.visible = this.flies.visible = !q.plain;
    // 影と、樹皮や甲のこまかな凹凸は、余裕のある端末だけ
    const rich = level < T.quality.weak; this.key.castShadow = rich; detail(rich);
    if (this.rich !== rich) { this.rich = rich; this.trunk.material.normalMap = rich ? this.skin.normalMap : null; this.trunk.material.needsUpdate = true; }
    this.resize();
  }
  // 見た目が実際に変わるところまで1段下げる。もう下げられなければ false
  lowerQuality() {
    const S = T.quality.steps, real = window.devicePixelRatio || 1;
    for (let i = this.level + 1; i < S.length; i++) if (Math.min(real, S[i].dpr) < this.dpr || !!S[i].plain !== !!S[this.level].plain) { this.setQuality(i); return true; }
    return false;
  }

  home(y, snap) { // 勝負を見る位置
    this.view(y, 11.6, 0.75, 2.0); this.ease = 4;
    if (snap) { this.camPos.copy(this.goalPos); this.camLook.copy(this.goalLook); }
  }
  view(y, dist, look, lift) {
    const x = -0.35;
    this.goalPos = V(x + Math.sin(AZ) * dist, y + look + lift, 3 + Math.cos(AZ) * dist); this.goalLook = V(x, y + look, 3);
  }
  duel(scale) { this.view(0, 9.9 + Math.max(0, scale - 1) * 9, 0.7, 0.9); } // 組んだら寄る。足先まで画面に入る距離
  follow(p, dist, lift, ease = 3) {
    this.goalPos = V(p.x + Math.sin(AZ) * dist, Math.max(GROUND + 1.6, p.y + lift), Math.max(p.z + Math.cos(AZ) * dist, 4.6)); this.goalLook = p.clone(); this.ease = ease;
  }
  // 当たった枝が、しなって戻る
  hitBranch(i) { this.branches[i].swing = 0; }
  update(dt, real, time) {
    for (const b of this.branches) if (b.visible) { b.swing += dt; b.rotation.z = Math.exp(-b.swing * 2.2) * Math.sin(b.swing * 13) * 0.3; }
    const k = 1 - Math.exp(-real * this.ease);
    this.camPos.lerp(this.goalPos, k); this.camLook.lerp(this.goalLook, Math.min(1, k * 1.6));
    this.shake *= Math.exp(-real * 7);
    this.camera.position.copy(this.camPos).add(V(Math.sin(time * 71) * this.shake, Math.cos(time * 83) * this.shake, 0));
    this.camera.lookAt(this.camLook); this.camera.rotateZ(this.roll);
    this.key.target.position.copy(this.camLook); this.key.position.copy(this.camLook).add(LIGHT); // 影は見ている場所にだけ落とす
    if (this.flies.visible) this.moveFlies(time);
    this.moveParts(dt);
  }
  moveFlies(time) {
    const F = this.flies.geometry.attributes.position;
    this.flyBase.forEach(([x, y, z, p], i) => F.setXYZ(i, x + Math.sin(time * 0.4 + p) * 1.2, y + Math.sin(time * 0.6 + p * 2) * 0.7, z + Math.cos(time * 0.3 + p)));
    F.needsUpdate = true;
  }
  moveParts(dt) {
    const live = this.parts.some((p) => p.life > 0);
    if (!live && this.still) return; // 何も飛んでいないあいだは計算しない
    this.still = !live;
    const o = this.tmp;
    this.parts.forEach((p, i) => {
      if (p.life > 0) { p.life -= dt; p.v.y -= 5 * dt; p.v.multiplyScalar(1 - dt * 1.5); p.p.addScaledVector(p.v, dt); p.r += dt * 5; }
      o.position.copy(p.p); o.rotation.set(p.r, p.r * 0.7, p.r * 1.3); o.scale.setScalar(p.life > 0 ? p.s * Math.min(1, p.life * 3) : 0.0001); o.updateMatrix(); this.pm.setMatrixAt(i, o.matrix);
    });
    this.pm.instanceMatrix.needsUpdate = true;
  }
  // 描いた直後の画面から、at を中心に正方形で切り取る
  snap(at, size) {
    const src = this.renderer.domElement, w = src.width, h = src.height, p = at.clone().project(this.camera), q = Math.min(w, h);
    const fit = (c, full) => Math.max(0, Math.min(full - q, c - q / 2));
    const c = document.createElement('canvas'); c.width = c.height = size;
    c.getContext('2d').drawImage(src, fit((p.x + 1) / 2 * w, w), fit((1 - p.y) / 2 * h, h), q, q, 0, 0, size, size);
    return c;
  }
  render() { this.renderer.render(this.scene, this.camera); }
}
