// Web 版とアプリに使うファイルを www/ にまとめる。アプリ用は --app を付ける
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'style.css', 'manifest.webmanifest', 'js', 'vendor', 'fonts', 'img']) {
  fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });
}
// Google Play 用のビルドでは本番の広告を使う
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test';
fs.writeFileSync(path.join(out, 'js', 'ads-config.js'), `// ビルド時に生成\nwindow.AD_MODE = '${mode}';\n`);
// 遊び方の画面に出すバージョン（CI では VERSION_NAME / VERSION_CODE を使う）
const version = process.env.VERSION_CODE
  ? `v${process.env.VERSION_NAME || require('../package.json').version} (build ${process.env.VERSION_CODE})`
  : 'dev';
fs.writeFileSync(path.join(out, 'js', 'build-info.js'), `// ビルド時に生成\nwindow.APP_VERSION = '${version}';\n`);
// アプリからは、Web 版だけのもの（@web-only を付けた行）を取り除く
const app = process.argv.includes('--app');
if (app) {
  for (const file of ['js/main.js', 'index.html']) {
    const f = path.join(out, file), lines = fs.readFileSync(f, 'utf8').split('\n');
    const kept = lines.filter((l) => !l.includes('@web-only'));
    if (kept.length === lines.length) throw new Error(`@web-only not found in ${file}`);
    fs.writeFileSync(f, kept.join('\n'));
  }
  fs.rmSync(path.join(out, 'img', 'og.jpg'));
}
console.log(`built web assets into www/ (${app ? 'app' : 'web'}, ads: ${mode}, version: ${version})`);
