// カブトムシ1匹。前が+Y、背中が+Z、幹の表面がz=0。
import * as THREE from '../vendor/three.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0), Y = V(0, 0, 0), hip = V(0, 0, 0), foot = V(0, 0, 0), air = V(0, 0, 0), knee = V(0, 0, 0);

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

// 種類ごとの色と体つき。shell = 羽の幅・長さ・高さ
const KINDS = {
  me: { color: '#a8482a', specular: '#a08a80', shell: [0.64, 0.92, 0.5] },
  big: { color: '#6a3a38', specular: '#a08a80', shell: [0.64, 0.92, 0.5] },
  noko: { color: '#4d3a3c', specular: '#b89a8c', shell: [0.55, 0.88, 0.37] },
  kana: { color: '#4fae3c', specular: '#d8e08a', shell: [0.6, 0.8, 0.48] },
};
const cache = {};
function bodyOf(kind, lite) {
  const key = kind === 'me' ? 'big' : kind;
  if (cache[key]) return cache[key];
  const w = lite ? 16 : 26, h = lite ? 10 : 16, mid = '#c9b3a6', S = KINDS[kind].shell;
  const shell = (side) => merge([{ geo: new THREE.SphereGeometry(1, w >> 1, h, side < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), color: '#ffffff', m: mat4([0, -0.86, 0], S) }]);
  const ball = (color, p, s, a = w, b = h) => ({ geo: new THREE.SphereGeometry(1, a, b), color, m: mat4(p, s) });
  const under = ball('#6d5a55', [0, -0.5, -0.06], [S[0] - 0.06, S[1] - 0.04, S[2] - 0.12]);
  const eyes = (x, y) => [-1, 1].map((s) => ball('#05070a', [x * s, y, 0.05], [0.075, 0.075, 0.075], 8, 6));
  const feelers = (x) => [-1, 1].map((s) => horn([[x * s, 0.2, 0], [(x + 0.15) * s, 0.34, 0.02], [(x + 0.23) * s, 0.38, 0.06]], 0.022, 0.05, '#ff9a4a', 4));
  const out = { shellL: shell(-1), shellR: shell(1) };
  if (key === 'big') {
    out.body = merge([under, ball(mid, [0, 0.5, 0.02], [0.57, 0.42, 0.42]),
      horn([[0, 0.62, 0.36], [0, 0.82, 0.55], [0, 1.02, 0.6]], 0.1, 0.05, mid, 5),
      horn([[0, 0.98, 0.6], [0.07, 1.08, 0.61], [0.13, 1.14, 0.58]], 0.05, 0.02, mid, 3),
      horn([[0, 0.98, 0.6], [-0.07, 1.08, 0.61], [-0.13, 1.14, 0.58]], 0.05, 0.02, mid, 3)]);
    const fork = [];
    for (const s of [-1, 1]) {
      fork.push(horn([[0, 1.0, 0.1], [0.13 * s, 1.14, 0.16], [0.27 * s, 1.22, 0.26]], 0.07, 0.045, mid, 4));
      fork.push(horn([[0.24 * s, 1.2, 0.23], [0.27 * s, 1.31, 0.3], [0.24 * s, 1.4, 0.37]], 0.045, 0.012, mid, 3));
      fork.push(horn([[0.24 * s, 1.2, 0.23], [0.36 * s, 1.24, 0.31], [0.43 * s, 1.24, 0.4]], 0.045, 0.012, mid, 3));
    }
    out.head = merge([ball(mid, [0, 0.08, 0], [0.24, 0.24, 0.19], 12, 9),
      horn([[0, 0.18, 0.06], [0, 0.45, 0.03], [0, 0.75, 0.03], [0, 1.03, 0.12]], 0.11, 0.075, mid, 7), ...fork, ...eyes(0.21, 0.1), ...feelers(0.17)]);
  } else if (key === 'noko') { // 平たい体と、開閉する大あご
    out.body = merge([under, ball(mid, [0, 0.52, 0], [0.58, 0.34, 0.31]), ball(mid, [0, 0.34, 0], [0.54, 0.2, 0.29])]);
    out.head = merge([ball(mid, [0, 0.1, 0], [0.4, 0.24, 0.2]), ...eyes(0.36, 0.12), ...feelers(0.33)]);
    const RED = '#ffc9b0';
    out.jaws = [-1, 1].map((s) => {
      const tooth = (x, y, l) => ({ geo: new THREE.ConeGeometry(0.05, l, 5), color: RED, m: mat4([(x - l * 0.4) * s, y, 0.05], [1, 1, 1], [0, 0, s * 1.35]) });
      return merge([horn([[0, 0, 0], [0.3 * s, 0.34, 0.02], [0.4 * s, 0.78, 0.06], [0.14 * s, 1.2, 0.12]], 0.12, 0.03, RED, 9),
        tooth(0.3, 0.5, 0.2), tooth(0.36, 0.74, 0.14), tooth(0.32, 0.92, 0.13), tooth(0.25, 1.05, 0.1)]);
    });
  } else { // カナブン：角のない、丸くつややかな体
    out.body = merge([under, ball('#e8ecd0', [0, 0.42, 0.02], [0.52, 0.42, 0.4]), ball('#ffffff', [0, 0.12, 0.36], [0.13, 0.18, 0.1], 8, 6)]);
    out.head = merge([ball('#e8ecd0', [0, 0.06, -0.02], [0.27, 0.24, 0.2], 12, 9), ball('#e8ecd0', [0, 0.24, -0.04], [0.18, 0.12, 0.1], 10, 7), ...eyes(0.24, 0.08), ...feelers(0.16)]);
  }
  return (cache[key] = out);
}
let shared;
function parts() {
  if (shared) return shared;
  const femur = merge([{ geo: new THREE.CylinderGeometry(0.06, 0.1, 1, 6), color: '#ffffff' }]);
  const spikes = [-0.18, 0.08, 0.3].map((y) => ({ geo: new THREE.ConeGeometry(0.03, 0.13, 4), color: '#ffffff', m: mat4([0.07, y, 0], [1, 1, 1], [0, 0, -1]) }));
  const tibia = merge([
    { geo: new THREE.CylinderGeometry(0.035, 0.065, 1, 6), color: '#ffffff' }, ...spikes,
    { geo: new THREE.ConeGeometry(0.035, 0.2, 4), color: '#ffffff', m: mat4([0.06, 0.53, 0], [1, 1, 1], [0, 0, -0.7]) },
    { geo: new THREE.ConeGeometry(0.035, 0.2, 4), color: '#ffffff', m: mat4([-0.06, 0.53, 0], [1, 1, 1], [0, 0, 0.7]) },
  ]);
  const wing = new THREE.CircleGeometry(1, 28); wing.applyMatrix4(mat4([0, -0.95, 0], [0.42, 1, 1]));
  shared = { femur, tibia, wing,
    wingMat: new THREE.MeshBasicMaterial({ color: '#e8d8b8', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    legUpOpp: new THREE.MeshBasicMaterial({ color: '#ffc23a', vertexColors: true }),
    legUpOwn: new THREE.MeshBasicMaterial({ color: '#ff6a4d', vertexColors: true }) };
  return shared;
}

export class Beetle {
  constructor({ kind, scale = 1, lite }) {
    const A = parts(), B = bodyOf(kind, lite), K = KINDS[kind], player = kind === 'me';
    this.kind = kind;
    this.player = player;
    this.root = new THREE.Group();   // 幹の上の位置
    this.body = new THREE.Group();   // 足を残したまま傾く胴
    this.root.add(this.body); this.root.scale.setScalar(scale);
    const mat = new THREE.MeshPhongMaterial({ color: K.color, vertexColors: true, specular: K.specular, shininess: 55, side: THREE.DoubleSide });
    const mk = (g, m = mat, p = this.body) => { const x = new THREE.Mesh(g, m); p.add(x); return x; };
    mk(B.body);
    this.shells = [B.shellL, B.shellR].map((g, i) => { const s = mk(g); s.position.set(i ? 0.012 : -0.012, 0.28, 0.02); return s; });
    this.wings = [-1, 1].map(() => { const x = mk(A.wing, A.wingMat); x.position.set(0, 0.15, 0.25); x.visible = false; return x; });
    this.head = new THREE.Group(); this.head.position.set(0, 0.86, 0); this.body.add(this.head); mk(B.head, mat, this.head);
    this.jaws = (B.jaws || []).map((g, i) => { const j = mk(g, mat, this.head); j.position.set(i ? 0.17 : -0.17, 0.2, 0.02); return j; });
    this.jaw = 0; // 0=閉じる 1=開く
    this.legMat = new THREE.MeshPhongMaterial({ color: player ? '#4a2a1d' : kind === 'kana' ? '#2c5a2a' : '#33211c', vertexColors: true, specular: '#886', shininess: 40 });
    this.upMat = player ? A.legUpOwn : A.legUpOpp;
    this.legs = Array.from({ length: 6 }, (_, i) => ({
      side: i % 2 ? 1 : -1, row: i >> 1, up: 0, k: 0, ph: i * 1.7,
      f: mk(A.femur, this.legMat, this.root), t: mk(A.tibia, this.legMat, this.root), plant: V(0, 0, 0), step: 0,
    }));
    this.pitch = 0; this.headPitch = 0; this.height = 0.44; this.open = 0; this.flail = 0; this.time = Math.random() * 9;
    this.walk = 0; this.roll = 0; this.belly = 0; // belly 1=あおむけで足が腹側へ
  }
  setLeg(i, up) { const l = this.legs[i]; l.up = up; const m = up ? this.upMat : this.legMat; l.f.material = m; l.t.material = m; }
  clean() { // 次の勝負へ向けて、姿勢をすべて戻す
    this.resetLegs(); this.legs.forEach((l) => { l.k = 0; });
    Object.assign(this, { pitch: 0, headPitch: 0, open: 0, flail: 0, height: 0.44, roll: 0, walkAmt: 0, slide: 0, jaw: 0, belly: 0 });
    this.root.position.x = 0;
  }
  resetLegs() { for (let i = 0; i < 6; i++) this.setLeg(i, 0); }

  update(dt) {
    this.time += dt;
    const { body, time } = this;
    // 後ろ足のあたりを軸に、前が幹から離れる
    const py = -0.75, c = Math.cos(this.pitch), s = Math.sin(this.pitch);
    body.rotation.set(this.pitch, this.roll, 0);
    body.position.set(0, py - py * c, this.height - py * s);
    this.head.rotation.x = this.headPitch;
    this.jaws.forEach((j, i) => { j.rotation.z = (i ? 1 : -1) * (0.2 - this.jaw * 0.72); });
    body.updateMatrix();
    for (const l of this.legs) {
      const want = Math.max(l.up, this.flail);
      l.k += (want - l.k) * Math.min(1, dt * 16);
      const [hx, hy] = HIPS[l.row], [fx, fy] = FEET[l.row];
      // 毎フレーム通るので、使い回しの入れ物だけで計算する
      hip.set(hx * l.side, hy, -0.12).applyMatrix4(body.matrix);
      const step = this.walk * 5 + ((l.row + (l.side > 0 ? 1 : 0)) % 2) * Math.PI, w = this.walkAmt || 0, px = fx * l.side;
      foot.set(px, fy + Math.sin(step) * 0.16 * w, 0.03 - px * px * 0.155 + Math.max(0, Math.cos(step)) * 0.14 * w);
      if (l.k > 0.001) {
        const kick = Math.sin(time * 13 + l.ph), kick2 = Math.cos(time * 10 + l.ph * 2);
        air.set((fx + 0.12) * l.side, fy * 0.9 + kick * 0.2, 0.62 - this.belly * 1.35 + kick2 * 0.16).applyMatrix4(body.matrix);
        foot.lerp(air, l.k);
      }
      // ひざは外側・上へ張り出す
      const len = hip.distanceTo(foot), bend = Math.sqrt(Math.max(0.02, 0.72 * 0.72 - len * len / 4));
      knee.set(l.side * 0.25, (l.row - 1) * -0.3, 1 - this.belly * 1.5).normalize().multiplyScalar(bend * 0.9);
      knee.x += (hip.x + foot.x) / 2; knee.y += (hip.y + foot.y) / 2; knee.z += (hip.z + foot.z) / 2;
      seg(l.f, hip, knee); seg(l.t, knee, foot);
    }
    const o = this.open;
    this.shells.forEach((m, i) => { const d = i ? 1 : -1; m.rotation.set(o * 0.75, 0, d * o * 0.7); });
    this.wings.forEach((m, i) => { const d = i ? 1 : -1; m.visible = o > 0.05; m.scale.setScalar(Math.max(0.01, o * 1.25)); m.rotation.set(0.15, d * Math.sin(time * 70) * 0.7 * o, d * o * 1.0); });
  }
}

function seg(m, a, b) {
  Y.subVectors(b, a); const len = Y.length();
  m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, Y.divideScalar(len || 1));
}
