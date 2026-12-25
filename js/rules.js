// 勝負の決まりだけを持つ。描画も音も知らない。
// 足の番号: 0前左 1前右 2中左 3中右 4後左 5後右
import { TUNING as T } from './tuning.js';

export function seeded(a) { // 同じ種からは、いつも同じ乱数の列
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// その端末の日付
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNo = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 864e5);
export const isNextDay = (a, b) => dayNo(b) - dayNo(a) === 1;
// 日付から、今日の相手と手ごわさを決める。3日で3種類がひと回りする
export function dailyFoe(key) {
  const n = dayNo(key), kinds = Object.keys(T.foes), r = seeded(Math.floor(n / kinds.length));
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const L = T.daily.levels;
  return { kind: kinds[n % kinds.length], seed: n * 104729, level: L[Math.floor(seeded(n)() * L.length)] };
}

export class Bout {
  constructor(foe, wins = 0, rnd = Math.random, seed = null) {
    this.rnd = rnd; this.seed = seed; this.grapples = 0;
    this.foe = foe;
    const L = T.level, lv = Math.floor(wins / 3);
    this.kWindow = Math.max(L.minWindow, 1 - L.window * lv);
    this.kPatience = Math.max(L.minPatience, 1 - L.patience * lv);
    this.addRegrip = L.regrip * lv;
    this.d = T.approach.start;
    this.opp = [0, 0, 0, 0, 0, 0];
    this.own = [0, 0, 0, 0, 0, 0];
    this.events = [];
    this.stun = 0;
    this.result = null;
    this.toApproach();
  }
  range([a, b]) { return a + (b - a) * this.rnd(); }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  count(l) { return l.reduce((a, b) => a + b, 0); }
  get oppUp() { return this.count(this.opp); }
  get ownUp() { return this.count(this.own); }

  go(state) { this.state = state; this.t = 0; }
  toApproach(wait) {
    this.go('approach');
    this.tele = -1;
    this.near = this.d < this.foe.noticeAt;
    this.wait = wait ?? (this.near ? this.patience() : this.range(T.opponent.farPatience));
    this.opp.fill(0); this.own.fill(0);
  }

  patience() { return this.range(this.foe.patience) * this.kPatience; }
  // あごを閉じて守っているか
  get guarded() { return !!this.foe.guard && this.tele < 0 && this.stun <= 0; }

  // input: { touching, advance(進みたい距離), flick(0なら無し、0〜1) }
  update(dt, input) {
    if (this.state === 'over') return;
    this.t += dt;
    if (this.stun > 0) this.stun -= dt;
    this[this.state](dt, input);
  }

  approach(dt, inp) {
    const step = Math.max(-T.approach.maxSpeed * dt, Math.min(T.approach.maxSpeed * dt, inp.advance));
    this.d = Math.min(T.approach.max, this.d - step);
    if (this.d <= this.foe.insertAt && step > 0) {
      if (!this.guarded) return this.startGrapple();
      this.d = this.foe.insertAt + 1; this.wait = Math.min(this.wait, 0.7); this.emit('blocked');
    }
    this.d = Math.max(this.foe.insertAt, this.d);
    if (this.stun > 0) return;

    if (this.tele >= 0) {
      this.tele += dt;
      if (this.tele >= this.foe.telegraph) {
        this.go('defend'); this.held = 0; this.emit('oppInsert');
      }
      return;
    }
    const near = this.d < this.foe.noticeAt;
    if (near && !this.near) this.wait = Math.min(this.wait, this.patience());
    this.near = near;
    this.wait -= dt;
    if (this.wait <= 0) { this.tele = 0; this.emit('telegraph'); }
  }

  startGrapple() {
    // 今日の一番では、何度目に組んだかだけで足の浮き方が決まる（全員同じ）
    if (this.seed !== null) this.rnd = seeded(this.seed + ++this.grapples * 7919);
    const L = T.lift, side = this.rnd() < 0.5 ? 0 : 1;
    const order = this.foe.order === 'side'
      ? [side, 2 + side, 4 + side, 1 - side, 3 - side, 5 - side]  // 片側から順に
      : [side, 1 - side, 2 + side, 3 - side, 4 + side, 5 - side]; // 前から順に
    const pace = this.range(L.paceJitter) * this.foe.pace;
    let t = 0;
    this.plan = [];
    order.forEach((leg, i) => {
      t += L.legGaps[i] * pace * this.range(L.gapJitter);
      this.plan.push({ t, leg, up: 1 });
      if (i === 3) this.t4 = t;
      const chance = this.foe.regrip[i + 1];
      if (chance && this.rnd() < chance + this.addRegrip) {
        t += L.regripDown; this.plan.push({ t, leg, up: 0 });
        t += L.regripUp; this.plan.push({ t, leg, up: 1 });
      }
    });
    this.tLose = this.t4 + this.range(this.foe.window) * this.kWindow;
    const o = this.rnd() < 0.5 ? 0 : 1;
    this.ownPlan = [0.45, 0.74, 1].map((k, i) => ({ t: this.tLose * k, leg: [o, 1 - o, 2 + o][i], up: 1 }));
    this.d = this.foe.insertAt;
    this.go('grapple');
    if (this.stun > 0) this.t = L.stunBonus;
    this.stun = 0; this.loose = 0;
    this.emit('insert');
  }

  play(plan, legs, who) {
    while (plan.length && plan[0].t <= this.t) {
      const e = plan.shift();
      legs[e.leg] = e.up;
      this.emit(e.up ? 'legUp' : 'legDown', { who, leg: e.leg });
    }
  }

  grapple(dt, inp) {
    if (inp.flick > 0) return this.toss(inp.flick);
    if (!inp.touching) {
      this.t -= dt; // 力を抜いているあいだは進まない
      this.loose += dt;
      if (this.loose > T.lift.releaseGrace) { this.d = this.foe.insertAt + 0.6; this.toApproach(); this.emit('letGo'); }
      return;
    }
    this.loose = 0;
    this.play(this.plan, this.opp, 'opp');
    this.play(this.ownPlan, this.own, 'own');
    if (this.ownUp >= T.judge.ownLimit) this.lose();
  }

  toss(power) {
    const n = this.oppUp, D = T.distance;
    if (n >= T.judge.ippon) {
      const wait = Math.max(0, Math.min(1, (this.t - this.t4) / (this.tLose - this.t4)));
      const bonus = wait * D.wait * this.foe.far; // 粘ったぶんの伸び
      const m = (D.base + (n - 4) * D.perLeg + power * D.power + wait * D.wait) * this.foe.far;
      this.result = { win: true, distance: Math.round(m * 10) / 10, power, bonus: Math.round(bonus * 10) / 10, close: wait >= T.close.from };
      this.go('over'); this.emit('win');
    } else if (n >= T.judge.slip) {
      this.d = this.foe.insertAt + 1.1; this.toApproach(); this.stun = 0.9; this.emit('slip');
    } else {
      this.d = this.foe.insertAt + 0.8; this.go('stagger'); this.tele = -1; this.opp.fill(0); this.own.fill(0); this.emit('early');
    }
  }

  // 早すぎた罰。すきのあいだに、必ず反撃が来る
  stagger() {
    if (this.tele < 0 && this.t >= T.stagger - 0.5) { this.tele = 0; this.emit('telegraph'); }
    if (this.t >= T.stagger) { this.go('defend'); this.held = 0; this.emit('oppInsert'); }
  }

  defend(dt, inp) {
    this.d += (this.foe.insertAt - this.d) * Math.min(1, dt * 12);
    if (inp.touching) {
      this.held += dt;
      const n = T.opponent.ownLegTimes.filter((t) => t <= this.held).length;
      while (this.ownUp < n) {
        const leg = [0, 1, 2][this.ownUp];
        this.own[leg] = 1; this.emit('legUp', { who: 'own', leg });
      }
      if (this.ownUp >= T.judge.ownLimit) return this.lose();
    }
    if (this.t >= T.opponent.holdTime + this.held) {
      this.d = this.foe.insertAt + 0.7; this.toApproach(); this.stun = T.opponent.stun; this.emit('held');
    }
  }

  lose() { this.result = { win: false }; this.go('over'); this.emit('lose'); }
}

// 次の相手を決める。最初の3匹は決まった順、そのあとは3匹ごとに混ぜ、同じ相手は続けない
export class FoeQueue {
  constructor(rnd = Math.random) { this.rnd = rnd; this.bag = [...T.firstFoes]; this.last = null; }
  next() {
    if (!this.bag.length) {
      const b = Object.keys(T.foes);
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      if (b[0] === this.last) b.push(b.shift());
      this.bag = b;
    }
    return (this.last = this.bag.shift());
  }
}

// 指の動きから「はじき」を見分ける。長さは画面の高さを1とする。
export class FlickDetector {
  reset() { this.s = []; this.settled = false; }
  constructor() { this.reset(); }
  push(y, t) {
    this.s.push([y, t]);
    while (this.s.length > 1 && t - this.s[0][1] > 0.09) this.s.shift();
  }
  speed() {
    const a = this.s[0], b = this.s[this.s.length - 1];
    return a && b[1] - a[1] > 0.012 ? (a[0] - b[0]) / (b[1] - a[1]) : 0;
  }
  // 毎フレーム呼ぶ。はじいたら強さ(0〜1)、それ以外は0
  check() {
    const F = T.flick, v = this.speed();
    if (!this.settled) { if (Math.abs(v) < F.settleSpeed) this.settled = true; return 0; }
    const travel = this.s.length ? this.s[0][0] - this.s[this.s.length - 1][0] : 0;
    if (v < F.minSpeed || travel < F.minTravel) return 0;
    return Math.max(0.05, Math.min(1, (v - F.minSpeed) / (F.fullSpeed - F.minSpeed)));
  }
}
