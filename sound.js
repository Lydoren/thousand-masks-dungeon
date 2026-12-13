/* 千面地宫 · 原创五声配乐与动作音色。所有音源都由浏览器本地合成。 */
;(() => {
  'use strict';

  // 八分音符为一格。数字是五声音阶级数，留白让给出招、脚步和提示音。
  const phrases = {
    a: [[0, 5], [1.5, 7], [2, 8], [5, 7], [6, 5]],
    b: [[0, 4], [3, 3], [4.5, 2], [5, 3]],
    c: [[0, 2], [1, 3], [3, 5], [4, 7], [6.5, 8]],
    d: [[0, 7], [2, 5], [3, 4], [4, 5]],
    e: [[0, 8], [2, 9], [3.5, 8], [4, 7], [6, 5], [7, 4]],
    f: [[0, 3], [1.5, 3], [2, 5], [4, 2], [7, 3]],
    g: [[0, 5], [3, 3], [4, 2], [5, 1], [6, 0]],
    h: [[0, 5], [6, 3], [7, 4]],
    i: [[0, 8], [2, 10], [3, 8], [4.5, 7], [5, 8], [7, 5]],
    j: [[0, 7], [1, 5], [2, 4], [3.5, 5], [4, 7], [6, 8]],
    k: [[0, 3], [2, 5], [4, 8], [5.5, 7], [6, 5]],
    z: []
  };
  const scores = {
    // 速度、宫音附近的基频、八小节乐句、低声部、两小节鼓点
    title: [72, 146.83, 'abzdkezg', [0,-2,-1,0,-2,-1,-2,0], '........D.......'],
    wood:  [102,146.83, 'fbcdahkg', [0,-2,-1,0,0,-2,-1,0], 'D.x.d.x.D..xd.xx'],
    kiln:  [112,130.81, 'fhgfcjeb', [0,0,-2,0,-1,-2,-1,-2], 'D.d.x.D.D..dx.dd'],
    silk:  [124,164.81, 'jaidcekg', [0,-1,-2,0,-2,-1,-2,0], 'D..xd.x.D.x..xdx'],
    end:   [80, 146.83, 'kzahebdz', [0,-2,-1,0,-1,-2,0,0], '................']
  };
  const scale = [0, 3, 5, 7, 10];
  const hz = (root, degree) => root * 2 ** (Math.floor(degree / 5) +
    scale[(degree % 5 + 5) % 5] / 12);
  const cooldown = {
    hit: 52, heavy: 96, dash: 110, skill: 160, hurt: 145, boss: 1400,
    death: 105, pick: 130, win: 1300, click: 60, fail: 1000, warn: 345
  };
  const known = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const last = Object.create(null);
  let ctx, master, fx, music, noise, strings, reed, timer;
  let muted = false, sceneName = 'title', beat = 0, next = 0;

  function gain(out, volume) {
    const n = ctx.createGain();
    n.gain.value = volume;
    n.connect(out);
    return n;
  }

  function setup() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio({ latencyHint: 'interactive' });
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.knee.value = 10;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.14;
    limiter.connect(ctx.destination);
    master = gain(limiter, muted ? 0 : 0.8);
    fx = gain(master, 0.85);
    const wave = a => ctx.createPeriodicWave(new Float32Array(a.length), new Float32Array(a));
    strings = wave([0, 1, 0.45, 0.23, 0.07, 0.13, 0.055, 0.036, 0.025]);
    reed = wave([0, 1, 0.17, 0.11, 0.03, 0.04]);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.6), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
    for (const k of Object.keys(last)) delete last[k];
    ctx.onstatechange = safe(sync);
  }

  // 每个声部独立包络，止音时先收至近零。所有渐变采用音频时钟。
  function envelope(out, t, length, amp, attack, pan) {
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(out);
      out = p;
    }
    const env = gain(out, 0);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(amp, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    return env;
  }

  function tone(out, t, length, from, to, amp, wave = 'sine', attack = 0.004, pan = 0) {
    const osc = ctx.createOscillator();
    if (typeof wave === 'string') osc.type = wave;
    else osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(from, t);
    if (from !== to) osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.57);
    osc.connect(envelope(out, t, length, amp, attack, pan));
    osc.start(t);
    osc.stop(t + length + 0.01);
  }

  function air(out, t, length, from, to, amp, attack = 0.003, q = 1.2) {
    const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    s.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    s.connect(filter);
    filter.connect(envelope(out, t, length, amp, attack, 0));
    s.start(t, Math.random() * 0.45, length);
  }

  function pluck(out, t, pitch, amp, length, pan) {
    tone(out, t, length, pitch * 1.006, pitch, amp, 'sine', 0.006, pan);
    tone(out, t, length * 0.34, pitch, pitch * 0.997, amp * 0.75, strings, 0.002, pan);
    tone(out, t, length * 0.47, pitch * 2.012, pitch * 2.009, amp * 0.2, 'sine', 0.003, pan);
  }

  function drum(out, t, freq, amp) {
    tone(out, t, 0.13, freq * 2.2, freq, amp * 0.61, 'triangle');
    tone(out, t, 0.62, freq, freq * 0.8, amp);
    air(out, t, 0.105, 1240, 430, amp * 0.55);
  }

  function bell(out, t, pitch, amp) {
    tone(out, t, 1.2, pitch, pitch, amp);
    tone(out, t, 0.53, pitch * 2.72, pitch * 2.71, amp * 0.32);
    tone(out, t, 0.19, pitch * 4.15, pitch * 4.15, amp * 0.15);
  }

  function phraseStep(t, index, step, score) {
    const [, root, bars, bass, pulse] = score;
    const bar = (index >> 3) % 8, pos = index % 8;
    const quiet = sceneName === 'title' || sceneName === 'end';
    const low = hz(root, bass[bar]) * 0.5;
    if (pos === 0 || (pos === 4 && !quiet)) {
      const s = pos === 4 ? low * 1.5 : low;
      tone(music, t, step * (quiet ? 14 : 6), s, s, 0.103, reed, quiet ? 0.24 : 0.026);
    }
    const stroke = pulse[index % 16];
    if (stroke === 'D') drum(music, t, 89, quiet ? 0.052 : 0.145);
    if (stroke === 'd') drum(music, t, 132, 0.086);
    if (stroke === 'x') {
      tone(music, t, 0.105, 823, 684, 0.031, strings, 0.002, -0.29);
      air(music, t, 0.1, 3500, 1520, 0.044);
    }
    if (sceneName === 'kiln' && pos === 0 && bar % 2 === 0)
      bell(music, t, root * 1.5, 0.043);
    if (sceneName === 'silk' && pos % 2 === 1)
      pluck(music, t, hz(root, [0, 3, 5, 3][pos >> 1]), 0.03, 0.51, 0.38);
    const response = (index >> 6) % 2 === 1;
    for (const [slot, degree] of phrases[bars[bar]]) {
      if (Math.floor(slot) !== pos) continue;
      const start = t + (slot - pos) * step;
      const f = hz(root, degree + (response && bar % 2 ? -5 : 0));
      const amp = slot % 2 === 0 ? 0.095 : 0.066;
      pluck(music, start, f, amp, quiet ? 1.94 : 1.08, -0.17);
      if (pos === 0 && (quiet || (response && bar % 2))) {
        const high = f < 235 ? f * 2 : f;
        tone(music, start, step * 6, high * 0.982, high, 0.049, reed, 0.17, 0.23);
        air(music, start, 0.53, 2350, 1490, 0.016, 0.09, 3);
      }
    }
  }

  // 用短前瞻抵消渲染帧的抖动，后台恢复时不补播错过的音符。
  function pump() {
    if (!music || ctx.state !== 'running') return;
    const score = scores[sceneName], step = 30 / score[0];
    const now = ctx.currentTime;
    if (next < now) next = now + 0.015;
    while (next < now + 0.16) {
      phraseStep(next, beat++, step, score);
      next += step;
    }
  }

  function stopMusic() {
    clearInterval(timer);
    if (!music) return;
    const old = music;
    music = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.035);
    setTimeout(safe(() => old.disconnect()), 300);
  }

  function sync() {
    if (!ctx || !master || !noise) return;
    if (muted || sceneName === 'pause' || ctx.state !== 'running') {
      stopMusic();
      return;
    }
    if (music) return;
    music = gain(master, 0.56);
    // 低通延迟给弦音留出轻微的石室回声，无反馈环。
    const delay = ctx.createDelay(1), damp = ctx.createBiquadFilter();
    delay.delayTime.value = 45 / scores[sceneName][0];
    damp.frequency.value = 1950;
    music.connect(delay);
    delay.connect(damp);
    damp.connect(gain(master, 0.13));
    next = ctx.currentTime + 0.025;
    pump();
    timer = setInterval(safe(pump), 45);
  }

  function unlock() {
    if (muted) return;
    if (!ctx || ctx.state === 'closed') {
      try { setup(); } catch (_) { ctx = null; return; }
    }
    if (!ctx) return;
    if (ctx.state !== 'running') {
      const result = ctx.resume();
      if (result && result.then) result.then(safe(sync), () => {});
    }
    sync();
  }

  function setMuted(value) {
    muted = !!value;
    if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.012);
    if (!muted) unlock();
    else sync();
  }

  function scene(name) {
    if (name === sceneName || (name !== 'pause' && !known(scores, name))) return;
    stopMusic();
    if (name !== 'pause' && sceneName !== 'pause') beat = 0;
    sceneName = name;
    sync();
  }

  function play(name) {
    if (!ctx || muted || ctx.state !== 'running' || !known(cooldown, name)) return;
    const t = ctx.currentTime;
    if (t - last[name] < cooldown[name] / 1000) return;
    last[name] = t;
    const root = (scores[sceneName] || scores.title)[1];
    const p = root * (0.93 + 0.14 * Math.random());
    switch (name) {
      case 'hit':
        air(fx, t, 0.12, 3150, 740, 0.34);
        tone(fx, t, 0.18, p * 1.65, 73, 0.29, 'triangle');
        tone(fx, t, 0.066, p * 5.1, p * 3.6, 0.073, strings);
        break;
      case 'heavy':
        air(fx, t, 0.26, 1850, 260, 0.48);
        drum(fx, t + 0.007, 83, 0.38);
        tone(fx, t + 0.035, 0.36, p * 2.1, p * 0.54, 0.1, reed);
        break;
      case 'dash':
        air(fx, t, 0.22, 790, 5350, 0.28, 0.045, 0.8);
        tone(fx, t, 0.19, p * 2, p * 0.5, 0.075, 'sine', 0.023);
        break;
      case 'skill':
        air(fx, t, 0.57, 450, 4100, 0.3, 0.13, 0.75);
        for (const [i, n] of [0, 3, 5, 8].entries())
          pluck(fx, t + i * 0.039, hz(root, n), 0.137, 0.74, i * 0.22 - 0.33);
        drum(fx, t + 0.14, 96, 0.18);
        break;
      case 'hurt':
        tone(fx, t, 0.31, 212, 65, 0.21, strings);
        tone(fx, t, 0.26, 231, 68, 0.119, 'triangle');
        air(fx, t, 0.19, 1280, 354, 0.34);
        break;
      case 'boss':
        drum(fx, t, 78, 0.36);
        drum(fx, t + 0.26, 85, 0.25);
        air(fx, t, 1, 130, 2100, 0.28, 0.24, 0.87);
        for (const r of [1, 1.48, 2.03, 3.17])
          tone(fx, t + 0.26, 2.7 / Math.sqrt(r), root * r * 0.86, root * r, 0.16 / r, 'sine', 0.045);
        break;
      case 'death':
        air(fx, t, 0.44, 2690, 390, 0.17, 0.026);
        tone(fx, t, 0.32, p * 2.45, p * 0.44, 0.104, reed);
        break;
      case 'pick':
        bell(fx, t, hz(root, 8), 0.123);
        bell(fx, t + 0.086, hz(root, 10), 0.106);
        break;
      case 'win':
        for (const [i, n] of [0, 3, 5, 8, 7, 10].entries())
          pluck(fx, t + [0, 0.1, 0.21, 0.32, 0.55, 0.71][i], hz(root, n), 0.16, 1.62, i * 0.12 - 0.3);
        drum(fx, t + 0.71, 119, 0.21);
        bell(fx, t + 0.71, root * 2, 0.14);
        break;
      case 'click':
        tone(fx, t, 0.087, 790, 652, 0.1, strings, 0.002);
        air(fx, t, 0.048, 2310, 1250, 0.11);
        break;
      case 'fail':
        for (const [i, n] of [4, 3, 0, -5].entries())
          pluck(fx, t + i * 0.203, hz(root, n), 0.148, 1.7, 0);
        break;
      case 'warn':
        for (const time of [t, t + 0.114])
          tone(fx, time, 0.163, 630, 812, 0.116, reed, 0.011);
        break;
    }
  }

  function safe(fn) {
    return (...args) => { try { fn(...args); } catch (_) { /* 静音环境不阻断游戏 */ } };
  }
  window.sound = { unlock: safe(unlock), setMuted: safe(setMuted), scene: safe(scene), play: safe(play) };
})();
