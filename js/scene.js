// 夏の夜の森と、縦の幹。カメラもここで動かす。
import * as THREE from '../vendor/three.min.js';
import { TUNING as T } from './tuning.js';
import { merge, mat4 } from './beetle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const R = 3.2, GROUND = -20;
const AZ = 0.6; // 幹の正面から横へずらす角度。左右の足が両方見える
const rnd = (a, b) => a + Math.random() * (b - a);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const bark = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#6b4c37'; g.fillRect(0, 0, w, h);
  const line = (x, color, width, amp) => { // 上下がつながる縦のしわ
    const p = rnd(0, 6.28), k = Math.ceil(rnd(0, 3));
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(p + (y / h) * Math.PI * 2 * k) * amp + Math.sin(p * 3 + (y / h) * Math.PI * 14) * 2.4, y);
    g.stroke();
  };
  for (let i = 0; i < 130; i++) { const x = rnd(-10, w + 10), l = Math.random(); line(x, l < 0.5 ? `rgba(46,28,22,${rnd(0.2, 0.5)})` : `rgba(168,124,86,${rnd(0.12, 0.34)})`, rnd(1, 5), 7); }
  for (let i = 0; i < 13; i++) { const x = (i + 0.5) * w / 13; line(x, 'rgba(20,11,11,.8)', rnd(3, 7), 7); line(x + 5, 'rgba(214,160,108,.3)', 2, 7); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(24,14,12,${rnd(0.3, 0.6)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(6, 22), rnd(1, 3)); }
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(110,150,96,${rnd(0.06, 0.2)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 16), rnd(6, 26), 0, 0, 7); g.fill(); }
});
const glow = () => canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const litter = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2b2a22'; g.fillRect(0, 0, w, h);
  const cs = ['#6b4a2b', '#7d5a30', '#54402a', '#8a6a3a', '#475033', '#38452f'];
  for (let i = 0; i < 700; i++) { g.save(); g.translate(rnd(0, w), rnd(0, h)); g.rotate(rnd(0, 6.3)); g.fillStyle = cs[i % 6]; g.globalAlpha = rnd(0.5, 1); g.beginPath(); g.ellipse(0, 0, rnd(9, 20), rnd(4, 8), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.restore(); }
});

export class Stage {
  constructor(canvas, lite, level) {
    this.lite = lite; this.level = level;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: level < T.quality.weak, powerPreference: 'high-performance', stencil: false });
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color('#174a52'); s.fog = new THREE.Fog('#174a52', 9, 46);
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.3, 90);
    s.add(new THREE.HemisphereLight('#a9d9dc', '#3a3020', 1.7));
    const key = new THREE.DirectionalLight('#ffd9a0', 3.1); key.position.set(5, 5, 7); s.add(key);
    const moon = new THREE.DirectionalLight('#8fd6ff', 3.4); moon.position.set(-8, 6, -3); s.add(moon);
    this.buildTrunk(); this.buildForest(); this.buildParticles();
    this.camPos = V(0, 0, 0); this.camLook = V(0, 0, 0); this.shake = 0; this.roll = 0;
    this.home(0, true); this.setQuality(level);
  }
  buildTrunk() {
    const tex = bark(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 6);
    const g = new THREE.CylinderGeometry(R, R + 0.05, 52, this.lite ? 40 : 72, this.lite ? 42 : 94, true);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z);
      let k = Math.sin(a * 17 + Math.sin(y * 0.6) * 0.8) * 0.045 + Math.sin(a * 7 + y * 0.9) * 0.04 - 0.05;
      if (y < GROUND + 4) k += Math.pow((GROUND + 4 - y) / 4, 2) * 0.7 * (1 + 0.4 * Math.sin(a * 5));
      P.setX(i, x * (1 + k * 0.6)); P.setZ(i, z * (1 + k * 0.6));
    }
    g.computeVertexNormals();
    this.scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })));
    // 樹液：幹の割れ目から、つやのある琥珀色が垂れる
    const drops = [[0.5, 1.15, 0.34, 0.5], [0.62, 0.55, 0.2, 0.55], [0.36, 0.7, 0.14, 0.4], [0.66, -0.1, 0.11, 0.4], [0.35, 0.2, 0.09, 0.3], [0.67, -0.55, 0.08, 0.16]];
    const sap = merge([
      ...drops.map(([x, y, w, h]) => { const a = (x + 0.75) / R; return { geo: new THREE.SphereGeometry(1, 14, 10), color: '#e88a18', m: mat4([Math.sin(a) * (R - 0.02), y + 2.75, Math.cos(a) * (R - 0.02)], [w, h, 0.13], [0, a, 0]) }; })]);
    this.scene.add(new THREE.Mesh(sap, new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#8a7040', shininess: 70, emissive: '#4a1e00' })));
    const wound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshLambertMaterial({ color: '#24100a' }));
    wound.applyMatrix4(mat4([1.25, 3.7, 2.92], [0.5, 0.8, 0.12], [0, 0.4, 0])); this.scene.add(wound);
  }
  buildForest() {
    const s = this.scene, trunks = [], n = this.lite ? 11 : 22;
    for (let i = 0; i < n; i++) { const a = rnd(-2.9, -0.5), d = a > -1.8 ? rnd(25, 38) : rnd(13, 36), r = rnd(0.4, 1.5); trunks.push({ geo: new THREE.CylinderGeometry(r * 0.8, r, 60, 7, 1, true), color: '#0c2027', m: mat4([Math.sin(a) * d, 8, Math.cos(a) * d - 4], [1, 1, 1], [0, 0, rnd(-0.06, 0.06)]) }); }
    s.add(new THREE.Mesh(merge(trunks), new THREE.MeshBasicMaterial({ vertexColors: true })));
    const gt = litter(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(9, 9);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshLambertMaterial({ map: gt, color: '#9ab0a0' }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; s.add(ground);
    const gl = this.glow = glow();
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: gl, color: '#9fe6d4', transparent: true, opacity: 0.55, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    moon.position.set(-23, 7, -24); moon.lookAt(4, 0, 9); s.add(moon); this.moon = moon;
    // 葉：1つの形をまとめて描く
    const leaf = new THREE.BufferGeometry();
    leaf.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0, .34,.45,.09, 0,.5,0, 0,.5,0, .34,.45,.09, 0,1.15,-.12, 0,0,0, 0,.5,0, -.34,.45,.09, 0,.5,0, 0,1.15,-.12, -.34,.45,.09]), 3));
    leaf.computeVertexNormals(); this.leafGeo = leaf;
    const N = this.lite ? 70 : 150, L = new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N), o = new THREE.Object3D();
    const greens = ['#3f8f4a', '#2f7a4c', '#5fa650', '#256048'];
    const spots = [[-5.2, 4.6, 1.2, 1.4], [-5.6, -6.6, 1.5, 1.7], [-4.8, 7.6, 0, 1.6], [-7.6, -3.6, -3, 1.7]];
    for (let i = 0; i < N; i++) {
      const [x, y, z, r] = spots[i % spots.length];
      o.position.set(x + rnd(-r, r), y + rnd(-r, r) * 0.45, z + rnd(-r, r)); o.rotation.set(rnd(1, 2.4), rnd(-0.6, 0.6), rnd(0, 6.3)); o.scale.setScalar(rnd(0.5, 1.05)); o.updateMatrix();
      L.setMatrixAt(i, o.matrix); L.setColorAt(i, new THREE.Color(greens[i % 4]));
    }
    s.add(L); this.decor = L;
    const br = [[[-5.2, 4.6, 1.2], 4], [[-5.6, -6.6, 1.5], 4.4]].map(([p, len]) => ({ geo: new THREE.CylinderGeometry(0.05, 0.14, len, 5), color: '#4b3428', m: mat4([p[0] + len / 2 - 0.6, p[1] - 0.25, p[2] - 0.2], [1, 1, 1], [0, 0, Math.PI / 2 - 0.15]) }));
    this.twigs = new THREE.Mesh(merge(br), new THREE.MeshLambertMaterial({ vertexColors: true })); s.add(this.twigs);
    // 落ちる途中で当たる枝。投げた瞬間に、軌道の上へ置く
    this.branches = [0, 1].map(() => {
      const list = [{ geo: new THREE.CylinderGeometry(0.05, 0.17, 8, 5), color: '#5a3d2c', m: mat4([3.2, -0.1, -1.2], [1, 1, 1], [0, 0.32, Math.PI / 2 - 0.1]) }];
      for (let i = 0; i < (this.lite ? 20 : 34); i++) list.push({ geo: leaf.clone(), color: greens[i % 4], m: mat4([rnd(-1.8, 2.4), rnd(-0.5, 0.35), rnd(-1.5, 1.2)], Array(3).fill(rnd(0.8, 1.5)), [rnd(1, 2.3), rnd(-0.5, 0.5), rnd(0, 6.3)]) });
      const g = new THREE.Mesh(merge(list), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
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
    this.pm = new THREE.InstancedMesh(this.leafGeo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), this.N);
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
    this.decor.visible = this.twigs.visible = this.flies.visible = !q.plain; this.resize();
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
