'use strict';
// Экраны между улицей и стеной: перед кварталом, оценка работы, квартал пройден, поимка, пауза.

// ---------- перед кварталом ----------
let briefTab = 0; // управление: 0 — улица, 1 — стена

function drawBrief() {
  const n = game.level, L = LEVELS[n], t = performance.now() / 1000, X = 64, W = 1152;
  const w = menuStreet(n);
  w.time = t;
  w.camera = Math.max(0, L.roofs[0][0] - 420 + Math.sin(t * 0.12) * 110);
  w.draw(FX.sctx, false);
  blurredStreet(0.5);

  UI.rise(0, () => {
    type(tr('briefOf', n + 1, LEVELS.length), X, 58, 15, { weight: 600, color: TINT });
    type(loc(L.name), X, 100, 46, { weight: 700, maxW: 780 });
    loc(L.story).split('\n').forEach((line, i) => type(line, X, 154 + i * 27, 18, { color: LABEL2, maxW: 790 }));
    if (game.best[n]) type(`★ ${game.best[n]}`, X + 790, 58, 15, { weight: 600, color: GOLD, align: 'right' });
  });
  UI.rise(1, () => framed(896, 40, 320, 168, 20, () => ctx.drawImage(FX.sctx.canvas, 200, 220, 838, 440, 896, 40, 320, 168)));

  const cw = (W - 32) / 3, cy = 232, ch = 312;
  UI.rise(2, () => briefWorks(L, X, cy, cw, ch));
  UI.rise(3, () => briefCrew(L, X + cw + 16, cy, cw, ch));
  UI.rise(4, () => briefKeys(X + (cw + 16) * 2, cy, cw, ch));
  UI.rise(5, () => briefTrials(n, X, 560, W, 60));
  UI.rise(6, () => {
    button(X, 646, 168, 50, tr('back'), () => { game.screen = 'menu'; });
    briefTips(L, 254, 671, 660);
    button(936, 646, 280, 50, tr('start'), beginStreet, true, { primary: true });
  });
}

const cardTitle = (str, x, y) => type(str, x + 20, y + 27, 13, { weight: 600, color: LABEL2 });

function briefWorks(L, x, y, w, h) {
  card(x, y, w, h);
  cardTitle(tr('briefWorks', L.spots.length), x, y);
  const step = Math.min(56, (h - 56) / L.spots.length);
  L.spots.forEach((s, i) => {
    const ry = y + 48 + i * step, mid = ry + step / 2;
    if (i) hairline(x + 62, ry, w - 82);
    // значок: цвета слоёв, как баллоны в ряд
    round(x + 20, mid - 15, 30, 30, 9, s.colors[0]);
    s.colors.slice(1).forEach((c, k) => round(x + 38 - k * 11, mid + 3, 14, 14, 7, c));
    type(s.kind === 'stencil' ? loc(s.name) : loc(s.words).replace('~', '').replace('|', ' '), x + 62, mid - 9, 16, { weight: 600, maxW: w - 82 });
    type(`${tr('kind_' + s.kind)} · ${tr(s.floor ? 'onRoof' : 'onStreet')}`, x + 62, mid + 11, 13, { color: LABEL2, maxW: w - 82 });
  });
}

// кто дежурит в квартале и чего от него ждать
function briefCrew(L, x, y, w, h) {
  card(x, y, w, h);
  cardTitle(tr('crew'), x, y);
  const kinds = [...new Set(L.guards.map(g => g.kind))];
  kinds.forEach((kind, i) => {
    const ry = y + 48 + i * 64, count = L.guards.filter(g => g.kind === kind).length;
    if (i) hairline(x + 74, ry, w - 94);
    ctx.save();
    round(x + 18, ry + 9, 44, 46, 12, 'rgba(255,255,255,0.1)');
    ctx.clip();
    ctx.translate(x + 38, ry + 80);
    ctx.scale(0.74, 0.74);
    World.prototype.drawPerson(ctx, 0, 0, { dir: 1, anim: performance.now() / 900, kind });
    ctx.restore();
    const nameW = type(tr('guard_' + kind), x + 74, ry + 16, 16, { weight: 600 });
    if (count > 1) type(`×${count}`, x + 82 + nameW, ry + 16, 14, { weight: 600, color: TINT });
    tr('about_' + kind).split('\n').forEach((line, k) => type(line, x + 74, ry + 35 + k * 16, 12.5, { color: LABEL2, maxW: w - 90 }));
  });
}

function briefKeys(x, y, w, h) {
  card(x, y, w, h);
  segmented(x + 16, y + 14, w - 32, 32, ['streetHead', 'wallHead'].map((k, i) => ({ label: tr(k), on: briefTab === i, action: () => { briefTab = i; } })), 'keys');
  const rows = tr(briefTab ? 'wallKeys' : 'streetKeys').split('\n'), step = (h - 62) / rows.length;
  rows.forEach((row, i) => {
    const [caps, about] = row.split('|'), mid = y + 54 + (i + 0.5) * step;
    if (i) hairline(x + 20, y + 54 + i * step, w - 40);
    let kx = x + 20;
    for (const c of caps.split(' ')) kx += keycap(c.replace('_', ' '), kx, mid) + 5;
    type(about, x + w - 20, mid, 14, { color: LABEL2, align: 'right', maxW: x + w - 32 - kx });
  });
}

// Испытания доступны в уже пройденном квартале.
function briefTrials(n, x, y, w, h) {
  card(x, y, w, h, 18);
  type(tr('trials'), x + 20, y + 22, 13, { weight: 600, color: LABEL2 });
  type(tr('trialsBonus'), x + 20, y + 41, 13, { color: GOLD });
  if (!game.best[n]) {
    type(tr('trialsLocked'), x + 190, y + h / 2, 15, { color: LABEL2, maxW: w - 210 });
    return;
  }
  const medals = game.medals[n] || {}, bw = (w - 180 - 12) / 4;
  TRIALS.forEach((t, i) => {
    const bx = x + 180 + i * bw, on = game.trials.has(t);
    button(bx, y + 11, bw - 10, h - 22, (medals[t] ? '★ ' : '') + tr('trial_' + t), () => { if (on) game.trials.delete(t); else game.trials.add(t); }, true, { selected: on });
  });
}

function briefTips(L, x, y, w) {
  const tips = L.loot?.some(l => !game.loot[l.kind]) ? [[tr('lootTip'), GOLD]] : [];
  if ((Settings.weather === 'auto' ? L.weather : Settings.weather) === 'snow') tips.push([tr('snowTip'), '#a9d0ff']);
  if (unlocked('perk', 'tips')) tips.push([`${tr('movement')} ${loc(MOVE_TIPS[game.level])}`, TINT]);
  tips.forEach(([tip, color], i) => {
    const ty = y + (i - (tips.length - 1) / 2) * 22;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x + 4, ty, 3.5, 0, 7); ctx.fill();
    type(tip, x + 16, ty, 13.5, { color: LABEL2, maxW: w - 16 });
  });
}

// ---------- оценка работы ----------
function drawResult() {
  const p = game.painting, r = game.result, X = 858, W = 358;
  game.world.draw(FX.sctx, false);
  blurredStreet(0.55);
  UI.rise(0, () => {
    type(tr('kind_' + p.kind) + (p.def.mult && p.def.mult !== 1 ? ` · ×${p.def.mult}` : ''), 64, 82, 15, { weight: 600, color: TINT });
    type(p.def.title, 64, 116, 34, { weight: 700, maxW: 490 });
  });
  UI.rise(1, () => {
    framed(64, 152, 768, 432, 22, () => {
      drawWork(p, 64, 152, 768, 432);
      if (game.review) drawFlaws(reviewMap(p, game.reviewLayer).canvas, 64, 152, 768, 432);
    });
    segmented(572, 96, 260, 36, [[false, 'reviewOff'], [true, 'reviewOn']].map(([on, k]) => ({ label: tr(k), on: !!game.review === on, action: () => { game.review = on; } })), 'review');
  });
  UI.rise(2, () => { if (game.review) reviewNotes(p); else resultNotes(p, r); });
  UI.rise(2, () => {
    card(X, 64, W, 592, 24);
    const pop = UI.enter(4, 0.5);
    gradeBadge(r.letter, X + W / 2, r.need ? 134 : 146, 50 * (0.6 + 0.4 * pop));
    type(tr('repGain', Math.round((r.redo ? r.redo.gain : r.score) * UI.enter(4, 0.9))), X + W / 2, r.need ? 212 : 232, 30, { weight: 700, align: 'center' });
    // чего не хватило до следующей буквы
    if (r.need) type(needText(r), X + W / 2, 246, 14, { align: 'center', weight: 500, color: GRADE_COLORS[r.letter], maxW: W - 40 });
    [tr('resCoverage', Math.floor(r.coverage * 100)), tr('resAccuracy', Math.floor(r.accuracy * 100)), tr('resDrips', r.dripCount, r.style),
      tr('resTime', Math.round(r.time), r.speed), tr(r.ghost ? 'resGhost' : 'resSeen')].forEach((row, i) => {
      const [name, value] = row.split(': '), ry = 272 + i * 48;
      hairline(X + 24, ry, W - 48);
      const vw = type(value.replace(/\s+/g, ' '), X + W - 24, ry + 24, 16, { weight: 600, align: 'right' });
      type(name, X + 24, ry + 24, 16, { color: LABEL2, maxW: W - 60 - vw });
    });
    button(X + 24, 530, W - 48, 48, tr('next'), afterResult, true, { primary: true });
    button(X + 24, 590, W - 48, 48, tr('keepPainting'), continuePainting);
  });
}

// под работой: что скажет бригада и как идёт серия
function resultNotes(p, r) {
  const rows = r.letter === 'C' || r.letter === 'S' ? tr('crewNote' + r.letter).split('\n') : [], n = streak();
  if (r.redo) rows.unshift(r.redo.from === r.letter ? tr('reworkMore') : tr('reworkUp', r.redo.from, r.letter));
  if (r.letter === 'S' && n >= STREAK - 1) rows.push(n >= STREAK ? tr('streakOn', n) : tr('streakNear'));
  rows.forEach((line, i) => type(line, 448, 612 + i * 24, 16, { align: 'center', weight: line === rows[rows.length - 1] && n >= STREAK ? 700 : 500, color: GRADE_COLORS[r.letter], maxW: 760 }));
}

// Разбор: те же клетки, по которым поставлена оценка.
const review = { canvas: null, layer: null, style: '', version: -1, found: null };
function reviewMap(p, k) {
  const layer = p.layers[k], style = senseStyle();
  if (review.layer !== layer || review.style !== style || review.version !== p.version) {
    const found = p.flaws(layer, true);
    Object.assign(review, { layer, style, version: p.version, found, canvas: flawCanvas(found.map, review.canvas || undefined), ...p.measure(layer) });
  }
  return review;
}
function reviewNotes(p) {
  const v = reviewMap(p, game.reviewLayer), f = v.found, many = p.layers.length > 1;
  if (many) segmented(64, 600, 768, 32, p.layers.map((l, k) => ({ label: layerName(p, k), on: game.reviewLayer === k, action: () => { game.reviewLayer = k; } })), 'layers');
  const y = many ? 654 : 616;
  if (!(f.empty + f.thin + f.spill)) {
    const all = p.layers.every(l => { const m = p.measure(l); return m.coverage === 1 && m.accuracy === 1; });
    type(tr(all ? 'flawPerfect' : 'flawClean'), 448, y, 16, { weight: 600, align: 'center', color: GREEN, maxW: 760 });
    return;
  }
  // проценты сходятся с карточкой: пусто + мало = 100 − закрашено, мимо = 100 − точность
  const gaps = 100 - Math.floor(v.coverage * 100), thin = Math.min(gaps, Math.round(f.thin / p.layers[game.reviewLayer].targetCount * 100));
  const parts = [['empty', gaps - thin, f.empty], ['thin', thin, f.thin], ['spill', 100 - Math.floor(v.accuracy * 100), f.spill]].filter(q => q[2]);
  const label = ([kind, value]) => `${tr('flaw' + kind[0].toUpperCase() + kind.slice(1))} ${value || '<1'}%`;
  ctx.font = `500 14px ${FONT}`;
  let x = 448 - (parts.reduce((a, q) => a + 20 + ctx.measureText(label(q)).width + 28, 0) - 28) / 2;
  for (const q of parts) x += flawKey(q[0], label(q), x, y) + 28;
}

// ---------- квартал пройден ----------
function drawDone() {
  const w = game.world, final = game.level === LEVELS.length - 1, sum = game.summary;
  w.draw(FX.sctx, false);
  blurredStreet(0.46);
  UI.rise(0, () => {
    Designs.drawFox(ctx, 640, 52, 66);
    type(tr(final ? 'final' : 'levelDone'), 640, 124, 46, { weight: 700, align: 'center' });
    tr(final ? 'finalText' : 'doneText').split('\n').forEach((line, i) => type(line, 640, 164 + i * 25, 18, { color: LABEL2, align: 'center', maxW: 1100 }));
  });

  // все работы квартала
  const works = w.spots, gap = 18, tw = Math.min(262, (1152 - gap * (works.length - 1)) / works.length), th = tw * 9 / 16;
  const x0 = 640 - (works.length * (tw + gap) - gap) / 2, top = 222 + (148 - th) / 2;
  works.forEach((s, i) => UI.rise(1 + i, () => {
    const x = x0 + i * (tw + gap);
    framed(x, top, tw, th, 16, () => drawWork(s.painting, x, top, tw, th));
    gradeBadge(s.letter, x + tw - 8, top + 8, 15);
    type(s.title, x + tw / 2, top + th + 20, 14, { weight: 500, align: 'center', color: LABEL2, maxW: tw });
  }));

  // цифры
  const count = UI.enter(6, 1), record = sum.before && game.levelRep > sum.before;
  const tiles = [
    [tr('sumRep'), String(Math.round(game.levelRep * count)), record ? tr('sumRecord') : ''],
    [tr('sumTime'), clock(sum.time * count)],
    [tr('sumDrips'), String(Math.round(works.reduce((a, s) => a + s.painting.dripCount, 0) * count))],
    [tr('sumBest'), String(game.best[game.level])],
  ];
  UI.rise(5, () => {
    card(64, 416, 1152, 92, 22);
    tiles.forEach(([name, value, note], i) => {
      const cx = 64 + (i + 0.5) * 288;
      if (i) { ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(64 + i * 288, 436, 1, 52); }
      type(value, cx, 450, 30, { weight: 700, align: 'center', color: note ? GOLD : LABEL });
      type(note || name, cx, 482, 13.5, { align: 'center', color: note ? GOLD : LABEL2 });
    });
  });
  UI.rise(6, () => doneTrials(w, 538));
  UI.rise(6, () => drawRepNews(914, 16));

  UI.rise(7, () => {
    button(324, 584, 308, 52, tr('stay'), () => { game.screen = 'street'; });
    button(648, 584, 308, 52, tr(final ? 'toMenuEnter' : 'next'), nextLevel, true, { primary: true });
    if (!final) type(tr('sumNext', `${game.level + 2}. ${loc(LEVELS[game.level + 1].name)}`), 640, 664, 14, { align: 'center', color: LABEL2 });
  });
}

// итог испытаний, а после первого прохождения — подсказка, что они открылись
function doneTrials(w, y) {
  if (!w.trials.size) {
    if (!game.summary.before) type(tr('trialsOpen'), 640, y + 6, 15, { align: 'center', color: LABEL2, maxW: 1100 });
    return;
  }
  const list = [...w.trials].map(t => {
    const won = game.won.includes(t), label = tr('trial_' + t) + (won ? `  +${TRIAL_REP}` : '');
    ctx.font = `600 14px ${FONT}`;
    return { won, label, w: ctx.measureText(label).width + 52 };
  });
  let x = 640 - (list.reduce((a, c) => a + c.w + 10, 0) - 10) / 2;
  for (const c of list) {
    round(x, y - 11, c.w, 34, 17, c.won ? 'rgba(48,209,88,0.22)' : 'rgba(255,255,255,0.09)');
    if (c.won) check(x + 21, y + 6, 6, GREEN);
    else type('✕', x + 21, y + 6, 14, { weight: 700, align: 'center', color: RED });
    type(c.label, x + 36, y + 6.5, 14, { weight: 600, color: c.won ? LABEL : LABEL2 });
    x += c.w + 10;
  }
}

// ---------- диалоги: поимка и пауза ----------
function dialog(head, message, h) {
  const x = 440, y = 360 - h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 50 * UI.scale;
  round(x, y, 400, h, 26, '#24222e');
  ctx.restore();
  card(x, y, 400, h, 26);
  type(head, 640, y + 50, 30, { weight: 700, align: 'center', maxW: 350 });
  if (message) type(message, 640, y + 88, 16, { align: 'center', color: LABEL2, maxW: 352 });
  return y;
}

function drawBusted() {
  game.world.draw(FX.sctx, false);
  blurredStreet(0.45);
  UI.rise(0, () => {
    const y = dialog(tr('busted'), tr(game.world.completed ? 'bustedSaved' : 'bustedRetry'), 256);
    button(464, y + 122, 352, 50, tr('again'), beginStreet, true, { primary: true });
    button(464, y + 184, 352, 50, tr('toMenuEsc'), () => { game.screen = 'menu'; });
  });
}

function drawPause() {
  blurredStreet(0.4);
  const y = dialog(tr('pause'), '', 288);
  button(464, y + 90, 352, 50, tr('pauseGo'), () => { game.paused = false; }, true, { primary: true });
  button(464, y + 152, 352, 50, tr('pauseSettings'), () => openSettings('street'));
  button(464, y + 214, 352, 50, tr('pauseMenu'), leaveStreet);
}
