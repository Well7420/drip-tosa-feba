'use strict';
// Все звуки и музыка синтезируются на лету — файлов нет.
const Sound = (() => {
  let ac = null, master, noise, sprayGain, sprayFilter, musicGain, sfxGain;
  const volume = { master: 0.8, music: 0.7, sfx: 1 };
  let muted = false, nextBeat = 0, step = 0;

  function apply() {
    if (!ac) return;
    master.gain.value = muted ? 0 : volume.master;
    musicGain.gain.value = volume.music * 0.5;
    sfxGain.gain.value = volume.sfx;
  }

  function init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.connect(ac.destination);
    sfxGain = ac.createGain();
    sfxGain.connect(master);

    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    sprayFilter = ac.createBiquadFilter();
    sprayFilter.type = 'highpass';
    sprayFilter.frequency.value = 3000;
    sprayGain = ac.createGain();
    sprayGain.gain.value = 0;
    src.connect(sprayFilter).connect(sprayGain).connect(sfxGain);
    src.start();

    musicGain = ac.createGain();
    musicGain.connect(master);
    apply();
    nextBeat = ac.currentTime + 0.1;
  }

  function tone(freq, dur, type, vol, slide, when, out) {
    if (!ac) return;
    const t = when || ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(out || sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function burst(dur, freq, vol, when, out) {
    if (!ac) return;
    const t = when || ac.currentTime;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(out || sfxGain);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  const BASS = [55, 0, 55, 0, 0, 65.4, 0, 49, 55, 0, 55, 0, 73.4, 0, 65.4, 49];

  // Простой бит: планируем на чуть-чуть вперёд из игрового цикла.
  function music(tension) {
    if (!ac) return;
    const len = 60 / (tension > 0.5 ? 112 : 88) / 4;
    if (nextBeat < ac.currentTime - 0.5) nextBeat = ac.currentTime + 0.05;
    while (nextBeat < ac.currentTime + 0.12) {
      const s = step % 16, t = nextBeat;
      if (s === 0 || s === 7 || s === 10) tone(120, 0.18, 'sine', 0.5, 40, t, musicGain);
      if (s === 4 || s === 12) burst(0.13, 1800, 0.45, t, musicGain);
      if (s % 2 === 0 || tension > 0.5) burst(0.03, 9000, 0.18, t, musicGain);
      if (BASS[s]) tone(BASS[s], len * 1.7, 'triangle', 0.35, 0, t, musicGain);
      nextBeat += len;
      step++;
    }
  }

  return {
    init,
    music,
    setVolume(kind, value) { volume[kind] = value; apply(); },
    spray(on, pressure, roller) {
      if (!ac) return;
      sprayFilter.type = roller ? 'lowpass' : 'highpass';
      sprayFilter.frequency.value = roller ? 500 : 1500 + pressure * 30;
      const sputter = pressure < 25 && Math.random() < 0.4 ? 0.2 : 1;
      sprayGain.gain.setTargetAtTime(on ? (roller ? 0.25 : 0.14) * sputter : 0, ac.currentTime, 0.02);
    },
    rattle() { burst(0.05, 2600, 0.7); tone(900 + Math.random() * 500, 0.05, 'square', 0.08); },
    // снег хрустит, листва шуршит, по лужам хлюпает
    step(weather) {
      burst(0.06, 250, 0.35);
      if (weather === 'snow') burst(0.09, 1500, 0.16);
      if (weather === 'leaves') burst(0.12, 4200, 0.14);
      if (weather === 'rain') burst(0.05, 900, 0.14);
    },
    boot(near) { burst(0.05, 180, 0.12 + 0.25 * near); }, // шаги охраны, слышные из укрытия
    creak() { tone(210 + Math.random() * 60, 0.22, 'sawtooth', 0.07, 330); burst(0.08, 1100, 0.18); },
    meow() { tone(520, 0.16, 'triangle', 0.3, 860); tone(860, 0.34, 'triangle', 0.26, 430, ac && ac.currentTime + 0.16); },
    whistle() { tone(500, 1, 'sine', 0.07, 1700); },
    boom() { burst(0.7, 90, 1); tone(95, 0.5, 'sine', 0.4, 35); burst(0.5, 3200, 0.16, ac && ac.currentTime + 0.18); },
    pick() { tone(980, 0.08, 'triangle', 0.25, 1500); },
    alert() { tone(660, 0.12, 'square', 0.18); tone(990, 0.2, 'square', 0.18, 0, ac && ac.currentTime + 0.12); },
    radio() { burst(0.25, 2200, 0.35); tone(1200, 0.08, 'square', 0.08); },
    huh() { tone(300, 0.18, 'sawtooth', 0.14, 440); },
    // «ох»: резкий вдох и короткий вскрик вверх
    gasp() { burst(0.16, 1300, 0.5); tone(330, 0.2, 'triangle', 0.24, 560); },
    // рубильник: щелчок и гул вниз или вверх
    power(on) { burst(0.06, 1200, 0.6); tone(on ? 60 : 180, 0.5, 'sawtooth', 0.14, on ? 180 : 45); },
    clink() { tone(1500, 0.15, 'triangle', 0.3, 700); burst(0.1, 3500, 0.4); },
    ui() { tone(520, 0.07, 'square', 0.1); },
    done() {
      if (!ac) return;
      [392, 494, 587, 784].forEach((f, i) => tone(f, 0.25, 'square', 0.12, 0, ac.currentTime + i * 0.09));
    },
    busted() {
      if (!ac) return;
      [440, 330, 220, 147].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.15, 0, ac.currentTime + i * 0.18));
    },
    toggleMute() {
      muted = !muted;
      apply();
      return muted;
    },
  };
})();
