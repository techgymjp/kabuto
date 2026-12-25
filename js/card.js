// 連続写真4枚を、シェア用の1枚の画像にまとめる
export async function makeCard(photos, { title, big, small, family, titleFamily }) {
  if (!photos.length) return null;
  const W = 1080, H = 1350, P = 20, S = (W - P * 3) / 2;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#0b2a31'; g.fillRect(0, 0, W, H);
  photos.slice(0, 4).forEach((p, i) => {
    const x = P + (i % 2) * (S + P), y = P + (i >> 1) * (S + P);
    g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, S, S, 26) : g.rect(x, y, S, S); g.clip(); g.drawImage(p, x, y, S, S); g.restore();
  });
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = document.documentElement.dir;
  const line = (text, y, size, color, fam, max = W - 80) => {
    if (!text) return;
    do { g.font = `900 ${size}px ${fam}`; size -= 3; } while (g.measureText(text).width > max && size > 20);
    g.fillStyle = color; g.fillText(text, W / 2, y);
  };
  line(small ? `${big}   ${small}` : big, 1162, 72, '#ffb52e', family);
  line(title, 1246, 56, '#fff6e2', titleFamily);
  g.direction = 'ltr';
  line('techgymjp.github.io/kabuto', 1308, 32, '#9fd0cf', 'system-ui,sans-serif');
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
  return blob && new File([blob], 'beetle-toss.jpg', { type: 'image/jpeg' });
}
