// ストア用の画像を作る。リポジトリの1つ上を http://localhost:8123 で配信してから: node scripts/store/make.js
// 実際のゲーム画面を撮り、短い見出しを付けて docs/store/play/<言語>/ に書き出す
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), URL = 'http://localhost:8123/kabuto/?debug&quality=0';
const TEXT = {
  'ja-JP': { lang: 'ja', locale: 'ja-JP', name: 'カブトムシ投げ', tag: '差し込んで、待って、はね上げろ。',
    heads: ['角を差し込め', '足が浮いたら\nはね上げろ', '森の奥まで\nぶん投げろ', '開いたあごの\nすきを突け', '自分より\nでかい奴も来る', '何匹抜ける？'] },
  'en-US': { lang: 'en', locale: 'en-US', name: 'Beetle Toss', tag: 'Slip in. Wait. Toss!',
    heads: ['Slip your horn\nunderneath', 'Feet up?\nFlick!', 'Toss rivals\ninto the forest', 'Strike when the\njaws open', 'Take on\nbigger beetles', 'How many can\nyou beat?'] },
};
const font = (s) => { // 使う文字だけの Dela Gothic One（SIL OFL）
  const css = execFileSync('curl', ['-sf', '-A', 'Mozilla/5.0 Chrome/120', 'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&text=' + encodeURIComponent([...new Set(s)].join(''))]).toString();
  return css.replace(/url\((https:[^)]+)\)/g, (_, u) => `url(data:font/woff2;base64,${execFileSync('curl', ['-sf', u]).toString('base64')})`);
};
const uri = (b, t = 'png') => `data:image/${t};base64,${b.toString('base64')}`;

async function shots(b, T) {
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: T.locale });
  const p = await c.newPage(); p.on('pageerror', (e) => { throw e; });
  await p.goto(`${URL}&lang=${T.lang}`); await p.waitForFunction(() => window.kabuto?.screen === 'title', null, { timeout: 40000 });
  await p.addStyleTag({ content: '#exit,.mute{visibility:hidden!important}' });
  const out = [], snap = async () => out.push(await p.screenshot());
  const until = (f, a) => p.waitForFunction(f, a, { timeout: 40000, polling: 30 });
  const begin = async (kind, wins) => {
    await p.evaluate(async ([k, w]) => { await kabuto.start(); kabuto.run.wins = w; kabuto.setFoe(k); kabuto.bout.wait = 99; }, [kind, wins]);
    await p.waitForTimeout(1500);
  };
  const grip = async (n) => { // 組んで、足が n 本浮くまで指を置いたままにする
    await p.evaluate(() => { kabuto.input.touching = true; kabuto.bout.tele = -1; kabuto.bout.startGrapple(); });
    await until((k) => kabuto.bout.oppUp >= k, n);
  };
  await begin('kana', 0); await grip(1); await p.waitForTimeout(200); await snap();
  await begin('kana', 3); await grip(4); await p.waitForTimeout(150); await snap();
  await p.evaluate(() => { kabuto.bout.toss(1); }); await until(() => kabuto.flight && kabuto.flight.t > 0.35); await snap();
  await begin('noko', 4); await p.evaluate(() => { kabuto.bout.d = 3.3; kabuto.bout.wait = 0; }); await until(() => kabuto.bout.tele > 0.2); await snap();
  await begin('big', 8); await grip(3); await p.waitForTimeout(150); await snap();
  // 6枚目は結果の画面。実際に1匹投げてから負ける
  await begin('kana', 11); await grip(4); await p.evaluate(() => kabuto.bout.toss(1)); await until(() => kabuto.between || (!kabuto.flight && kabuto.bout.state !== 'over'));
  await until(() => !kabuto.between); await p.evaluate(() => { kabuto.input.touching = false; kabuto.bout.tele = -1; kabuto.bout.startGrapple(); kabuto.bout.lose(); });
  await until(() => kabuto.screen === 'result'); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(900); await snap();
  await c.close(); return out;
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const icon = fs.readFileSync(path.join(ROOT, 'assets/icon-only.png'));
  await Promise.all(Object.entries(TEXT).map(async ([loc, T]) => {
    const dir = path.join(ROOT, 'docs/store/play', loc); fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
    const css = font(T.name + T.tag + T.heads.join('')), imgs = await shots(b, T);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    const base = `${css}*{margin:0;box-sizing:border-box}body{font-family:'Dela Gothic One';color:#fff6e2;background:#0b2a31;overflow:hidden}`;
    for (let i = 0; i < 6; i++) {
      await p.setContent(`<style>${base}body{width:1080px;height:1920px;background:linear-gradient(#1d6a70,#0b2a31)}h1{height:400px;padding-top:20px;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;font-weight:400;font-size:${T.lang === 'ja' ? 118 : 104}px;line-height:1.2}img{display:block;width:838px;margin:0 auto;border-radius:56px;border:10px solid #ffb52e}</style><h1>${T.heads[i]}</h1><img src="${uri(imgs[i])}">`);
      await p.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()]));
      await p.screenshot({ path: path.join(dir, `screenshots/${i + 1}.jpg`), type: 'jpeg', quality: 90 });
    }
    await p.setViewportSize({ width: 1024, height: 500 });
    await p.setContent(`<style>${base}body{width:1024px;height:500px}img{position:absolute;right:-70px;top:50%;width:600px;transform:translateY(-52%)}i{position:absolute;inset:0;background:linear-gradient(90deg,#0b2a31 45%,transparent 72%)}div{position:absolute;left:52px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center;gap:20px}b{font-weight:400;font-size:${T.lang === 'ja' ? 70 : 64}px;line-height:1.15;color:#ffb52e}span{font-size:${T.lang === 'ja' ? 28 : 32}px}</style><img src="${uri(imgs[2])}"><i></i><div><b>${T.name}</b><span>${T.tag}</span></div>`);
    await p.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()]));
    await p.screenshot({ path: path.join(dir, 'feature-graphic.png') });
  }));
  const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  await p.setContent(`<style>*{margin:0}img{display:block;width:512px}</style><img src="${uri(icon)}">`); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(ROOT, 'docs/store/play/icon-512.png') });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
