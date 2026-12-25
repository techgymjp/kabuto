# カブトムシ投げ（仮） / Beetle Toss

差し込んで、待って、はね上げろ。木の幹で戦う、縦画面・指1本の3Dカブトムシ相撲。

公開先: https://techgymjp.github.io/kabuto/

Web 版と、同じ中身の Android アプリがあります。カナブン、ノコギリクワガタ、大きなカブトムシの3種類と、負けるまで続く勝ち抜き、いちばん飛んだ投げの連続写真、1日1回の「今日の一番」があります。

「今日の一番」の相手と足の浮き方は、端末の日付だけから決まります（サーバーは使いません）。記録はその端末に残ります。

## 公開のしかた

GitHub Pages を `main` ブランチの `/ (root)` から配信します。ビルドは不要で、`main` へプッシュすると反映されます。

## Android アプリ

パッケージ名は `jp.techgym.kabuto`。Capacitor でゲームのファイルをアプリに入れています（オフラインで遊べます）。

- 動作確認用 APK の配布ページ: https://github.com/techgymjp/kabuto/releases/tag/android-latest
- APK を直接ダウンロード: https://github.com/techgymjp/kabuto/releases/latest/download/kabuto.apk

![APK の配布ページの QR コード](docs/apk-qr.png)

`main` に push すると、GitHub Actions（`.github/workflows/android.yml`）が APK を作って差し替えます。この APK の広告は、いつもテスト用です。
署名鍵の Secrets（`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`）を登録すると、Google Play 用の AAB（`kabuto-release-aab`）も作ります。

AdMob の本番 ID を入れる場所は2つです。アプリ ID は `android/app/src/main/res/values/strings.xml` の `admob_app_id`、広告ユニット ID は `js/ads.js` の `UNITS.production`。ユニット ID が空の種類は、本番ビルドでは表示されません。

広告（アプリだけ。Web 版には出ません）

| 種類 | 出るところ |
|---|---|
| バナー | タイトル、遊び方、一時停止、結果。勝負の最中は出さない |
| 全画面 | 勝負を始める、タイトルへ戻る、一時停止から再開する、もう一番 |
| 動画（任意） | 投げ返されたあと、同じ相手・同じ条件でやり直す。1ゲーム3回まで。「今日の一番」では出さない |

ストアの文言と画像は `docs/store/` にあります。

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
| `js/ads.js` | アプリの広告（AdMob）。Web 版では何もしない |
| `scripts/build-web.js` | アプリに入れるファイルを `www/` にまとめる |
| `js/audio.js` | 効果音。計算で作り、開始前にすべて用意する |
| `js/card.js` | 連続写真をまとめたシェア用の画像 |
| `js/i18n.js` | 20言語の文言 |
| `vendor/three.min.js` | three.js 0.188.0 から、使う部品だけを esbuild でまとめたもの（MIT） |
| `fonts/dela-subset.woff2` | Dela Gothic One の一部の文字（SIL OFL 1.1）。題名の文字を変えたら作り直す |

`?lang=en` のように付けると言語を、`?quality=4` のように付けると画質の段階（0が最高、5が最軽量）を指定して開けます。

## ライセンス

Copyright (c) 2026 TECH GYM K.K. All rights reserved. 閲覧のためにのみ公開しています。詳しくは [LICENSE](LICENSE) を見てください。
