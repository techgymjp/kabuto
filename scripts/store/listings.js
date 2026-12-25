// docs/store/listings/src/<言語コード>.txt（1行目=アプリ名、2行目=簡単な説明、3行目から=詳しい説明）を確かめて listings.json にまとめる
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../../docs/store/listings'), out = {}; let bad = 0;
const only = process.argv.slice(2);
for (const f of fs.readdirSync(path.join(D, 'src')).filter((x) => x.endsWith('.txt')).sort()) {
  const k = f.slice(0, -4); if (only.length && !only.includes(k)) continue;
  const [title, short, ...r] = fs.readFileSync(path.join(D, 'src', f), 'utf8').trim().split('\n'), full = r.join('\n').trim(), e = [];
  if (title.length > 30) e.push('アプリ名が長い'); if (short.length > 80) e.push('簡単な説明が長い');
  if (full.length < 3000 || full.length > 4000) e.push('詳しい説明は3000〜4000字');
  if (/\p{Extended_Pictographic}/u.test(title + short + full)) e.push('絵文字');
  if (/無料|No\.? ?1\b|\bfree\b|gratis|gratuit|kostenlos|бесплатн/i.test(title + short + full)) e.push('使えない宣伝の言葉');
  console.log(k, title.length, short.length, full.length, e.length ? 'NG ' + e.join('、') : 'OK'); bad += e.length;
  out[k] = { title, short, full };
}
if (!only.length) { if (out['es-419']) out['es-ES'] = out['es-419']; if (!bad) fs.writeFileSync(path.join(D, 'listings.json'), JSON.stringify(out, null, 2) + '\n'); }
process.exit(bad ? 1 : 0);
