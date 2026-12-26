'use strict';
// Случайности на заход: каждый раз квартал чуть другой. Здесь же рация и свойства укрытий.
// Всё это — методы World; вызываются из js/world.js и js/scene.js.
const CHANCE = {
  max: 2,                                   // больше стольких случайностей за заход не бывает (фонари не в счёт)
  odds: { shift: 0.3, fog: 0.15, ladder: 0.3, cat: 0.35, fest: 0.2 },
  shift: { at: [30, 75], stay: 30, speed: 135 }, // пересменка: когда начнётся, сколько болтают, как быстро идут
  fogView: 0.62,                            // туман: во сколько раз короче взгляд охраны
  creak: 300,                               // стремянка: как далеко слышен скрип
  cat: { near: 70, meow: 430, up: 7 },      // кошка: с какого расстояния проснётся, как далеко слышно, сколько не спит
  fest: { first: [8, 16], pause: [13, 22], shells: 4, loud: 2.6, mute: 0.3, view: 1.25 }, // салют: пока грохочет, шаги тише
};
const RADIO = { calls: 2, near: 320, arrows: 12, every: 26 }; // на сколько вызовов хватает батарейки, откуда слышно, сколько видны стрелки
const TRICK = { rep: 100, max: 2 };         // награда за ложный след и сколько раз за заход
// Укрытия: safe — не найдут, blind — изнутри ничего не видно, deaf — гудит и глушит шаги и рацию, antenna — ловит рацию отовсюду
const COVER_TRAITS = { tank: { safe: true, blind: true }, vent: { deaf: true }, dish: { antenna: true } };
const FEST_COLORS = ['#ff5a8a', '#ffd60a', '#7ffff0', '#b48cff', '#ff9a3c', '#8dff7a'];
const CAT_COATS = [['#e08a3c', '#b8641f'], ['#5f5a70', '#3f3b4c'], ['#cfcad6', '#9a94a6']];
const pick = list => list[Math.floor(Math.random() * list.length)];

Object.assign(World.prototype, {
  // ---------- жребий ----------
  rollChance() {
    const make = {
      shift: () => this.level.guards.filter(g => g.floor === 0).length > 1 && (this.shift = { at: between(CHANCE.shift.at) }),
      fog: () => this.fog = true,
      ladder: () => (this.stepladder = this.placeLadder()) !== undefined && this.ladders.push(this.stepladder),
      cat: () => this.cat = this.placeCat(),
      fest: () => this.fest = { next: between(CHANCE.fest.first) },
    };
    const names = Object.keys(make).map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    for (const n of names) if (this.chances.length < CHANCE.max && Math.random() < CHANCE.odds[n] && make[n]()) this.chances.push(n);
  },

  // Стремянка стоит у крыши там, где не закрывает ни стены, ни баки, ни укрытия.
  placeLadder() {
    const L = this.level, places = [], far = (list, x, d) => list.every(v => Math.abs(v - x) > d);
    for (const [a, b] of L.roofs)
      for (let x = a + 50; x <= b - 50; x += 10)
        if (far(L.ladders, x, 110) && far(L.bins, x, 72) && far(L.covers.map(c => c.x), x, 56) && far(this.loot.map(l => l.x), x, 50) &&
          L.spots.every(s => Math.abs(s.x - x) > (s.floor ? 95 : 150) * (s.size || 1))) places.push(x);
    return pick(places);
  },

  placeCat() {
    const L = this.level, places = [];
    for (const c of L.covers) for (const x of [c.x - 68, c.x + 68])
      if (L.roofs.some(([a, b]) => x > a + 25 && x < b - 25) && this.ladders.every(l => Math.abs(l - x) > 45) && this.loot.every(l => Math.abs(l.x - x) > 45)) places.push(x);
    return places.length ? { x: pick(places), state: 'sleep', t: 0, dir: Math.random() < 0.5 ? -1 : 1, coat: pick(CAT_COATS) } : null;
  },

  updateChance(dt, painting) {
    this.flash = Math.max(0, this.flash - dt);
    this.loud = Math.max(0, this.loud - dt);
    this.heardT = Math.max(0, this.heardT - dt);
    if (this.shift && !this.shift.done) this.updateShift(dt);
    if (this.cat) this.updateCat(dt, painting);
    if (this.fest) this.updateFest();
    this.updateRadio();
  },

  // ---------- пересменка ----------
  updateShift(dt) {
    const s = this.shift;
    if (!s.on) {
      const crew = this.guards.filter(g => g.floor === 0);
      if (this.time < s.at || crew.some(g => g.state !== 'patrol')) return; // ждут, пока всё спокойно
      const posts = crew.map(g => (g.a + g.b) / 2).sort((a, b) => a - b), left = Math.random() < 0.5;
      const at = left ? posts[0] : posts[posts.length - 1];
      crew.sort((a, b) => a.x - b.x).forEach((g, i) => Object.assign(g, {
        state: 'meet', react: Math.random() * 0.8, there: false,
        goal: Math.max(60, Math.min(this.level.width - 60, at + (i - (crew.length - 1) / 2) * 64)), face: i < crew.length / 2 ? 1 : -1,
      }));
      Object.assign(s, { on: true, until: this.time + 45, chat: 0 });
      this.say(pick(crew), 'guardMeet', 3);
      this.events.push({ rep: 0, text: tr(left ? 'shiftLeft' : 'shiftRight') });
      return;
    }
    const here = this.guards.filter(g => g.state === 'meet');
    if (!s.met && here.length && here.every(g => g.there)) { s.met = true; s.until = this.time + CHANCE.shift.stay; }
    s.chat -= dt;
    if (s.met && s.chat <= 0 && here.length) { this.say(pick(here), 'guardChat', 2.8); s.chat = 3.6; } // всех могли отвлечь
    if (here.length > 1 && this.time < s.until) return;
    here.forEach(g => this.patrol(g));
    s.done = true;
    if (here.length) this.events.push({ rep: 0, text: tr('shiftOver') });
  },
  // один шаг охранника на пересменке; возвращает скорость
  walkToMeet(g, dt) {
    if (g.react > 0) { g.react -= dt; return 0; }
    const to = g.goal - g.x;
    if (Math.abs(to) > 6) { g.dir = Math.sign(to); return CHANCE.shift.speed; }
    g.there = true;
    g.dir = g.face;
    return 0;
  },

  // ---------- кошка ----------
  updateCat(dt, painting) {
    const c = this.cat, p = this.player, dx = p.x - c.x, close = p.floor === 1 && !p.climbing && Math.abs(dx) < CHANCE.cat.near;
    c.t -= dt;
    if (c.state === 'up') {
      if (p.floor === 1) c.dir = Math.sign(dx) || c.dir;
      if (c.t <= 0 && !close) c.state = 'sleep';
    } else if (close && !painting && p.moving && !p.sneaking && !p.hidden) {
      Object.assign(c, { state: 'up', t: CHANCE.cat.up });
      Sound.meow();
      this.popups.push({ x: c.x, y: FLOOR_Y[1] - 50, text: tr('meow'), t: -0.6 });
      for (const floor of [1, 0]) { // слышно и на крыше, и под ней
        this.noise(c.x, floor, CHANCE.cat.meow * this.hush());
        this.ripples.push({ x: c.x, y: FLOOR_Y[floor], r: CHANCE.cat.meow * this.hush(), t: 0 });
      }
      this.events.push({ rep: 0, text: tr('catWoke') });
    }
  },

  // ---------- салют ----------
  hush() { return this.loud > 0 ? CHANCE.fest.mute : 1; },
  updateFest() {
    const f = this.fest;
    if (this.time >= f.next) {
      for (let i = 0; i < CHANCE.fest.shells; i++)
        this.shells.push({ x: 180 + Math.random() * 760, y: 80 + Math.random() * 130, r: 80 + Math.random() * 60, color: pick(FEST_COLORS), at: this.time + 1.1 + i * 0.7 + Math.random() * 0.3, seed: Math.random() * 99 });
      f.next = this.time + 4 + between(CHANCE.fest.pause);
      Sound.whistle();
    }
    for (const s of this.shells) if (!s.lit && this.time >= s.at) {
      s.lit = true;
      this.flash = 1;
      this.loud = CHANCE.fest.loud;
      Sound.boom();
    }
    this.shells = this.shells.filter(s => this.time - s.at < 2.2);
  },

  // ---------- укрытия ----------
  coverKind(x, floor) { return floor === 0 ? 'bin' : this.level.covers.find(c => c.x === x)?.kind; },
  // в чём сейчас сидит герой: свойства укрытия или null
  shelter() {
    const p = this.player;
    if (!p.hidden) return null;
    const c = p.floor === 1 && this.level.covers.find(c => Math.abs(c.x - p.x) < 45);
    return (c && COVER_TRAITS[c.kind]) || {};
  },
  // Из укрытия слышны шаги охраны на этом же ярусе: круги показывают, где она.
  guardStep(g, moved) {
    g.stride = (g.stride || 0) + moved;
    if (g.stride < 34) return;
    g.stride = 0;
    const p = this.player, dist = Math.abs(g.x - p.x);
    if (!p.hidden || g.floor !== p.floor || dist > 620 || this.loud > 0 || this.shelter().deaf) return;
    this.ripples.push({ x: g.x, y: FLOOR_Y[g.floor], r: 46, t: 0, guard: true });
    Sound.boot(1 - dist / 620);
  },

  // ---------- рация ----------
  // Сидя в укрытии неподалёку, можно подслушать, где остальные.
  canOverhear(g) {
    const p = this.player, s = this.shelter();
    return !!s && !s.deaf && (!!s.antenna || (g.floor === p.floor && Math.abs(g.x - p.x) < RADIO.near));
  },
  overhear(g) {
    if (!this.canOverhear(g)) return;
    if (this.heardT <= 0) this.events.push({ rep: 0, text: tr('overheard') });
    this.heardT = RADIO.arrows;
  },
  // Вызов по рации. У служаки батарейка садится; false — рация молчит.
  useRadio(g) {
    if (g.kind === 'veteran') {
      if (g.radio <= 0) {
        this.say(g, 'guardRadioDead', 3);
        if (!this.deadTold) this.events.push({ rep: 0, text: tr('radioDead') });
        this.deadTold = true;
        return false;
      }
      g.radio--;
    }
    Sound.radio();
    this.overhear(g);
    return true;
  },
  // Перекличка: служака время от времени опрашивает посты. Батарейку она почти не тратит.
  updateRadio() {
    for (const g of this.guards) {
      if (g.kind !== 'veteran' || g.radio <= 0 || g.state !== 'patrol' || this.time < g.callAt || !this.canOverhear(g)) continue;
      g.callAt = this.time + RADIO.every;
      this.say(g, 'guardRollCall', 3);
      Sound.radio();
      this.overhear(g);
    }
  },

  // Следы привели охранника к лестнице, а герой внизу — обманул.
  fooled(g) {
    const p = this.player;
    if (g.floor !== 0 || p.floor !== 0 || p.climbing || this.tricks >= TRICK.max || this.nextPrint(g)) return;
    this.tricks++;
    World.trickKnown = true;
    this.events.push({ rep: TRICK.rep, text: tr('tricked', TRICK.rep) });
  },
  // Подсказка о ложном следе: один раз, у лестницы, когда свои следы ведут прямо к ней.
  trickHint() {
    const p = this.player;
    if (World.trickKnown || this.stroll || this.weather !== 'snow' || p.floor !== 0 || p.climbing || this.nearLadder() === undefined) return;
    if (!this.guards.some(g => g.floor === 0 && g.kind === 'veteran') || this.prints.filter(q => q.who === 'hero').length < 6) return;
    World.trickKnown = true;
    this.news.push(tr('trickHint'));
  },

  // ---------- рисование ----------
  // Салют: в небе, за домами.
  drawShells(ctx) {
    if (!this.shells.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.shells) {
      const t = this.time - s.at;
      if (t < 0) { // ракета летит вверх
        if (t < -0.9) continue;
        const k = 1 + t / 0.9, y = 560 + (s.y - 560) * (1 - (1 - k) ** 2);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(glow('#ffe7a8'), s.x - 7, y - 7, 14, 14);
        ctx.fillStyle = 'rgba(255,220,150,0.35)';
        ctx.fillRect(s.x - 1, y, 2, 34);
        continue;
      }
      const k = 1 - Math.exp(-t * 3.2), fade = Math.max(0, 1 - t / 2.1);
      ctx.globalAlpha = 0.5 * Math.max(0, 1 - t * 1.6);
      ctx.drawImage(glow(s.color), s.x - s.r * 1.5, s.y - s.r * 1.5, s.r * 3, s.r * 3);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      for (let i = 0; i < 34; i++) {
        const a = i / 34 * Math.PI * 2 + s.seed, r = s.r * (0.55 + 0.45 * hash(i + s.seed)), tail = Math.max(0, k - 0.16);
        const fall = 26 * t * t;
        if (t > 1.1 && hash(i + Math.floor(t * 14)) > 0.6) continue; // искры мерцают
        ctx.moveTo(s.x + Math.cos(a) * r * tail, s.y + Math.sin(a) * r * tail + fall * 0.7);
        ctx.lineTo(s.x + Math.cos(a) * r * k, s.y + Math.sin(a) * r * k + fall);
      }
      ctx.stroke();
    }
    ctx.restore();
  },
  // отсвет залпа на улице
  drawFlash(ctx, cam) {
    if (this.flash <= 0) return;
    const lit = this.shells.filter(s => s.lit), color = lit.length ? lit[lit.length - 1].color : '#ffffff';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.13 * this.flash;
    ctx.fillStyle = color;
    ctx.fillRect(cam, 0, 1280, 720);
    ctx.restore();
  },

  drawStepladder(ctx, x) {
    const top = FLOOR_Y[1] - 14, base = FLOOR_Y[0], p = this.player;
    const lean = p.climbing && p.x === x ? Math.sin(p.anim * 1.4) * 2.5 : 0; // под весом ходит ходуном
    const draw = (dx, wood, step) => {
      ctx.strokeStyle = wood;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 21 + dx, base); ctx.lineTo(x - 13 + dx + lean, top);
      ctx.moveTo(x + 21 + dx, base); ctx.lineTo(x + 13 + dx + lean, top);
      ctx.stroke();
      ctx.strokeStyle = step;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 1; i < 10; i++) {
        const k = i / 10, w = 21 - 8 * k, y = base + (top - base) * k, tilt = (hash(i + x) - 0.5) * 5;
        ctx.moveTo(x - w + dx + lean * k, y + tilt); ctx.lineTo(x + w + dx + lean * k, y - tilt);
      }
      ctx.stroke();
    };
    draw(-11, 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.35)');
    draw(0, '#c9773a', '#e09a58');
    ctx.fillStyle = '#b8b4be'; // серая краска бригады
    for (const [dx, y, w] of [[-12, 548, 7], [6, 500, 9], [-4, 452, 6]]) ctx.fillRect(x + dx, y, w, 4);
    ctx.fillStyle = '#6d6976'; ctx.fillRect(x + 27, base - 18, 18, 18);
    ctx.fillStyle = '#a29ea7'; ctx.fillRect(x + 25, base - 20, 22, 4);
  },

  drawCat(ctx, intuition) {
    const c = this.cat, y = FLOOR_Y[1], [fur, dark] = c.coat;
    ctx.save();
    ctx.translate(c.x, y);
    ctx.scale(c.dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 1, 22, 3.5, 0, 0, 7); ctx.fill();
    const ear = (x, h) => { ctx.beginPath(); ctx.moveTo(x - 4, h); ctx.lineTo(x - 1, h - 8); ctx.lineTo(x + 4, h); ctx.fill(); };
    if (c.state === 'sleep') { // свернулась клубком и дышит
      const breath = Math.sin(this.time * 1.6) * 0.8;
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.ellipse(-1, -8 - breath / 2, 18, 9 + breath, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -7, 7, 0, 7); ctx.fill();
      ear(9, -11); ear(16, -11);
      ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-17, -5); ctx.quadraticCurveTo(-6, 1, 8, -2); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(13, -7, 4, 1.5);
    } else { // сидит и смотрит с осуждением
      ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-24, -6, -21, -20 + Math.sin(this.time * 6) * 4); ctx.stroke();
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-12, -24, 3, -26); ctx.lineTo(9, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -29, 8, 0, 7); ctx.fill();
      ear(1, -34); ear(9, -34);
      ctx.fillStyle = '#d8ff5a'; ctx.fillRect(4, -31, 3, 3); ctx.fillRect(9, -31, 3, 3);
    }
    ctx.restore();
    if (c.state === 'sleep') {
      ctx.fillStyle = '#e8e6f2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 2; i++) {
        const t = (this.time * 0.4 + i / 2) % 1;
        ctx.globalAlpha = 0.8 * Math.sin(t * Math.PI);
        ctx.font = `700 ${11 + t * 6}px "Segoe UI", sans-serif`;
        ctx.fillText('z', c.x + c.dir * (14 + t * 12), y - 20 - t * 22);
      }
      ctx.globalAlpha = 1;
    }
    if (intuition) this.outline(ctx, c.x - 28, y - 44, 56, 44);
  },

  // Туман: вокруг героя видно, дальше — молоко. Чутьё его раздвигает.
  drawFog(ctx, cam, dt = 0.016) {
    this.fogClear += ((game.intuition ? 1 : 0) - this.fogClear) * Math.min(1, dt * 6);
    const p = this.player, x = p.x, y = p.y - 60, near = 150 + 170 * this.fogClear, far = 500 + 480 * this.fogClear;
    const g = ctx.createRadialGradient(x, y, near, x, y, far);
    g.addColorStop(0, 'rgba(98,106,132,0)');
    g.addColorStop(0.55, 'rgba(92,100,126,0.62)');
    g.addColorStop(1, 'rgba(84,92,118,0.93)');
    ctx.fillStyle = g;
    ctx.fillRect(cam, 0, 1280, 720);
    // клочья плывут над землёй
    for (let i = 0; i < 9; i++) {
      const w = 420 + hash(i) * 260, sx = ((hash(i + 5) * 1900 + this.time * (9 + hash(i + 2) * 14) - this.camera * 0.35) % 1900 + 1900) % 1900 - 320;
      ctx.globalAlpha = 0.2 - 0.1 * this.fogClear;
      ctx.drawImage(glow('#aab2cc'), cam + sx, 380 + hash(i + 9) * 210, w, 120);
    }
    ctx.globalAlpha = 1;
  },

  // Из бака не видно улицу: только щёлка под крышкой. Шаги охраны слышно — их круги рисуются поверх.
  drawBlind(ctx, cam) {
    const p = this.player, x = p.x, y = p.y - 44;
    const g = ctx.createRadialGradient(x, y, 34, x, y, 150);
    g.addColorStop(0, 'rgba(6,6,14,0)');
    g.addColorStop(1, 'rgba(6,6,14,0.955)');
    ctx.fillStyle = g;
    ctx.fillRect(cam, 0, 1280, 720);
    this.drawRipples(ctx, true);
  },

  // Подслушали рацию: стрелки к охранникам за краем экрана.
  drawGuardArrows() {
    if (this.heardT <= 0) return;
    ctx.globalAlpha = Math.min(1, this.heardT);
    for (const floor of [0, 1]) for (const left of [true, false]) {
      const out = this.guards.filter(g => g.floor === floor && g.state !== 'away' && (left ? g.x < this.camera : g.x > this.camera + 1280));
      if (!out.length) continue;
      const nearest = Math.min(...out.map(g => Math.abs(g.x - this.player.x))), y = FLOOR_Y[floor] - 38;
      const label = `${out.length > 1 ? `×${out.length} · ` : ''}${tr('metres', Math.round(nearest / 40))}`;
      text(left ? '◀' : '▶', left ? 26 : 1254, y, 24, '#ff6a6a', 'center');
      text(label, left ? 44 : 1236, y, 15, '#ffb0b0', left ? 'left' : 'right');
    }
    ctx.globalAlpha = 1;
  },
});
