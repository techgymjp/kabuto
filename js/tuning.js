// 遊びの手ざわりは、すべてこのファイルで調整する。時間は秒、距離は「虫の体半分」くらいが1。
export const TUNING = {
  // 相手の種類。
  //  insertAt 差し込みが決まる間合い / noticeAt 警戒する間合い / patience 警戒してから仕掛けるまで
  //  telegraph 仕掛ける前の構え（この間に差し込めば先手） / pace 足が浮く遅さ / order 足が浮く順
  //  regrip 何本目のあとに、どの確率で踏ん張り直すか / window 4本目が浮いてから投げ返されるまで
  //  far 飛距離の倍率 / guard あごを閉じているあいだは差し込めない
  foes: {
    kana: { scale: 0.74, insertAt: 2.3, noticeAt: 3.6, patience: [2.2, 3.4], telegraph: 0.7, pace: 0.8, order: 'front', regrip: {}, window: [1.0, 1.3], far: 1.35 },
    noko: { scale: 1.0, insertAt: 2.5, noticeAt: 4.0, patience: [0.7, 1.6], telegraph: 0.9, pace: 1.0, order: 'side', regrip: { 3: 0.45 }, window: [0.8, 1.05], far: 1.0, guard: true },
    big: { scale: 1.22, insertAt: 2.8, noticeAt: 4.4, patience: [0.7, 1.3], telegraph: 0.5, pace: 1.2, order: 'front', regrip: { 2: 0.4, 3: 0.6 }, window: [0.75, 1.0], far: 0.85 },
  },
  firstFoes: ['kana', 'noko', 'big'], // 最初の3匹の順。そのあとは3匹ごとに混ぜる
  // 3匹抜くごとに、少しずつ手ごわくなる
  level: { window: 0.08, minWindow: 0.45, patience: 0.1, minPatience: 0.5, regrip: 0.08 },
  between: { flyShown: 0.9, lick: 1.0, arrive: 1.9 }, // 落ちた相手を見せる時間、樹液をなめる時間、次の相手が来るまで
  approach: {
    start: 4.7,          // 開始時の間合い
    max: 5.4,            // これ以上は下がれない
    dragGain: 9,         // 画面の高さぶんなぞると進む距離
    maxSpeed: 5.5,       // なぞったときの最高速度
    keySpeed: 2.8,       // キーを押し続けたときの速度
  },
  lift: {
    legGaps: [0.32, 0.28, 0.32, 0.38, 0.5, 0.55], // 相手の足が1本ずつ浮く間隔
    gapJitter: [0.75, 1.3],  // 1本ごとのばらつき（覚えて連打、を防ぐ）
    paceJitter: [0.85, 1.4], // 1回ごとの全体の速さ
    regripDown: 0.28, regripUp: 0.32,
    stunBonus: 0.3,          // すきに差し込んだとき、早く浮く秒数
    releaseGrace: 0.25,      // 指を離しても組んだままでいられる時間
  },
  judge: {
    ippon: 4,            // この本数以上で投げが決まる
    slip: 3,             // この本数なら、少しずり落ちるだけ
    ownLimit: 3,         // 自分の足がこの本数浮くと投げ返される
  },
  opponent: {
    farPatience: [4.5, 7],   // 離れたままのとき、降りてくるまで
    ownLegTimes: [0.5, 0.85, 1.2], // 差し込まれて、指を離さないと足が浮く時刻
    holdTime: 1.1,           // しがみついて耐える時間
    stun: 1.3,               // 耐えたあとの、相手のすき
  },
  stagger: 0.8,          // 早すぎたときの、自分のすき。終わると必ず反撃が来る
  flick: {
    minSpeed: 0.75,      // はじきと見なす速さ（画面の高さ／秒）
    fullSpeed: 3.2,      // 最大の強さになる速さ
    minTravel: 0.035,    // 最低限動かす長さ（画面の高さ比）
    settleSpeed: 0.35,   // 差し込んだあと、一度この速さまで落ち着くとはじける
  },
  distance: { base: 2.4, perLeg: 0.7, power: 1.2, wait: 2.2 }, // 飛距離(m)
  // 紙一重。4本目が浮いてから投げ返されるまでの、この割合を過ぎて投げたとき（自分の足は必ず2本浮いている）
  close: { from: 0.65, slowmo: 0.14, slowmoTime: 1.15, shown: 1600 },
  flight: {
    slowmo: 0.2, slowmoTime: 0.75, // 投げた瞬間のスロー（実時間）
    speedOut: 3.0, speedUp: 7.0, gravity: 16, spin: 8.5,
    reach: [0.5, 0.12],            // 飛距離(m)が伸びるほど、実際の軌道も遠くなる（基本, 1mごと）
    branches: [-6.5, -13],         // 落ちる途中で枝葉に当たる高さ
    bounceUp: 2.6, bounceKeep: 0.8, // 当たったときのはね上がりと、横の勢いの残り
    fast: 3,                       // 落下中に触れると、この倍率で早送り
    shots: { toss: 0.1, spin: 0.62, branch: 0.1, land: 0.4 }, // 連続写真を撮る時刻（投げてから2つ、当たってから、着地してから）
  },
  retry: { max: 3, seconds: 8 }, // アプリの「広告を見てやり直す」。1ゲームの上限と、案内を出しておく秒数
  daily: { levels: [0, 3, 6, 9] }, // 今日の一番の手ごわさ（何匹抜いたあとに相当するか）。日付で選ぶ
  // 画質の段階。重いと感じたら1つずつ下げる。plain は飾りの葉とほたるを消す
  quality: {
    steps: [{ dpr: 2 }, { dpr: 1.5 }, { dpr: 1.25 }, { dpr: 1 }, { dpr: 1, plain: true }, { dpr: 0.8, plain: true }],
    desktop: 0, mobile: 1, weak: 3, // 最初の段階
    slowFrameMs: 21,                // 1コマがこれより長いと下げる
  },
};
