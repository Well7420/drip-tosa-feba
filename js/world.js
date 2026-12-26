'use strict';
// Улица: герой, охрана, прохожие, лестницы, укрытия.
const FLOOR_Y = [610, 370];
const SPOT_W = 224, SPOT_H = 126;
const VIEW_RANGE = 270;
const MAX_CANS = 7;
const EYE = 62, BODY = 85;                // высота глаз охранника и рост героя
const STEP_NOISE = 190;                   // как далеко слышно обычный шаг
const NOISE_BY_WEATHER = { rain: 0.7, snow: 1.1, leaves: 1.25, clear: 1 }; // дождь глушит, листва шуршит

// Следы на снегу
const PRINT_GAP = 30;                     // расстояние между отпечатками
const PRINT_LIFE = 32;                    // за сколько секунд их заметает; от тихого шага — вдвое быстрее

// Характеры охраны:
// pause — сколько стоит на краю маршрута, ear — слух, view — дальность взгляда, stare — сколько смотрит на граффити,
// lose — через сколько секунд бросает погоню, suspect — как часто хватает прохожих,
// track — как часто идёт по следам, back — как часто идёт по ним не в ту сторону, lid — как часто заглядывает в укрытие.
const TRAITS = {
  lazy: { pause: [6, 9], speed: 0.8, ear: 0.65, view: 0.95, stare: [2, 3], lose: 2.2, suspect: 0.4, track: 0.35, back: 0, lid: 0 },
  rookie: { pause: [4, 6], speed: 1.1, ear: 1.25, view: 0.95, stare: [2, 3], lose: 3.5, suspect: 1, track: 0.9, back: 0.5, lid: 0.35 },
  fan: { pause: [4, 7], speed: 0.95, ear: 1, view: 1, stare: [5, 7], lose: 3, suspect: 0.6, track: 0.6, back: 0, lid: 0.5 },
  veteran: { pause: [4, 5.5], speed: 1, ear: 1.1, view: 1.12, stare: [2, 3], lose: 4.5, suspect: 0.35, track: 1, back: 0, lid: 1 },
};
// Бригада мэра: C закрашивает серым, перед S снимает кепку.
const CREW = {
  C: { wait: [24, 40], time: 6.5 },   // через сколько секунд придёт и сколько красит
  S: { wait: [18, 30], time: 3.6 },
  retry: 32,                          // вернётся, если спугнули баллоном
  fright: 420,                        // с какого расстояния пугает звон
};
// Фонари: на каждый заход жребий бросается заново.
const LIGHTS = {
  broken: 0.2,          // с таким шансом фонари не горят весь заход
  open: 0.35,           // а с таким — горят, но щиток не заперт и их можно вырубить
  view: 0.6, ear: 1.2,  // в темноте охранник на улице видит хуже, зато слушает внимательнее
  notice: [5, 9],       // через сколько секунд кто-нибудь пойдёт включать свет
  fix: 2.6,             // сколько возится у щитка
};
const JOLT = 0.35;                      // сколько длится «ох», когда тебя начали замечать
const TIME_LIMIT = 180;                 // испытание «за три минуты»
const TRIALS = ['quiet', 'nocans', 'mono', 'timed'];
const between = ([a, b]) => a + Math.random() * (b - a);

class World {
  // trials — выбранные испытания, found — какие находки уже собраны
  constructor(level, stroll = false, { trials = [], found = {} } = {}) {
    this.level = level;
    this.trials = new Set(trials);
    this.failed = new Set();
    this.mono = null;        // испытание «одним цветом»: каким цветом начал
    this.loot = (level.loot || []).filter(l => !found[l.kind]);
    this.lightsOff = false;
    this.dark = 0;           // насколько стемнело, 0..1
    this.box = null;         // щиток: { x, used }
    // случайности захода — js/chance.js
    this.ladders = [...level.ladders];
    this.stepladder = undefined; // чужая стремянка: где стоит
    this.chances = [];
    this.shift = this.cat = this.fest = null;
    this.fog = false;
    this.fogClear = 0;
    this.shells = [];        // залпы салюта
    this.flash = this.loud = 0; // вспышка и грохот
    this.heardT = 0;         // сколько ещё видны стрелки после подслушанной рации
    this.tricks = 0;         // сколько раз сработал ложный след
    this.news = [];          // что сказать в начале захода, по очереди
    if (!stroll) { this.rollChance(); this.rollLights(); }
    this.crew = null;        // рабочий с валиком
    this.crewQueue = [];     // к каким работам он ещё придёт
    this.walkTimer = 2;
    this.player = { x: level.start, floor: 0, y: FLOOR_Y[0], dir: 1, climbing: 0, hidden: false, anim: 0 };
    this.stroll = stroll; // прогулка: без охраны, стены создаются по мере подхода
    this.lang = Settings.lang;
    this.spots = level.spots.map(s => this.makeSpot(s));
    this.guards = level.guards.map(g => ({ ...g, trait: TRAITS[g.kind], speed: g.speed * TRAITS[g.kind].speed, known: 0, trackRest: 0, radio: RADIO.calls, callAt: 6 + Math.random() * 10, x: (g.a + g.b) / 2, dir: 1, state: 'patrol', t: 0, goal: 0, alert: 0, anim: 0, seen: new Set(), fade: 1 }));
    this.folk = [];          // прохожие
    this.folkTimer = 0;
    this.cans = [];          // летящие баллоны
    this.drops = [];         // пустые баллоны на земле
    this.canCount = this.trials.has('nocans') ? 0 : 5;
    this.ripples = [];       // круги от шума
    this.popups = [];        // всплывающие «+1»
    this.prints = [];        // следы на снегу, от старых к новым
    this.printId = 0;
    this.camera = 0;
    this.detection = 0;
    this.jolt = 0;
    this.busted = false;
    this.time = 0;
    this.stepTimer = 0;
    this.alarm = 0;          // сколько работ уже заметила охрана
    this.view = VIEW_RANGE;
    this.events = [];        // сообщения для интерфейса
    this.completed = false;
  }

  makeSpot(s) {
    const spot = localizeSpot(s);
    spot.source = s;
    spot.mono = this.trials.has('mono');
    spot.painting = this.stroll ? null : new Painting(spot);
    return spot;
  }

  // Сменили язык: нетронутые стены получают новые эскизы, начатые остаются как есть.
  relocalize() {
    if (this.lang === Settings.lang) return;
    this.lang = Settings.lang;
    this.spots = this.spots.map(s => s.painting && (s.painting.spent || s.painting.finished || s.painting.def.custom) ? s : this.makeSpot(s.source));
  }

  get weather() { return Settings.weather === 'auto' ? this.level.weather : Settings.weather; }

  onRoof(x, floor) { return floor === 0 || this.level.roofs.some(([a, b]) => x >= a && x <= b); }
  nearSpot() {
    const p = this.player;
    const near = this.spots.filter(s => s.floor === p.floor && !p.climbing && Math.abs(s.x - p.x) < 90 * (s.size || 1)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    return near.find(s => !s.painting?.finished) || near[0];
  }
  // где спрятаться: баки на улице, трубы и голубятни на крыше
  nearCover() {
    const p = this.player;
    const list = p.floor === 0 ? this.level.bins : this.level.covers.map(c => c.x);
    // туда, откуда только что вытащили, обратно не залезть
    const burnt = x => this.guards.some(g => g.state === 'chase' && g.floor === p.floor && g.cover === x);
    return p.climbing ? undefined : list.find(x => Math.abs(x - p.x) < 45 && !burnt(x));
  }
  nearLadder() {
    const p = this.player;
    return this.ladders.find(x => Math.abs(x - p.x) < 32);
  }

  throwCan() {
    const p = this.player;
    if (this.trials.has('nocans')) { this.events.push({ rep: 0, text: tr('noCansToast') }); return; }
    if (!this.canCount || p.hidden) return;
    this.canCount--;
    this.cans.push({ x: p.x, y: p.y - 60, vx: p.dir * 420, vy: -260, floor: p.floor, spin: 0 });
  }

  toggleHide() {
    const p = this.player;
    if (p.hidden) p.hidden = false;
    else if (this.nearCover() !== undefined) { p.hidden = true; p.moving = false; }
  }

  // Работа сдана: у стены остаются пустые баллоны, а слух разносится по округе.
  workDone(painting) {
    const spot = this.spots.find(s => s.painting === painting);
    spot.doneAt = this.time;
    const n = Math.max(1, Math.min(3, Math.round(painting.spent / 90)));
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? -1 : 1;
      this.drops.push({ x: spot.x + side * (48 + i * 17 + Math.random() * 12), floor: spot.floor, angle: side * (1.3 + Math.random() * 0.4), color: painting.color });
    }
    if (spot.floor === 0 && Math.random() < 0.75) this.folkTimer = Math.min(this.folkTimer || 99, 3 + Math.random() * 6);
  }

  // Горят ли сегодня фонари и открыт ли щиток.
  rollLights() {
    const roll = Math.random();
    if (roll < LIGHTS.broken) {
      this.lightsOff = true;
      this.dark = 1;
    } else if (roll < LIGHTS.broken + LIGHTS.open) this.box = this.placeBox();
  }

  // Щиток висит там, куда дойдёт кто-то из охраны, и не мешает стенам, лестницам и бакам.
  placeBox() {
    const L = this.level, posts = L.guards.filter(g => g.floor === 0);
    const free = x => !L.spots.some(s => s.floor === 0 && Math.abs(s.x - x) < 172 * (s.size || 1)) &&
      !this.ladders.some(l => Math.abs(l - x) < 62) && !L.bins.some(b => Math.abs(b - x) < 85);
    const places = [];
    for (let x = 200; x < L.width - 120; x += 20) if (free(x) && posts.some(g => x > g.a - 150 && x < g.b + 150)) places.push(x);
    return places.length ? { x: places[Math.floor(Math.random() * places.length)], used: false } : null;
  }
  nearBox() {
    const p = this.player;
    return this.box && !this.box.used && !p.hidden && !p.climbing && p.floor === 0 && Math.abs(this.box.x - p.x) < 45 ? this.box : null;
  }
  cutLights() {
    this.box.used = true;
    this.lightsOff = true;
    this.fixAt = this.time + between(LIGHTS.notice);
    this.events.push({ rep: 0, text: tr('lightsCut') });
    Sound.power(false);
  }

  // Свет погас — ближайший свободный охранник идёт к щитку, включает и запирает его.
  updateLights(dt) {
    const goal = this.lightsOff ? 1 : 0;
    this.dark += Math.max(-dt * 3, Math.min(dt * 3, goal - this.dark));
    if (!this.lightsOff || !this.box || this.time < this.fixAt || this.guards.some(g => g.state === 'fix')) return;
    const g = this.guards
      .filter(g => g.floor === 0 && g.state === 'patrol' && this.reachable(g, this.box.x) === this.box.x)
      .sort((a, b) => Math.abs(a.x - this.box.x) - Math.abs(b.x - this.box.x))[0];
    if (!g) return;
    Object.assign(g, { state: 'fix', t: LIGHTS.fix, react: 0.9 });
    this.say(g, 'guardDark', 2.6);
    Sound.huh();
  }

  // Служака увидел, что след ушёл на крышу, и вызывает того, кто дежурит наверху.
  radioRoof(g, ladder) {
    const roof = this.level.roofs.find(([a, b]) => ladder >= a - 5 && ladder <= b + 5);
    const mate = roof && this.guards
      .filter(o => o.floor === 1 && o.x >= roof[0] && o.x <= roof[1] && (o.state === 'patrol' || o.state === 'investigate'))
      .sort((a, b) => Math.abs(a.x - ladder) - Math.abs(b.x - ladder))[0];
    if (!this.useRadio(g)) return;
    if (!mate) { this.say(g, 'guardRadioNone', 3); return; }
    this.say(g, 'guardRadio', 3);
    this.say(mate, 'roofAnswer', 2.8);
    // идёт прямо к лестнице, даже если это не его участок; дальше — по следам, если они есть
    Object.assign(mate, { state: 'investigate', goal: Math.max(roof[0], Math.min(roof[1], ladder)), react: 1.4, look: 0, limit: 26, called: true });
    this.events.push({ rep: 0, text: tr('radioToast') });
  }

  // Работу оценили: на плохую и на отличную придёт посмотреть бригада.
  rate(painting, { letter, score }) {
    const spot = this.spots.find(s => s.painting === painting), was = painting.rated;
    spot.score = score;
    spot.letter = painting.rated = letter;
    if (was === letter) return; // доработали, но буква та же — у бригады планы прежние
    this.crewQueue = this.crewQueue.filter(j => j.painting !== painting);
    if (was && this.crew?.job.painting === painting && ['come', 'buff'].includes(this.crew.state)) this.crewLeaves(this.crew);
    if (CREW[letter]) this.crewQueue.push({ spot, painting, letter, at: this.time + between(CREW[letter].wait) });
  }

  updateCrew(dt, painting) {
    if (!this.crew) {
      const job = this.crewQueue.find(j => j.at <= this.time);
      if (!job) return;
      this.crewQueue = this.crewQueue.filter(j => j !== job);
      // квартал уже засчитан — закрашивать поздно
      if (job.painting !== job.spot.painting || (job.letter === 'C' && this.completed)) return;
      this.sendCrew(job);
    }
    const w = this.crew, { spot } = w.job, half = SPOT_W * (spot.size || 1) / 2;
    if (w.sayT > 0) w.sayT -= dt;
    w.t += dt;
    let speed = 0;
    if (w.state === 'come') {
      speed = 125;
      w.fade = Math.min(1, w.fade + dt * 2);
      const to = spot.x + (w.job.letter === 'C' ? -half : 0) - w.x;
      w.dir = Math.sign(to) || 1;
      if (Math.abs(to) < 6) {
        speed = 0;
        if (painting && game.painting === w.job.painting) { // райтер ещё рисует — рабочий топчется рядом
          if (!(w.sayT > 0)) this.say(w, 'crewWait', 3);
        } else {
          Object.assign(w, { state: w.job.letter === 'C' ? 'buff' : 'bow', t: 0, dir: 1 });
          this.say(w, w.job.letter === 'C' ? 'crewBuff' : 'crewAwe', 3.4);
        }
      }
    } else if (w.state === 'buff' && painting && game.painting === w.job.painting) { // райтер вернулся спасать работу
      w.t -= dt;
      if (!(w.sayT > 0)) this.say(w, 'crewWait', 3);
    } else if (w.state === 'buff') {
      const from = w.done || 0, to = Math.min(1, w.t / CREW.C.time);
      this.greyOut(w.job.painting, from, to);
      w.done = to;
      w.x = spot.x - half + half * 2 * to;
      if (to >= 1) {
        this.wipe(spot);
        this.crewLeaves(w);
      }
    } else if (w.state === 'bow') {
      if (w.t > CREW.S.time) {
        this.events.push({ rep: 50, text: tr('crewAweToast', spot.title) });
        this.crewLeaves(w);
      }
    } else {
      speed = w.state === 'flee' ? 200 : 100;
      const edge = this.bounds(w);
      if (w.t > 4 || w.x <= edge[0] + 5 || w.x >= edge[1] - 5) w.fade -= dt * 1.5;
      if (w.fade <= 0) { this.crew = null; return; }
    }
    const [lo, hi] = w.floor ? this.bounds(w) : [-900, this.level.width + 900];
    w.x = Math.max(lo, Math.min(hi, w.x + w.dir * speed * dt));
    if (speed) this.stamp(w, speed * dt, w.floor, 'boot');
    w.moving = speed > 0;
    w.anim += speed * dt / 18;
  }

  sendCrew(job) {
    const { spot } = job, side = Math.random() < 0.5 ? -1 : 1;
    let x = spot.x + side * 800;
    if (spot.floor === 0) {
      if (x > this.camera - 60 && x < this.camera + 1340) x = side < 0 ? this.camera - 60 : this.camera + 1340;
    } else { // на крышу поднимается по лестнице
      const [a, b] = this.level.roofs.find(([a, b]) => spot.x >= a && spot.x <= b);
      const ladders = this.ladders.filter(l => l >= a && l <= b).sort((p, q) => Math.abs(q - spot.x) - Math.abs(p - spot.x));
      x = ladders[0] ?? a + 30;
    }
    this.crew = { x, floor: spot.floor, job, state: 'come', dir: -side, t: 0, anim: 0, fade: 0, worker: true };
  }
  crewLeaves(w, state = 'leave') { Object.assign(w, { state, t: 0, dir: state === 'flee' ? w.dir : Math.random() < 0.5 ? -1 : 1 }); }

  // Полоса серой краски поверх рисунка: от доли from до доли to по ширине.
  greyOut(painting, from, to) {
    const c = painting.ctx, STRIP = 80;
    for (let n = Math.floor(from * WALL_W / STRIP); n * STRIP < to * WALL_W; n++) {
      const a = Math.max(from * WALL_W, n * STRIP), b = Math.min(to * WALL_W, (n + 1) * STRIP);
      const top = 10 + hash(n + 3.3) * 26, bottom = WALL_H - 10 - hash(n + 7.1) * 26;
      c.fillStyle = ['#9b97a0', '#a29ea7', '#95919a'][n % 3];
      c.fillRect(a, top, b - a + 1, bottom - top);
    }
    painting.wash(from, to);
  }

  // Стена снова пустая, только с серым пятном: её можно расписать заново.
  wipe(spot) {
    const old = spot.painting;
    old.drips = [];
    spot.painting = new Painting(spot);
    spot.painting.ctx.drawImage(old.canvas, 0, 0);
    spot.noticed = false;
    for (const g of this.guards) g.seen.delete(spot);
    this.events.push({ rep: -(spot.score || 0), text: tr('crewToast', spot.title) });
  }

  fail(trial) {
    if (!this.trials.has(trial) || this.failed.has(trial) || this.completed) return;
    this.failed.add(trial);
    this.events.push({ rep: 0, text: tr('trialFailed', tr('trial_' + trial)) });
  }

  pickLoot() {
    const p = this.player, found = !p.climbing && this.loot.find(l => p.floor === 1 && Math.abs(l.x - p.x) < 28);
    if (!found) return;
    this.loot = this.loot.filter(l => l !== found);
    this.popups.push({ x: found.x, y: p.y - 100, text: '★', t: 0 });
    this.events.push({ rep: 100, text: tr('found_' + found.kind), loot: found.kind });
    Sound.done();
  }

  say(who, kind, seconds = 3) { who.say = randomLine(kind); who.sayT = seconds; }

  // крыша, на которой стоит охранник, или вся улица
  bounds(g) {
    const roof = g.floor === 1 && this.level.roofs.find(([a, b]) => g.x >= a && g.x <= b);
    return roof || [20, this.level.width - 20];
  }

  // куда охранник пойдёт на шум
  reachable(g, x) {
    const [lo, hi] = this.bounds(g);
    const far = g.state === 'track' && g.kind === 'veteran' ? 1200 : 200; // служака не бросает след на краю своего участка
    return Math.max(lo, g.a - far, Math.min(hi, g.b + far, x));
  }

  patrol(g) {
    g.cover = undefined;
    g.called = false;
    g.state = 'patrol';
    g.t = 0;
    if (g.x > g.b) g.dir = -1;
    if (g.x < g.a) g.dir = 1;
  }

  investigate(g, x) {
    if (g.state !== 'investigate') { Sound.huh(); g.react = 0.7; }
    const goal = this.reachable(g, x);
    if (g.state !== 'investigate' || Math.abs(goal - g.goal) > 30) { g.look = 0; g.limit = 14; }
    g.state = 'investigate';
    g.goal = goal;
  }

  // на крыше фонари не помогают и не мешают
  viewOf(g) {
    const dark = g.floor === 0 ? this.dark * (1 - this.flash) : 0; // вспышка салюта на миг заменяет фонари
    return this.view * g.trait.view * (1 - (1 - LIGHTS.view) * dark) * (this.fog ? CHANCE.fogView : 1) * (1 + (CHANCE.fest.view - 1) * this.flash);
  }
  earOf(g) { return g.trait.ear * (g.floor === 0 ? 1 + (LIGHTS.ear - 1) * this.dark : 1); }

  // Отпечаток каждые PRINT_GAP пикселей. who: hero | boot
  stamp(o, moved, floor, who, light) {
    if (this.weather !== 'snow') return;
    // тихим шагом герой ступает след в след: новых отпечатков нет
    if (light && who === 'hero' && this.prints.some(p => p.who === 'hero' && !p.trampled && p.floor === floor && p.life > 3 && Math.abs(p.x - o.x) < 19)) { o.walked = 0; return; }
    o.walked = (o.walked || 0) + moved;
    if (o.walked < PRINT_GAP) return;
    o.walked = 0;
    o.foot = !o.foot;
    this.prints.push({ id: ++this.printId, x: o.x, floor, dir: o.dir, foot: o.foot, who, life: light ? PRINT_LIFE / 2 : PRINT_LIFE });
    // затоптанный след больше никого не заинтересует
    if (who === 'boot') for (const p of this.prints) if (p.who === 'hero' && p.floor === floor && Math.abs(p.x - o.x) < 20) p.trampled = true;
  }

  // Охранник увидел на снегу следы героя.
  spotTrail(g) {
    if (g.trackRest > 0) return;
    const mark = this.prints.findLast(p => {
      const dx = p.x - g.x;
      return p.who === 'hero' && !p.trampled && p.floor === g.floor && p.id > g.known && p.life > 8 && Math.abs(dx) < (Math.sign(dx) === g.dir ? 140 : 25);
    });
    if (!mark) return;
    g.known = this.printId;
    if (Math.random() > g.trait.track) { g.trackRest = 8; return; }
    g.state = 'track';
    g.back = Math.random() < g.trait.back; // новичок путает, куда шли
    g.mark = mark;
    g.limit = 22;
    g.react = 0.8;
    this.say(g, 'guardTrack', 2.4);
    Sound.huh();
    if (!this.trackTold) this.events.push({ rep: 0, text: tr('trackToast') });
    this.trackTold = true;
  }

  // Следующий отпечаток: самый свежий из тех, что рядом (или самый старый, если идёт не в ту сторону).
  nextPrint(g) {
    const near = this.prints.filter(p => p.who === 'hero' && p.floor === g.floor && Math.abs(p.x - g.mark.x) < 75 && (g.back ? p.id < g.mark.id : p.id > g.mark.id));
    return g.back ? near[0] : near[near.length - 1];
  }

  coverNear(x, floor) {
    return (floor ? this.level.covers.map(c => c.x) : this.level.bins).find(c => Math.abs(c - x) < 62);
  }

  // След кончился: укрытие — проверить, лестница — посмотреть вверх, иначе — развести руками.
  trailEnd(g, cover) {
    g.known = this.printId;
    g.trackRest = 12;
    if (cover !== undefined) {
      g.state = 'inspect';
      g.t = 2.6;
      g.cover = cover;
      g.dir = Math.sign(cover - g.x) || g.dir;
      this.say(g, 'guardCover', 2.4);
      return;
    }
    const ladder = this.ladders.find(x => Math.abs(x - g.mark.x) < 45);
    if (ladder !== undefined) this.fooled(g);
    if (ladder !== undefined && g.kind === 'veteran' && g.floor === 0) this.radioRoof(g, ladder);
    else this.say(g, ladder !== undefined ? 'guardLadder' : 'guardTrackEnd', 2.6);
    this.lookAround(g);
  }

  lookAround(g) {
    Object.assign(g, { state: 'investigate', cover: undefined, react: 0, look: 2.4, limit: 6, goal: g.x });
  }

  // Заглянуть в укрытие. Если герой там — он выскакивает, а охранник секунду приходит в себя.
  openCover(g) {
    const p = this.player, found = p.hidden && p.floor === g.floor && Math.abs(p.x - g.cover) < 45 && !this.shelter().safe;
    if (Math.random() >= g.trait.lid) {
      this.say(g, 'guardShrug', 2.4);
      this.patrol(g);
    } else if (!found) {
      this.say(g, 'guardEmpty', 2.4);
      this.patrol(g);
    } else {
      p.hidden = false;
      Object.assign(g, { state: 'chase', t: 0, goal: p.x, alert: 1, stun: 1.1 });
      this.say(g, 'guardFound', 2);
      Sound.alert();
      this.events.push({ rep: 0, text: tr('foundToast') });
    }
  }

  noise(x, floor, radius, steps) {
    // звон баллона пугает рабочего: зарплата маленькая
    const w = this.crew;
    if (w && !steps && radius > 600 && w.floor === floor && Math.abs(w.x - x) < CREW.fright && (w.state === 'come' || w.state === 'buff')) {
      this.say(w, 'crewScared', 2.6);
      w.dir = Math.sign(w.x - x) || 1;
      this.crewLeaves(w, 'flee');
      this.crewQueue.push({ ...w.job, at: this.time + CREW.retry });
      this.events.push({ rep: 0, text: tr('crewScaredToast') });
    }
    for (const g of this.guards) {
      if (g.floor !== floor || Math.abs(g.x - x) > radius * this.earOf(g)) continue;
      // от следов отвлечёт только звон баллона
      if (!(steps ? ['patrol', 'investigate'] : ['patrol', 'investigate', 'track', 'inspect', 'fix', 'meet']).includes(g.state)) continue;
      if (steps && g.state === 'patrol' && !(g.sayT > 0) && Math.random() < 0.5) this.say(g, 'guardHear', 1.8);
      this.investigate(g, x);
    }
  }

  // Видит ли охранник героя. Конус расширяется с расстоянием, поэтому важна и высота:
  // на лестнице заметно, пока тело хоть частью в луче.
  sees(g) {
    const p = this.player, floorY = FLOOR_Y[g.floor];
    if (p.hidden || g.state === 'away' || g.state === 'decoy') return false;
    const dx = p.x - g.x, dist = Math.abs(dx);
    if (dist < 40) return p.y - BODY < floorY && p.y > floorY - EYE - 30;
    if (g.state === 'stare' || dist >= this.viewOf(g) || Math.sign(dx) !== g.dir) return false; // смотрит на граффити, а не по сторонам
    const eye = floorY - EYE, k = dist / this.viewOf(g);
    return p.y - BODY < eye + 62 * k && p.y > eye - 52 * k;
  }

  // Охранник увидел готовую работу: подбегает, разглядывает и высказывается.
  notice(g) {
    const spot = this.spots.find(s => {
      const dx = s.x - g.x;
      return s.painting.finished && !g.seen.has(s) && s.floor === g.floor && this.time - s.doneAt > 3 &&
        Math.abs(dx) < this.viewOf(g) + 130 && (Math.sign(dx) === g.dir || Math.abs(dx) < 60);
    });
    if (!spot) return;
    g.seen.add(spot);
    const first = !spot.noticed;
    if (!first && g.kind !== 'fan' && Math.random() < 0.4) return; // не первый раз — может и мимо пройти
    const [lo, hi] = this.bounds(g);
    const crowd = this.guards.filter(o => o !== g && (o.state === 'rush' || o.state === 'stare') && Math.abs(o.goal - spot.x) < 120).length;
    const side = Math.sign(g.x - spot.x) || 1;
    g.state = 'rush';
    g.goal = Math.max(lo, Math.min(hi, spot.x + side * (30 + crowd * 45)));
    g.limit = 9;
    g.target = spot.x;
    Sound.huh();
    if (!first) return;
    spot.noticed = true;
    if (g.kind === 'fan') { // ценитель никого не зовёт и не поднимает тревогу
      this.events.push({ rep: 200, text: tr('admired', spot.title) });
      return;
    }
    this.alarm++;
    this.view = VIEW_RANGE + Math.min(this.alarm, 4) * 15;
    this.events.push({ rep: 150, text: tr('noticed', spot.title) });
    if (!this.useRadio(g)) return; // рация села — звать некого
    // напарник идёт посмотреть
    const mate = this.guards
      .filter(o => o !== g && o.floor === spot.floor && o.state === 'patrol' && Math.abs(o.x - spot.x) < 1100 &&
        spot.x >= this.bounds(o)[0] && spot.x <= this.bounds(o)[1]) // с чужой крыши не дойти
      .sort((a, b) => Math.abs(a.x - spot.x) - Math.abs(b.x - spot.x))[0];
    if (!mate) return;
    // по вызову идёт до самой работы, даже если это далеко от его участка
    this.investigate(mate, spot.x);
    Object.assign(mate, { goal: spot.x, limit: 26, called: true });
  }

  // Прохожий у свежего граффити: иногда охранник принимает его за хулигана.
  suspect(g) {
    const f = this.folk.find(f => (f.state === 'come' || f.state === 'admire') && !f.cleared.has(g));
    if (!f || g.floor !== 0 || Math.abs(f.x - f.spot.x) > 160) return;
    const dx = f.x - g.x;
    if (Math.abs(dx) > this.viewOf(g) || (Math.sign(dx) !== g.dir && Math.abs(dx) > 60)) return;
    f.cleared.add(g);
    // исчезнуть может только один охранник за раз
    if (this.guards.some(o => o.state === 'decoy' || o.state === 'away') || Math.random() > g.trait.suspect) return;
    f.state = 'flee';
    f.dir = Math.sign(dx) || 1;
    f.t = 0;
    this.say(f, 'folkFlee', 2.2);
    g.state = 'decoy';
    g.dir = f.dir;
    g.t = 2.4;
    g.alert = 0;
    this.say(g, 'guardWrong', 2.2);
    Sound.alert();
    this.events.push({ rep: 0, text: tr('decoyToast') });
  }

  update(dt, keys, painting) {
    this.time += dt;
    this.jolt = Math.max(0, this.jolt - dt);
    const p = this.player;
    if (!painting) { this.movePlayer(dt, keys); this.pickCans(); this.pickLoot(); }
    this.updateChance(dt, painting);
    this.updateLights(dt);
    this.updateCrew(dt, painting);
    if (this.time > TIME_LIMIT) this.fail('timed');
    this.updateCans(dt);
    this.updateFolk(dt);
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter(r => r.t < 0.7);
    for (const r of this.popups) r.t += dt;
    this.popups = this.popups.filter(r => r.t < 1);

    for (const q of this.prints) q.life -= dt;
    this.prints = this.weather === 'snow' ? this.prints.filter(q => q.life > 0) : [];

    let danger = 0, chasing = false;
    const haste = 1 + Math.min(this.alarm, 5) * 0.05;
    for (const g of this.guards) {
      if (g.sayT > 0) g.sayT -= dt;
      if (g.state === 'patrol' || g.state === 'investigate') { this.suspect(g); }
      if (g.state === 'patrol' || g.state === 'investigate') this.notice(g);
      if (g.trackRest > 0) g.trackRest -= dt;
      if (g.state === 'patrol' || (g.state === 'investigate' && g.look > 0)) this.spotTrail(g);
      const dx = p.x - g.x, dist = Math.abs(dx);
      const sees = this.sees(g);

      if (sees) {
        const rate = g.state === 'chase' ? 4 : 0.45 + (1 - dist / this.viewOf(g)) * 1.3;
        g.alert = Math.min(1, g.alert + rate * dt);
        if (!g.gasped && g.state !== 'chase' && g.alert >= 0.12) { // заметил, но ещё не погнался
          g.gasped = true;
          this.jolt = JOLT;
          Sound.gasp();
        }
        if (g.alert >= 1) {
          if (g.state !== 'chase') Sound.alert();
          g.state = 'chase';
          g.t = 0;
        }
      } else {
        g.alert = Math.max(0, g.alert - dt * 0.35);
        if (!g.alert) g.gasped = false;
      }

      let speed = 0;
      if (g.state === 'patrol') {
        if (g.t > 0) {
          g.t -= dt;
          if (g.t <= 0) g.dir *= -1;
        } else {
          speed = g.speed;
          // на краю маршрута стоит и смотрит: сколько — зависит от характера
          if (g.x > g.b && g.dir > 0 || g.x < g.a && g.dir < 0) {
            speed = 0;
            g.t = between(g.trait.pause);
            if (!(g.sayT > 0) && Math.random() < 0.22) this.say(g, 'idle_' + g.kind, 2.6);
          }
        }
      } else if (g.state === 'investigate') {
        // реакция → идём на звук → осматриваемся → возвращаемся в обход
        g.limit -= dt;
        const to = g.goal - g.x;
        if (g.react > 0) {
          g.react -= dt;
          if (Math.abs(to) > 12) g.dir = Math.sign(to);
        } else if (g.look > 0) {
          const before = g.look;
          g.look -= dt;
          if (before > 1.2 && g.look <= 1.2) g.dir *= -1;
          if (g.look <= 0) this.patrol(g);
        } else if (Math.abs(to) > 12) {
          g.dir = Math.sign(to);
          speed = g.called ? 115 : g.speed * 1.15;
        } else {
          g.look = 2.4;
        }
        if (g.limit <= 0) this.patrol(g);
      } else if (g.state === 'rush') {
        g.limit -= dt;
        const to = g.goal - g.x;
        if (Math.abs(to) > 8 && g.limit > 0) {
          g.dir = Math.sign(to);
          speed = 165;
        } else {
          g.state = 'stare';
          g.t = between(g.trait.stare);
          g.dir = Math.sign(g.target - g.x) || g.dir;
          this.say(g, g.kind === 'fan' || Math.random() < 0.35 ? 'art_' + g.kind : 'guardArt', Math.min(g.t + 1, 5));
          Sound.radio();
        }
      } else if (g.state === 'stare') {
        g.t -= dt;
        if (g.t <= 0) this.patrol(g);
      } else if (g.state === 'track') {
        // идёт по отпечаткам, пока они не кончатся
        g.limit -= dt;
        if (g.react > 0) {
          g.react -= dt;
          g.dir = Math.sign(g.mark.x - g.x) || g.dir;
        } else {
          let next = this.nextPrint(g);
          if (Math.abs(g.mark.x - g.x) < 10 && next) { g.mark = next; next = this.nextPrint(g); }
          const to = g.mark.x - g.x, cover = next ? undefined : this.coverNear(g.mark.x, g.floor);
          if (g.limit <= 0 || this.reachable(g, g.mark.x) !== g.mark.x) this.trailEnd(g);
          else if (cover !== undefined && Math.abs(cover - g.x) < 58) this.trailEnd(g, cover);
          else if (!next && Math.abs(to) < 10) this.trailEnd(g);
          else {
            if (Math.abs(to) > 4) g.dir = Math.sign(to);
            speed = Math.min(95, g.speed * 1.1);
          }
        }
      } else if (g.state === 'meet') {
        speed = this.walkToMeet(g, dt);
      } else if (g.state === 'fix') {
        const to = this.box.x - g.x;
        if (g.react > 0) g.react -= dt;
        else if (Math.abs(to) > 14) {
          g.dir = Math.sign(to);
          speed = g.speed * 1.25;
        } else {
          g.t -= dt;
          if (g.t <= 0) {
            this.lightsOff = false;
            this.say(g, 'guardLight', 2.6);
            this.events.push({ rep: 0, text: tr('lightsBack') });
            Sound.power(true);
            this.patrol(g);
          }
        }
      } else if (g.state === 'inspect') {
        g.t -= dt;
        if (g.t <= 0) this.openCover(g);
      } else if (g.state === 'decoy') {
        g.t -= dt;
        g.fade = Math.min(1, Math.max(0, g.t / 0.6));
        speed = 175;
        if (g.t <= 0) { g.state = 'away'; g.t = 4.5 + Math.random(); }
      } else if (g.state === 'away') {
        g.t -= dt;
        if (g.t <= 0) {
          this.patrol(g);
          this.say(g, 'guardMistake', 4);
        }
      } else {
        chasing = true;
        if (sees) { g.t = 0; g.goal = p.x; } else g.t += dt;
        if (g.stun > 0) g.stun -= dt;
        else if (Math.abs(g.goal - g.x) > 10) {
          g.dir = Math.sign(g.goal - g.x);
          speed = 165;
        }
        // с нижних ступенек лестницы тоже стащит
        if (!p.hidden && !(g.stun > 0) && dist < 26 && Math.abs(p.y - FLOOR_Y[g.floor]) < 45) this.busted = true;
        if (g.t > g.trait.lose) { this.lookAround(g); g.alert = 0.3; }
      }
      if (g.state !== 'decoy' && g.state !== 'away' && g.fade < 1) g.fade = Math.min(1, g.fade + dt * 2);

      // охрана крыши не спрыгивает вниз
      const [lo, hi] = this.bounds(g);
      const was = g.x;
      g.x = Math.max(lo, Math.min(hi, g.x + g.dir * speed * haste * dt));
      if (g.state !== 'away') { this.stamp(g, Math.abs(g.x - was), g.floor, 'boot'); this.guardStep(g, Math.abs(g.x - was)); }
      g.anim += speed * dt / 18;
      danger = Math.max(danger, g.alert);
    }
    this.detection = danger;
    this.chasing = chasing;
    if (chasing) this.fail('quiet');

    const target = Math.max(0, Math.min(this.level.width - 1280, p.x - 640 + p.dir * 90));
    this.camera += (target - this.camera) * Math.min(1, dt * 4);
  }

  updateFolk(dt) {
    // время от времени кто-нибудь прибегает посмотреть на готовую работу
    if (this.folkTimer > 0) this.folkTimer -= dt;
    if (this.folkTimer <= 0 && !this.folk.some(f => f.spot)) {
      const done = this.spots.filter(s => s.floor === 0 && s.painting?.finished);
      if (done.length) {
        this.folkTimer = (22 + Math.random() * 22) * (this.lively ? 0.6 : 1);
        this.spawnFolk(done[Math.floor(Math.random() * done.length)]);
      }
    }
    // в закрашенном квартале люди просто гуляют
    if (this.lively && (this.walkTimer -= dt) <= 0) {
      this.walkTimer = 5 + Math.random() * 7;
      if (this.folk.length < 4) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.folk.push({ x: dir > 0 ? this.camera - 70 : this.camera + 1350, state: 'walk', dir, pace: 62 + Math.random() * 45, t: 0, anim: 0, fade: 1, look: Math.floor(Math.random() * LOOKS.length), cleared: new Set() });
      }
    }
    for (const f of this.folk) {
      if (f.sayT > 0) f.sayT -= dt;
      f.t += dt;
      let speed = 0;
      if (f.state === 'come') {
        speed = 150;
        f.dir = Math.sign(f.goal - f.x) || 1;
        if (Math.abs(f.goal - f.x) < 8) {
          f.state = 'admire';
          f.t = 0;
          f.stay = 4.5 + Math.random() * 2.5;
          f.dir = Math.sign(f.spot.x - f.x) || 1;
          this.say(f, 'folkArt', 3.5);
        }
      } else if (f.state === 'admire') {
        if (f.t > f.stay) { f.state = 'leave'; f.t = 0; f.dir = Math.random() < 0.5 ? -1 : 1; }
      } else if (f.state === 'walk') {
        speed = f.pace;
        if (f.t > 3 && !f.said && Math.random() < dt * 0.12) { f.said = true; this.say(f, 'folkWalk', 3); }
        const sx = f.x - this.camera;
        if (sx < -260 || sx > 1540) f.fade = 0;
      } else if (f.state === 'leave') {
        speed = 85;
        f.fade = Math.max(0, Math.min(1, 7 - f.t));
      } else {
        speed = 190;
        f.fade = Math.max(0, Math.min(1, (2.4 - f.t) / 0.6));
      }
      f.x += f.dir * speed * dt;
      this.stamp(f, speed * dt, 0, 'boot');
      f.moving = speed > 0;
      f.anim += speed * dt / 18;
    }
    this.folk = this.folk.filter(f => f.fade > 0);
  }

  spawnFolk(spot) {
    const side = Math.random() < 0.5 ? -1 : 1;
    let x = spot.x + side * 800;
    // появляется за краем экрана, а не посреди улицы
    if (x > this.camera - 60 && x < this.camera + 1340) x = side < 0 ? this.camera - 60 : this.camera + 1340;
    this.folk.push({ x, spot, state: 'come', goal: spot.x + side * (20 + Math.random() * 40), dir: -side, t: 0, anim: 0, fade: 1,
      look: Math.floor(Math.random() * 6), cleared: new Set() });
  }

  movePlayer(dt, keys) {
    const p = this.player;
    const up = keys.has('KeyW') || keys.has('ArrowUp');
    const down = keys.has('KeyS') || keys.has('ArrowDown');
    const dir = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    p.moving = false;
    if (p.hidden) return;

    if (p.climbing) {
      if (dir) p.dir = dir; // на лестнице можно повернуться для броска
      const v = up ? -1 : down ? 1 : 0, shaky = p.x === this.stepladder, soft = shaky && (keys.has('ShiftLeft') || keys.has('ShiftRight'));
      p.y += v * (soft ? 65 : 150) * dt;
      if (shaky && v && !soft && (this.stepTimer -= dt) <= 0) { // стремянка скрипит; с Shift — медленно, но тихо
        this.stepTimer = 0.55;
        const radius = CHANCE.creak * this.hush();
        Sound.creak();
        for (const floor of [0, 1]) this.noise(p.x, floor, radius, true);
        this.ripples.push({ x: p.x, y: p.y, r: radius, t: 0 });
      }
      p.anim += Math.abs(v) * dt * 9;
      if (p.y <= FLOOR_Y[1]) { p.y = FLOOR_Y[1]; p.floor = 1; p.climbing = 0; }
      if (p.y >= FLOOR_Y[0]) { p.y = FLOOR_Y[0]; p.floor = 0; p.climbing = 0; }
      return;
    }
    const ladder = this.nearLadder();
    if (ladder !== undefined && ((up && p.floor === 0) || (down && p.floor === 1))) {
      p.climbing = 1;
      p.x = ladder;
      return;
    }
    if (!dir) return;
    const sneak = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = sneak ? 95 : this.stroll ? 320 : 215;
    p.moving = true;
    p.sneaking = sneak;
    p.dir = dir;
    let nx = Math.max(30, Math.min(this.level.width - 30, p.x + dir * speed * dt));
    if (!this.onRoof(nx, p.floor)) nx = p.x;
    const moved = Math.abs(nx - p.x);
    p.anim += moved / 18;
    p.x = nx;
    this.stamp(p, moved, p.floor, 'hero', sneak);
    this.trickHint();
    this.stepTimer -= dt;
    if (!sneak && this.stepTimer <= 0) {
      this.stepTimer = 0.3;
      Sound.step(this.weather);
      const radius = (STEP_NOISE + p.floor * 40) * NOISE_BY_WEATHER[this.weather] * this.hush(); // по крыше шаги гулкие, салют их глушит
      this.noise(p.x, p.floor, radius, true);
      if (this.guards.length) this.ripples.push({ x: p.x, y: p.y, r: radius, t: 0 });
    }
  }

  pickCans() {
    const p = this.player;
    if (p.climbing || p.hidden) return;
    const near = this.drops.find(d => d.floor === p.floor && Math.abs(d.x - p.x) < 22);
    if (!near || this.trials.has('nocans')) { this.fullSaid = false; return; }
    if (this.canCount >= MAX_CANS) {
      if (!this.fullSaid) this.events.push({ rep: 0, text: tr('pocketsFull', MAX_CANS) });
      this.fullSaid = true;
      return;
    }
    this.canCount++;
    this.drops = this.drops.filter(d => d !== near);
    this.popups.push({ x: near.x, y: p.y - 100, text: '+1', t: 0 });
    Sound.pick();
  }

  updateCans(dt) {
    for (const c of this.cans) {
      const before = c.y;
      c.vy += 900 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.spin += dt * 14;
      // на крышу банка падает, только если прилетела сверху
      const roof = before <= FLOOR_Y[1] && c.y >= FLOOR_Y[1] && this.onRoof(c.x, 1);
      if (roof || c.y >= FLOOR_Y[0]) {
        c.floor = roof ? 1 : 0;
        c.done = true;
        Sound.clink();
        this.noise(c.x, c.floor, 650);
        this.ripples.push({ x: c.x, y: FLOOR_Y[c.floor], r: 300, t: 0 });
      }
    }
    this.cans = this.cans.filter(c => !c.done);
  }
}
