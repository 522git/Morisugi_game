{
  const $ = (i) => document.getElementById(i),
    cv = $("g"),
    c = cv.getContext("2d"),
    R = Math.random,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* ===== 調整用の設定 ===== */
  const MAX = 112,
    FREE = 7,
    SLOPE = 2.3; // こぼれる量、許される誤差、減点のきつさ
  const GRAB = [6.5, 10],
    PACE = [0.56, 0.44]; // ひとつかみの量(最小,最大)、つかむ1往復の秒数(小,大)
  const SZ = [
    { n: "小ラーメン", b: 1, k: [1, 1, 1, 1] },
    { n: "大ラーメン", b: 1.2, k: [1.4, 1.3, 1.35, 1.25] },
  ]; // b:丼の大きさ k:ヤサイ,カラメ,アブラ,ニンニクの倍率
  const UNIT = [
    [5, "g"],
    [0.5, "ml"],
    [1, "g"],
    [0.4, "g"],
  ]; // 画面に出す量への換算
  const LV = [
    ["抜き", 0],
    ["少なめ", 20],
    ["ふつう", 42],
    ["マシ", 66],
    ["マシマシ", 90],
  ];
  const TOP = [
    // over/under: [少しずれ, 大きくずれ]
    {
      n: "ヤサイ",
      sp: 27,
      over: [
        "ヤサイがちょっと多くて、麺にたどり着くまでが長い。",
        "ヤサイが山脈。麺を掘り当てる前に満腹になった。",
      ],
      under: ["ヤサイはもう一声ほしかった。", "ヤサイが少なすぎて、丼の中が更地だった。"],
    },
    {
      n: "カラメ",
      sp: 38,
      over: ["タレが少し濃いめ。水をおかわりした。", "しょっぱい！水を5杯飲んだ。"],
      under: ["味が少しぼやけていた。", "タレを入れ忘れた？ほぼお湯の味がした。"],
    },
    {
      n: "アブラ",
      sp: 34,
      over: ["アブラが少し重たい。", "アブラの海で麺が溺れていた。"],
      under: ["アブラのコクがもう少しほしい。", "アブラがほぼ行方不明。さっぱりしに来たわけじゃない。"],
    },
    {
      n: "ニンニク",
      sp: 36,
      over: [
        "ニンニクが少し強め。明日は人に会えない。",
        "ニンニクが多すぎて、帰りの電車で周りに誰もいなくなった。",
      ],
      under: ["ニンニクのパンチが少し弱い。", "ニンニクの気配がない。探しながら食べ終わった。"],
    },
  ];
  const NUKI = [
    "",
    "",
    "アブラは抜きと言ったのに、しっかり光っていた。",
    "ニンニク抜きと言ったのに入っていた。このあと商談なのに。",
  ];
  /* st:厳しさ(1が標準) h:星1〜5の第一声 */
  const CU = [
    {
      n: "腹ぺこ学生のタクミ",
      st: 0.9,
      skin: "#f3c08f",
      hair: "#2a1c18",
      cl: "#27304a",
      k: "spike",
      h: [
        "バイト代を返してほしい。",
        "うーん、今日はハズレ。",
        "まあ、腹はふくれた。",
        "うまい！また来る！",
        "最高！明日も来る！明後日も来る！",
      ],
    },
    {
      n: "初来店のミサキ",
      st: 0.75,
      skin: "#f8d0aa",
      hair: "#6b3420",
      cl: "#e98a7a",
      k: "long",
      h: [
        "呪文を練習してきたのに、悲しい。",
        "思っていたのと違いました。",
        "初めてでしたが、完食できました。",
        "緊張したけど、来てよかった！",
        "コールが通じた！感動しました！",
      ],
    },
    {
      n: "残業明けの会社員",
      st: 1,
      skin: "#efbd90",
      hair: "#1f1a1a",
      cl: "#4d5560",
      k: "suit",
      h: [
        "疲れた体にとどめを刺された。",
        "残業よりつらい一杯。",
        "可もなく不可もなく。",
        "今日の疲れが飛んだ。",
        "この一杯のために働いている。",
      ],
    },
    {
      n: "筋トレ帰りのリク",
      st: 1,
      skin: "#d99a66",
      hair: "#3a2418",
      cl: "#f4f4f4",
      k: "tank",
      h: [
        "筋肉が泣いている。",
        "これでは筋肉が喜ばない。",
        "筋肉は「普通」と言っている。",
        "いいパンプだ！",
        "ナイスバルク！この丼、仕上がってる！",
      ],
    },
    {
      n: "常連のゲンさん",
      st: 1.15,
      skin: "#e3a877",
      hair: "#dcdcdc",
      cl: "#2f6b8f",
      k: "towel",
      h: [
        "大将、店をたたむ気か。",
        "腕が落ちたな。",
        "まあ、いつもの味だ。",
        "さすが大将、わかってる。",
        "20年通って、今日が一番だ。",
      ],
    },
    {
      n: "旅行中のレオ",
      st: 0.85,
      skin: "#f7cfae",
      hair: "#e0a12e",
      cl: "#3a8f5c",
      k: "cap",
      h: [
        "日本で一番悲しい食事でした。",
        "注文、伝わりませんでしたか？",
        "大きい。とにかく大きい。",
        "ワンダフル！写真も撮りました。",
        "このために、また日本に来ます！",
      ],
    },
    {
      n: "夜勤明けのユイ",
      st: 1,
      skin: "#f6cba3",
      hair: "#33211f",
      cl: "#7fc4c9",
      k: "bun",
      h: [
        "夜勤よりこたえました。",
        "眠気は覚めました。悪い意味で。",
        "おなかは満たされました。",
        "夜勤明けの体にしみました。",
        "ごほうび完璧。よく眠れます。",
      ],
    },
    {
      n: "麺評論家の黒丸",
      st: 1.35,
      skin: "#ecb98c",
      hair: "#4a4a4a",
      cl: "#3a1f38",
      k: "critic",
      h: [
        "論評に値しない。",
        "基本からやり直しなさい。",
        "及第点。それ以上でも以下でもない。",
        "この盛り、なかなかの技術だ。",
        "丼の上に宇宙を見た。脱帽です。",
      ],
    },
  ];
  /* ===== 状態 ===== */
  let s = { ph: "title", i: 0, step: 0, am: [0, 0, 0, 0], ord: [4, 3, 3, 2], res: [], cu: 4, sz: 1 };
  let hold = false,
    ht = 0,
    wait = 0,
    mood = 3,
    W = 0,
    H = 0,
    B = 0,
    U = 0,
    base = 0,
    CX = 0,
    TP = 104,
    pid = null,
    X = 0,
    Y = 0,
    T = 0,
    fall = [],
    shake = 0,
    sl = 0,
    flow = 1,
    tg = { p: 0, load: 0, goal: 0, fin: false },
    mute = false,
    ac,
    osc,
    gn;
  const cust = () => CU[s.cu];
  const stars = (n) => "<b>" + "★".repeat(n) + "</b>" + "★".repeat(5 - n);
  const mean = () => (s.res.length ? s.res.reduce((a, r) => a + r.st, 0) / s.res.length : 0);
  function order() {
    let o;
    do {
      o = [0, 1, 2, 3].map((t) => {
        const r = R();
        return r < 0.12 ? (t > 1 ? 0 : 1) : r < 0.28 ? 1 : r < 0.5 ? 2 : r < 0.78 ? 3 : 4;
      });
    } while (new Set(o).size < 2);
    return o;
  }
  function begin() {
    s.i = 0;
    s.res = [];
    next();
  }
  function next() {
    s.step = 0;
    s.am = [0, 0, 0, 0];
    s.ord = s.i ? order() : [3, 2, 3, 1];
    let n;
    do n = Math.floor(R() * CU.length);
    while (n === s.cu);
    s.cu = n;
    s.sz = s.i ? +(R() < 0.5) : 0;
    size();
    tg = { p: 0, load: 0, goal: 0, fin: false };
    s.ph = "pour";
    mood = 3;
    fall = [];
    ui();
  }
  function score() {
    const k = cust(),
      d = s.am.map((a, i) => {
        const t = LV[s.ord[i]][1];
        return a - t + (t === 0 && a > 0 ? 10 : 0);
      });
    const p = d.map((e) => clamp(100 - Math.max(0, Math.abs(e) - FREE) * SLOPE * k.st, 0, 100));
    const v = (p.reduce((a, b) => a + b) / 4) * 0.6 + Math.min(...p) * 0.4,
      st = v >= 90 ? 5 : v >= 72 ? 4 : v >= 50 ? 3 : v >= 28 ? 2 : 1;
    const w = d
      .map((e, i) => ({ e, i, x: Math.abs(e) }))
      .filter((o) => o.x > 12)
      .sort((a, b) => b.x - a.x)
      .slice(0, 2);
    const m = w.map(({ e, i, x }) =>
      s.ord[i] === 0 ? NUKI[i] : TOP[i][e > 0 ? "over" : "under"][x > 28 ? 1 : 0],
    );
    return { st, who: k.n, txt: k.h[st - 1] + (m.length ? m.join("") : "コールどおりの盛りだった。") };
  }
  /* ===== 画面表示 ===== */
  function ui() {
    const p = s.ph,
      play = p === "pour" || p === "gap" || p === "react";
    $("start").hidden = p !== "title";
    $("rev").hidden = p !== "review";
    $("end").hidden = p !== "end";
    $("tip").hidden = !play;
    $("call").hidden = !play;
    $("cnt").textContent = p === "title" ? "" : `${s.i + 1}杯目`;
    $("avg").textContent = s.res.length ? "★" + mean().toFixed(1) : "";
    if (play) {
      const k = cust();
      $("who").innerHTML =
        `<span>${k.n}${k.st > 1.1 ? "（量に厳しい）" : k.st < 0.9 ? "（やさしい）" : ""}</span><em class="${s.sz ? "" : "s"}">${SZ[s.sz].n}</em>`;
      $("ord").innerHTML = TOP.map(
        (t, i) =>
          `<div class="${i === s.step && p !== "react" ? "on" : i < s.step || p === "react" ? "ok" : ""}">${t.n}<b>${LV[s.ord[i]][0]}</b></div>`,
      ).join("");
      $("t1").textContent = p === "react" ? "へい、お待ち！" : `${TOP[s.step].n}を長押し`;
      $("t2").textContent =
        p === "react"
          ? ""
          : s.ord[s.step] === 0
            ? "抜きは軽くタップ"
            : s.step === 0
              ? "押している間、つかんでは盛る。離すと止まる"
              : "見た目で量を決めて離す";
    }
    if (p === "review") {
      const r = s.res[s.res.length - 1];
      $("nm").textContent = r.who + "の口コミ（" + SZ[s.sz].n + "）";
      $("rs").innerHTML = stars(r.st);
      $("rs").setAttribute("aria-label", "星" + r.st);
      $("txt").textContent = r.txt;
      $("rows").innerHTML = TOP.map((t, i) => {
        const g = LV[s.ord[i]][1],
          d = Math.round(s.am[i] - g),
          ok = Math.abs(d) <= FREE && !(g === 0 && d);
        return `<div class="row"><span>${t.n}</span><div class="bar"><i style="width:${(s.am[i] / MAX) * 100}%"></i><u style="left:${(g / MAX) * 100}%"></u></div><em class="${ok ? "" : "bad"}">${ok ? "ぴったり" : Math.max(1, Math.round(Math.abs(d) * SZ[s.sz].k[i] * UNIT[i][0])) + UNIT[i][1] + " " + (d > 0 ? "多い" : "少ない")}</em></div>`;
      }).join("");
    }
    if (p === "end") {
      const a = mean();
      $("fin").textContent = "★" + a.toFixed(1);
      $("rank").textContent = `${s.res.length}杯を提供。` + rank(a);
      $("list").innerHTML = s.res
        .map((r) => `<li><strong>${r.who}</strong><span class="st">${stars(r.st)}</span><br>${r.txt}</li>`)
        .join("");
      $("end").scrollTop = 0;
    }
  }
  const rank = (a) =>
    a >= 4.7
      ? "伝説の盛り師。行列が駅まで続いています。"
      : a >= 4
        ? "地元で評判の人気店。"
        : a >= 3
          ? "悪くない。のびしろのある店。"
          : a >= 2
            ? "客足が遠のいています。"
            : "明日から看板を「更地」に変えましょう。";
  /* ===== 音 ===== */
  function audio() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
    } catch (e) {}
  }
  function tone(f, d, v = 0.08, at = 0) {
    if (!ac || mute) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + at;
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + d);
  }
  function hum(on) {
    if (on && ac && !mute) {
      osc = ac.createOscillator();
      gn = ac.createGain();
      osc.type = "triangle";
      gn.gain.value = 0.05;
      osc.connect(gn).connect(ac.destination);
      osc.start();
    } else if (!on && osc) {
      osc.stop();
      osc = null;
    }
  }
  /* ===== 操作 ===== */
  function down() {
    if (s.ph !== "pour" || hold) return;
    if (tg.fin) return;
    audio();
    hold = true;
    ht = 0;
    flow = 0.8 + R() * 0.5;
    if (s.step) hum(true);
  }
  function up() {
    if (!hold) return;
    hold = false;
    hum(false);
    if (!s.step) {
      // ヤサイ：つかんだ分は最後に盛りきる
      if (tg.goal === 0 && ht < 0.13) {
        tg.p = 0;
        tg.load = 0;
      } else if (tg.load || tg.goal === 0) {
        tg.fin = true;
        return;
      }
    } else if (ht < 0.13) s.am[s.step] = 0;
    done();
  }
  function done() {
    tg.fin = false;
    tone(520, 0.12);
    s.ph = "gap";
    wait = 0.45;
  }
  function tick(dt) {
    T += dt;
    const on = s.step === 0 && (s.ph === "pour" || s.ph === "gap") ? 1 : 0;
    sl += (on - sl) * Math.min(1, dt * 9);
    X = CX + sl * (U * 0.16 + (B - U) * 0.3);
    shake = Math.max(0, shake - dt);
    if (hold) ht += dt;
    if (s.ph === "pour" && !s.step && (hold || tg.fin)) {
      const q = tg.p;
      tg.p += dt / PACE[s.sz];
      if (q < 0.35 && tg.p >= 0.35) {
        tg.load = (GRAB[0] + R() * (GRAB[1] - GRAB[0])) / SZ[s.sz].k[0];
        tone(210, 0.06, 0.06);
      }
      if (q < 0.75 && tg.p >= 0.75) {
        for (let i = 0; i < 14; i++)
          fall.push({ x: (R() - 0.5) * U * 0.17, y: (R() - 0.5) * U * 0.08, v: U * 0.5, t: 0, r: R() * 6 });
        tg.goal += tg.load;
        tg.load = 0;
        tone(150, 0.09, 0.09);
        if (tg.goal >= MAX) {
          tg.goal = MAX;
          shake = 0.4;
          tone(110, 0.4, 0.15);
          hold = false;
          done();
        } else if (tg.fin) done();
      }
    }
    if (!s.step && (s.ph === "pour" || s.ph === "gap")) {
      s.am[0] = Math.min(tg.goal, s.am[0] + 75 * dt);
      if (tg.p >= 0.75 && !(hold && s.ph === "pour")) tg.p = Math.min(1, tg.p + dt / PACE[s.sz]);
      if (tg.p >= 1) tg.p -= 1;
    }
    if (hold && s.step) {
      const t = TOP[s.step];
      s.am[s.step] += (t.sp / SZ[s.sz].k[s.step]) * flow * (1 + 0.3 * Math.sin(T * 4)) * dt;
      if (osc) osc.frequency.value = 210 + Math.sin(T * 30) * 12;
      if (R() < dt * 45) fall.push({ x: (R() - 0.5) * U * 0.16, y: 0, v: U * 0.9, t: s.step, r: R() * 6 });
      if (s.am[s.step] >= MAX) {
        s.am[s.step] = MAX;
        shake = 0.4;
        tone(110, 0.4, 0.15);
        up();
      }
    }
    for (const f of fall) {
      f.y += f.v * dt;
      f.v += U * 4 * dt;
    }
    fall = fall.filter((f) => f.y < U * 0.3);
    if (s.ph === "gap" && (wait -= dt) <= 0) {
      if (!s.step) s.am[0] = tg.goal;
      if (s.step < 3) {
        s.step++;
        s.ph = "pour";
      } else {
        const r = score();
        s.res.push(r);
        mood = r.st;
        s.ph = "react";
        wait = 1.3;
        (r.st > 3 ? [523, 659, 784] : r.st > 2 ? [440, 440] : [300, 220]).forEach((f, i) =>
          tone(f, 0.25, 0.09, i * 0.13),
        );
      }
      ui();
    } else if (s.ph === "react" && (wait -= dt) <= 0) {
      s.ph = "review";
      ui();
    }
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (pid !== null && hold) return;
    pid = e.pointerId;
    cv.focus({ preventScroll: true });
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    down();
  });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"])
    cv.addEventListener(n, (e) => {
      if (e.pointerId === pid) {
        pid = null;
        up();
      }
    });
  for (const n of ["touchstart", "touchmove"])
    cv.addEventListener(n, (e) => e.preventDefault(), { passive: false });
  addEventListener("gesturestart", (e) => e.preventDefault());
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      if (!e.repeat) down();
    }
  });
  addEventListener("keyup", (e) => {
    if (e.code === "Space") up();
  });
  addEventListener("blur", up);
  document.addEventListener("visibilitychange", () => document.hidden && up());
  $("go").onclick = () => {
    audio();
    begin();
    cv.focus();
  };
  $("nx").onclick = () => {
    s.i++;
    next();
    cv.focus();
  };
  $("fi").onclick = () => {
    s.ph = "end";
    ui();
  };
  $("re").onclick = () => {
    begin();
    cv.focus();
  };
  $("snd").onclick = () => {
    mute = !mute;
    $("snd").textContent = mute ? "音なし" : "音あり";
  };
  $("cp").onclick = async () => {
    const a = mean();
    try {
      await navigator.clipboard.writeText(
        `盛りすぎラーメン屋の${s.res.length}杯提供、評価は★${a.toFixed(1)}！\n${rank(a)}\n${s.res.map((r) => "★" + r.st).join(" ")}`,
      );
      $("cp").textContent = "コピーしました";
    } catch (e) {
      $("cp").textContent = "コピーできません";
    }
    setTimeout(() => ($("cp").textContent = "結果をコピー"), 1800);
  };
  /* ===== 絵 ===== */
  const el = (x, y, a, b, f) => {
    c.beginPath();
    c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  };
  const line = (p, w, col) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    p.length > 4 ? c.quadraticCurveTo(p[2], p[3], p[4], p[5]) : c.lineTo(p[2], p[3]);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.lineCap = "round";
    c.stroke();
  };
  const rr = (x, y, w, h, r, f) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = f;
    c.fill();
  };
  const vw = (a) => 0.16 + (0.19 * Math.min(a, 100)) / 100,
    vh = (a) => (0.64 * a) / 100,
    prof = (u) => 1 - Math.pow(Math.abs(u), 1.5),
    topH = () => B * vh(s.am[0]),
    surf = (u) => -vh(s.am[0]) * prof(u);
  /* --- 具の質感：実物の写真を見て、1片ずつ陰影つきの部品として先に描いておく --- */
  const Q = 160,
    rnd = (a, b) => a + R() * (b - a),
    pick = (a) => a[Math.floor(R() * a.length)];
  function sprite(f, tone) {
    // tone 0:明 1:中 2:陰
    const e = document.createElement("canvas");
    e.width = e.height = Q;
    const g = e.getContext("2d");
    g.lineCap = g.lineJoin = "round";
    g.translate(Q / 2, Q / 2);
    f(g);
    if (tone) {
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = tone === 1 ? "rgba(150,120,50,.08)" : "rgba(120,88,30,.2)";
      g.fillRect(-Q, -Q, Q * 2, Q * 2);
    }
    return e;
  }
  const set = (n, f) => [0, 1, 2].map((k) => Array.from({ length: n }, () => sprite(f, k)));
  const curve = (g, p, w, s, dx = 0, dy = 0) => {
    g.beginPath();
    g.moveTo(p[0] + dx, p[1] + dy);
    g.bezierCurveTo(p[2] + dx, p[3] + dy, p[4] + dx, p[5] + dy, p[6] + dx, p[7] + dy);
    g.lineWidth = w;
    g.strokeStyle = s;
    g.stroke();
  };
  // もやし：白く半透明の太い軸、先はしだいに細いひげ根。豆は描かない
  const SPR = set(18, (g) => {
    const hook = R() < 0.3,
      p = hook
        ? [-46, rnd(14, 30), -74, -26, -34, rnd(-40, -26), 66, rnd(-6, 22)]
        : [-64, rnd(-16, 16), rnd(-40, -16), rnd(-38, 38), rnd(10, 36), rnd(-34, 34), 68, rnd(-16, 16)],
      w = rnd(11.5, 16),
      N = 30,
      at = (k) => {
        const m = 1 - k,
          b = [m * m * m, 3 * m * m * k, 3 * m * k * k, k * k * k];
        return [0, 1].map((d) => b.reduce((a, v, n) => a + v * p[n * 2 + d], 0));
      },
      wd = (k) => w * (k < 0.06 ? 0.72 + k * 4.6 : k < 0.62 ? 1 : Math.max(0.14, 1 - (k - 0.62) * 2.5)),
      run = (z, f, dx, dy, k0 = 0, k1 = 1) => {
        for (let n = 0; n < N; n++) {
          const a = n / N,
            b = (n + 1) / N;
          if (a < k0 || b > k1) continue;
          const A = at(a),
            B2 = at(b);
          g.beginPath();
          g.moveTo(A[0] + dx, A[1] + (dy * wd(a)) / w);
          g.lineTo(B2[0] + dx, B2[1] + (dy * wd(b)) / w);
          g.lineWidth = wd(a) * z;
          g.strokeStyle = typeof f === "string" ? f : f(a);
          g.stroke();
        }
      },
      mx = (a, b, k) => `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * k))})`,
      tl = (k) => clamp((k - 0.6) / 0.4, 0, 1);
    run(1.12, "rgba(104,78,30,.3)", 1, 4);
    run(1, (k) => mx([208, 196, 152], [198, 158, 112], tl(k)), 0, 0);
    run(0.84, (k) => mx([238, 232, 206], [222, 192, 150], tl(k)), 0, -1);
    run(0.56, (k) => mx([252, 249, 236], [238, 218, 186], tl(k)), 0, -w * 0.12);
    run(0.2, "#ffffff", 0, -w * 0.24, 0.05, 0.66);
    run(0.12, "rgba(255,255,255,.55)", 0, w * 0.27, 0.12, 0.55);
  });
  // キャベツ：ざく切りの切れ端。多くは白く透け、緑の濃い葉は少しだけ
  const CAB = set(16, (g) => {
    const green = R() < 0.45,
      a = rnd(48, 66),
      b = rnd(20, 34),
      q = [
        [-a, -b * rnd(0.5, 1)],
        [-a * 0.2, -b * rnd(0.9, 1.25)],
        [a * rnd(0.75, 1), -b * rnd(0.6, 1.1)],
        [a * rnd(0.8, 1.05), b * rnd(0.1, 0.6)],
        [a * rnd(0.1, 0.4), b * rnd(0.8, 1.15)],
        [-a * rnd(0.7, 1), b * rnd(0.5, 1)],
      ],
      wav = Array.from({ length: q.length }, () => rnd(-9, 9)),
      path = (dx, dy) => {
        g.beginPath();
        g.moveTo(q[0][0] + dx, q[0][1] + dy);
        q.forEach((u, n) => {
          const v = q[(n + 1) % q.length];
          g.bezierCurveTo(
            u[0] + (v[0] - u[0]) * 0.35 + dx,
            u[1] + (v[1] - u[1]) * 0.35 + wav[n] + dy,
            u[0] + (v[0] - u[0]) * 0.68 + dx,
            u[1] + (v[1] - u[1]) * 0.68 - wav[n] + dy,
            v[0] + dx,
            v[1] + dy,
          );
        });
        g.closePath();
      };
    path(2, 7);
    g.fillStyle = "rgba(66,60,34,.36)";
    g.fill();
    path(0, 2);
    g.fillStyle = green ? "#6fa038" : "#b9c283";
    g.fill();
    path(0, 0);
    const G = g.createLinearGradient(-a, b * 0.6, a, -b * 0.6);
    (green
      ? ["#eef4cc", "#b9dc78", "#8cc648"]
      : ["#fafae6", "#e6edc2", pick(["#c4d990", "#cfe0a2", "#dbe6b6"])]
    ).forEach((f, n) => G.addColorStop(n / 2, f));
    g.fillStyle = G;
    g.fill();
    g.save();
    g.clip();
    // 葉の折れとしわ
    for (let n = 0; n < 4; n++) {
      const x = rnd(-a * 0.8, a * 0.6),
        z = rnd(-16, 16);
      curve(
        g,
        [x, -b * 1.4, x + z, -b * 0.4, x + z * 1.6, b * 0.4, x + z * 0.8, b * 1.5],
        rnd(8, 17),
        n % 2 ? "rgba(255,255,248,.5)" : green ? "rgba(52,110,18,.2)" : "rgba(140,146,96,.22)",
      );
    }
    if (R() < 0.4)
      curve(
        g,
        [-a * 1.1, rnd(-6, 8), -a * 0.4, rnd(-6, 6), a * 0.3, rnd(-8, 4), a * 1.1, rnd(-12, 2)],
        rnd(9, 14),
        "rgba(255,255,246,.72)",
      );
    for (let n = 0; n < 3; n++) {
      g.fillStyle = "rgba(255,255,255,.75)";
      g.beginPath();
      g.ellipse(
        rnd(-a * 0.6, a * 0.5),
        rnd(-b * 0.6, b * 0.2),
        rnd(5, 13),
        rnd(1.5, 3),
        rnd(-0.5, 0.2),
        0,
        7,
      );
      g.fill();
    }
    g.restore();
    path(0, -0.5);
    g.lineWidth = 2;
    g.strokeStyle = green ? "rgba(226,246,178,.8)" : "rgba(255,255,250,.85)";
    g.stroke();
  });
  // 背脂：ぷるっとした不ぞろいの塊
  const ABU = set(10, (g) => {
    const b = Array.from({ length: 8 }, () => [rnd(-36, 36), rnd(-20, 20), rnd(15, 28)]),
      all = (dx, dy, k, f) => {
        g.fillStyle = f;
        for (const q of b) {
          g.beginPath();
          g.ellipse(q[0] + dx, q[1] + dy, q[2] * k, q[2] * k * 0.84, 0, 0, 7);
          g.fill();
        }
      };
    all(3, 9, 1.05, "rgba(96,52,12,.45)");
    all(0, 3, 1.04, "#b98448");
    all(0, 0, 1, "#d9b27e");
    all(-3, -4, 0.76, "#e8cda3");
    all(-5, -7, 0.4, "#f6e6c8");
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "rgba(160,96,40,.28)";
      g.beginPath();
      g.ellipse(rnd(-34, 34), rnd(-8, 22), rnd(4, 10), rnd(2, 5), rnd(0, 3), 0, 7);
      g.fill();
    }
    for (let i = 0; i < 7; i++) {
      const q = pick(b);
      g.fillStyle = "rgba(255,255,255,.92)";
      g.beginPath();
      g.ellipse(q[0] - q[2] * 0.35 + rnd(-4, 4), q[1] - q[2] * 0.45, rnd(2, 7), rnd(1.5, 3), -0.4, 0, 7);
      g.fill();
    }
  });
  // 刻みニンニク：角ばった粒と水気
  const NIN = set(9, (g) => {
    const n = 6,
      q = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 6.283 + rnd(-0.3, 0.3),
          d = rnd(38, 62);
        return [Math.cos(a) * d, Math.sin(a) * d * 0.8];
      }),
      poly = (k, dx, dy, f) => {
        g.beginPath();
        q.forEach((a, i) => g[i ? "lineTo" : "moveTo"](a[0] * k + dx, a[1] * k + dy));
        g.closePath();
        g.fillStyle = g.strokeStyle = f;
        g.lineWidth = 8;
        g.fill();
        g.stroke();
      };
    poly(1, 3, 11, "rgba(120,80,10,.45)");
    poly(1, 0, 3, "#cfa94c");
    poly(0.95, 0, -1, pick(["#f0dc92", "#f5e6ab", "#ead07c"]));
    poly(0.62, -6, -8, "#fbf2cd");
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(-16, -20, 10, 5, -0.5, 0, 7);
    g.fill();
  });
  // 豚：煮豚の断面。しょうゆ色の縁、脂の層、肉の繊維
  const PORK = [0, 1].map(() => {
    const e = document.createElement("canvas");
    e.width = 360;
    e.height = 300;
    const g = e.getContext("2d");
    g.translate(180, 140);
    g.lineCap = "round";
    const j = Array.from({ length: 14 }, () => rnd(0.93, 1.05)),
      blob = (k, dx, dy) => {
        g.beginPath();
        for (let i = 0; i <= 14; i++) {
          const f = (n) => {
              const a = (n / 14) * 6.283,
                d = j[n % 14] * k;
              return [Math.cos(a) * 150 * d + dx, Math.sin(a) * 108 * d + dy];
            },
            a = f(i),
            b = f(i + 1),
            m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          i ? g.quadraticCurveTo(...a, ...m) : g.moveTo(...m);
        }
        g.closePath();
      };
    for (let y = 30; y > 0; y -= 2) {
      blob(1, y * 0.35, y);
      g.fillStyle = y > 20 ? "#4a2412" : y > 8 ? "#74401f" : "#8a5029";
      g.fill();
    }
    blob(1, 0, 0);
    let q = g.createRadialGradient(-30, -30, 10, 0, 0, 160);
    q.addColorStop(0, "#d9ad92");
    q.addColorStop(0.6, "#c08d70");
    q.addColorStop(0.86, "#9d6240");
    q.addColorStop(1, "#6b3718");
    g.fillStyle = q;
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 420; i++) {
      const a = rnd(0, 6.283),
        d = Math.sqrt(R()) * 140,
        x = Math.cos(a) * d,
        y = Math.sin(a) * d * 0.7,
        l = rnd(5, 18),
        k = a + 1.57;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(k) * l, y + Math.sin(k) * l * 0.7);
      g.lineWidth = rnd(1, 3);
      g.strokeStyle = pick(["rgba(110,58,34,.32)", "rgba(236,200,178,.4)", "rgba(150,92,66,.32)"]);
      g.stroke();
    }
    for (const [k, w, f] of [
      [0.8, 17, "rgba(224,184,140,.9)"],
      [0.8, 10, "#f3dfc0"],
      [0.8, 3, "#fff6e4"],
    ]) {
      g.beginPath();
      for (let a = 0.5; a < 5.6; a += 0.12) {
        const d = k * (1 + 0.05 * Math.sin(a * 5)) - (a > 4.2 ? (a - 4.2) * 0.28 : 0);
        g.lineTo(Math.cos(a) * 142 * d, Math.sin(a) * 101 * d);
      }
      g.lineWidth = w;
      g.strokeStyle = f;
      g.stroke();
    }
    for (let i = 0; i < 8; i++)
      curve(
        g,
        [
          rnd(-70, 0),
          rnd(-45, 45),
          rnd(-40, 20),
          rnd(-40, 40),
          rnd(-10, 40),
          rnd(-40, 40),
          rnd(20, 80),
          rnd(-40, 40),
        ],
        rnd(2, 5),
        "rgba(243,222,192,.75)",
      );
    for (let i = 0; i < 16; i++) {
      g.fillStyle = "rgba(255,255,255,.5)";
      g.beginPath();
      g.ellipse(rnd(-110, 60), rnd(-75, 30), rnd(3, 12), rnd(1, 3), -0.4, 0, 7);
      g.fill();
    }
    g.restore();
    blob(1, 0, 0);
    g.lineWidth = 6;
    g.strokeStyle = "rgba(74,34,12,.75)";
    g.stroke();
    return e;
  });
  const put = (g, im, x, y, w, a = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.drawImage(im, -w / 2, -w / 2, w, w);
    g.restore();
  };
  /* 積もる位置（小、大の2組。大は粒の数が増える） */
  const VEG = SZ.map((z) => {
    const n = Math.round(480 * z.k[0]);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * MAX,
        u = R() + R() - 1;
      return {
        a,
        u,
        x: u * vw(a),
        y: -vh(a) * prof(u) + rnd(-0.02, 0.035),
        g: u * 1.15 + rnd(-0.75, 0.75) + (R() < 0.5 ? 3.14 : 0),
        k: R(),
        v: R(),
        l: rnd(0.15, 0.215),
      };
    });
  });
  const GAR = SZ.map((z) => {
    const n = Math.round(300 * z.k[3]);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * MAX,
        u = R() + R() - 1;
      return {
        a,
        u,
        x: u * (0.06 + (0.095 * a) / 100),
        y: ((-0.2 * a) / 100) * (1 - u * u) + rnd(-0.012, 0.016),
        g: rnd(0, 6),
        v: R(),
        l: rnd(0.026, 0.05),
      };
    });
  });
  const FAT = SZ.map((z) => {
    const n = Math.round(105 * z.k[2]);
    return Array.from({ length: n }, (_, i) => ({
      a: (i / n) * MAX,
      u: (R() + R() - 1) * (0.45 + (0.5 * i) / n),
      d: R() * R() * 0.5,
      g: rnd(-0.6, 0.6),
      v: R(),
      l: rnd(0.075, 0.155),
    })).map((o) => o);
  });
  const DRP = Array.from({ length: 18 }, (_, i) => ({
    a: i * 4,
    u: (i % 2 ? 1 : -1) * (i / 18) * 0.85,
    l: 0.3 + R() * 0.6,
  }));
  const NOO = Array.from({ length: 26 }, (_, i) => ({
    u: ((i % 13) - 6) / 7,
    y: rnd(0.15, 0.8),
    b: rnd(-0.05, 0.05),
    l: rnd(0.1, 0.17),
  }));
  const OIL = Array.from({ length: 60 }, () => {
    const a = R() * 6.283,
      d = 0.62 + R() * 0.34;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: rnd(0.004, 0.019) };
  });
  const im = (S, tone, v) => S[tone][Math.floor(v * S[tone].length)];
  const veg = (g, x, y, v, tone) =>
    v.k < 0.2
      ? put(g, im(CAB, tone, v.v), x, y, v.l * U * 1.08, v.g)
      : put(g, im(SPR, tone, v.v), x, y, v.l * U * 1.28, v.g);
  const HEAP = Array.from({ length: 150 }, () => ({
    u: R() + R() - 1,
    h: R(),
    g: rnd(-0.8, 0.8) + (R() < 0.5 ? 3.14 : 0),
    k: R(),
    v: R(),
    l: rnd(0.13, 0.18),
  })).sort((a, b) => a.h - b.h);
  const CL = Array.from({ length: 18 }, () => ({
    x: (R() + R() - 1) * 0.08,
    y: (R() + R() - 1) * 0.05,
    g: rnd(-1.2, 1.2),
    k: R(),
    v: R(),
    l: rnd(0.14, 0.19),
  }));
  const ease = (k) => k * k * (3 - 2 * k),
    mixv = (a, b, k) => a + (b - a) * k;
  function steel() {
    // ヤサイの入ったボール
    const x = X - B * 0.5 - U * 0.31 - (1 - sl) * U * 1.7,
      y = base - U * 0.2,
      w = U * 0.3,
      h = U * 0.085;
    el(x + U * 0.03, y + U * 0.21, w * 0.8, h * 0.7, "rgba(60,5,5,.4)");
    const g = c.createLinearGradient(x - w, 0, x + w, 0);
    [
      [0, "#8f979f"],
      [0.12, "#f4f6f7"],
      [0.3, "#b4bbc2"],
      [0.48, "#eef1f3"],
      [0.62, "#a3abb3"],
      [0.85, "#7a838c"],
      [1, "#c4cad0"],
    ].forEach((q) => g.addColorStop(...q));
    c.beginPath();
    c.moveTo(x - w, y);
    c.bezierCurveTo(x - w * 0.95, y + U * 0.16, x - w * 0.5, y + U * 0.225, x, y + U * 0.225);
    c.bezierCurveTo(x + w * 0.5, y + U * 0.225, x + w * 0.95, y + U * 0.16, x + w, y);
    c.fillStyle = g;
    c.fill();
    el(x, y, w, h, "#eef1f3");
    el(x, y + U * 0.006, w * 0.94, h * 0.86, "#7b848d");
    el(x, y + U * 0.01, w * 0.86, h * 0.74, "#c4b883");
    const top = U * 0.17 * (1 - (tg.goal / MAX) * 0.6);
    for (const v of HEAP)
      veg(
        c,
        x + v.u * w * 0.76,
        y + U * 0.03 - v.h * (top + U * 0.03) * (1 - v.u * v.u),
        v,
        v.u > 0.3 ? 2 : v.h < 0.5 ? 1 : 0,
      );
    return [x, y - top * 0.8];
  }
  function tongs([ax, ay]) {
    const p = tg.p,
      hx = ax,
      hy = ay - U * 0.17,
      dx = X,
      dy = Y - topH() - U * 0.3;
    let x,
      y,
      o = 1;
    if (p < 0.35) {
      x = ax;
      y = mixv(hy, ay, ease(Math.min(1, p / 0.2)));
      o = p < 0.2 ? 1 : 1 - ((p - 0.2) / 0.15) * 0.75;
    } else if (p < 0.75) {
      const k = ease((p - 0.35) / 0.4);
      x = mixv(ax, dx, k);
      y = mixv(ay, dy, k) - Math.sin(k * Math.PI) * U * 0.1;
      o = 0.25;
    } else {
      const k = ease(Math.min(1, (p - 0.75) / 0.25));
      x = mixv(dx, hx, k);
      y = mixv(dy, hy, k) - Math.sin(k * Math.PI) * U * 0.06;
    }
    const s1 = U * 0.1 * o + U * 0.014,
      jx = x + U * 0.2,
      jy = y - U * 0.46;
    const arm = (d, a, b) => {
      line([jx, jy, x + U * 0.09 + d * s1 * 1.7, y - U * 0.23, x + d * s1, y], U * 0.032, a);
      line(
        [jx - U * 0.005, jy, x + U * 0.085 + d * s1 * 1.7, y - U * 0.23, x + d * s1 - U * 0.005, y],
        U * 0.01,
        b,
      );
    };
    arm(1, "#68707a", "#a9b0b8");
    if (tg.load) for (const v of CL) veg(c, x + v.x * U, y + U * 0.02 + v.y * U, v, v.x > 0.03 ? 1 : 0);
    arm(-1, "#8f98a1", "#f6f8f9");
    el(jx, jy, U * 0.03, U * 0.03, "#4f565e");
  }
  function ladle() {
    const t = s.step,
      x = X - (t === 3 ? B * 0.29 : 0),
      y = Y - (t === 3 ? U * 0.12 : topH()) - U * 0.38 + Math.sin(T * 22) * U * 0.01,
      q = U * 0.14;
    line([x + q * 0.8, y, x + q * 2.2, y - q * 0.9, x + q * 3.6, y - q * 2], U * 0.03, "#6b6f76");
    line(
      [x + q * 0.8, y - 2, x + q * 2.2, y - q * 0.9 - 2, x + q * 3.6, y - q * 2 - 2],
      U * 0.008,
      "#c9ced4",
    );
    const g = c.createLinearGradient(x - q, 0, x + q, 0);
    g.addColorStop(0, "#8b9098");
    g.addColorStop(0.25, "#f2f4f6");
    g.addColorStop(0.6, "#a9b0b8");
    g.addColorStop(1, "#666d76");
    el(x, y, q, q * 0.3, "#d5dade");
    c.beginPath();
    c.arc(x, y, q, 0, Math.PI);
    c.fillStyle = g;
    c.fill();
    el(x, y, q * 0.86, q * 0.23, t === 1 ? "#2c1206" : "#a77a3c");
    if (t === 1) el(x - q * 0.3, y - q * 0.06, q * 0.3, q * 0.05, "rgba(255,220,180,.5)");
    else
      for (let i = 0; i < 9; i++)
        put(
          c,
          im(t === 2 ? ABU : NIN, 0, (i * 0.37) % 1),
          x + ((i % 5) - 2) * q * 0.32,
          y - q * 0.05 - (i > 4 ? q * 0.14 : 0),
          q * (t === 2 ? 0.75 : 0.36),
          i,
        );
  }
  function piece(f) {
    const x = X + f.x - (f.t === 3 ? B * 0.29 : 0),
      y = Y - (f.t === 3 ? U * 0.12 : topH()) - U * 0.3 + f.y,
      v = (f.r / 6) % 1;
    if (f.t === 0) veg(c, x, y, { k: v < 0.2 ? 0 : 1, v, l: 0.17, g: f.r }, 0);
    else if (f.t === 1) {
      line([x * 0.3 + X * 0.7, y - U * 0.07, x * 0.3 + X * 0.7, y], U * 0.014, "#4a200c");
    } else put(c, im(f.t === 2 ? ABU : NIN, 0, v), x, y, U * (f.t === 2 ? 0.1 : 0.045), f.r);
  }
  function person() {
    const k = s.ph === "title" ? CU[4] : cust(),
      r = U * 0.27,
      x = X,
      y =
        base -
        U * 1.52 +
        Math.sin(T * 2) * 2 -
        (s.ph === "react" && mood > 3 ? Math.abs(Math.sin(T * 9)) * r * 0.18 : 0),
      h = k.hair,
      wide = k.k === "tank" ? 1.35 : 1.1;
    if (k.k === "long") {
      c.beginPath();
      c.moveTo(x - r * 1.1, y);
      c.quadraticCurveTo(x - r * 1.5, y + r * 1.7, x - r * 0.8, y + r * 1.9);
      c.lineTo(x + r * 0.8, y + r * 1.9);
      c.quadraticCurveTo(x + r * 1.5, y + r * 1.7, x + r * 1.1, y);
      c.fillStyle = h;
      c.fill();
    }
    // 体
    c.beginPath();
    c.moveTo(x - r * 0.4, y + r * 0.95);
    c.quadraticCurveTo(x - r * wide * 1.7, y + r * 1.15, x - r * wide * 1.75, y + r * 5);
    c.lineTo(x + r * wide * 1.75, y + r * 5);
    c.quadraticCurveTo(x + r * wide * 1.7, y + r * 1.15, x + r * 0.4, y + r * 0.95);
    c.fillStyle = k.k === "tank" ? k.skin : k.cl;
    c.fill();
    c.save();
    c.clip();
    if (k.k === "tank") rr(x - r * 1.1, y + r * 1.5, r * 2.2, r * 3, r * 0.4, k.cl);
    if (k.k === "suit" || k.k === "critic") {
      c.beginPath();
      c.moveTo(x - r * 0.5, y + r * 0.9);
      c.lineTo(x, y + r * 2.3);
      c.lineTo(x + r * 0.5, y + r * 0.9);
      c.fillStyle = "#fff";
      c.fill();
      c.beginPath();
      c.moveTo(x - r * 0.13, y + r * 1.1);
      c.lineTo(x + r * 0.13, y + r * 1.1);
      c.lineTo(x + r * 0.16, y + r * 2.1);
      c.lineTo(x - r * 0.16, y + r * 2.1);
      c.fillStyle = "#c8201a";
      c.fill();
    }
    c.fillStyle = "rgba(30,10,20,.16)";
    c.fillRect(x + r * 0.9, y, r * 3, r * 5);
    c.restore();
    rr(x - r * 0.32, y + r * 0.6, r * 0.64, r * 0.75, r * 0.2, k.skin);
    // 顔
    if (k.k === "bun") el(x, y - r * 1.2, r * 0.45, r * 0.42, h);
    el(x - r * 0.98, y + r * 0.08, r * 0.2, r * 0.26, k.skin);
    el(x + r * 0.98, y + r * 0.08, r * 0.2, r * 0.26, k.skin);
    el(x, y, r, r * 1.08, k.skin);
    c.save();
    c.beginPath();
    c.ellipse(x, y, r, r * 1.08, 0, 0, 7);
    c.clip();
    el(x + r * 1.15, y + r * 0.35, r * 0.6, r * 1.3, "rgba(150,60,20,.17)");
    if (k.k !== "towel") {
      el(x, y - r * 0.95, r * 1.15, r * 0.62, h);
      if (k.k === "long" || k.k === "bun") el(x - r * 0.55, y - r * 0.62, r * 0.6, r * 0.42, h);
    }
    c.restore();
    if (k.k === "spike") {
      c.beginPath();
      c.moveTo(x - r * 1.02, y - r * 0.25);
      for (let i = 0; i <= 6; i++) {
        c.lineTo(x - r + i * r * 0.33 - r * 0.05, y - r * (1.1 + 0.45 * Math.sin(i * 0.52)));
        c.lineTo(x - r + (i + 0.5) * r * 0.32, y - r * (0.72 + 0.3 * Math.sin(i * 0.52)));
      }
      c.lineTo(x + r * 1.02, y - r * 0.25);
      c.lineTo(x, y - r * 0.6);
      c.fillStyle = h;
      c.fill();
    }
    if (k.k === "towel") {
      rr(x - r * 1.04, y - r * 0.82, r * 2.08, r * 0.36, r * 0.12, "#fff");
      line([x + r * 0.9, y - r * 0.65, x + r * 1.35, y - r * 0.8], r * 0.17, "#fff");
      line([x + r * 0.9, y - r * 0.62, x + r * 1.35, y - r * 0.4], r * 0.15, "#e8e1d2");
    }
    if (k.k === "cap") {
      c.beginPath();
      c.ellipse(x, y - r * 0.5, r * 1.06, r * 0.85, 0, Math.PI, 0);
      c.fillStyle = "#c8201a";
      c.fill();
      rr(x - r * 1.1, y - r * 0.6, r * 1.7, r * 0.22, r * 0.1, "#8f1410");
    }
    if (k.k === "critic") {
      el(x - r * 0.15, y - r * 0.88, r * 1.25, r * 0.42, "#8f1410");
      el(x - r * 0.15, y - r * 1.28, r * 0.1, r * 0.14, "#8f1410");
    }
    const look = clamp((s.am[0] - 60) / 40, -1, 0.6),
      m = s.ph === "react" || s.ph === "review" ? mood : 3,
      bl = T % 4 < 0.12 ? 0.15 : 1,
      ey = y + r * 0.05;
    for (const d of [-1, 1]) {
      const ex = x + d * r * 0.4;
      if (m === 5)
        line(
          [ex - r * 0.15, ey + r * 0.05, ex, ey - r * 0.18, ex + r * 0.15, ey + r * 0.05],
          r * 0.09,
          "#20140e",
        );
      else {
        el(ex, ey - look * r * 0.05, r * 0.1, r * 0.15 * bl, "#20140e");
        if (bl === 1) el(ex - r * 0.03, ey - r * 0.06 - look * r * 0.05, r * 0.035, r * 0.04, "#fff");
      }
      const a = m < 3 ? 0.16 : m > 3 ? -0.05 : 0;
      line(
        [ex - r * 0.18, ey - r * 0.33 - d * a * r, ex + r * 0.18, ey - r * 0.33 + d * a * r],
        r * 0.085,
        k.k === "towel" ? "#a8a8a8" : h,
      );
      if (k.k === "suit" || k.k === "critic") {
        c.beginPath();
        c.arc(ex, ey, r * 0.27, 0, 7);
        c.lineWidth = r * 0.05;
        c.strokeStyle = "#20140e";
        c.stroke();
      }
      if (m > 3) el(x + d * r * 0.62, y + r * 0.36, r * 0.16, r * 0.1, "rgba(230,80,60,.4)");
    }
    const my = y + r * 0.52;
    if (m > 3) {
      c.beginPath();
      c.arc(x, my - r * 0.05, r * (m === 5 ? 0.3 : 0.22), 0, Math.PI);
      c.fillStyle = "#8f1410";
      c.fill();
    } else
      line(
        [
          x - r * 0.2,
          my + (m < 3 ? r * 0.1 : 0),
          x,
          my - (m < 3 ? r * 0.12 : -r * 0.04),
          x + r * 0.2,
          my + (m < 3 ? r * 0.1 : 0),
        ],
        r * 0.08,
        "#8f1410",
      );
    if (k.k === "critic") {
      line([x - r * 0.4, my - r * 0.08, x - r * 0.15, my - r * 0.25, x, my - r * 0.13], r * 0.1, h);
      line([x + r * 0.4, my - r * 0.08, x + r * 0.15, my - r * 0.25, x, my - r * 0.13], r * 0.1, h);
    }
    if (m === 1) {
      c.fillStyle = "#5cb4e6";
      el(x + r * 0.75, y - r * 0.3, r * 0.1, r * 0.16, "#5cb4e6");
    }
  }
  /* 丼の中身は量が変わったときだけ描き直す */
  const LA = document.createElement("canvas"),
    LB = document.createElement("canvas");
  let key = "";
  function contents() {
    const a = s.am,
      d = cv.width / W,
      k = [...a.map((v) => v.toFixed(2)), B, s.sz, d].join();
    if (k === key) return;
    key = k;
    for (const q of [LA, LB]) {
      q.width = Math.ceil(B * 1.3 * d);
      q.height = Math.ceil(B * 1.25 * d);
    }
    const g = LA.getContext("2d"),
      h = LB.getContext("2d");
    for (const q of [g, h]) {
      q.setTransform(d, 0, 0, d, B * 0.65 * d, B * 0.95 * d);
      q.lineCap = "round";
    }
    const ry = B * 0.15,
      w0 = B * vw(a[0]),
      bz = (q, p, w, f) => {
        q.beginPath();
        q.moveTo(p[0], p[1]);
        q.quadraticCurveTo(p[2], p[3], p[4], p[5]);
        q.lineWidth = w;
        q.strokeStyle = f;
        q.stroke();
      },
      oval = (q, x, y, rx, r2, f) => {
        q.beginPath();
        q.ellipse(x, y, Math.max(0, rx), Math.max(0, r2), 0, 0, 7);
        q.fillStyle = f;
        q.fill();
      };
    // 乳化スープ、麺、浮いた脂
    g.save();
    g.beginPath();
    g.ellipse(0, B * 0.014, B * 0.455, ry * 0.83, 0, 0, 7);
    g.clip();
    const m = a[1] / MAX,
      q = (u, z) => Math.round(u + (z - u) * m),
      so = g.createRadialGradient(-B * 0.12, 0, B * 0.05, 0, 0, B * 0.47);
    so.addColorStop(0, `rgb(${q(204, 104)},${q(152, 54)},${q(88, 22)})`);
    so.addColorStop(0.75, `rgb(${q(184, 84)},${q(126, 40)},${q(62, 14)})`);
    so.addColorStop(1, `rgb(${q(138, 54)},${q(84, 24)},${q(34, 8)})`);
    g.fillStyle = so;
    g.fillRect(-B, -B, B * 2, B * 2);
    for (const n of NOO) {
      const x = n.u * B * 0.36,
        y = ry * (n.y * Math.sqrt(Math.max(0, 1 - n.u * n.u * 0.9))) - B * 0.01,
        l = n.l * B,
        p = [x - l, y + U * 0.012, x, y - U * 0.05 + n.b * U, x + l, y + U * 0.01];
      bz(
        g,
        p.map((v, i) => (i % 2 ? v + U * 0.009 : v)),
        U * 0.036,
        "rgba(80,40,8,.5)",
      );
      bz(g, p, U * 0.031, "#c08f3c");
      bz(
        g,
        p.map((v, i) => (i % 2 ? v - U * 0.003 : v)),
        U * 0.02,
        "#e3bd68",
      );
      bz(
        g,
        p.map((v, i) => (i % 2 ? v - U * 0.008 : v)),
        U * 0.005,
        "rgba(255,242,200,.9)",
      );
    }
    for (const o of OIL) {
      const x = o.x * B * 0.45,
        y = o.y * ry * 0.8 + B * 0.014,
        z = o.r * U;
      oval(g, x, y, z, z * 0.6, "rgba(240,188,96,.5)");
      g.lineWidth = Math.max(0.5, z * 0.16);
      g.strokeStyle = "rgba(255,232,170,.8)";
      g.stroke();
      oval(g, x - z * 0.3, y - z * 0.2, z * 0.25, z * 0.13, "#fff");
    }
    oval(g, B * 0.03, B * 0.045, w0 * 1.12, B * 0.05, "rgba(60,28,4,.45)");
    g.restore();
    // ヤサイの山
    if (a[0] > 0) {
      const H0 = B * vh(a[0]);
      h.beginPath();
      h.moveTo(-w0 * 0.8, B * 0.045);
      for (let u = -0.8; u <= 0.81; u += 0.1) h.lineTo(u * w0, B * 0.045 - H0 * prof(u) * 0.9);
      h.closePath();
      h.fillStyle = "#c4b883";
      h.fill();
      for (const v of VEG[s.sz]) {
        if (v.a >= a[0]) break;
        const sh = v.u > 0.38 ? 2 : v.u > 0.05 || v.y > -0.05 ? 1 : 0;
        veg(h, v.x * B, B * 0.03 + v.y * B, v, sh);
      }
      // カラメが上からしみていく
      if (a[1] > 0) {
        h.globalCompositeOperation = "source-atop";
        const dep = Math.min(1, a[1] / 95),
          tp = B * 0.03 - H0,
          gr = h.createLinearGradient(0, tp - B * 0.05, 0, tp + (H0 + B * 0.12) * dep);
        gr.addColorStop(0, `rgba(168,84,14,${0.2 + 0.36 * dep})`);
        gr.addColorStop(0.7, `rgba(186,104,24,${0.14 + 0.28 * dep})`);
        gr.addColorStop(1, "rgba(190,110,30,0)");
        h.fillStyle = gr;
        h.fillRect(-B, -B * 2, B * 2, B * 3);
        h.globalCompositeOperation = "source-over";
      }
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(LB, 0, 0);
    g.restore();
    // カラメの筋
    for (const o of DRP) {
      const z = clamp((a[1] - o.a) / 45, 0, 1);
      if (!z) continue;
      const x = o.u * w0 * 0.75,
        y = B * 0.02 + surf(o.u * 0.75) * B,
        L = Math.max(B * 0.03, (B * 0.05 - y) * o.l) * z,
        p = [x, y, x + o.u * B * 0.16, y + L * 0.45, x + o.u * B * 0.2, y + L];
      bz(g, p, U * (0.01 + 0.012 * z), "rgba(112,48,8,.42)");
      bz(
        g,
        p.map((v, i) => (i % 2 ? v : v - U * 0.004)),
        U * 0.004,
        "rgba(255,214,150,.35)",
      );
    }
    // 豚2枚
    for (const [i, x, y, z, r2] of [
      [0, 0.33, -0.05, 0.27, 0.42],
      [1, 0.25, 0.025, 0.3, 0.2],
    ]) {
      g.save();
      g.translate(x * B, y * B);
      g.rotate(r2);
      g.drawImage(PORK[i], (-z * B) / 2, -z * B * 0.42, z * B, z * B * 0.833);
      g.restore();
    }
    // 背脂
    for (const f of FAT[s.sz]) {
      if (f.a >= a[2]) break;
      const x = f.u * w0 * 0.92,
        y = B * 0.015 + surf(f.u * 0.92) * B * (1 - f.d);
      put(g, im(ABU, f.u > 0.45 ? 1 : 0, f.v), x, y, f.l * U, f.g);
    }
    // ニンニク
    if (a[3] > 0)
      oval(g, -B * 0.285, B * 0.075, B * (0.05 + (0.1 * a[3]) / 100), B * 0.022, "rgba(90,50,8,.4)");
    for (const n of GAR[s.sz]) {
      if (n.a >= a[3]) break;
      put(g, im(NIN, n.u > 0.35 ? 1 : 0, n.v), -B * 0.29 + n.x * B, B * 0.062 + n.y * B, n.l * U, n.g);
    }
  }
  function bowl() {
    const ry = B * 0.15;
    el(X + B * 0.05, Y + B * 0.37, B * 0.36, B * 0.055, "rgba(60,5,5,.28)");
    el(X + B * 0.02, Y + B * 0.368, B * 0.26, B * 0.035, "rgba(40,0,0,.45)");
    c.save();
    c.beginPath();
    c.moveTo(X - B * 0.5, Y);
    c.bezierCurveTo(X - B * 0.47, Y + B * 0.22, X - B * 0.27, Y + B * 0.32, X - B * 0.19, Y + B * 0.335);
    c.lineTo(X - B * 0.175, Y + B * 0.375);
    c.lineTo(X + B * 0.175, Y + B * 0.375);
    c.lineTo(X + B * 0.19, Y + B * 0.335);
    c.bezierCurveTo(X + B * 0.27, Y + B * 0.32, X + B * 0.47, Y + B * 0.22, X + B * 0.5, Y);
    c.closePath();
    const g = c.createLinearGradient(X - B * 0.5, 0, X + B * 0.5, 0);
    [
      [0, "#d9d3c9"],
      [0.14, "#fbf9f4"],
      [0.32, "#ffffff"],
      [0.6, "#ebe5da"],
      [0.85, "#c2b8a9"],
      [1, "#a99c8b"],
    ].forEach((q) => g.addColorStop(...q));
    c.fillStyle = g;
    c.fill();
    c.clip();
    const v = c.createLinearGradient(0, Y + B * 0.12, 0, Y + B * 0.38);
    v.addColorStop(0, "rgba(120,50,30,0)");
    v.addColorStop(1, "rgba(130,40,24,.4)");
    c.fillStyle = v;
    c.fillRect(X - B, Y, B * 2, B);
    for (const [y, w] of [
      [0.075, 0.022],
      [0.108, 0.008],
    ]) {
      c.beginPath();
      c.ellipse(X, Y + B * y, B * 0.5, ry, 0, 0, Math.PI);
      c.lineWidth = B * w;
      c.strokeStyle = "rgba(176,24,18,.9)";
      c.stroke();
    }
    c.beginPath();
    c.ellipse(X - B * 0.3, Y + B * 0.17, B * 0.022, B * 0.075, 0.42, 0, 7);
    c.fillStyle = "rgba(255,255,255,.85)";
    c.fill();
    c.restore();
    el(X, Y, B * 0.5, ry, "#fffdf8");
    c.lineWidth = B * 0.008;
    c.strokeStyle = "rgba(176,24,18,.85)";
    c.beginPath();
    c.ellipse(X, Y, B * 0.488, ry * 0.965, 0, 0, 7);
    c.stroke();
    el(X, Y + B * 0.008, B * 0.468, ry * 0.88, "#b9a78e");
    contents();
    c.drawImage(LA, X - B * 0.65, Y - B * 0.95, B * 1.3, B * 1.25);
    if (s.ph !== "pour" || !hold)
      for (let i = 0; i < 3; i++) {
        const x = X + (i - 1) * B * 0.2,
          y = Y - topH() - B * 0.06,
          k = Math.sin(T * 1.5 + i * 2) * B * 0.04;
        line([x, y, x + k, y - B * 0.08, x - k * 0.5, y - B * 0.16], B * 0.03, "rgba(255,255,255,.26)");
      }
  }
  function draw() {
    c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
    if (shake) c.translate(Math.sin(T * 70) * shake * 12, 0);
    const ct = base - U * 0.42;
    const g = c.createLinearGradient(0, 0, W, ct);
    g.addColorStop(0, "#ffd544");
    g.addColorStop(1, "#f7ae0c");
    c.fillStyle = g;
    c.fillRect(-20, 0, W + 40, H);
    ["小ラーメン", "大ラーメン", "豚増し", "汁なし", "つけ麺", "味玉"].forEach((t, i) => {
      const w = U * 0.16,
        d = (Math.floor(i / 2) + 1) * U * 0.27 + U * 0.37,
        x = CX + (i % 2 ? d : -d) - w / 2,
        h = w * (t.length + 0.7),
        y = Math.max(TP ? 170 : 66, base - U * 1.85);
      c.fillStyle = "rgba(120,60,0,.25)";
      c.fillRect(x + 4, y + 5, w, h);
      c.fillStyle = "#fff8e6";
      c.fillRect(x, y, w, h);
      c.fillStyle = i === 2 ? "#c8201a" : "#20140e";
      c.font = `${w * 0.72}px "Dela Gothic One",sans-serif`;
      c.textAlign = "center";
      [...t].forEach((q, j) => {
        c.save();
        c.translate(x + w / 2, y + w * (j + 0.85));
        if (q === "ー") c.rotate(Math.PI / 2);
        c.textBaseline = "middle";
        c.fillText(q, 0, 0);
        c.restore();
      });
    });
    person();
    const cg = c.createLinearGradient(0, ct, 0, H - TP);
    cg.addColorStop(0, "#d5352a");
    cg.addColorStop(1, "#a91812");
    c.fillStyle = cg;
    c.fillRect(-20, ct, W + 40, H);
    c.fillStyle = "#f58a7a";
    c.fillRect(-20, ct, W + 40, U * 0.012);
    if (W > U * 2.1) {
      const x = X + U * 0.85,
        y = ct + U * 0.14;
      for (let i = 0; i < 5; i++)
        line(
          [x - U * 0.03 + i * U * 0.015, y, x - U * 0.07 + i * U * 0.035, y - U * 0.3],
          U * 0.016,
          i % 2 ? "#e6b56a" : "#c98f42",
        );
      rr(x - U * 0.07, y - U * 0.13, U * 0.14, U * 0.22, U * 0.02, "#20140e");
      rr(x - U * 0.055, y - U * 0.13, U * 0.02, U * 0.22, U * 0.01, "#5a4334");
    }
    bowl();
    for (const f of fall) piece(f);
    if (sl > 0.02) {
      const a = steel();
      if (s.step === 0 && (s.ph === "pour" || s.ph === "gap")) tongs(a);
    }
    if (s.ph === "pour" && s.step) ladle();
  }
  function size() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d;
    cv.height = H * d;
    const land = W > H && H <= 560;
    TP = land ? 0 : 104;
    CX = land ? W * 0.68 : W / 2;
    U = land
      ? Math.max(80, Math.min(W * 0.24, (H - 66) / 2.15))
      : Math.max(110, Math.min(W * 0.5, (H - 270) / 2.1, 330));
    B = U * SZ[s.sz].b;
    base = H - TP - U * (land ? 0.16 : 0.1);
    Y = base - B * 0.37;
  }
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  size();
  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    tick(dt);
    if (W && H) draw();
    requestAnimationFrame(loop);
  }
  function boot() {
    s.am = [88, 45, 55, 50];
    ui();
    requestAnimationFrame(loop);
  }
  boot();
}
