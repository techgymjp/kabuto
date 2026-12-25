// カブトムシ1匹。前が+Y、背中が+Z、幹の表面がz=0。
import * as THREE from '../vendor/three.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// 色つきの部品を1つの形にまとめ、描画回数を減らす
export function merge(parts) {
  const pos = [], nor = [], col = [];
  for (let { geo, color, m } of parts) {
    if (m) geo.applyMatrix4(m);
    if (geo.index) geo = geo.toNonIndexed();
    const c = new THREE.Color(color), n = geo.attributes.position.count;
    pos.push(geo.attributes.position.array); nor.push(geo.attributes.normal.array);
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    col.push(a);
  }
  const cat = (l) => { const o = new Float32Array(l.reduce((s, x) => s + x.length, 0)); let k = 0; for (const x of l) { o.set(x, k); k += x.length; } return o; };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(cat(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(cat(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(cat(col), 3));
  return g;
}
export const mat4 = (p, s = [1, 1, 1], r = [0, 0, 0]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s));

function horn(points, r0, r1, color, seg) { // 先が細くなる管
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, 7, false), P = geo.attributes.position, ring = 8;
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg), r = r0 + (r1 - r0) * (i / seg);
    for (let j = 0; j < ring; j++) { const k = i * ring + j; P.setXYZ(k, c.x + (P.getX(k) - c.x) * r, c.y + (P.getY(k) - c.y) * r, c.z + (P.getZ(k) - c.z) * r); }
  }
  return { geo, color };
}

const HIPS = [[0.36, 0.62], [0.42, 0.05], [0.38, -0.5]];  // x, y（前・中・後）
const FEET = [[1.18, 1.12], [1.5, 0.0], [1.22, -1.28]];

let shared;
function assets(lite) {
  if (shared) return shared;
  const w = lite ? 16 : 26, h = lite ? 10 : 16;
  const shell = (side) => merge([{ geo: new THREE.SphereGeometry(1, w >> 1, h, side < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), color: '#ffffff', m: mat4([0, -0.86, 0], [0.64, 0.92, 0.5]) }]);
  const mid = '#c9b3a6';
  const body = merge([
    { geo: new THREE.SphereGeometry(1, w, h), color: '#6d5a55', m: mat4([0, -0.5, -0.06], [0.58, 0.88, 0.36]) },
    { geo: new THREE.SphereGeometry(1, w, h), color: mid, m: mat4([0, 0.5, 0.02], [0.57, 0.42, 0.42]) },
    horn([[0, 0.62, 0.36], [0, 0.82, 0.55], [0, 1.02, 0.6]], 0.1, 0.05, mid, 5),
    horn([[0, 0.98, 0.6], [0.07, 1.08, 0.61], [0.13, 1.14, 0.58]], 0.05, 0.02, mid, 3),
    horn([[0, 0.98, 0.6], [-0.07, 1.08, 0.61], [-0.13, 1.14, 0.58]], 0.05, 0.02, mid, 3),
  ]);
  const fork = [];
  for (const s of [-1, 1]) {
    fork.push(horn([[0, 1.0, 0.1], [0.13 * s, 1.14, 0.16], [0.27 * s, 1.22, 0.26]], 0.07, 0.045, mid, 4));
    fork.push(horn([[0.24 * s, 1.2, 0.23], [0.27 * s, 1.31, 0.3], [0.24 * s, 1.4, 0.37]], 0.045, 0.012, mid, 3));
    fork.push(horn([[0.24 * s, 1.2, 0.23], [0.36 * s, 1.24, 0.31], [0.43 * s, 1.24, 0.4]], 0.045, 0.012, mid, 3));
    fork.push({ geo: new THREE.SphereGeometry(0.075, 8, 6), color: '#05070a', m: mat4([0.21 * s, 0.1, 0.05]) });
    fork.push(horn([[0.17 * s, 0.2, 0], [0.32 * s, 0.34, 0.02], [0.4 * s, 0.38, 0.06]], 0.022, 0.05, '#ff9a4a', 4));
  }
  const head = merge([
    { geo: new THREE.SphereGeometry(1, 12, 9), color: mid, m: mat4([0, 0.08, 0], [0.24, 0.24, 0.19]) },
    horn([[0, 0.18, 0.06], [0, 0.45, 0.03], [0, 0.75, 0.03], [0, 1.03, 0.12]], 0.11, 0.075, mid, 7),
    ...fork,
  ]);
  const femur = merge([{ geo: new THREE.CylinderGeometry(0.06, 0.1, 1, 6), color: '#ffffff' }]);
  const spikes = [-0.18, 0.08, 0.3].map((y) => ({ geo: new THREE.ConeGeometry(0.03, 0.13, 4), color: '#ffffff', m: mat4([0.07, y, 0], [1, 1, 1], [0, 0, -1]) }));
  const tibia = merge([
    { geo: new THREE.CylinderGeometry(0.035, 0.065, 1, 6), color: '#ffffff' }, ...spikes,
    { geo: new THREE.ConeGeometry(0.035, 0.2, 4), color: '#ffffff', m: mat4([0.06, 0.53, 0], [1, 1, 1], [0, 0, -0.7]) },
    { geo: new THREE.ConeGeometry(0.035, 0.2, 4), color: '#ffffff', m: mat4([-0.06, 0.53, 0], [1, 1, 1], [0, 0, 0.7]) },
  ]);
  const wing = new THREE.CircleGeometry(1, 28); wing.applyMatrix4(mat4([0, -0.95, 0], [0.42, 1, 1]));
  shared = { shellL: shell(-1), shellR: shell(1), body, head, femur, tibia, wing,
    wingMat: new THREE.MeshBasicMaterial({ color: '#e8d8b8', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    legUpOpp: new THREE.MeshBasicMaterial({ color: '#ffc23a', vertexColors: true }),
    legUpOwn: new THREE.MeshBasicMaterial({ color: '#ff6a4d', vertexColors: true }) };
  return shared;
}

export class Beetle {
  constructor({ color, player, lite }) {
    const A = assets(lite);
    this.player = player;
    this.root = new THREE.Group();   // 幹の上の位置
    this.body = new THREE.Group();   // 足を残したまま傾く胴
    this.root.add(this.body);
    const mat = new THREE.MeshPhongMaterial({ color, vertexColors: true, specular: '#a08a80', shininess: 55, side: THREE.DoubleSide });
    const mk = (g, m = mat, p = this.body) => { const x = new THREE.Mesh(g, m); p.add(x); return x; };
    mk(A.body);
    this.shells = [A.shellL, A.shellR].map((g, i) => { const s = mk(g); s.position.set(i ? 0.012 : -0.012, 0.28, 0.02); return s; });
    this.wings = [-1, 1].map(() => { const x = mk(A.wing, A.wingMat); x.position.set(0, 0.15, 0.25); x.visible = false; return x; });
    this.head = new THREE.Group(); this.head.position.set(0, 0.86, 0); this.body.add(this.head); mk(A.head, mat, this.head);
    this.legMat = new THREE.MeshPhongMaterial({ color: player ? '#4a2a1d' : '#33211c', vertexColors: true, specular: '#886', shininess: 40 });
    this.upMat = player ? A.legUpOwn : A.legUpOpp;
    this.legs = Array.from({ length: 6 }, (_, i) => ({
      side: i % 2 ? 1 : -1, row: i >> 1, up: 0, k: 0, ph: i * 1.7,
      f: mk(A.femur, this.legMat, this.root), t: mk(A.tibia, this.legMat, this.root), plant: V(0, 0, 0), step: 0,
    }));
    this.pitch = 0; this.headPitch = 0; this.height = 0.44; this.open = 0; this.flail = 0; this.time = Math.random() * 9;
    this.walk = 0; this.roll = 0;
  }
  setLeg(i, up) { const l = this.legs[i]; l.up = up; const m = up ? this.upMat : this.legMat; l.f.material = m; l.t.material = m; }
  resetLegs() { for (let i = 0; i < 6; i++) this.setLeg(i, 0); }

  update(dt) {
    this.time += dt;
    const { body, time } = this;
    // 後ろ足のあたりを軸に、前が幹から離れる
    const py = -0.75, c = Math.cos(this.pitch), s = Math.sin(this.pitch);
    body.rotation.set(this.pitch, this.roll, 0);
    body.position.set(0, py - py * c, this.height - py * s);
    this.head.rotation.x = this.headPitch;
    body.updateMatrix();
    for (const l of this.legs) {
      const want = Math.max(l.up, this.flail);
      l.k += (want - l.k) * Math.min(1, dt * 16);
      const [hx, hy] = HIPS[l.row], [fx, fy] = FEET[l.row];
      const hip = V(hx * l.side, hy, -0.12).applyMatrix4(body.matrix);
      const gait = Math.sin(this.walk * 5 + ((l.row + (l.side > 0 ? 1 : 0)) % 2) * Math.PI);
      const w = this.walkAmt || 0;
      const px = fx * l.side, plant = V(px, fy + gait * 0.16 * w, 0.03 - px * px * 0.155 + Math.max(0, Math.cos(this.walk * 5 + ((l.row + (l.side > 0 ? 1 : 0)) % 2) * Math.PI)) * 0.14 * w);
      const kick = Math.sin(time * 13 + l.ph), kick2 = Math.cos(time * 10 + l.ph * 2);
      const air = V((fx + 0.12) * l.side, fy * 0.9 + kick * 0.2, 0.62 + kick2 * 0.16).applyMatrix4(body.matrix);
      const foot = plant.lerp(air, l.k);
      // ひざは外側・上へ張り出す
      const mid = hip.clone().add(foot).multiplyScalar(0.5);
      const len = hip.distanceTo(foot), bend = Math.sqrt(Math.max(0.02, 0.72 * 0.72 - len * len / 4));
      const knee = mid.add(V(l.side * 0.25, (l.row - 1) * -0.3, 1).normalize().multiplyScalar(bend * 0.9));
      seg(l.f, hip, knee); seg(l.t, knee, foot);
    }
    const o = this.open;
    this.shells.forEach((m, i) => { const d = i ? 1 : -1; m.rotation.set(o * 0.75, 0, d * o * 0.7); });
    this.wings.forEach((m, i) => { const d = i ? 1 : -1; m.visible = o > 0.05; m.scale.setScalar(Math.max(0.01, o * 1.25)); m.rotation.set(0.15, d * Math.sin(time * 70) * 0.7 * o, d * o * 1.0); });
  }
}
const Y = V(0, 0, 0);
function seg(m, a, b) {
  Y.subVectors(b, a); const len = Y.length();
  m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, Y.divideScalar(len || 1));
}
