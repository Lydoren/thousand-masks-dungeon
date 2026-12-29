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
    l: [[0, 3], [2, 5], [3.5, 7], [6, 5]],
    m: [[0, 2], [1.5, 3], [3, 0], [6, 2]],
    z: []
  };
  const scores = {
    // 速度、宫音附近的基频、八小节乐句、低声部、两小节鼓点
    title: [72, 146.83, 'abzdkezg', [0,-2,-1,0,-2,-1,-2,0], '........D.......'],
    wood:  [102,146.83, 'fbcdahkg', [0,-2,-1,0,0,-2,-1,0], 'D.x.d.x.D..xd.xx'],
    kiln:  [112,130.81, 'fhgfcjeb', [0,0,-2,0,-1,-2,-1,-2], 'D.d.x.D.D..dx.dd'],
    silk:  [124,164.81, 'jaidcekg', [0,-1,-2,0,-2,-1,-2,0], 'D..xd.x.D.x..xdx'],
    river: [66, 146.83, 'lzmhlgzm', [0,0,-2,-1,0,-2,-1,0], 'D.....d.........'],
    cave:  [57, 130.81, 'zzzzzzzz', [0,0,-2,-2,-3,-3,0,0], '................'],
    end:   [80, 146.83, 'kzahebdz', [0,-2,-1,0,-1,-2,0,0], '................']
  };
  const scale = [0, 3, 5, 7, 10];
  const hz = (root, degree) => root * 2 ** (Math.floor(degree / 5) +
    scale[(degree % 5 + 5) % 5] / 12);
  const cooldown = {
    hit: 52, heavy: 96, dash: 110, skill: 160, hurt: 145, boss: 1400,
    death: 105, pick: 130, win: 1300, click: 60, fail: 1000, warn: 345,
    cat: 690, splash: 310, boat: 450, kite: 360, bell: 230, switch: 90,
    wood: 110, fire: 175, weave: 120
  };
  const known = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const last = Object.create(null);
  const voices = new Set();
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  let ctx, master, room, fx, backing, music, ambient, noise, strings, reed, timer;
  let field, soloUntil = 0;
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
    master = gain(limiter, 0.8);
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

  // 记住预排的声源，防止暂停后继续播放延时的提示音和环境循环。
  function track(source) {
    voices.add(source);
    source.onended = () => voices.delete(source);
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
    track(osc);
    return osc;
  }

  function air(out, t, length, from, to, amp, attack = 0.003, q = 1.2, pan = 0) {
    const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    s.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    s.connect(filter);
    filter.connect(envelope(out, t, length, amp, attack, pan));
    s.start(t, Math.random() * 0.45, length);
    track(s);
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

  function bell(out, t, pitch, amp, pan = 0) {
    tone(out, t, 1.2, pitch, pitch, amp, 'sine', 0.004, pan);
    tone(out, t, 0.53, pitch * 2.72, pitch * 2.71, amp * 0.32, 'sine', 0.003, pan);
    tone(out, t, 0.19, pitch * 4.15, pitch * 4.15, amp * 0.15, 'sine', 0.002, pan);
  }

  function wood(out, t, pitch, amp, pan) {
    tone(out, t, 0.23, pitch, pitch * 0.92, amp, 'triangle', 0.002, pan);
    tone(out, t, 0.09, pitch * 2.63, pitch * 2.4, amp * 0.55, 'sine', 0.002, pan);
    air(out, t, 0.11, 2200, 830, amp * 1.1, 0.002, 0.85, pan);
  }

  function flame(out, t, amp, pan) {
    air(out, t, 0.58, 390, 140, amp, 0.07, 0.72, pan);
    for (let i = 0; i < 3; i++)
      air(out, t + i * random(0.04, 0.1), random(0.04, 0.16), random(2350, 5200),
        750, amp * random(0.2, 0.65), 0.001, 0.68, pan);
  }

  function shuttle(out, t, amp, pan, direction) {
    const side = 0.21 * direction;
    wood(out, t, 319, amp, pan - side);
    air(out, t + 0.015, 0.42, 4650, 930, amp * 1.3, 0.06, 0.72, pan);
    wood(out, t + 0.205, 224, amp * 1.23, pan + side);
    tone(out, t + 0.214, 0.34, 537, 510, amp * 0.37, strings, 0.003, pan + side);
  }

  // 水滴的短促上滑音，配合水面散开的噪声。洞窟里另排两次更弱的反射。
  function drop(out, t, f, amp, pan) {
    tone(out, t, 0.17, f * 0.68, f * 1.85, amp, 'sine', 0.008, pan);
    air(out, t, 0.16, 2280, 740, amp, 0.004, 1.3, pan);
  }
  function splash(out, t, amp, pan) {
    air(out, t, 0.95, 360, 1970, amp * 1.45, 0.022, 0.45, pan);
    air(out, t + 0.035, 1.08, 4320, 720, amp * 0.68, 0.085, 0.7, pan);
    for (let i = 0; i < 5; i++)
      drop(out, t + 0.07 * i, random(390, 1210), amp * (0.16 - i * 0.022),
        pan + random(-0.18, 0.18));
  }

  // 宫、商、角、徵、羽。提示和玩家试奏用同一只钟，敲击时压低背景声。
  const notes = [261.63, 293.66, 329.63, 392, 440];
  function note(index, delay = 0) {
    if (!room || muted || ctx.state !== 'running' || !Number.isInteger(index) ||
        !notes[index] || !Number.isFinite(delay)) return;
    const now = ctx.currentTime, t = now + Math.min(12, Math.max(0, delay)), f = notes[index];
    soloUntil = Math.max(t + 0.88, soloUntil);
    backing.gain.cancelScheduledValues(now);
    backing.gain.setTargetAtTime(0.14, now, 0.025);
    backing.gain.setTargetAtTime(1, soloUntil, 0.36);
    tone(fx, t, 1.76, f, f, 0.23);
    tone(fx, t, 1.09, f * 2.01, f * 2.005, 0.078);
    tone(fx, t, 0.6, f * 2.74, f * 2.74, 0.067);
    tone(fx, t, 0.28, f * 4.16, f * 4.16, 0.041);
    air(fx, t, 0.057, 2250, 750, 0.071);
  }

  function phraseStep(t, index, step, score) {
    const [, root, bars, bass, pulse] = score;
    const bar = (index >> 3) % 8, pos = index % 8;
    const quiet = ['title', 'end', 'river', 'cave'].includes(sceneName);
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

  function closeRoom() {
    clearInterval(timer);
    if (!room) return;
    const old = room, now = ctx.currentTime;
    old.gain.setValueAtTime(1, now);
    old.gain.linearRampToValueAtTime(0, now + 0.014);
    for (const voice of voices) voice.stop(now + 0.016);
    voices.clear();
    setTimeout(() => old.disconnect(), 55);
    room = music = field = null;
    soloUntil = 0;
    for (const k in last) delete last[k];
  }

  function sync() {
    if (!ctx || !master || !noise) return;
    if (muted || sceneName === 'pause' || ctx.state !== 'running') {
      closeRoom();
      return;
    }
    if (music) return;
    room = gain(master, 1);
    fx = gain(room, 0.85);
    backing = gain(room, 1);
    ambient = gain(backing, 0.86);
    music = gain(backing, sceneName === 'cave' ? 0.23 : 0.49);
    // 低通延迟给弦音留出轻微的石室回声，无反馈环。
    const delay = ctx.createDelay(1), damp = ctx.createBiquadFilter();
    delay.delayTime.value = 45 / scores[sceneName][0];
    damp.frequency.value = 1950;
    music.connect(delay);
    delay.connect(damp);
    damp.connect(gain(backing, 0.13));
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
    if (!muted) unlock();
    else sync();
  }

  function scene(name) {
    if (name === sceneName || (name !== 'pause' && !known(scores, name))) return;
    closeRoom();
    if (name !== 'pause' && sceneName !== 'pause') beat = 0;
    sceneName = name;
    sync();
  }

  function play(name) {
    if (!room || muted || ctx.state !== 'running' || !known(cooldown, name)) return;
    const t = ctx.currentTime;
    if (t - last[name] < cooldown[name] / 1000) return;
    last[name] = t;
    const root = (scores[sceneName] || scores.title)[1];
    const p = root * (0.93 + 0.14 * Math.random());
    switch (name) {
      case 'cat': {
        const f = random(420, 465);
        for (const n of [1, 2]) {
          const mew = tone(fx, t, 0.85, n * f, n * f, n === 1 ? 0.089 : 0.039,
            n === 1 ? reed : 'sine', 0.136, -0.13);
          mew.frequency.exponentialRampToValueAtTime(n * f * 1.54, t + 0.105);
          mew.frequency.exponentialRampToValueAtTime(n * f * 1.41, t + 0.183);
          mew.frequency.exponentialRampToValueAtTime(n * f * 0.79, t + 0.45);
        }
        air(fx, t + 0.18, 0.35, 2100, 970, 0.032, 0.045);
        break;
      }
      case 'splash':
        tone(fx, t, 0.58, 158, 44, 0.19, 'triangle', 0.011);
        splash(fx, t, 0.35, 0);
        break;
      case 'boat':
        wood(fx, t, 165, 0.089, -0.24);
        splash(fx, t + 0.05, 0.21, 0.29);
        break;
      case 'kite':
        air(fx, t, 0.61, 1050, 4450, 0.135, 0.067, 0.8, -0.27);
        tone(fx, t, 0.49, hz(root, 8), hz(root, 11), 0.065, reed, 0.074, 0.12);
        tone(fx, t + 0.18, 0.48, hz(root, 11), hz(root, 12), 0.04, reed, 0.034, 0.31);
        break;
      case 'bell':
        bell(fx, t, hz(root, 10), 0.109, -0.19);
        bell(fx, t + 0.16, hz(root, 13), 0.077, 0.21);
        break;
      case 'switch':
        wood(fx, t, 453, 0.12, -0.06);
        wood(fx, t + 0.088, 213, 0.17, 0.06);
        tone(fx, t + 0.091, 0.4, 122, 68, 0.13);
        break;
      case 'wood':
        wood(fx, t, 375, 0.127, -0.14);
        wood(fx, t + 0.133, 228, 0.192, 0.1);
        break;
      case 'fire':
        flame(fx, t, 0.3, -0.08);
        bell(fx, t + 0.19, hz(root, 12), 0.077, 0.14);
        break;
      case 'weave':
        shuttle(fx, t, 0.123, 0, 1);
        break;
      case 'hit':
      case 'heavy': {
        const w=window.prelude?.weapon??window.journey?.role?.weapon??0,big=name==='heavy';
        const hz=[162,2190,1360,1760,2860,106][w];
        tone(fx,t,big?.155:.09,big?179:216,big?46:71,big?.34:.25,'sine',.001);
        if(w&&w!==5){
          tone(fx,t+.003,big?.24:.13,hz,hz*.92,.056,'sine',.001);
          tone(fx,t,.059,hz*1.72,hz*1.58,.032,'triangle',.001);
        }else wood(fx,t,hz,.13,0);
        if(!big){
          air(fx, t, 0.12, 3150, 740, 0.34);
          tone(fx, t, 0.18, p * 1.65, 73, 0.29, 'triangle');
          tone(fx, t, 0.066, p * 5.1, p * 3.6, 0.073, strings);
          break;
        }
        air(fx, t, 0.26, 1850, 260, 0.48);
        drum(fx, t + 0.007, 83, 0.38);
        tone(fx, t + 0.035, 0.36, p * 2.1, p * 0.54, 0.1, reed);
        break;
      }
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

  // 两个不同速度和起点的窄频噪声循环构成底声。移动中只更新增益，
  // 不在每次物理更新时分配新的声源。
  function bed(t, frequency, volume, pan) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = random(0.78, 1.16);
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 0.85;
    let out = ambient;
    if (ctx.createStereoPanner) {
      out = ctx.createStereoPanner();
      out.pan.value = pan;
      out.connect(ambient);
    }
    const channel = gain(out, 0);
    source.connect(filter);
    filter.connect(channel);
    source.start(t, random(0, 1.5));
    track(source);
    return { source, level: channel.gain, volume };
  }

  // 水车坊、瓷窑、织锦坊、百工镇、藏影窟、夜渡。
  const textures = [
    [570, 0.092, 2140, 0.041],
    [225, 0.103, 1020, 0.046],
    [435, 0.062, 3400, 0.014],
    [355, 0.061, 1350, 0.024],
    [175, 0.054, 465, 0.018],
    [1120, 0.088, 4840, 0.055]
  ];
  function enterField(z, p, t) {
    if (field) for (const b of field.beds) b.source.stop();
    const [f, a, g, b] = textures[z];
    field = {
      z, beds: [bed(t, f, a, -0.47), bed(t, g, b, 0.47)],
      x: p.x, vy: p.vy, ground: p.grounded, stride: 0,
      next: 0, detail: t + 0.46, work: t + 0.22, side: 1
    };
  }

  function surround(j, t) {
    const s = field, z = s.z, x = j.p.x;
    const fixed = j.data?.fixed;
    let stage = -1, dx = Infinity;
    for (const it of j.area?.list || []) {
      if (it.type === 'shop' && Math.abs(it.x - x) < Math.abs(dx)) {
        dx = it.x - x; stage = it.stage;
      }
    }
    const active = fixed?.includes(stage);
    const near = Math.max(0, 1 - Math.abs(dx) / 425);
    const pan = Math.max(-0.72, Math.min(0.72, dx / 395));
    const volume = z <= 2 ? 0.68 + near * (active ? 0.83 : 0.36) : 1;
    for (const b of s.beds)
      b.level.setTargetAtTime(b.volume * volume * random(0.81, 1.19), t, 0.23);

    if (t >= s.work && near > 0.04 && (z < 3 || (z === 3 && active))) {
      s.side *= -1;
      if (stage === 0 && active) {
        wood(ambient, t, random(138, 161), near * 0.074, pan);
        air(ambient, t + 0.045, 0.89, 1740, 620, near * 0.108, 0.1, 0.66, pan);
        drop(ambient, t + 0.15, random(395, 610), near * 0.024, pan);
        s.work = t + 0.87;
      } else if (stage === 1) {
        flame(ambient, t, near * (active ? 0.132 : 0.073), pan);
        s.work = t + random(0.19, 0.68);
      } else if (stage === 2 && active) {
        shuttle(ambient, t, near * 0.056, pan, s.side);
        s.work = t + (s.side === 1 ? 0.92 : 0.63);
      } else s.work = t + 0.33;
    }

    if (t < s.detail || t < soloUntil) return;
    const side = random(-0.68, 0.68);
    if (z === 0) {
      drop(ambient, t, random(450, 905), 0.03, side);
      s.detail = t + random(0.5, 1.95);
    } else if (z === 1) {
      const f = random(855, 929);
      bell(ambient, t, f, 0.036, side);
      bell(ambient, t + 0.13, f * 1.015, 0.022, side);
      s.detail = t + random(3.2, 6.3);
    } else if (z === 2) {
      air(ambient, t, 1.04, 1140, 3970, 0.033, 0.2, 1.15, side);
      s.detail = t + random(2.2, 4.1);
    } else if (z === 3) {
      const f = hz(146.83, Math.random() < 0.5 ? 12 : 13);
      bell(ambient, t, f, 0.044, side);
      bell(ambient, t + random(0.14, 0.33), f * 1.5, 0.022, side * 0.84);
      s.detail = t + random(4.6, 8.9);
    } else if (z === 4) {
      const f = random(630, 960);
      drop(ambient, t, f, 0.083, side);
      drop(ambient, t + 0.173, f, 0.035, -side);
      drop(ambient, t + 0.374, f, 0.014, side);
      s.detail = t + random(2.1, 5.6);
    } else {
      drop(ambient, t, random(810, 1540), 0.03, side);
      s.detail = t + random(0.19, 0.71);
    }
  }

  function foot(t, z, p, power, pan) {
    const plank = p.y < 269 || z === 0 || z === 2 || z === 5;
    const f = random(145, 180);
    if (plank) wood(fx, t, f * 1.44, power * 0.064, pan);
    else {
      tone(fx, t, 0.153, f, 66, power * 0.074, 'triangle', 0.003, pan);
      air(fx, t, 0.135, 1490, 640, power * 0.127, 0.004, 0.77, pan);
    }
    if (z === 4) air(fx, t + 0.128, 0.21, 932, 460, power * 0.063, 0.017, 1, -pan);
  }

  function step(j, dt) {
    if (!room || muted || ctx.state !== 'running' || !j?.p || !textures[j.z]) return;
    const t = ctx.currentTime, p = j.p, z = j.z;
    if (!field || field.z !== z) enterField(z, p, t);
    const s = field, dx = Math.abs(p.x - s.x);
    if (z === 5) {
      if (dx < 24) s.stride += dx;
      if (s.stride >= 151 && t >= s.work) {
        s.stride = 0; s.side *= -1; s.work = t + 0.82;
        wood(ambient, t, 145, 0.048, s.side * 0.24);
        splash(ambient, t + 0.075, 0.119, s.side * 0.36);
      }
    } else if (!p.grounded && p.vy < -200 && (s.ground || p.vy < s.vy - 75)) {
      air(fx, t, 0.26, 490, 2950, 0.162, 0.028, 0.72);
      if (!s.ground) pluck(fx, t, hz(164.81, 8), 0.054, 0.45, 0.16);
    } else if (p.grounded && !s.ground && s.vy > 84) {
      foot(t, z, p, Math.min(2.65, 1 + s.vy / 285), 0);
      s.stride = 0;
    } else if (p.grounded && p.action === 'run' && dx < 12) {
      // 与角色八帧跑步动画同步，每次左右脚交替着地时触发一次。
      const stride = Number.isFinite(p.walk) ? Math.floor(p.walk * 2) : Math.floor(p.x / 67.5) % 2;
      if (stride !== s.stride && dx > 0.1) foot(t, z, p, random(0.8, 1.11), stride ? 0.077 : -0.077);
      s.stride = stride;
    }
    s.ground = p.grounded; s.x = p.x; s.vy = p.vy;
    if ((s.next -= dt) <= 0) {
      s.next = 0.09;
      surround(j, t);
    }
  }

  function safe(fn) {
    return (...args) => { try { fn(...args); } catch (_) { /* 静音环境不阻断游戏 */ } };
  }
  window.sound = {
    unlock: safe(unlock), setMuted: safe(setMuted), scene: safe(scene), play: safe(play),
    step: safe(step), note: safe(note)
  };
})();
