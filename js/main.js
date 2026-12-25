import * as THREE from '../vendor/three.min.js';
import { TUNING as T } from './tuning.js';
import { Bout, FlickDetector } from './rules.js';
import { Beetle } from './beetle.js';
import { Stage, R, GROUND } from './scene.js';
import { audio } from './audio.js';
import { LANGS, detect, apply, t, meters, lang, plainTitle } from './i18n.js';

const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const touchOnly = !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
const lite = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('touch', touchOnly);
apply(detect());

let stage, me, foe, bout = null, screen = 'load', flight = null, resultAt = 0, best = 0, shareText = '', time = 0;
try { best = parseFloat(localStorage.getItem('kabuto.best')) || 0; } catch {}
const YM = -1.55; // 自分の位置。相手はここから間合いのぶん上

// ---- 画面 ----
function fitTitle() { // 長い題名は、はみ出さない大きさまで縮める
  const h = document.querySelector('h1'); h.style.fontSize = '';
  if (h.clientWidth && h.scrollWidth > h.clientWidth) h.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(h).fontSize) * h.clientWidth / h.scrollWidth) - 1}px`;
}
function show(name) {
  screen = name;
  for (const id of ['load', 'title', 'how', 'result']) $(id).hidden = id !== name;
  $('hud').hidden = name !== 'play';
  if (name === 'title') fitTitle();
}
let wordTimer;
function word(key, cls = '') {
  const w = $('word'); w.textContent = t(key); w.className = ''; void w.offsetWidth; w.className = 'on ' + cls;
  clearTimeout(wordTimer); wordTimer = setTimeout(() => { w.className = ''; }, 950);
}

// ---- 入力 ----
const input = { touching: false, y: 0, last: 0, key: false, keyFlick: 0, advance: 0, idle: 0 };
const flick = new FlickDetector();
const cv = $('view');
const now = () => performance.now() / 1000;
cv.addEventListener('pointerdown', (e) => {
  if (screen !== 'play' || input.touching || e.button > 0) return;
  audio.unlock();
  try { cv.setPointerCapture(e.pointerId); } catch {}
  input.id = e.pointerId; input.touching = true; input.last = input.y = e.clientY / innerHeight; flick.s = [];
  if (flight && bout?.state === 'over') flight.skip = true;
});
cv.addEventListener('pointermove', (e) => {
  if (!input.touching || e.pointerId !== input.id) return;
  input.y = e.clientY / innerHeight; flick.push(input.y, e.timeStamp / 1000);
});
const end = (e) => {
  if (e.pointerId !== input.id) return;
  // 指を離す直前のはじきも拾う
  if (bout?.state === 'grapple' && !input.keyFlick) input.keyFlick = flick.check();
  input.touching = false; input.id = null;
};
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', (e) => { flick.s = []; end(e); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (screen !== 'play') return;
  if (['ArrowUp', 'KeyW'].includes(e.code)) { input.key = true; e.preventDefault(); }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { if (bout.state === 'over') { if (flight) flight.skip = true; } else if (bout.state === 'grapple') input.keyFlick = 0.6; } }
  if (e.code === 'Escape') toTitle();
});
addEventListener('keyup', (e) => { if (['ArrowUp', 'KeyW'].includes(e.code)) input.key = false; });
addEventListener('blur', () => { input.key = false; input.touching = false; });

function readInput(dt) {
  let advance = 0;
  if (input.touching) { advance = (input.last - input.y) * T.approach.dragGain + (input.carry || 0); }
  input.last = input.y;
  const cap = T.approach.maxSpeed * dt;
  // 速くなぞったぶんは次のフレームへ持ちこす（取りこぼさない）
  input.carry = input.touching ? Math.max(-1, Math.min(2.6, advance - Math.max(-cap, Math.min(cap, advance)))) : 0;
  if (input.key) advance += T.approach.keySpeed * dt;
  let f = input.keyFlick; input.keyFlick = 0;
  if (!f && input.touching && bout.state === 'grapple') { if (now() - (flick.s.at(-1)?.[1] ?? 0) > 0.1) flick.s = []; f = flick.check(); }
  return { touching: input.touching || input.key || f > 0, advance, flick: f };
}

// ---- 勝負 ----
function placeAll(y0 = YM) {
  me.root.position.set(0, y0, R - 0.02); me.root.rotation.set(0, 0, 0);
  foe.root.position.set(0, y0 + bout.d, R - 0.02); foe.root.rotation.set(0, 0, Math.PI);
}
function reset() {
  bout = new Bout(); flight = null; input.touching = false; input.carry = 0; input.keyFlick = 0; input.idle = 0;
  for (const b of [me, foe]) { b.resetLegs(); Object.assign(b, { pitch: 0, headPitch: 0, open: 0, flail: 0, height: 0.44, roll: 0, walkAmt: 0 }); b.legs.forEach((l) => { l.k = 0; }); b.root.visible = true; }
  placeAll(); stage.roll = 0; stage.home(0); $('meter').hidden = true; $('word').className = '';
}
async function start() {
  if (start.busy) return; start.busy = true;
  await audio.unlock(); // 音が鳴る状態になってから始める
  audio.play('tap'); reset(); show('play'); start.busy = false;
}
function toTitle() { reset(); show('title'); }

const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch {} };
const footOf = (b, i) => b.legs[i].t.getWorldPosition(V(0, 0, 0));
function handle(e) {
  switch (e.type) {
    case 'insert': audio.play('clack', 0.9); buzz(12); stage.shake = 0.06; flick.reset(); input.carry = 0; break;
    case 'legUp': case 'legDown': {
      const b = e.who === 'opp' ? foe : me;
      b.setLeg(e.leg, e.type === 'legUp' ? 1 : 0);
      if (e.type === 'legUp') { audio.play('scratch', e.who === 'opp' ? 1 : 0.6, e.who === 'opp' ? 0.9 + bout.oppUp * 0.12 : 0.6); stage.burst(footOf(b, e.leg), 2, { color: '#8a6242', size: 0.12, speed: 1.4 }); buzz(8); }
      else audio.play('dull', 0.5, 1.5);
      break;
    }
    case 'telegraph': audio.play('ready', 0.8); break;
    case 'oppInsert': audio.play('clack', 0.9, 0.8); stage.shake = 0.1; buzz(20); word('letgo', 'warn'); input.carry = 0; break;
    case 'early': audio.play('dull'); word('early'); stage.shake = 0.08; break;
    case 'slip': audio.play('dull', 0.9, 1.3); audio.play('scratch'); word('slip'); foe.slide = 1; break;
    case 'held': audio.play('scratch', 0.8, 0.7); foe.dizzy = T.opponent.stun; break;
    case 'win': launch(foe, me, true); break;
    case 'lose': launch(me, foe, false); break;
  }
}

function launch(b, other, win) {
  const F = T.flight, m = win ? bout.result.distance : 3;
  const k = 0.72 + m * 0.075, q = b.root;
  flight = { b, win, t: 0, real: 0, v: V(-0.93, 0, 0.36).multiplyScalar(F.speedOut * k).setY(F.speedUp * k), phase: 'air', rot: 0, leaf: false, m };
  b.flail = 1; b.resetLegs(); other.resetLegs();
  flight.q0 = q.quaternion.clone(); flight.axis = V(1, 0.25, 0.1).normalize();
  audio.play('toss'); stage.shake = 0.22; buzz(win ? [30, 40, 60] : 80);
  stage.burst(q.position.clone().add(V(-0.3, 0, 0.6)), 10, { color: ['#8a6242', '#6d4a32'], size: 0.16, speed: 3.2 });
  if (win) { audio.play('ippon', 0.9); word('win', 'big'); const M = $('meter'); M.hidden = false; M.textContent = meters(0); }
  else { audio.play('lose'); }
}

function updateFlight(dt, real) {
  const f = flight, q = f.b.root, F = T.flight;
  f.real += real; f.t += dt;
  if (f.phase === 'air') {
    f.v.y -= F.gravity * dt; q.position.addScaledVector(f.v, dt);
    f.rot += F.spin * dt;
    q.quaternion.setFromAxisAngle(f.axis, f.win ? -f.rot : f.rot).multiply(f.q0);
    f.b.pitch *= 1 - Math.min(1, dt * 6); f.b.headPitch *= 1 - Math.min(1, dt * 6);
    if (f.real < F.slowmoTime) stage.follow(q.position, 8.2, 0.9, 3);
    else stage.follow(q.position, f.win ? 7.5 : 6.4, 2.2, 5);
    if (!f.win && !calm) stage.roll = Math.sin(Math.min(1, f.real / 2) * Math.PI) * 0.9;
    if (!f.leaf && q.position.y < -5.6) { f.leaf = true; audio.play('leaves', 0.9); stage.burst(q.position, 9, { color: ['#3f8f4a', '#5fa650', '#2f7a4c'], size: 0.55, speed: 2.4, up: 0.3 }); }
    if (f.win) $('meter').textContent = meters(f.m * Math.min(1, 1 - Math.pow(1 - Math.min(1, f.real / 2.1), 2)));
    if (q.position.y < GROUND + 0.55) {
      f.phase = 'down'; f.t = 0; q.position.y = GROUND + 0.62; f.qLand = q.quaternion.clone();
      f.qBack = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.5)); // あおむけ
      f.qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.12, 0, 0.5));
      audio.play('leaves', 1, 0.8); audio.play('dull', 0.5, 0.8); stage.shake = 0.12; stage.roll = 0;
      stage.burst(q.position, 12, { color: ['#8a6a3a', '#6b4a2b', '#a87c42'], size: 0.5, speed: 3, up: 0.9 });
      if (f.win) $('meter').textContent = meters(f.m);
    }
  } else {
    const s = (a, b) => { const x = Math.max(0, Math.min(1, (f.t - a) / (b - a))); return x * x * (3 - 2 * x); };
    if (f.t < 1.7) { // 落ち葉の上でじたばたして、起き上がる
      const r = s(0.95, 1.4);
      q.quaternion.slerpQuaternions(f.qLand, f.qBack, s(0, 0.18)).slerp(f.qUp, r);
      q.rotateY(Math.sin(f.t * 16) * 0.12 * (1 - r)); q.position.y = GROUND + 0.62 + Math.sin(r * Math.PI) * 0.7;
      f.b.flail = 1 - r; stage.follow(q.position, 8, 3.2, 4); stage.goalLook.y -= 1.5; // 結果の枠の上に虫が見える
      f.b.open = s(1.45, 1.7);
    } else { // 羽を開いて森へ帰る
      if (!f.fly) { f.fly = true; audio.play('wings', 0.8); }
      const u = f.t - 1.7; f.b.open = 1; f.b.flail = Math.min(0.6, u);
      q.position.x -= dt * u * 2.2; q.position.y += dt * (1.4 + u * 2.2); q.position.z -= dt * u * 2.2;
      q.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6, 0.3, 0.9)), Math.min(1, dt * 2.5));
      stage.goalLook.set(q.position.x, Math.min(q.position.y, GROUND + 5) - 1.5, q.position.z);
      if (q.position.y > GROUND + 16) q.visible = false;
    }
  }
  const done = f.phase === 'down' && (f.t > (f.win ? 1.9 : 1.7) || (f.skip && f.t > 0.1));
  if (screen === 'play' && (done || (f.skip && f.real > 1.4))) result();
  f.skip = false;
}

function result() {
  const r = bout.result;
  $('res').textContent = t(r.win ? 'win' : 'lose');
  $('dist').hidden = $('bestline').hidden = !r.win;
  if (r.win) {
    const rec = r.distance > best;
    if (rec) { best = r.distance; try { localStorage.setItem('kabuto.best', best); } catch {} }
    $('dist').textContent = meters(r.distance);
    $('bestline').textContent = rec ? t('newbest') : `${t('best')} ${meters(best)}`;
    $('bestline').className = rec ? 'rec' : '';
  }
  shareText = r.win ? t('shareWin').replace('{d}', meters(r.distance)) : t('shareLose');
  resultAt = now(); show('result');
  $('again').focus({ preventScroll: true });
}

async function share() {
  const url = `${location.origin}${location.pathname}?lang=${lang()}`, text = `${shareText} ${plainTitle()}`;
  if (navigator.share) {
    try { await navigator.share({ title: plainTitle(), text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); }
  catch {
    const a = document.createElement('textarea'); a.value = `${text}\n${url}`; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
  }
  const b = $('toast'); b.textContent = t('copied'); b.className = 'on'; setTimeout(() => { b.className = ''; }, 1600);
}

function updateBout(dt) {
  const inp = readInput(dt), d0 = bout.d;
  bout.update(dt, inp);
  for (const e of bout.events.splice(0)) handle(e);
  if (bout.state === 'over') return;
  const S = bout.state, lerp = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
  if (S === 'approach' || S === 'stagger') { me.resetIf = 0; for (let i = 0; i < 6; i++) { if (me.legs[i].up) me.setLeg(i, 0); if (foe.legs[i].up) foe.setLeg(i, 0); } }
  me.shownD = lerp(me.shownD ?? bout.d, bout.d, S === 'approach' ? 30 : 14);
  // 間合いが詰まるほど二匹を画面の中央へ寄せる
  const y = YM + (T.approach.start - me.shownD) * 0.35;
  me.root.position.y = y; foe.root.position.y = y + me.shownD;
  const moved = Math.abs(bout.d - d0);
  for (const b of [me, foe]) { b.walkAmt = lerp(b.walkAmt || 0, moved > 0.001 && S === 'approach' && b === me ? 1 : 0, 12); }
  me.walk += moved * 2.4;
  const tr = Math.sin(time * 38);
  let mp = 0, mh = 0, fp = 0, fh = 0, mH = 0.44, fH = 0.44, roll = 0;
  if (S === 'grapple') {
    const n = bout.oppUp, o = bout.ownUp;
    const strain = Math.min(1, bout.t / 1.4);
    fp = 0.1 + strain * 0.12 + n * 0.115 + tr * 0.008 * n; fH = 0.5 + n * 0.035;
    mp = -0.05 + strain * 0.1 + o * 0.13 + tr * 0.012 * (1 + o); mh = -0.3 + strain * 0.42; fh = 0.2; roll = Math.sin(time * 9) * 0.03 * n;
  } else if (S === 'defend') {
    const o = bout.ownUp; mp = 0.12 + o * 0.17 + tr * 0.012; mh = 0.25; fh = -0.1 + Math.min(0.3, bout.t * 0.3); fp = 0.05; mH = 0.46; if (!inp.touching) { mp = 0.08 + tr * 0.01; mH = 0.36; }
  } else if (S === 'stagger') { mp = 0.28 * Math.max(0, 1 - bout.t * 2); mh = 0.35; if (bout.tele >= 0) { fh = 0.55; fp = -0.05; } }
  else {
    if (bout.tele >= 0) { fh = 0.55; fp = -0.08; foe.root.position.y -= 0.12 * Math.sin(Math.min(1, bout.tele / T.opponent.telegraph) * 3); }
    else if (bout.stun > 0) { fp = 0.2; fh = 0.3 + Math.sin(time * 12) * 0.18; }
    else if (bout.near) fh = 0.12 + Math.sin(time * 3) * 0.05;
    else fh = -0.12 + Math.sin(time * 7) * 0.05; // 樹液をなめる
    mh = inp.touching ? -0.22 : 0.05; if (!inp.touching) mH = 0.4;
  }
  foe.slide = lerp(foe.slide || 0, 0, 3); foe.root.position.x = foe.slide * 0.35; foe.root.rotation.z = Math.PI + foe.slide * 0.35; foe.root.position.y -= foe.slide * 0.3;
  me.pitch = lerp(me.pitch, mp, 13); me.headPitch = lerp(me.headPitch, mh, 14); me.height = lerp(me.height, mH, 10);
  foe.pitch = lerp(foe.pitch, fp, 12); foe.headPitch = lerp(foe.headPitch, fh, 14); foe.height = lerp(foe.height, fH, 10); foe.roll = lerp(foe.roll, roll, 10);
  if (S === 'grapple' || S === 'defend') { stage.duel(); } else stage.home(0);
  input.idle = S === 'approach' && !inp.touching ? input.idle + dt : 0;
  $('cue').classList.toggle('on', input.idle > 1.2 && bout.stun <= 0);
}

// ---- 毎フレーム ----
let last = 0, slowAvg = 14, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const gap = ms - last;
  // 勝負の外では半分の回数だけ描き、発熱と電池を抑える
  if (lite && screen !== 'play' && gap < 30) return;
  last = ms;
  const real = Math.min(0.05, gap / 1000); time += real;
  if (screen === 'how' && lite) return;
  if (screen === 'play' && gap < 200) {
    slowAvg += (gap - slowAvg) * 0.03;
    if (++frames > 60 && slowAvg > T.quality.slowFrameMs) { stage.lowerQuality(); frames = 0; slowAvg = 14; }
  }
  let dt = real;
  if (bout.state === 'over' && flight) {
    if (flight.real < T.flight.slowmoTime) dt *= T.flight.slowmo;
    updateFlight(dt, real);
  } else if (screen === 'play') updateBout(dt);
  else { foe.headPitch = -0.12 + Math.sin(time * 7) * 0.05; me.headPitch = Math.sin(time * 1.3) * 0.1; }
  $('cue').classList.toggle('on', screen === 'play' && bout.state === 'approach' && input.idle > 1.2 && bout.stun <= 0);
  me.update(dt); foe.update(dt);
  stage.update(dt, real, time); stage.render();
}

// ---- 起動 ----
function buildLang() {
  const s = $('lang');
  for (const [k, v] of Object.entries(LANGS)) { const o = document.createElement('option'); o.value = k; o.textContent = v.name; o.lang = k; s.append(o); }
  s.value = lang(); s.onchange = () => { apply(s.value, true); fitTitle(); };
}
const showMute = () => { for (const b of document.querySelectorAll('.mute')) { b.classList.toggle('off', audio.muted); b.setAttribute('aria-pressed', String(!audio.muted)); } };
async function boot() {
  buildLang(); showMute(); show('load');
  const bar = (v) => { $('bar').style.transform = `scaleX(${v})`; };
  const wait = () => new Promise((r) => setTimeout(r));
  stage = new Stage(cv, lite); bar(0.2); await wait();
  me = new Beetle({ color: '#a8482a', player: true, lite }); foe = new Beetle({ color: '#6a3a38', player: false, lite });
  stage.scene.add(me.root, foe.root); reset();
  foe.wings.forEach((w) => { w.visible = true; }); foe.setLeg(0, 1); me.setLeg(0, 1); // 途中で引っかからないよう、全素材を先に準備
  stage.update(0, 1, 0); stage.renderer.compile(stage.scene, stage.camera); stage.render(); reset(); bar(0.4);
  await audio.load((p) => bar(0.4 + p * 0.6));
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  addEventListener('resize', () => { stage.resize(); fitTitle(); });
  $('play').onclick = start; $('again').onclick = () => { if (now() - resultAt > 0.35) start(); };
  $('howbtn').onclick = () => { audio.unlock(); show('how'); $('how').scrollTop = 0; };
  $('back').onclick = () => show('title');
  $('home').onclick = toTitle; $('exit').onclick = toTitle; $('share').onclick = share;
  for (const b of document.querySelectorAll('.mute')) b.onclick = () => { audio.unlock(); audio.toggle(); showMute(); };
  document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); input.touching = false; input.key = false; });
  if (new URLSearchParams(location.search).has('debug')) window.kabuto = { get bout() { return bout; }, get flight() { return flight; }, get screen() { return screen; }, stage, me, foe, input, start, reset, T };
  show('title'); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loadtext').textContent = 'WebGL error'; });
