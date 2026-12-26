'use strict';
// Сердце игры: баллончик, давление, подтёки, валик, трафарет и оценка работы.
const PALETTE = ['#f4f4f0', '#14121a', '#ff2e63', '#ff8c1a', '#ffd60a', '#39d353', '#12c4ff', '#1fd6c1', '#8b5cf6',
  '#c9d1dc', '#ff3df2',   // находки с крыш: хром и неон
  '#a8ff3e', '#ff8fc7', '#b87333']; // за репутацию: лайм, розовый, медь (js/rep.js)
const CHROME = 9, NEON = 10;
const RARE = { [CHROME]: 'chrome', [NEON]: 'neon' }; // какая находка открывает цвет
const CAPS = [{ r: 11, loud: 0 }, { r: 24, loud: 1 }, { r: 44, loud: 2 }, // тонкий, средний, жирный
  { r: 27, loud: 1, nib: true }]; // каллиграфический: плоский срез под углом, тоже находка
const NIB_ANGLE = -0.7, NIB_FLAT = 0.26;

// Хром — не один цвет, а полосы: небо, горизонт и земля, как в отполированном металле.
const CHROME_BANDS = [[0, [246, 250, 255]], [0.34, [150, 170, 198]], [0.5, [58, 66, 88]], [0.56, [236, 240, 248]], [0.8, [176, 188, 208]], [1, [246, 250, 255]]];
function inkAt(color, y) {
  if (color !== PALETTE[CHROME]) return color;
  const t = ((y / 150) % 1 + 1) % 1, n = CHROME_BANDS.findIndex(([at]) => at >= t) || 1;
  const [a, from] = CHROME_BANDS[n - 1], [b, to] = CHROME_BANDS[n], k = (t - a) / (b - a);
  return '#' + from.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
const CELL = 4, GW = WALL_W / CELL, GH = WALL_H / CELL;
const ROLLER_W = 56, ROLLER_H = 28;
const DRIP_RATE = 0.5;            // частота подтёков: 1 — как в первой версии, 0.5 — вдвое реже
const DRIP_STYLE = 20;            // очки за почерк с каждого подтёка
const COVERED = 0.4;              // сколько краски нужно клетке, чтобы считаться закрашенной
const FAINT = 0.05;               // след краски, которой пока мало: чутьё покажет «добавь», а не «пусто»
const SPILLED = 0.3;              // а с такого количества краска за контуром уже бросается в глаза
const GUIDE_ALPHA = 0.2, CONTOUR_ALPHA = 0.85; // эскиз поверх краски во время рисования

// Сколько закрашенности и точности нужно на B, A и S. Буква — по худшему показателю худшего слоя.
const NORMS = {
  tag: { coverage: [0.75, 0.86, 0.94], accuracy: [0.75, 0.89, 0.95] },
  fill: { coverage: [0.75, 0.86, 0.94], accuracy: [0.75, 0.89, 0.95] },
  line: { coverage: [0.65, 0.8, 0.9], accuracy: [0.65, 0.8, 0.91] }, // тонкую обводку вести труднее
  roller: { coverage: [0.75, 0.86, 0.94], accuracy: [0.78, 0.9, 0.95] },
  stencil: { coverage: [0.88, 0.95, 0.97], accuracy: [0.75, 0.89, 0.95] }, // за трафарет не вылезешь — строже к пробелам
};
const NEAT_SCORE = [50, 450, 600, 730, 850]; // очки за аккуратность: C, порог B, A, S и безупречная работа

// 0…1 — C, 1…2 — B, 2…3 — A, от 3 до 4 — S
function neatness(value, norm) {
  const marks = [0, ...norm, 1], n = Math.min(3, norm.filter(m => value >= m).length);
  return n + Math.min(1, (value - marks[n]) / (marks[n + 1] - marks[n]));
}

class Painting {
  // def: { kind, title, design, colors: [по цвету на слой] }
  constructor(def) {
    this.def = def;
    this.kind = def.kind;
    this.canvas = document.createElement('canvas');
    this.canvas.width = WALL_W;
    this.canvas.height = WALL_H;
    this.ctx = this.canvas.getContext('2d');
    this.scratch = document.createElement('canvas');
    this.scratch.width = WALL_W;
    this.scratch.height = WALL_H;
    this.sctx = this.scratch.getContext('2d');

    this.phases = Designs.layers(def.kind, def.design);
    if (def.mono) this.phases = this.phases.slice(0, 1); // испытание «одним цветом»: без обводки и деталей
    this.phase = 0;
    this.layers = [];    // судьба каждого слоя: эскиз, свежая краска, кляксы; по ним ставится оценка
    this.result = null;  // лучшая оценка этой работы — доработка её только поднимает
    this.version = 0;    // растёт с каждой каплей: по ней видно, что пора пересчитать
    this.bare = false;   // доработка трафарета без картона
    this.cap = def.kind === 'tag' ? 1 : 2;
    this.color = def.colors[0];
    this.pressure = 100;
    this.spent = 0; // сколько краски ушло — столько и пустых баллонов останется
    this.drips = [];
    this.dripCount = 0;
    this.dripSpots = []; // где кромка уже потекла сама
    this.time = 0;
    this.seen = false;
    this.finished = false;
    this.last = null;
    this.shakeDir = 0;
    this.shakeY = null;
    this.wet = new Float32Array(GW * GH);
    // Состояние стены: сколько в клетке краски всего, какой цвет сверху и сколько именно его.
    // Закрашенность считается по общему количеству — мешать цвета можно как угодно.
    this.cov = new Float32Array(GW * GH);
    this.amt = new Float32Array(GW * GH);
    this.col = new Int8Array(GW * GH).fill(-1);
    this.banned = new Set(); // цвета, которые на этом слое не видны (сливаются с заливкой)
    this.setupPhase();
  }

  sample(mask) {
    const alpha = mask.getContext('2d').getImageData(0, 0, WALL_W, WALL_H).data;
    const cells = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++)
        if (alpha[((y * CELL + 2) * WALL_W + x * CELL + 2) * 4 + 3] > 128) cells[y * GW + x] = 1;
    return cells;
  }

  setupPhase() {
    this.coverage = 0;
    this.sheet = null; // у каждого слоя свой лист трафарета
    const mode = this.phases[this.phase], layer = {
      mode, target: null, tolerance: null, targetCount: 0, banned: new Set(this.banned),
      fresh: new Float32Array(GW * GH), // краска, положенная на этом слое
      spill: new Float32Array(GW * GH), // краска этого слоя мимо эскиза
      spilled: 0,                       // сколько клеток ею заляпано
    };
    this.layer = layer;
    if (!mode) return;
    this.layers.push(layer);
    this.maskCv = Designs.mask(this.def.design, mode);
    layer.target = this.cut = this.sample(this.maskCv);
    layer.targetCount = layer.target.reduce((a, v) => a + v, 0);

    // небольшой допуск вокруг эскиза, чтобы не наказывать за край струи;
    // на заливке куска обводка тоже «своя» — её можно сделать заранее
    const base = layer.target.slice();
    if (this.kind === 'piece' && mode === 'fill') {
      this.sample(Designs.mask(this.def.design, 'line')).forEach((v, i) => { if (v) base[i] = 1; });
    }
    const tolerance = layer.tolerance = new Uint8Array(GW * GH);
    const t = this.kind === 'roller' ? 5 : mode === 'line' ? 4 : 3;
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        if (!base[y * GW + x]) continue;
        for (let dy = -t; dy <= t; dy++)
          for (let dx = -t; dx <= t; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < GW && ny < GH) tolerance[ny * GW + nx] = 1;
          }
      }
    }

    let color = this.def.colors[this.phase];
    if (this.banned.has(PALETTE.indexOf(color))) color = PALETTE.find((c, i) => !this.banned.has(i));
    this.color = color;
    this.guide = Designs.mask(this.def.design, mode, color);
    this.contour = Designs.contour(this.maskCv);

    this.updateCoverage(); // то, что уже нарисовано подходящим цветом, засчитывается сразу
  }

  get target() { return this.layer.target; }
  get targetCount() { return this.layer.targetCount; }
  get tolerance() { return this.layer.tolerance; }
  get fresh() { return this.layer.fresh; }
  get spill() { return this.layer.spill; }
  get spilled() { return this.layer.spilled; }

  covered(i, layer = this.layer) {
    // детали трафарета ложатся поверх готового слоя: считается только новая краска
    if (layer.mode === 'dark' || layer.mode === 'light') return layer.fresh[i] > COVERED;
    return this.cov[i] > COVERED && (layer.mode !== 'line' || !layer.banned.has(this.col[i]));
  }
  // клетка не закрашена, но краска на ней уже есть
  faint(i, layer = this.layer) {
    return ({ dark: 1, light: 1, line: 1 }[layer.mode] ? layer.fresh[i] : this.cov[i]) > FAINT;
  }
  // Закрашенность и точность слоя. Точность — закрашенные клетки против заляпанных вокруг: лишние слои краски внутри грязь не разбавят.
  measure(layer) {
    let n = 0;
    for (let i = 0; i < layer.target.length; i++) if (layer.target[i] && this.covered(i, layer)) n++;
    return { coverage: n / layer.targetCount, accuracy: layer.spilled ? n / (n + layer.spilled) : 1 };
  }

  // ---------- доработка сданного ----------
  // Работа остаётся сданной, но любой её слой можно открыть снова и закрыть пробелы.
  startRework(k) {
    if (!this.finished || !this.layers.length) return;
    k ??= this.grade().layer; // без указания — самый слабый слой
    this.bare = k < 0; // трафарет снят: рисуем от руки, судим по первому слою
    this.phase = Math.max(0, k);
    const layer = this.layer = this.layers[this.phase];
    this.banned = layer.banned;
    this.sheet = null;
    this.maskCv = Designs.mask(this.def.design, layer.mode);
    this.cut = layer.target;
    if (this.kind === 'stencil') { // поздние детали прикрыты: слой под ними их не испортит
      this.cut = layer.target.slice();
      const c = this.maskCv.getContext('2d');
      c.save();
      c.globalCompositeOperation = 'destination-out';
      this.layers.slice(this.phase + 1).forEach((l, n) => {
        c.drawImage(Designs.mask(this.def.design, l.mode), 0, 0);
        for (let i = 0; i < this.cut.length; i++) if (l.target[i]) this.cut[i] = 0;
      });
      c.restore();
    }
    // в руке — тот цвет, которым этот слой и красили
    const used = new Map();
    for (let i = 0; i < this.cut.length; i++)
      if (this.cut[i] && this.col[i] >= 0 && this.covered(i)) used.set(this.col[i], (used.get(this.col[i]) || 0) + 1);
    const best = [...used].sort((a, b) => b[1] - a[1])[0];
    if (best) this.color = PALETTE[best[0]];
    this.contour = Designs.contour(this.maskCv);
    this.last = null;
    this.updateCoverage();
  }

  // Бригада закатала часть стены (доли ширины): краски там больше нет, а кляксы не прощаются.
  wash(from, to) {
    for (let x = Math.floor(from * GW); x < Math.min(GW, Math.ceil(to * GW)); x++)
      for (let i = x; i < GW * GH; i += GW) {
        this.cov[i] = this.amt[i] = 0;
        this.col[i] = -1;
        for (const l of this.layers) l.fresh[i] = 0;
      }
    this.sign = null; // бригада закатывает и подпись
    this.glowOld = true;
    this.version++;
  }

  // Карта для чутья и разбора, по клетке на пиксель: 1 — пусто, 2 — краски мало, 3 — мимо контура.
  flaws(layer, spill = false, only = null) {
    const map = new Uint8Array(GW * GH), n = [0, 0, 0, 0];
    for (let i = 0; i < map.length; i++) {
      if (layer.target[i]) { if ((!only || only[i]) && !this.covered(i, layer)) map[i] = this.faint(i, layer) ? 2 : 1; }
      if (!map[i] && spill && layer.spill[i] > SPILLED) map[i] = 3;
      n[map[i]]++;
    }
    return { map, empty: n[1], thin: n[2], spill: n[3] };
  }

  inside(pt) { return pt.x >= 0 && pt.y >= 0 && pt.x < WALL_W && pt.y < WALL_H; }

  // сданное дорабатывают баллончиком; трафарет — через тот же картон, пока его не сняли
  tool() { return this.finished && (this.kind !== 'stencil' || this.bare || !this.layers.length) ? 'spray' : this.kind; }

  radius() { return this.tool() === 'roller' ? ROLLER_W / 2 : CAPS[this.cap].r; }

  // Один вызов за кадр. pointer: {x, y} в координатах стены, down — жмём ли краску.
  update(dt, pointer, down, shaking) {
    let spraying = false;
    if (!this.finished) this.time += dt;

    if (shaking) {
      if (this.shakeY === null) this.shakeY = pointer.y;
      const d = pointer.y - this.shakeY;
      if (Math.abs(d) > 24) {
        const dir = Math.sign(d);
        if (dir !== this.shakeDir) {
          this.shakeDir = dir;
          this.pressure = Math.min(100, this.pressure + 9);
          Sound.rattle();
        }
        this.shakeY = pointer.y;
      }
    } else {
      this.shakeY = null;
    }

    // вне стены баллон не работает: ни краски, ни расхода, ни шипения
    if (down && !shaking && this.pressure > 0 && this.inside(pointer)) {
      const from = this.last || pointer;
      const dist = Math.hypot(pointer.x - from.x, pointer.y - from.y);
      const r = this.radius();
      const steps = Math.max(1, Math.ceil(dist / (this.tool() === 'roller' ? 6 : r * 0.3)));
      const power = this.pressure < 25 ? 0.3 + this.pressure / 40 : 1;
      for (let i = 1; i <= steps; i++) {
        const x = from.x + (pointer.x - from.x) * i / steps;
        const y = from.y + (pointer.y - from.y) * i / steps;
        if (this.tool() === 'roller') this.rollStamp(x, y, dt / steps, dist / steps, power);
        else this.sprayStamp(x, y, dt / steps, power);
      }
      const use = Math.min(this.pressure, dt * (this.tool() === 'roller' ? 5 : 6 + this.cap * 1.5));
      this.pressure -= use;
      this.spent += use;
      this.last = { x: pointer.x, y: pointer.y };
      spraying = true;
      this.updateCoverage();
    } else {
      this.last = null;
    }

    for (let i = 0; i < this.wet.length; i++) if (this.wet[i] > 0) this.wet[i] = Math.max(0, this.wet[i] - dt * 3);
    return spraying;
  }

  sprayStamp(x, y, dt, power) {
    const r = this.radius();
    const rate = (430 / r) * power;
    const dep = rate * dt;
    const stencil = this.tool() === 'stencil';
    const c = stencil ? this.sctx : this.ctx, ink = inkAt(this.color, y), nib = CAPS[this.cap].nib;
    const pad = r * 1.6, bx = x - pad, by = y - pad, bs = pad * 2;
    if (stencil) c.clearRect(bx, by, bs, bs);

    const alpha = 1 - Math.exp(-dep * (stencil ? 4 : 1.6));
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, ink);
    g.addColorStop(nib ? 0.8 : 0.55, ink);
    g.addColorStop(1, ink + '00');
    c.globalAlpha = Math.min(1, alpha);
    c.fillStyle = g;
    c.save();
    if (nib) { c.translate(x, y); c.rotate(NIB_ANGLE); c.scale(1, NIB_FLAT); c.translate(-x, -y); }
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.restore();

    // распыл по краям
    c.globalAlpha = 0.6;
    c.fillStyle = ink;
    const dots = Math.ceil(dt * r * (nib ? 7 : 26) * power);
    for (let i = 0; i < dots; i++) {
      const a = Math.random() * Math.PI * 2, d = r * (0.6 + Math.random() * Math.random() * 0.9);
      c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6, 1.6);
    }
    c.globalAlpha = 1;

    if (stencil) {
      c.globalCompositeOperation = 'destination-in';
      c.save();
      c.beginPath(); c.rect(bx, by, bs, bs); c.clip();
      c.drawImage(this.maskCv, 0, 0);
      c.restore();
      c.globalCompositeOperation = 'source-over';
      const sx = Math.max(0, bx), sy = Math.max(0, by);
      const sw = Math.min(WALL_W, bx + bs) - sx, sh = Math.min(WALL_H, by + bs) - sy;
      if (sw > 0 && sh > 0) this.ctx.drawImage(this.scratch, sx, sy, sw, sh, sx, sy, sw, sh);
    }

    this.deposit(x, y, r, r, dep, true);
  }

  rollStamp(x, y, dt, moved, power) {
    const w = ROLLER_W, h = ROLLER_H;
    const c = this.ctx;
    // Валик красит только в движении, стоя на месте почти не оставляет краски.
    const dep = (moved / h * 1.3 + dt * 0.8) * power;
    c.fillStyle = inkAt(this.color, y);
    c.globalAlpha = Math.min(0.9, dep * 0.9);
    c.fillRect(x - w / 2, y - h / 2, w, h);
    c.globalAlpha = Math.min(1, dep);
    for (let i = 0; i < 8; i++) c.fillRect(x - w / 2 + Math.random() * w, y - h / 2 + Math.random() * h, 3, 2);
    c.globalAlpha = 1;
    this.deposit(x, y, w / 2, h / 2, dep, false);
  }

  deposit(x, y, rx, ry, dep, round) {
    const x0 = Math.max(0, Math.floor((x - rx) / CELL)), x1 = Math.min(GW - 1, Math.floor((x + rx) / CELL));
    const y0 = Math.max(0, Math.floor((y - ry) / CELL)), y1 = Math.min(GH - 1, Math.floor((y + ry) / CELL));
    let worst = -1, worstWet = 0;
    const ci = PALETTE.indexOf(this.color), masked = this.tool() === 'stencil';
    const layer = this.layer, judged = layer.target && !masked;
    const later = this.finished ? this.layers.slice(this.phase + 1).filter(l => l.mode !== 'line') : []; // детали поверх этого слоя
    this.version++;
    const nib = round && CAPS[this.cap].nib, cos = Math.cos(NIB_ANGLE), sin = Math.sin(NIB_ANGLE);
    this.glowOld = true;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        let k = 1;
        if (round) {
          const dx = cx * CELL + 2 - x, dy = cy * CELL + 2 - y;
          const d = (nib ? Math.hypot(dx * cos + dy * sin, (dy * cos - dx * sin) / NIB_FLAT) : Math.hypot(dx, dy)) / rx;
          if (d > 1) continue;
          k = d < 0.55 ? 1 : (1 - d) / 0.45;
        }
        const i = cy * GW + cx, a = dep * k;
        if (masked && !this.cut[i]) continue; // картон трафарета не пропускает краску
        // промах считается один раз на клетку; тем же цветом поверх старой кляксы грязнее не станет
        if (judged && !layer.tolerance[i] && !(this.col[i] === ci && this.amt[i] > COVERED)) {
          if (layer.spill[i] <= SPILLED && layer.spill[i] + a > SPILLED) layer.spilled++;
          layer.spill[i] += a;
        }
        this.cov[i] = Math.min(1.4, this.cov[i] + a);
        if (!this.banned.has(ci)) layer.fresh[i] += a;
        for (const l of later) if (l.target[i]) l.fresh[i] = Math.max(0, l.fresh[i] + (l.banned.has(ci) ? -a : a));
        if (this.col[i] === ci) this.amt[i] = Math.min(1.4, this.amt[i] + a);
        else {
          // новый цвет сначала перекрывает старый, потом ложится сам
          this.amt[i] -= a * 1.5;
          if (this.amt[i] <= 0) { this.col[i] = ci; this.amt[i] = Math.min(1.4, Math.max(a * 0.5, -this.amt[i])); }
        }
        if (round) {
          this.wet[i] += a;
          if (this.wet[i] > worstWet) { worstWet = this.wet[i]; worst = i; }
        }
      }
    }
    if (worstWet > 9) { if (Math.random() < DRIP_RATE) this.spawnDrip(worst); else this.dry(worst); }
    if (this.target && !this.finished) this.edgeDrip(x, y + ry * 0.6);
  }

  // Грязный стиль: свежая краска на нижней кромке буквы иногда стекает сама.
  edgeDrip(x, y) {
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    if (cx < 0 || cx >= GW || cy < 3 || cy >= GH - 3 || this.drips.length > 14) return;
    for (let dy = -3; dy <= 2; dy++) {
      const i = (cy + dy) * GW + cx;
      if (!this.target[i] || this.target[i + GW] || this.amt[i] < 0.8) continue;
      if (this.dripSpots.some(([px, py]) => Math.abs(px - cx) < 17 && Math.abs(py - cy) < 9)) return;
      this.dripSpots.push([cx, cy]);
      if (Math.random() < 0.55 * DRIP_RATE) this.spawnDrip(i);
      return;
    }
  }

  // краска вокруг клетки впиталась
  dry(i) {
    const cx = i % GW, cy = Math.floor(i / GW);
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const n = (cy + dy) * GW + cx + dx;
        if (n >= 0 && n < this.wet.length) this.wet[n] = 0;
      }
  }

  spawnDrip(i) {
    const cx = i % GW, cy = Math.floor(i / GW);
    this.dry(i);
    this.drips.push({
      x: cx * CELL + Math.random() * 6 - 3, y: cy * CELL,
      v: 55 + Math.random() * 40, len: 40 + Math.random() * 80,
      w: 3 + Math.random() * 3, color: inkAt(this.color, cy * CELL),
    });
    this.dripCount++;
  }

  updateDrips(dt) {
    const c = this.ctx;
    for (const d of this.drips) {
      const step = Math.min(d.len, d.v * dt);
      c.strokeStyle = c.fillStyle = d.color;
      c.lineCap = 'round';
      c.lineWidth = d.w;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, d.y + step); c.stroke();
      d.y += step;
      d.len -= step;
      d.v *= 1 - dt * 0.6;
      if (d.len <= 1 || d.v < 6) {
        c.beginPath(); c.arc(d.x, d.y, d.w * 0.75, 0, 7); c.fill();
        d.len = 0;
      }
    }
    this.drips = this.drips.filter(d => d.len > 0);
  }

  // Неон светится: карта свечения собирается из клеток, где он лежит сверху.
  glowMap() {
    const now = performance.now();
    if (!this.glowOld || now - (this.glowAt || 0) < 200) return this.glowCv;
    this.glowOld = false;
    this.glowAt = now;
    if (!this.glowCv && !this.col.includes(NEON)) return null;
    if (!this.glowCv) {
      this.glowCv = document.createElement('canvas');
      this.glowCv.width = GW;
      this.glowCv.height = GH;
    }
    const c = this.glowCv.getContext('2d'), img = c.createImageData(GW, GH), px = new Uint32Array(img.data.buffer);
    for (let i = 0; i < px.length; i++) if (this.col[i] === NEON) px[i] = Math.min(255, this.amt[i] * 220) << 24 | 0xf23dff;
    c.putImageData(img, 0, 0);
    return this.glowCv;
  }

  // Рисунок вместе со свечением — для стены, улицы и фотографий.
  paintOn(c, x, y, w, h, time = 0, signed = true) {
    c.drawImage(this.canvas, x, y, w, h);
    if (signed && this.sign && this.sign !== 'none') {
      const k = w / WALL_W;
      c.drawImage(signArt(this.sign), x + w - (SIGN_W + 12) * k, y + h - (SIGN_H + 6) * k, SIGN_W * k, SIGN_H * k);
    }
    const map = this.glowMap();
    if (!map) return;
    const base = c.globalAlpha, k = w / WALL_W;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (const [grow, alpha] of [[0, 0.22], [10, 0.13], [24, 0.09]]) { // чем шире ореол, тем он слабее
      c.globalAlpha = base * alpha * (0.88 + 0.12 * Math.sin(time * 5));
      for (const [dx, dy] of grow ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0]]) c.drawImage(map, x + dx * grow * k, y + dy * grow * k, w, h);
    }
    c.restore();
  }

  updateCoverage() {
    if (this.targetCount) this.coverage = this.measure(this.layer).coverage;
  }

  accuracy() {
    const good = this.coverage * this.targetCount;
    return this.spilled ? good / (good + this.spilled) : 1;
  }

  needCoverage() { return { line: 0.55, base: 0.85, dark: 0.75, light: 0.75 }[this.phases[this.phase]] || (this.kind === 'stencil' ? 0.85 : 0.7); }
  canAdvance() { return !this.finished && this.phases.length > 0 && this.coverage >= this.needCoverage(); }

  // Переход к следующему слою или сдача работы. true — работа закончена.
  advance() {
    if (this.phase + 1 < this.phases.length) {
      // на фоне основного цвета слоя следующий не видно; если слой пёстрый — годится любой цвет
      const used = new Map();
      for (let i = 0; i < this.amt.length; i++)
        if (this.target[i] && this.covered(i)) used.set(this.col[i], (used.get(this.col[i]) || 0) + 1);
      const total = [...used.values()].reduce((a, v) => a + v, 0);
      for (const [color, n] of used) if (n > total * 0.6) this.banned.add(color);
      this.phase++;
      this.setupPhase();
      this.wet.fill(0);
      return false;
    }
    this.finished = true;
    this.dripsGraded = this.dripCount; // подтёки доработки очков не дают
    if (this.kind === 'roller') this.bakeSketch();
    return true;
  }

  // Валик: готовая надпись остаётся ровно такой, какой её видно во время работы, — с чёткими буквами.
  bakeSketch() {
    this.ctx.globalAlpha = GUIDE_ALPHA;
    this.ctx.drawImage(this.guide, 0, 0);
    this.ctx.globalAlpha = CONTOUR_ALPHA;
    this.ctx.drawImage(this.contour, 0, 0);
    this.ctx.globalAlpha = 1;
  }

  grade() {
    const n = this.layers.length;
    // Букву решает самое слабое место: грязный слой не спрятать за чистым, а пробелы — за точностью.
    let neat = Infinity, weak = 'coverage', worst = null, marks = [], layer = 0;
    for (const [k, l] of this.layers.entries()) {
      const norm = NORMS[this.kind === 'piece' ? l.mode : this.kind], r = this.measure(l);
      for (const what of ['coverage', 'accuracy']) {
        const v = neatness(r[what], norm[what]);
        if (v < neat) { neat = v; weak = what; worst = r; marks = norm[what]; layer = k; }
      }
    }
    const level = Math.min(3, Math.floor(neat)), letter = 'CBAS'[level];
    const base = NEAT_SCORE[level] + (NEAT_SCORE[level + 1] - NEAT_SCORE[level]) * (neat - level);
    // скорость, незаметность и подтёки добавляют только очки
    const par = { tag: 25, stencil: 20 * n, piece: 90, roller: 45 }[this.kind];
    const speed = Math.round(Math.max(0, Math.min(1, (par * 2 - this.time) / par)) * 150);
    const drips = this.dripsGraded ?? this.dripCount, style = Math.min(120, drips * DRIP_STYLE); // подтёки — часть почерка
    const ghost = this.seen ? 0 : 100;
    const score = Math.round((Math.round(base) + speed + ghost + style) * (this.def.mult || 1)); // mult — выбранный риск
    // проценты — от решившего слоя; weak и need: чего и сколько не хватило до следующей буквы
    return { coverage: worst.coverage, accuracy: worst.accuracy, layer, weak, need: marks[level], speed, style, ghost, score, letter, dripCount: drips, time: this.time };
  }

  // то же для интерфейса: пересчёт, только когда на стене что-то изменилось
  liveGrade() {
    if (this.gradedAt !== this.version) { this.gradedAt = this.version; this.graded = this.grade(); }
    return this.graded;
  }
}
