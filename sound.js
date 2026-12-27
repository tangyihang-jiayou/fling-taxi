// All cues are in the Web Audio graph so replay capture hears the same mix as the driver.
(() => {
  'use strict';
  let ctx, output, limiter, air, fx, recording, motor, noise, beepWave;
  let muted = false, paused = false, level = -1, lastCoin = -2, chain = 0;
  function gain(bus, value) {
    const n = ctx.createGain();
    n.gain.value = value;
    n.connect(bus);
    return n;
  }
  function unlock() {
    if (ctx) {
      if (!paused && ctx.state !== 'running') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try { ctx = new AudioCtx({ latencyHint: 'interactive' }); } catch { return; }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    // Soft knee keeps overlapping impacts and exhaust from clipping.
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 5;
    limiter.ratio.value = 7;
    limiter.attack.value = .003;
    limiter.release.value = .1;
    limiter.connect(ctx.destination);
    output = gain(limiter, muted || paused ? 0 : .85);
    air = gain(output, 1);
    fx = gain(output, .95);
    noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    beepWave = wave([0, 1, .5, .39, .26, .12, .05, .1]);
  }
  function mix() {
    if (!ctx) return;
    const quiet = paused || muted;
    output.gain.setTargetAtTime(quiet ? 0 : .85, ctx.currentTime, .012);
  }
  function duck(amount, hold) {
    const t = ctx.currentTime, g = air.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else g.cancelScheduledValues(t);
    g.setTargetAtTime(amount, t, .025);
    g.setTargetAtTime(1, t + hold, .16);
  }
  function wave(values) {
    return ctx.createPeriodicWave(new Float32Array(values.length), new Float32Array(values));
  }
  function buildEngine() {
    const out = gain(fx, 0);
    const body = ctx.createBiquadFilter();
    body.type = 'lowpass';
    body.Q.value = .75;
    body.connect(out);
    const growl = wave([0, .55, .85, .32, .7, .2, .34, .14, .24, .1, .12, .2, .21, .1, .05, .06]);
    const pistons = [0,1].map(i => {
      const o = ctx.createOscillator();
      o.setPeriodicWave(growl);
      o.frequency.value = 38;
      o.connect(gain(body, i ? .34 : .8));
      return o;
    });
    const air = ctx.createBufferSource();
    air.buffer = noise;
    air.loop = true;
    air.connect(gain(body, .54));
    [air, ...pistons].forEach(o => o.start());
    motor = { out, body, pistons };
  }
  function engine(value) {
    if (!ctx || !Number.isFinite(value)) return;
    const p = value < 0 ? -1 : Math.min(1, value);
    if (Math.abs(level - p) < .002) return;
    level = p;
    if (!motor) buildEngine();
    const t = ctx.currentTime;
    motor.out.gain.setTargetAtTime(p < 0 ? 0 : .15 + p * .096, t, p < 0 ? .042 : .03);
    const rev = Math.max(0, p);
    // Up-shift at halfway speed. Detuned second cylinder gives a short flutter under load.
    const hz = 36 + rev * 109 - (rev > .55 ? 23 : 0);
    motor.pistons.forEach((o, i) => o.frequency.setTargetAtTime(hz * (1 + i * .046), t, .046));
    motor.body.frequency.setTargetAtTime(390 + rev * 1000, t, .065);
  }
  // Envelope with a soft attack and exponential release, on both tonal and filtered-noise cues.
  function shape(source, node, t, dur, amplitude, attack, sustain, bus = fx) {
    const env = gain(bus, 0);
    const g = env.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(amplitude, t + attack);
    if (sustain > attack) g.linearRampToValueAtTime(amplitude * .83, t + sustain);
    g.exponentialRampToValueAtTime(.0001, t + dur);
    node.connect(env);
    source.start(t);
    source.stop(t + dur + .01);
  }
  function tone(t, hz, end, dur, amplitude, kind = 'sine', attack = .006, sustain = 0) {
    const o = ctx.createOscillator();
    if (typeof kind === 'string') o.type = kind;
    else o.setPeriodicWave(kind);
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + dur * .85);
    shape(o, o, t, dur, amplitude, attack, sustain);
    return o;
  }
  function swish(t, hz, end, dur, amplitude, q = 1, attack = .008, sustain = 0, bus) {
    const n = ctx.createBufferSource(), b = ctx.createBiquadFilter();
    n.buffer = noise;
    b.type = 'bandpass';
    b.frequency.setValueAtTime(hz, t);
    b.frequency.exponentialRampToValueAtTime(end, t + dur * .88);
    b.Q.value = q;
    n.connect(b);
    shape(n, b, t, dur, amplitude, attack, sustain, bus);
  }
  function thud(t, volume = 1) {
    tone(t, 215, 46, .25, .29 * volume, 'sine', .002);
    swish(t, 850, 230, .2, .42 * volume, .73, .002);
    swish(t, 3800, 600, .08, .16 * volume, .78, .001);
  }
  function ding(t, hz, volume = 1) {
    tone(t, hz, hz * .995, .46, .115 * volume, 'sine', .003);
    tone(t, hz * 2.35, hz * 2.38, .16, .025 * volume, 'sine', .002);
    swish(t, 4800, 1700, .067, .09 * volume);
  }
  function toot(t, length, scale) {
    for (const hz of [358, 448]) {
      const f = hz * scale;
      const o = tone(t, f * .87, f, length, .126, beepWave, .011, length * .61);
      o.frequency.setValueAtTime(f, t + .022);
      o.frequency.linearRampToValueAtTime(f * .96, t + length * .64);
    }
  }
  function sputter(t) {
    // Fluttering exhaust: jump up, pitch down and peter out in an uneven buzz.
    const buzz = wave([0,.7,1,.81,.63,.77,.35,.44,.21,.14,.11,.13,.09]);
    const o = tone(t, 62, 42, .46, .28, buzz, .012, .253);
    const f = o.frequency;
    for (const [dt, hz] of [[.04,120],[.087,94],[.116,97],[.19,67],[.24,82],[.293,48]]) {
      f.linearRampToValueAtTime(hz, t + dt);
    }
    const wobble = ctx.createOscillator();
    wobble.frequency.setValueAtTime(32, t);
    wobble.frequency.exponentialRampToValueAtTime(14, t + .42);
    wobble.connect(gain(f, 16));
    wobble.start(t);
    wobble.stop(t + .45);
    swish(t, 620, 175, .45, .22, 1.5, .018, .181);
    swish(t + .28, 410, 110, .15, .19, .62, .004);
  }
  function bubbles(t, base, step) {
    for (let i = 0; i < 9; i++) {
      const hz = base * (1 + (i * .67) % 1);
      const at = t + step * (i + (i * .41) % .7);
      tone(at, hz, hz * 2.3, .09, .105, 'sine', .003, .019);
    }
  }
  function play(name) {
    if (!ctx || paused) return;
    if (name === 'brake') engine(-1);
    if (muted) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'zone':
        tone(t, 816, 1106, .102, .1, 'sine', .003, .019);
        break;
      case 'gas':
        duck(.53, .28);
        thud(t, .53);
        sputter(t);
        break;
      case 'chute':
        duck(.68, .16);
        swish(t, 2740, 685, .22, .24, .75, .012);
        swish(t + .038, 3220, 890, .17, .19, 1, .004);
        thud(t + .083, .92);
        swish(t + .112, 900, 460, .46, .29, .77, .019, .121);
        break;
      case 'tap':
        tone(t, 580, 260, .075, .122, 'triangle', .002);
        swish(t, 1900, 350, .04, .13, 1, .002);
        break;
      case 'start':
        swish(t, 1320, 350, .23, .34, 1.3, .012);
        tone(t, 176, 64, .215, .17, 'triangle', .005, .048);
        swish(t + .13, 115, 545, .82, .26, .52, .09, .4, air);
        break;
      case 'horn':
        duck(.68, .18);
        toot(t, .124, 1);
        toot(t + .139, .208, 1.052);
        break;
      case 'brake':
        duck(.54, .35);
        swish(t, 860, 2020, .39, .66, 6, .022, .145);
        swish(t, 2340, 410, .49, .23, 1, .03, .13);
        tone(t, 690, 1180, .17, .07, 'triangle', .015, .075);
        tone(t + .079, 1030, 546, .35, .068, 'triangle', .034, .132);
        break;
      case 'launch':
        duck(.5, .33);
        // Follow the arc for one flight, from the launch to a descending whistle.
        swish(t, 350, 1020, 1.55, .19, .73, .34, 1.16, air);
        swish(t + .9, 970, 345, .76, .264, .62, .31, .55, air);
        tone(t + 1.09, 1160, 319, .54, .048, 'sine', .086, .36);
        thud(t, .82);
        tone(t, 148, 1230, .38, .158, 'triangle', .006, .154);
        swish(t, 540, 2630, .39, .34, 1, .052, .108);
        break;
      case 'boost':
        duck(.64, .21);
        thud(t, .7);
        swish(t, 380, 1680, .52, .37, .72, .026, .128);
        tone(t, 105, 746, .37, .152, 'triangle', .005, .146);
        break;
      case 'coin':
        if (t - lastCoin < .047) return;
        chain = t - lastCoin > .55 ? 0 : Math.min(7, chain + 1);
        lastCoin = t;
        ding(t, 1095 + chain * 74, .88);
        break;
      case 'near':
        swish(t, 3700, 540, .31, .248, 1.9, .033);
        tone(t, 550, 260, .21, .111, 'triangle', .012);
        break;
      case 'land0': // time clock clack, thermal ticket feed
        tone(t + .19, 1610, 1610, .115, .065, 'sine', .004, .071);
        for (let i = 0; i < 8; i++) swish(t + .42 + i * .034, 2100, 440, .054, .2, 1.25, .002);
        break;
      case 'land1': // hot pot
        swish(t + .063, 3800, 1430, .83, .146, .7, .102, .33);
        bubbles(t + .172, 335, .065);
        break;
      case 'land2': // porcelain splash, flush
        swish(t + .19, 1530, 220, 1.28, .34, .8, .18, .72);
        swish(t + .41, 280, 110, .95, .4, .62, .28, .58);
        bubbles(t + .47, 169, .064);
        break;
      case 'land3': // paper party poppers
        for (const dt of [.2, .43, .642]) {
          swish(t + dt, 2130, 480, .216, .435, .94, .004);
          tone(t + dt, 520, 73, .136, .144, 'sine', .001);
        }
        swish(t + .226, 2350, 680, .97, .091, .83, .19, .44);
        break;
      case 'land4': // claw machine servo and squeaky toy
        tone(t + .132, 181, 446, .383, .093, beepWave, .034, .142);
        tone(t + .496, 1080, 552, .199, .104, beepWave, .019, .065);
        tone(t + .723, 1320, 662, .142, .078, beepWave, .016, .053);
        break;
      case 'land5': // airlock
        swish(t + .132, 1980, 238, .782, .28, .93, .068, .243);
        for (let i = 0; i < 4; i++) {
          tone(t + .174 + i * .21, 421, 1602, .47, .107 * Math.pow(.6, i), 'sine', .023, .132);
        }
        break;
      case 'perfect':
      case 'finish':
        duck(.48, .42);
        thud(t, .84);
        swish(t, 900, 4800, .43, .168, .78, .01, .165);
        ding(t + .047, 925);
        ding(t + .122, 1388, 1.025);
        if (name === 'finish') {
          swish(t + .22, 610, 3550, .62, .234, .82, .019, .18);
          ding(t + .285, 1850, .82);
        }
        break;
      case 'hit':
        thud(t);
        tone(t + .017, 275, 410, .147, .128, 'triangle', .003);
        break;
      case 'miss':
        duck(.63, .33);
        thud(t, .93);
        tone(t + .043, 407, 127, .43, .147, beepWave, .019, .196);
        swish(t + .183, 1170, 191, .379, .217, 1.4);
        break;
      case 'stamp':
        thud(t, .97);
        swish(t + .037, 3400, 1270, .108, .13, .74);
        tone(t, 383, 227, .082, .13, 'triangle', .001);
        break;
      case 'flip':
        tone(t, 230, 811, .213, .128, 'sine', .032, .096);
        tone(t + .123, 697, 165, .25, .101, 'sine', .035, .073);
        swish(t, 360, 2180, .24, .28, .8, .063);
        swish(t + .116, 2240, 510, .26, .24, .99, .073);
        break;
      case 'whoosh':
        swish(t, 680, 2340, .225, .28, 1.54, .052);
        swish(t + .075, 1310, 440, .208, .2, .8, .027);
        break;
    }
  }
  window.SFX = {
    unlock, play, engine,
    mute(value) { muted = !!value; mix(); },
    pause(value) {
      if (paused === !!value) return;
      paused = !!value;
      mix();
      if (!ctx) return;
      if (paused) ctx.suspend().catch(() => {});
      else ctx.resume().catch(() => {});
    },
    capture() {
      unlock();
      if (!ctx?.createMediaStreamDestination) return null;
      try {
        if (!recording) {
          recording = ctx.createMediaStreamDestination();
          limiter.connect(recording);
        }
        return recording.stream.getAudioTracks()[0].clone();
      } catch { return null; }
    }
  };
})();
