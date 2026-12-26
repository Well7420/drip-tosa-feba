'use strict';
// Главное меню, выбор квартала, настройки и сборка улицы для прогулки.
const QUALITY = [
  { name: 'low', rays: false, reflect: false, bloom: false, rain: false, shadows: false },
  { name: 'medium', rays: false, reflect: false, bloom: true, rain: true, shadows: true },
  { name: 'high', rays: true, reflect: true, bloom: true, rain: true, shadows: true },
];
const GRAPHICS = ['rays', 'reflect', 'bloom', 'rain', 'shadows']; // ключи настроек и подписей
const WEATHERS = ['auto', 'rain', 'snow', 'leaves', 'clear'];

function setLang(lang) {
  Settings.lang = lang;
  applyLang();
  strollWorld?.relocalize();
  game.world?.relocalize();
  save();
}

// кнопки выбора языка в ряд
function langButtons(x, y, w, h) {
  segmented(x, y, w * 3 + 20, h, Object.entries(LANG_NAMES).map(([lang, name]) => ({ label: name, on: Settings.lang === lang, action: () => setLang(lang) })), 'lang');
}

function setQuality(i) {
  const { name, ...flags } = QUALITY[i];
  Object.assign(Settings, flags);
  save();
}

function openSettings(back) {
  game.back = back;
  game.screen = 'settings';
}

// Стены всех кварталов попарно (улица и крыша) плюс несколько чистых. Облик улицы меняется вместе со стенами.
function strollLevel() {
  const all = LEVELS.flatMap((l, n) => l.spots.map(s => ({ ...s, size: undefined, from: n })));
  [0, 9, 18, 27, 36].forEach((at, i) => all.splice(at, 0, { kind: 'free', n: i + 1, colors: ['#ff2e63'] }));
  const spots = [], ladders = [], STEP = 340, FIRST = 520;
  all.forEach((s, i) => {
    const column = Math.floor(i / 2);
    spots.push({ ...s, x: FIRST + column * STEP, floor: i % 2 });
    if (column % 2 === 0 && i % 2 === 0) ladders.push(FIRST + column * STEP - STEP / 2);
  });
  const sections = LEVELS.map((l, n) => ({ theme: l.theme, from: n, to: Math.max(...spots.filter(s => s.from === n).map(s => s.x)) + STEP / 2 }));
  const width = FIRST + Math.ceil(all.length / 2) * STEP;
  return { name: STR.menuStroll, width, theme: 'avenue', sections, weather: 'leaves', sky: ['#0b1026', '#4a2a62'], start: 140,
    roofs: [[200, width - 60]], ladders, bins: [], covers: [], guards: [], spots };
}

// ---------- живой фон: улица квартала, до которого дошёл игрок ----------
const nextLevelIndex = () => Math.min(game.unlocked, LEVELS.length - 1);
const pan = { x: 0, y: 0 }; // фон плавно тянется за мышью
let menuWorld = null, menuWorldFor = -1;

function menuStreet(n = nextLevelIndex()) {
  if (menuWorldFor !== n) {
    const L = LEVELS[n];
    menuWorldFor = n;
    menuWorld = new World({ ...L, spots: [], guards: [], bins: [], ladders: [], covers: [], loot: [], sections: [{ theme: L.theme, to: L.width, from: n }] }, true);
    menuWorld.player.hidden = true;
  }
  return menuWorld;
}

// shade — насколько приглушить улицу, чтобы поверх читался интерфейс
function menuBackdrop(t, shade = 0.7) {
  const w = menuStreet(), L = w.level;
  pan.x += (mouse.x / 640 - 1 - pan.x) * 0.05;
  pan.y += (mouse.y / 360 - 1 - pan.y) * 0.05;
  const base = Math.min(L.roofs[0][0] - 90, L.width - 1500);
  w.time = t;
  w.camera = Math.max(0, base + Math.sin(t * 0.07) * 90 + pan.x * 26);
  w.draw(FX.sctx, false);
  FX.present(ctx, t, w.camera, w.weather);
  if (shade) dim(shade);
}

// ---------- название: кусок в том же стиле, что и на стенах ----------
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let titleArt = null;
function menuTitle() {
  const word = tr('gameTitle');
  if (titleArt?.word === word) return titleArt;
  // шрифт валика чуть тоньше, чем у куска: буквы и точки над Ё не слипаются
  const design = Designs.roller(word), fillCv = Designs.mask(design, 'fill'), f = fillCv.getContext('2d');
  const halo = (color, r) => { // буквы, раздутые на r точек
    const cv = canvasOf(WALL_W, WALL_H), c = cv.getContext('2d'), m = Designs.mask(design, 'fill');
    for (let a = 0; a < 20; a++) c.drawImage(m, Math.cos(a * Math.PI / 10) * r, Math.sin(a * Math.PI / 10) * r);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, WALL_W, WALL_H);
    return cv;
  };
  const alpha = f.getImageData(0, 0, WALL_W, WALL_H).data;
  let x0 = WALL_W, x1 = 0, y0 = WALL_H, y1 = 0;
  const bottoms = new Array(WALL_W).fill(-1); // нижняя кромка букв: оттуда и потечёт
  for (let y = 0; y < WALL_H; y++) for (let x = 0; x < WALL_W; x++) if (alpha[(y * WALL_W + x) * 4 + 3] > 128) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    y1 = y;
    bottoms[x] = y;
  }
  const g = f.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#ffd60a');
  g.addColorStop(0.42, '#ff8c1a');
  g.addColorStop(0.75, '#ff2e63');
  g.addColorStop(1, '#c4158a');
  f.globalCompositeOperation = 'source-atop';
  f.fillStyle = g;
  f.fillRect(0, 0, WALL_W, WALL_H);
  // блики в верхней части букв
  f.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 9; i++) {
    const x = x0 + (i + 0.3 + hash(i + 2) * 0.4) * (x1 - x0) / 9, y = y0 + (y1 - y0) * (0.12 + hash(i + 5) * 0.12);
    f.beginPath(); f.ellipse(x, y, 13, 4.5, -0.5, 0, 7); f.fill();
    f.beginPath(); f.arc(x + 19, y - 9, 3, 0, 7); f.fill();
  }

  const PAD = 34, W = x1 - x0 + PAD * 2, H = y1 - y0 + PAD * 2, cv = canvasOf(W, H), c = cv.getContext('2d');
  const dark = halo('#14121a', 14), pale = halo('#f4f4f0', 20);
  c.translate(PAD - x0, PAD - y0);
  c.globalAlpha = 0.5;
  c.drawImage(dark, 12, 14); // тень на стене
  c.globalAlpha = 1;
  c.drawImage(pale, 0, 0);
  c.drawImage(dark, 0, 0);
  c.drawImage(fillCv, 0, 0);

  const drips = [];
  for (let i = 0; i < 8; i++) {
    const from = x0 + (i + 0.15) * (x1 - x0) / 8, x = Math.round(from + hash(i * 3.1 + word.length) * (x1 - x0) / 11);
    if (bottoms[x] > y1 - (y1 - y0) * 0.3) drips.push({ x: x - x0 + PAD, y: bottoms[x] - y0 + PAD - 4, len: 46 + hash(i + 9) * 74, w: 6 + hash(i + 1) * 4, lag: hash(i + 4) });
  }
  return titleArt = { word, cv, W, H, drips };
}

function drawTitle(t, x, y, maxW, maxH) {
  const art = menuTitle(), k = Math.min(maxW / art.W, maxH / art.H);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  for (const d of art.drips) { // подтёк набухает, стекает, подсыхает и начинается заново
    const phase = (t / 13 + d.lag) % 1, len = d.len * (1 - (1 - Math.min(1, phase * 2.2)) ** 3);
    const tip = d.y + len;
    ctx.globalAlpha = Math.min(1, (1 - phase) * 7);
    for (const [w, color] of [[d.w + 8, '#14121a'], [d.w, '#d61f7c']]) {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(d.x, d.y - 8); ctx.lineTo(d.x, tip); ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, tip, w * 0.68, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(art.cv, 0, 0);
  ctx.restore();
  return art.H * k;
}

// ---------- стена с лисёнком ----------
const SLAB = { x: 652, y: 178, w: 572, h: 468 };
let slabArt = null;
function menuSlab(weather) {
  const key = weather + Settings.lang;
  if (slabArt?.key === key) return slabArt.cv;
  const { w, h } = SLAB, PAD = 24, cv = canvasOf(w + PAD * 2, h + PAD * 2), c = cv.getContext('2d');
  c.translate(PAD, PAD);
  const face = c.createLinearGradient(0, 0, w, h);
  face.addColorStop(0, '#8d8994');
  face.addColorStop(1, '#5d5966');
  c.fillStyle = face;
  c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  // пятна сырости и следы прежних закрасок
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = 0.05 + hash(i + 40) * 0.07;
    c.fillStyle = i % 2 ? '#000' : '#fff';
    c.beginPath(); c.ellipse(hash(i) * w, hash(i + 9) * h, 30 + hash(i + 3) * 80, 14 + hash(i + 6) * 40, hash(i), 0, 7); c.fill();
  }
  c.globalAlpha = 0.5;
  for (const [x, y, pw, ph, col] of [[22, 262, 150, 74, '#9d99a3'], [402, 34, 146, 66, '#77737e'], [380, 338, 168, 82, '#9a96a0']]) { c.fillStyle = col; c.fillRect(x, y, pw, ph); }
  c.globalAlpha = 1;
  // плиты и отверстия от опалубки
  for (const x of [w / 3, w * 2 / 3]) {
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x - 1.5, 0, 3, h);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 1.5, 0, 1.5, h);
  }
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, h / 2, w, 2);
  for (let i = 0; i < 3; i++) for (const dx of [26, w / 3 - 26]) for (const y of [26, h / 2 - 26, h / 2 + 26, h - 26]) {
    c.fillStyle = 'rgba(0,0,0,0.32)'; c.beginPath(); c.arc(i * w / 3 + dx, y, 4, 0, 7); c.fill();
  }

  const tag = (word, x, y, tw, angle, color, alpha) => {
    c.save();
    c.translate(x, y); c.rotate(angle); c.globalAlpha = alpha;
    c.drawImage(Designs.mask(Designs.tag(word), 'fill', color), -tw / 2, -tw * 0.28, tw, tw * 0.56);
    c.restore();
  };
  const words = CITY_TAGS.map(loc);
  tag(words[0], 84, 62, 150, -0.12, '#8b5cf6', 0.75);
  tag(words[3], 494, 72, 138, 0.1, '#ff8c1a', 0.8);
  tag(words[5], 78, 392, 144, 0.06, '#12c4ff', 0.6);

  // облако распыла, сам лисёнок и подтёки
  const fx = 252, fy = 226, size = 352;
  const cloud = c.createRadialGradient(fx, fy, 60, fx, fy, 262);
  cloud.addColorStop(0, 'rgba(31,214,193,0.62)');
  cloud.addColorStop(0.6, 'rgba(31,214,193,0.24)');
  cloud.addColorStop(1, 'rgba(31,214,193,0)');
  c.fillStyle = cloud;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#1fd6c1';
  for (let i = 0; i < 520; i++) {
    const a = hash(i) * 6.283, d = 130 + hash(i + 0.5) * 150;
    c.globalAlpha = 0.65 * (1 - (d - 130) / 170);
    c.fillRect(fx + Math.cos(a) * d, fy + Math.sin(a) * d * 0.95, 1 + hash(i + 2) * 2.4, 1 + hash(i + 2) * 2.4);
  }
  c.globalAlpha = 1;
  const drip = (x, y, len, width, color) => {
    c.strokeStyle = c.fillStyle = color;
    c.lineCap = 'round';
    c.lineWidth = width;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + len); c.stroke();
    c.beginPath(); c.arc(x, y + len, width * 0.75, 0, 7); c.fill();
  };
  for (const [dx, dy, len, wd, col] of [[-160, 38, 96, 5, '#1fd6c1'], [-118, 52, 60, 4, '#f4fffd'], [-52, 96, 124, 6, '#f4fffd'], [4, 138, 86, 6, '#f4fffd'], [58, 92, 70, 4, '#f4fffd'], [122, 46, 112, 5, '#f4fffd'], [164, 34, 58, 4, '#1fd6c1']]) drip(fx + dx, fy + dy, len, wd, col);
  Designs.drawFox(c, fx, fy, size);
  drip(fx - 56, fy + 14, 38, 3.5, '#07302f');
  drip(fx + 12, fy + 92, 26, 4, '#07302f');
  // корона над ушами
  c.strokeStyle = '#ffd60a'; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round';
  c.beginPath();
  [[-44, 0], [-52, -40], [-24, -20], [0, -52], [24, -20], [52, -40], [44, 0], [-44, 0]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](fx + x, 106 + y));
  c.stroke();
  // грязь у земли
  const dirt = c.createLinearGradient(0, h - 120, 0, h);
  dirt.addColorStop(0, 'rgba(12,10,20,0)');
  dirt.addColorStop(1, 'rgba(12,10,20,0.6)');
  c.fillStyle = dirt;
  c.fillRect(0, h - 120, w, 120);
  c.restore();

  c.fillStyle = '#a7a3af'; c.fillRect(-8, -10, w + 16, 14); // верхняя плита
  c.fillStyle = 'rgba(210,225,255,0.6)'; c.fillRect(-8, -10, w + 16, 2);
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 4, w, 5);
  if (weather === 'snow') Scenery.snowCap(c, -8, -10, w + 16, 4);
  if (weather === 'leaves') for (let i = 0; i < 4; i++) Scenery.leafPile(c, -8 + i * w / 4, -10, w / 4 + 8, i + 3);
  slabArt = { key, cv };
  return cv;
}

// ---------- пункты меню ----------
const brushes = {};
// мазок кистью: рваный правый край и брызги
function brush(color) {
  if (brushes[color]) return brushes[color];
  const cv = brushes[color] = canvasOf(500, 70), c = cv.getContext('2d');
  c.fillStyle = color;
  for (let y = 0; y < 70; y += 2) {
    const edge = Math.abs(y - 35) / 35;
    if (edge > 0.93 && hash(y) > 0.4) continue;
    const left = hash(y + 0.3) * 7 + edge ** 4 * 10, right = 462 - hash(y * 1.7) * 44 - edge ** 3 * 26;
    c.globalAlpha = 0.93 + hash(y + 2) * 0.07;
    c.fillRect(left, y, right - left, 2.4);
  }
  for (let i = 0; i < 26; i++) { c.globalAlpha = 0.8; c.beginPath(); c.arc(436 + hash(i) * 58, 6 + hash(i + 3) * 58, 0.8 + hash(i + 7) * 2.6, 0, 7); c.fill(); }
  return cv;
}

function menuItems() {
  const next = nextLevelIndex(), fresh = !Object.keys(game.best).length;
  return [
    { label: tr(fresh ? 'menuStart' : 'menuContinue'), sub: `${next + 1}. ${loc(LEVELS[next].name)}`, color: '#ff2e63', action: () => startLevel(next) },
    { label: tr('menuLevels'), color: '#ff8c1a', action: () => { game.screen = 'levels'; } },
    { label: tr('menuStroll'), color: '#1fa886', action: openStroll },
    { label: tr('menuFree'), color: '#1287c9', action: openFree },
    { label: tr('menuAlbum'), color: '#8b5cf6', action: () => openAlbum() },
    { label: tr('menuWardrobe'), color: '#c2186a', action: () => { game.screen = 'wardrobe'; } },
    { label: tr('menuSettings'), color: '#6d6880', action: () => openSettings('menu') },
  ];
}

const menuPick = { at: 0, x: -1, y: -1, ease: [0, 0, 0, 0, 0, 0, 0], time: 0 };
// клавиши главного меню; вызывается из main.js
function menuKey(code) {
  const items = menuItems(), n = items.length;
  if (code === 'ArrowUp' || code === 'KeyW') menuPick.at = (menuPick.at + n - 1) % n;
  else if (code === 'ArrowDown' || code === 'KeyS') menuPick.at = (menuPick.at + 1) % n;
  else if (code === 'Enter' || code === 'NumpadEnter') items[menuPick.at].action();
  else return;
  Sound.ui();
}

const HEAVY = '"Arial Black", Impact, sans-serif';
function drawMenuItems(t) {
  const flow = 1 - Math.exp(-Math.min(0.1, t - menuPick.time) * 14); // одинаково быстро при любой частоте кадров
  menuPick.time = t;
  const X = 60, W = 440, moved = mouse.x !== menuPick.x || mouse.y !== menuPick.y;
  menuPick.x = mouse.x;
  menuPick.y = mouse.y;
  let y = 232;
  menuItems().forEach((item, i) => {
    const h = i ? 40 : 60, over = mouse.x >= X && mouse.x <= X + W && mouse.y >= y && mouse.y <= y + h;
    if (over && moved) menuPick.at = i;
    const goal = menuPick.at === i ? 1 : 0;
    const e = menuPick.ease[i] += (goal - menuPick.ease[i]) * flow;
    ctx.fillStyle = 'rgba(14,11,24,0.62)';
    ctx.fillRect(X, y, W, h);
    ctx.fillStyle = item.color;
    ctx.fillRect(X, y, 5, h);
    if (e > 0.01) { // мазок проезжает слева направо
      ctx.save();
      ctx.beginPath(); ctx.rect(X - 14, y - 10, 520 * e, h + 20); ctx.clip();
      ctx.drawImage(brush(item.color), X - 10, y - 4, 494, h + 8);
      ctx.restore();
    }
    const tx = X + 24 + e * 10;
    text(item.label, tx, y + (item.sub ? 24 : h / 2 + 1), i ? 19 : 25, '#fff', 'left', HEAVY);
    if (item.sub) text(item.sub, tx, y + 50, 15, e > 0.5 ? '#ffe3ea' : '#c9c6d6');
    game.buttons.push({ x: X, y, w: W, h, action: item.action });
    y += h + 5;
  });
}

function menuStats() {
  const total = Object.values(game.best).reduce((a, v) => a + v, 0);
  const trials = Object.values(game.medals || {}).reduce((a, m) => a + TRIALS.filter(k => m?.[k]).length, 0);
  const finds = LEVELS.flatMap(l => l.loot || []);
  return [
    tr('statRep', total),
    tr('statLevels', Object.keys(game.best).length, LEVELS.length),
    tr('statTrials', trials, LEVELS.length * TRIALS.length),
    tr('statFinds', finds.filter(l => game.loot?.[l.kind]).length, finds.length),
  ];
}

function drawMenu(t) {
  menuBackdrop(t, 0);
  const { weather } = menuWorld, sx = SLAB.x - pan.x * 7, sy = SLAB.y - pan.y * 3;
  const veil = ctx.createLinearGradient(0, 0, 760, 0);
  veil.addColorStop(0, 'rgba(8,6,16,0.86)');
  veil.addColorStop(0.62, 'rgba(8,6,16,0.6)');
  veil.addColorStop(1, 'rgba(8,6,16,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 760, 720);

  // стена стоит на мостовой и освещена прожектором; луч тянется за мышью
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(sx + SLAB.w / 2 - 14, sy + SLAB.h + 2, SLAB.w / 2 + 34, 15, 0, 0, 7); ctx.fill();
  ctx.drawImage(menuSlab(weather), sx - 24, sy - 24);
  ctx.save();
  ctx.beginPath(); ctx.rect(sx, sy + 4, SLAB.w, SLAB.h - 4); ctx.clip();
  const lx = sx + 252 + pan.x * 90, ly = sy + 215 + pan.y * 50, shade = ctx.createRadialGradient(lx, ly, 120, lx, ly, 430);
  shade.addColorStop(0, 'rgba(10,8,24,0)');
  shade.addColorStop(1, 'rgba(10,8,24,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(sx, sy, SLAB.w, SLAB.h);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.17;
  ctx.drawImage(glow('#ffdca0'), lx - 330, ly - 300, 660, 600);
  ctx.restore();

  const hx = 1138 - pan.x * 14, hy = 668 - pan.y * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(hx, hy + 3, 92, 11, 0, 0, 7); ctx.fill();
  Hero.draw(ctx, { x: hx, y: hy, dir: -1, anim: 0, t, scale: 3.5, canColor: game.canColor });
  FX.fall(ctx, t * 1.15, weather); // ближние осадки — перед стеной

  drawTitle(t, 36, 16, 540, 176);
  ctx.save();
  ctx.shadowColor = '#08060f';
  ctx.shadowBlur = 8;
  fitLine(tr('tagline'), 62, 212, 17, '#ffd60a', 520, 'left');
  ctx.restore();
  drawMenuItems(t);
  langButtons(60, 584, 140, 34);

  ctx.fillStyle = 'rgba(8,6,16,0.72)';
  ctx.fillRect(0, 684, 1280, 36);
  fitLine(tr('menuKeys'), 60, 702, 15, '#a7a3b8', 460, 'left');
  fitLine(menuStats().join('   •   '), 1240, 702, 15, '#ffd60a', 640, 'right');
}

// Открытка квартала для списка уровней: кусочек его собственной улицы. За кадр рисуется не больше одной.
const levelThumbs = new Map();
let thumbFrame = 0;
function levelThumb(l) {
  const key = LEVELS.indexOf(l) + Settings.lang; // тема у двух кварталов может совпадать
  if (!levelThumbs.has(key)) {
    if (thumbFrame === frame.last) return null;
    thumbFrame = frame.last;
    const cv = document.createElement('canvas');
    cv.width = 400;
    cv.height = 184;
    const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 184);
    g.addColorStop(0, l.sky[0]);
    g.addColorStop(1, l.sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, 400, 184);
    const D = Scenery.build({ ...l, width: 900, roofs: [[330, 900]] }, l.weather, l.width / 100);
    c.scale(0.5, 0.5);
    c.translate(-150, -262);
    for (const layer of [D.far, D.near]) c.drawImage(layer.cv, 0, FLOOR_Y[0] - Scenery.SKY_H);
    for (const p of D.parts) c.drawImage(p.cv, p.x, p.y);
    for (const q of D.grounds) c.drawImage(q.cv, q.x, FLOOR_Y[0]);
    levelThumbs.set(key, cv);
  }
  return levelThumbs.get(key);
}

function drawLevels() {
  menuBackdrop(performance.now() / 1000, 0);
  blurredStreet(0.5);
  title(tr('menuLevels'), 640, 66, 40);
  const W = 186, H = 222;
  LEVELS.forEach((l, i) => {
    const row = Math.floor(i / 6), inRow = Math.min(6, LEVELS.length - row * 6), open = isOpen(i);
    const x = 640 - (inRow * 200 - 14) / 2 + (i % 6) * 200, hot = open && mouse.x >= x && mouse.x <= x + W && mouse.y >= 122 + row * 240 && mouse.y <= 122 + row * 240 + H;
    const y = 122 + row * 240 - 4 * UI.ease('level' + i, hot ? 1 : 0);
    card(x, y, W, H, 18);
    if (hot) round(x, y, W, H, 18, 'rgba(255,255,255,0.1)');
    ctx.globalAlpha = open ? 1 : 0.3;
    const view = levelThumb(l);
    if (view) {
      ctx.save();
      round(x + 7, y + 7, W - 14, 80, 12);
      ctx.clip();
      ctx.drawImage(view, x + 7, y + 7, W - 14, 80);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    round(x + 14, y + 14, 30, 24, 8, 'rgba(18,16,28,0.72)');
    type(String(i + 1), x + 29, y + 26.5, 15, { weight: 700, align: 'center', color: open ? LABEL : LABEL3 });
    // цвета стен квартала
    l.spots.forEach((s, k) => { ctx.fillStyle = open ? s.colors[0] : '#55525f'; ctx.beginPath(); ctx.arc(x + 20 + k * 14, y + 77, 5, 0, 7); ctx.fill(); });
    if (open && l.loot?.some(f => !game.loot?.[f.kind])) lootMark(x + W - 28, y + 27);

    const [first, ...rest] = loc(l.name).split(' '), lines = rest.length ? [first, rest.join(' ')] : [first];
    lines.forEach((line, k) => fitLine(line, x + W / 2, y + (lines.length > 1 ? 109 : 119) + k * 21, 16, open ? '#fff' : '#777', W - 16));
    fitLine(!open ? tr('locked') : game.best[i] ? `★ ${game.best[i]}` : tr('notPlayed'), x + W / 2, y + 164, 15, game.best[i] ? '#ffd60a' : hot ? '#fff' : '#a7a3b8', W - 16);
    if (game.best[i]) TRIALS.forEach((k, n) => { // медали за испытания
      const mx = x + W / 2 + (n - (TRIALS.length - 1) / 2) * 26, won = game.medals?.[i]?.[k];
      ctx.beginPath(); ctx.arc(mx, y + 194, 8, 0, 7);
      ctx.fillStyle = won ? '#1fd6c1' : 'rgba(0,0,0,0.45)';
      ctx.fill();
      ctx.strokeStyle = won ? '#d8fff9' : '#6d6a80';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (won) text('✓', mx, y + 195, 11, '#08302c', 'center');
    });
    if (open) game.buttons.push({ x, y: 122 + row * 240, w: W, h: H, action: () => startLevel(i) });
  });
  button(515, 630, 250, 50, tr('back'), () => { game.screen = 'menu'; });
}

// чемоданчик: на крышах квартала ещё лежит находка
function lootMark(x, y) {
  ctx.fillStyle = 'rgba(8,6,16,0.75)';
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(x - 9, y - 4, 18, 11);
  ctx.fillRect(x - 4, y - 8, 8, 2);
  ctx.fillRect(x - 4, y - 8, 2, 5);
  ctx.fillRect(x + 2, y - 8, 2, 5);
  ctx.fillStyle = '#14121a';
  ctx.fillRect(x - 9, y + 1, 18, 1.5);
  ctx.fillRect(x - 1.5, y - 1, 3, 5);
}

function slider(x, y, w, key, label) {
  const at = x + w * Settings[key];
  type(label, x - 24, y, 17, { weight: 500, align: 'right' });
  round(x, y - 2.5, w, 5, 2.5, 'rgba(120,120,128,0.42)');
  round(x, y - 2.5, Math.max(5, w * Settings[key]), 5, 2.5, TINT);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 6 * UI.scale;
  ctx.shadowOffsetY = 2 * UI.scale;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(at, y, 12, 0, 7); ctx.fill();
  ctx.restore();
  type(`${Math.round(Settings[key] * 100)}%`, x + w + 70, y, 15, { color: LABEL2, align: 'right' });
  game.sliders.push({ x, y, w, set: mx => {
    Settings[key] = Math.round(Math.max(0, Math.min(1, (mx - x) / w)) * 20) / 20;
    Sound.setVolume(key, Settings[key]);
  } });
}

function drawSettings() {
  menuBackdrop(performance.now() / 1000, 0);
  blurredStreet(0.5);
  title(tr('menuSettings'), 640, 66, 40);
  card(80, 114, 540, 500, 24);
  card(660, 114, 540, 500, 24);
  const head = (key, x, y) => type(tr(key), x, y, 13, { weight: 600, color: LABEL2 });

  head('graphics', 108, 142);
  segmented(108, 162, 484, 38, QUALITY.map((q, i) => ({ label: tr(q.name), on: GRAPHICS.every(k => Settings[k] === q[k]), action: () => setQuality(i) })), 'quality');
  GRAPHICS.forEach((k, i) => {
    if (i) hairline(108, 214 + i * 54, 484);
    switchRow(108, 214 + i * 54, 484, 54, tr(k), Settings[k], () => { Settings[k] = !Settings[k]; save(); });
  });
  hairline(108, 484, 484);
  type(tr('weather'), 108, 514, 17, { weight: 500 });
  button(412, 494, 180, 40, tr('weather_' + Settings.weather), () => {
    Settings.weather = WEATHERS[(WEATHERS.indexOf(Settings.weather) + 1) % WEATHERS.length];
    save();
  });
  hairline(108, 541, 484);
  type(tr('senseStyle'), 108, 568, 17, { weight: 500 });
  button(412, 548, 180, 40, tr('senseStyle_' + senseStyle()), () => {
    Settings.sense = SENSE_STYLES[(SENSE_STYLES.indexOf(senseStyle()) + 1) % SENSE_STYLES.length];
    save();
  });
  if (!FX.shader) type(tr('noWebgl'), 350, 602, 13.5, { color: '#ff9f0a', align: 'center', maxW: 484 });

  head('sound', 688, 142);
  slider(820, 186, 270, 'master', tr('volMaster'));
  slider(820, 236, 270, 'music', tr('volMusic'));
  slider(820, 286, 270, 'sfx', tr('volSfx'));
  type(tr('muteHint'), 688, 330, 13.5, { color: LABEL3, maxW: 484 });
  hairline(688, 358, 484);
  head('gameSection', 688, 388);
  type(tr('language'), 688, 424, 17, { weight: 500 });
  langButtons(688, 448, 154.6, 40);
  hairline(688, 508, 484);
  switchRow(688, 508, 484, 54, tr('unlockAll'), Settings.unlockAll, () => { Settings.unlockAll = !Settings.unlockAll; save(); });

  button(515, 626, 250, 50, tr('back'), () => { game.screen = game.back; });
}
