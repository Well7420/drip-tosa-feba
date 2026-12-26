'use strict';
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const WX = 160, WY = 84; // положение стены на экране в режиме рисования

const keys = new Set();
const mouse = { x: 640, y: 360, left: false, right: false };
const game = {
  screen: 'menu', // menu | levels | album | wardrobe | settings | brief | choose | street | paint | result | busted | done
  level: 0,
  world: null,
  painting: null,
  intuition: false,
  paused: false,
  rep: 0,
  levelRep: 0,
  result: null,
  unlocked: 0,
  best: {},
  medals: {},          // пройденные испытания: { квартал: { quiet: 1, … } }
  loot: {},            // находки с крыш: nib | chrome | neon
  works: [],           // последние сданные работы: [номер, S ли это]; хвост из S — серия
  trials: new Set(),   // какие испытания выбраны на этот заход
  summary: { before: 0, time: 0 }, // итоги для экрана «квартал пройден»
  won: [],             // какие из них пройдены только что
  doneSeen: false,     // итоги квартала уже показаны
  repNews: [],         // что открыла репутация в этом заходе
  choice: null,        // выбор варианта работы на стене
  buttons: [],
  sliders: [],
  drag: null,
  back: 'menu', // куда вернуться из настроек
  canColor: '#ff2e63', // чем рисовали последним — такой баллон у героя в руке
  toast: '',
  toastT: 0,
};

const WORKS_KEPT = 200;
try {
  const s = JSON.parse(localStorage.getItem('podtek') || '{}');
  game.unlocked = s.unlocked || 0;
  game.best = s.best || {};
  game.medals = s.medals || {};
  game.loot = s.loot || {};
  if (Array.isArray(s.works)) game.works = s.works.filter(w => Array.isArray(w) && w[0] > 0).slice(-WORKS_KEPT);
  Object.assign(Settings, s.settings);
  // в старых сохранениях кварталов было три: третий («Крыши») стал финальным
  if (s.v !== 2 && s.best) {
    if (game.best[2]) game.best[9] = game.best[2];
    delete game.best[2];
    game.unlocked = Math.min(game.unlocked, 2);
  }
  // кварталов стало больше: кто прошёл бывший последний, тому открыт следующий
  for (const i of Object.keys(game.best)) game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length - 1, +i + 1));
  // игра раньше была только на русском — у старых игроков он и останется
  if (s.settings && !s.settings.lang) Settings.lang = 'ru';
} catch (e) { /* сохранения недоступны — играем без них */ }
if (!LANGS.includes(Settings.lang)) {
  const browser = (navigator.language || '').slice(0, 2);
  Settings.lang = LANGS.includes(browser) ? browser : 'en';
}
applyLang();
for (const k of ['master', 'music', 'sfx']) Sound.setVolume(k, Settings[k]);

function save() {
  try { localStorage.setItem('podtek', JSON.stringify({ v: 2, unlocked: game.unlocked, best: game.best, medals: game.medals, loot: game.loot, works: game.works, settings: Settings })); } catch (e) { /* не критично */ }
}
const isOpen = i => Settings.unlockAll || i <= game.unlocked;

function toast(text, seconds = 2.5) { game.toast = text; game.toastT = seconds; }

const TRIAL_REP = 300;
const allDone = () => !game.world.stroll && game.world.spots.every(s => s.painting.finished);
function recordBest() {
  const before = totalRep();
  game.best[game.level] = Math.max(game.best[game.level] || 0, game.levelRep);
  for (const tier of REP_TIERS.filter(t => t.at > before && t.at <= totalRep())) {
    game.repNews.push(tier);
    game.world.news.push(`${tr('repGrows')} ${tierLabel(tier)}`);
  }
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length - 1, game.level + 1));
  save();
}
function completeLevel() {
  const w = game.world;
  game.won = [...w.trials].filter(t => !w.failed.has(t));
  game.levelRep += game.won.length * TRIAL_REP;
  game.rep += game.won.length * TRIAL_REP;
  if (game.won.length) game.medals[game.level] = { ...game.medals[game.level], ...Object.fromEntries(game.won.map(t => [t, 1])) };
  w.completed = true;
  if (w.crew?.job.letter === 'C' && ['come', 'buff'].includes(w.crew.state)) w.crewLeaves(w.crew); // засчитанное не закрашивают
  game.summary = { before: game.best[game.level] || 0, time: w.time }; // before — прежний рекорд
  recordBest();
  game.doneSeen = false;
}
function showDone() {
  if (!game.world.completed || game.doneSeen) return;
  game.doneSeen = true;
  game.screen = 'done';
}
function nextLevel() {
  if (game.level + 1 < LEVELS.length) startLevel(game.level + 1);
  else game.screen = 'menu';
}

function leaveStreet() {
  game.screen = 'menu';
  game.toastT = 0;
}

function startLevel(i) {
  game.level = i;
  game.trials.clear();
  game.screen = 'brief';
}

function beginStreet() {
  game.world = new World(LEVELS[game.level], false, { trials: game.trials, found: game.loot });
  game.levelRep = 0;
  game.repNews = [];
  game.paused = false;
  game.toastT = 0;
  game.screen = 'street';
  const w = game.world;
  if (w.lightsOff) w.news.push(tr('lightsBroken'));
  else if (w.box) w.news.push(tr('lightsOpen'));
  for (const c of w.chances) if (c !== 'shift') w.news.push(tr('news_' + c)); // пересменка — сюрприз
  if (unlocked('perk', 'lookout')) { // дозорные движения: первые секунды видно, где охрана
    w.heardT = RADIO.arrows;
    w.news.push(tr('lookoutNews'));
  }
}

function openPainting(p) {
  game.painting = p;
  game.sense = false;
  p.startRework(); // уже сдана — откроется слабое место
  if (game.world?.mono) p.color = game.world.mono;
  game.screen = 'paint';
  game.toastT = 0;
  mouse.left = false;
  Sound.ui();
}

// Прогулка: длинная улица со стенами из всех кварталов, без охраны.
let strollWorld = null;
function openStroll() {
  if (!strollWorld) strollWorld = new World(strollLevel(), true);
  strollWorld.relocalize();
  game.world = strollWorld;
  game.paused = false;
  game.toastT = 0;
  game.screen = 'street';
  toast(tr('strollHello'), 4);
}

function openWall(spot) {
  if (!spot.painting) spot.painting = new Painting(spot);
  // нетронутая стена квартала: сначала решаем, насколько рисковать
  if (game.world && !game.world.stroll && !spot.painting.finished && !spot.painting.spent) {
    game.choice = { spot, options: wallOptions(spot) };
    game.screen = 'choose';
    game.toastT = 0;
    Sound.ui();
  } else openPainting(spot.painting);
}

function clearWall() {
  const { color, cap } = game.painting;
  if (game.world) {
    const spot = game.world.spots.find(s => s.painting === game.painting);
    spot.painting = null;
    openWall(spot);
  } else openFree();
  if (game.painting.kind === 'free') Object.assign(game.painting, { color, cap });
}

// ---------- краски и насадки: часть открывают находки ----------
const inks = () => PALETTE.filter((c, i) => (!RARE[i] || game.loot[RARE[i]]) && unlocked('ink', i));
const caps = () => CAPS.filter(c => !c.nib || game.loot.nib);
function pickColor(color) {
  if (game.world?.mono && color !== game.world.mono) { toast(tr('monoToast')); return; }
  game.painting.color = color;
}
function pickCap(i) { if (i < caps().length) game.painting.cap = i; }
// образец краски: хром — с переливом
function inkSwatch(color, x, y, w, h) {
  ctx.fillStyle = color;
  if (color === PALETTE[CHROME]) {
    ctx.fillStyle = ctx.createLinearGradient(0, y, 0, y + h);
    for (let i = 0; i <= 10; i++) ctx.fillStyle.addColorStop(i / 10, inkAt(color, i * 14.9));
  }
  round(x, y, w, h, 10);
  ctx.fill();
}

// ---------- свой трафарет ----------
const picture = { img: null, shift: 0, invert: false };
function choosePicture() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => loadPicture(input.files[0]);
  input.click();
}
function loadPicture(file) {
  if (!file) return;
  const target = game.painting, img = new Image(), url = URL.createObjectURL(file);
  const done = () => URL.revokeObjectURL(url);
  img.onload = () => {
    done();
    if (game.screen !== 'paint' || game.painting !== target) return; // пока выбирали файл, ушли от стены
    Object.assign(picture, { img, shift: 0, invert: false });
    if (cutStencil()) toast(tr('stencilHello'), 4);
  };
  img.onerror = () => { done(); toast(tr('stencilBad'), 4); };
  img.src = url;
}
// вырезать трафарет с текущими настройками и поставить его на стену
function cutStencil(change = {}) {
  const next = { ...picture, ...change }, design = Designs.fromImage(next.img, next);
  if (!design) { toast(tr('stencilBad'), 4); return false; }
  Object.assign(picture, next);
  const old = game.painting, p = new Painting({ kind: 'stencil', custom: true, title: tr('stencilTitle'), design, colors: [old.color] });
  p.cap = old.cap;
  p.ctx.drawImage(old.canvas, 0, 0); // трафарет ложится поверх того, что уже нарисовано
  if (game.world) game.world.spots.find(s => s.painting === old).painting = p;
  openPainting(p);
  return true;
}
const canLoad = () => game.screen === 'paint' && game.painting.kind === 'free';
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => {
  e.preventDefault();
  if (canLoad()) loadPicture(e.dataTransfer.files[0]);
});

function openFree() {
  game.world = null;
  openPainting(new Painting({ kind: 'free', title: tr('menuFree'), colors: ['#ff2e63'] }));
}

// ---------- серия S ----------
const STREAK = 3; // с какой длины серия считается
function streak() {
  let n = 0;
  while (n < game.works.length && game.works[game.works.length - 1 - n][1]) n++;
  return n;
}
// Каждая работа в списке один раз: доработка до S исправляет её запись, а не добавляет новую.
function noteWork(p, letter) {
  let work = game.works.find(w => w[0] === p.work);
  if (!work) {
    p.work = Math.max(Date.now(), (game.works[game.works.length - 1]?.[0] || 0) + 1);
    game.works.push(work = [p.work, 0]);
    game.works.splice(0, game.works.length - WORKS_KEPT);
  }
  work[1] = letter === 'S' ? 1 : 0;
  save();
}
function frameStreak() {
  const n = streak();
  if (n >= STREAK) Album.award(new Set(game.works.slice(-n).map(w => w[0])), n);
}

// Доработку оценивают заново. Оценка только растёт, в репутацию идёт разница.
// Возвращает null, если ничего не менялось.
function settleRework(p) {
  if (!p.finished || !p.result || p.settledAt === p.version) return null;
  const w = game.world, graded = w && !w.stroll;
  if (graded && !w.spots.some(s => s.painting === p)) return null; // стену успели закрасить
  p.settledAt = p.version;
  if (p.kind === 'roller') p.bakeSketch();
  const next = p.grade(), from = p.result.letter, gain = Math.max(0, next.score - p.result.score);
  if (gain) {
    p.result = next;
    if (graded) {
      w.rate(p, next);
      game.rep += gain;
      game.levelRep += gain;
      if (next.letter !== from) noteWork(p, next.letter);
      if (w.completed) recordBest();
    }
  }
  Album.refresh(p, p.result.letter);
  if (graded && next.letter !== from) frameStreak();
  return { gain, from, graded };
}

function leavePainting(redo = settleRework(game.painting)) {
  const p = game.painting;
  p.last = null;
  if (redo) toast(redo.gain ? tr(redo.from === p.result.letter ? 'reworkMore' : 'reworkUp', redo.from, p.result.letter) + (redo.graded ? `, +${redo.gain}` : '') : tr('reworkSame', p.result.letter), 3.5);
  else Album.refresh(p);
  if (!game.world) { game.screen = 'menu'; return; }
  game.screen = 'street';
  showDone();
}

function tryAdvance() {
  const p = game.painting;
  if (p.finished) {
    const redo = settleRework(p);
    if (redo?.graded && redo.gain) showResult(p, redo);
    else leavePainting(redo);
    return;
  }
  if (!p.canAdvance()) {
    if (p.phases.length) toast(tr('needMore', Math.round(p.needCoverage() * 100)));
    return;
  }
  const done = p.advance();
  mouse.left = false; // новый слой — новое нажатие: иначе зажатая кнопка сразу ставит кляксы
  p.last = null;
  if (!done) {
    toast(p.kind === 'stencil' ? tr('nowLayer', tr('phase_' + p.phases[p.phase])) : p.coverage > 0.05 ? tr('nowOutlineDone', Math.floor(p.coverage * 100)) : tr('nowOutline'));
    Sound.ui();
    return;
  }
  game.world?.workDone(p);
  p.sign = worn('sign');
  if (!game.world || game.world.stroll) {
    p.result = p.grade();
    p.settledAt = p.version;
    Album.shoot(p, game.world ? 'stroll' : 'free', p.result.letter);
    p.startRework(p.kind === 'stencil' ? -1 : undefined); // картон снят — видно, что вышло
    toast(tr('strollDone'));
    Sound.done();
    return;
  }
  p.result = p.grade();
  p.settledAt = p.version;
  game.world.rate(p, p.result);
  noteWork(p, p.result.letter);
  Album.shoot(p, game.level, p.result.letter);
  frameStreak();
  game.rep += p.result.score;
  game.levelRep += p.result.score;
  if (allDone() && !game.world.completed) completeLevel(); // последняя стена: дальше терять уже нечего
  showResult(p);
}

// redo — что изменила доработка: { from, gain }
function showResult(p, redo = null) {
  game.result = { ...p.result, redo };
  game.review = false; // сначала — просто работа, разбор по кнопке
  game.reviewLayer = game.result.layer;
  game.screen = 'result';
  game.toastT = 0;
  Sound.done();
}

function continuePainting() {
  openPainting(game.painting);
  toast(tr('reworkToast'), 3.5);
}

function afterResult() {
  Album.refresh(game.painting); // подтёки успели стечь — переснимаем
  game.screen = 'street';
  showDone();
}

function savePng() {
  const out = document.createElement('canvas');
  out.width = WALL_W;
  out.height = WALL_H;
  const c = out.getContext('2d');
  drawWall(c, 0, 0);
  game.painting.paintOn(c, 0, 0, WALL_W, WALL_H);
  const a = document.createElement('a');
  a.href = out.toDataURL('image/png');
  a.download = 'graffiti.png';
  a.click();
}

// ---------- ввод ----------
function toCanvas(e) {
  const r = cv.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * 1280 / r.width;
  mouse.y = (e.clientY - r.top) * 720 / r.height;
}

cv.addEventListener('pointermove', e => {
  toCanvas(e);
  mouse.left = !!(e.buttons & 1) && mouse.left;
  mouse.right = !!(e.buttons & 2);
  if (game.drag) game.drag(mouse.x);
});
cv.addEventListener('pointerdown', e => {
  Sound.init();
  toCanvas(e);
  cv.setPointerCapture(e.pointerId);
  if (e.button === 2) { mouse.right = true; return; }
  if (e.button !== 0) return;
  const b = game.buttons.find(b => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  if (b) { Sound.ui(); UI.tap = { x: b.x, y: b.y, t: performance.now() }; b.action(); return; }
  const s = game.sliders.find(s => mouse.x >= s.x - 14 && mouse.x <= s.x + s.w + 14 && Math.abs(mouse.y - s.y) <= 20);
  if (s) { game.drag = s.set; s.set(mouse.x); return; }
  mouse.left = true;
});
window.addEventListener('pointerup', e => {
  if (e.button === 0 && game.drag) { game.drag = null; save(); Sound.ui(); }
  if (e.button === 0) mouse.left = false;
  if (e.button === 2) mouse.right = false;
});
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (game.screen !== 'paint') return;
  const p = game.painting;
  const list = inks(), i = list.indexOf(p.color);
  pickColor(list[(i + (e.deltaY > 0 ? 1 : -1) + list.length) % list.length]);
}, { passive: false });

window.addEventListener('resize', UI.fit);
UI.fit();
window.addEventListener('blur', () => { keys.clear(); mouse.left = mouse.right = false; });
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
  Sound.init();
  keys.add(e.code);
  if (e.repeat) return;
  const k = e.code;
  if (k === 'KeyV') {
    const on = !(Settings.rays || Settings.reflect || Settings.bloom || Settings.rain || Settings.shadows);
    setQuality(on ? 2 : 0);
    toast(tr(on ? 'fxOn' : 'fxOff'));
  }
  if (k === 'KeyM') toast(tr(Sound.toggleMute() ? 'soundOff' : 'soundOn'));

  switch (game.screen) {
    case 'street':
      if (k === 'Escape' || k === 'KeyP') game.paused = !game.paused;
      if (game.paused) {
        if (k === 'KeyX') leaveStreet();
        if (k === 'KeyO') openSettings('street');
        return;
      }
      if (k === 'KeyE') {
        const s = game.world.nearSpot();
        if (s && !game.world.player.hidden) openWall(s);
        else if (game.world.nearBox()) game.world.cutLights();
      }
      if (k === 'KeyF') game.world.toggleHide();
      if (k === 'KeyN' && game.world.completed) nextLevel();
      if (k === 'KeyG') game.world.throwCan();
      break;
    case 'paint': {
      const p = game.painting;
      if (k === 'Escape' || k === 'Space') leavePainting();
      if (/^Digit[1-4]$/.test(k)) pickCap(k[5] - 1);
      if (k === 'Enter') tryAdvance();
      if (k === 'KeyC' && (p.kind === 'free' || p.def.custom || game.world?.stroll)) clearWall();
      if (k === 'KeyS' && (p.kind === 'free' || p.def.custom)) savePng();
      if (k === 'KeyT' && canLoad()) choosePicture();
      break;
    }
    case 'choose':
      if (k === 'Digit1' || k === 'Digit2') chooseWall(k[5] - 1);
      if (k === 'Escape' || k === 'Space') cancelChoice();
      break;
    case 'wardrobe':
      if (k === 'Escape') game.screen = 'menu';
      break;
    case 'brief':
      if (k === 'Enter') beginStreet();
      if (k === 'Escape') game.screen = 'menu';
      break;
    case 'result':
      if (k === 'Enter') afterResult();
      if (k === 'KeyC') continuePainting();
      if (k === 'KeyQ') game.review = !game.review;
      break;
    case 'busted':
      if (k === 'Enter') beginStreet();
      if (k === 'Escape') game.screen = 'menu';
      break;
    case 'done':
      if (k === 'Enter') nextLevel();
      if (k === 'KeyC') game.screen = 'street';
      break;
    case 'menu':
      menuKey(k);
      break;
    case 'levels':
      if (k === 'Escape') game.screen = 'menu';
      break;
    case 'album':
      Album.key(k);
      break;
    case 'settings':
      if (k === 'Escape') game.screen = game.back;
      break;
  }
});

// ---------- интерфейс ----------
function text(str, x, y, size, color = '#fff', align = 'left', font = FONT) {
  ctx.font = `${font === FONT ? 600 : 700} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  str.split('\n').forEach((line, i) => ctx.fillText(line, x, y + i * size * 1.45));
}
// то же, но с уменьшением шрифта, если строка не влезает: переводы бывают длиннее
function fitLine(str, x, y, size, color, maxW, align = 'center') {
  ctx.font = `600 ${size}px ${FONT}`;
  text(str, x, y, Math.min(size, size * maxW / ctx.measureText(str).width), color, align);
}
const title = (str, x, y, size, color) => type(str, x, y, size, { color, weight: 800, align: 'center' });

function bar(x, y, w, value, color, label, goal) {
  text(label, x, y - 13, 14, '#c9c6d6');
  round(x, y + 2, w, 10, 5, 'rgba(120,120,128,0.36)');
  const full = w * Math.max(0, Math.min(1, value));
  if (full > 1) round(x, y + 2, Math.max(10, full), 10, 5, color);
  if (goal) { // засечка: столько достаточно
    round(x + w * goal - 1.5, y - 2, 3, 18, 1.5, '#fff');
  }
}

function drawWall(c, x, y) {
  c.fillStyle = '#8b8790';
  c.fillRect(x, y, WALL_W, WALL_H);
  c.fillStyle = 'rgba(0,0,0,0.12)';
  for (let row = 0; row < WALL_H / 36; row++) {
    c.fillRect(x, y + row * 36, WALL_W, 2);
    for (let bx = (row % 2) * 48; bx < WALL_W; bx += 96) c.fillRect(x + bx, y + row * 36, 2, 36);
  }
}

function dim(a) {
  ctx.fillStyle = `rgba(8,7,14,${a})`;
  ctx.fillRect(0, 0, 1280, 720);
}

function drawStreet() {
  const w = game.world;
  w.draw(FX.sctx, game.intuition);
  const p = w.player, gasp = w.jolt / JOLT;
  ctx.save();
  if (gasp > 0) { // камера вздрагивает и чуть наезжает на героя
    const z = 1 + 0.05 * gasp, x = 640 + Math.sin(gasp * 38) * 8 * gasp, y = p.y - 60;
    ctx.translate(x, y);
    ctx.scale(z, z);
    ctx.translate(-640, -y);
  }
  FX.present(ctx, w.time, w.camera, w.weather);
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, 1280, 56);
  const done = w.spots.filter(s => s.painting?.finished).length;
  if (w.stroll) {
    text(tr('hudStroll', loc(w.level.name), w.spots.length, done), 20, 28, 19);
  } else {
    text(tr('hudStreet', loc(w.level.name), done, w.spots.length, game.levelRep, w.canCount, MAX_CANS), 20, 28, 19);
    bar(1040, 30, 220, w.detection, w.chasing ? '#ff3b3b' : '#ffd60a', tr(w.chasing ? 'chase' : 'detection'));
  }

  drawTrialChips(w, 20, 72);

  // стрелки на оставшиеся точки за краем экрана; в тумане их видит только чутьё, зато с расстоянием
  for (const s of w.stroll || (w.fog && !game.intuition) ? [] : w.spots) {
    if (s.painting.finished) continue;
    const sx = s.x - w.camera;
    if (sx > 0 && sx < 1280) continue;
    text(sx < 0 ? '◀' : '▶', sx < 0 ? 26 : 1254, FLOOR_Y[s.floor] - 90, 30, s.colors[0], 'center');
    if (w.fog) text(tr('metres', Math.round(Math.abs(s.x - p.x) / 40)), sx < 0 ? 46 : 1234, FLOOR_Y[s.floor] - 90, 15, '#fff', sx < 0 ? 'left' : 'right');
  }
  w.drawGuardArrows();

  let hint = '';
  const spot = w.nearSpot();
  if (p.hidden) hint = tr('hintOut');
  else if (spot) hint = spot.painting?.finished ? tr('hintRework', spot.title) : tr('hintPaint', tr('kind_' + spot.kind).toLowerCase(), spot.title);
  else if (w.nearBox()) hint = tr('hintBox');
  else if (w.nearCover() !== undefined) hint = tr({ tank: 'hideTank', vent: 'hideVent', dish: 'hideDish' }[w.coverKind(w.nearCover(), p.floor)] || 'hintHide');
  else if (w.nearLadder() !== undefined) hint = tr(w.nearLadder() === w.stepladder ? (p.floor ? 'stepDown' : 'stepUp') : p.floor ? 'hintDown' : 'hintUp');
  if (hint) {
    ctx.font = `600 20px ${FONT}`;
    const wide = Math.max(400, Math.min(720, ctx.measureText(hint).width + 56));
    round(640 - wide / 2, 662, wide, 42, 21, 'rgba(24,22,34,0.8)');
    fitLine(hint, 640, 684, 20, '#fff', wide - 40);
  }
  if (w.completed && game.screen === 'street') text(tr('yours'), 640, 124, 20, '#ffd60a', 'center');
  if (game.paused) drawPause();
}

// выбранные испытания: что ещё держится, а что сорвано
function drawTrialChips(w, x, y) {
  let i = 0;
  for (const t of w.trials) {
    const lost = w.failed.has(t), left = Math.max(0, Math.ceil(TIME_LIMIT - w.time));
    const label = (lost ? '✕ ' : w.completed ? '★ ' : '• ') + tr('trial_' + t) + (t === 'timed' && !lost && !w.completed ? `  ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '');
    round(x, y + i * 28, 226, 24, 12, 'rgba(24,22,34,0.7)');
    text(label, x + 10, y + 12 + i * 28, 15, lost ? '#ff6a6a' : t === 'timed' && left < 30 ? '#ff8c1a' : '#ffd60a');
    i++;
  }
}

function drawPaint() {
  const p = game.painting, free = p.kind === 'free', stroll = !!game.world?.stroll;
  ctx.fillStyle = '#100e17';
  ctx.fillRect(0, 0, 1280, 720);
  drawWall(ctx, WX, WY);
  p.paintOn(ctx, WX, WY, WALL_W, WALL_H, performance.now() / 1000, false);

  if (p.layers.length && (!p.finished || p.tool() === 'stencil')) {
    if (p.kind === 'stencil') {
      // лист трафарета: всё, кроме прорезей, закрыто картоном
      if (!p.sheet) {
        p.sheet = document.createElement('canvas');
        p.sheet.width = WALL_W; p.sheet.height = WALL_H;
        const c = p.sheet.getContext('2d');
        c.fillStyle = 'rgba(160,122,78,0.82)';
        c.fillRect(60, 14, 840, 512);
        c.globalCompositeOperation = 'destination-out';
        c.drawImage(p.maskCv, 0, 0);
      }
      ctx.drawImage(p.sheet, WX, WY);
    } else {
      ctx.globalAlpha = GUIDE_ALPHA;
      ctx.drawImage(p.guide, WX, WY);
      ctx.globalAlpha = CONTOUR_ALPHA;
      ctx.drawImage(p.contour, WX, WY);
      ctx.globalAlpha = 1;
    }
    if (!p.finished) hints(p);
  } else if (p.layers.length) { // доработка от руки: контур подсказывает границы
    ctx.globalAlpha = 0.5;
    ctx.drawImage(p.contour, WX, WY);
    ctx.globalAlpha = 1;
  }
  const sensing = p.layers.length > 0 && (game.sense || game.intuition);
  if (sensing) drawSense(p);

  const stage = p.finished ? tr('rework') : p.phases.length > 1 ? tr('phase_' + p.phases[p.phase]) : '';
  const heading = `${tr('kind_' + p.kind)}${free ? '' : ` «${p.def.title}»`}${stage && ' — ' + stage}`;
  type(heading, WX, 24, 23, { weight: 600, maxW: p.finished && (p.layers.length > 1 || p.kind === 'stencil') ? 470 : p.def.custom && !p.spent ? 530 : 940 });
  if (!free) {
    const ready = p.canAdvance() || p.finished;
    bar(WX, 62, 260, p.coverage, ready ? '#39d353' : '#12c4ff', tr(ready && !p.finished ? 'paintedReady' : 'painted', Math.floor(p.coverage * 100)), p.finished ? 0 : p.needCoverage());
    bar(WX + 310, 62, 180, p.accuracy(), '#8b5cf6', tr('accuracy', Math.floor(p.accuracy() * 100)));
    if (p.finished) reworkBar(p);
    else {
      text(tr('drips', p.dripCount), WX + 520, 62, 17, p.dripCount ? '#1fd6c1' : '#c9c6d6');
    }
    const w = game.world;
    if (w && !stroll) bar(WX + 720, 62, 240, w.detection, w.chasing ? '#ff3b3b' : '#ffd60a', tr('detection'));
    if (p.banned.has(PALETTE.indexOf(p.color)) && !p.finished)
      text(tr('colorBanned'), 640, 632, 16, '#ff8c1a', 'center');
  }

  // палитра и насадки
  const list = inks(), step = Math.min(56, 510 / list.length), sh = step - 10;
  list.forEach((color, n) => {
    const x = 40, y = 92 + n * step, i = PALETTE.indexOf(color);
    inkSwatch(color, x, y, 70, sh);
    if (p.color === color) round(x - 4, y - 4, 78, sh + 8, 13); // выбранная — в кольце
    else round(x + 0.5, y + 0.5, 69, sh - 1, 10);
    ctx.strokeStyle = p.color === color ? '#fff' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = p.color === color ? 2.5 : 1;
    ctx.stroke();
    if (p.banned.has(i) && !p.finished) text('✕', x + 35, y + sh / 2, 26, color === '#f4f4f0' ? '#000' : '#fff', 'center');
    game.buttons.push({ x, y, w: 70, h: sh, action: () => pickColor(color) });
  });
  const nozzles = caps(), gap = nozzles.length > 3 ? 78 : 100, bh = gap - 14;
  if (p.tool() !== 'roller') nozzles.forEach((c, i) => {
    const x = 1150, y = 96 + i * gap;
    button(x, y, 96, bh, '', () => pickCap(i), true, { selected: p.cap === i });
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(x + 48, y + (bh - 16) / 2, c.r * 0.42, c.r * (c.nib ? 0.42 * NIB_FLAT : 0.42), c.nib ? NIB_ANGLE : 0, 0, 7); ctx.fill();
    text(`${i + 1} ${tr('cap' + i)}`, x + 48, y + bh - 11, 13, '#fff', 'center');
  });

  // давление в баллоне
  round(1178, 420, 40, 200, 12, 'rgba(120,120,128,0.3)');
  ctx.fillStyle = p.pressure < 25 ? '#ff3b3b' : p.color === '#14121a' ? '#6d6a80' : p.color;
  round(1182, 424 + 192 * (1 - p.pressure / 100), 32, 192 * p.pressure / 100, 9);
  ctx.fill();
  text(tr(p.tool() === 'roller' ? 'paintLabel' : 'pressure'), 1198, 638, 14, '#c9c6d6', 'center');
  if (p.pressure < 25 && Math.sin(performance.now() / 120) > -0.3)
    title(tr(p.tool() === 'roller' ? 'dipRoller' : 'shake'), 640, 110, 26, '#ff3b3b');

  const by = 646;
  if (!free) button(40, by, 110, 44, tr('sense'), () => { game.sense = !game.sense; }, true, { selected: sensing });
  if (free) {
    button(210, by, 160, 44, tr('clear'), clearWall);
    button(386, by, 190, 44, tr('savePng'), savePng);
    button(592, by, 280, 44, tr('stencilLoad'), choosePicture);
    button(888, by, 170, 44, tr(stroll ? 'stepAway' : 'toMenuEsc'), leavePainting);
  } else {
    button(360, by, 260, 44, tr('leaveWall'), leavePainting);
    const last = p.phase + 1 >= p.phases.length;
    button(660, by, 260, 44, tr(p.finished ? 'ready' : last ? 'handIn' : p.kind === 'piece' ? 'toOutline' : 'toLayer'), tryAdvance, p.finished || p.canAdvance(), { primary: true });
    if (stroll || p.def.custom) button(940, by, 180, 44, tr('erase'), clearWall);
    else radar();
    if (p.def.custom) {
      button(160, by, 184, 44, tr('savePng'), savePng);
      if (!p.spent) { // пока не начал красить, прорези можно подправить
        button(700, 8, 130, 32, tr('stencilLess'), () => cutStencil({ shift: picture.shift - 1 }));
        button(840, 8, 130, 32, tr('stencilMore'), () => cutStencil({ shift: picture.shift + 1 }));
        button(980, 8, 140, 32, tr('stencilInvert'), () => cutStencil({ invert: !picture.invert }));
      }
    }
  }
  if (game.world) drawTrialChips(game.world, WX + 8, WY + 8);
  if (game.world?.jolt > 0) {
    ctx.strokeStyle = `rgba(255,214,10,${game.world.jolt / JOLT})`;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 1268, 708);
  }
  cursor(p);
}

// Доработка: какой слой правим и чего не хватает до следующей буквы.
function reworkBar(p) {
  const layers = p.layers.map((l, k) => ({ label: layerName(p, k), on: !p.bare && p.phase === k, action: () => reworkLayer(k) }));
  if (p.kind === 'stencil') layers.push({ label: tr('noStencil'), on: p.bare, action: () => reworkLayer(-1) });
  if (layers.length > 1) segmented(WX + 490, 8, 470, 30, layers, 'layers');
  const now = p.liveGrade(), best = !p.result || now.score >= p.result.score ? now : p.result; // хуже, чем было, не станет
  gradeBadge(best.letter, WX + 526, 62, 13);
  if (best.need) type(needText(best), WX + 546, 62, 13, { color: LABEL2, maxW: 166 });
}
function reworkLayer(k) {
  game.painting.startRework(k);
  if (game.world?.mono) game.painting.color = game.world.mono;
}
const layerName = (p, k) => tr('layer_' + (p.layers.length > 1 ? p.layers[k].mode : 'fill'));
const needText = r => tr(r.weak === 'coverage' ? 'needCoverage' : 'needAccuracy', 'BAS'['CBA'.indexOf(r.letter)], Math.floor(r[r.weak] * 100), Math.round(r.need * 100));

// ---------- гладкие пятна вместо клеток ----------
// Откуда куда идёт граница в квадрате из четырёх соседних клеток (T, R, B, L — его стороны), пятно всегда слева по ходу.
const EDGES = ['', 'LT', 'TR', 'LR', 'RB', 'LTRB', 'TB', 'LB', 'BL', 'BT', 'TRBL', 'BR', 'RL', 'RT', 'TL', ''];
// Клетки, для которых on(i) истинно, обводятся плавной линией в координатах стены.
function blobPath(on) {
  const W = GW + 2, H = GH + 2, mask = new Uint8Array(W * H), field = new Float32Array(W * H), path = new Path2D();
  for (let i = 0; i < GW * GH; i++) if (on(i)) mask[(Math.floor(i / GW) + 1) * W + i % GW + 1] = 1;
  // размытие сглаживает лесенку, но ни одна клетка не меняет сторону: маленькие пропуски не теряются
  for (let y = 1; y < H - 1; y++)
    for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) {
      const v = (mask[i] * 4 + (mask[i - 1] + mask[i + 1] + mask[i - W] + mask[i + W]) * 2 + mask[i - W - 1] + mask[i - W + 1] + mask[i + W - 1] + mask[i + W + 1]) / 16;
      field[i] = mask[i] ? Math.max(0.6, v) : Math.min(0.4, v);
    }
  // у каждой пересечённой стороны один вход и один выход, поэтому границы сами складываются в кольца
  const next = new Map();
  for (let y = 0; y < H - 1; y++)
    for (let x = 0, i = y * W; x < W - 1; x++, i++) {
      const way = EDGES[mask[i] | mask[i + 1] << 1 | mask[i + W + 1] << 2 | mask[i + W] << 3];
      if (!way) continue;
      const side = { T: i * 2, B: (i + W) * 2, L: i * 2 + 1, R: (i + 1) * 2 + 1 };
      for (let k = 0; k < way.length; k += 2) next.set(side[way[k]], side[way[k + 1]]);
    }
  const point = e => {
    const i = e >> 1, down = e & 1, t = (0.5 - field[i]) / (field[i + (down ? W : 1)] - field[i]);
    return [(i % W + (down ? 0 : t) - 0.5) * CELL, (Math.floor(i / W) + (down ? t : 0) - 0.5) * CELL];
  };
  while (next.size) {
    const loop = [];
    for (let e = next.keys().next().value; next.has(e);) {
      const to = next.get(e);
      next.delete(e);
      loop.push(point(e));
      e = to;
    }
    const mid = k => { const a = loop.at(k), b = loop[(k + 1) % loop.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    path.moveTo(...mid(-1));
    loop.forEach((q, k) => path.quadraticCurveTo(...q, ...mid(k)));
    path.closePath();
  }
  return path;
}
// Пятна на карте — цветом: пусто, мало краски, за контуром. Вид выбирается в настройках.
const FLAW = { empty: '#2ff3ff', thin: '#ffd60a', spill: '#ff4d5e' };
const SENSE_STYLES = ['neon', 'xray'];
const senseStyle = () => SENSE_STYLES.includes(Settings.sense) ? Settings.sense : SENSE_STYLES[0];
function flawCanvas(map, out = document.createElement('canvas')) {
  out.width = WALL_W;
  out.height = WALL_H;
  const c = out.getContext('2d'), xray = senseStyle() === 'xray';
  c.fillStyle = `rgba(16,8,18,${xray ? 0.82 : 0.4})`; // остальное притушено: в рентгене — почти до темноты
  c.fillRect(0, 0, WALL_W, WALL_H);
  const spill = blobPath(i => map[i] === 3), thin = blobPath(i => map[i] === 2), empty = blobPath(i => map[i] === 1);
  const fill = (path, color, alpha) => {
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fill(path, 'evenodd');
    c.globalAlpha = 1;
  };
  const edge = (path, color, width, glow = 0) => {
    c.save();
    c.strokeStyle = c.shadowColor = color;
    c.lineWidth = width;
    c.lineJoin = 'round';
    c.shadowBlur = glow;
    c.stroke(path);
    c.restore();
  };
  if (xray) { // мягкие светящиеся пятна без кромки
    for (const [path, color, alpha] of [[spill, FLAW.spill, 0.55], [thin, FLAW.thin, 0.4], [empty, FLAW.empty, 0.75]])
      for (const blur of [9, 2]) {
        c.save();
        c.filter = `blur(${blur}px)`;
        fill(path, color, alpha);
        c.restore();
      }
  } else { // неоновый контур и лёгкая заливка: рисунок под подсказкой виден
    fill(spill, FLAW.spill, 0.2);
    edge(spill, FLAW.spill, 2.5, 10);
    fill(thin, FLAW.thin, 0.12);
    edge(thin, FLAW.thin, 2.5, 10);
    fill(empty, FLAW.empty, 0.2);
    edge(empty, FLAW.empty, 3, 14);
    edge(empty, '#eaffff', 1);
  }
  return out;
}
function drawFlaws(map, x, y, w, h) { ctx.drawImage(map, x, y, w, h); }
// образец для подписи к карте; возвращает занятую ширину
function flawKey(kind, label, x, y, maxW = 400) {
  const xray = senseStyle() === 'xray';
  ctx.save();
  ctx.shadowColor = FLAW[kind];
  ctx.shadowBlur = 8;
  round(x, y - 7, 14, 14, xray ? 7 : 3, xray ? FLAW[kind] : '#120810');
  if (!xray) {
    ctx.strokeStyle = FLAW[kind];
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  return 20 + type(label, x + 20, y + 0.5, 14, { weight: 500, maxW: maxW - 20 });
}

// Чутьё у стены (Q): где пусто и где краски не хватает. Карта пересчитывается, только если краска легла.
const senseMap = { canvas: null, layer: null, style: '', version: -1, at: 0, found: null };
function drawSense(p) {
  const s = senseMap, now = performance.now(), style = senseStyle();
  if (s.layer !== p.layer || s.cut !== p.cut || s.style !== style || (s.version !== p.version && now - s.at > 60)) {
    s.found = p.flaws(p.layer, false, p.cut);
    s.canvas = flawCanvas(s.found.map, s.canvas || undefined);
    Object.assign(s, { layer: p.layer, cut: p.cut, style, version: p.version, at: now });
  }
  ctx.globalAlpha = style === 'xray' ? 0.8 + 0.2 * Math.sin(now / 320) : 0.84 + 0.16 * Math.sin(now / 170); // рентген пульсирует медленнее
  drawFlaws(s.canvas, WX, WY, WALL_W, WALL_H);
  ctx.globalAlpha = 1;
  if (s.found.empty + s.found.thin) flawKey('thin', tr('flawThin'), WX + flawKey('empty', tr('flawEmpty'), WX, 633, 120) + 16, 633, 150);
  else type(tr('flawNone'), WX, 633, 14, { weight: 500, color: GREEN, maxW: 270 });
}

// Где ещё не докрашено: пропуски собираются в пятна, на каждое — спокойный кружок-прицел.
// Как только работу можно сдать, метки исчезают.
const SPOTTER = 18; // сторона пятна в клетках
function hints(p) {
  if (p.canAdvance() || p.coverage < p.needCoverage() * 0.45) return;
  const groups = new Map();
  for (let i = 0; i < p.target.length; i++) {
    if (!p.target[i] || p.covered(i)) continue;
    const x = i % GW, y = Math.floor(i / GW), key = Math.floor(x / SPOTTER) + Math.floor(y / SPOTTER) * 100;
    const g = groups.get(key) || { n: 0, x: 0, y: 0 };
    g.n++;
    g.x += x;
    g.y += y;
    groups.set(key, g);
  }
  const worst = [...groups.values()].filter(g => g.n > 5).sort((a, b) => b.n - a.n).slice(0, 7);
  const t = performance.now() / 1000;
  worst.forEach((g, n) => {
    const x = WX + (g.x / g.n + 0.5) * CELL, y = WY + (g.y / g.n + 0.5) * CELL;
    const r = 11 + Math.sqrt(g.n) * 1.1 + Math.sin(t * 3 + n) * 1.5;
    ctx.lineCap = 'round';
    for (const [width, color] of [[5, 'rgba(10,8,18,0.55)'], [2.5, '#7ffff0']]) { // тёмная подложка — видно на любой краске
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = t * 0.8 + n + k * Math.PI * 2 / 3;
        ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        ctx.arc(x, y, r, a, a + 1.25);
      }
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, width * 0.9, 0, 7); ctx.fill();
    }
  });
  ctx.lineCap = 'butt';
}

// Что творится за спиной, пока смотришь в стену.
function radar() {
  const w = game.world, me = w.player;
  round(340, 698, 600, 10, 5, 'rgba(120,120,128,0.36)');
  round(636, 694, 8, 18, 4, TINT);
  let close = null;
  for (const g of w.guards) {
    if (g.floor !== me.floor || g.state === 'away') continue;
    const d = g.x - me.x;
    if (Math.abs(d) > 800) continue;
    const x = 640 + d / 800 * 300;
    ctx.fillStyle = g.state === 'chase' ? '#ff3b3b' : g.state === 'investigate' || g.state === 'rush' ? '#ffd60a' : '#7fa8ff';
    ctx.beginPath(); ctx.arc(x, 703, 7, 0, 7); ctx.fill();
    text(g.dir > 0 ? '▶' : '◀', x, 685, 12, ctx.fillStyle, 'center');
    if (Math.abs(d) < w.viewOf(g) + 140 && Math.sign(-d) === g.dir) close = d;
  }
  if (close !== null) title(tr(close < 0 ? 'guardLeft' : 'guardRight'), close < 0 ? 290 : 990, 110, 22, '#ffd60a');
}

function cursor(p) {
  const x = mouse.x, y = mouse.y;
  if (x < WX || x > WX + WALL_W || y < WY || y > WY + WALL_H) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  if (p.tool() === 'roller') {
    ctx.fillStyle = p.color;
    ctx.fillRect(x - ROLLER_W / 2, y - 8, ROLLER_W, 16);
    ctx.strokeRect(x - ROLLER_W / 2, y - ROLLER_H / 2, ROLLER_W, ROLLER_H);
    ctx.beginPath(); ctx.moveTo(x, y + ROLLER_H / 2); ctx.lineTo(x, y + 80); ctx.stroke();
  } else {
    const nib = CAPS[p.cap].nib;
    ctx.beginPath(); ctx.ellipse(x, y, p.radius(), p.radius() * (nib ? NIB_FLAT : 1), nib ? NIB_ANGLE : 0, 0, 7); ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }
}

// Краска течёт на всех стенах сразу, даже если отойти от рисунка.
function flowDrips(dt) {
  const walls = new Set(game.world ? game.world.spots.map(s => s.painting) : []);
  walls.add(game.painting);
  for (const p of walls) if (p?.drips.length) p.updateDrips(dt);
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  UI.tick(dt, now);
  game.buttons = [];
  game.sliders = [];
  game.intuition = keys.has('KeyQ');
  let spraying = false, tension = 0;

  const w = game.world;
  const live = (game.screen === 'street' && !game.paused) || (game.screen === 'paint' && !!game.world);
  if (live) {
    // чутьё замедляет время на улице
    w.update(dt * (game.intuition && game.screen === 'street' ? 0.45 : 1), keys, game.screen === 'paint');
    tension = w.chasing ? 1 : w.detection;
    while (w.events.length) {
      const e = w.events.shift();
      game.levelRep += e.rep;
      game.rep += e.rep;
      if (e.loot) { game.loot[e.loot] = 1; save(); }
      toast(e.text, 3.5);
      if (w.completed) recordBest();
    }
    if (w.news.length && game.toastT <= 0 && game.screen === 'street') toast(w.news.shift(), 4.5);
    if (game.screen === 'paint' && !game.painting.finished && w.detection > 0.15) game.painting.seen = true;
    if (w.busted) {
      game.screen = 'busted';
      game.rep -= game.levelRep;
      Sound.busted();
    }
  }
  if (game.screen === 'result' || game.screen === 'paint' || live) flowDrips(dt);
  if (game.screen === 'paint') {
    const p = game.painting;
    game.canColor = p.color;
    spraying = p.update(dt, { x: mouse.x - WX, y: mouse.y - WY }, mouse.left, mouse.right || keys.has('KeyR'));
    // шипение слышно охране поблизости
    if (spraying && w && p.tool() !== 'roller') w.noise(w.player.x, w.player.floor, 90 + CAPS[p.cap].loud * 40);
    if (spraying && w?.trials.has('mono')) w.mono ||= p.color;
    if (spraying && p.coverage >= 0.995 && p.canAdvance()) tryAdvance();
  }
  Sound.spray(spraying, game.painting ? game.painting.pressure : 100, game.painting && game.painting.tool() === 'roller');
  Sound.music(tension);

  switch (game.screen) {
    case 'menu': drawMenu(now / 1000); break;
    case 'levels': drawLevels(); break;
    case 'album': drawAlbum(); break;
    case 'settings': drawSettings(); break;
    case 'brief': drawBrief(); break;
    case 'choose': drawChoose(); break;
    case 'wardrobe': drawWardrobe(); break;
    case 'street': drawStreet(); break;
    case 'paint': drawPaint(); break;
    case 'result': drawResult(); break;
    case 'busted': drawBusted(); break;
    case 'done': drawDone(); break;
  }

  if (game.toastT > 0) {
    game.toastT -= dt;
    const y = game.screen === 'street' ? 64 : 596; // на улице — наверху, чтобы не закрывать охрану
    ctx.font = `600 16px ${FONT}`;
    const w = Math.min(760, ctx.measureText(game.toast).width + 48);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, game.toastT * 4));
    round(640 - w / 2, y, w, 40, 20, 'rgba(36,34,46,0.94)');
    type(game.toast, 640, y + 20.5, 16, { weight: 600, align: 'center', maxW: w - 32 });
    ctx.restore();
  }
  cv.style.cursor = game.buttons.some(b => over(b.x, b.y, b.w, b.h)) ? 'pointer' : '';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
