'use strict';
// Фотоальбом: снимки всех сданных работ с датой и кварталом. Хранится отдельно от прогресса.
const Album = (() => {
  const KEY = 'podtek-album', MAX = 48, COLS = 4, PER_PAGE = 8;
  const INK = '#2a2733', PALE = '#6b6675';
  const STAMP = { S: '#d81e4e', A: '#1d8a3a', B: '#1c6fb8', C: '#c25e10' };
  let list = load(), page = 0, opened = -1; // opened — номер увеличенного снимка
  const images = new Map(); // запись → { src, im }, чтобы не декодировать снимок каждый кадр
  const lift = new WeakMap(); // насколько карточка приподнята под курсором, 0..1

  function load() {
    try {
      const all = JSON.parse(localStorage.getItem(KEY) || '[]');
      return all.filter(e => e && typeof e.img === 'string' && e.img.startsWith('data:image/')).slice(0, MAX)
        .map(e => ({ ...e, title: String(e.title ?? ''), letter: STAMP[e.letter] ? e.letter : '', date: Number(e.date) || 0, streak: Number(e.streak) || 0 }));
    } catch (e) { return []; }
  }

  // не хватило места — выбрасываем самые старые; если хранилища нет совсем, снимки живут до перезагрузки
  function store() {
    for (let n = list.length; n > 0; n--) {
      try {
        localStorage.setItem(KEY, JSON.stringify(list.slice(0, n)));
        list.length = n;
        return;
      } catch (e) { /* пробуем без последнего */ }
    }
  }

  function snap(painting) {
    const out = document.createElement('canvas');
    out.width = 640;
    out.height = 360;
    const c = out.getContext('2d');
    c.scale(640 / WALL_W, 640 / WALL_W);
    drawWall(c, 0, 0);
    painting.paintOn(c, 0, 0, WALL_W, WALL_H);
    return out.toDataURL('image/jpeg', 0.8);
  }

  function shoot(painting, place, letter) {
    try {
      const entry = { img: snap(painting), title: painting.def.title || '', kind: painting.kind, place, letter: letter || '', date: Date.now(), work: painting.work };
      list.unshift(entry);
      for (const old of list.splice(MAX)) images.delete(old);
      painting.photo = entry;
      store();
    } catch (e) { /* без снимка игра продолжается */ }
  }

  // letter — новая оценка после доработки
  function refresh(painting, letter = painting?.photo?.letter) {
    const entry = painting?.photo;
    if (!entry || !list.includes(entry)) return;
    try {
      const img = snap(painting);
      if (img === entry.img && letter === entry.letter) return;
      entry.img = img;
      entry.letter = letter;
      store();
    } catch (e) { /* останется прежний снимок */ }
  }

  // Серия S: снимкам этих работ — золотая рамка с длиной серии. Полученная рамка остаётся навсегда.
  function award(works, n) {
    let changed = false;
    for (const e of list) if (works.has(e.work) && (e.streak || 0) < n) { e.streak = n; changed = true; }
    if (changed) store();
  }

  function picture(entry) {
    let p = images.get(entry);
    if (!p || p.src !== entry.img) {
      p = { src: entry.img, im: new Image() };
      p.im.src = entry.img;
      images.set(entry, p);
    }
    return p.im.complete && p.im.naturalWidth ? p.im : null;
  }

  const pages = () => Math.max(1, Math.ceil(list.length / PER_PAGE));
  const placeName = e => e.place === 'stroll' ? tr('albumStroll') : e.place === 'free' ? tr('albumFree') : LEVELS[e.place] ? loc(LEVELS[e.place].name) : '';
  const dateText = e => new Date(e.date).toLocaleDateString(Settings.lang);

  function open() {
    page = 0;
    opened = -1;
  }

  function turn(step) {
    page = Math.max(0, Math.min(pages() - 1, page + step));
  }

  // соседний снимок; страница под ним перелистывается следом
  function flip(step) {
    opened = Math.max(0, Math.min(list.length - 1, opened + step));
    page = Math.floor(opened / PER_PAGE);
  }

  function key(code) {
    if (code === 'Escape') {
      if (opened >= 0) opened = -1;
      else game.screen = 'menu';
    }
    const step = code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0;
    if (step) (opened >= 0 ? flip : turn)(step);
  }

  // оценка оттиском: двойное кольцо чуть набок
  function stamp(letter, x, y, r) {
    if (!STAMP[letter]) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.22);
    ctx.globalAlpha *= 0.82;
    ctx.strokeStyle = STAMP[letter];
    ctx.lineWidth = r * 0.12;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.stroke();
    title(letter, 0, r * 0.04, r * 1.05, STAMP[letter]);
    ctx.restore();
  }

  // Рамка серии: золотая бумага с бликом, тонкая кайма и ленточка вместо скотча.
  function goldPaper(w, h) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    [[0, '#ffe9a0'], [0.28, '#f3bd3a'], [0.45, '#fff3c4'], [0.6, '#eab02c'], [1, '#ffdf7e']].forEach(([at, c]) => g.addColorStop(at, c));
    ctx.fillStyle = g;
  }
  function goldTrim(w, h, k) {
    ctx.strokeStyle = 'rgba(110,66,0,0.55)';
    ctx.lineWidth = 1.5 * k;
    ctx.strokeRect(4 * k, 4 * k, w - 8 * k, h - 8 * k);
  }
  function ribbon(n, w, pad, k) {
    const label = `★ ${tr('streakFrame', n)}`;
    ctx.font = `700 ${13 * k}px ${FONT}`;
    const rw = ctx.measureText(label).width + 22 * k, x = (w - rw) / 2, y = -9 * k, h = 24 * k;
    ctx.fillStyle = '#8f1238';
    for (const s of [-1, 1]) { // хвостики
      const e = s < 0 ? x : x + rw;
      ctx.beginPath(); ctx.moveTo(e - s * 6 * k, y + 5 * k); ctx.lineTo(e + s * 14 * k, y + 5 * k); ctx.lineTo(e + s * 7 * k, y + 5 * k + h / 2); ctx.lineTo(e + s * 14 * k, y + 5 * k + h); ctx.lineTo(e - s * 6 * k, y + 5 * k + h); ctx.fill();
    }
    ctx.fillStyle = '#d81e4e';
    ctx.fillRect(x, y, rw, h);
    type(label, w / 2, y + h / 2 + 0.5, 13 * k, { weight: 700, align: 'center' });
  }

  // Полароид с центром в (x, y): w — ширина рамки, foot — высота подписи.
  function polaroid(entry, x, y, w, pad, foot, angle, scale) {
    const pw = w - pad * 2, ph = pw * 9 / 16, h = pad + ph + foot, k = foot / 72;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18 * UI.scale;
    ctx.shadowOffsetY = 8 * UI.scale;
    ctx.fillStyle = '#f3f0e6';
    if (entry.streak) goldPaper(w, h);
    ctx.fillRect(0, 0, w, h);
    ctx.shadowColor = 'transparent';
    if (entry.streak) goldTrim(w, h, k);
    ctx.fillStyle = '#3a3648';
    ctx.fillRect(pad, pad, pw, ph);
    const im = picture(entry);
    if (im) ctx.drawImage(im, pad, pad, pw, ph);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, pw, ph);

    const r = 24 * k, room = pw - (entry.letter ? r * 2 + 12 * k : 0), top = pad + ph, place = placeName(entry);
    fitLine(entry.title ? `«${entry.title}»` : '—', pad, top + 18 * k, 17 * k, INK, room, 'left');
    [place === entry.title ? '' : place, dateText(entry)].filter(Boolean)
      .forEach((line, i) => fitLine(line, pad, top + (38 + i * 18) * k, 13 * k, PALE, room, 'left'));
    stamp(entry.letter, w - pad - r, top + foot / 2, r);

    if (entry.streak) { ribbon(entry.streak, w, pad, k); ctx.restore(); return; }
    // полоска скотча
    ctx.translate(w / 2, 0);
    ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(240,222,150,0.72)';
    ctx.fillRect(-38 * k, -11 * k, 76 * k, 22 * k);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-38 * k, -7 * k, 76 * k, 3 * k);
    ctx.restore();
  }

  function drawGrid(active) {
    const W = 272, H = 230, first = page * PER_PAGE;
    const cards = list.slice(first, first + PER_PAGE).map((entry, i) => {
      const x = 184 + (i % COLS) * 304, y = 236 + Math.floor(i / COLS) * 256;
      const hover = active && Math.abs(mouse.x - x) <= W / 2 && Math.abs(mouse.y - y) <= H / 2;
      const up = (lift.get(entry) || 0) + ((hover ? 1 : 0) - (lift.get(entry) || 0)) * 0.22;
      lift.set(entry, up);
      if (active) game.buttons.push({ x: x - W / 2, y: y - H / 2, w: W, h: H, action: () => { opened = first + i; } });
      const tilt = (Math.floor(entry.date / 7 + entry.title.length * 5) % 9 - 4) * 0.009;
      return { entry, x, y, up, tilt };
    });
    // приподнятая карточка рисуется поверх соседей
    for (const c of cards.sort((a, b) => a.up - b.up)) polaroid(c.entry, c.x, c.y, W, 11, 72, c.tilt * (1 - c.up), 1 + c.up * 0.07);
  }

  function drawOpened() {
    const entry = list[opened];
    dim(0.86);
    polaroid(entry, 640, 322, 860, 22, 104, 0, 1);
    button(60, 292, 90, 60, '◀', () => flip(-1), opened > 0);
    button(1130, 292, 90, 60, '▶', () => flip(1), opened < list.length - 1);
    button(515, 654, 250, 46, tr('back'), () => { opened = -1; });
    text(tr('albumPage', opened + 1, list.length), 1175, 384, 16, '#a7a3b8', 'center');
    game.buttons.push({ x: 0, y: 0, w: 1280, h: 720, action: () => { opened = -1; } }); // клик мимо кнопок закрывает
  }

  function draw() {
    menuBackdrop(performance.now() / 1000, 0);
    blurredStreet(0.5);
    title(tr('menuAlbum'), 640, 66, 40);
    turn(0);
    if (opened >= list.length) opened = -1;
    const active = opened < 0;
    if (!list.length) {
      card(290, 310, 700, 100);
      fitLine(tr('albumEmpty'), 640, 360, 22, '#e8e6f2', 660);
    }
    drawGrid(active);
    if (!active) { drawOpened(); return; }
    if (list.length) {
      button(48, 654, 60, 46, '◀', () => turn(-1), page > 0);
      fitLine(tr('albumPage', page + 1, pages()), 178, 677, 18, '#e8e6f2', 120);
      button(248, 654, 60, 46, '▶', () => turn(1), page < pages() - 1);
      fitLine(tr('albumHint'), 1232, 677, 16, '#a7a3b8', 420, 'right');
    }
    button(515, 654, 250, 46, tr('back'), () => { game.screen = 'menu'; });
  }

  return { shoot, refresh, award, key, open, draw, get list() { return list; } };
})();

function openAlbum() {
  Album.open();
  game.screen = 'album';
}

function drawAlbum() { Album.draw(); }
