'use strict';
// Репутация движения ТОСА ФЕБА: что она открывает, гардероб героя и подписи под работами.
// Репутация — сумма лучших результатов кварталов (та же, что в меню): повторами её не накрутить.

// type: jacket — куртка, ink — краска (id — номер в PALETTE), sign — подпись, perk — помощь движения
const REP_TIERS = [
  { at: 1200, type: 'jacket', id: 'crimson' },
  { at: 2500, type: 'perk', id: 'tips' },
  { at: 4500, type: 'ink', id: 11 },
  { at: 7000, type: 'sign', id: 'fox' },
  { at: 10000, type: 'jacket', id: 'violet' },
  { at: 13500, type: 'ink', id: 12 },
  { at: 17500, type: 'sign', id: 'crown' },
  { at: 22000, type: 'perk', id: 'lookout' },
  { at: 27000, type: 'jacket', id: 'gold' },
  { at: 33000, type: 'ink', id: 13 },
  { at: 40000, type: 'sign', id: 'full' },
];
const FREE = { jacket: 'fox', sign: 'none' };  // что надето у новичка
const JACKET_IDS = ['fox', 'crimson', 'violet', 'gold'];
const SIGN_IDS = ['none', 'name', 'fox', 'crown', 'full'];

const totalRep = () => Object.values(game.best).reduce((a, v) => a + v, 0);
const tierOf = (type, id) => REP_TIERS.find(t => t.type === type && t.id === id);
// то, чего нет в таблице, доступно сразу
const unlocked = (type, id) => totalRep() >= (tierOf(type, id)?.at || 0);
// выбранное в гардеробе; закрытое (например, после сброса прогресса) не надевается
function worn(kind) {
  const id = Settings[kind];
  return id && unlocked(kind, id) ? id : FREE[kind];
}
const tierName = t => tr(t.type === 'ink' ? 'ink_' + t.id : `${t.type}_${t.id}`);
const tierLabel = t => `${tr('type_' + t.type)}: ${tierName(t)}`;

// ---------- подписи ----------
const SIGN_W = 260, SIGN_H = 120;
const signCache = new Map();
function signArt(style) {
  const key = style + Settings.lang;
  if (signCache.has(key)) return signCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = SIGN_W;
  cv.height = SIGN_H;
  const c = cv.getContext('2d');
  c.lineJoin = c.lineCap = 'round';
  const word = (str, x, y, size, color, room = SIGN_W - 24) => {
    c.save();
    c.translate(x, y);
    c.rotate(-0.08);
    c.font = `italic 900 ${size}px "Arial Black", Impact, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 7;
    c.strokeStyle = '#14121a';
    c.strokeText(str, 0, 0, room);
    c.fillStyle = color;
    c.fillText(str, 0, 0, room);
    c.restore();
  };
  const line = (pts, color, width) => {
    for (const [w, col] of [[width + 5, '#14121a'], [width, color]]) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
      c.stroke();
    }
  };
  const crown = (x, y) => line([[x - 24, y], [x - 28, y - 26], [x - 11, y - 12], [x, y - 32], [x + 11, y - 12], [x + 28, y - 26], [x + 24, y], [x - 24, y]], '#ffd60a', 4);
  const name = tr('signName'), crew = tr('signCrew');
  if (style === 'name') {
    word(name, 130, 74, 44, '#f4f4f0');
    line([[52, 106], [214, 92]], '#f4f4f0', 4);
  } else if (style === 'fox') {
    Designs.drawFox(c, 62, 70, 76);
    word(name, 172, 76, 40, '#7ffff0', 150);
  } else if (style === 'crown') {
    crown(130, 46);
    word(name, 130, 80, 46, '#ffd60a');
    line([[46, 110], [214, 98], [198, 86]], '#ffd60a', 4);
  } else if (style === 'full') {
    crown(62, 38);
    Designs.drawFox(c, 62, 80, 70);
    word(crew, 174, 80, 32, '#ffd60a', 150);
    line([[104, 108], [244, 98]], '#1fd6c1', 4);
  }
  signCache.set(key, cv);
  return cv;
}

// ---------- гардероб ----------
function drawWardrobe() {
  const t = performance.now() / 1000, rep = totalRep();
  menuBackdrop(t, 0);
  blurredStreet(0.5);
  title(tr('menuWardrobe'), 640, 66, 40);
  card(80, 114, 540, 500, 24);
  card(660, 114, 540, 500, 24);

  const next = REP_TIERS.find(t => t.at > rep), prev = [...REP_TIERS].reverse().find(t => t.at <= rep)?.at || 0;
  type(tr('statRep', rep), 108, 146, 24, { weight: 700 });
  type(next ? tr('repNext', next.at - rep) : tr('repMax'), 592, 146, 14, { align: 'right', color: LABEL2, maxW: 280 });
  round(108, 166, 484, 8, 4, 'rgba(120,120,128,0.4)');
  round(108, 166, Math.max(8, 484 * (next ? (rep - prev) / (next.at - prev) : 1)), 8, 4, TINT);
  REP_TIERS.forEach((tier, i) => {
    const y = 198 + i * 37, got = rep >= tier.at;
    if (i) hairline(108, y - 18, 484);
    if (got) check(116, y, 6, GREEN);
    else { ctx.fillStyle = LABEL3; ctx.beginPath(); ctx.arc(116, y, 3, 0, 7); ctx.fill(); }
    type(tierLabel(tier), 136, y, 15, { weight: got ? 600 : 400, color: got ? LABEL : LABEL2, maxW: 370 });
    type(String(tier.at), 592, y, 14, { align: 'right', color: got ? GOLD : LABEL3 });
  });

  const head = (key, y) => type(tr(key), 688, y, 13, { weight: 600, color: LABEL2 });
  const pickRow = (kind, ids, x, y, w) => ids.forEach((id, i) => {
    const open = unlocked(kind, id), bx = x + i * (w + 8);
    button(bx, y, w, 36, open ? tr(`${kind}_${id}`) : `🔒 ${tierOf(kind, id).at}`, () => { Settings[kind] = id; save(); }, open, { selected: worn(kind) === id });
  });

  head('jacketHead', 142);
  round(688, 158, 484, 150, 16, 'rgba(10,8,18,0.5)');
  Hero.draw(ctx, { x: 930, y: 300, dir: -1, anim: 0, t, scale: 1.3, canColor: game.canColor });
  pickRow('jacket', JACKET_IDS, 688, 318, 115);

  head('signHead', 384);
  round(688, 400, 484, 108, 16, '#77737c');
  if (worn('sign') !== 'none') ctx.drawImage(signArt(worn('sign')), 930 - SIGN_W * 0.45, 454 - SIGN_H * 0.45, SIGN_W * 0.9, SIGN_H * 0.9);
  pickRow('sign', SIGN_IDS, 688, 518, 90.4);

  head('inkHead', 576);
  PALETTE.forEach((color, i) => {
    if (RARE[i] && !game.loot[RARE[i]]) return;
    const tier = tierOf('ink', i), open = unlocked('ink', i);
    if (!tier) return;
    const x = 860 + (i - 11) * 52;
    ctx.globalAlpha = open ? 1 : 0.25;
    round(x, 560, 40, 32, 10, color);
    ctx.globalAlpha = 1;
    if (!open) type('🔒', x + 20, 576, 14, { align: 'center' });
  });

  button(515, 634, 250, 46, tr('back'), () => { game.screen = 'menu'; });
}

// «Репутация растёт» на экране пройденного квартала
function drawRepNews(x, y) {
  if (!game.repNews.length) return;
  const rows = game.repNews.slice(-3), w = 350, h = 48 + rows.length * 21;
  card(x, y, w, h, 16);
  type(tr('repGrows'), x + 16, y + 23, 15, { weight: 700, color: GOLD, maxW: w - 32 });
  rows.forEach((t, i) => type(tierLabel(t), x + 16, y + 49 + i * 21, 13.5, { color: LABEL2, maxW: w - 32 }));
}

// ---------- выбор риска на стене ----------
const QUICK_MULT = 0.5, BIG_MULT = 1.8;

// Два варианта для стены: поскромнее и побольше. Один из них — тот, что задуман кварталом.
function wallOptions(spot) {
  const base = { ...localizeSpot(spot.source), mult: 1 };
  const cached = (kind, lines) => {
    const key = kind + lines.join('|');
    if (!designCache.has(key)) designCache.set(key, Designs[kind](...lines));
    return designCache.get(key);
  };
  if (base.kind === 'tag') {
    const raw = loc(spot.source.words), color = base.colors[0];
    return [base, { ...base, kind: 'piece', mult: BIG_MULT, design: cached('piece', raw.split(/[|~]/)), colors: [color, color === '#f4f4f0' ? '#14121a' : '#f4f4f0'] }];
  }
  // для тега берём одно короткое слово: длинная надпись в одну строку слипается
  const phrase = spot.source.words ? loc(spot.source.words).replace(/~/g, '') : tr('signName');
  const word = phrase.split(/[| ]/).map(w => w.replace(/[^\p{L}]/gu, '')).find(w => w.length >= 3) || tr('signName');
  return [{ ...base, kind: 'tag', mult: QUICK_MULT, title: word, design: cached('tag', [word]), colors: [base.colors[0]] }, base];
}

// Выбранный вариант встаёт на стену; серое пятно бригады остаётся под ним.
function chooseWall(i) {
  const { spot, options } = game.choice, old = spot.painting;
  Object.assign(spot, options[i], { x: spot.x, floor: spot.floor, sketch: null });
  spot.painting = new Painting(spot);
  spot.painting.ctx.drawImage(old.canvas, 0, 0);
  game.choice = null;
  openPainting(spot.painting);
}

function cancelChoice() {
  game.choice = null;
  game.screen = 'street';
}

function drawChoose() {
  const { options } = game.choice;
  game.world.draw(FX.sctx, false);
  blurredStreet(0.55);
  title(tr('chooseHead'), 640, 120, 38);
  type(tr('chooseHint'), 640, 164, 16, { align: 'center', color: LABEL2, maxW: 900 });
  options.forEach((o, i) => {
    const x = 240 + i * 420, y = 210, w = 380;
    card(x, y, w, 340, 24);
    type(tr(i ? 'chooseBig' : 'chooseSmall'), x + w / 2, y + 32, 14, { align: 'center', weight: 600, color: i ? GOLD : TINT });
    type(`${tr('kind_' + o.kind)} «${o.title}»`, x + w / 2, y + 62, 22, { align: 'center', weight: 700, maxW: w - 40 });
    framed(x + 30, y + 90, 320, 180, 14, () => {
      ctx.save();
      ctx.translate(x + 30, y + 90);
      ctx.scale(320 / WALL_W, 180 / WALL_H);
      drawWall(ctx, 0, 0);
      const s = { ...o, mono: game.world.trials.has('mono'), sketch: null };
      ctx.drawImage(o.thumb ||= World.prototype.thumb(s), 0, 0, WALL_W, WALL_H);
      ctx.restore();
    });
    type(tr('chooseMult', o.mult), x + w / 2, y + 290, 15, { align: 'center', color: LABEL2 });
    button(x + 30, y + 304, 320, 30, `${tr('choosePick')} (${i + 1})`, () => chooseWall(i), true, { primary: !i });
  });
  button(515, 580, 250, 46, tr('back'), cancelChoice);
}
