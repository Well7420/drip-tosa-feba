'use strict';
// Отрисовка улицы: небо, луна, дома, тени, фонари и персонажи. Сами дома собирает js/scenery.js.
const MOON = { x: 1130, y: 112, r: 38 };

// псевдослучайное, но постоянное число — чтобы окна и звёзды не мигали каждый кадр
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// мягкое пятно света нужного цвета; рисуется один раз
const glowSprites = {};
function glow(color) {
  if (!glowSprites[color]) {
    const cv = glowSprites[color] = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }
  return glowSprites[color];
}

// внешность прохожих
const LOOKS = [
  { body: '#b5485a', dark: '#2a2233', hair: '#5a2c1a', skin: '#e0ac84', tail: true },
  { body: '#4a7a5a', dark: '#26303c', hair: '#1c1822', skin: '#b87a52', cap: '#ffd60a' },
  { body: '#d9a42b', dark: '#33405c', hair: '#c98a3e', skin: '#e8bc98', scarf: '#c8402f' },
  { body: '#6a5aa0', dark: '#1f1c28', hair: '#d8d8e0', skin: '#e0ac84', glasses: true },
  { body: '#d0cbb8', dark: '#4a3428', hair: '#2a1c18', skin: '#8a5a3c', bag: '#8a4436' },
  { body: '#2f6f8a', dark: '#22202a', hair: '#a8442a', skin: '#e8bc98', cap: '#c8402f', scarf: '#f4f4f0' },
];

// форма у охраны одна, но характер видно издалека
const WORKER = { body: '#d9702b', dark: '#33405c', hair: '#5a4636', skin: '#e0ac84', cap: '#f4f4f0', roller: true }; // бригада мэра
// чужие теги, которые появляются в закрашенном квартале
const CITY_TAGS = [['КИТ', 'КИТ', 'WHALE'], ['ЁЖ', 'ЇЖАК', 'HEDGE'], ['ШУМ', 'ШУМ', 'NOISE'], ['МЯУ', 'НЯВ', 'MEOW'], ['ЗУБР', 'ЗУБР', 'BISON'], ['СОВА', 'СОВА', 'OWL'], ['ЧАЙ', 'ЧАЙ', 'TEA']];
const cityTags = new Map();
function cityTag(n, color) {
  const word = loc(CITY_TAGS[n % CITY_TAGS.length]), key = word + color;
  if (!cityTags.has(key)) {
    const cv = document.createElement('canvas');
    cv.width = 200;
    cv.height = 112;
    cv.getContext('2d').drawImage(Designs.mask(Designs.tag(word), 'fill', color), 0, 0, 200, 112);
    cityTags.set(key, cv);
  }
  return cityTags.get(key);
}
const GUARD_LOOKS = {
  lazy: { body: '#4a6a9c', dark: '#1a2238', skin: '#e0ac84', belly: true, cup: true },
  rookie: { body: '#3b5b92', dark: '#141c33', skin: '#e8bc98', vest: '#c6e02a', bigCap: true, w: 0.9, h: 0.95 },
  fan: { body: '#3b5b92', dark: '#141c33', skin: '#b87a52', scarf: '#1fd6c1', moustache: '#2a1c18' },
  veteran: { body: '#26365e', dark: '#0e1426', skin: '#d9a47c', hair: '#c9ccd6', moustache: '#c9ccd6', band: '#ff3b3b', medals: true, h: 1.04 },
};

Object.assign(World.prototype, {
  // Декорации строятся при первом показе и перестраиваются, если сменили погоду или язык.
  setting() {
    // закрашенные кварталы живут: свет в окнах, чужие теги, прохожие
    const alive = s => !!game.best[s.from ?? LEVELS.indexOf(this.level)];
    const key = `${this.weather}|${Settings.lang}|${(this.level.sections || [{}]).map(s => +alive(s)).join('')}`;
    if (this.settingKey === key) return this.decor;
    this.settingKey = key;
    const L = this.level, seed = L.name[2].length + L.width / 100;
    this.lively = key.split('|')[2].includes('1');
    this.decor = Scenery.build(L, this.weather, seed, alive);
    this.placeLamps();
    const box = this.box ? [this.box.x] : [];
    const near = (list, x, d) => list.some(v => Math.abs(v - x) < d);
    this.decor.posters = Posters.arrange(this.decor.slots, seed, s =>
      near(this.spots.filter(q => q.floor === 0).map(q => q.x), s.x, 165) || near(this.ladders, s.x, 55) || near([this.stepladder ?? -999], s.x, 80) || near(L.bins, s.x, 62) || near(this.lamps(), s.x, 34) || near(box, s.x, 58));
    const taken = this.decor.posters.map(p => p.x);
    this.decor.tags = this.decor.slots
      .filter(s => this.decor.aliveAt(s.x) && !near(taken, s.x, 62) && !near(this.spots.filter(q => q.floor === 0).map(q => q.x), s.x, 175) && !near(this.ladders, s.x, 50) && !near(box, s.x, 85))
      .sort((a, b) => a.x - b.x)
      .reduce((kept, s) => kept.length && s.x - kept[kept.length - 1].x < 130 ? kept : [...kept, s], []) // теги не налезают друг на друга
      .map(s => ({ x: s.x, y: s.y, w: 84 + hash(s.x) * 30, angle: (hash(s.x + 2) - 0.5) * 0.24, n: Math.floor(hash(s.x + 4) * 99), color: PALETTE[2 + Math.floor(hash(s.x + 6) * 7)] }));
    return this.decor;
  },

  draw(ctx, intuition) {
    const L = this.level, cam = Math.round(this.camera), D = this.setting();
    this.drawSky(ctx);
    this.drawShells(ctx);
    ctx.globalAlpha = 0.72;
    this.drawHorizon(ctx, D.far);
    ctx.globalAlpha = 1;
    this.drawHorizon(ctx, D.near);

    const visible = p => p.x < cam + 1290 && p.x + p.w > cam - 10;
    const parts = D.parts.filter(visible);
    ctx.save();
    ctx.translate(-cam, 0);
    for (const p of parts) this.drawSmoke(ctx, p.smokes, 0);
    for (const p of parts) ctx.drawImage(p.cv, p.x, p.y);
    for (const p of parts) this.drawLights(ctx, p.lights, cam);
    for (const p of D.posters) if (Math.abs(p.x - cam - 640) < 720) Posters.draw(ctx, p);
    for (const t of D.tags) if (Math.abs(t.x - cam - 640) < 720) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.angle);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(cityTag(t.n, t.color), -t.w / 2, -t.w * 0.28, t.w, t.w * 0.56);
      ctx.restore();
    }
    this.drawSpots(ctx, intuition);
    for (const lx of this.ladders) if (lx === this.stepladder) this.drawStepladder(ctx, lx); else this.drawLadder(ctx, lx);
    ctx.fillStyle = '#0f0e16';
    ctx.fillRect(cam, FLOOR_Y[0], 1280, 110);
    for (const g of D.grounds) if (visible(g)) ctx.drawImage(g.cv, g.x, FLOOR_Y[0]);
    this.drawPrints(ctx, cam, intuition);
    this.drawLamps(ctx, D);
    if (this.box) this.drawBox(ctx, intuition);
    for (const g of this.guards) if (g.state !== 'away' && g.state !== 'stare') this.drawCone(ctx, g, intuition);
    this.drawDrops(ctx);
    for (const l of this.loot) this.drawLoot(ctx, l, intuition);
    this.drawRipples(ctx);
    if (this.crew) this.drawWalker(ctx, this.crew, FLOOR_Y[this.crew.floor], WORKER);

    const p = this.player;
    for (const f of this.folk) this.drawWalker(ctx, f, FLOOR_Y[0], LOOKS[f.look]);
    if (!p.hidden) {
      const hero = { x: p.x, y: p.y, dir: p.dir, anim: p.anim, t: this.time, moving: p.moving, crouch: p.sneaking && p.moving, climbing: p.climbing, canColor: game.canColor };
      if (!p.climbing) this.drawShadows(ctx, hero);
      Hero.draw(ctx, hero);
      if (!p.climbing) this.drawBreath(ctx, p.x + p.dir * 16, p.y - 84, p.dir, 0);
    }
    for (const x of L.bins) this.drawBin(ctx, x, intuition);
    for (const c of L.covers) this.drawCover(ctx, c, intuition);
    if (this.cat) this.drawCat(ctx, intuition);
    this.guards.forEach((g, i) => {
      if (g.state === 'away') return;
      const y = FLOOR_Y[g.floor];
      this.drawWalker(ctx, g, y);
      ctx.globalAlpha = g.fade;
      this.drawBreath(ctx, g.x + g.dir * 15, y - 74, g.dir, i + 1);
      ctx.globalAlpha = 1;
    });
    this.drawFlash(ctx, cam);
    if (this.fog) this.drawFog(ctx, cam);
    const blind = !!this.shelter()?.blind;
    if (blind) this.drawBlind(ctx, cam);
    // реплики — поверх всех
    for (const f of this.folk) this.drawSpeech(ctx, f, FLOOR_Y[0]);
    if (this.crew) this.drawSpeech(ctx, this.crew, FLOOR_Y[this.crew.floor]);
    for (const g of this.guards) if (g.state !== 'away') this.drawMarks(ctx, g, FLOOR_Y[g.floor], intuition || this.heardT > 0, blind);
    for (const c of this.cans) this.drawCan(ctx, c.x, c.y, c.spin, game.canColor);
    ctx.textAlign = 'center';
    ctx.font = '900 22px "Arial Black", sans-serif';
    for (const r of this.popups) {
      ctx.globalAlpha = 1 - r.t;
      ctx.fillStyle = '#7ffff0';
      ctx.fillText(r.text, r.x, r.y - r.t * 30);
    }
    ctx.restore();
  },

  drawSky(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 610);
    sky.addColorStop(0, this.level.sky[0]);
    sky.addColorStop(1, this.level.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 110; i++) {
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(this.time * (0.4 + hash(i)) + i));
      ctx.fillStyle = '#fff';
      const s = hash(i + 7) > 0.93 ? 2.5 : 1.4;
      ctx.fillRect(hash(i) * 1280, hash(i + 3) * 330, s, s);
    }
    ctx.globalAlpha = 1;
    const halo = ctx.createRadialGradient(MOON.x, MOON.y, MOON.r, MOON.x, MOON.y, 220);
    halo.addColorStop(0, 'rgba(190,210,255,0.35)');
    halo.addColorStop(1, 'rgba(190,210,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(MOON.x - 220, MOON.y - 220, 440, 440);
    ctx.fillStyle = '#fbfaf0';
    ctx.beginPath(); ctx.arc(MOON.x, MOON.y, MOON.r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(150,160,190,0.35)';
    for (const [dx, dy, r] of [[-12, -8, 9], [10, 6, 12], [-4, 18, 6], [16, -16, 5]]) {
      ctx.beginPath(); ctx.arc(MOON.x + dx, MOON.y + dy, r, 0, 7); ctx.fill();
    }
    // облака проплывают мимо луны и режут лунные лучи
    ctx.fillStyle = 'rgba(30,26,58,0.6)';
    for (let i = 0; i < 4; i++) {
      const x = ((this.time * (7 + i * 3) + i * 430) % 1700) - 200, y = 75 + i * 44;
      ctx.beginPath();
      ctx.ellipse(x, y, 110, 13, 0, 0, 7);
      ctx.ellipse(x + 55, y - 9, 62, 15, 0, 0, 7);
      ctx.ellipse(x - 48, y + 5, 70, 10, 0, 0, 7);
      ctx.fill();
    }
  },

  drawHorizon(ctx, layer) {
    const shift = this.camera * layer.depth, top = FLOOR_Y[0] - Scenery.SKY_H;
    ctx.save();
    ctx.translate(-shift, top);
    this.drawSmoke(ctx, layer.smokes, layer.depth);
    ctx.drawImage(layer.cv, 0, 0);
    this.drawLights(ctx, layer.lights, shift);
    ctx.restore();
  },

  // огни: ровные, маячки и неон, который иногда моргает
  drawLights(ctx, lights, from) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const base = ctx.globalAlpha;
    for (const l of lights) {
      if (l.x + l.r < from || l.x - l.r > from + 1280) continue;
      const beat = l.kind === 1 ? Math.max(0, Math.sin(this.time * 2.2 + l.x)) ** 2
        : l.kind === 2 ? (hash(Math.floor(this.time * 9) + l.x) > 0.93 ? 0.25 : 0.85 + 0.15 * Math.sin(this.time * 5 + l.x)) : 1;
      ctx.globalAlpha = base * 0.42 * beat;
      ctx.drawImage(glow(l.color), l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    ctx.restore();
  },

  drawSmoke(ctx, sources) {
    const base = ctx.globalAlpha;
    for (const s of sources) for (let i = 0; i < 7; i++) {
      const t = (this.time * 0.11 + i / 7 + hash(s.x)) % 1;
      const r = (12 + t * 40) * s.size;
      ctx.globalAlpha = base * 0.42 * (1 - t) * Math.min(1, t * 8);
      ctx.drawImage(glow('#b5aec6'), s.x + t * 46 + Math.sin(t * 7 + i) * 7 - r, s.y - 6 - t * 100 * s.size - r, r * 2, r * 2);
    }
    ctx.globalAlpha = base;
  },

  drawSpots(ctx, intuition) {
    const weather = this.weather;
    const seen = this.spots.map(s => {
      const W = SPOT_W * (s.size || 1), H = SPOT_H * (s.size || 1);
      return { s, W, H, x: s.x - W / 2, y: FLOOR_Y[s.floor] - H - 24 };
    }).filter(({ x, W }) => x + W + 40 > this.camera && x - 40 < this.camera + 1280);
    // сначала все плиты, потом рисунки: у большой стены части стоят вплотную
    for (const { s, x, y, W: SPOT_W, H: SPOT_H } of seen) {
      if (!seen.some(o => o.s !== s && o.s.floor === s.floor && Math.abs(o.x + o.W - x) < 4)) { // тень — только у левого края стены
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(x - 28, y - 2, SPOT_W + 28, SPOT_H + 26);
      }
      ctx.fillStyle = '#77737c';
      ctx.fillRect(x - 14, y - 12, SPOT_W + 28, SPOT_H + 36);
      ctx.fillStyle = '#8b8790';
      ctx.fillRect(x - 8, y - 6, SPOT_W + 16, SPOT_H + 12);
      ctx.fillStyle = 'rgba(200,220,255,0.55)';
      ctx.fillRect(x - 14, y - 12, SPOT_W + 28, 2);
      if (weather === 'snow') Scenery.snowCap(ctx, x - 14, y - 12, SPOT_W + 28, s.x);
      if (weather === 'leaves') Scenery.leafPile(ctx, x - 14, y - 12, SPOT_W + 28, s.x);
    }
    for (const { s, x, y, W: SPOT_W, H: SPOT_H } of seen) {
      if (s.painting) s.painting.paintOn(ctx, x, y, SPOT_W, SPOT_H, this.time);
      if (this.stroll) { // табличка: что за стена и откуда
        ctx.fillStyle = 'rgba(12,10,20,0.8)';
        ctx.fillRect(x + 12, y - 36, SPOT_W - 24, 20);
        ctx.fillStyle = '#e8e6f2';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.sign, s.x, y - 26, SPOT_W - 32);
      }
      if (s.painting?.finished || s.kind === 'free') continue;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 4);
      ctx.globalAlpha = intuition ? 0.75 : this.stroll ? (s.painting ? 0.12 : 0.55) : 0.16;
      ctx.drawImage(this.thumb(s), x, y, SPOT_W, SPOT_H);
      ctx.globalAlpha = 0.5 + pulse * 0.5;
      ctx.strokeStyle = s.colors[0];
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(x - 3, y - 3, SPOT_W + 6, SPOT_H + 6);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
  },

  // уменьшенный эскиз со всеми слоями
  thumb(s) {
    if (!s.sketch) {
      s.sketch = document.createElement('canvas');
      s.sketch.width = SPOT_W;
      s.sketch.height = SPOT_H;
      const c = s.sketch.getContext('2d');
      Designs.layers(s.kind, s.design).slice(0, s.mono ? 1 : 9).forEach((mode, i) => c.drawImage(Designs.mask(s.design, mode, s.colors[i]), 0, 0, SPOT_W, SPOT_H));
      if (s.kind === 'roller') { // шаблон валика белый — красим эскиз в цвет работы
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = s.colors[0];
        c.fillRect(0, 0, SPOT_W, SPOT_H);
      }
    }
    return s.sketch;
  },

  drawLadder(ctx, lx) {
    const rails = (dx, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx - 16 + dx, FLOOR_Y[1] - 20); ctx.lineTo(lx - 16 + dx, FLOOR_Y[0]);
      ctx.moveTo(lx + 16 + dx, FLOOR_Y[1] - 20); ctx.lineTo(lx + 16 + dx, FLOOR_Y[0]);
      for (let y = FLOOR_Y[1]; y < FLOOR_Y[0]; y += 22) { ctx.moveTo(lx - 16 + dx, y); ctx.lineTo(lx + 16 + dx, y); }
      ctx.stroke();
    };
    rails(-11, 'rgba(0,0,0,0.35)');
    rails(0, '#b9a36a');
  },

  lamps() { return this.lampList || this.placeLamps(); },

  // Фонари стоят примерно через 620 px, но каждый сдвигается туда, где ничего не заслоняет:
  // ни стену с подписью, ни вывеску, ни лестницу, ни бак.
  placeLamps() {
    const L = this.level, D = this.decor;
    const blocks = [ // [середина, сколько места нужно от неё до столба]
      ...this.spots.filter(s => s.floor === 0).map(s => [s.x, SPOT_W * (s.size || 1) / 2 + 14 + 26]),
      ...this.ladders.map(x => [x - 5, 46]),
      ...L.bins.map(x => [x, 62]),
      ...(this.box ? [[this.box.x, 44]] : []),
      // плафон шире столба, поэтому вывеске на его высоте нужно больше места
      ...(D ? D.signs : []).filter(s => s.y + s.h > 372).map(s => [s.x, s.w / 2 + (s.y - s.h < 404 ? 26 : 9)]),
    ];
    const hits = x => blocks.reduce((sum, [bx, r]) => sum + Math.max(0, r - Math.abs(x - bx)), 0);
    const list = [];
    for (let at = 300; at < L.width; at += 620) {
      let best = at, least = Infinity;
      for (let d = 0; d <= 345 && least > 0; d += 5)
        for (const x of [at + d, at - d]) {
          if (x < 40 || x > L.width - 40 || (list.length && x - list[list.length - 1] < 260)) continue;
          const n = hits(x);
          if (n < least) { least = n; best = x; }
        }
      if (!least) list.push(best); // нет чистого места — лучше без столба
    }
    return this.lampList = list;
  },

  // Щиток освещения на стене: зелёный огонёк — открыт, красный — уже заперт.
  drawBox(ctx, intuition) {
    const { x, used } = this.box, y = 500, on = !this.lightsOff;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 24, y + 4, 42, 62);
    ctx.fillStyle = '#1c1f29';
    ctx.fillRect(x - 2, y + 58, 4, 52); // кабель в землю
    ctx.fillStyle = '#5d6b7c';
    ctx.fillRect(x - 21, y, 42, 60);
    ctx.fillStyle = '#7d8c9e';
    ctx.fillRect(x - 18, y + 3, 36, 54);
    ctx.fillStyle = 'rgba(210,225,255,0.6)';
    ctx.fillRect(x - 21, y, 42, 2);
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.moveTo(x - 1, y + 7); ctx.lineTo(x + 13, y + 30); ctx.lineTo(x - 15, y + 30); ctx.fill();
    ctx.fillStyle = '#14121a';
    ctx.beginPath(); ctx.moveTo(x + 1, y + 12); ctx.lineTo(x - 5, y + 22); ctx.lineTo(x - 1, y + 22); ctx.lineTo(x - 3, y + 28); ctx.lineTo(x + 4, y + 19); ctx.lineTo(x, y + 19); ctx.fill();
    ctx.fillStyle = '#2a2f3a'; // рубильник
    ctx.fillRect(x - 11, y + 36, 14, 17);
    ctx.fillStyle = '#ff453a';
    ctx.fillRect(x - 8, on ? y + 34 : y + 47, 8, 8);
    const lamp = used ? '#ff453a' : '#30d158';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.time * 4);
    ctx.drawImage(glow(lamp), x - 8, y + 26, 36, 36);
    ctx.restore();
    ctx.fillStyle = lamp;
    ctx.beginPath(); ctx.arc(x + 10, y + 44, 3, 0, 7); ctx.fill();
    if (this.weather === 'snow') Scenery.snowCap(ctx, x - 21, y, 42, x);
    if (intuition && !used) this.outline(ctx, x - 27, y - 7, 54, 73);
  },

  // Находка: чемоданчик, который тихо поблёскивает; чутьё показывает его издалека.
  drawLoot(ctx, { x, kind }, intuition) {
    const y = FLOOR_Y[1], glint = 0.5 + 0.5 * Math.sin(this.time * 3), color = { chrome: '#e6eefc', neon: '#ff3df2', nib: '#ffd60a' }[kind];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.25 + glint * 0.3 + (intuition ? 0.3 : 0);
    const r = intuition ? 62 : 34;
    ctx.drawImage(glow(color), x - r, y - 14 - r, r * 2, r * 2);
    ctx.restore();
    ctx.fillStyle = '#2a2734';
    ctx.fillRect(x - 15, y - 20, 30, 20);
    ctx.fillRect(x - 6, y - 26, 12, 3);
    ctx.fillRect(x - 6, y - 26, 3, 8);
    ctx.fillRect(x + 3, y - 26, 3, 8);
    ctx.fillStyle = color;
    ctx.fillRect(x - 15, y - 12, 30, 3);
    ctx.fillRect(x - 3, y - 14, 6, 7);
    if (intuition) this.outline(ctx, x - 22, y - 34, 44, 36);
  },

  drawLamps(ctx, D) {
    // при включении и выключении лампы моргают
    const flick = this.dark > 0.02 && this.dark < 0.98 ? (hash(Math.floor(this.time * 22)) > 0.5 ? 1 : 0.15) : 1, power = (1 - this.dark) * flick;
    if (this.dark > 0) { // без фонарей улица тонет в темноте
      const g = ctx.createLinearGradient(0, 330, 0, 480);
      g.addColorStop(0, 'rgba(5,6,20,0)');
      g.addColorStop(1, `rgba(5,6,20,${0.5 * this.dark})`);
      ctx.fillStyle = g;
      ctx.fillRect(Math.round(this.camera), 330, 1280, 390);
    }
    ctx.save();
    ctx.globalAlpha = power;
    ctx.globalCompositeOperation = 'lighter';
    for (const x of this.lamps()) {
      const g = ctx.createRadialGradient(x, 395, 5, x, 395, 210);
      g.addColorStop(0, 'rgba(255,200,110,0.22)');
      g.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 210, 185, 420, 425);
      const cone = ctx.createLinearGradient(0, 395, 0, 610);
      cone.addColorStop(0, 'rgba(255,215,140,0.16)');
      cone.addColorStop(1, 'rgba(255,215,140,0.02)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(x - 14, 397); ctx.lineTo(x + 14, 397); ctx.lineTo(x + 105, 610); ctx.lineTo(x - 105, 610); ctx.fill();
      ctx.fillStyle = 'rgba(255,200,110,0.18)';
      ctx.beginPath(); ctx.ellipse(x, 614, 115, 9, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
    for (const x of this.lamps()) {
      ctx.fillStyle = '#15141b';
      ctx.fillRect(x - 3, 395, 6, 215);
      if (D.lampAt(x) === 'lantern') { // кованый фонарь
        ctx.fillRect(x - 7, 590, 14, 20);
        ctx.fillRect(x - 16, 414, 32, 3);
        ctx.fillRect(x - 10, 378, 20, 4);
        ctx.beginPath(); ctx.moveTo(x - 13, 380); ctx.lineTo(x, 368); ctx.lineTo(x + 13, 380); ctx.fill();
        ctx.fillStyle = power > 0.5 ? '#ffe7a8' : '#4a4a58';
        ctx.beginPath(); ctx.moveTo(x - 10, 382); ctx.lineTo(x + 10, 382); ctx.lineTo(x + 6, 402); ctx.lineTo(x - 6, 402); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(x - 18, 392); ctx.quadraticCurveTo(x, 374, x + 18, 392); ctx.fill();
        ctx.fillStyle = power > 0.5 ? '#ffe7a8' : '#4a4a58';
        ctx.fillRect(x - 14, 390, 28, 8);
      }
      if (this.weather === 'snow') Scenery.snowCap(ctx, x - 14, D.lampAt(x) === 'lantern' ? 376 : 386, 28, x);
    }
  },

  // Отпечатки на снегу: у героя — лисьи лапки (протектор такой), у остальных — ботинки.
  // Чем старее след, тем сильнее его замело; чутьё показывает свои следы.
  drawPrints(ctx, cam, intuition) {
    for (const p of this.prints) {
      if (p.x < cam - 20 || p.x > cam + 1300) continue;
      const hero = p.who === 'hero', street = p.floor === 0;
      const y = street ? 617 + (p.foot ? 7 : 0) : FLOOR_Y[1] - 1 + (p.foot ? 2 : 0);
      ctx.save();
      ctx.translate(p.x, y);
      ctx.scale(p.dir, street ? 0.5 : 0.35); // вид сбоку: отпечаток сплющен
      ctx.globalAlpha = Math.min(1, p.life / 14) * (hero ? 0.85 : 0.5);
      const shape = () => {
        ctx.beginPath();
        if (hero) {
          ctx.ellipse(-2, 0, 5.5, 5, 0, 0, 7);
          for (const [dx, dy] of [[4, -7], [7.5, 0], [4, 7]]) { ctx.moveTo(dx + 2.6, dy); ctx.ellipse(dx, dy, 2.8, 2.6, 0, 0, 7); }
        } else {
          ctx.ellipse(3, 0, 6, 4, 0, 0, 7);
          ctx.moveTo(-3.5, 0); ctx.ellipse(-6.5, 0, 3, 3.4, 0, 0, 7);
        }
        ctx.fill();
      };
      ctx.fillStyle = 'rgba(225,238,255,0.55)'; // снежный бортик
      ctx.translate(0, 2.5);
      shape();
      ctx.translate(0, -2.5);
      ctx.fillStyle = hero && intuition ? '#7ffff0' : '#1b2444';
      shape();
      ctx.restore();
    }
  },

  // круги от громких шагов и упавших баллонов: докуда слышно
  drawRipples(ctx, guards = false) {
    ctx.lineWidth = 2;
    for (const r of this.ripples) {
      if (guards && !r.guard) continue;
      const t = r.t / 0.7;
      ctx.strokeStyle = r.guard ? `rgba(255,150,130,${0.85 * (1 - t)})` : `rgba(200,225,255,${0.28 * (1 - t)})`; // красноватые — шаги охраны
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * t, 9 * t, 0, 0, 7); ctx.stroke();
    }
  },

  drawCan(ctx, x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#d0d4dd';
    ctx.fillRect(-5, -9, 10, 18);
    ctx.fillRect(-2, -13, 4, 4);
    ctx.fillStyle = color;
    ctx.fillRect(-5, -3, 10, 7);
    ctx.restore();
  },

  drawDrops(ctx) {
    for (const d of this.drops) {
      const y = FLOOR_Y[d.floor] - 5;
      if (this.canCount < MAX_CANS) {
        ctx.globalAlpha = 0.35 + 0.2 * Math.sin(this.time * 4 + d.x);
        ctx.drawImage(glow('#7ffff0'), d.x - 22, y - 22, 44, 44);
        ctx.globalAlpha = 1;
      }
      this.drawCan(ctx, d.x, y, d.angle, d.color);
    }
  },

  // Длинная тень от луны (влево) и вторая — от ближайшего фонаря.
  drawShadows(ctx, o, look) {
    const { x, y } = o, base = ctx.globalAlpha;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(x, y + 1, 19, 4, 0, 0, 7); ctx.fill();
    if (!Settings.shadows) return;
    const cast = (skew, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(1, 0, skew, -0.3, 0, 0);
      ctx.globalAlpha = base * alpha;
      if (o.person) this.drawPerson(ctx, 0, 0, o, look, true);
      else Hero.draw(ctx, { ...o, x: 0, y: 0, shadow: true });
      ctx.restore();
    };
    cast(0.95, 0.32);
    if (y !== FLOOR_Y[0] || this.dark > 0.5) return;
    for (const lamp of this.lamps()) {
      const d = x - lamp;
      if (Math.abs(d) < 170) cast(-Math.max(-1.3, Math.min(1.3, d / 70)), 0.28 * (1 - Math.abs(d) / 170));
    }
  },

  // пар изо рта на морозе
  drawBreath(ctx, x, y, dir, n) {
    if (this.weather !== 'snow') return;
    const t = (this.time * 0.45 + n * 0.37) % 1, base = ctx.globalAlpha;
    if (t > 0.6) return;
    ctx.globalAlpha = base * 0.3 * (1 - t / 0.6);
    ctx.fillStyle = '#dfe8fa';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + dir * (t * 34 + i * 5), y - t * 14 - i * 2, 2.5 + t * 8, 0, 7); ctx.fill(); }
    ctx.globalAlpha = base;
  },

  drawBin(ctx, x, intuition) {
    const p = this.player, mine = p.hidden && p.floor === 0 && Math.abs(p.x - x) < 45, lid = mine ? 536 : 540;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.moveTo(x - 36, 611); ctx.lineTo(x + 36, 611); ctx.lineTo(x - 26, 627); ctx.lineTo(x - 98, 627); ctx.fill();
    const g = ctx.createLinearGradient(x - 36, 0, x + 36, 0);
    g.addColorStop(0, '#173a2c');
    g.addColorStop(1, '#37805f');
    ctx.fillStyle = g;
    ctx.fillRect(x - 36, 548, 72, 58);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = -20; i <= 20; i += 20) ctx.fillRect(x + i - 2, 556, 4, 44);
    ctx.fillStyle = '#245440';
    ctx.fillRect(x - 40, lid, 80, 11);
    ctx.fillStyle = 'rgba(200,225,255,0.55)';
    ctx.fillRect(x - 40, lid, 80, 2);
    ctx.fillRect(x + 34, 551, 2, 55);
    ctx.fillStyle = '#08080c';
    ctx.fillRect(x - 28, 604, 10, 8);
    ctx.fillRect(x + 18, 604, 10, 8);
    this.topping(ctx, x - 40, lid, 80);
    if (mine) this.hidingEyes(ctx, x, 553);
    if (intuition) this.outline(ctx, x - 42, 534, 84, 76);
  },

  topping(ctx, x, y, w) {
    if (this.weather === 'snow') Scenery.snowCap(ctx, x, y, w, x);
    if (this.weather === 'leaves') Scenery.leafPile(ctx, x, y, w, x);
  },
  hidingEyes(ctx, x, y) {
    if (this.time % 3.4 < 0.15) return; // моргает
    ctx.fillStyle = '#7ffff0';
    ctx.fillRect(x - 14, y, 7, 4);
    ctx.fillRect(x + 7, y, 7, 4);
  },
  outline(ctx, x, y, w, h) { // чутьё подсвечивает укрытия
    ctx.strokeStyle = '#7ffff0';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
  },

  // Укрытия на крыше: за ними или внутри помещается райтер с рюкзаком.
  drawCover(ctx, { x, kind }, intuition) {
    const Y = FLOOR_Y[1], p = this.player, mine = p.hidden && p.floor === 1 && Math.abs(p.x - x) < 45;
    const box = (bx, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x + bx, Y + y, w, h); };
    const body = (bx, y, w, h, dark, light) => {
      const g = ctx.createLinearGradient(x + bx, 0, x + bx + w, 0);
      g.addColorStop(0, dark);
      g.addColorStop(1, light);
      box(bx, y, w, h, g);
      box(bx + w - 2, y, 2, h, 'rgba(200,225,255,0.5)');
    };
    let top = -78, w = 84, eyes = -56;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x - 10, Y + 1, 56, 5, 0, 0, 7); ctx.fill();

    if (kind === 'chimney') { // широкая кирпичная труба
      top = -92; w = 78;
      body(-34, -84, 68, 84, '#5a3430', '#9a5a48');
      for (let r = 0; r < 8; r++) { box(-34, -84 + r * 11, 68, 1.5, 'rgba(0,0,0,0.3)'); for (let i = 0; i < 4; i++) box(-34 + i * 19 + (r % 2) * 9, -84 + r * 11, 1.5, 11, 'rgba(0,0,0,0.3)'); }
      box(-39, -92, 78, 10, '#3a2824');
      for (const d of [-20, 8]) box(d, -104, 12, 13, '#6b3a30');
      eyes = -62;
    } else if (kind === 'vent') { // вентиляционный короб
      body(-42, -72, 84, 68, '#4a525e', '#9aa4b4');
      top = -72; eyes = -24;
      for (const d of [-20, 20]) {
        ctx.fillStyle = '#1a1d26'; ctx.beginPath(); ctx.arc(x + d, Y - 44, 17, 0, 7); ctx.fill();
        ctx.strokeStyle = '#6d7686'; ctx.lineWidth = 4; ctx.beginPath();
        for (let i = 0; i < 3; i++) { const a = this.time * 3 * Math.sign(d) + i * 1.05; ctx.moveTo(x + d - Math.cos(a) * 14, Y - 44 - Math.sin(a) * 14); ctx.lineTo(x + d + Math.cos(a) * 14, Y - 44 + Math.sin(a) * 14); }
        ctx.stroke();
      }
      box(-38, -4, 12, 4, '#1a1d26'); box(26, -4, 12, 4, '#1a1d26');
    } else if (kind === 'tank') { // бак для воды под брезентом
      top = -86; w = 76; eyes = -44;
      body(-36, -76, 72, 66, '#5a3c28', '#a87448');
      for (let i = 1; i < 7; i++) box(-36 + i * 10.3, -76, 1.5, 66, 'rgba(0,0,0,0.3)');
      for (const y of [-66, -22]) box(-37, y, 74, 4, '#2c2a33');
      ctx.fillStyle = '#34557a';
      ctx.beginPath(); ctx.moveTo(x - 42, Y - 74); ctx.quadraticCurveTo(x, Y - 100, x + 42, Y - 74); ctx.lineTo(x + 38, Y - 58); ctx.lineTo(x + 20, Y - 66); ctx.lineTo(x, Y - 56); ctx.lineTo(x - 22, Y - 66); ctx.lineTo(x - 38, Y - 58); ctx.fill();
      for (const d of [-30, 22]) box(d, -12, 8, 12, '#2c1d16');
    } else if (kind === 'pigeons') { // голубятня
      top = -80; w = 88; eyes = -30;
      body(-38, -72, 76, 72, '#2c5a68', '#5a98a8');
      ctx.fillStyle = '#a8442a';
      ctx.beginPath(); ctx.moveTo(x - 48, Y - 70); ctx.lineTo(x, Y - 102); ctx.lineTo(x + 48, Y - 70); ctx.fill();
      for (const d of [-22, 0, 22]) { ctx.fillStyle = '#10202a'; ctx.beginPath(); ctx.arc(x + d, Y - 54, 8, 0, 7); ctx.fill(); box(d - 10, -45, 20, 3, '#d0cbb8'); }
      box(-30, -38, 60, 38, '#234a56');
      for (const [d, n] of [[-30, 0], [36, 1]]) { // жильцы
        const bob = Math.sin(this.time * 3 + n * 2) > 0.6 ? 2 : 0;
        ctx.fillStyle = '#9aa0b0'; ctx.beginPath(); ctx.ellipse(x + d, Y - 86 + n * 4, 8, 5, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x + d + (n ? -7 : 7), Y - 92 + n * 4 + bob, 3.6, 0, 7); ctx.fill();
      }
      top = -70;
    } else if (kind === 'skylight') { // стеклянный фонарь чердака
      top = -70; eyes = -34;
      ctx.fillStyle = '#3a4a44';
      ctx.beginPath(); ctx.moveTo(x - 44, Y); ctx.lineTo(x - 36, Y - 70); ctx.lineTo(x + 36, Y - 70); ctx.lineTo(x + 44, Y); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i === 1 ? '#2c3d55' : '#6a8aa8'; ctx.fillRect(x - 32 + i * 22, Y - 62, 20, 44); }
      ctx.fillStyle = 'rgba(220,235,255,0.35)';
      ctx.beginPath(); ctx.moveTo(x + 14, Y - 18); ctx.lineTo(x + 26, Y - 62); ctx.lineTo(x + 32, Y - 62); ctx.lineTo(x + 20, Y - 18); ctx.fill();
      w = 76;
    } else { // спутниковая тарелка на будке
      top = -54; eyes = -30;
      body(-40, -54, 80, 54, '#3a3748', '#7a7690');
      box(-30, -44, 24, 44, '#24222e');
      for (let i = 0; i < 4; i++) box(8, -42 + i * 8, 24, 3, '#24222e');
      box(-3, -70, 6, 18, '#2a2734');
      ctx.save(); ctx.translate(x, Y - 78); ctx.rotate(-0.5);
      ctx.fillStyle = '#c9ccda'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 17, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#8a8ea0'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9ccda'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(0, -26); ctx.lineTo(22, 0); ctx.stroke();
      ctx.restore();
    }
    if (kind !== 'pigeons') this.topping(ctx, x - w / 2, Y + top, w);
    if (mine) this.hidingEyes(ctx, x, Y + eyes);
    if (intuition) this.outline(ctx, x - 48, Y - 104, 96, 104);
  },

  drawMarks(ctx, g, y, intuition, blind) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const mark = ['chase', 'rush', 'decoy'].includes(g.state) ? '!' : ['investigate', 'track', 'inspect', 'fix'].includes(g.state) || g.alert > 0.1 ? '?' : '';
    if (mark && !blind) {
      ctx.globalAlpha = g.fade;
      ctx.fillStyle = g.state === 'chase' ? '#ff3b3b' : '#ffd60a';
      ctx.font = '900 34px "Arial Black", sans-serif';
      ctx.fillText(mark, g.x, y - 105);
      ctx.globalAlpha = 1;
    }
    if (intuition) { // чутьё подсказывает характер
      ctx.font = '700 15px "Segoe UI", sans-serif';
      ctx.fillStyle = '#7ffff0';
      const charge = g.kind === 'veteran' ? '  ' + '▮'.repeat(g.radio) + '▯'.repeat(RADIO.calls - g.radio) : ''; // заряд рации
      ctx.fillText(tr('guard_' + g.kind) + charge, g.x, y + 24);
    }
    this.drawSpeech(ctx, g, y);
  },

  // пузырь с репликой; у края экрана сдвигается, чтобы текст не обрезался
  drawSpeech(ctx, who, y) {
    if (!(who.sayT > 0)) return;
    ctx.font = '700 15px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const w = ctx.measureText(who.say).width + 20, cam = Math.round(this.camera);
    if (who.x < cam - 60 || who.x > cam + 1340) return;
    const x = Math.max(cam + w / 2 + 8, Math.min(cam + 1272 - w / 2, who.x)), tip = Math.max(x - w / 2 + 10, Math.min(x + w / 2 - 10, who.x));
    const lift = who.look === undefined ? 0 : 34; // прохожий говорит выше, чтобы не перекрыть охранника
    ctx.globalAlpha = Math.min(1, who.sayT * 3);
    ctx.fillStyle = who.look === undefined ? '#f4f4f0' : '#d8f5ef';
    ctx.fillRect(x - w / 2, y - 172 - lift, w, 28);
    ctx.beginPath(); ctx.moveTo(tip - 6, y - 145 - lift); ctx.lineTo(tip + 6, y - 145 - lift); ctx.lineTo(tip, y - 135 - lift); ctx.fill();
    ctx.fillStyle = '#14121a';
    ctx.fillText(who.say, x, y - 153 - lift);
    ctx.globalAlpha = 1;
  },

  drawCone(ctx, g, intuition) {
    const y = FLOOR_Y[g.floor] - EYE, x = g.x + g.dir * 14, range = this.viewOf(g);
    const color = g.state === 'chase' ? '255,60,60' : g.alert > 0.1 || ['investigate', 'rush', 'track', 'inspect'].includes(g.state) ? '255,200,40' : '220,240,255';
    const grad = ctx.createLinearGradient(x, 0, x + g.dir * range, 0);
    grad.addColorStop(0, `rgba(${color},${intuition ? 0.55 : 0.35})`);
    grad.addColorStop(1, `rgba(${color},0)`);
    ctx.globalAlpha = g.state === 'decoy' ? 0 : g.fade;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + g.dir * range, y - 52);
    ctx.lineTo(x + g.dir * range, y + 62);
    ctx.fill();
    ctx.globalAlpha = 1;
  },

  // охранник или прохожий вместе с тенями
  drawWalker(ctx, o, y, look) {
    ctx.globalAlpha = o.fade;
    const pose = { x: o.x, y, kind: o.kind, dir: o.dir, anim: o.anim, person: true, back: o.state === 'stare' || (o.state === 'fix' && !(o.react > 0) && Math.abs(this.box.x - o.x) <= 14) || o.state === 'buff' || o.state === 'bow', rolling: o.state === 'buff', phone: o.state === 'admire' && o.t > 1, flash: o.state === 'admire' && o.t % 1.7 < 0.12 && o.t > 1.5 };
    this.drawShadows(ctx, pose, look);
    ctx.globalAlpha = o.fade;
    this.drawPerson(ctx, o.x, y, pose, look);
    ctx.globalAlpha = 1;
  },

  // Человек: без look — охранник, вид зависит от характера (kind). back — стоит лицом к стене.
  drawPerson(ctx, x, y, { dir, anim, back, phone, flash, kind, rolling }, look, shadow) {
    const col = c => shadow ? '#000' : c;
    const L = look || GUARD_LOOKS[kind];
    const dark = col(L.dark), swing = Math.sin(anim) * 11;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * (L.w || 1), L.h || 1);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -32); ctx.lineTo(back ? -6 : swing, -3);
    ctx.moveTo(0, -32); ctx.lineTo(back ? 6 : -swing, -3);
    ctx.stroke();
    if (L.bag) { ctx.fillStyle = col(L.bag); ctx.fillRect(-21, -50, 12, 20); }
    ctx.fillStyle = col(L.body);
    ctx.fillRect(-13, -66, 26, 38);
    if (L.belly) { ctx.beginPath(); ctx.ellipse(6, -42, 15, 15, 0, 0, 7); ctx.fill(); }
    if (!shadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-13, -66, 9, 38);
      if (L.vest) { // светоотражающий жилет
        ctx.fillStyle = L.vest;
        ctx.fillRect(-13, -64, 26, 30);
        ctx.fillStyle = '#eef2f5';
        ctx.fillRect(-13, -50, 26, 4);
        ctx.fillRect(-13, -40, 26, 4);
      }
      if (L.medals) ['#ffd60a', '#ff3b3b', '#ffd60a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-9 + i * 5, -60, 4, 5); });
    }
    if (L.tail) { ctx.fillStyle = col(L.hair); ctx.beginPath(); ctx.ellipse(-12, -72, 5, 12, 0.4 + Math.sin(anim) * 0.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = col(L.skin);
    ctx.beginPath(); ctx.arc(2, -77, 11, 0, 7); ctx.fill();
    if (look) {
      ctx.fillStyle = col(L.hair);
      ctx.beginPath(); ctx.arc(1, -79, 12, Math.PI * 0.75, Math.PI * 1.85); ctx.fill();
      if (L.cap) { ctx.fillStyle = col(L.cap); ctx.fillRect(-11, -91, 24, 8); ctx.fillRect(10, -85, 10, 3); }
      if (L.scarf) { ctx.fillStyle = col(L.scarf); ctx.fillRect(-10, -69, 22, 7); ctx.fillRect(-12, -66, 6, 18); }
      if (L.glasses) { ctx.fillStyle = col('#14121a'); ctx.fillRect(4, -80, 10, 5); }
    } else {
      ctx.fillStyle = dark;
      if (back) { ctx.beginPath(); ctx.arc(2, -77, 11, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); }
      if (L.hair) { ctx.fillStyle = col(L.hair); ctx.fillRect(-10, -84, 7, 11); ctx.fillStyle = dark; }
      if (L.bigCap) ctx.fillRect(-14, -95, 31, 12);
      else ctx.fillRect(-11, -91, 25, 8);
      if (L.band) { ctx.fillStyle = col(L.band); ctx.fillRect(-11, -86, 25, 3); ctx.fillStyle = dark; }
      if (L.scarf) { ctx.fillStyle = col(L.scarf); ctx.fillRect(-10, -69, 23, 7); ctx.fillRect(-13, -66, 6, 20); ctx.fillStyle = dark; }
      if (L.moustache && !back) { ctx.fillStyle = col(L.moustache); ctx.fillRect(5, -75, 10, 4); ctx.fillStyle = dark; }
      if (!back) { ctx.fillRect(8, -85, 12, 3); ctx.fillStyle = col('#eee'); ctx.fillRect(8, -64, 14, 7); } // козырёк и фонарик
    }
    if (L.cup && !back) { // стаканчик кофе в опущенной руке
      ctx.fillStyle = col('#f4f4f0');
      ctx.fillRect(17, -52, 8, 11);
      ctx.fillStyle = col('#8a5a3c');
      ctx.fillRect(17, -49, 8, 4);
    }
    if (L.roller) { // валик на палке: на плече или на стене
      const up = rolling ? -136 + Math.sin(this.time * 7) * 26 : -100, rx = rolling ? 20 : -16;
      ctx.strokeStyle = col('#b9a36a');
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(9, -46); ctx.lineTo(rx, up); ctx.stroke();
      ctx.strokeStyle = col(L.body);
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(2, -60); ctx.lineTo(9, -48); ctx.stroke();
      ctx.fillStyle = col('#2a2734');
      ctx.fillRect(rx - 16, up - 13, 32, 16);
      ctx.fillStyle = col('#c4c0ca');
      ctx.fillRect(rx - 14, up - 11, 28, 12);
      if (!rolling) { ctx.fillStyle = col('#8a8ea0'); ctx.fillRect(14, -34, 15, 14); ctx.fillStyle = col('#a29ea7'); ctx.fillRect(14, -36, 15, 4); }
    } else if (back || phone) { // руки: чешет затылок или снимает на телефон
      ctx.strokeStyle = col(L.body);
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(8, -60);
      if (back) { const s = Math.sin(this.time * 9) * 2; ctx.lineTo(19, -66); ctx.lineTo(11 + s, -80); } else ctx.lineTo(22, -70);
      ctx.stroke();
      if (phone) { ctx.fillStyle = col('#14121a'); ctx.fillRect(21, -79, 5, 13); }
      if (flash && !shadow) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow('#ffffff'), -14, -112, 80, 80); ctx.globalCompositeOperation = 'source-over'; }
    }
    if (!shadow) { // лунный контур
      ctx.strokeStyle = 'rgba(200,225,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(13, -66); ctx.lineTo(13, -30);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(2, -77, 11, -1.3, 0.7); ctx.stroke();
    }
    ctx.restore();
  },
});
