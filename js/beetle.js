// カブトムシ1匹。前が+Y、背中が+Z、幹の表面がz=0。
import * as THREE from '../vendor/three.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0), Y = V(0, 0, 0), hip = V(0, 0, 0), foot = V(0, 0, 0), air = V(0, 0, 0), knee = V(0, 0, 0), ankle = V(0, 0, 0);

// 色つきの部品を1つの形にまとめ、描画回数を減らす。shade(x,y,z) は場所ごとの明るさ
export function merge(parts) {
  const pos = [], nor = [], col = [], uvs = [];
  for (let { geo, color, m, shade, leaf } of parts) {
    if (geo.index) geo = geo.toNonIndexed();
    if (m) geo.applyMatrix4(m);
    const c = new THREE.Color(color), P = geo.attributes.position, n = P.count;
    pos.push(P.array); nor.push(geo.attributes.normal.array);
    const a = new Float32Array(n * 3), u = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const k = shade ? shade(P.getX(i), P.getY(i), P.getZ(i)) : 1;
      a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k;
      u[i * 2] = P.getX(i) * 1.1; u[i * 2 + 1] = P.getY(i) * 1.1; // 真上から貼る
    }
    col.push(a); uvs.push(leaf ? geo.attributes.uv.array : u);
  }
  const cat = (l) => { const o = new Float32Array(l.reduce((s, x) => s + x.length, 0)); let k = 0; for (const x of l) { o.set(x, k); k += x.length; } return o; };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(cat(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(cat(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(cat(col), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(cat(uvs), 2));
  return g;
}
export const mat4 = (p, s = [1, 1, 1], r = [0, 0, 0]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s));

// 輪切りを重ねて甲の形を作る。ring(t) = { y, w 半幅, up 背の高さ, down 腹の深さ, z }、a0〜a1 は背側を90度とする角度
function hull(rings, cols, ring, a0 = 0, a1 = Math.PI * 2, dent) {
  const g = new THREE.BufferGeometry(), P = [], I = [], w = cols + 1;
  for (let i = 0; i <= rings; i++) {
    const r = ring(i / rings);
    for (let j = 0; j <= cols; j++) {
      const a = a0 + (a1 - a0) * j / cols, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.86) * r.w; let z = (r.z || 0) + s * (s > 0 ? r.up : r.down);
      if (dent) z += dent(x, r.y, s);
      P.push(x, r.y, z);
      if (i < rings && j < cols) { const k = i * w + j; I.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    }
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
  if (a1 - a0 > 6.2) { // 一周の継ぎ目をなめらかに
    const N = g.attributes.normal;
    for (let i = 0; i <= rings; i++) { const p = i * w, q = p + cols, n = V(N.getX(p) + N.getX(q), N.getY(p) + N.getY(q), N.getZ(p) + N.getZ(q)).normalize(); N.setXYZ(p, n.x, n.y, n.z); N.setXYZ(q, n.x, n.y, n.z); }
  }
  return g;
}
const round = (v, a, b) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), a)), 1 / b);
const mix = (a, b, k) => a + (b - a) * k;

function horn(points, r0, r1, color, seg) { // 先が細くなる管
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, 9, false), P = geo.attributes.position, ring = 10;
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg), r = r0 + (r1 - r0) * (i / seg);
    for (let j = 0; j < ring; j++) { const k = i * ring + j; P.setXYZ(k, c.x + (P.getX(k) - c.x) * r, c.y + (P.getY(k) - c.y) * r, c.z + (P.getZ(k) - c.z) * r); }
  }
  return { geo, color };
}

const HIPS = [[0.36, 0.62], [0.42, 0.05], [0.38, -0.5]];  // x, y（前・中・後）
const FEET = [[1.18, 1.12], [1.5, 0.0], [1.22, -1.28]];

// 種類ごとの色とつや。shell = 羽の幅・長さ・高さ、thorax = 胸の後ろ幅・前幅・高さ
const KINDS = {
  me: { color: '#762a13', rough: 0.3, metal: 0, legs: '#3a1a10', shell: [0.66, 1.78, 0.46], thorax: [0.6, 0.34, 0.4] },
  big: { color: '#4a201a', rough: 0.3, metal: 0, legs: '#1f100d', shell: [0.66, 1.78, 0.46], thorax: [0.6, 0.34, 0.4] },
  noko: { color: '#54201a', rough: 0.36, metal: 0, legs: '#1d0f0d', shell: [0.54, 1.7, 0.3], thorax: [0.55, 0.5, 0.27] },
  kana: { color: '#5c9a1c', rough: 0.25, metal: 0.75, legs: '#24421a', shell: [0.62, 1.52, 0.42], thorax: [0.56, 0.26, 0.38] },
};
const cache = {};
function bodyOf(kind, lite) {
  const key = kind === 'me' ? 'big' : kind;
  if (cache[key]) return cache[key];
  const q = lite ? 0.7 : 1, n = (x) => Math.round(x * q), K = KINDS[kind], [SW, SL, SH] = K.shell, [TB, TF, TH] = K.thorax;
  const kana = key === 'kana', noko = key === 'noko', DARK = kana ? '#e6f0c0' : '#8d7b78';
  // 前ばね：肩が張り、先が丸い。合わせ目はくぼみ、ふちは少し反る
  const shell = (s) => merge([{
    geo: hull(n(22), n(13), (t) => { const v = mix(kana ? -0.66 : -0.74, 1, t); return { y: -SL * t, w: SW * round(v, kana ? 3.4 : 2.7, 2), up: SH * round(v, 2.4, 1.9), down: SH * 0.7 }; },
      s > 0 ? Math.PI / 2 : Math.PI * 0.5, s > 0 ? -0.3 : Math.PI + 0.3,
      (x, y, k) => -0.02 * Math.exp(-Math.pow(x / 0.022, 2)) - (kana ? 0 : 0.007 * Math.cos(Math.abs(x) * 34) * Math.max(0, k)) + 0.02 * Math.exp(-Math.pow((k + 0.1) / 0.16, 2))),
    color: '#ffffff', shade: (x, y) => mix(0.6, 1, Math.min(1, Math.abs(x) / 0.045)) * mix(1, 0.62, Math.pow(Math.abs(x) / SW, 4)) * mix(0.68, 1, Math.min(1, -y / 0.35)),
  }]);
  const ball = (color, p, s, a = 14, b = 10) => ({ geo: new THREE.SphereGeometry(1, a, b), color, m: mat4(p, s) });
  // 腹：節がある
  const under = { geo: hull(n(24), n(18), (t) => { const v = mix(-0.8, 1, t), k = 1 - 0.035 * Math.pow(Math.abs(Math.sin(t * 19)), 8); return { y: 0.28 - (SL - 0.05) * t, w: (SW - 0.05) * round(v, 2.7, 2) * k, up: SH * 0.62 * round(v, 2.4, 2), down: 0.4 * round(v, 2.4, 2) * k, z: -0.02 }; }), color: kana ? '#7f8f5c' : '#5d4238' };
  // 胸：後ろが広く、前がすぼまる。まん中が浅くくぼむ
  const y0 = noko ? 0.2 : 0.14, y1 = kana ? 0.8 : 0.9;
  const thorax = { geo: hull(n(16), n(26), (t) => {
    const v = t * 2 - 1, e = round(v, noko ? 7 : 5, 2.2), w = mix(TB, TF, Math.pow(t, noko ? 3 : 1.7)) * (1 + 0.07 * Math.sin(t * Math.PI));
    return { y: mix(y0, y1, t), w: w * e, up: TH * mix(0.96, 0.62, t * t) * e, down: 0.34 * e, z: 0.03 };
  }, 0, Math.PI * 2, (x, y, k) => k > 0 ? -0.022 * Math.exp(-Math.pow(x / 0.05, 2)) : 0), color: DARK, shade: (x, y, z) => mix(0.6, 1, Math.min(1, Math.max(0, z + 0.1) / 0.3)) };
  // 小楯板（羽の付け根の三角）
  const scut = { geo: hull(6, 10, (t) => ({ y: 0.24 - t * (kana ? 0.36 : 0.22), w: (kana ? 0.2 : 0.13) * (1 - t) + 0.004, up: 0.05, down: 0.05, z: SH * (kana ? 0.83 : 0.8) + 0.02 })), color: DARK };
  // 胸と腹のすきまや、わきに生える金色の毛
  const hair = [];
  if (!kana) for (let i = 0; i < n(90); i++) {
    const a = Math.PI * (0.92 + 1.16 * ((i * 0.618) % 1)), l = 0.09 + 0.07 * ((i * 0.37) % 1), front = i % 3 === 0;
    const x = Math.cos(a) * (front ? TF : TB) * 0.95, z = Math.sin(a) * (front ? 0.22 : 0.31) + 0.02;
    hair.push({ geo: new THREE.ConeGeometry(0.009, l, 3), color: '#e8a860', m: mat4([x, front ? y1 - 0.06 : y0 + 0.02, z], [1, 1, 1], [front ? 0.4 : 2.7, 0, -Math.cos(a) * 0.9]) });
  }
  const eyes = (x, y, r = 0.075) => [-1, 1].map((s) => ball('#0a0706', [x * s, y, 0.03], [r, r * 1.1, r], 10, 8));
  // 触角：細い柄の先に、扇のような三枚の節
  const feelers = (x) => [-1, 1].flatMap((s) => [horn([[x * s, 0.16, 0], [(x + 0.13) * s, 0.25, 0.03], [(x + 0.2) * s, 0.36, 0.05]], 0.016, 0.013, '#b0603a', 5),
    ...[0, 1, 2].map((i) => ball('#c87a48', [(x + 0.23 + i * 0.024) * s, 0.4 - i * 0.02, 0.05], [0.017, 0.062, 0.03], 7, 5))]);
  const brush = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => ({ geo: new THREE.ConeGeometry(0.016, 0.13, 4), color: '#f0a040', m: mat4([(0.03 + i * 0.03) * s, 0.27, -0.09], [1, 1, 1], [-0.3, 0, -0.35 * s * i]) }))); // 樹液をなめるブラシ状の口
  const tip = (x, y) => mix(1, 0.62, Math.min(1, Math.max(0, y - 0.2)));
  const out = { shellL: shell(-1), shellR: shell(1) };
  if (key === 'big') {
    out.body = merge([under, thorax, scut, ...hair,
      { ...horn([[0, 0.5, 0.33], [0, 0.72, 0.5], [0, 0.93, 0.58], [0, 1.04, 0.58]], 0.15, 0.05, DARK, 9) },
      ...[-1, 1].map((s) => horn([[0, 0.99, 0.585], [0.06 * s, 1.08, 0.585], [0.13 * s, 1.13, 0.55]], 0.05, 0.008, DARK, 5))]);
    const fork = [];
    for (const s of [-1, 1]) {
      fork.push(horn([[0, 0.97, 0.09], [0.1 * s, 1.11, 0.15], [0.25 * s, 1.21, 0.24]], 0.08, 0.05, DARK, 7));
      fork.push(horn([[0.23 * s, 1.19, 0.225], [0.275 * s, 1.31, 0.3], [0.24 * s, 1.41, 0.37]], 0.052, 0.008, DARK, 6));
      fork.push(horn([[0.23 * s, 1.19, 0.225], [0.35 * s, 1.24, 0.31], [0.44 * s, 1.24, 0.4]], 0.052, 0.008, DARK, 6));
    }
    out.head = merge([{ geo: hull(n(12), n(16), (t) => { const v = t * 2 - 1, e = round(v, 3, 2); return { y: -0.12 + t * 0.4, w: 0.25 * e * mix(1, 0.72, t), up: 0.18 * e, down: 0.18 * e }; }), color: DARK },
      horn([[0, 0.1, 0.05], [0, 0.32, 0.06], [0, 0.58, 0.02], [0, 0.82, 0.03], [0, 1.02, 0.115]], 0.135, 0.07, DARK, n(14)), ...fork, ...eyes(0.215, 0.06), ...feelers(0.17), ...brush].map((p) => ({ ...p, shade: p.shade || tip })));
  } else if (noko) { // 平たい体と、開閉する大あご
    out.body = merge([under, thorax, scut, ...hair]);
    out.head = merge([{ geo: hull(n(12), n(20), (t) => { const v = t * 2 - 1, e = round(v, 5, 2.4); return { y: -0.1 + t * 0.4, w: 0.42 * e * mix(0.92, 1, t), up: 0.19 * e, down: 0.17 * e }; }, 0, Math.PI * 2, (x, y, k) => k > 0 ? -0.05 * Math.exp(-Math.pow(x / 0.13, 2)) * Math.max(0, y) * 3 : 0), color: DARK }, ...eyes(0.4, 0.08, 0.06), ...feelers(0.34), ...brush]);
    const RED = '#c98f80';
    out.jaws = [-1, 1].map((s) => {
      const tooth = (x, y, l, r = 0.045) => ({ geo: new THREE.ConeGeometry(r, l, 7), color: RED, m: mat4([(x - l * 0.4) * s, y, 0.05], [1, 1, 0.7], [0, 0, s * 1.35]) });
      return merge([horn([[0, -0.04, 0], [0.22 * s, 0.2, 0.01], [0.39 * s, 0.5, 0.03], [0.39 * s, 0.82, 0.07], [0.12 * s, 1.22, 0.12]], 0.135, 0.018, RED, n(16)),
        tooth(0.34, 0.46, 0.26, 0.06), tooth(0.37, 0.7, 0.12), tooth(0.36, 0.8, 0.13), tooth(0.34, 0.9, 0.13), tooth(0.29, 0.99, 0.11), tooth(0.23, 1.08, 0.09)].map((p) => ({ ...p, shade: (x, y) => mix(1.1, 0.5, Math.max(0, y) / 1.2) })));
    });
  } else { // カナブン：肩の張った羽、台形の胸、四角い頭
    out.body = merge([under, thorax, scut]);
    out.head = merge([{ geo: hull(n(12), n(16), (t) => { const v = t * 2 - 1, e = round(v, 6, 2.6); return { y: -0.14 + t * 0.44, w: mix(0.26, 0.17, t) * e, up: 0.16 * e, down: 0.15 * e, z: -0.03 }; }), color: DARK }, ...eyes(0.225, 0.04, 0.07), ...feelers(0.14)]);
  }
  return (cache[key] = out);
}
// 甲の細かな点刻と、すじ
function shellBump() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#999'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.05)`; g.fillRect(Math.random() * 256, 0, 1 + Math.random() * 3, 256); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.25})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 0.9, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
let shared;
function parts() {
  if (shared) return shared;
  const limb = (rows, flat = 0.75) => hull(rows.length - 1, 9, (t) => { const r = rows[Math.round(t * (rows.length - 1))]; return { y: r[0], w: r[1], up: r[1] * flat, down: r[1] * flat }; });
  const spike = (x, y, l, r, z = 0) => ({ geo: new THREE.ConeGeometry(l * 0.24, l, 5), color: '#ffffff', m: mat4([x, y, z], [1, 1, 1], [0, 0, r]) });
  const femur = merge([{ geo: limb([[-0.52, 0.05], [-0.42, 0.095], [-0.15, 0.12], [0.15, 0.108], [0.42, 0.075], [0.52, 0.045]]), color: '#ffffff' }]);
  const tibia = merge([{ geo: limb([[-0.52, 0.035], [-0.42, 0.055], [0, 0.058], [0.3, 0.072], [0.47, 0.09], [0.52, 0.03]]), color: '#ffffff' },
    spike(0.075, -0.12, 0.13, -1.05), spike(0.085, 0.14, 0.15, -1.0), spike(0.1, 0.4, 0.17, -0.8), spike(-0.08, 0.5, 0.15, 0.45), spike(-0.03, 0.52, 0.13, 0.1, 0.05)]);
  // ふ節：じゅず状の5節と、2本の爪
  const tarsus = merge([...[0, 1, 2, 3, 4].map((i) => ({ geo: limb([[-0.1, 0.012], [-0.04, 0.026], [0.05, 0.036], [0.1, 0.018]], 1), color: '#ffffff', m: mat4([0, -0.4 + i * 0.185, 0], [1, 0.95, 1]) })),
    ...[-1, 1].map((s) => horn([[0, 0.42, 0], [0.05 * s, 0.53, 0.01], [0.06 * s, 0.62, -0.05]], 0.02, 0.004, '#ffffff', 4))]);
  // 後ろばね：すけた膜に、すじ
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(214,170,110,.32)'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(70,36,14,.85)'; g.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(64, 0); g.quadraticCurveTo(10 + i * 15, 40, i * 18, 128); g.stroke(); }
  const wt = new THREE.CanvasTexture(c); wt.colorSpace = THREE.SRGBColorSpace;
  const wing = new THREE.CircleGeometry(1, 28); wing.applyMatrix4(mat4([0, -0.95, 0], [0.42, 1, 1]));
  const glow = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.75, roughness: 0.45, vertexColors: true });
  shared = { femur, tibia, tarsus, wing, bump: shellBump(),
    wingMat: new THREE.MeshBasicMaterial({ map: wt, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    legUpOpp: glow('#ffb52e', '#ffa31a'), legUpOwn: glow('#ff5a3c', '#ff4a2c') };
  return shared;
}

// 甲の点刻を使うか。画質を変えたとき、いる虫すべてに反映する
let fine = true; const skins = [];
export function detail(on) { if (on === fine) return; fine = on; for (const m of skins) { m.bumpMap = on ? parts().bump : null; m.needsUpdate = true; } }

export class Beetle {
  constructor({ kind, scale = 1, lite }) {
    const A = parts(), B = bodyOf(kind, lite), K = KINDS[kind], player = kind === 'me';
    this.kind = kind;
    this.player = player;
    this.root = new THREE.Group();   // 幹の上の位置
    this.body = new THREE.Group();   // 足を残したまま傾く胴
    this.root.add(this.body); this.root.scale.setScalar(scale);
    const mat = new THREE.MeshStandardMaterial({ color: K.color, vertexColors: true, roughness: K.rough, metalness: K.metal, bumpMap: fine ? A.bump : null, bumpScale: 0.8, side: THREE.DoubleSide }); skins.push(mat);
    const mk = (g, m = mat, p = this.body) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = m !== A.wingMat; p.add(x); return x; };
    mk(B.body);
    this.shells = [B.shellL, B.shellR].map((g, i) => { const s = mk(g); s.position.set(i ? 0.004 : -0.004, 0.28, 0.02); return s; });
    this.wings = [-1, 1].map(() => { const x = mk(A.wing, A.wingMat); x.position.set(0, 0.15, 0.25); x.visible = false; return x; });
    this.head = new THREE.Group(); this.head.position.set(0, 0.86, 0); this.body.add(this.head); mk(B.head, mat, this.head);
    this.jaws = (B.jaws || []).map((g, i) => { const j = mk(g, mat, this.head); j.position.set(i ? 0.17 : -0.17, 0.2, 0.02); return j; });
    this.jaw = 0; // 0=閉じる 1=開く
    this.legMat = new THREE.MeshStandardMaterial({ color: K.legs, vertexColors: true, roughness: 0.38 });
    this.upMat = player ? A.legUpOwn : A.legUpOpp;
    this.legs = Array.from({ length: 6 }, (_, i) => ({
      side: i % 2 ? 1 : -1, row: i >> 1, up: 0, k: 0, ph: i * 1.7,
      f: mk(A.femur, this.legMat, this.root), t: mk(A.tibia, this.legMat, this.root), s: mk(A.tarsus, this.legMat, this.root), plant: V(0, 0, 0), step: 0,
    }));
    this.pitch = 0; this.headPitch = 0; this.height = 0.44; this.open = 0; this.flail = 0; this.time = Math.random() * 9;
    this.walk = 0; this.roll = 0; this.belly = 0; // belly 1=あおむけで足が腹側へ
  }
  setLeg(i, up) { const l = this.legs[i]; l.up = up; const m = up ? this.upMat : this.legMat; l.f.material = m; l.t.material = m; l.s.material = m; }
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
      // すねの先から、ふ節が幹に沿ってのびる
      ankle.lerpVectors(foot, knee, 0.34); ankle.z = foot.z + (knee.z - foot.z) * (0.16 + 0.18 * l.k);
      seg(l.f, hip, knee); seg(l.t, knee, ankle); seg(l.s, ankle, foot);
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
