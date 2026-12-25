// ストア用の画像を作る。リポジトリの1つ上を http://localhost:8123 で配信してから: node scripts/store/make.js [言語コード ...]
// 言語ごとに実際のゲーム画面を撮り、短い見出し（shots.json）を付けて docs/store/play/<言語コード>/ に書き出す
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), URL = 'http://localhost:8123/kabuto/?debug&quality=0';
const ALL = require('./shots.json'), PICK = process.argv.slice(2);
const NAMES = ['1-horn', '2-flick', '3-toss', '4-close-call', '5-stag', '6-giant', '7-streak'];
// Android の端末で実際に使われる書体（Noto）にそろえる
const NOTO = { ja: 'JP', ko: 'KR', 'zh-Hant': 'TC', th: 'Thai', ar: 'Arabic', ur: 'Arabic', hi: 'Devanagari', bn: 'Bengali', ta: 'Tamil' };
const get = (u) => execFileSync('curl', ['-sfg', '--retry', '3', '-A', 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120 Safari/537.36', u], { maxBuffer: 1e8 });
const embed = (q) => get('https://fonts.googleapis.com/css2?family=' + q).toString().replace(/url\((https:[^)]+)\)/g, (_, u) => `url(data:font/woff2;base64,${get(u).toString('base64')})`);
const uri = (b, t = 'png') => `data:image/${t};base64,${b.toString('base64')}`;
const chars = (s) => encodeURIComponent([...new Set(s.replace(/\s/g, ''))].join('') + ' ');

async function open(b, T, w, h, css) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 3 : 1, hasTouch: true, isMobile: w < 500, locale: T.lang });
  const p = await c.newPage(); p.on('pageerror', (e) => { throw e; });
  await p.goto(`${URL}&lang=${T.lang}`); await p.waitForFunction(() => window.kabuto?.screen === 'title', null, { timeout: 60000 });
  await p.addStyleTag({ content: css + '#exit,.mute{visibility:hidden!important}' });
  // 待つあいだは粗く描いて速く進め、撮る瞬間だけ細かく描く
  p.fine = (d) => p.evaluate((d) => new Promise((ok) => { kabuto.stage.dpr = d; kabuto.stage.resize(); requestAnimationFrame(() => requestAnimationFrame(ok)); }), d);
  p.snap = async () => { await p.fine(w < 500 ? 3 : 1.4); const i = await p.screenshot(); await p.fine(0.6); return i; };
  await p.fine(0.6);
  p.until = (f, a) => p.waitForFunction(f, a, { timeout: 60000, polling: 30 });
  p.begin = async (kind, wins) => { await p.evaluate(async ([k, w]) => { await kabuto.start(); kabuto.run.wins = w; kabuto.setFoe(k); kabuto.bout.wait = 99; }, [kind, wins]); await p.waitForTimeout(1500); };
  p.grip = async (n) => { // 組んで、足が n 本浮くまで指を置いたままにする
    await p.evaluate(() => { kabuto.input.touching = true; kabuto.bout.tele = -1; kabuto.bout.startGrapple(); });
    await p.until((k) => kabuto.bout.oppUp >= k, n);
  };
  return p;
}
async function shots(b, T, css) {
  const p = await open(b, T, 360, 640, css), out = [], snap = async () => out.push(await p.snap());
  await p.begin('kana', 0); await p.grip(2); await p.waitForTimeout(150); await snap();
  await p.begin('noko', 3); await p.grip(4); await p.waitForTimeout(120); await snap();
  await p.begin('kana', 5); await p.grip(4); await p.evaluate(() => kabuto.bout.toss(1)); await p.until(() => kabuto.flight?.t > 0.4); await snap();
  await p.begin('big', 6); await p.evaluate(() => { kabuto.T.close.shown = 1e6; const c = document.createElement('style'); c.id = 'hold'; c.textContent = '#word.close{animation:none!important;opacity:1!important}#edge.on{animation:none!important;opacity:.6!important}'; document.head.append(c); });
  await p.evaluate(() => new Promise((ok) => { // 投げ返される直前で、画面の中から投げる
    const o = kabuto.bout; kabuto.input.touching = true; o.tele = -1; o.startGrapple(); const u = o.update;
    o.update = function (dt, i) { u.call(this, Math.min(dt, 0.02), i); if (this.state === 'grapple' && (this.t - this.t4) / (this.tLose - this.t4) > 0.72) { delete this.update; this.toss(1); ok(); } };
  }));
  await p.until(() => kabuto.flight?.real > 0.12); await snap(); await p.evaluate(() => document.getElementById('hold').remove());
  await p.begin('noko', 4); await p.evaluate(() => { kabuto.bout.d = 3.6; kabuto.bout.wait = 0; }); await p.until(() => kabuto.bout.tele > 0.25); await snap();
  await p.begin('big', 8); await p.grip(3); await p.waitForTimeout(150); await snap();
  // 7枚目は結果の画面。実際に1匹投げてから負ける
  await p.fine(1.2); await p.begin('kana', 11); await p.grip(4); await p.evaluate(() => kabuto.bout.toss(1)); await p.until(() => kabuto.between); await p.until(() => !kabuto.between);
  await p.evaluate(() => { kabuto.input.touching = false; kabuto.bout.tele = -1; kabuto.bout.startGrapple(); kabuto.bout.lose(); });
  await p.until(() => kabuto.screen === 'result'); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(900); await snap();
  await p.context().close(); return out;
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const { LANGS } = await import('data:text/javascript;base64,' + fs.readFileSync(path.join(ROOT, 'js/i18n.js')).toString('base64'));
  for (const [loc, [lang, heads, tag]] of Object.entries(ALL)) {
    if (PICK.length && !PICK.includes(loc)) continue;
    const T = { lang }, name = LANGS[lang].title.replace(/\u200b/g, ' ').replace(/ (?=投げ)/, ''), rtl = lang === 'ar' || lang === 'ur';
    const dir = path.join(ROOT, 'docs/store/play', loc); fs.rmSync(path.join(dir, 'screenshots'), { recursive: true, force: true }); fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
    const words = name + tag + heads.join(''), noto = NOTO[lang];
    let css = '', ui = '';
    if (noto) {
      const cjk = noto.length === 2; ui = `Noto Sans ${noto}`;
      css = embed(`Noto+Sans+${noto}:wght@400..900` + (cjk ? '&text=' + chars(Object.values(LANGS[lang]).join('') + words + '0123456789.,m+/:!') : ''));
    }
    const dela = !noto || lang === 'ja', head = dela ? 'DelaHead' : ui;
    if (dela) css += embed('Dela+Gothic+One&text=' + chars(words)).replace(/'Dela Gothic One'/g, 'DelaHead');
    const uiCss = css + (ui ? `body,button,select{font-family:"${ui}",sans-serif}` : '');
    const imgs = await shots(b, T, uiCss);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    const base = `${css}*{margin:0;box-sizing:border-box}body{font-family:"${head}";font-weight:${dela ? 400 : 900};color:#fff6e2;background:#0b2a31;overflow:hidden}`;
    const ready = () => p.evaluate(async () => { await document.fonts.ready; await document.querySelector('img').decode(); });
    for (let i = 0; i < imgs.length; i++) {
      await p.setContent(`<style>${base}body{width:1080px;height:1920px;background:linear-gradient(#1d6a70,#0b2a31)}div{height:400px;padding-top:14px;display:flex;align-items:center;justify-content:center}h1{text-align:center;white-space:pre;font-weight:inherit;font-size:122px;line-height:1.24}img{display:block;width:838px;margin:0 auto;border-radius:56px;border:10px solid #ffb52e}</style><div dir="${rtl ? 'rtl' : 'ltr'}" lang="${lang}"><h1>${heads[i]}</h1></div><img src="${uri(imgs[i])}">`);
      await ready();
      await p.evaluate(() => { const h = document.querySelector('h1'); let s = 122; while ((h.offsetWidth > 1000 || h.offsetHeight > 340) && s > 50) h.style.fontSize = --s + 'px'; });
      await p.screenshot({ path: path.join(dir, `screenshots/${NAMES[i]}.jpg`), type: 'jpeg', quality: 90 });
    }
    // フィーチャーグラフィック：横長の画面で撮った、大物との取っ組み合い
    const f = await open(b, T, 1024, 500, uiCss + '#hud{display:none!important}');
    await f.begin('big', 5); await f.grip(4); await f.waitForTimeout(120); const wide = await f.snap(); await f.context().close();
    await p.setViewportSize({ width: 1024, height: 500 });
    await p.setContent(`<style>${base}body{width:1024px;height:500px}img{position:absolute;inset:0;width:1024px;transform:translateX(${rtl ? -190 : 190}px) scale(1.28) ${rtl ? 'scaleX(-1)' : ''}}i{position:absolute;inset:0;background:linear-gradient(${rtl ? 270 : 90}deg,#0f3a42 34%,transparent 60%)}div{position:absolute;${rtl ? 'right' : 'left'}:56px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center;gap:22px}b,span{font-weight:inherit;line-height:1.25;white-space:nowrap;width:max-content}b{color:#ffb52e;white-space:pre;line-height:1.16}</style><img src="${uri(wide)}"><i></i><div dir="${rtl ? 'rtl' : 'ltr'}" lang="${lang}"><b>${name}</b><span>${tag}</span></div>`);
    await ready();
    await p.evaluate(() => {
      const fit = (e, s, w, min) => { e.style.fontSize = s + 'px'; while (e.offsetWidth > w && s > min) e.style.fontSize = --s + 'px'; return e.offsetWidth <= w; };
      const t = document.querySelector('b'); if (!fit(t, 74, 430, 56)) { const w = t.textContent.split(' '); let k = Math.ceil(w.length / 2); if (w.length > 1) t.textContent = w.slice(0, k).join(' ') + '\n' + w.slice(k).join(' '); fit(t, 74, 440, 30); }
      fit(document.querySelector('span'), 32, 440, 18);
    });
    await p.screenshot({ path: path.join(dir, 'feature-graphic.png') }); await p.close(); console.log(loc);
  }
  if (!PICK.length || PICK.includes('en-US')) {
    const p = await b.newPage({ viewport: { width: 512, height: 512 } });
    await p.setContent(`<style>*{margin:0}img{display:block;width:512px}</style><img src="${uri(fs.readFileSync(path.join(ROOT, 'assets/icon-only.png')))}">`); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(ROOT, 'docs/store/play/icon-512.png') });
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
