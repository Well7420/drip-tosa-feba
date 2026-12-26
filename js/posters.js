'use strict';
// Листовки на стенах. Каждая — отдельный рисунок 60×82 (0,0 — левый верхний угол).
const Posters = (() => {
  const W = 60, H = 82, SCALE = 3;

  // Надписи: [русский, украинский, английский]
  const TEXT = {
    crew: [['ТОСА', 'ФЕБА'], ['ТОСА', 'ФЕБА'], ['TOSA', 'FEBA']],
    wanted: [['РОЗЫСК', '500 банок'], ['РОЗШУК', '500 банок'], ['WANTED', '500 cans']],
    mayor: [['ЧИСТЫЙ', 'ФАСАД'], ['ЧИСТИЙ', 'ФАСАД'], ['CLEAN', 'FAÇADE']],
    cat: [['ПРОПАЛ КОТ', 'зовут Бетон'], ['ЗНИК КІТ', 'звати Бетон'], ['LOST CAT', 'named Cement']],
    gig: [['КВАРТИРНИК', 'пт 23:00'], ['КВАРТИРНИК', 'пт 23:00'], ['HOUSE GIG', 'fri 11 pm']],
    guitar: [['УРОКИ', 'ГИТАРЫ'], ['УРОКИ', 'ГІТАРИ'], ['GUITAR', 'LESSONS']],
    banned: [['НЕ', 'КЛЕИТЬ!'], ['НЕ', 'КЛЕЇТИ!'], ['POST NO', 'BILLS!']],
    night: [['НОЧНАЯ', 'СМЕНА'], ['НІЧНА', 'ЗМІНА'], ['NIGHT', 'SHIFT']],
    disco: [['ДИСКОТЕКА', '80-х'], ['ДИСКОТЕКА', '80-х'], ['80s', 'DISCO']],
    wet: [['ОКРАШЕНО'], ['ПОФАРБОВАНО'], ['WET PAINT']],
    garage: [['КУПЛЮ', 'ГАРАЖ', 'без крыши'], ['КУПЛЮ', 'ГАРАЖ', 'без даху'], ['WILL BUY', 'GARAGE', 'no roof ok']],
    cinema: [['КИНО', 'на стене'], ['КІНО', 'на стіні'], ['WALL', 'CINEMA']],
    pigeon: [['ОН ВСЁ', 'ВИДЕЛ'], ['ВІН УСЕ', 'БАЧИВ'], ['HE SAW', 'IT ALL']],
    chess: [['ШАХМАТЫ', 'во дворе'], ['ШАХИ', 'у дворі'], ['CHESS', 'in the yard']],
    pie: [['ПИРОЖКИ', '24 часа'], ['ПИРІЖКИ', '24 години'], ['PIES', '24 hours']],
    ufo: [['ТАРЕЛКИ', 'СУЩЕСТВУЮТ'], ['ТАРІЛКИ', 'ІСНУЮТЬ'], ['SAUCERS', 'ARE REAL']],
  };

  function tools(c) {
    const p = {
      rect(x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); },
      disc(x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
      oval(x, y, rx, ry, color, a = 0) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); },
      poly(pts, color) { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); },
      line(pts, width, color) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); },
      text(str, y, size, color, font = '"Arial Black", Impact, sans-serif', x = W / 2) {
        c.font = `900 ${size}px ${font}`;
        c.fillStyle = color;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(str, x, y, W - 6);
      },
      // отрывные полоски с телефоном; часть уже оторвали
      strips(gone) {
        for (let i = 0; i < 6; i++) {
          if (gone.includes(i)) { c.clearRect(i * 10, 66, 10, 16); continue; }
          p.rect(i * 10 + 9.4, 66, 0.8, 16, '#8a8678');
          for (let j = 0; j < 4; j++) p.rect(i * 10 + 3 + (j % 2), 68 + j * 3, 4, 1.4, '#55525f');
        }
        p.rect(0, 65.5, 60, 0.8, '#8a8678');
      },
    };
    return p;
  }

  const HAND = '"Segoe Print", "Comic Sans MS", cursive';
  const DESIGNS = [
    function crew(p, t, c) {
      p.rect(0, 0, W, H, '#d9d3c4');
      Designs.drawFox(c, 30, 30, 48);
      p.text(t[0], 59, 13, '#14121a');
      p.text(t[1], 72, 13, '#14121a');
    },
    function wanted(p, t) { // фоторобот: капюшон с ушами
      p.rect(0, 0, W, H, '#d8bd8a');
      p.rect(3, 3, 54, 76, '#e6cf9f');
      p.text(t[0], 12, 12, '#5a2c1a');
      p.rect(11, 20, 38, 40, '#b99a66');
      p.poly([[16, 60], [20, 38], [17, 22], [26, 30], [34, 30], [43, 22], [40, 38], [44, 60]], '#3a2a22');
      p.oval(30, 43, 8, 9, '#d8bd8a');
      p.rect(22, 44, 16, 9, '#3a2a22');
      p.text('?', 38, 11, '#5a2c1a');
      p.text(t[1], 69, 10, '#5a2c1a');
    },
    function mayor(p, t) { // агитка мэра, которую уже дорисовали
      p.rect(0, 0, W, H, '#aeb2bc');
      p.rect(0, 58, W, 24, '#5a5e6a');
      p.poly([[12, 58], [16, 45], [44, 45], [48, 58]], '#3d4049');
      p.poly([[27, 45], [33, 45], [30, 56]], '#e8e8ea');
      p.oval(30, 30, 12, 15, '#d9b497');
      p.rect(18, 16, 24, 6, '#6d707a');
      p.disc(25, 29, 1.6, '#222'); p.disc(35, 29, 1.6, '#222');
      p.text(t[0], 65, 10, '#f0f0f2');
      p.text(t[1], 75, 10, '#f0f0f2');
      const pink = '#ff2e63'; // рожки, усы и очки баллончиком
      p.line([[20, 17], [14, 5], [25, 13]], 3, pink);
      p.line([[40, 17], [46, 5], [35, 13]], 3, pink);
      p.line([[16, 35], [23, 39], [30, 36], [37, 39], [44, 35]], 3, pink);
      p.line([[44, 35], [44, 47]], 1.4, pink);
    },
    function cat(p, t) {
      p.rect(0, 0, W, H, '#f2efe6');
      p.text(t[0], 8, 9, '#c8302a');
      p.poly([[16, 46], [16, 18], [24, 25], [36, 25], [44, 18], [44, 46], [36, 53], [24, 53]], '#7d808c');
      p.disc(24, 35, 3.6, '#ffe36a'); p.disc(36, 35, 3.6, '#ffe36a');
      p.rect(23.4, 32, 1.4, 6, '#14121a'); p.rect(35.4, 32, 1.4, 6, '#14121a');
      p.poly([[28, 42], [32, 42], [30, 45]], '#e08a94');
      for (const s of [-1, 1]) for (const d of [-2, 2]) p.line([[30 + s * 6, 43], [30 + s * 18, 43 + d]], 0.8, '#3a3944');
      p.text(t[1], 59, 7.5, '#3a3944', HAND);
      p.strips([1, 4]);
    },
    function gig(p, t) {
      p.rect(0, 0, W, H, '#17121f');
      for (let i = 0; i < 9; i++) p.poly([[30, 34], [30 + Math.cos(i * 0.7) * 60, 34 + Math.sin(i * 0.7) * 60], [30 + Math.cos(i * 0.7 + 0.28) * 60, 34 + Math.sin(i * 0.7 + 0.28) * 60]], '#3a1f5c');
      p.rect(0, 58, W, 24, '#17121f');
      p.oval(24, 43, 9, 8, '#ff8c1a'); p.oval(31, 34, 7, 6, '#ff8c1a'); p.disc(27, 39, 3.4, '#17121f');
      p.line([[31, 33], [48, 12]], 3, '#e8c890');
      p.line([[45, 11], [52, 15]], 4, '#e8c890');
      p.text(t[0], 65, 9, '#39e0ff');
      p.text(t[1], 75, 8, '#ffd60a');
    },
    function can(p, t, c) { // без слов: баллон и взрыв краски
      p.rect(0, 0, W, H, '#ffd60a');
      for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 13 + (i * 7) % 12; p.line([[34, 22], [34 + Math.cos(a) * r, 22 + Math.sin(a) * r]], 5, ['#ff2e63', '#12c4ff'][i % 2]); }
      p.disc(34, 22, 12, '#ff2e63');
      c.save(); c.translate(26, 54); c.rotate(0.28);
      p.rect(-10, -14, 20, 38, '#f4f4f0'); p.rect(-10, 0, 20, 13, '#14121a'); p.rect(-6, -21, 12, 8, '#a9adba'); p.rect(-3, -27, 6, 6, '#14121a');
      c.restore();
      p.line([[34, 34], [34, 44]], 3, '#ff2e63'); p.line([[45, 26], [45, 46]], 3, '#ff2e63');
    },
    function eye(p) {
      p.rect(0, 0, W, H, '#2a1748');
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.line([[30 + Math.cos(a) * 26, 41 + Math.sin(a) * 26], [30 + Math.cos(a) * 34, 41 + Math.sin(a) * 34]], 2.5, '#8b5cf6'); }
      p.poly([[5, 41], [18, 28], [30, 24], [42, 28], [55, 41], [42, 54], [30, 58], [18, 54]], '#f4f4f0');
      p.disc(30, 41, 13, '#1fd6c1'); p.disc(30, 41, 7, '#14121a'); p.disc(34, 36, 3, '#fff');
    },
    function guitar(p, t) {
      p.rect(0, 0, W, H, '#cfe4d8');
      p.text(t[0], 11, 13, '#1f4a3c'); p.text(t[1], 25, 12, '#1f4a3c');
      p.oval(19, 52, 10, 9, '#a8562a', -0.6); p.oval(28, 44, 7, 7, '#a8562a'); p.disc(23, 48, 3, '#2c1a12');
      p.line([[28, 43], [50, 32]], 3, '#5a3420');
      p.strips([0, 2, 3]);
    },
    function qr(p, t, c) {
      p.rect(0, 0, W, H, '#f4f4f0');
      for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (hash(x * 17 + y * 3.1) > 0.48) p.rect(4 + x * 4, 5 + y * 4, 4.1, 4.1, '#14121a');
      for (const [x, y] of [[4, 5], [40, 5], [4, 41]]) { p.rect(x - 1, y - 1, 18, 18, '#f4f4f0'); p.rect(x, y, 16, 16, '#14121a'); p.rect(x + 3, y + 3, 10, 10, '#f4f4f0'); p.rect(x + 5, y + 5, 6, 6, '#14121a'); }
      p.rect(19, 21, 22, 20, '#f4f4f0');
      Designs.drawFox(c, 30, 31, 18);
      p.text('↑ ? ↑', 70, 13, '#ff2e63');
    },
    function banned(p, t) { // на нём, конечно, наклеено
      p.rect(0, 0, W, H, '#f4f4f0');
      p.rect(2, 2, 56, 78, '#c8302a'); p.rect(5, 5, 50, 72, '#f4f4f0');
      p.text(t[0], 22, 16, '#c8302a'); p.text(t[1], 40, 12, '#c8302a');
      for (const [x, y, col] of [[12, 56, '#ffd60a'], [27, 62, '#1fd6c1'], [42, 55, '#ff8c1a'], [49, 30, '#8b5cf6'], [11, 10, '#39d353']]) { p.disc(x, y, 7, col); p.disc(x - 2.4, y - 1.5, 1.2, '#14121a'); p.disc(x + 2.4, y - 1.5, 1.2, '#14121a'); p.line([[x - 3, y + 2.2], [x, y + 3.8], [x + 3, y + 2.2]], 1.1, '#14121a'); }
    },
    function night(p, t) {
      p.rect(0, 0, W, H, '#14224a');
      for (let i = 0; i < 18; i++) p.rect(hash(i) * 58, hash(i + 4) * 40, 1.2, 1.2, '#fff');
      p.disc(38, 22, 13, '#fbf3cf'); p.disc(32, 19, 11, '#14224a');
      for (let i = 0; i < 6; i++) { const h = 10 + hash(i + 9) * 18; p.rect(i * 10, 56 - h, 10, h, '#0a1228'); p.rect(i * 10 + 3, 60 - h, 2, 3, '#ffcf73'); }
      p.rect(0, 55, W, 27, '#ff2e63');
      p.text(t[0], 63, 11, '#f4f4f0'); p.text(t[1], 75, 11, '#f4f4f0');
    },
    function disco(p, t) {
      ['#ff2e63', '#ff8c1a', '#ffd60a', '#39d353', '#12c4ff', '#8b5cf6'].forEach((col, i) => p.rect(i * 10, 0, 10, H, col));
      p.disc(30, 32, 23, '#14121a');
      for (const r of [19, 16, 13]) { p.disc(30, 32, r, '#2c2936'); p.disc(30, 32, r - 1, '#14121a'); }
      p.disc(30, 32, 8, '#ff2e63'); p.disc(30, 32, 1.6, '#f4f4f0');
      p.rect(0, 59, W, 23, '#14121a');
      p.text(t[0], 66, 9, '#f4f4f0'); p.text(t[1], 75.5, 9, '#ffd60a');
    },
    function wet(p, t) { // табличка, с которой течёт
      p.rect(0, 0, W, H, '#f4f4f0');
      p.rect(0, 0, W, 26, '#1fd6c1');
      [[4, 18], [13, 34], [22, 12], [31, 42], [41, 20], [51, 30]].forEach(([x, l]) => { p.rect(x, 24, 5, l, '#1fd6c1'); p.disc(x + 2.5, 24 + l, 3.4, '#1fd6c1'); });
      p.rect(3, 8, 54, 14, '#14121a'); p.text(t[0], 15.5, 9, '#ffd60a');
    },
    function garage(p, t) { // от руки, на тетрадном листке
      p.rect(0, 0, W, H, '#f6f4ea');
      for (let i = 1; i < 12; i++) p.rect(0, i * 7, W, 0.6, '#9fc0e0');
      for (let i = 1; i < 9; i++) p.rect(i * 7, 0, 0.6, H, '#9fc0e0');
      p.text(t[0], 13, 12, '#24408a', HAND); p.text(t[1], 29, 14, '#24408a', HAND); p.text(t[2], 44, 8, '#24408a', HAND);
      p.line([[8, 37], [52, 35]], 1.5, '#c8302a');
      p.strips([5]);
    },
    function cinema(p, t) {
      p.rect(0, 0, W, H, '#8a1f2c');
      p.poly([[14, 30], [60, 6], [60, 52]], 'rgba(255,240,190,0.5)');
      p.rect(8, 24, 20, 15, '#14121a'); p.disc(12, 18, 7, '#14121a'); p.disc(25, 19, 5, '#14121a'); p.disc(12, 18, 2, '#8a1f2c'); p.disc(25, 19, 1.5, '#8a1f2c');
      p.line([[14, 39], [9, 52]], 2, '#14121a'); p.line([[22, 39], [27, 52]], 2, '#14121a');
      for (let i = 0; i < 8; i++) { p.rect(i * 8 + 1, 1.5, 4, 3, '#f4e8c8'); p.rect(i * 8 + 1, 77, 4, 3, '#f4e8c8'); }
      p.text(t[0], 60, 14, '#ffd98a'); p.text(t[1], 71, 8, '#f4e8c8');
    },
    function pigeon(p, t) {
      p.rect(0, 0, W, H, '#e8d8c0');
      p.disc(30, 32, 21, '#f0a0a8');
      p.oval(28, 38, 13, 9, '#6d7484', 0.2); p.poly([[17, 38], [4, 47], [19, 45]], '#565c6c');
      p.disc(39, 26, 6, '#565c6c'); p.poly([[44, 25], [50, 28], [44, 29]], '#e8a23c'); p.disc(40.5, 25, 1.5, '#ff4030');
      p.oval(34, 33, 5, 4, '#3f8a78');
      p.line([[27, 46], [27, 52]], 1.4, '#d0584a'); p.line([[32, 46], [32, 52]], 1.4, '#d0584a');
      p.text(t[0], 62, 11, '#14121a'); p.text(t[1], 74, 11, '#14121a');
    },
    function chess(p, t) {
      p.rect(0, 0, W, H, '#f0e4c8');
      for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) p.rect(x * 10, 5 + y * 10, 10, 10, '#7a4c2c');
      p.poly([[20, 50], [23, 38], [19, 30], [24, 16], [33, 11], [40, 20], [44, 28], [38, 31], [33, 28], [38, 40], [42, 50]], '#14121a');
      p.disc(33, 20, 1.6, '#f0e4c8');
      p.rect(0, 57, W, 25, '#f0e4c8');
      p.text(t[0], 64, 11, '#7a2c1c'); p.text(t[1], 75, 7.5, '#14121a');
    },
    function pie(p, t) {
      p.rect(0, 0, W, H, '#ff8c1a'); p.disc(30, 33, 25, '#ffd98a');
      p.oval(30, 40, 19, 9, '#c8783a'); p.oval(30, 38, 18, 8, '#e09a50');
      for (const d of [-9, 0, 9]) p.line([[30 + d - 2, 34], [30 + d + 2, 41]], 1.6, '#a85c28');
      for (const d of [-9, 0, 9]) p.line([[30 + d, 27], [32 + d, 22], [28 + d, 17], [30 + d, 12]], 1.8, '#fff');
      p.text(t[0], 65, 11, '#5a1a10'); p.text(t[1], 76, 8, '#5a1a10');
    },
    function ufo(p, t) {
      p.rect(0, 0, W, H, '#0f3a34');
      p.poly([[23, 28], [37, 28], [50, 58], [10, 58]], 'rgba(180,255,140,0.55)');
      p.oval(30, 18, 9, 8, '#a8f0e8'); p.oval(30, 24, 22, 6.5, '#c9ccda');
      for (const d of [-14, -5, 5, 14]) p.disc(30 + d, 25, 1.8, '#ff2e63');
      p.rect(25, 42, 8, 12, '#d8dce6'); p.rect(25, 46, 8, 4, '#ff2e63'); p.rect(27.5, 38, 3, 4, '#d8dce6'); // похищают баллон
      p.rect(0, 58, W, 24, '#14121a');
      p.text(t[0], 65, 10, '#b8ff8c'); p.text(t[1], 75, 9, '#b8ff8c');
    },
  ];

  const cache = new Map();
  // готовый лист: рисунок, потёртости, оборванный угол, скотч
  function sprite(n, wear) {
    const key = `${Settings.lang}|${n}|${wear}`;
    if (cache.has(key)) return cache.get(key);
    const cv = document.createElement('canvas');
    cv.width = W * SCALE;
    cv.height = H * SCALE;
    const c = cv.getContext('2d');
    c.scale(SCALE, SCALE);
    const p = tools(c), draw = DESIGNS[n];
    draw(p, TEXT[draw.name] ? loc(TEXT[draw.name]) : [], c);
    for (let i = 0; i < 4; i++) p.line([[hash(n + i + wear) * W, 0], [hash(n + i * 3 + wear) * W, H]], 0.5, 'rgba(0,0,0,0.09)'); // складки
    if (wear === 1) { c.globalCompositeOperation = 'destination-out'; p.poly([[W, 0], [W, 17], [W - 8, 13], [W - 11, 6], [W - 18, 0]], '#000'); }
    if (wear === 2) { c.globalCompositeOperation = 'destination-out'; p.poly([[0, H], [0, H - 20], [7, H - 13], [13, H - 10], [21, H]], '#000'); }
    c.globalCompositeOperation = 'source-over';
    if (wear !== 1) p.rect(W / 2 - 8, 0, 16, 4, 'rgba(240,235,200,0.55)');
    cache.set(key, cv);
    return cv;
  }

  // Развешивает листовки по местам, которые предусмотрел фасад; соседние никогда не повторяются.
  function arrange(slots, seed, blocked) {
    const order = DESIGNS.map((_, i) => i).sort((a, b) => hash(a * 3.7 + seed) - hash(b * 3.7 + seed));
    const list = [];
    let n = 0, lastX = -999;
    for (const s of [...slots].sort((a, b) => a.x - b.x)) {
      const r = hash(s.x * 0.37 + seed);
      if (s.x - lastX < 90 || r < 0.22 || blocked(s)) continue;
      lastX = s.x;
      const count = r > 0.86 ? 2 : 1; // иногда клеят парой
      for (let i = 0; i < count; i++) {
        const q = hash(s.x + i * 9.1 + seed);
        list.push({ x: s.x + (count === 2 ? (i ? 31 : -31) : 0), y: s.y + (q - 0.5) * 12 + i * 7, angle: (q - 0.5) * 0.2, n: order[n++ % order.length], wear: Math.floor(q * 4) % 3, size: 0.82 + hash(s.x + i) * 0.22 });
      }
    }
    return list;
  }

  function draw(c, p) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle);
    c.scale(p.size, p.size);
    c.fillStyle = 'rgba(0,0,0,0.32)';
    c.fillRect(-W / 2 - 2, -H / 2 + 3, W - 4, H - 4);
    c.drawImage(sprite(p.n, p.wear), -W / 2, -H / 2, W, H);
    c.restore();
  }

  return { arrange, draw, count: DESIGNS.length };
})();
