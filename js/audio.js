// 音はすべて計算で作り、始まる前に AudioBuffer として用意し終える。
const SR = 22050, TAU = Math.PI * 2;
const make = (sec, fn) => {
  const b = new AudioBuffer({ length: Math.floor(sec * SR), numberOfChannels: 1, sampleRate: SR });
  const d = b.getChannelData(0); fn(d); return b;
};
const noise = () => Math.random() * 2 - 1;

const RECIPES = {
  night: () => make(6, (d) => { // 虫の声と夜の空気。周期を6秒に合わせてつなぎ目を消す
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      lp += (noise() - lp) * 0.02;
      const edge = Math.min(1, t * 8, (6 - t) * 8);
      const a = Math.pow(Math.max(0, Math.sin(TAU * t / 2)), 2) * (0.5 + 0.5 * Math.sin(TAU * 28 * t));
      const b = Math.pow(Math.max(0, Math.sin(TAU * (t / 3 + 0.4))), 6) * (0.5 + 0.5 * Math.sin(TAU * 17 * t));
      d[i] = lp * 0.35 * edge + a * Math.sin(TAU * 4200 * t) * 0.045 + b * Math.sin(TAU * 3150 * t) * 0.06;
    }
  }),
  scratch: () => make(0.13, (d) => {
    let p = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR, n = noise(), h = n - p; p = n;
      d[i] = h * 0.5 * Math.exp(-t * 26) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 55 * t)));
    }
  }),
  clack: () => make(0.2, (d) => {
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      d[i] = (Math.sin(TAU * 1450 * t) * 0.5 + Math.sin(TAU * 2310 * t) * 0.3 + Math.sin(TAU * 620 * t) * 0.5) * Math.exp(-t * 48) + noise() * 0.4 * Math.exp(-t * 200);
    }
  }),
  dull: () => make(0.25, (d) => {
    for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(TAU * (190 * t - 160 * t * t)) * 0.8 * Math.exp(-t * 18) + noise() * 0.25 * Math.exp(-t * 90); }
  }),
  ready: () => make(0.28, (d) => { // 相手が仕掛ける前の「ギッ」
    for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sign(Math.sin(TAU * (120 + 160 * t) * t)) * noise() * 0.5 * Math.sin(Math.PI * t / 0.28); }
  }),
  toss: () => make(1.1, (d) => {
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR, k = 0.05 + 0.4 * Math.exp(-Math.pow((t - 0.12) * 7, 2));
      lp += (noise() - lp) * k;
      d[i] = lp * 1.1 * Math.min(1, t * 30) * Math.exp(-t * 3) + Math.sin(TAU * (95 * t - 35 * t * t)) * 0.8 * Math.exp(-t * 9);
    }
  }),
  ippon: () => make(1.6, (d) => { // 太鼓と、明るい2音
    for (let i = 0; i < d.length; i++) {
      const t = i / SR; let s = Math.sin(TAU * (80 + 60 * Math.exp(-t * 30)) * t) * Math.exp(-t * 6) * 0.7;
      [[587, 0.05], [880, 0.2], [1175, 0.35]].forEach(([f, o]) => { const u = t - o; if (u > 0) s += (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * f * 2.76 * u) * Math.exp(-u * 12)) * Math.exp(-u * 4) * 0.2; });
      d[i] = s * Math.min(1, (1.6 - t) * 10);
    }
  }),
  lose: () => make(0.9, (d) => {
    for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(TAU * (330 * t - 130 * t * t)) * 0.4 * Math.exp(-t * 3) * (0.7 + 0.3 * Math.sin(TAU * 11 * t)); }
  }),
  leaves: () => make(0.6, (d) => {
    let p = 0;
    for (let i = 0; i < d.length; i++) { const t = i / SR, n = noise(); d[i] = (n - p) * 0.45 * Math.exp(-t * 7) * (Math.random() < 0.35 ? 1 : 0.25); p = n; }
  }),
  wings: () => make(1.6, (d) => {
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR; ph += (78 + 22 * t) / SR; const x = ph % 1;
      d[i] = (x * 2 - 1 + 0.3 * noise()) * 0.32 * Math.min(1, t * 8) * Math.max(0, 1 - t / 1.6);
    }
  }),
  sip: () => make(0.5, (d) => { // 樹液をなめる小さな音
    for (let i = 0; i < d.length; i++) { const t = i / SR, u = t % 0.16; d[i] = Math.sin(TAU * (520 * u + 1500 * u * u)) * 0.22 * Math.exp(-u * 34); }
  }),
  tap: () => make(0.07, (d) => { for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(TAU * 720 * t) * 0.35 * Math.exp(-t * 70); } }),
};

const buffers = {};
let ctx, master, loop, muted = false;
try { muted = localStorage.getItem('kabuto.muted') === '1'; } catch {}

export const audio = {
  get muted() { return muted; },
  async load(progress) {
    const names = Object.keys(RECIPES);
    for (let i = 0; i < names.length; i++) {
      try { buffers[names[i]] = RECIPES[names[i]](); } catch (e) { console.warn('sound', names[i], e); }
      progress((i + 1) / names.length);
      await new Promise((r) => setTimeout(r));
    }
  },
  // 最初に触れたときに呼ぶ。端末の音が動き出すまで待つ（最長0.6秒）
  async unlock() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
        master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
      }
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 600))]);
      if (!loop && buffers.night) {
        loop = ctx.createBufferSource(); loop.buffer = buffers.night; loop.loop = true;
        const g = ctx.createGain(); g.gain.value = 0.55; loop.connect(g).connect(master); loop.start();
      }
    } catch (e) { console.warn(e); }
  },
  play(name, vol = 1, rate = 1) {
    if (!ctx || ctx.state !== 'running' || muted || !buffers[name]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffers[name]; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g).connect(master); s.start();
  },
  toggle() {
    muted = !muted;
    try { localStorage.setItem('kabuto.muted', muted ? '1' : '0'); } catch {}
    if (master) master.gain.value = muted ? 0 : 0.9;
    return muted;
  },
  pause(p) { if (ctx) (p ? ctx.suspend() : ctx.resume()).catch(() => {}); },
};
