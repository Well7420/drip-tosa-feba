'use strict';
// Эскизы. Всё нарисовано кодом: свой штриховой шрифт, «пузырьковые» буквы и трафареты.
const WALL_W = 960, WALL_H = 540;

const Designs = (() => {
  // Штриховые буквы для тегов, координаты в клетке 1×1.6
  const GLYPHS = {
    'Р': [[[0, 1.6], [0, 0], [0.7, 0], [0.95, 0.4], [0.7, 0.8], [0, 0.85]]],
    'Ы': [[[0, 0], [0, 1.6], [0.45, 1.55], [0.6, 1.2], [0.4, 0.85], [0, 0.9]], [[1, 0], [1, 1.6]]],
    'С': [[[0.95, 0.2], [0.55, 0], [0.1, 0.35], [0, 0.9], [0.2, 1.45], [0.6, 1.6], [1, 1.3]]],
    'Ь': [[[0, 0], [0, 1.6], [0.7, 1.55], [0.9, 1.2], [0.65, 0.85], [0, 0.9]]],
    'Н': [[[0, 0], [0, 1.6]], [[0, 0.8], [0.9, 0.75]], [[0.9, 0], [0.9, 1.6]]],
    'Е': [[[0.9, 0], [0, 0.05], [0, 1.6], [0.9, 1.55]], [[0, 0.8], [0.7, 0.75]]],
    'Т': [[[0, 0.05], [1, 0]], [[0.5, 0], [0.45, 1.6]]],
    'О': [[[0.5, 0], [0.1, 0.3], [0, 0.85], [0.15, 1.4], [0.5, 1.6], [0.85, 1.35], [1, 0.8], [0.85, 0.2], [0.5, 0]]],
    'А': [[[0, 1.6], [0.5, 0], [1, 1.6]], [[0.2, 1.05], [0.8, 1]]],
    'М': [[[0, 1.6], [0.1, 0], [0.55, 0.9], [1, 0], [1.1, 1.6]]],
    'В': [[[0, 1.6], [0, 0], [0.65, 0.1], [0.75, 0.45], [0, 0.8], [0.85, 0.95], [0.95, 1.35], [0, 1.6]]],
    'Г': [[[0, 1.6], [0, 0], [0.95, 0.05]]],
    'Ж': [[[0, 0], [1.1, 1.6]], [[1.1, 0], [0, 1.6]], [[0.55, 0], [0.55, 1.6]]],
    'З': [[[0.05, 0.2], [0.5, 0], [0.9, 0.35], [0.35, 0.78], [0.95, 1.15], [0.6, 1.58], [0, 1.4]]],
    'И': [[[0, 0], [0, 1.6], [0.9, 0], [0.9, 1.6]]],
    'Л': [[[0, 1.6], [0.5, 0], [1, 1.6]]],
    'У': [[[0, 0], [0.5, 0.9]], [[1, 0], [0.25, 1.6]]],
    'Ц': [[[0, 0], [0, 1.5], [0.9, 1.45], [0.9, 0]], [[0.9, 1.45], [1.12, 1.75]]],
    'Я': [[[0.9, 1.6], [0.9, 0], [0.25, 0.05], [0, 0.45], [0.3, 0.8], [0.9, 0.85]], [[0.4, 0.82], [0, 1.6]]],
    'Б': [[[0.9, 0], [0, 0.05], [0, 1.6], [0.7, 1.55], [0.95, 1.2], [0.7, 0.82], [0, 0.8]]],
    'Д': [[[0.12, 1.3], [0.5, 0], [0.92, 1.3]], [[-0.04, 1.68], [0, 1.3], [1.04, 1.3], [1.08, 1.68]]],
    'К': [[[0, 0], [0, 1.6]], [[0.9, 0], [0.05, 0.85], [0.95, 1.6]]],
    'П': [[[0, 1.6], [0, 0], [0.9, 0], [0.9, 1.6]]],
    'Ф': [[[0.5, 0], [0.5, 1.6]], [[0.5, 0.3], [0.08, 0.45], [0.08, 0.95], [0.5, 1.12], [0.92, 0.95], [0.92, 0.45], [0.5, 0.3]]],
    'Х': [[[0, 0], [1, 1.6]], [[1, 0], [0, 1.6]]],
    'Ч': [[[0, 0], [0.05, 0.7], [0.45, 0.88], [0.9, 0.7]], [[0.9, 0], [0.9, 1.6]]],
    'Ш': [[[0, 0], [0, 1.6], [1.1, 1.6], [1.1, 0]], [[0.55, 0], [0.55, 1.6]]],
    'Э': [[[0.05, 0.2], [0.45, 0], [0.9, 0.35], [1, 0.9], [0.8, 1.45], [0.4, 1.6], [0, 1.3]], [[0.4, 0.8], [0.95, 0.8]]],
    'Ю': [[[0, 0], [0, 1.6]], [[0, 0.8], [0.4, 0.8]], [[0.75, 0], [0.42, 0.4], [0.42, 1.2], [0.75, 1.6], [1.1, 1.2], [1.1, 0.4], [0.75, 0]]],
    'Є': [[[0.95, 0.2], [0.55, 0], [0.1, 0.35], [0, 0.9], [0.2, 1.45], [0.6, 1.6], [1, 1.3]], [[0.05, 0.8], [0.6, 0.8]]],
    'І': [[[0.2, 0], [0.2, 1.6]]],
    'D': [[[0, 0], [0, 1.6], [0.6, 1.5], [0.95, 1.05], [0.95, 0.5], [0.6, 0.08], [0, 0]]],
    'F': [[[0, 1.6], [0, 0], [0.9, 0]], [[0, 0.8], [0.7, 0.75]]],
    'G': [[[0.95, 0.25], [0.55, 0], [0.1, 0.35], [0, 0.9], [0.2, 1.45], [0.6, 1.6], [1, 1.35], [1, 0.9], [0.55, 0.9]]],
    'J': [[[0.8, 0], [0.8, 1.25], [0.5, 1.6], [0.1, 1.45], [0, 1.15]]],
    'L': [[[0, 0], [0, 1.6], [0.85, 1.55]]],
    'N': [[[0, 1.6], [0, 0], [0.9, 1.6], [0.9, 0]]],
    'R': [[[0, 1.6], [0, 0], [0.7, 0], [0.95, 0.4], [0.7, 0.8], [0, 0.85]], [[0.4, 0.85], [0.95, 1.6]]],
    'S': [[[0.95, 0.2], [0.5, 0], [0.05, 0.35], [0.25, 0.72], [0.75, 0.9], [0.95, 1.25], [0.5, 1.6], [0, 1.4]]],
    'U': [[[0, 0], [0, 1.2], [0.3, 1.6], [0.65, 1.6], [0.95, 1.2], [0.95, 0]]],
    'V': [[[0, 0], [0.5, 1.6], [1, 0]]],
    'W': [[[0, 0], [0.2, 1.6], [0.55, 0.7], [0.9, 1.6], [1.1, 0]]],
    'Y': [[[0, 0], [0.5, 0.8]], [[1, 0], [0.5, 0.8], [0.5, 1.6]]],
    'Z': [[[0, 0], [0.95, 0], [0, 1.6], [0.95, 1.6]]],
  };
  // буквы, которые собираются из других
  const DOTS = [[[0.2, -0.3], [0.24, -0.3]], [[0.66, -0.3], [0.7, -0.3]]];
  Object.assign(GLYPHS, {
    'Ё': [...GLYPHS['Е'], ...DOTS],
    'Й': [...GLYPHS['И'], [[0.25, -0.32], [0.45, -0.2], [0.65, -0.32]]],
    'Щ': [...GLYPHS['Ш'], [[1.1, 1.6], [1.3, 1.85]]],
    'Ъ': [...GLYPHS['Ь'], [[-0.3, 0], [0, 0]]],
    'Ї': [...GLYPHS['І'], [[0, -0.3], [0.03, -0.3]], [[0.4, -0.3], [0.43, -0.3]]],
    'Ґ': [...GLYPHS['Г'], [[0.95, 0.05], [0.95, -0.25]]],
    'Q': [...GLYPHS['О'], [[0.6, 1.15], [1.05, 1.7]]],
  });
  for (const [latin, cyr] of Object.entries({ A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', I: 'І', K: 'К', M: 'М', O: 'О', P: 'Р', T: 'Т', X: 'Х' })) GLYPHS[latin] = GLYPHS[cyr];

  function tag(word) {
    return (c) => {
      const letters = [...word];
      const widths = letters.map(l => 'ЫМЖШЩЮMW'.includes(l) ? 1.1 : 'ІЇI'.includes(l) ? 0.4 : l === ' ' ? 0.3 : 1);
      const total = widths.reduce((a, b) => a + b, 0) + (letters.length - 1) * 0.45;
      const s = Math.min(760 / total, 180);
      let x = (WALL_W - total * s) / 2;
      const y = WALL_H / 2 - 0.8 * s + 18;
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = 30;
      const line = pts => {
        c.beginPath();
        pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
        c.stroke();
      };
      letters.forEach((l, i) => {
        for (const stroke of GLYPHS[l] || [])
          line(stroke.map(([gx, gy]) => [x + gx * s + (1.6 - gy) * s * 0.18 - s * 0.14, y + gy * s]));
        x += (widths[i] + 0.45) * s;
      });
      // подчёркивание-стрела и корона
      const x0 = (WALL_W - total * s) / 2, x1 = x0 + total * s, by = y + 1.6 * s + 48;
      line([[x0 - 30, by + 18], [x1 + 30, by - 12]]);
      line([[x1 - 10, by - 38], [x1 + 34, by - 12], [x1, by + 26]]);
      const cx = x0 + 70, cy = y - 54;
      line([[cx - 55, cy], [cx - 65, cy - 60], [cx - 25, cy - 30], [cx, cy - 75],
            [cx + 25, cy - 30], [cx + 65, cy - 60], [cx + 55, cy], [cx - 55, cy]]);
    };
  }

  function fitText(c, lines, maxW, maxH) {
    let size = Math.floor(maxH / lines.length);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (; size > 20; size -= 4) {
      c.font = `900 ${size}px "Arial Black", Impact, sans-serif`;
      if (lines.every(l => c.measureText(l).width <= maxW)) break;
    }
    return size;
  }

  const rnd = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };

  function canvas() {
    const cv = document.createElement('canvas');
    cv.width = WALL_W;
    cv.height = WALL_H;
    return cv;
  }

  // Кривые буквы «от руки»: каждая со своим наклоном, ростом и посадкой.
  function handLetters(c, lines, size, lineStep, grow) {
    c.lineJoin = 'round';
    c.lineWidth = grow;
    lines.forEach((line, row) => {
      const letters = [...line], widths = letters.map(l => c.measureText(l).width);
      let x = WALL_W / 2 - widths.reduce((a, w) => a + w, 0) / 2;
      const y = WALL_H / 2 + (row - (lines.length - 1) / 2) * size * lineStep;
      letters.forEach((l, i) => {
        const seed = row * 31 + i * 7 + l.charCodeAt(0);
        c.save();
        c.translate(x + widths[i] / 2, y + (rnd(seed) - 0.5) * size * 0.09);
        c.rotate((rnd(seed + 1) - 0.5) * 0.17);
        c.transform(1, 0, -0.07 - rnd(seed + 2) * 0.08, 0.93 + rnd(seed + 3) * 0.14, 0, 0);
        c.strokeText(l, 0, 0);
        c.fillText(l, 0, 0);
        c.restore();
        x += widths[i];
      });
    });
  }

  // плавный шум со случайными изломами (без повторяющейся «волны»)
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const at = (i, j) => rnd(i * 57 + j * 131);
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return top + (bottom - top) * fy - 0.5;
  }

  // Рваный край: чуть «плывущая» линия плюс мелкие зазубрины, как у быстрой струи.
  function roughen(src, strength) {
    const out = canvas();
    const from = src.getContext('2d').getImageData(0, 0, WALL_W, WALL_H);
    const to = out.getContext('2d').createImageData(WALL_W, WALL_H);
    const a = new Uint32Array(from.data.buffer), b = new Uint32Array(to.data.buffer);
    for (let y = 0; y < WALL_H; y++)
      for (let x = 0; x < WALL_W; x++) {
        const sx = Math.round(x + (noise(x / 38, y / 38) * 2 + noise(x / 6, y / 6 + 40)) * strength);
        const sy = Math.round(y + (noise(x / 38 + 90, y / 38) * 2 + noise(x / 6 + 70, y / 6)) * strength);
        if (sx >= 0 && sy >= 0 && sx < WALL_W && sy < WALL_H) b[y * WALL_W + x] = a[sy * WALL_W + sx];
      }
    out.getContext('2d').putImageData(to, 0, 0);
    return out;
  }

  // Большой кусок. mode = 'fill' — заливка, 'line' — кольцо обводки.
  function piece(...lines) {
    let shape = null;
    return (c, mode) => {
      if (!shape) {
        const flat = canvas(), f = flat.getContext('2d', { willReadFrequently: true });
        f.fillStyle = f.strokeStyle = '#fff';
        const size = fitText(f, lines, 780, 430);
        handLetters(f, lines, size, 0.98, 14);
        shape = roughen(flat, 4.5);
      }
      const tint = canvas(), t = tint.getContext('2d');
      if (mode === 'line') {
        for (let a = 0; a < 16; a++) t.drawImage(shape, Math.cos(a * Math.PI / 8) * 15, Math.sin(a * Math.PI / 8) * 15);
      } else {
        t.drawImage(shape, 0, 0);
      }
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = c.fillStyle;
      t.fillRect(0, 0, WALL_W, WALL_H);
      if (mode === 'line') {
        t.globalCompositeOperation = 'destination-out';
        t.drawImage(shape, 0, 0);
      }
      c.drawImage(tint, 0, 0);
    };
  }

  function roller(...lines) {
    let shape = null;
    return (c) => {
      if (!shape) {
        const flat = canvas(), f = flat.getContext('2d', { willReadFrequently: true });
        f.fillStyle = f.strokeStyle = '#fff';
        const size = fitText(f, lines, 830, 450);
        handLetters(f, lines, size, 1, 8);
        shape = roughen(flat, 3.5);
      }
      c.drawImage(shape, 0, 0);
    };
  }

  function poly(c, pts) {
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.closePath();
    c.fill();
  }

  const FOX_HEAD = [[-185, -215], [-70, -115], [0, -128], [70, -115], [185, -215], [180, -40], [235, 55],
                    [150, 65], [95, 130], [0, 195], [-95, 130], [-150, 65], [-235, 55], [-180, -40]];

  // Трафарет-лисёнок: символ движения. Три слоя, как у настоящего многослойного трафарета:
  // мордочка → глаза, нос и уши → щёки и блики.
  function fox(c, mode) {
    c.save();
    c.translate(480, 285);
    c.scale(1.15, 1.15);
    if (mode === 'dark') {
      for (const m of [-1, 1]) {
        poly(c, [[m * 162, -180], [m * 90, -108], [m * 156, -55]]);
        c.beginPath(); c.ellipse(m * 78, -10, 26, 35, m * 0.25, 0, 7); c.fill();
      }
      c.beginPath(); c.ellipse(0, 106, 32, 23, 0, 0, 7); c.fill();
    } else if (mode === 'light') {
      for (const m of [-1, 1]) {
        poly(c, [[m * 222, 55], [m * 52, 42], [0, 112], [0, 186], [m * 93, 126], [m * 146, 62]]);
        c.beginPath(); c.arc(m * 78 + 9, -24, 11, 0, 7); c.fill();
      }
      c.globalCompositeOperation = 'destination-out'; // нос остаётся тёмным
      c.beginPath(); c.ellipse(0, 106, 38, 29, 0, 0, 7); c.fill();
    } else {
      poly(c, FOX_HEAD);
    }
    c.restore();
  }
  fox.layers = ['base', 'dark', 'light'];

  // Цветной логотип для интерфейса и плакатов; size — ширина головы.
  function drawFox(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size / 470, size / 470);
    c.fillStyle = '#1fd6c1';
    c.strokeStyle = '#07302f';
    c.lineWidth = 18;
    c.lineJoin = 'round';
    c.beginPath();
    FOX_HEAD.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.closePath();
    c.stroke();
    c.fill();
    for (const m of [-1, 1]) {
      c.fillStyle = '#0d8f86'; poly(c, [[m * 162, -180], [m * 90, -108], [m * 156, -55]]);
      c.fillStyle = '#f4fffd'; poly(c, [[m * 228, 55], [m * 50, 40], [0, 120], [0, 190], [m * 95, 128], [m * 148, 63]]);
      c.fillStyle = '#07302f';
      c.beginPath(); c.ellipse(m * 78, -10, 23, 31, m * 0.25, 0, 7); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(m * 78 + 8, -22, 8, 0, 7); c.fill();
    }
    c.fillStyle = '#07302f';
    c.beginPath(); c.ellipse(0, 112, 30, 21, 0, 0, 7); c.fill();
    c.restore();
  }

  // Двухцветный контур эскиза: виден и на белой, и на чёрной краске.
  function contour(maskCv) {
    const ring = (radius, color) => {
      const cv = document.createElement('canvas');
      cv.width = WALL_W;
      cv.height = WALL_H;
      const c = cv.getContext('2d');
      for (let a = 0; a < 8; a++) c.drawImage(maskCv, Math.cos(a * Math.PI / 4) * radius, Math.sin(a * Math.PI / 4) * radius);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = color;
      c.fillRect(0, 0, WALL_W, WALL_H);
      c.globalCompositeOperation = 'destination-out';
      c.drawImage(maskCv, 0, 0);
      return cv;
    };
    const out = ring(4, '#000');
    const c = out.getContext('2d');
    c.globalCompositeOperation = 'source-over';
    c.drawImage(ring(2, '#fff'), 0, 0);
    return out;
  }

  function eye(c) {
    c.save();
    c.translate(480, 270);
    c.beginPath();
    c.moveTo(-350, 0);
    c.quadraticCurveTo(0, -270, 350, 0);
    c.quadraticCurveTo(0, 270, -350, 0);
    c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(0, 0, 112, 0, 7); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(28, -28, 20, 0, 7); c.fill();
    c.restore();
  }

  // Простые трафареты: фигуры заливаются, «перемычки» вырезаются.
  const stencil = body => c => {
    c.save();
    c.translate(480, 270);
    body(c, () => { c.globalCompositeOperation = 'destination-out'; });
    c.restore();
  };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  const sprayCan = stencil((c, cut) => {
    c.fillRect(-105, -120, 210, 355);
    c.beginPath(); c.ellipse(0, -118, 105, 45, 0, 0, 7); c.fill();
    c.fillRect(-35, -215, 70, 60);
    for (const [x, y, r] of [[75, -215, 16], [125, -238, 21], [185, -215, 26]]) disc(c, x, y, r);
    cut();
    c.fillRect(-105, -70, 210, 22);
    c.fillRect(-105, 160, 210, 22);
    disc(c, 0, 55, 62);
  });

  const crown = stencil((c, cut) => {
    poly(c, [[-270, 130], [-300, -150], [-140, -20], [0, -210], [140, -20], [300, -150], [270, 130]]);
    c.fillRect(-270, 160, 540, 65);
    for (const [x, y] of [[-300, -165], [0, -225], [300, -165]]) disc(c, x, y, 34);
    cut();
    for (const x of [-140, 0, 140]) disc(c, x, 65, 32);
  });

  const heart = stencil((c, cut) => {
    c.beginPath();
    c.moveTo(0, 230);
    c.bezierCurveTo(-420, -40, -240, -330, 0, -130);
    c.bezierCurveTo(240, -330, 420, -40, 0, 230);
    c.fill();
    cut();
    poly(c, [[-20, -130], [35, -40], [-35, 25], [30, 110], [-5, 230], [-30, 115], [-95, 25], [-28, -45]]);
  });

  const bolt = stencil((c, cut) => {
    disc(c, 0, 0, 245);
    cut();
    poly(c, [[40, -215], [-120, 30], [-10, 30], [-55, 215], [125, -45], [10, -45], [95, -215]]);
  });

  const star = stencil((c, cut) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 115 : 270;
      pts.push([Math.cos(a) * r, Math.sin(a) * r + 20]);
    }
    poly(c, pts);
    cut();
    disc(c, 0, 25, 62);
  });

  // Трафарет из картинки игрока. Порог подбирается сам (метод Оцу), фон определяется по краям.
  // shift сдвигает порог, invert меняет местами фон и рисунок. null — вырезать нечего.
  function fromImage(img, { shift = 0, invert = false } = {}) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;
    const k = Math.min(780 / iw, 460 / ih), w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.filter = 'blur(1.5px)'; // мелкий шум трафарету не нужен
    c.drawImage(img, 0, 0, w, h);
    const px = c.getImageData(0, 0, w, h).data, n = w * h, lum = new Uint8Array(n);
    let clear = 0;
    for (let i = 0; i < n; i++) {
      const a = px[i * 4 + 3] / 255;
      if (a < 0.5) clear++;
      lum[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) * a + 255 * (1 - a);
    }
    const ink = new Uint8Array(n);
    if (clear > n * 0.05) for (let i = 0; i < n; i++) ink[i] = px[i * 4 + 3] > 128 + shift * 25 ? 1 : 0; // у картинки прозрачный фон
    else {
      const hist = new Float64Array(256);
      for (const v of lum) hist[v]++;
      let all = 0, sum = 0, count = 0, best = -1, cut = 128;
      hist.forEach((v, i) => { all += v * i; });
      for (let i = 0; i < 256; i++) {
        count += hist[i];
        sum += hist[i] * i;
        if (!count || count === n) continue;
        const gap = count * (n - count) * (sum / count - (all - sum) / (n - count)) ** 2;
        if (gap > best) { best = gap; cut = i; }
      }
      cut += shift * 16;
      let dark = 0, rim = 0;
      const edge = i => { rim++; if (lum[i] <= cut) dark++; };
      for (let x = 0; x < w; x++) { edge(x); edge((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { edge(y * w); edge(y * w + w - 1); }
      const darkBack = dark > rim / 2;
      for (let i = 0; i < n; i++) ink[i] = (lum[i] <= cut) !== darkBack ? 1 : 0;
    }
    if (invert) for (let i = 0; i < n; i++) ink[i] ^= 1;

    // крошки мельче 120 точек баллоном не прокрасить — убираем
    const seen = new Uint8Array(n), stack = new Int32Array(n);
    let total = 0;
    for (let s = 0; s < n; s++) {
      if (!ink[s] || seen[s]) continue;
      let top = 0, size = 0;
      stack[size++] = s;
      seen[s] = 1;
      while (top < size) {
        const i = stack[top++], x = i % w;
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
          if (j >= 0 && j < n && ink[j] && !seen[j]) { seen[j] = 1; stack[size++] = j; }
      }
      if (size < 120) for (let i = 0; i < size; i++) ink[stack[i]] = 0;
      else total += size;
    }
    if (total < 1500) return null;
    const out = c.createImageData(w, h);
    for (let i = 0; i < n; i++) if (ink[i]) out.data.fill(255, i * 4, i * 4 + 4);
    c.putImageData(out, 0, 0);
    return m => {
      const tint = canvas(), t = tint.getContext('2d');
      t.drawImage(cv, Math.round((WALL_W - w) / 2), Math.round((WALL_H - h) / 2));
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = m.fillStyle;
      t.fillRect(0, 0, WALL_W, WALL_H);
      m.drawImage(tint, 0, 0);
    };
  }

  function mask(fn, mode, color) {
    const cv = document.createElement('canvas');
    cv.width = WALL_W;
    cv.height = WALL_H;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.fillStyle = c.strokeStyle = color || '#fff';
    fn(c, mode);
    return cv;
  }

  // слои работы: что за чем красить
  function layers(kind, design) {
    return kind === 'free' ? [] : kind === 'piece' ? ['fill', 'line'] : design.layers || ['fill'];
  }

  return { layers, tag, piece, roller, fox, drawFox, contour, eye, mask, sprayCan, crown, heart, bolt, star, fromImage };
})();
