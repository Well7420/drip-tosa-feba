'use strict';
// Оформление интерфейса: шрифт, матовые карточки, кнопки, переключатели, клавиши, размытый фон.
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI Variable Display", "Segoe UI", Roboto, Arial, sans-serif';
const TINT = '#1fd6c1', ON_TINT = '#04231f';       // акцент один — цвет лисёнка
const LABEL = '#ffffff', LABEL2 = 'rgba(235,235,245,0.68)', LABEL3 = 'rgba(235,235,245,0.42)';
const GOLD = '#ffd60a', RED = '#ff453a', GREEN = '#30d158';

const UI = {
  scale: 1,                 // во сколько раз холст плотнее, чем 1280×720
  dt: 0,
  tap: { x: -1, y: -1, t: 0 }, // последняя нажатая кнопка: она чуть «проминается»
  shown: '', since: 0,      // какой экран открыт и с какого момента
  values: new Map(),

  // Холст подстраивается под реальные пиксели экрана, иначе текст размыт.
  fit() {
    const k = Math.max(1, Math.min(2, cv.getBoundingClientRect().width * (window.devicePixelRatio || 1) / 1280));
    const w = Math.round(1280 * k), h = Math.round(720 * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    UI.scale = w / 1280;
    ctx.setTransform(UI.scale, 0, 0, UI.scale, 0, 0);
  },

  tick(dt, now) {
    UI.dt = dt;
    if (UI.shown === game.screen) return;
    UI.shown = game.screen;
    UI.since = now;
    UI.values.clear();
  },

  // плавно ведёт значение к цели; key — чьё это значение
  ease(key, goal, speed = 16) {
    const was = UI.values.has(key) ? UI.values.get(key) : goal;
    const v = Math.abs(goal - was) < 0.002 ? goal : was + (goal - was) * (1 - Math.exp(-UI.dt * speed));
    UI.values.set(key, v);
    return v;
  },

  // появление экрана: 0 → 1; части входят по очереди
  enter(order = 0, length = 0.45) {
    const t = Math.max(0, Math.min(1, ((performance.now() - UI.since) / 1000 - order * 0.07) / length));
    return 1 - (1 - t) ** 3;
  },
  // рисует кусок экрана с проявлением и лёгким подъёмом
  rise(order, draw) {
    const e = UI.enter(order);
    ctx.save();
    ctx.globalAlpha *= e;
    ctx.translate(0, (1 - e) * 16);
    draw();
    ctx.restore();
  },
};

const over = (x, y, w, h) => mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;

function round(x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

// Строка: o = { color, weight, align, maxW }. Не влезает — шрифт уменьшается. Возвращает ширину.
function type(str, x, y, size, o = {}) {
  const font = s => `${o.weight || 400} ${s}px ${FONT}`;
  ctx.font = font(size);
  let w = ctx.measureText(str).width;
  if (o.maxW && w > o.maxW) { ctx.font = font(size * o.maxW / w); w = o.maxW; }
  ctx.fillStyle = o.color || LABEL;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  return w;
}

// матовая карточка поверх размытого фона
function card(x, y, w, h, r = 20) {
  round(x, y, w, h, r, 'rgba(38,36,50,0.58)');
  ctx.save();
  round(x + 0.5, y + 0.5, w - 1, h - 1, r);
  const edge = ctx.createLinearGradient(0, y, 0, y + h);
  edge.addColorStop(0, 'rgba(255,255,255,0.2)');
  edge.addColorStop(1, 'rgba(255,255,255,0.06)');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
function hairline(x, y, w) {
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(x, y, w, 1);
}

// Клавиша. Возвращает ширину, чтобы можно было ставить их в ряд.
function keycap(label, x, y, o = {}) {
  const size = o.size || 12.5, h = size + 10;
  ctx.font = `600 ${size}px ${FONT}`;
  const w = Math.max(h, ctx.measureText(label).width + 14);
  if (o.measure) return w;
  round(x, y - h / 2, w, h, 6, o.dark ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.15)');
  if (!o.dark) { round(x, y + h / 2 - 1.5, w, 1.5, 1, 'rgba(0,0,0,0.25)'); }
  type(label, x + w / 2, y + 0.5, size, { weight: 600, align: 'center', color: o.color || (o.dark ? ON_TINT : '#fff') });
  return w;
}

function check(x, y, r, color, lineWidth = 2.4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.25, y + r * 0.75); ctx.lineTo(x + r, y - r * 0.7); ctx.stroke();
  ctx.lineCap = 'butt';
}

// Кнопка. Клавиша в скобках на конце подписи — «Дальше (Enter)» — рисуется отдельным значком.
// o.primary — главное действие экрана, o.selected — выбранный вариант.
function button(x, y, w, h, label, action, enabled = true, o = {}) {
  const key = `${game.screen}|b|${Math.round(x)}|${Math.round(y)}`;
  const e = UI.ease(key, enabled && over(x, y, w, h) ? 1 : 0);
  const age = (performance.now() - UI.tap.t) / 180, press = UI.tap.x === x && UI.tap.y === y && age < 1 ? 1 - 0.04 * Math.sin(age * Math.PI) : 1;
  const primary = o.primary && enabled, r = o.r ?? Math.min(14, h * 0.32);
  ctx.save();
  if (press !== 1) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(press, press); ctx.translate(-x - w / 2, -y - h / 2); }
  if (primary) {
    round(x, y, w, h, r, TINT);
    round(x, y, w, h, r, `rgba(255,255,255,${0.22 * e})`);
  } else {
    round(x, y, w, h, r, 'rgba(30,28,40,0.55)'); // подложка: кнопка читается и на пёстром фоне
    round(x, y, w, h, r, enabled ? `rgba(255,255,255,${0.13 + 0.1 * e})` : 'rgba(255,255,255,0.05)');
  }
  if (o.selected) {
    round(x + 1, y + 1, w - 2, h - 2, r - 1);
    ctx.strokeStyle = TINT;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  if (label) {
    const [, name, cap] = label.match(/^(.+?)\s*\(([^()]{1,9})\)$/) || [0, label, ''];
    const color = !enabled ? LABEL3 : primary ? ON_TINT : LABEL, size = Math.min(17, h * 0.42);
    const capW = cap ? keycap(cap, 0, 0, { measure: true, size: 12 }) + 10 : 0;
    ctx.font = `${primary ? 700 : 600} ${size}px ${FONT}`;
    const nameW = Math.min(ctx.measureText(name).width, w - 24 - capW), left = x + (w - nameW - capW) / 2;
    type(name, left, y + h / 2 + 0.5, size, { weight: primary ? 700 : 600, color, maxW: w - 24 - capW });
    if (cap) { ctx.globalAlpha *= enabled ? 0.85 : 0.4; keycap(cap, left + nameW + 10, y + h / 2, { dark: primary, size: 12 }); }
  }
  ctx.restore();
  if (enabled) game.buttons.push({ x, y, w, h, action });
}

// Ряд вариантов с ползущей подсветкой: items = [{ label, on, action }]
function segmented(x, y, w, h, items, id) {
  round(x, y, w, h, h * 0.3, 'rgba(118,118,128,0.34)');
  const s = (w - 4) / items.length, at = items.findIndex(i => i.on);
  if (at >= 0) {
    const pos = UI.ease(`${game.screen}|s|${id}`, at);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6 * UI.scale;
    ctx.shadowOffsetY = 2 * UI.scale;
    round(x + 2 + pos * s, y + 2, s, h - 4, h * 0.26, '#6c6a78');
    ctx.restore();
  }
  items.forEach((item, i) => {
    const bx = x + 2 + i * s, hot = over(bx, y, s, h);
    type(item.label, bx + s / 2, y + h / 2 + 0.5, Math.min(15, h * 0.42), { weight: item.on ? 600 : 500, align: 'center', color: item.on || hot ? LABEL : LABEL2, maxW: s - 14 });
    game.buttons.push({ x: bx, y, w: s, h, action: item.action });
  });
}

// строка с выключателем: нажимается целиком
function switchRow(x, y, w, h, label, on, action) {
  type(label, x, y + h / 2, 17, { weight: 500, maxW: w - 70 });
  const sx = x + w - 50, sy = y + h / 2 - 15, e = UI.ease(`${game.screen}|t|${x}|${y}`, on ? 1 : 0, 18);
  round(sx, sy, 50, 30, 15, 'rgba(120,120,128,0.42)');
  ctx.save();
  ctx.globalAlpha *= e;
  round(sx, sy, 50, 30, 15, GREEN);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 5 * UI.scale;
  ctx.shadowOffsetY = 2 * UI.scale;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(sx + 15 + 20 * e, sy + 15, 13, 0, 7); ctx.fill();
  ctx.restore();
  game.buttons.push({ x, y, w, h, action });
}

// Размытая улица под экраном. Берёт кадр, который уже нарисован в FX.sctx.
const soft = document.createElement('canvas');
soft.width = 320;
soft.height = 180;
const softCtx = soft.getContext('2d');
function blurredStreet(shade = 0.5) {
  softCtx.filter = 'blur(5px) saturate(1.5)';
  softCtx.drawImage(FX.sctx.canvas, -8, -5, 336, 190); // с запасом, чтобы края не темнели
  softCtx.filter = 'none';
  ctx.drawImage(soft, 0, 0, 1280, 720);
  const veil = ctx.createLinearGradient(0, 0, 0, 720);
  veil.addColorStop(0, `rgba(12,10,22,${shade})`);
  veil.addColorStop(1, `rgba(12,10,22,${Math.min(1, shade + 0.22)})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 1280, 720);
}

// картинка в скруглённой рамке: draw рисует содержимое
function framed(x, y, w, h, r, draw) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22 * UI.scale;
  ctx.shadowOffsetY = 8 * UI.scale;
  round(x, y, w, h, r, '#2a2735');
  ctx.restore();
  ctx.save();
  round(x, y, w, h, r);
  ctx.clip();
  draw();
  ctx.restore();
  round(x + 0.5, y + 0.5, w - 1, h - 1, r);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
// работа на стене, вписанная в прямоугольник
function drawWork(painting, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / WALL_W, h / WALL_H);
  drawWall(ctx, 0, 0);
  painting.paintOn(ctx, 0, 0, WALL_W, WALL_H, performance.now() / 1000);
  ctx.restore();
}

const GRADE_COLORS = { S: GOLD, A: GREEN, B: '#64d2ff', C: '#ff9f0a' };
function gradeBadge(letter, x, y, r) {
  if (!GRADE_COLORS[letter]) return;
  ctx.fillStyle = GRADE_COLORS[letter];
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  type(letter, x, y + r * 0.06, r * 1.15, { weight: 800, align: 'center', color: '#17141f' });
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
