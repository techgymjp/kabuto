# カブトムシ投げ（仮） / Beetle Toss

差し込んで、待って、はね上げろ。木の幹で戦う、縦画面・指1本の3Dカブトムシ相撲。

公開先: https://techgymjp.github.io/kabuto/

いまは企画書の**段階3**までの試作です。カナブン、ノコギリクワガタ、大きなカブトムシの3種類と、負けるまで続く勝ち抜き、いちばん飛んだ投げの連続写真があります。

## 公開のしかた

GitHub Pages を `main` ブランチの `/ (root)` から配信します。ビルドは不要で、`main` へプッシュすると反映されます。

## 手元で動かす

```bash
python3 -m http.server 8000
```

`http://localhost:8000/` を開きます。

## ファイル

| ファイル | 中身 |
|---|---|
| `js/tuning.js` | **調整値はすべてここ**（相手ごとの強さ、浮く速さ、判定の幅、飛距離、相手の反応、画質） |
| `js/rules.js` | 勝負の決まりと、はじきの判定。描画には依存しない |
| `js/main.js` | 画面の切りかえ、入力、演出 |
| `js/scene.js` / `js/beetle.js` | 森と幹とカメラ／カブトムシ |
| `js/audio.js` | 効果音。計算で作り、開始前にすべて用意する |
| `js/card.js` | 連続写真をまとめたシェア用の画像 |
| `js/i18n.js` | 20言語の文言 |
| `vendor/three.min.js` | three.js 0.188.0 から、使う部品だけを esbuild でまとめたもの（MIT） |
| `fonts/dela-subset.woff2` | Dela Gothic One の一部の文字（SIL OFL 1.1）。題名の文字を変えたら作り直す |

`?lang=en` のように付けると、言語を指定して開けます。
