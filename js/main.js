import * as THREE from '../vendor/three.min.js';
import { TUNING as T } from './tuning.js';
import { Bout, FlickDetector, FoeQueue, dayKey, dailyFoe, isNextDay, seeded } from './rules.js';
import { Beetle } from './beetle.js';
import { Stage, R, GROUND } from './scene.js';
import { audio } from './audio.js';
import { Ads } from './ads.js';
import { makeCard } from './card.js';
import { LANGS, detect, apply, t, meters, lang, plainTitle, shortDate } from './i18n.js';

const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// アプリ（Capacitor）で動いているか
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const plugin = (name) => (NATIVE ? window.Capacitor.Plugins?.[name] : null);
const touchOnly = NATIVE || !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
const lite = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const query = new URLSearchParams(location.search);
// 弱そうな端末は、最初から軽い画質で始める。前に下げた端末は、その1段上から試す
const Q = T.quality;
let level = lite ? ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 ? Q.weak : Q.mobile) : Q.desktop;
try { level = Math.max(level, Math.min(Q.steps.length - 1, (parseInt(localStorage.getItem('kabuto.quality'), 10) || 0) - 1)); } catch {}
if (query.has('quality')) level = Math.max(0, Math.min(Q.steps.length - 1, +query.get('quality') || 0));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('touch', touchOnly);
document.documentElement.classList.toggle('native', NATIVE);
apply(detect());

let stage, me, foe, foes, bout = null, screen = 'load', flight = null, resultAt = 0, best = 0, shareText = '', time = 0;
let run = null;      // いまの勝ち抜き { wins, far, queue }
let between = null;  // 次の相手が来るまでの間
let bestFar = 0;     // これまでの最長(m)
let card = null;     // シェア用の画像
let leaving = [];    // 起き上がって帰っていく、投げられた相手
try { best = parseInt(localStorage.getItem('kabuto.streak'), 10) || 0; bestFar = parseFloat(localStorage.getItem('kabuto.best')) || 0; } catch {}
// ---- 今日の一番：1日1回。{ d: 日付, m: 飛距離(負けは0), done: 決着したか, days: 連続日数 } ----
let daily = null;
try { daily = JSON.parse(localStorage.getItem('kabuto.daily')); } catch {}
const saveDaily = () => { try { localStorage.setItem('kabuto.daily', JSON.stringify(daily)); } catch {} };
const playedToday = () => daily?.d === dayKey();
function useDaily() { // 組んだ瞬間に、その日の1回を使ったことにする（読み込み直してのやり直しを防ぐ）
  const d = run.daily.key; if (daily?.d === d) return;
  daily = { d, m: 0, done: false, days: daily && isNextDay(daily.d, d) ? daily.days + 1 : 1 }; saveDaily();
}
const score = () => (!daily.done ? '–' : daily.m ? meters(daily.m) : t('lose'));
const showPolicy = () => { $('policy').href = lang() === 'ja' ? 'https://techgym.jp/privacy-policy/' : 'https://techgym.jp/privacy-policy-en/'; };
function showDaily() { $('daily').textContent = playedToday() ? `${t('daily')}  ${score()}` : t('daily'); }
const YM = -1.55; // 自分の位置。相手はここから間合いのぶん上

// ---- 画面 ----
function fitTitle() { // 長い題名は、はみ出さない大きさまで縮める
  const h = document.querySelector('h1'); h.style.fontSize = '';
  if (h.clientWidth && h.scrollWidth > h.clientWidth) h.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(h).fontSize) * h.clientWidth / h.scrollWidth) - 1}px`;
}
function show(name) {
  screen = name;
  for (const id of ['load', 'title', 'how', 'pause', 'offer', 'result']) $(id).hidden = id !== name;
  $('hud').hidden = name !== 'play';
  Ads.setBanner(['title', 'how', 'pause', 'result'].includes(name)); // 勝負の最中は出さない
  if (name === 'title') { fitTitle(); showDaily(); showPolicy(); }
}
let wordTimer;
function word(key, cls = '', sub = '') {
  const w = $('word'); w.textContent = t(key);
  if (sub) { const s = document.createElement('small'); s.dir = 'ltr'; s.textContent = sub; w.append(s); }
  w.className = ''; void w.offsetWidth; w.className = 'on ' + cls;
  w.style.fontSize = ''; if (w.scrollWidth > w.clientWidth) w.style.fontSize = Math.floor(parseFloat(getComputedStyle(w).fontSize) * w.clientWidth / w.scrollWidth) + 'px'; // 端末の書体で幅が変わるので、はみ出す分だけ縮める
  clearTimeout(wordTimer); wordTimer = setTimeout(() => { w.className = ''; }, cls === 'close' ? T.close.shown : 950);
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
  if (flight && bout?.state === 'over' && flight.real > 0.9) flight.fast = true;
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
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { if (bout.state === 'over') { if (flight?.real > 0.9) flight.fast = true; } else if (bout.state === 'grapple') input.keyFlick = 0.6; } }
  if (e.code === 'Escape') pause();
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
  if (!f && input.touching && bout.state === 'grapple') { if (now() - (flick.s[flick.s.length - 1]?.[1] ?? 0) > 0.1) flick.s = []; f = flick.check(); }
  return { touching: input.touching || input.key || f > 0, advance, flick: f };
}

// ---- 勝負 ----
function placeAll(y0 = YM) {
  me.root.position.set(0, y0, R - 0.02); me.root.rotation.set(0, 0, 0);
  foe.root.position.set(0, y0 + bout.d, R - 0.02); foe.root.rotation.set(0, 0, Math.PI);
}
function setFoe(kind, seed = Math.floor(Math.random() * 2 ** 31)) {
  foe = foes[kind]; leaving = leaving.filter((f) => f.b !== foe);
  foe.clean(); foe.root.visible = true;
  const D = run.daily;
  bout = D ? new Bout(T.foes[kind], D.level, seeded(D.seed), D.seed) : new Bout(T.foes[kind], run.wins, seeded(seed), seed);
  run.seed = D ? D.seed : seed; // やり直しでは、同じ相手・同じ乱数を使う
}
function clearInput() { input.carry = 0; input.keyFlick = 0; input.idle = 0; input.last = input.y; flick.reset(); }
function count() { $('count').textContent = run.daily ? t('daily') : run.wins ? t('streak').replace('{n}', run.wins) : ''; }
function reset(kind, today = null) {
  run = { daily: today, retries: 0, wins: 0, far: 0, photos: [], queue: new FoeQueue() };
  flight = between = null; leaving = []; input.touching = false; clearInput();
  for (const b of Object.values(foes)) b.root.visible = false;
  me.clean(); me.root.visible = true; me.shownD = T.approach.start;
  setFoe(today?.kind || kind || run.queue.next()); placeAll(); count();
  stage.roll = 0; stage.home(0); $('meter').hidden = true; $('word').className = '';
  for (const b of stage.branches) b.visible = false;
}
// 投げた相手を見送りながら、樹液をなめ、次の相手を迎える
function nextFoe() {
  leaving.push(flight); flight = null;
  setFoe(run.queue.next()); foe.root.visible = false;
  between = { t: 0, y: me.root.position.y, named: false };
  $('meter').hidden = true; stage.home(0); stage.ease = 3.2; clearInput();
}
function updateBetween(dt) {
  const B = T.between, u = between.t += dt, s = (a, b) => { const x = Math.max(0, Math.min(1, (u - a) / (b - a))); return x * x * (3 - 2 * x); };
  const up = s(0, 0.45) * (1 - s(B.lick, B.arrive - 0.1)), base = between.y + (YM - between.y) * s(0.3, B.arrive);
  me.root.position.set(up * 0.35, base + up * 1.9, R - 0.02 - up * 0.02); me.root.rotation.z = -0.3 * up;
  me.walk += dt * 2.6; me.walkAmt = u < 0.45 || u > B.lick ? 1 : 0;
  me.pitch *= 1 - Math.min(1, dt * 8); me.height += (0.44 - me.height) * Math.min(1, dt * 8);
  me.headPitch = u > 0.4 && u < B.lick ? -0.16 + Math.sin(u * 16) * 0.07 : 0;
  if (u > 0.4 && !between.sip) { between.sip = true; audio.play('sip', 0.8); }
  const k = s(B.lick * 0.6, B.arrive);
  foe.root.visible = u > B.lick * 0.6;
  foe.root.position.set(0, YM + T.approach.start + (1 - k) * 5, R - 0.02); foe.root.rotation.set(0, 0, Math.PI);
  foe.walk += dt * 2.6; foe.walkAmt = k < 0.98 ? 1 : 0;
  if (u > B.lick && !between.named) { between.named = true; word(foe.kind); }
  input.last = input.y; input.carry = 0; input.keyFlick = 0; flick.reset();
  if (u >= B.arrive) { between = null; me.shownD = bout.d; me.root.rotation.z = 0; me.root.position.x = 0; }
}
// 画面を移る操作。アプリでは、手引きのとおり毎回ここで全画面広告をはさむ（Web 版では何も起きない）
let moving = false;
async function move(go) {
  if (moving) return; moving = true;
  try { await Ads.showInterstitial(); await go(); } finally { moving = false; }
}
const start = (today) => move(async () => {
  await audio.unlock(); // 音が鳴る状態になってから始める
  audio.play('tap'); reset(null, today); show('play'); word(foe.kind);
});
const toTitle = () => move(() => { audio.pause(false); reset('big'); show('title'); });
function pause() {
  if (screen !== 'play') return;
  input.touching = input.key = false; audio.pause(true); show('pause');
}
const resume = () => move(async () => { await audio.unlock(); clearInput(); show('play'); });

// ---- やり直し（アプリだけ）。広告を最後まで見ると、同じ相手・同じ条件でもう一度戦える ----
const canRetry = () => !run.daily && run.retries < T.retry.max && Ads.canReward;
let offerTimer;
function offer() {
  show('offer'); $('retry').disabled = $('giveup').disabled = false;
  const bar = $('offerbar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = `drain ${T.retry.seconds}s linear forwards`;
  clearTimeout(offerTimer); offerTimer = setTimeout(result, T.retry.seconds * 1000);
}
async function acceptOffer() {
  clearTimeout(offerTimer); $('offerbar').style.animation = 'none'; $('retry').disabled = $('giveup').disabled = true;
  if (await Ads.showRewarded() !== 'rewarded') return result();
  await audio.unlock();
  run.retries++; flight = null; clearInput(); if (!run.wins) run.photos = [];
  me.clean(); me.root.visible = true; me.shownD = T.approach.start; setFoe(foe.kind, run.seed); placeAll();
  stage.roll = 0; stage.home(0, true); $('meter').hidden = true; show('play'); word(foe.kind);
}
function startDaily() {
  const key = dayKey();
  if (playedToday()) { run = { daily: { key, ...dailyFoe(key) }, wins: 0, far: daily.m, photos: run.daily?.key === key ? run.photos : [] }; audio.unlock(); result(); }
  else start({ key, ...dailyFoe(key) });
}
const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch {} };
const footOf = (b, i) => b.legs[i].t.getWorldPosition(V(0, 0, 0));
function handle(e) {
  if (run.daily && ['insert', 'oppInsert'].includes(e.type)) useDaily();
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
    case 'blocked': audio.play('clack', 0.9, 1.25); audio.play('dull', 0.5); buzz(15); word('blocked'); stage.shake = 0.07; input.carry = 0; break;
    case 'early': audio.play('dull'); word('early'); stage.shake = 0.08; break;
    case 'slip': audio.play('dull', 0.9, 1.3); audio.play('scratch'); word('slip'); foe.slide = 1; break;
    case 'held': audio.play('scratch', 0.8, 0.7); foe.dizzy = T.opponent.stun; break;
    case 'win': launch(foe, me, true); break;
    case 'lose': launch(me, foe, false); break;
  }
}

const bounce = (v) => { v.y = T.flight.bounceUp; v.x *= T.flight.bounceKeep; v.z *= T.flight.bounceKeep; };
function placeBranches(p0, v0) { // 同じ計算を先に回し、当たる場所へ枝を置く
  const F = T.flight, p = p0.clone(), v = v0.clone(), h = 1 / 120;
  F.branches.forEach((y, i) => {
    while (p.y > y || v.y > 0) { v.y -= F.gravity * h; p.addScaledVector(v, h); }
    const b = stage.branches[i]; b.position.copy(p).y -= 0.55; b.rotation.y = i ? 0.35 : 0; b.swing = 9; b.visible = true;
    bounce(v);
  });
}
// 連続写真を1枚たのむ。次に描いた直後に写る
function shoot(f, name) { if (f.keep && !f.due.includes(name)) { f.due.push(name); f.want = true; } }
function launch(b, other, win) {
  if (run.daily) { daily.done = true; daily.m = win ? bout.result.distance : 0; saveDaily(); }
  const F = T.flight, m = win ? bout.result.distance : 3;
  const k = F.reach[0] + m * F.reach[1], q = b.root;
  flight = { b, win, close: win && bout.result.close, t: 0, real: 0, v: V(-0.93, 0, 0.36).multiplyScalar(F.speedOut * k).setY(F.speedUp * (0.75 + k * 0.25)), phase: 'air', rot: 0, hits: 0, m, photos: [], due: [],
    keep: run.daily ? true : win ? bout.result.distance > run.far : !run.wins };
  if (flight.keep) run.photos = flight.photos;
  placeBranches(q.position, flight.v);
  b.flail = 1; b.resetLegs(); other.resetLegs();
  flight.q0 = q.quaternion.clone(); flight.axis = V(1, 0.25, 0.1).normalize();
  audio.play('toss'); stage.shake = 0.22; buzz(win ? [30, 40, 60] : 80);
  stage.burst(q.position.clone().add(V(-0.3, 0, 0.6)), 10, { color: ['#8a6242', '#6d4a32'], size: 0.16, speed: 3.2 });
  if (win) { run.wins++; run.far = Math.max(run.far, bout.result.distance); count(); audio.play('ippon', 0.9);
    if (flight.close) { // 粘って投げた。長いスローと、伸びた距離を見せる
      word('close', 'close', `+${meters(bout.result.bonus)}`); audio.play('ippon', 0.5, 1.5); stage.shake = 0.32; buzz([20, 30, 20, 30, 120]);
      const e = $('edge'); e.className = ''; void e.offsetWidth; e.className = 'on';
    } else word('win', 'big');
    const M = $('meter'); M.hidden = false; M.textContent = meters(0); }
  else { audio.play('lose'); }
}

// watch: カメラと飛距離の表示が追っているか。帰っていく相手は false
function updateFlight(f, dt, real, watch) {
  const cam = (...a) => { if (watch) stage.follow(...a); };
  const q = f.b.root, F = T.flight;
  f.real += real; f.t += dt;
  if (f.phase === 'air') {
    f.v.y -= F.gravity * dt; q.position.addScaledVector(f.v, dt);
    f.rot += F.spin * dt;
    q.quaternion.setFromAxisAngle(f.axis, f.win ? -f.rot : f.rot).multiply(f.q0);
    f.b.pitch *= 1 - Math.min(1, dt * 6); f.b.headPitch *= 1 - Math.min(1, dt * 6);
    if (f.real < (f.close ? T.close : F).slowmoTime) cam(q.position, f.close ? 6.6 : 8.2, 0.9, 3);
    else cam(q.position, f.win ? 7.5 : 6.4, 2.2, 5);
    if (!f.win && !calm) stage.roll = Math.sin(Math.min(1, f.real / 2) * Math.PI) * 0.9;
    if (f.real > F.shots.toss) shoot(f, 'toss');
    if (f.real > F.shots.spin) shoot(f, 'spin');
    if (f.hits < F.branches.length && f.v.y < 0 && q.position.y < F.branches[f.hits]) {
      stage.hitBranch(f.hits++); bounce(f.v); f.hitAt = f.t;
      f.axis.set(1, f.hits === 1 ? -0.7 : 0.6, 0.35).normalize(); f.q0 = q.quaternion.clone(); f.rot = 0; // 回り方が変わる
      audio.play('leaves', 1, 0.9 + f.hits * 0.12); audio.play('dull', 0.35, 1.2); stage.shake = 0.12; buzz(15);
      stage.burst(q.position, 11, { color: ['#3f8f4a', '#5fa650', '#2f7a4c'], size: 0.6, speed: 3.2, up: 0.5 });
    }
    if (f.hits === 1 && f.t > f.hitAt + F.shots.branch) shoot(f, 'branch');
    if (f.win) $('meter').textContent = meters(f.m * Math.min(1, 1 - Math.pow(1 - Math.min(1, f.real / 3.6), 2)));
    if (q.position.y < GROUND + 0.55) {
      f.phase = 'down'; f.t = 0; q.position.y = GROUND + 0.62; f.qLand = q.quaternion.clone();
      f.qBack = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.5)); // あおむけ
      f.qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.12, 0, 0.5));
      audio.play('leaves', 1, 0.8); audio.play('dull', 0.5, 0.8); stage.shake = 0.12; stage.roll = 0;
      stage.burst(q.position, 12, { color: ['#8a6a3a', '#6b4a2b', '#a87c42'], size: 0.5, speed: 3, up: 0.9 });
      if (f.win) {
        const M = $('meter'); M.textContent = meters(f.m); M.classList.remove('land'); void M.offsetWidth; M.classList.add('land');
        if (f.m > bestFar) { if (bestFar) word('newbest'); bestFar = f.m; try { localStorage.setItem('kabuto.best', bestFar); } catch {} }
      }
    }
  } else {
    const s = (a, b) => { const x = Math.max(0, Math.min(1, (f.t - a) / (b - a))); return x * x * (3 - 2 * x); };
    if (f.t > F.shots.land) shoot(f, 'land');
    if (f.t < 1.7) { // 落ち葉の上でじたばたして、起き上がる
      const r = s(0.95, 1.4);
      q.quaternion.slerpQuaternions(f.qLand, f.qBack, s(0, 0.18)).slerp(f.qUp, r);
      q.rotateY(Math.sin(f.t * 16) * 0.12 * (1 - r)); q.position.y = GROUND + 0.62 + s(0, 0.2) * (1 - r) * 0.42 + Math.sin(r * Math.PI) * 0.7;
      f.b.flail = 1 - r; f.b.belly = s(0, 0.2) * (1 - r); cam(q.position, 8, 3.2, 4); if (watch) stage.goalLook.y -= f.win && !run.daily ? 0 : 1.5; // 結果の枠の上に虫が見える
      f.b.open = s(1.45, 1.7);
    } else { // 羽を開いて森へ帰る
      if (!f.fly) { f.fly = true; audio.play('wings', 0.8); }
      const u = f.t - 1.7; f.b.open = 1; f.b.flail = Math.min(0.6, u);
      q.position.x -= dt * u * 2.2; q.position.y += dt * (1.4 + u * 2.2); q.position.z -= dt * u * 2.2;
      q.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6, 0.3, 0.9)), Math.min(1, dt * 2.5));
      if (watch) stage.goalLook.set(q.position.x, Math.min(q.position.y, GROUND + 5) - 1.5, q.position.z);
      if (q.position.y > GROUND + 24) q.visible = false;
    }
  }
  if (!watch || screen !== 'play') return;
  if (f.win && !run.daily) { if (f.phase === 'down' && f.t > T.between.flyShown) nextFoe(); }
  else if (f.phase === 'down' && f.t > 1.7) { if (!f.win && canRetry()) offer(); else result(); }
}

// 今日の一番の結果
function dailyResult() {
  const D = run.daily, m = daily.m, head = `${t('daily')} ${shortDate(D.key)}`;
  $('res').textContent = head;
  $('total').textContent = score();
  $('far').textContent = t(D.kind); $('far').hidden = false;
  $('bestline').textContent = t('days').replace('{n}', daily.days); $('bestline').className = 'rec'; $('bestline').hidden = daily.days < 2;
  shareText = `${head} / ${t(D.kind)} / ${score()}`;
  return { big: m ? meters(m) : t('lose'), small: `${t('daily')} ${shortDate(D.key)}` };
}
let tick;
function countdown() { // 次の相手（端末の日付が変わるとき）まで
  clearInterval(tick); $('next').hidden = !run.daily; if (!run.daily) return;
  const draw = () => {
    if (screen !== 'result') return clearInterval(tick);
    const n = new Date(), s = Math.max(0, Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 1000)), p = (x) => String(x).padStart(2, '0');
    $('nexttime').textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  };
  draw(); tick = setInterval(draw, 1000);
}
function result() {
  const D = run.daily, words = D ? dailyResult() : runResult();
  const strip = $('photos'); strip.replaceChildren(...run.photos); strip.hidden = !run.photos.length;
  strip.setAttribute('aria-label', $('total').textContent);
  card = null; const mine = run;
  makeCard(run.photos, { title: plainTitle(), ...words, family: getComputedStyle($('total')).fontFamily, titleFamily: getComputedStyle(document.querySelector('h1')).fontFamily })
    .then((f) => { if (run === mine) card = f; }).catch((e) => console.warn(e));
  $('panel').classList.toggle('daily', !!D); $('again').hidden = !!D;
  resultAt = now(); show('result'); countdown();
  $(D ? 'share' : 'again').focus({ preventScroll: true });
}
function runResult() {
  const n = run.wins, rec = n > best;
  if (rec) { best = n; try { localStorage.setItem('kabuto.streak', String(best)); } catch {} }
  const streak = t('streak').replace('{n}', n), redo = run.retries ? t('retries').replace('{n}', run.retries) : '', far = `${t('far')} ${meters(run.far)}`;
  $('res').textContent = t('lose');
  $('total').textContent = streak;
  const notes = [n && far, redo].filter(Boolean).join(' / ');
  $('far').textContent = notes; $('far').hidden = !notes;
  $('bestline').textContent = rec ? t('newbest') : `${t('best')}: ${t('streak').replace('{n}', best)}`;
  $('bestline').className = rec ? 'rec' : ''; $('bestline').hidden = !best;
  shareText = n ? `${streak} / ${notes}` : [t('shareLose'), redo].filter(Boolean).join(' ');
  return { big: n ? streak : t('lose'), small: n ? far : '' };
}

async function share() {
  const url = `${NATIVE ? 'https://techgymjp.github.io/kabuto/' : location.origin + location.pathname}?lang=${lang()}`, text = `${shareText} ${plainTitle()} #techgym`;
  if (NATIVE) { // アプリでは Android の共有メニューを出す
    const Share = plugin('Share'), Files = plugin('Filesystem');
    try {
      let files;
      if (card && Files) {
        const data = await new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = ng; r.readAsDataURL(card); });
        files = [(await Files.writeFile({ path: card.name, data, directory: 'CACHE' })).uri];
      }
      await Share.share(files ? { text: `${text}\n${url}`, files, dialogTitle: t('share') } : { text, url, dialogTitle: t('share') });
    } catch {} // 閉じただけのときもここへ来る
    return;
  }
  const files = card ? [card] : [];
  if (navigator.share) {
    const withPhoto = files.length && navigator.canShare?.({ files });
    // 画像つきのとき、リンクを落とすアプリがあるので、文の中にも入れる
    try { await navigator.share(withPhoto ? { files, text: `${text}\n${url}` } : { title: plainTitle(), text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (card) { // シェア機能のないパソコンでは、画像を保存して文をコピーする
    const a = document.createElement('a'); a.href = URL.createObjectURL(card); a.download = card.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); }
  catch {
    const a = document.createElement('textarea'); a.value = `${text}\n${url}`; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
  }
  const b = $('toast'); b.textContent = t(card ? 'saved' : 'copied'); b.className = 'on'; setTimeout(() => { b.className = ''; }, 1600);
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
  // クワガタは、仕掛ける直前とすきのあいだだけ、大あごが開く
  foe.jaw = lerp(foe.jaw, S === 'grapple' ? 0.75 : S === 'defend' ? 0.1 : bout.tele >= 0 ? 1.15 : bout.stun > 0 ? 0.9 : 0, 16);
  let mp = 0, mh = 0, fp = 0, fh = 0, mH = 0.44, fH = 0.44, roll = 0;
  if (S === 'grapple') {
    const n = bout.oppUp, o = bout.ownUp;
    const strain = Math.min(1, bout.t / 1.4);
    fp = 0.1 + strain * 0.12 + n * 0.115 + tr * 0.008 * n; fH = 0.5 + n * 0.035;
    mp = -0.05 + strain * 0.1 + o * 0.13 + tr * 0.012 * (1 + o); mh = -0.3 + strain * 0.42; fh = 0.2; roll = Math.sin(time * 9) * 0.02 * n + bout.opp.reduce((a, u, i) => a + (u ? (i % 2 ? -1 : 1) : 0), 0) * 0.13; // 足が浮いた側が持ち上がる
  } else if (S === 'defend') {
    const o = bout.ownUp; mp = 0.12 + o * 0.17 + tr * 0.012; mh = 0.25; fh = -0.1 + Math.min(0.3, bout.t * 0.3); fp = 0.05; mH = 0.46; if (!inp.touching) { mp = 0.08 + tr * 0.01; mH = 0.36; }
  } else if (S === 'stagger') { mp = 0.28 * Math.max(0, 1 - bout.t * 2); mh = 0.35; if (bout.tele >= 0) { fh = 0.55; fp = -0.05; } }
  else {
    if (bout.tele >= 0) { fh = 0.55; fp = -0.08; foe.root.position.y -= 0.12 * Math.sin(Math.min(1, bout.tele / bout.foe.telegraph) * 3); }
    else if (bout.stun > 0) { fp = 0.2; fh = 0.3 + Math.sin(time * 12) * 0.18; }
    else if (bout.near) fh = 0.12 + Math.sin(time * 3) * 0.05;
    else fh = -0.12 + Math.sin(time * 7) * 0.05; // 樹液をなめる
    mh = inp.touching ? -0.22 : 0.05; if (!inp.touching) mH = 0.4;
  }
  foe.slide = lerp(foe.slide || 0, 0, 3); foe.root.position.x = foe.slide * 0.35; foe.root.rotation.z = Math.PI + foe.slide * 0.35; foe.root.position.y -= foe.slide * 0.3;
  me.pitch = lerp(me.pitch, mp, 13); me.headPitch = lerp(me.headPitch, mh, 14); me.height = lerp(me.height, mH, 10);
  foe.pitch = lerp(foe.pitch, fp, 12); foe.headPitch = lerp(foe.headPitch, fh, 14); foe.height = lerp(foe.height, fH, 10); foe.roll = lerp(foe.roll, roll, 10);
  if (S === 'grapple' || S === 'defend') { stage.duel(bout.foe.scale); } else stage.home(0);
  input.idle = S === 'approach' && !inp.touching ? input.idle + dt : 0;
  $('cue').classList.toggle('on', input.idle > 1.2 && bout.stun <= 0);
}

// ---- 毎フレーム ----
let last = 0, slowAvg = 14, frames = 0, probe = null, settled = false;
// 重ければ画質を1段ずつ下げる。いちばん下でも速くならないなら（省電力で30コマ固定など）元に戻す
function watchSpeed(gap) {
  if (settled) return;
  slowAvg += (gap - slowAvg) * 0.04;
  if (++frames < 70) return;
  frames = 0;
  if (slowAvg > Q.slowFrameMs) {
    probe ??= { ms: slowAvg, level: stage.level };
    if (!stage.lowerQuality()) { settled = true; if (slowAvg > probe.ms * 0.88) stage.setQuality(probe.level); else keepQuality(); }
  } else if (probe) { settled = true; keepQuality(); }
}
const keepQuality = () => { try { localStorage.setItem('kabuto.quality', stage.level); } catch {} };
function frame(ms) {
  requestAnimationFrame(frame);
  const gap = ms - last;
  // 勝負の外では半分の回数だけ描き、発熱と電池を抑える
  if (lite && screen !== 'play' && gap < 30) return;
  last = ms;
  const real = Math.min(0.05, gap / 1000); time += real;
  if (screen === 'pause' || (screen === 'how' && lite)) return;
  if (screen === 'play' && gap < 200) {
    watchSpeed(gap);
  }
  let dt = real; const shotOf = flight; // この回の終わりに写真を撮る相手
  if (bout.state === 'over' && flight) {
    const slow = flight.close ? T.close : T.flight;
    if (flight.real < slow.slowmoTime) dt *= slow.slowmo;
    const x = flight.fast ? T.flight.fast : 1; dt *= x;
    updateFlight(flight, dt, real * x, true);
  } else if (between && screen === 'play') updateBetween(dt);
  else if (screen === 'play') updateBout(dt);
  else { foe.headPitch = -0.12 + Math.sin(time * 7) * 0.05; me.headPitch = Math.sin(time * 1.3) * 0.1; }
  for (const f of leaving) updateFlight(f, dt, real, false);
  leaving = leaving.filter((f) => f.b.root.visible);
  $('cue').classList.toggle('on', screen === 'play' && !between && bout.state === 'approach' && input.idle > 1.2 && bout.stun <= 0);
  me.update(dt); for (const b of Object.values(foes)) if (b.root.visible) b.update(dt);
  stage.update(dt, real, time); stage.render();
  if (shotOf?.want) {
    shotOf.want = false;
    const at = shotOf.b.root.position.clone(); if (shotOf.photos.length === 0) at.y -= 0.8; // 1枚目は二匹とも入れる
    shotOf.photos.push(stage.snap(at, stage.level >= Q.weak ? 360 : 512));
  }
}

// ---- 起動 ----
function buildLang() {
  const s = $('lang');
  for (const [k, v] of Object.entries(LANGS)) { const o = document.createElement('option'); o.value = k; o.textContent = v.name; o.lang = k; s.append(o); }
  s.value = lang(); s.onchange = () => { apply(s.value, true); fitTitle(); showDaily(); showPolicy(); };
}
const showMute = () => { for (const b of document.querySelectorAll('.mute')) { b.classList.toggle('off', audio.muted); b.setAttribute('aria-pressed', String(!audio.muted)); } };
async function boot() {
  buildLang(); showMute(); show('load');
  const bar = (v) => { $('bar').style.transform = `scaleX(${v})`; };
  const wait = () => new Promise((r) => setTimeout(r));
  stage = new Stage(cv, lite, level); bar(0.2); await wait();
  me = new Beetle({ kind: 'me', lite }); foes = {};
  for (const [k, v] of Object.entries(T.foes)) { foes[k] = new Beetle({ kind: k, scale: v.scale, lite }); stage.scene.add(foes[k].root); }
  stage.scene.add(me.root); reset('big');
  for (const b of Object.values(foes)) { b.root.visible = true; b.root.position.set(0, 1, R); b.update(0); }
  for (const b of stage.branches) b.visible = true;
  foe.wings.forEach((w) => { w.visible = true; }); foe.setLeg(0, 1); me.setLeg(0, 1); // 途中で引っかからないよう、全素材を先に準備
  stage.update(0, 1, 0); stage.renderer.compile(stage.scene, stage.camera); stage.render(); reset('big'); bar(0.4);
  await audio.load((p) => bar(0.4 + p * 0.6));
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  addEventListener('resize', () => { stage.resize(); fitTitle(); });
  $('play').onclick = () => start(); $('daily').onclick = startDaily; $('again').onclick = () => { if (now() - resultAt > 0.35) start(); };
  $('howbtn').onclick = () => { audio.unlock(); show('how'); $('how').scrollTop = 0; };
  $('back').onclick = () => move(() => show('title'));
  $('home').onclick = toTitle; $('exit').onclick = pause; $('resume').onclick = resume; $('quit').onclick = toTitle;
  $('retry').onclick = acceptOffer; $('giveup').onclick = () => { clearTimeout(offerTimer); result(); }; $('share').onclick = share;
  for (const b of document.querySelectorAll('.mute')) b.onclick = () => { audio.unlock(); audio.toggle(); showMute(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); audio.pause(document.hidden || screen === 'pause'); input.touching = false; input.key = false; if (!document.hidden && screen === 'title') showDaily(); });
  $('version').textContent = window.APP_VERSION || '';
  Ads.initDone.then(() => { $('adset').hidden = !Ads.privacyOptionsRequired; });
  $('adset').onclick = () => Ads.showPrivacyOptions();
  // Android の戻るボタン
  plugin('App')?.addListener('backButton', () => {
    if (moving) return;
    if (screen === 'play') pause();
    else if (screen === 'pause') resume();
    else if (screen === 'how') $('back').click();
    else if (screen === 'offer') $('giveup').click();
    else plugin('App').exitApp();
  });
  if (query.has('debug')) window.kabuto = { word, get bout() { return bout; }, get flight() { return flight; }, get between() { return between; }, get run() { return run; }, get foe() { return foe; }, get daily() { return daily; }, setFoe(k) { for (const b of Object.values(foes)) b.root.visible = false; setFoe(k); placeAll(); }, get screen() { return screen; }, stage, me, input, start, reset, T }; // @web-only 動作確認用。アプリのビルドでは取り除く
  show('title'); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loadtext').textContent = t('nogl'); document.querySelector('.track').hidden = true; });
