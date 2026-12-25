// 遊びの手ざわりは、すべてこのファイルで調整する。時間は秒、距離は「虫の体半分」くらいが1。
export const TUNING = {
  approach: {
    start: 4.7,          // 開始時の間合い
    insertAt: 2.5,       // ここまで近づくと角が差し込まれる
    max: 5.4,            // これ以上は下がれない
    dragGain: 9,         // 画面の高さぶんなぞると進む距離
    maxSpeed: 5.5,       // なぞったときの最高速度
    keySpeed: 2.8,       // キーを押し続けたときの速度
  },
  lift: {
    legGaps: [0.32, 0.28, 0.32, 0.38, 0.5, 0.55], // 相手の足が1本ずつ浮く間隔
    gapJitter: [0.75, 1.3],  // 1本ごとのばらつき（覚えて連打、を防ぐ）
    paceJitter: [0.85, 1.4], // 1回ごとの全体の速さ
    regripChance: 0.4,       // 3本目のあと、相手が踏ん張り直す確率
    regripDown: 0.28, regripUp: 0.32,
    stunBonus: 0.3,          // すきに差し込んだとき、早く浮く秒数
    releaseGrace: 0.25,      // 指を離しても組んだままでいられる時間
  },
  judge: {
    ippon: 4,            // この本数以上で投げが決まる
    slip: 3,             // この本数なら、少しずり落ちるだけ
    ownLimit: 3,         // 自分の足がこの本数浮くと投げ返される
    window: [0.75, 1.0], // 相手の4本目が浮いてから、投げ返されるまでの時間
  },
  opponent: {
    noticeAt: 3.9,           // この間合いで相手が警戒する
    patience: [1.0, 2.0],    // 警戒してから先に仕掛けてくるまで
    farPatience: [4.5, 7],   // 離れたままのとき、降りてくるまで
    telegraph: 0.5,          // 仕掛ける前の構え（この間に差し込めば勝ち）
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
  flight: {
    slowmo: 0.2, slowmoTime: 0.75, // 投げた瞬間のスロー（実時間）
    speedOut: 3.0, speedUp: 6.2, gravity: 9, spin: 7.5,
  },
  quality: { mobileDpr: 1.5, desktopDpr: 2, minDpr: 1, slowFrameMs: 21 },
};
