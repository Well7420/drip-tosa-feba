'use strict';
// Облик кварталов: у каждой темы свои фасады, крыши, горизонт, дворы и мостовая.
// Всё рисуется один раз в отдельные холсты; на карнизы и подоконники потом ложится снег или листва.
const Scenery = (() => {
  const WALL = 240, HEAD = 150;          // высота стены дома и запас над крышей
  const YARD = 320;                      // высота полосы двора между домами
  const SKY_H = 470;                     // высота полосы горизонта
  const WARM = ['#ffcf73', '#ffb75e', '#ffe0a0', '#f7a552', '#ffd9b0'];
  const SNOW = ['#c9d4ea', '#93a2c4'], SNOW_YELLOW = '#d9c54e';
  const LEAVES = ['#e0a526', '#f0cf4a', '#d9782b', '#c94f2a', '#a8442a', '#b98a2e', '#f5d95c'];

  // ---------- инструменты художника ----------
  function leaf(c, x, y, size, angle, color) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-size, 0);
    c.quadraticCurveTo(0, -size * 0.8, size, 0);
    c.quadraticCurveTo(0, size * 0.8, -size, 0);
    c.fill();
    c.fillRect(size * 0.8, -0.5, size * 0.6, 1);
    c.restore();
  }

  function shadeHex(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.min(255, v * f))).join(',')})`;
  }

  // Шапка снега; изредка — подозрительно жёлтая.
  function snowCap(c, x, y, w, seed) {
    const h = Math.min(9, 3 + w / 26);
    const step = Math.max(5, Math.min(14, w / 6));
    const path = (from, to, color, lift) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(from, y + 2);
      for (let px = from, i = 0; px < to; px += step, i++)
        c.quadraticCurveTo(px, y - h * (0.6 + hash(seed + i) * 0.6) + lift, Math.min(to, px + step), y - h * 0.5 + lift);
      c.lineTo(to, y + 2);
      c.closePath();
      c.fill();
    };
    path(x - 2, x + w + 2, SNOW[1], 1.5);
    path(x - 2, x + w + 2, SNOW[0], 0);
    if (hash(seed + 3.3) > 0.86 && w > 24) {
      const at = x + w * (0.2 + hash(seed + 4.4) * 0.5);
      path(at, at + Math.min(w * 0.3, 34), SNOW_YELLOW, 0.5);
    }
  }

  function leafPile(c, x, y, w, seed) {
    for (let i = 0; i < w / 6; i++) {
      const r = hash(seed + i * 1.7), heap = Math.abs(hash(seed + Math.floor(r * 5)) - 0.3) * 5;
      leaf(c, x + r * w, y - hash(seed + i * 2.3) * heap, 2.5 + hash(seed + i) * 2.5, hash(seed + i * 3.1) * 6,
        LEAVES[Math.floor(hash(seed + i * 4.7) * LEAVES.length)]);
    }
  }

  function kit(c, w, seed, weather, alive) {
    const k = { c, w, weather, ledges: [], lights: [], smokes: [], slots: [], signs: [] };
    k.rnd = i => hash(seed * 13.7 + i * 1.31 + 5);
    k.pick = (list, i) => list[Math.floor(k.rnd(i) * list.length)];
    k.rect = (x, y, rw, h, color) => { c.fillStyle = color; c.fillRect(x, y, rw, h); };
    const trace = pts => {
      c.beginPath();
      pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    };
    k.poly = (pts, color) => { c.fillStyle = color; trace(pts); c.closePath(); c.fill(); };
    k.line = (pts, width, color) => { c.strokeStyle = color; c.lineWidth = width; trace(pts); c.stroke(); };
    k.disc = (x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    k.text = (str, x, y, size, color, maxW) => {
      c.font = `900 ${size}px "Arial Black", Impact, sans-serif`;
      c.fillStyle = color;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(str, x, y, maxW);
      k.signs.push({ x, y, w: Math.min(c.measureText(str).width, maxW || Infinity), h: size }); // вывеску нельзя заслонять столбом
    };
    // полка, на которой задерживаются снег и листья
    k.ledge = (x, y, lw) => k.ledges.push([x, y, lw]);
    // живой огонёк: kind 0 — ровный, 1 — маячок, 2 — неон
    k.light = (x, y, r, color, kind = 0) => k.lights.push({ x, y, r, color, kind });
    k.smoke = (x, y, size = 1) => k.smokes.push({ x, y, size });
    k.slot = (x, y = 172) => k.slots.push({ x, y }); // место под листовку

    k.bricks = (x, y, bw, h, color, rowH = 15, len = 40) => {
      k.rect(x, y, bw, h, color);
      c.fillStyle = 'rgba(0,0,0,0.2)';
      for (let row = 0; row * rowH < h; row++) {
        c.fillRect(x, y + row * rowH, bw, 1.5);
        for (let bx = x + (row % 2) * len / 2; bx < x + bw; bx += len) c.fillRect(bx, y + row * rowH, 1.5, Math.min(rowH, h - row * rowH));
      }
      c.fillStyle = 'rgba(255,255,255,0.05)'; // отдельные кирпичи светлее
      for (let i = 0; i < bw * h / 2600; i++) {
        const row = Math.floor(k.rnd(i + x) * h / rowH), col = Math.floor(k.rnd(i + x + 0.5) * (bw / len - 1));
        c.fillRect(x + (row % 2) * len / 2 + col * len, y + row * rowH, len, Math.min(rowH, h - row * rowH));
      }
    };

    // окно: lit — цвет света (пусто — темно), curtain — шторы, arch — арка сверху
    k.win = (x, y, ww, h, o = {}) => {
      // в закрашенном квартале почти везде горит свет
      if (alive && !o.lit && hash(x * 0.71 + y * 1.3 + seed) > 0.3) o = { ...o, lit: WARM[Math.floor(hash(x + y) * WARM.length)] };
      const frame = o.frame || '#14111d';
      const shape = grow => {
        c.beginPath();
        if (o.arch) {
          c.moveTo(x - grow, y + h + grow);
          c.lineTo(x - grow, y + ww / 2);
          c.arc(x + ww / 2, y + ww / 2, ww / 2 + grow, Math.PI, 0);
          c.lineTo(x + ww + grow, y + h + grow);
        } else c.rect(x - grow, y - grow, ww + grow * 2, h + grow * 2);
        c.closePath();
      };
      c.fillStyle = frame;
      shape(4);
      c.fill();
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, o.lit || '#2a3760');
      g.addColorStop(1, o.lit ? shadeHex(o.lit, 0.72) : '#151b33');
      c.fillStyle = g;
      shape(0);
      c.fill();
      c.save();
      shape(0);
      c.clip();
      if (!o.lit) k.poly([[x + ww * 0.1, y + h], [x + ww * 0.5, y], [x + ww * 0.72, y], [x + ww * 0.32, y + h]], 'rgba(190,215,255,0.16)');
      else if (o.curtain) {
        k.poly([[x, y], [x + ww * 0.42, y], [x + ww * 0.2, y + h], [x, y + h]], o.curtain);
        k.poly([[x + ww, y], [x + ww * 0.58, y], [x + ww * 0.8, y + h], [x + ww, y + h]], o.curtain);
      }
      const cols = o.cols || 2, rows = o.rows || 2;
      c.fillStyle = frame;
      for (let i = 1; i < cols; i++) c.fillRect(x + ww * i / cols - 1.5, y, 3, h);
      for (let i = 1; i < rows; i++) c.fillRect(x, y + h * i / rows - 1.5, ww, 3);
      c.restore();
      if (o.sill !== 0) {
        k.rect(x - 7, y + h + 4, ww + 14, 5, o.sillColor || '#1d1926');
        k.ledge(x - 7, y + h + 4, ww + 14);
      }
    };

    k.cornice = (h, color, over = 8) => {
      k.rect(-over, 0, w + over * 2, h, color);
      k.rect(-over, 0, w + over * 2, 2, 'rgba(190,215,255,0.5)');
      const g = c.createLinearGradient(0, h, 0, h + 44);
      g.addColorStop(0, 'rgba(0,0,0,0.5)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, h, w, 44);
      k.ledge(-over, 0, w + over * 2);
    };

    // равномерные пролёты фасада: fn(x, ширина, номер, всего)
    k.bays = (step, fn) => {
      const n = Math.max(1, Math.floor(w / step)), s = w / n;
      for (let i = 0; i < n; i++) fn(i * s, s, i, n);
    };
    // предметы двора, не впритык к краям: fn(середина, номер)
    k.each = (step, fn) => {
      if (w < 200) return;
      const n = Math.max(1, Math.floor(w / step)), s = w / n, first = Math.floor(k.rnd(3) * 2);
      for (let i = 0; i < n; i++) fn((i + 0.5) * s, i + first);
    };

    k.settle = () => k.ledges.forEach(([x, y, lw], i) => {
      if (weather === 'snow') snowCap(c, x, y, lw, i * 17 + seed);
      if (weather === 'leaves') leafPile(c, x, y, lw, i * 17 + seed);
      if (weather === 'rain') k.rect(x, y, lw, 1.5, 'rgba(180,210,255,0.28)');
    });
    return k;
  }

  // ---------- детали, общие для нескольких кварталов ----------
  function tree(k, x, h, seed) {
    const { c } = k;
    c.lineCap = 'round';
    const branch = (bx, by, len, a, width) => {
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
      k.line([[bx, by], [ex, ey]], width, '#241d2b');
      if (len < h * 0.1) {
        if (k.weather === 'snow') { k.line([[bx, by - 1.5], [ex, ey - 1.5]], 2, SNOW[0]); return; }
        const autumn = k.weather === 'leaves';
        for (let i = 0; i < (autumn ? 5 : 8); i++) {
          const s = seed + ex * 3 + i;
          leaf(c, ex + (hash(s) - 0.5) * h * 0.14, ey + (hash(s + 1) - 0.5) * h * 0.14, 4 + hash(s + 2) * 3, hash(s + 3) * 6,
            autumn ? LEAVES[Math.floor(hash(s + 4) * LEAVES.length)] : ['#23503f', '#2d6049', '#1b4034'][i % 3]);
        }
        return;
      }
      for (const turn of [-0.5, 0.42])
        branch(ex, ey, len * (0.66 + hash(seed + ex + turn) * 0.1), a + turn + (hash(seed + ey + turn) - 0.5) * 0.3, width * 0.66);
    };
    branch(x, 0, h * 0.34, -Math.PI / 2, h * 0.055);
  }

  function bench(k, x) {
    for (const [y, h, col] of [[-22, 5, '#6b4a35'], [-38, 5, '#7a563e'], [-30, 4, '#6b4a35']]) k.rect(x - 34, y, 68, h, col);
    for (const dx of [-28, 24]) k.rect(x + dx, -40, 4, 40, '#1a1822');
    k.ledge(x - 34, -38, 68);
  }

  function barrel(k, x, color) {
    k.rect(x - 14, -40, 28, 40, color);
    for (const y of [-32, -20, -8]) k.rect(x - 15, y, 30, 2.5, 'rgba(0,0,0,0.35)');
    k.rect(x + 8, -40, 3, 40, 'rgba(255,255,255,0.14)');
    k.ledge(x - 14, -40, 28);
  }

  function railing(k, h, color, step) {
    k.rect(0, -h, k.w, 4, color);
    k.rect(0, -10, k.w, 3, color);
    for (let x = 0; x < k.w; x += step) k.rect(x, -h, 2.5, h, color);
    k.ledge(0, -h, k.w);
  }

  // бетонный забор с ромбами
  function slabFence(k, h, color) {
    for (let x = 0, n = 0; x < k.w; x += 116, n++) {
      const w = Math.min(112, k.w - x);
      k.rect(x, -h, w, h, color);
      if (w > 100) for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const cx = x + 16 + i * 27, cy = -h + 28 + j * (h - 34) / 2;
          k.poly([[cx - 10, cy], [cx, cy - 11], [cx + 10, cy], [cx, cy + 11]], 'rgba(255,255,255,0.07)');
          k.poly([[cx - 10, cy], [cx + 10, cy], [cx, cy + 11]], 'rgba(0,0,0,0.2)');
        }
      k.rect(x + w, -h - 4, 5, h + 4, '#1d1a26');
      k.ledge(x, -h, w);
      if (n % 2) k.slot(x + 56, -h / 2);
    }
  }

  function chainFence(k, h) {
    const { c } = k;
    c.save();
    c.beginPath();
    c.rect(0, -h, k.w, h);
    c.clip();
    c.strokeStyle = 'rgba(150,165,195,0.28)';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = -h; x < k.w; x += 12) { c.moveTo(x, 0); c.lineTo(x + h, -h); c.moveTo(x + h, 0); c.lineTo(x, -h); }
    c.stroke();
    c.restore();
    for (let x = 0; x < k.w; x += 100) k.rect(x, -h - 8, 4, h + 8, '#3b4152');
    k.rect(0, -h, k.w, 3, '#3b4152');
    k.ledge(0, -h, k.w);
  }

  // Ряд домов горизонта. win: [ширина, высота, шаг по x, шаг по y]
  function blocks(k, o) {
    for (let i = 0, x = -10 - k.rnd(1) * 40; x < k.w; i++) {
      const w = o.w[0] + k.rnd(i * 7 + 2) * (o.w[1] - o.w[0]), h = o.h[0] + k.rnd(i * 7 + 3) * (o.h[1] - o.h[0]), top = SKY_H - h;
      k.rect(x, top, w, h, o.color);
      k.rect(x + w - 2, top, 2, h, 'rgba(180,205,255,0.16)');
      if (o.win) {
        const [ww, wh, sx, sy] = o.win;
        for (let wy = top + 14, r = 0; wy < SKY_H - wh; wy += sy, r++)
          for (let wx = x + 9, n = 0; wx < x + w - ww - 5; wx += sx, n++) {
            const v = k.rnd(i * 53 + r * 11 + n);
            if (v < o.lit) k.rect(wx, wy, ww, wh, v < 0.02 ? 'rgba(120,200,255,0.55)' : v < 0.1 ? 'rgba(255,205,120,0.45)' : 'rgba(255,170,90,0.35)');
            else if (o.dark) k.rect(wx, wy, ww, wh, 'rgba(255,255,255,0.035)');
          }
      }
      if (o.roof) o.roof(k, x, top, w, i, o.color);
      else {
        k.rect(x, top, w, 2, 'rgba(180,205,255,0.22)');
        k.ledge(x, top, w);
      }
      x += w + (o.gap || 0) * k.rnd(i + 90);
    }
  }

  const gable = height => (k, x, top, w, i, color) => {
    const left = [x - 5, top + 1], peak = [x + w / 2, top - height], right = [x + w + 5, top + 1];
    k.poly([left, peak, right], color);
    k.line([peak, right], 2, 'rgba(180,205,255,0.25)');
    if (k.weather === 'snow') k.line([left, peak, right], 5, SNOW[0]);
    if (k.weather === 'leaves') leafPile(k.c, x, top - 2, w, i);
  };

  function domeRoof(k, x, top, w, i, color) {
    const { c } = k, snow = k.weather === 'snow';
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x + w / 2, top + 1, w / 2, 34, 0, Math.PI, 0); c.fill();
    c.strokeStyle = snow ? SNOW[0] : 'rgba(180,205,255,0.25)';
    c.lineWidth = snow ? 6 : 2;
    c.beginPath(); c.ellipse(x + w / 2, top + 1, w / 2 - 2, 33, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (k.weather === 'leaves') leafPile(c, x + w * 0.3, top - 30, w * 0.4, i);
  }

  function chimney(k, x, base, h, w, color, stripes) {
    k.poly([[x - w / 2, base], [x - w / 3, base - h], [x + w / 3, base - h], [x + w / 2, base]], color);
    if (stripes) for (let i = 0; i < 3; i++) k.rect(x - w / 2.6, base - h + 12 + i * 26, w / 1.3, 10, 'rgba(200,80,80,0.5)');
    k.ledge(x - w / 3, base - h, w / 1.5);
    k.light(x, base - h + 5, 14, '#ff4040', 1);
    k.smoke(x, base - h, w / 18);
  }

  function wires(k) {
    const { c } = k;
    for (let x = 0; x < k.w; x += 240) {
      k.rect(x, SKY_H - 230, 5, 230, '#12222f');
      k.rect(x - 24, SKY_H - 222, 52, 4, '#12222f');
      c.strokeStyle = 'rgba(120,160,175,0.35)';
      c.lineWidth = 1.5;
      for (const dx of [-20, 22]) {
        c.beginPath();
        c.moveTo(x + dx, SKY_H - 220);
        c.quadraticCurveTo(x + dx + 120, SKY_H - 190, x + dx + 240, SKY_H - 220);
        c.stroke();
      }
    }
  }

  function water(k, y, h) {
    const g = k.c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#1c5570');
    g.addColorStop(1, '#0a2438');
    k.c.fillStyle = g;
    k.c.fillRect(0, y, k.w, h);
    for (let i = 0; i < k.w / 9; i++)
      k.rect(k.rnd(i) * k.w, y + 3 + k.rnd(i + 0.5) * (h - 4), 8 + k.rnd(i + 0.3) * 30, 1.5, i % 7 ? 'rgba(150,210,235,0.2)' : 'rgba(255,215,140,0.4)');
  }

  function spire(k, x, h, color) {
    k.rect(x - 24, SKY_H - h * 0.72, 48, h * 0.72, color);
    k.poly([[x - 30, SKY_H - h * 0.72], [x, SKY_H - h], [x + 30, SKY_H - h * 0.72]], shadeHex(color, 1.3));
    k.disc(x, SKY_H - h * 0.6, 14, '#ffe9b8');
    k.light(x, SKY_H - h * 0.6, 32, '#ffe0a0');
    k.ledge(x - 28, SKY_H - h * 0.72, 56);
  }

  // решётчатая мачта
  function mast(k, x, base, h, w, color) {
    k.line([[x - w, base], [x - 1, base - h]], 2.5, color);
    k.line([[x + w, base], [x + 1, base - h]], 2.5, color);
    for (let i = 0; i < 8; i++) {
      const a = i / 8, b = (i + 1) / 8, wa = w * (1 - a), wb = w * (1 - b);
      k.line([[x - wa, base - h * a], [x + wb, base - h * b]], 1.5, color);
      k.line([[x + wa, base - h * a], [x - wb, base - h * b]], 1.5, color);
    }
  }

  function dish(k, x, y, r, angle, color = '#c9ccda') {
    const { c } = k;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath(); c.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath(); c.ellipse(0, 0, r, r * 0.2, 0, 0, 7); c.fill();
    k.line([[-r * 0.6, 0], [0, -r * 0.7], [r * 0.6, 0]], 2.5, color);
    k.disc(0, -r * 0.72, Math.max(2, r * 0.08), '#ff4040');
    c.restore();
  }

  const warm = ['#ffcf73', '#ffb75e', '#ffe0a0', '#f7a552'];

  // ---------- кварталы ----------
  // wall — фасад (0,0 — левый верхний угол, выше — крыша), yard — двор между домами (0 — земля),
  // far и near — горизонт, ground — мостовая, lamp — вид фонарей.
  const THEMES = {
    // кирпичные цеха, раскалённые окна, пилообразная крыша, дымящие трубы
    foundry: {
      ground: 'slabs', lamp: 'bell',
      wall(k) {
        const { w } = k;
        for (let x = 20; x + 92 < w; x += 92) { // пилообразные фонари крыши
          k.poly([[x, 0], [x, -48], [x + 88, 0]], '#2a1d26');
          k.poly([[x + 4, -4], [x + 4, -40], [x + 14, -35], [x + 14, -4]], k.rnd(x) > 0.4 ? '#e8772e' : '#34405f');
          k.line([[x, -48], [x + 88, 0]], 3, '#4a3540');
          if (k.weather === 'snow') k.line([[x, -50], [x + 88, -2]], 6, SNOW[0]);
          else k.ledge(x + 40, -24, 30);
        }
        k.bricks(0, 0, w, WALL, '#573238', 13, 36);
        k.rect(0, 204, w, 36, '#33222b');
        k.bays(124, (x, s, i) => {
          k.rect(x - 8, 14, 16, 226, '#683e42');
          k.rect(x - 11, 196, 22, 44, '#3c2932');
          if (i % 4 === 2) { // стальные ворота цеха
            const gx = x + s / 2 - 52;
            k.rect(gx - 6, 84, 116, 156, '#231a22');
            k.rect(gx, 92, 104, 148, '#4b4f5c');
            for (let j = 0; j < 8; j++) k.poly([[gx + j * 13, 92], [gx + j * 13 + 7, 92], [gx + j * 13 + 1, 104], [gx + j * 13 - 6, 104]], '#d8a420');
            for (let ry = 116; ry < 236; ry += 22) for (let rx = 8; rx < 100; rx += 22) k.disc(gx + rx, ry, 1.8, '#7a8090');
            k.rect(gx + 50, 104, 5, 136, '#ff8a2c'); // щель раскалённого цеха
            k.light(gx + 52, 190, 80, '#ff7a20');
            k.text(sign('foundry', 0, (i - 2) / 4 + 1), gx + 52, 68, 15, '#d8cfc4');
            k.slot(gx + 26, 170);
          } else {
            const hot = k.rnd(i) > 0.42;
            k.win(x + s / 2 - 31, 46, 62, 92, { arch: true, cols: 4, rows: 4, lit: hot ? k.pick(['#ff9a3c', '#ffb14d', '#ff7d2b'], i + 40) : '', frame: '#1d151d', sillColor: '#7c5a55' });
            if (hot) k.light(x + s / 2, 92, 62, '#ff8030');
            k.slot(x + s / 2 + 4, 184);
          }
        });
        // паропровод вдоль стены
        k.rect(0, 24, w, 11, '#6d7480');
        k.rect(0, 26, w, 2.5, '#a8b2c2');
        for (let x = 60; x < w; x += 124) k.rect(x, 21, 8, 17, '#4d535f');
        for (let x = 184; x < w; x += 496) { k.disc(x + 4, 29, 11, '#a83232'); k.disc(x + 4, 29, 5, '#3a2020'); }
        k.cornice(12, '#2c2028');
        for (let x = 300; x < w; x += 520) {
          k.rect(x, -74, 20, 74, '#4a2f35');
          k.rect(x - 4, -80, 28, 8, '#2c2028');
          k.ledge(x - 4, -80, 28);
          k.smoke(x + 10, -80, 0.9);
        }
      },
      far(k) {
        blocks(k, { w: [90, 190], h: [130, 200], color: '#1b1838' });
        for (let x = 90; x < k.w; x += 210) chimney(k, x + k.rnd(x) * 70, SKY_H - 120, 170 + k.rnd(x + 1) * 100, 34, '#1b1838');
      },
      near(k) {
        blocks(k, {
          w: [120, 220], h: [110, 180], color: '#16122a', win: [16, 26, 26, 50], lit: 0.3, gap: 20,
          roof(q, x, top, w) {
            for (let sx = x; sx + 40 <= x + w; sx += 40) {
              q.poly([[sx, top + 1], [sx, top - 26], [sx + 40, top + 1]], '#16122a');
              if (q.weather === 'snow') q.line([[sx, top - 26], [sx + 40, top]], 4, SNOW[0]);
              else q.ledge(sx + 16, top - 10, 14);
            }
          },
        });
        for (let x = 190; x < k.w; x += 470) chimney(k, x, SKY_H - 100, 235, 44, '#1d1730', true);
      },
      yard(k) {
        slabFence(k, 92, '#4d4550');
        k.each(300, (x, i) => {
          if (i % 2) { // ковш с остывающим металлом
            k.poly([[x - 50, -70], [x + 50, -70], [x + 34, 0], [x - 34, 0]], '#33313f');
            k.rect(x - 56, -78, 112, 10, '#4a4858');
            k.rect(x - 44, -79, 88, 4, '#ff8a2c');
            k.light(x, -80, 70, '#ff7a20');
            k.line([[x - 54, -74], [x, -128], [x + 54, -74]], 5, '#4a4858');
          } else {
            barrel(k, x - 34, '#7a3b2c');
            barrel(k, x, '#3f4e68');
            barrel(k, x + 34, '#7a3b2c');
            for (let j = 0; j < 4; j++) k.rect(x + 62, -10 - j * 11, 70 - j * 8, 9, j % 2 ? '#596072' : '#454b5c');
          }
        });
      },
    },

    // арочные ворота с трамваями, провода и рельсы
    depot: {
      ground: 'rails', lamp: 'bell',
      wall(k) {
        const { c, w } = k;
        k.rect(40, -34, w - 80, 34, '#26363a');
        for (let x = 48; x < w - 70; x += 34) k.rect(x, -28, 26, 22, k.rnd(x) > 0.55 ? '#ffd98a' : '#35506a');
        k.ledge(40, -34, w - 80);
        k.rect(0, 0, w, WALL, '#3c6a68');
        k.bricks(0, 196, w, 44, '#5c3a34', 11, 30);
        k.bays(172, (x, s, i) => {
          const gx = x + s / 2, open = i % 2 === 0;
          const arch = (r, color) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(gx - r, WALL);
            c.lineTo(gx - r, 124);
            c.arc(gx, 124, r, Math.PI, 0);
            c.lineTo(gx + r, WALL);
            c.fill();
          };
          arch(70, '#d3c188');
          arch(62, open ? '#0f141c' : '#6b4630');
          if (open) { // из ворот выглядывает трамвай
            k.rect(gx - 42, 96, 84, 134, i % 4 ? '#c9a227' : '#b5382f');
            k.rect(gx - 42, 168, 84, 26, '#e9dfc4');
            k.rect(gx - 36, 108, 72, 46, '#a9d4e8');
            k.rect(gx - 2, 108, 4, 46, '#2c2a33');
            k.rect(gx - 24, 84, 48, 13, '#16141d');
            k.text(String(i * 3 + 2), gx, 91, 11, '#ffcf5a');
            for (const dx of [-28, 28]) { k.disc(gx + dx, 206, 7, '#fff3c4'); k.light(gx + dx, 206, 46, '#ffe9a0'); }
            k.rect(gx - 46, 226, 92, 8, '#22202a');
          } else {
            for (const d of [-1, 1]) {
              k.rect(gx + (d < 0 ? -56 : 4), 122, 52, 34, '#22304a');
              k.line([[gx + d * 6, 232], [gx + d * 56, 172]], 4, '#4f3222');
            }
            k.rect(gx - 1.5, 64, 3, 176, '#2c1d16');
            k.slot(gx - 30, 190);
          }
          k.rect(gx - 13, 40, 26, 18, '#f0e8d0');
          k.text(String(i + 1), gx, 50, 13, '#23333a');
          k.rect(x - 6, 14, 12, 226, '#4f8380');
          if (i) k.light(x, 92, 26, '#ffdc9a');
        });
        k.rect(w / 2 - 150, 14, 300, 24, '#1a2a2e');
        k.text(sign('depot', 0), w / 2, 27, 17, '#ffd98a', 290);
        k.cornice(12, '#22383a');
        for (let x = 90; x < w; x += 210) { // опоры контактной сети
          k.rect(x, -84, 5, 84, '#1d2b30');
          k.rect(x - 22, -80, 49, 3, '#1d2b30');
          for (const dx of [-20, 24]) k.disc(x + dx, -76, 3, '#8a5a3a');
        }
        c.strokeStyle = 'rgba(150,190,200,0.35)';
        c.lineWidth = 1;
        for (const y of [-74, -70]) {
          c.beginPath();
          c.moveTo(0, y);
          for (let x = 90; x < w + 210; x += 210) c.quadraticCurveTo(x - 105, y + 16, x, y);
          c.stroke();
        }
      },
      far(k) { blocks(k, { w: [140, 260], h: [110, 170], color: '#14283a', win: [12, 10, 24, 34], lit: 0.12, roof: domeRoof }); },
      near(k) {
        blocks(k, { w: [170, 260], h: [90, 130], color: '#0f1e2a', win: [20, 18, 32, 40], lit: 0.25, gap: 40, roof: domeRoof });
        for (let x = 260; x < k.w; x += 620) { // водонапорная башня
          const y = SKY_H - 210;
          k.poly([[x - 24, SKY_H], [x - 15, y], [x + 15, y], [x + 24, SKY_H]], '#12222f');
          k.rect(x - 36, y - 60, 72, 62, '#152a38');
          k.poly([[x - 42, y - 60], [x, y - 94], [x + 42, y - 60]], '#1a3444');
          k.ledge(x - 36, y - 62, 72);
          k.light(x, y - 92, 14, '#ff4040', 1);
        }
        wires(k);
      },
      yard(k) {
        k.bricks(0, -64, k.w, 64, '#4a3a38', 11, 30);
        k.rect(0, -70, k.w, 7, '#24343a');
        k.ledge(0, -70, k.w);
        k.each(420, (x, i) => { // трамвай на отстое
          k.rect(x - 130, -112, 260, 92, i % 2 ? '#3d7a74' : '#b5382f');
          k.rect(x - 130, -54, 260, 12, '#e9dfc4');
          k.rect(x - 136, -120, 272, 10, '#23323a');
          for (let j = 0; j < 6; j++) k.rect(x - 120 + j * 41, -102, 34, 38, k.rnd(x + j) > 0.4 ? '#ffe3a2' : '#2c3d55');
          for (const dx of [-84, 84]) {
            k.rect(x + dx - 30, -20, 60, 10, '#1a1a22');
            k.disc(x + dx - 16, -10, 10, '#31313d');
            k.disc(x + dx + 16, -10, 10, '#31313d');
          }
          k.line([[x - 20, -120], [x + 8, -146], [x - 14, -170]], 3, '#23323a');
          k.rect(x - 32, -172, 36, 3, '#23323a');
          k.ledge(x - 136, -120, 272);
        });
      },
    },

    // лавки с полосатыми навесами, ящики с фруктами, гирлянды
    market: {
      ground: 'cobbles', lamp: 'bell',
      wall(k) {
        const { c, w } = k;
        k.rect(0, 0, w, 100, '#845239');
        k.rect(0, 96, w, 144, '#4a2f28');
        const stripes = [['#c8402f', '#efe3cc'], ['#2f7d5b', '#efe3cc'], ['#d99a2b', '#5a2c22'], ['#34689c', '#efe3cc'], ['#8a3d78', '#f0d9a8']];
        k.bays(134, (x, s, i) => {
          const open = k.rnd(i + 3) > 0.35, [a, b] = stripes[i % stripes.length];
          for (const dx of [0.28, 0.72]) { // окошки над лавкой, со ставнями
            k.win(x + s * dx - 13, 28, 26, 32, { lit: k.rnd(i + dx) > 0.6 ? k.pick(warm, i + dx) : '', sillColor: '#5c3728', frame: '#3a2219' });
            for (const d of [-28, 18]) {
              k.rect(x + s * dx + d, 26, 10, 36, '#2f6658');
              for (const y of [34, 46]) k.rect(x + s * dx + d + 1, y, 8, 2, '#1f4a40');
            }
          }
          k.rect(x + 5, 126, s - 10, 114, open ? '#2a1712' : '#6f7482');
          if (open) {
            const g = c.createLinearGradient(0, 126, 0, 200);
            g.addColorStop(0, 'rgba(255,190,90,0.75)');
            g.addColorStop(1, 'rgba(255,150,60,0.15)');
            c.fillStyle = g;
            c.fillRect(x + 5, 126, s - 10, 74);
            k.light(x + s / 2, 150, 66, '#ffb050');
            k.rect(x + 5, 196, s - 10, 44, '#7a4c2c');
            for (let j = 0; j < 4; j++) { // ящики с фруктами
              const bx = x + 12 + j * (s - 22) / 4, col = ['#d8352c', '#f09a2a', '#6aa834', '#e8cf3c', '#8a4ab0'][(i + j) % 5];
              for (let n = 0; n < 5; n++) k.disc(bx + 4 + n * 4.6, 186 - (n % 2) * 3, 3.6, col);
              k.rect(bx, 187, (s - 34) / 4, 13, '#a06a3c');
            }
          } else {
            for (let y = 132; y < 240; y += 9) k.rect(x + 5, y, s - 10, 2.5, 'rgba(0,0,0,0.22)');
            k.rect(x + s / 2 - 12, 226, 24, 5, '#33353f');
            k.slot(x + s / 2, 184);
          }
          const n = 8, sw = (s - 2) / n; // навес с фестонами
          for (let j = 0; j < n; j++) {
            c.fillStyle = j % 2 ? b : a;
            c.beginPath();
            c.moveTo(x + 8 + j * (s - 16) / n, 98);
            c.lineTo(x + 8 + (j + 1) * (s - 16) / n, 98);
            c.lineTo(x + 1 + (j + 1) * sw, 130);
            c.arc(x + 1 + (j + 0.5) * sw, 130, sw / 2, 0, Math.PI);
            c.closePath();
            c.fill();
          }
          k.ledge(x + 8, 98, s - 16);
          k.rect(x + s / 2 - 40, 76, 80, 17, '#2c1a15');
          k.text(sign('market', i), x + s / 2, 85, 12, '#ffd98a', 74);
          k.rect(x - 2, 96, 5, 144, '#33201a');
        });
        k.cornice(10, '#5e2f22', 12);
        for (let x = 0; x < w; x += 16) { c.fillStyle = '#7b3d2b'; c.beginPath(); c.arc(x + 8, 10, 8, 0, Math.PI); c.fill(); } // черепица
        for (let x = 0; x + 134 <= w; x += 134) { // гирлянда
          c.strokeStyle = '#1c1216';
          c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(x, 20); c.quadraticCurveTo(x + 67, 46, x + 134, 20); c.stroke();
          for (let j = 1; j < 6; j++) {
            const t = j / 6, y = 23 + 52 * t * (1 - t), col = ['#ffcf5a', '#ff6a5a', '#6ae0c0'][(j + x) % 3];
            k.disc(x + t * 134, y, 3, col);
            k.light(x + t * 134, y, 13, col);
          }
        }
        for (let x = 110; x < w - 110; x += 330) { // флюгер и ящики
          k.rect(x, -56, 3, 56, '#2a1c1c');
          k.poly([[x - 16, -56], [x + 20, -62], [x + 20, -50]], '#c9a227');
          for (let j = 0; j < 3; j++) k.rect(x + 46 + (j % 2) * 30, -22 - (j > 1 ? 22 : 0), 28, 21, j % 2 ? '#8a5c36' : '#74492b');
          k.ledge(x + 46, -44, 28);
        }
      },
      far(k) { blocks(k, { w: [70, 130], h: [110, 190], color: '#271a35', win: [8, 12, 20, 28], lit: 0.2, roof: gable(36) }); },
      near(k) {
        const { c } = k;
        blocks(k, { w: [80, 140], h: [90, 150], color: '#1d1326', win: [11, 15, 26, 34], lit: 0.32, roof: gable(30) });
        for (let x = 330; x < k.w; x += 780) { // купол крытого рынка
          const y = SKY_H - 150;
          k.rect(x - 110, y, 220, 150, '#24172e');
          c.fillStyle = '#2c1c38';
          c.beginPath(); c.arc(x, y, 92, Math.PI, 0); c.fill();
          for (let a = 1; a < 6; a++) k.line([[x, y - 92], [x - 92 + a * 30.6, y]], 1.5, 'rgba(255,190,120,0.25)');
          for (let j = -3; j < 4; j++) k.win(x + j * 30 - 9, y + 24, 18, 60, { arch: true, lit: '#f7a552', sill: 0, frame: '#1d1326' });
          k.rect(x - 4, y - 122, 8, 32, '#2c1c38');
          k.ledge(x - 30, y - 86, 60);
          k.ledge(x - 110, y, 18);
          k.ledge(x + 92, y, 18);
        }
      },
      yard(k) {
        const { c } = k;
        k.rect(0, -70, k.w, 70, '#5d3a2b');
        for (let x = 0; x < k.w; x += 22) k.rect(x, -76, 18, 76, k.rnd(x) > 0.5 ? '#70472f' : '#643f2b');
        k.ledge(0, -76, k.w);
        k.each(290, (x, i) => { // палатка
          const [a, b] = [['#c8402f', '#efe3cc'], ['#2f7d5b', '#f0d9a8'], ['#34689c', '#efe3cc']][i % 3];
          for (const dx of [-76, 72]) k.rect(x + dx, -128, 4, 128, '#33201a');
          for (let j = 0; j < 8; j++) {
            k.poly([[x, -176], [x - 92 + j * 23, -126], [x - 69 + j * 23, -126]], j % 2 ? b : a);
            c.beginPath(); c.arc(x - 80.5 + j * 23, -126, 11.5, 0, Math.PI); c.fill();
          }
          k.rect(x - 80, -50, 160, 50, '#7a4c2c');
          for (let j = 0; j < 9; j++) k.disc(x - 66 + j * 17, -60 - (j % 2) * 4, 8, ['#e8822a', '#6aa834', '#d8352c'][(i + (j > 4)) % 3]);
          k.rect(x - 84, -56, 168, 8, '#9a6238');
          k.disc(x, -112, 5, '#ffe0a0');
          k.light(x, -112, 60, '#ffb050');
          k.ledge(x - 50, -142, 100);
        });
      },
    },

    // дощатые лодочные сараи, река, мост с огнями
    quay: {
      ground: 'quay', lamp: 'lantern',
      wall(k) {
        const { c, w } = k;
        const paints = ['#3f6480', '#8a4436', '#d0cbb8', '#3c6b58', '#2f4668'];
        k.bays(210, (x, s, i) => {
          const col = paints[i % paints.length], gx = x + s / 2, trim = i % 5 === 2 ? '#3f6480' : '#e8e0cc';
          const roof = [[x - 2, 2], [gx, -62], [x + s + 2, 2]];
          k.poly(roof, shadeHex(col, 0.62));
          k.disc(gx, -24, 11, '#e8e0cc');
          k.disc(gx, -24, 7.5, k.rnd(i) > 0.5 ? '#ffcf73' : '#24385a');
          k.line(roof, k.weather === 'snow' ? 6 : 4, k.weather === 'snow' ? SNOW[0] : '#e8e0cc');
          k.rect(x, 0, s, WALL, shadeHex(col, 0.78));
          for (let px = x; px < x + s; px += 13) {
            k.rect(px, 0, 1.5, WALL, 'rgba(0,0,0,0.25)');
            if (k.rnd(px) > 0.6) k.rect(px, 0, Math.min(13, x + s - px), WALL, 'rgba(255,255,255,0.05)');
          }
          k.rect(gx - 53, 74, 106, 166, trim); // ворота с раскосами
          k.rect(gx - 48, 80, 96, 160, shadeHex(col, 0.55));
          for (const d of [-48, 1]) {
            k.line([[gx + d + 3, 84], [gx + d + 44, 236]], 4, trim);
            k.line([[gx + d + 44, 84], [gx + d + 3, 236]], 4, trim);
          }
          k.rect(gx - 2, 80, 4, 160, trim);
          k.rect(gx - 46, 46, 92, 18, '#10202e');
          k.text(sign('quay', 0, i + 3), gx, 56, 13, '#e8e0cc', 86);
          if (i % 2) { // спасательный круг
            c.lineWidth = 8;
            for (let a = 0; a < 8; a++) {
              c.strokeStyle = a % 2 ? '#e2432e' : '#f2eee2';
              c.beginPath(); c.arc(x + 28, 126, 15, a * Math.PI / 4, (a + 1) * Math.PI / 4); c.stroke();
            }
          } else { // якорь
            k.line([[x + 28, 108], [x + 28, 150]], 5, '#1a2430');
            c.beginPath(); c.arc(x + 28, 136, 15, 0.2, Math.PI - 0.2); c.stroke();
            k.disc(x + 28, 104, 5, '#1a2430');
          }
          k.slot(x + s - 26, 168);
          k.disc(x + s - 26, 78, 5, '#ffe0a0');
          k.light(x + s - 26, 78, 42, '#ffc870');
          k.rect(x - 3, 0, 6, WALL, trim);
        });
        k.rect(0, 222, w, 18, 'rgba(20,60,60,0.5)'); // след от паводка
        k.cornice(8, '#1c2a38', 10);
      },
      far(k) {
        const { c } = k, y = SKY_H - 96;
        blocks(k, { w: [80, 170], h: [130, 190], color: '#12284a', win: [6, 9, 17, 24], lit: 0.2 });
        k.rect(0, y, k.w, 11, '#0c1c36'); // мост через реку
        for (let x = 60; x < k.w; x += 420) {
          for (const dx of [0, 250]) { k.rect(x + dx - 6, y - 110, 12, 206, '#0c1c36'); k.light(x + dx, y - 110, 14, '#ff4040', 1); }
          c.strokeStyle = '#0c1c36';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(x - 170, y);
          c.quadraticCurveTo(x - 50, y - 20, x, y - 106);
          c.quadraticCurveTo(x + 125, y + 60, x + 250, y - 106);
          c.stroke();
          for (let j = 1; j < 10; j++) {
            const t = j / 10, cy = (1 - t) ** 2 * (y - 106) + 2 * t * (1 - t) * (y + 60) + t * t * (y - 106);
            k.rect(x + t * 250, cy, 1.5, y - cy, '#0c1c36');
            k.light(x + t * 250, cy, 9, '#ffd98a');
          }
        }
        for (let x = 20; x < k.w; x += 60) k.light(x, y - 2, 11, '#ffc870');
        water(k, SKY_H - 84, 84);
      },
      near(k) {
        water(k, SKY_H - 58, 58);
        for (let x = 40; x < k.w; x += 120 + k.rnd(x) * 90) { // яхты
          const h = 120 + k.rnd(x + 2) * 90, y = SKY_H - 52;
          k.poly([[x - 42, y - 8], [x + 46, y - 8], [x + 32, y + 12], [x - 30, y + 12]], '#0c1a2c');
          k.rect(x - 14, y - 22, 34, 14, '#13263e');
          if (k.rnd(x + 5) > 0.4) { k.rect(x - 8, y - 18, 7, 6, '#ffcf73'); k.light(x - 4, y - 15, 16, '#ffcf73'); }
          k.rect(x, y - h, 3, h - 8, '#0c1a2c');
          k.line([[x - 40, y - 8], [x + 1, y - h], [x + 44, y - 8]], 1, 'rgba(160,190,220,0.4)');
          k.poly([[x + 4, y - h + 14], [x + 4, y - 30], [x + 12, y - 28]], '#2a4462');
          k.ledge(x - 14, y - 22, 34);
        }
        for (let x = 520; x < k.w; x += 1100) { // маяк
          const b = SKY_H - 30;
          k.poly([[x - 24, b], [x - 14, b - 220], [x + 14, b - 220], [x + 24, b]], '#2a3850');
          for (let j = 0; j < 3; j++) k.rect(x - 20 + j * 2, b - 60 - j * 64, 40 - j * 4, 26, '#6e3038');
          k.rect(x - 18, b - 228, 36, 8, '#16243a');
          k.rect(x - 10, b - 252, 20, 24, '#ffe9a8');
          k.poly([[x - 15, b - 252], [x, b - 270], [x + 15, b - 252]], '#16243a');
          k.light(x, b - 240, 90, '#ffe9a8', 1);
          k.ledge(x - 18, b - 228, 36);
        }
      },
      yard(k) {
        railing(k, 46, '#27405a', 18);
        for (let x = 60; x < k.w; x += 160) { k.rect(x, -56, 9, 56, '#1c3048'); k.disc(x + 4.5, -60, 6, '#27405a'); }
        k.each(340, (x, i) => {
          if (i % 2) { // лодка на подставке
            k.poly([[x - 104, -66], [x + 112, -72], [x + 78, -24], [x - 76, -24]], i % 4 === 1 ? '#b5382f' : '#3c6b58');
            k.poly([[x - 98, -56], [x + 104, -61], [x + 96, -50], [x - 90, -46]], '#f2eee2');
            k.rect(x - 34, -92, 56, 26, '#d8d2c0');
            for (const dx of [-26, -2]) k.rect(x + dx, -86, 18, 13, '#25405e');
            for (const dx of [-52, 46]) k.poly([[x + dx - 12, 0], [x + dx, -28], [x + dx + 12, 0]], '#4c3626');
            k.ledge(x - 34, -92, 56);
          } else { // сети и причальная тумба
            k.poly([[x - 60, 0], [x - 20, -74], [x + 20, -70], [x + 64, 0]], 'rgba(90,140,140,0.5)');
            for (let j = 0; j < 9; j++) k.line([[x - 56 + j * 14, 0], [x - 18 + j * 4.6, -72]], 1, 'rgba(190,220,220,0.4)');
            for (const dx of [-44, 30]) k.disc(x + dx, -8, 9, '#e8822a');
            k.rect(x + 82, -24, 22, 24, '#1a2430');
            k.rect(x + 78, -28, 30, 8, '#26374a');
            k.ledge(x - 20, -74, 40);
          }
        });
      },
    },

    // гофрированный склад, погрузочные доки, вагоны и краны
    freight: {
      ground: 'rails', lamp: 'bell',
      wall(k) {
        const { c, w } = k;
        k.rect(0, 0, w, WALL, '#59616d');
        for (let x = 0; x < w; x += 9) { k.rect(x, 0, 4, WALL, 'rgba(0,0,0,0.18)'); k.rect(x + 5, 0, 1.5, WALL, 'rgba(220,235,255,0.1)'); }
        for (let i = 0; i < w / 90; i++) { // ржавчина
          const h = 30 + k.rnd(i + 9) * 90, g = c.createLinearGradient(0, 14, 0, 14 + h);
          g.addColorStop(0, 'rgba(150,76,34,0.65)');
          g.addColorStop(1, 'rgba(150,76,34,0)');
          k.rect(k.rnd(i) * (w - 30), 14, 8 + k.rnd(i + 5) * 22, h, g);
        }
        k.rect(0, 206, w, 34, '#3f3f49');
        for (let x = 8; x < w - 12; x += 24) k.poly([[x, 206], [x + 12, 206], [x + 4, 214], [x - 8, 214]], '#d8a420');
        k.bays(158, (x, s, i) => {
          const gx = x + s / 2 - 52, state = Math.floor(k.rnd(i + 1) * 3);
          k.rect(gx - 8, 92, 120, 114, '#17171d');
          if (state === 0) { // открытый док с ящиками
            k.rect(gx, 98, 104, 108, '#c98a3e');
            k.light(gx + 52, 140, 70, '#ffb050');
            for (let j = 0; j < 5; j++) {
              const bx = gx + 8 + (j % 3) * 31, by = 178 - Math.floor(j / 3) * 30;
              k.rect(bx, by, 28, 28, '#7c5230');
              k.line([[bx, by], [bx + 28, by + 28]], 2, '#5a3a20');
              k.rect(bx, by, 28, 2, '#a0703f');
            }
          } else {
            k.rect(gx, 98, 104, 108, state === 1 ? '#8d95a3' : '#39617c');
            for (let y = 104; y < 206; y += 12) k.rect(gx, y, 104, 2.5, 'rgba(0,0,0,0.25)');
            k.slot(gx + 52, 158);
          }
          k.poly([[gx - 16, 84], [gx + 120, 84], [gx + 110, 70], [gx - 6, 70]], '#2b3038');
          k.ledge(gx - 6, 70, 116);
          k.text(String(i + 1).padStart(2, '0'), gx + 52, 46, 32, 'rgba(240,235,215,0.75)');
          k.disc(x + 4, 78, 5, '#fff0c0');
          k.light(x + 4, 78, 40, '#ffd98a');
          for (const dx of [2, 92]) k.rect(gx + dx, 206, 10, 22, '#15151a');
        });
        k.cornice(10, '#2b3038');
        for (const d of [-60, 56]) k.rect(w - 130 + d, -20, 4, 20, '#343a46'); // вывеска на крыше
        k.rect(w - 210, -46, 160, 28, '#1f2a36');
        k.text(sign('freight', 0, 5), w - 130, -31, 18, '#ffd60a', 150);
        k.light(w - 130, -32, 70, '#ffc020');
        k.ledge(w - 210, -46, 160);
        for (let x = 70; x < w - 230; x += 150) { // дефлекторы на крыше, вывеску не заслоняют
          k.rect(x - 5, -18, 10, 18, '#4a525e');
          k.disc(x, -27, 13, '#7b8696');
          for (let j = -2; j < 3; j++) k.line([[x + j * 5, -38], [x + j * 5, -16]], 1.5, '#4a525e');
          k.ledge(x - 10, -38, 20);
        }
        for (let x = 240; x < w; x += 480) { // прожекторы
          k.rect(x, -110, 5, 110, '#343a46');
          k.rect(x - 24, -120, 53, 13, '#343a46');
          for (const dx of [-16, 0, 16]) { k.disc(x + 2 + dx, -113, 5, '#fff6d8'); k.light(x + 2 + dx, -113, 34, '#fff0c0'); }
        }
      },
      far(k) {
        blocks(k, { w: [90, 180], h: [70, 130], color: '#1d1f33', win: [10, 8, 24, 26], lit: 0.1 });
        for (let x = 130; x < k.w; x += 330) { // козловые краны
          const y = SKY_H - 260;
          for (const dx of [-80, 80]) k.line([[x + dx, y], [x + dx * 1.15, SKY_H]], 9, '#1d1f33');
          k.rect(x - 150, y - 14, 300, 16, '#1d1f33');
          k.line([[x + 30, y], [x + 30, y + 70]], 2, '#1d1f33');
          k.rect(x + 8, y + 70, 44, 22, '#33304a');
          k.ledge(x - 150, y - 14, 300);
          for (const dx of [-146, 146]) k.light(x + dx, y - 16, 12, '#ff4040', 1);
        }
      },
      near(k) {
        const cols = ['#5c2f34', '#27485c', '#5c4a24', '#2c4f3e', '#3e3550'];
        for (let x = -20, i = 0; x < k.w; x += 112, i++) { // штабели контейнеров
          const n = 2 + Math.floor(k.rnd(i) * 4);
          for (let j = 0; j < n; j++) {
            const y = SKY_H - 40 - j * 38, cx = x + (k.rnd(i * 9 + j) - 0.5) * 10;
            k.rect(cx, y, 106, 36, shadeHex(k.pick(cols, i * 5 + j), 0.75));
            for (let r = 6; r < 104; r += 8) k.rect(cx + r, y + 3, 3, 30, 'rgba(0,0,0,0.22)');
            if (j === n - 1) k.ledge(cx, y, 106);
          }
        }
        for (let x = 420; x < k.w; x += 700) {
          k.rect(x, SKY_H - 300, 6, 300, '#191a28');
          k.rect(x - 16, SKY_H - 310, 38, 12, '#191a28');
          k.light(x + 3, SKY_H - 304, 60, '#fff0c0');
        }
      },
      yard(k) {
        const { c } = k;
        chainFence(k, 88);
        k.each(400, (x, i) => {
          if (i % 2) { // товарный вагон
            k.rect(x - 140, -124, 280, 100, '#6b3a2c');
            for (let j = 0; j < 14; j++) k.rect(x - 140 + j * 20, -124, 2, 100, 'rgba(0,0,0,0.3)');
            k.rect(x - 42, -118, 84, 94, '#54301f');
            k.line([[x - 38, -28], [x + 38, -114]], 4, '#3c2217');
            k.rect(x - 146, -131, 292, 8, '#3a2420');
            k.ledge(x - 146, -131, 292);
          } else { // цистерна с той самой краской
            c.fillStyle = '#8b8e98';
            c.beginPath(); c.roundRect(x - 138, -118, 276, 84, 40); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.18)';
            c.beginPath(); c.roundRect(x - 120, -110, 240, 14, 7); c.fill();
            k.rect(x - 18, -130, 36, 14, '#6d707a');
            k.rect(x - 70, -90, 140, 24, '#2c2e38');
            k.text(sign('tank', 0), x, -77, 17, '#c9ccd6', 132);
            k.ledge(x - 100, -118, 200);
          }
          k.rect(x - 140, -28, 280, 9, '#1a1a22');
          for (const dx of [-104, -74, 74, 104]) { k.disc(x + dx, -12, 12, '#2c2c38'); k.disc(x + dx, -12, 4, '#565866'); }
        });
      },
    },

    // панельные дома, балконы с бельём, качели во дворе
    estate: {
      ground: 'asphalt', lamp: 'bell',
      wall(k) {
        const { w } = k;
        const rail = ['#4f7a96', '#b06a3e', '#6b8a4e', '#8a5a80', '#a09a86'], white = '#d8d4e0';
        k.bays(126, (x, s, i) => {
          for (const y of [0, 120]) {
            k.rect(x, y, s, 120, k.rnd(i * 3 + y) > 0.5 ? '#6f6b82' : '#676379');
            for (let j = 0; j < 40; j++) k.rect(x + k.rnd(i * 40 + j + y) * s, y + k.rnd(i * 41 + j + y) * 118, 2, 2, 'rgba(255,255,255,0.06)');
          }
          k.rect(x - 2, 0, 4, WALL, '#4a465a');
          const lit = n => { const v = k.rnd(i * 5 + n); return v > 0.78 ? '#8fb6ff' : v > 0.36 ? k.pick(warm, i + n) : ''; };
          const curtain = k.pick(['rgba(190,70,60,0.6)', 'rgba(70,120,90,0.6)', 'rgba(240,235,220,0.6)', 'rgba(90,70,140,0.6)'], i + 21);
          if (i % 2) { // балкон
            k.win(x + 22, 30, 34, 52, { lit: lit(0), curtain, sill: 0, frame: white });
            k.win(x + 66, 30, 26, 74, { lit: lit(0), cols: 1, sill: 0, frame: white });
            if (k.rnd(i + 50) > 0.35) { // бельё
              k.line([[x + 12, 26], [x + s - 12, 24]], 1, '#cfd3e0');
              [['#e8e4da', 15, 22], ['#c8402f', 11, 16], ['#34689c', 13, 24], ['#e8c23c', 9, 13]].forEach(([col, lw, lh], j) => k.rect(x + 18 + j * 22, 26, lw, lh, col));
            } else { k.disc(x + s - 20, 60, 12, '#b9bccb'); k.disc(x + s - 18, 58, 8, '#8d90a2'); }
            k.rect(x + 10, 74, s - 20, 34, rail[i % rail.length]);
            for (let j = 0; j < 9; j++) k.rect(x + 14 + j * (s - 28) / 9, 78, 3, 26, 'rgba(0,0,0,0.22)');
            k.rect(x + 6, 106, s - 12, 6, '#3d3a4c');
            k.ledge(x + 10, 74, s - 20);
          } else {
            k.win(x + s / 2 - 30, 32, 60, 50, { lit: lit(1), curtain, frame: white, cols: 3, rows: 1 });
            if (k.rnd(i + 70) > 0.5) { k.rect(x + s / 2 + 8, 94, 30, 20, '#b9bccb'); k.disc(x + s / 2 + 23, 104, 7, '#6d7080'); }
          }
          if (i % 5 === 2) { // подъезд
            const gx = x + s / 2;
            k.rect(gx - 30, 150, 60, 90, '#3a2c34');
            k.rect(gx - 25, 156, 50, 84, '#6b3e2e');
            k.rect(gx - 1, 156, 2, 84, '#2c1a16');
            k.rect(gx + 32, 184, 9, 14, '#20202a');
            k.disc(gx + 36, 188, 2, '#39d353');
            k.poly([[gx - 48, 146], [gx + 48, 146], [gx + 42, 134], [gx - 42, 134]], '#3d3a4c');
            k.ledge(gx - 42, 134, 84);
            k.text(sign('estate', 0, (i - 2) / 5 + 1), gx, 126, 11, '#f0ead8', 100);
            k.disc(gx, 150, 4, '#ffe0a0');
            k.light(gx, 152, 46, '#ffc870');
          } else {
            k.win(x + s / 2 - 28, 134, 56, 40, { lit: lit(2), curtain, frame: white, cols: 3, rows: 1 });
            if (k.rnd(i + 33) > 0.5) for (let j = 0; j < 6; j++) k.rect(x + s / 2 - 26 + j * 10, 134, 2, 40, '#2c2a38'); // решётка первого этажа
            k.slot(x + 18, 198);
          }
          k.rect(x + 20, 222, 26, 10, '#1a1822');
        });
        k.rect(0, 118, w, 3, '#4a465a');
        k.cornice(9, '#3d3a4c', 4);
        for (let x = 160; x < w - 150; x += 420) { // машинное отделение лифта и антенна
          k.rect(x, -50, 84, 50, '#5a566a');
          k.rect(x + 12, -38, 24, 38, '#33303f');
          k.rect(x - 4, -56, 92, 7, '#3d3a4c');
          k.ledge(x - 4, -56, 92);
          k.rect(x + 130, -82, 3, 82, '#23212d');
          for (const [y, l] of [[-78, 34], [-68, 26], [-58, 18]]) k.rect(x + 131 - l / 2, y, l, 2, '#23212d');
        }
      },
      far(k) { blocks(k, { w: [110, 210], h: [210, 330], color: '#1a1c44', win: [7, 8, 15, 19], lit: 0.22, gap: 40 }); },
      near(k) {
        blocks(k, {
          w: [150, 300], h: [190, 280], color: '#141530', win: [10, 12, 21, 27], lit: 0.34, dark: true, gap: 70,
          roof(q, x, top, w, i) {
            for (let j = 1; j < w / 42; j++) q.rect(x + j * 42, top, 1.5, 300, 'rgba(0,0,0,0.35)');
            q.rect(x + w * 0.3, top - 20, 40, 20, '#141530');
            q.rect(x + w * 0.7, top - 34, 2, 34, '#141530');
            q.ledge(x, top, w);
            if (i % 2) q.light(x + w * 0.7, top - 34, 12, '#ff4040', 1);
          },
        });
      },
      yard(k) {
        for (let x = 0; x < k.w; x += 15) { k.rect(x, -34, 9, 34, '#4f7a96'); k.poly([[x, -34], [x + 4.5, -40], [x + 9, -34]], '#4f7a96'); }
        k.rect(0, -24, k.w, 4, '#3b5f78');
        k.ledge(0, -38, k.w);
        k.each(330, (x, i) => {
          tree(k, x - 112, 190, x);
          if (i % 2) { // горка
            k.line([[x - 24, 0], [x - 24, -96], [x + 6, -96], [x + 6, 0]], 5, '#c8402f');
            for (let y = -80; y < 0; y += 18) k.rect(x - 24, y, 30, 3, '#c8402f');
            k.line([[x + 6, -92], [x + 62, -22], [x + 84, -16]], 9, '#d9a42b');
            k.rect(x - 28, -98, 40, 6, '#34689c');
            k.ledge(x - 28, -98, 40);
          } else { // качели
            for (const dx of [-30, 60]) k.line([[x + dx - 16, 0], [x + dx, -104], [x + dx + 16, 0]], 5, '#c8402f');
            for (const dx of [-8, 28]) {
              for (const r of [0, 18]) k.line([[x + dx + r, -104], [x + dx + r, -28]], 1.5, '#b9bccb');
              k.rect(x + dx - 3, -28, 24, 4, '#34689c');
            }
            k.rect(x - 34, -108, 98, 5, '#c8402f');
            k.ledge(x - 34, -108, 98);
          }
          bench(k, x + 130);
        });
      },
    },

    // колонны, высокие окна, плющ, деревья
    campus: {
      ground: 'tiles', lamp: 'lantern',
      wall(k) {
        const { c, w } = k, m = w * 0.8;
        k.rect(0, 0, w, WALL, '#8f7c62');
        for (let y = 60; y < 214; y += 26) k.rect(0, y, w, 1.5, 'rgba(0,0,0,0.12)');
        k.rect(0, 14, w, 34, '#a3906f');
        for (let x = 6; x < w - 10; x += 18) k.rect(x, 40, 10, 8, '#7b6a52'); // зубчики фриза
        k.bays(104, (x, s, i) => {
          const gx = x + s / 2;
          if (i % 5 === 2) { // портал
            k.rect(gx - 38, 92, 76, 148, '#a3906f');
            c.fillStyle = '#4a2f22';
            c.beginPath(); c.moveTo(gx - 28, 240); c.lineTo(gx - 28, 132); c.arc(gx, 132, 28, Math.PI, 0); c.lineTo(gx + 28, 240); c.fill();
            c.fillStyle = '#ffcf73';
            c.beginPath(); c.arc(gx, 130, 22, Math.PI, 0); c.fill();
            for (const a of [-12, 0, 12]) k.line([[gx, 130], [gx + a * 1.6, 108]], 2, '#4a2f22');
            for (const d of [-13, 13]) for (const y of [142, 186]) k.rect(gx + d - 9, y, 18, 34, '#5f3d2c');
            k.light(gx, 126, 60, '#ffc870');
            k.text(sign('campus', 0, (i - 2) / 5 + 1), gx, 78, 13, '#3a2c20', s - 30);
            k.rect(gx - 44, 226, 88, 7, '#b5a383');
            k.rect(gx - 50, 233, 100, 7, '#c4b392');
          } else {
            k.win(gx - 21, 78, 42, 92, { arch: true, cols: 2, rows: 4, lit: k.rnd(i) > 0.55 ? k.pick(warm, i + 3) : '', frame: '#e0d4b8', sillColor: '#b5a383' });
            if (k.rnd(i + 12) > 0.6) for (let j = 0; j < 90; j++) { // плющ
              const t = k.rnd(i * 91 + j);
              leaf(c, x + 14 + k.rnd(i * 92 + j) * (54 - t * 26), 238 - t * 170, 4.5, k.rnd(j) * 6,
                k.weather === 'leaves' ? k.pick(['#a8442a', '#c94f2a', '#8a3a2a'], j) : ['#2c5a3c', '#376b47', '#234a33'][j % 3]);
            } else k.slot(gx, 206);
          }
        });
        k.bays(104, (x, s, i) => { // колонны
          const g = c.createLinearGradient(x - 10, 0, x + 10, 0);
          g.addColorStop(0, '#857256'); g.addColorStop(0.6, '#d6c8a6'); g.addColorStop(1, '#9c896a');
          k.rect(x - 9, 58, 18, 164, g);
          k.rect(x - 14, 48, 28, 10, '#c4b392');
          k.rect(x - 14, 220, 28, 20, '#b5a383');
          if (i % 5 === 1 || i % 5 === 4) { // факультетский штандарт
            k.poly([[x - 17, 62], [x + 17, 62], [x + 17, 136], [x, 122], [x - 17, 136]], i % 2 ? '#14655d' : '#24365e');
            Designs.drawFox(c, x, 90, 26);
          }
        });
        k.cornice(14, '#c4b392', 10);
        for (let x = 0; x < w; x += 15) k.rect(x + 4, -18, 5, 18, '#b5a383'); // балюстрада
        k.rect(-6, -23, w + 12, 6, '#c4b392');
        k.ledge(-6, -23, w + 12);
        k.rect(m - 38, -96, 76, 96, '#8f7c62'); // башенка с часами
        k.poly([[m - 48, -96], [m, -142], [m + 48, -96]], '#3f5a52');
        k.ledge(m - 44, -97, 88);
        k.disc(m, -56, 25, '#e0d4b8');
        k.disc(m, -56, 21, '#fff3cf');
        k.light(m, -56, 60, '#ffe9b0');
        k.line([[m, -72], [m, -56], [m + 11, -50]], 3, '#2a2420');
      },
      far(k) {
        blocks(k, { w: [110, 200], h: [120, 180], color: '#16243f', win: [7, 15, 18, 30], lit: 0.2, roof: gable(40) });
        for (let x = 220; x < k.w; x += 560) spire(k, x, 310, '#16243f');
      },
      near(k) {
        blocks(k, { w: [150, 230], h: [90, 130], color: '#122032', win: [10, 24, 24, 42], lit: 0.3, gap: 110, roof: gable(34) });
        k.c.save();
        k.c.translate(0, SKY_H);
        for (let x = 30; x < k.w; x += 130) tree(k, x + k.rnd(x) * 60, 170 + k.rnd(x + 1) * 70, x);
        k.c.restore();
      },
      yard(k) {
        k.rect(0, -22, k.w, 22, '#7b6a52');
        railing(k, 74, '#1c2430', 13);
        for (let x = 0; x < k.w; x += 180) {
          k.rect(x, -90, 20, 90, '#8f7c62');
          k.rect(x - 4, -96, 28, 8, '#c4b392');
          k.ledge(x - 4, -96, 28);
        }
        k.each(340, (x, i) => {
          tree(k, x - 96, 230, x + 3);
          bench(k, x + 4);
          if (i % 2) { // памятник профессору
            const bronze = '#4f6a62';
            k.rect(x + 82, -52, 56, 52, '#9c896a');
            k.rect(x + 76, -58, 68, 8, '#c4b392');
            k.poly([[x + 92, -58], [x + 98, -112], [x + 122, -112], [x + 130, -58]], bronze);
            k.disc(x + 110, -124, 12, bronze);
            k.rect(x + 94, -142, 32, 5, '#3f5a52');
            k.poly([[x + 122, -100], [x + 142, -92], [x + 138, -86], [x + 122, -90]], bronze);
            k.ledge(x + 94, -143, 32);
            k.ledge(x + 76, -58, 18);
          }
        });
      },
    },

    // бетон, ленточные окна, экраны, тарелки и сама вышка
    tower: {
      ground: 'asphalt', lamp: 'bell',
      wall(k) {
        const { w } = k;
        k.rect(0, 0, w, WALL, '#4b4858');
        for (let x = 0; x < w; x += 84) k.rect(x, 0, 2, WALL, 'rgba(0,0,0,0.3)');
        for (const y of [28, 88]) { // ленточное остекление аппаратных
          k.rect(0, y - 5, w, 44, '#23212e');
          for (let x = 6, i = 0; x + 36 < w; x += 42, i++) {
            const v = k.rnd(i + y);
            k.rect(x, y, 37, 34, v > 0.8 ? '#7fd4ff' : v > 0.66 ? '#b08aff' : v > 0.5 ? '#5aa0c8' : '#1c2740');
            if (v > 0.8) { k.rect(x + 8, y + 22, 14, 9, '#14202e'); k.light(x + 18, y + 17, 32, '#6ac0ff', v > 0.93 ? 2 : 0); }
          }
          k.rect(-4, y + 39, w + 8, 5, '#5f5c6e');
          k.ledge(-4, y + 39, w + 8);
        }
        k.bays(220, (x, s, i) => {
          const gx = x + s / 2;
          if (i % 2 === 0) { // большой экран с настроечной таблицей
            k.rect(gx - 64, 22, 128, 108, '#0d0c12');
            ['#e8e8e8', '#e0d030', '#30c8d0', '#30b848', '#c840b0', '#d03030', '#3048c8'].forEach((col, j) => k.rect(gx - 58 + j * 16.6, 28, 16.6, 66, col));
            ['#3048c8', '#111', '#c840b0', '#111', '#30c8d0', '#111', '#e8e8e8'].forEach((col, j) => k.rect(gx - 58 + j * 16.6, 94, 16.6, 10, col));
            k.rect(gx - 58, 104, 116, 20, '#1d1d24');
            k.light(gx, 76, 105, '#a0b0ff', 2);
            k.rect(gx - 46, 146, 92, 24, '#2a0d12');
            k.text(sign('tower', 0), gx, 159, 16, '#ff5050', 84);
            k.light(gx, 158, 56, '#ff3030', 1);
            k.rect(gx - 26, 180, 52, 60, '#23212e');
            k.rect(gx - 21, 185, 20, 55, '#5aa0c8');
            k.rect(gx + 1, 185, 20, 55, '#5aa0c8');
            k.ledge(gx - 30, 178, 60);
          } else { // тарелка на кронштейне и щит с кабелями
            k.line([[gx, 172], [gx + 20, 154]], 6, '#23212e');
            dish(k, gx + 22, 158, 30, 0.5);
            k.rect(gx - 70, 160, 40, 56, '#6b6879');
            ['#39d353', '#ffd60a', '#ff4040', '#39d353'].forEach((col, j) => k.disc(gx - 60 + j * 7, 170, 2, col));
            ['#c8402f', '#22202a', '#34689c'].forEach((col, j) => k.line([[gx - 62 + j * 10, 160], [gx - 62 + j * 10, 134]], 3, col));
            k.slot(gx + 78, 188);
          }
          k.slot(x + 28, 188);
        });
        k.cornice(10, '#2e2b3a', 4);
        for (let x = 130; x < w; x += 290) { mast(k, x, 0, 124, 13, '#8a3040'); k.light(x, -126, 20, '#ff4040', 1); }
      },
      far(k) {
        blocks(k, { w: [80, 170], h: [90, 160], color: '#271a48', win: [7, 8, 17, 22], lit: 0.16 });
        { // телевышка — главный ориентир квартала
          const x = 460, y = SKY_H;
          k.poly([[x - 70, y], [x - 12, y - 250], [x + 12, y - 250], [x + 70, y]], '#31215a');
          k.poly([[x - 40, y], [x, y - 110], [x + 40, y]], '#271a48');
          k.poly([[x - 12, y - 250], [x - 46, y - 278], [x - 46, y - 298], [x + 46, y - 298], [x + 46, y - 278], [x + 12, y - 250]], '#3a2868');
          for (let j = -4; j < 5; j++) k.rect(x + j * 10 - 3, y - 292, 6, 8, '#ffd98a');
          k.ledge(x - 46, y - 298, 92);
          k.poly([[x - 9, y - 298], [x - 2, y - 440], [x + 2, y - 440], [x + 9, y - 298]], '#c04a58');
          for (let j = 0; j < 4; j++) k.rect(x - 8 + j, y - 326 - j * 32, 16 - j * 2, 14, '#e8e4f0');
          for (const h of [300, 360, 440]) k.light(x, y - h, 24, '#ff4040', 1);
          k.light(x, y - 288, 80, '#ffc870');
        }
      },
      near(k) {
        blocks(k, { w: [130, 240], h: [80, 140], color: '#1b1230', win: [26, 7, 32, 20], lit: 0.3, gap: 30 });
        for (let x = 170; x < k.w; x += 380) dish(k, x, SKY_H - 178, 44, -0.5, '#2c2046');
        for (let x = 330; x < k.w; x += 520) { mast(k, x, SKY_H, 310, 26, '#2c2046'); k.light(x, SKY_H - 312, 18, '#ff4040', 1); }
      },
      yard(k) {
        chainFence(k, 96);
        k.each(360, (x, i) => {
          if (i % 2) { // передвижная телестанция
            k.rect(x - 92, -92, 140, 74, '#e0dce8');
            k.poly([[x + 48, -74], [x + 78, -70], [x + 94, -44], [x + 94, -18], [x + 48, -18]], '#e0dce8');
            k.poly([[x + 54, -68], [x + 74, -65], [x + 86, -46], [x + 54, -46]], '#2c3d55');
            k.rect(x - 92, -54, 140, 12, '#c8324a');
            k.text('TV', x - 30, -72, 20, '#c8324a');
            for (const dx of [-60, 60]) { k.disc(x + dx, -14, 14, '#17161d'); k.disc(x + dx, -14, 6, '#8a8898'); }
            dish(k, x - 40, -110, 24, -0.6);
            k.ledge(x - 92, -92, 140);
          } else {
            k.rect(x - 38, -26, 76, 26, '#5f5c6e');
            k.line([[x, -26], [x, -86]], 10, '#3a3748');
            dish(k, x, -104, 62, -0.55);
            k.ledge(x - 38, -26, 76);
          }
        });
      },
    },

    // парадный камень, пилястры, флаги, ратуша с часами
    cityhall: {
      ground: 'checker', lamp: 'lantern',
      wall(k) {
        const { c, w } = k, m = Math.min(w / 2, 135), pale = '#c0b5b8';
        k.rect(0, 0, w, WALL, '#8a7f86');
        for (let y = 128, r = 0; y < WALL; y += 19, r++) // руст первого этажа
          for (let x = (r % 2) * 24; x < w - 20; x += 48) { const bw = Math.min(46, w - x); k.rect(x, y, bw, 17, '#746a73'); k.rect(x, y, bw, 2, 'rgba(255,255,255,0.12)'); }
        k.rect(0, 120, w, 8, '#b0a5aa');
        k.ledge(0, 120, w);
        k.bays(112, (x, s, i, n) => {
          const gx = x + s / 2;
          k.rect(x - 8, 14, 16, 106, '#a0959b');
          k.rect(x - 11, 14, 22, 9, pale);
          k.rect(x - 11, 112, 22, 8, pale);
          k.win(gx - 19, 46, 38, 58, { cols: 2, rows: 3, lit: k.rnd(i + 4) > 0.3 ? '#ffd98a' : '', curtain: 'rgba(130,30,44,0.7)', frame: '#efe6dc', sillColor: pale });
          k.poly([[gx - 28, 42], [gx, 24], [gx + 28, 42]], pale);
          k.poly([[gx - 18, 39], [gx, 28], [gx + 18, 39]], '#8a7f86');
          if (i === Math.floor(n / 2)) { // парадный вход
            k.rect(gx - 46, 134, 92, 106, '#b0a5aa');
            k.rect(gx - 34, 148, 68, 92, '#3f2420');
            for (const d of [-17, 17]) for (const y of [156, 198]) k.rect(gx + d - 12, y, 24, 34, '#5a332a');
            for (const d of [-4, 4]) k.disc(gx + d, 196, 2.5, '#ffd60a');
            k.rect(gx - 66, 110, 132, 22, '#5a1a24');
            k.text(sign('cityhall', 0), gx, 122, 17, '#ffd98a', 124);
            k.rect(gx - 58, 228, 116, 6, pale);
            k.rect(gx - 66, 234, 132, 6, '#d0c6c8');
            for (const d of [-54, 54]) { k.rect(gx + d - 5, 160, 10, 16, '#ffe0a0'); k.rect(gx + d - 7, 156, 14, 4, '#22181c'); k.light(gx + d, 168, 50, '#ffc870'); }
          } else if (i % 3 === 1) { // серый флаг «Чистого фасада»
            k.line([[gx + 34, 116], [gx + 48, 62]], 3, '#d8b45a');
            k.poly([[gx + 47, 64], [gx + 68, 70], [gx + 62, 112], [gx + 37, 106]], '#b5b8c2');
            k.rect(gx + 48, 82, 10, 10, '#6d707a');
            k.slot(gx - 8, 190);
          } else { // арка с решёткой
            c.fillStyle = '#3a3038';
            c.beginPath(); c.moveTo(gx - 22, 214); c.lineTo(gx - 22, 166); c.arc(gx, 166, 22, Math.PI, 0); c.lineTo(gx + 22, 214); c.fill();
            for (let j = -2; j < 3; j++) k.rect(gx + j * 8 - 1, 150, 2, 64, '#6a5c62');
            if (i % 3 === 2) k.slot(x + 2, 188);
          }
        });
        for (let x = 4; x < w - 8; x += 14) k.rect(x, 14, 7, 6, pale);
        k.cornice(14, '#b0a5aa', 12);
        for (let x = 2; x < w; x += 17) k.poly([[x + 2, 0], [x + 4, -10], [x + 1, -18], [x + 12, -18], [x + 9, -10], [x + 11, 0]], '#a0959b'); // балюстрада
        k.rect(-8, -24, w + 16, 6, pale);
        k.ledge(-8, -24, w + 16);
        k.rect(m - 72, -54, 144, 54, '#8a7f86'); // купол
        c.fillStyle = '#4c7a70';
        c.beginPath(); c.ellipse(m, -54, 66, 62, 0, Math.PI, 0); c.fill();
        for (const d of [-40, -14, 14, 40]) k.line([[m, -116], [m + d, -54]], 1.5, 'rgba(255,255,255,0.22)');
        for (let j = -2; j < 3; j++) k.win(m + j * 26 - 7, -42, 14, 30, { arch: true, lit: '#ffd98a', sill: 0, rows: 1, frame: pale });
        k.rect(m - 76, -60, 152, 7, pale);
        k.ledge(m - 76, -60, 152);
        k.ledge(m - 22, -114, 44);
        k.rect(m - 1.5, -148, 3, 34, '#d8b45a');
        k.poly([[m + 1, -148], [m + 30, -141], [m + 1, -132]], '#b5b8c2');
      },
      far(k) {
        blocks(k, { w: [100, 190], h: [130, 200], color: '#3a1a2c', win: [8, 14, 20, 30], lit: 0.22 });
        for (let x = 160; x < k.w; x += 500) spire(k, x, 300, '#3a1a2c');
      },
      near(k) {
        blocks(k, {
          w: [140, 230], h: [110, 150], color: '#27121f', win: [11, 20, 25, 38], lit: 0.36,
          roof(q, x, top, w, i, col) { // мансарда
            q.poly([[x + 10, top - 30], [x + w - 10, top - 30], [x + w + 4, top + 1], [x - 4, top + 1]], shadeHex(col, 1.35));
            q.ledge(x + 10, top - 30, w - 20);
            for (let j = 1; j < 4; j++) q.rect(x + w * j / 4 - 6, top - 22, 12, 16, '#ffcf73');
          },
        });
        for (let x = 520; x < k.w; x += 900) { // ратуша
          const y = SKY_H - 288;
          k.rect(x - 34, SKY_H - 330, 68, 330, '#301626');
          k.poly([[x - 36, SKY_H - 336], [x, SKY_H - 410], [x + 36, SKY_H - 336]], '#3c5a54');
          k.rect(x - 42, SKY_H - 336, 84, 10, '#3e2032');
          k.ledge(x - 42, SKY_H - 336, 84);
          k.disc(x, y, 25, '#fff0c8');
          k.light(x, y, 70, '#ffe9b0');
          k.line([[x, y - 18], [x, y], [x - 12, y + 8]], 3, '#27121f');
        }
      },
      yard(k) {
        const { c } = k;
        k.rect(0, -16, k.w, 16, '#8a7f86');
        railing(k, 62, '#2c2028', 12);
        for (let x = 0; x < k.w; x += 150) { k.rect(x, -76, 16, 76, '#8a7f86'); k.disc(x + 8, -84, 9, '#b0a5aa'); k.ledge(x, -92, 16); }
        k.each(350, (x, i) => {
          if (i % 2) { // фонтан
            const bowl = (y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
            k.rect(x - 112, -18, 224, 18, '#8a7f86');
            bowl(-18, 112, 18, '#a0959b');
            bowl(-19, 98, 12, k.weather === 'snow' ? '#a8c0dc' : '#34608a');
            k.rect(x - 8, -84, 16, 66, '#b0a5aa');
            bowl(-70, 46, 9, '#b0a5aa');
            if (k.weather !== 'snow') for (const d of [-1, 1]) for (const r of [26, 44, 62]) {
              c.strokeStyle = 'rgba(190,225,255,0.5)';
              c.lineWidth = 2;
              c.beginPath(); c.moveTo(x, -92); c.quadraticCurveTo(x + d * r * 0.7, -130, x + d * r, -24); c.stroke();
            }
            k.ledge(x - 44, -76, 88);
            k.ledge(x - 108, -26, 30);
            k.ledge(x + 78, -26, 30);
          } else { // памятник мэру самому себе
            const iron = '#6a6670';
            k.rect(x - 44, -74, 88, 74, '#a0959b');
            k.rect(x - 52, -82, 104, 10, '#c0b5b8');
            k.rect(x - 28, -52, 56, 22, '#d8b45a');
            k.poly([[x - 20, -82], [x - 24, -146], [x + 24, -146], [x + 20, -82]], iron);
            k.line([[x + 20, -138], [x + 54, -168]], 9, iron);
            k.disc(x, -160, 15, iron);
            k.ledge(x - 12, -174, 24);
            k.ledge(x - 52, -82, 30);
            k.ledge(x + 22, -82, 30);
            for (const d of [-96, 96]) { // стриженые кусты
              for (let j = 0; j < 3; j++) k.disc(x + d, -26 - j * 22, 20 - j * 5, k.weather === 'leaves' ? '#b5622a' : '#23503f');
              k.rect(x + d - 13, -12, 26, 12, '#8a5a3a');
              k.ledge(x + d - 9, -80, 18);
            }
          }
        });
      },
    },

    // плотная застройка: разные дома вплотную, витрины и неон
    avenue: {
      ground: 'road', lamp: 'lantern',
      wall(k) {
        const { c, w } = k;
        const faces = ['#5b3f4c', '#3f4a5e', '#6b5440', '#44394f', '#4f5a50', '#70483c'];
        const neon = ['#ff4f8a', '#3fe0ff', '#ffd23f', '#7dff8a', '#b58aff'], iron = '#17151d';
        for (let i = 0, x = 0; x < w; i++) {
          const left = w - x, s = left < 300 ? left : 170 + k.rnd(i) * 70, col = faces[i % faces.length], glow = neon[i % neon.length];
          const up = 10 + Math.floor(k.rnd(i + 8) * 3) * 18; // парапеты разной высоты
          k.rect(x, -up, s, WALL + up, col);
          k.rect(x, -up, s, 6, shadeHex(col, 1.5));
          k.ledge(x, -up, s);
          const style = i % 3, cols = Math.max(2, Math.floor(s / 52));
          if (style === 0) k.bricks(x, 0, s, 112, col, 11, 28);
          if (style === 1) for (let j = 0; j <= cols; j++) k.rect(Math.max(x, Math.min(x + s - 8, x + j * s / cols - 4)), -up + 6, 8, 112 + up, shadeHex(col, 1.3));
          for (let j = 0; j < cols; j++) {
            const cx = x + (j + 0.5) * s / cols, v = k.rnd(i * 31 + j);
            k.win(cx - 14, 26, 28, style === 2 ? 66 : 54, { lit: v > 0.45 ? k.pick(warm, i * 3 + j) : '', curtain: v > 0.7 ? 'rgba(120,60,80,0.5)' : '',
              arch: style === 2, frame: shadeHex(col, 0.5), sillColor: shadeHex(col, 1.5) });
            if (v < 0.3) { k.rect(cx - 12, 94, 26, 17, '#a8abb8'); k.disc(cx + 1, 102.5, 6, '#5a5d6a'); k.ledge(cx - 12, 94, 26); } // кондиционер
          }
          if (style === 0 && s > 190) { // пожарная лестница
            for (let j = 0; j < 9; j++) k.rect(x + 10 + j * 12, 66, 2, 24, iron);
            k.rect(x + 10, 66, 98, 2.5, iron);
            k.rect(x + 10, 88, 98, 4, iron);
            k.line([[x + 20, 90], [x + 70, 122]], 4, iron);
            k.ledge(x + 10, 88, 98);
          }
          // витрина и неоновая вывеска
          k.rect(x + 2, 118, s - 4, 122, shadeHex(col, 0.45));
          const g = c.createLinearGradient(0, 150, 0, 224);
          g.addColorStop(0, '#f8dcab');
          g.addColorStop(1, '#a5774f');
          k.rect(x + 14, 150, s - 72, 74, g);
          for (let j = 0; j * 19 < s - 96; j++) {
            const h = 14 + k.rnd(i * 17 + j) * 26;
            k.rect(x + 20 + j * 19, 224 - h, 13, h, k.pick(['#8a2f3c', '#2f5a7a', '#3c6b4a', '#5a3f7a', '#b5702e'], i * 19 + j));
          }
          k.rect(x + s - 48, 150, 36, 90, '#2a1c20');
          k.rect(x + s - 43, 156, 26, 50, '#f2c983');
          k.light(x + (s - 44) / 2, 186, 78, '#ffc070');
          k.rect(x + 10, 122, s - 20, 22, '#131118');
          c.shadowColor = glow;
          c.shadowBlur = 10;
          k.text(sign('avenue', i), x + s / 2, 134, 17, glow, s - 34);
          c.shadowBlur = 0;
          k.light(x + s / 2, 134, 70, glow, 2);
          k.ledge(x + 10, 122, s - 20);
          k.slot(x + 40, 188);
          k.rect(x - 2, -4, 4, WALL + 4, '#17131c');
          x += s;
        }
        k.cornice(6, '#1c1822', 4);
        for (let x = 150, i = 0; x < w - 80; x += 390, i++) {
          if (i % 2) { // рекламный щит, вид сзади
            for (const d of [-50, 50]) k.rect(x + d, -40, 5, 40, '#1c1822');
            k.rect(x - 78, -110, 156, 72, '#2e2836');
            for (let j = -3; j < 3; j++) k.line([[x + j * 24, -110], [x + j * 24 + 20, -38]], 2, '#1c1822');
            k.ledge(x - 78, -110, 156);
          } else { // телеантенна
            k.rect(x, -92, 4, 92, '#1c1822');
            for (const [y, l] of [[-88, 40], [-76, 30], [-64, 20]]) k.rect(x + 2 - l / 2, y, l, 2.5, '#1c1822');
            k.light(x + 2, -94, 14, '#ff4040', 1);
          }
        }
      },
      far(k) {
        blocks(k, {
          w: [60, 120], h: [200, 350], color: '#2e1730', win: [6, 9, 14, 19], lit: 0.28,
          roof(q, x, top, w, i, col) {
            q.ledge(x, top, w);
            if (i % 3) return;
            q.rect(x + w * 0.2, top - 26, w * 0.6, 27, col);
            q.rect(x + w / 2 - 2, top - 66, 4, 40, col);
            q.light(x + w / 2, top - 66, 12, '#ff4040', 1);
            q.ledge(x + w * 0.2, top - 26, w * 0.6);
          },
        });
      },
      near(k) {
        blocks(k, {
          w: [80, 150], h: [150, 260], color: '#1f1022', win: [10, 13, 19, 25], lit: 0.4,
          roof(q, x, top, w, i) {
            q.ledge(x, top, w);
            if (i % 3 === 1) { // водяной бак
              for (const d of [8, 34]) q.rect(x + d, top - 18, 3, 18, '#1f1022');
              q.rect(x + 4, top - 48, 38, 31, '#2a1a2c');
              q.poly([[x, top - 48], [x + 23, top - 62], [x + 46, top - 48]], '#2a1a2c');
              q.ledge(x + 4, top - 49, 38);
            }
            if (i % 4 === 2) { // вертикальный неон
              const col = ['#ff4f8a', '#3fe0ff', '#ffd23f'][i % 3];
              q.rect(x + 8, top + 18, 15, 84, '#120a16');
              for (let j = 0; j < 4; j++) q.rect(x + 11, top + 24 + j * 19, 9, 13, col);
              q.light(x + 15, top + 60, 50, col, 2);
            }
          },
        });
      },
      yard(k) {
        k.bricks(0, -88, k.w, 88, '#4b3540', 12, 32);
        k.rect(0, -95, k.w, 8, '#2a1f28');
        k.ledge(0, -95, k.w);
        for (let x = 90; x < k.w - 40; x += 210) k.slot(x, -46);
        k.each(360, (x, i) => {
          if (i % 2) { // остановка с рекламой движения
            const steel = '#22303c';
            k.rect(x - 70, -96, 92, 78, 'rgba(150,200,230,0.22)');
            k.rect(x - 84, -108, 168, 8, steel);
            for (const dx of [-78, 74]) k.rect(x + dx, -100, 4, 100, steel);
            k.rect(x + 30, -96, 40, 84, '#f4f4f0');
            k.rect(x + 34, -92, 32, 76, '#ff8c1a');
            Designs.drawFox(k.c, x + 50, -58, 26);
            k.light(x + 50, -54, 62, '#ffd9a0');
            k.rect(x - 64, -30, 80, 5, '#6b4a35');
            k.ledge(x - 84, -108, 168);
          } else { // припаркованная машина
            k.poly([[x - 96, -18], [x - 94, -44], [x - 56, -50], [x - 34, -76], [x + 34, -76], [x + 58, -50], [x + 94, -42], [x + 96, -18]],
              k.pick(['#a83246', '#3a6ea5', '#c9a227'], x));
            k.poly([[x - 46, -50], [x - 29, -70], [x - 3, -70], [x - 3, -50]], '#1c2a40');
            k.poly([[x + 3, -50], [x + 3, -70], [x + 29, -70], [x + 46, -50]], '#1c2a40');
            for (const d of [-58, 58]) { k.disc(x + d, -16, 16, '#131218'); k.disc(x + d, -16, 7, '#9a9cab'); }
            k.rect(x + 86, -40, 9, 8, '#fff0c0');
            k.rect(x - 95, -40, 7, 8, '#ff4040');
            k.ledge(x - 34, -76, 68);
            k.ledge(x + 62, -48, 28);
          }
        });
      },
    },
  };

  // ---------- мостовая (0 — край тротуара у домов) ----------
  const TONES = {
    slabs: ['#3a3340', '#121018'], rails: ['#33333c', '#101016'], cobbles: ['#453640', '#15101a'], quay: ['#34424e', '#0f1720'],
    asphalt: ['#2c2a3a', '#0f0e16'], tiles: ['#4c463f', '#15131a'], checker: ['#4a4048', '#171217'], road: ['#2b2732', '#0d0b12'],
  };
  const joint = 'rgba(0,0,0,0.28)';
  const PAVING = {
    slabs(k) {
      for (let x = 0; x < k.w; x += 150) k.rect(x, 5, 3, 105, joint);
      k.rect(0, 50, k.w, 2, joint);
      for (let i = 0; i < k.w / 160; i++) spill(k, k.rnd(i) * k.w, 20 + k.rnd(i + 0.4) * 70, 46, 9, 'rgba(160,80,30,0.16)');
    },
    rails(k) {
      for (let i = 0; i < k.w / 7; i++) k.rect(k.rnd(i) * k.w, 10 + k.rnd(i + 0.4) * 98, 4, 3, i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.3)');
      for (const y of [44, 88]) {
        for (let x = 0; x < k.w; x += 34) k.rect(x, y - 8, 16, 24, '#33241f');
        for (const dy of [-2, 9]) { k.rect(0, y + dy, k.w, 4, '#5f6678'); k.rect(0, y + dy, k.w, 1.5, '#aab6cc'); }
      }
    },
    cobbles(k) {
      for (let y = 6, r = 0; y < 110; y += 10 + r, r++)
        for (let x = (r % 2) * 10; x < k.w; x += 22 + r * 2) spill(k, x + 9, y + 5, 10 + r, 4 + r * 0.6, `rgba(255,235,220,${0.03 + k.rnd(x + y) * 0.07})`);
    },
    quay(k) {
      for (let x = 0; x < k.w; x += 46) k.rect(x, 5, 2, 42, joint);
      k.rect(0, 26, k.w, 2, joint);
      k.rect(0, 47, k.w, 7, '#71828f');
      k.rect(0, 54, k.w, 12, '#1c2833');
      water(k, 66, 44);
      for (let x = 90; x < k.w; x += 240) { k.rect(x, 34, 16, 16, '#12181f'); k.rect(x - 3, 32, 22, 5, '#26323e'); }
    },
    asphalt(k) {
      k.rect(0, 5, k.w, 16, '#3d3b4c');
      k.rect(0, 21, k.w, 4, '#5a5870');
      for (let i = 0; i < k.w / 220; i++) { const x = k.rnd(i) * k.w; k.line([[x, 34], [x + 26, 56], [x + 12, 84]], 1.5, 'rgba(0,0,0,0.4)'); }
      for (let x = 60; x < k.w; x += 130) k.rect(x, 66, 3, 40, 'rgba(220,225,240,0.16)');
    },
    tiles(k) {
      for (let y = 5, h = 9; y < 110; y += h, h += 5) {
        k.rect(0, y, k.w, 1.5, joint);
        for (let x = (h % 2) * 22; x < k.w; x += 44) k.rect(x, y, 1.5, h, joint);
      }
      k.rect(0, 74, k.w, 4, '#8f7c62');
      k.rect(0, 78, k.w, 32, k.weather === 'snow' ? '#5f6c88' : '#1f3a2c');
    },
    checker(k) {
      for (let y = 5, h = 10, r = 0; y < 110; y += h, h += 6, r++)
        for (let x = (r % 2) * 60; x < k.w; x += 120) k.rect(x, y, 60, h, 'rgba(255,235,230,0.09)');
    },
    road(k) {
      k.rect(0, 5, k.w, 24, '#4a4450');
      for (let x = 0; x < k.w; x += 52) k.rect(x, 5, 2, 24, joint);
      k.rect(0, 29, k.w, 5, '#6d6674');
      for (let x = 40; x < k.w; x += 150) k.rect(x, 70, 80, 5, 'rgba(235,235,245,0.32)');
      for (let x = 560; x < k.w; x += 1240) // зебра
        for (let j = 0; j < 6; j++) k.poly([[x + j * 24, 38], [x + j * 24 + 13, 38], [x + j * 26 + 10, 110], [x + j * 26 - 6, 110]], 'rgba(235,235,245,0.26)');
    },
  };

  function spill(k, x, y, rx, ry, color) {
    k.c.fillStyle = color;
    k.c.beginPath();
    k.c.ellipse(x, y, rx, ry, 0, 0, 7);
    k.c.fill();
  }

  function paintGround(k, type) {
    const { c, w } = k, g = c.createLinearGradient(0, 0, 0, 110);
    g.addColorStop(0, TONES[type][0]);
    g.addColorStop(1, TONES[type][1]);
    k.rect(0, 0, w, 110, g);
    PAVING[type](k);
    k.rect(0, 0, w, 5, 'rgba(120,118,150,0.8)');

    if (k.weather === 'snow') {
      const s = c.createLinearGradient(0, 0, 0, 110);
      s.addColorStop(0, 'rgba(185,198,226,0.92)');
      s.addColorStop(0.35, 'rgba(140,156,192,0.62)');
      s.addColorStop(1, 'rgba(90,104,140,0.35)');
      k.rect(0, 2, w, 108, s);
      for (let i = 0; i < w / 60; i++) // сугробы и протоптанные места
        spill(k, k.rnd(i) * w, 12 + k.rnd(i + 0.4) * 92, 30 + k.rnd(i + 0.6) * 60, 4 + k.rnd(i + 0.7) * 5, i % 3 ? 'rgba(205,216,238,0.5)' : 'rgba(50,56,84,0.22)');
      for (let i = 0; i < w / 620; i++) { // жёлтый снег: не есть
        const x = (i + k.rnd(i + 70)) * 620, y = 20 + k.rnd(i + 80) * 40;
        for (const [dx, dy, r] of [[0, 0, 15], [17, 4, 9], [-14, 5, 8], [32, 8, 4]]) spill(k, x + dx, y + dy, r, r * 0.34, 'rgba(222,200,70,0.75)');
      }
      snowCap(c, 0, 2, w, 5);
    }
    if (k.weather === 'leaves') for (let i = 0; i < w / 7; i++) {
      const x = k.rnd(i) * w, depth = k.rnd(i + 0.2) ** 1.8;
      if (Math.sin(x / 90) > 0.3 || i % 3 === 0) leaf(c, x, 4 + depth * 100, 4 + depth * 4, k.rnd(i + 0.6) * 6, k.pick(LEAVES, i + 0.8));
    }
  }

  // ---------- сборка ----------
  // Холст w×h с началом координат в (ox, oy); полезная ширина — без боковых полей.
  function sheet(w, h, ox, oy, seed, weather, draw, alive) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w);
    cv.height = h;
    const c = cv.getContext('2d');
    c.translate(ox, oy);
    const k = kit(c, w - ox * 2, seed, weather, alive);
    draw(k);
    k.settle();
    return { cv, w, h, lights: k.lights, smokes: k.smokes, slots: k.slots, signs: k.signs };
  }

  // В обычном квартале тема одна, на прогулке улица собрана из кусков level.sections: [{ to, theme }].
  // alive(кусок) — закрашен ли уже этот квартал: тогда в окнах горит свет.
  function build(level, weather, seed, alive = () => false) {
    const sections = level.sections || [{ to: level.width, theme: level.theme }];
    const last = sections[sections.length - 1];
    const sectionAt = x => sections.find(s => x < s.to) || last;
    const split = (a, b) => {
      const out = [];
      for (let x = a; x < b;) {
        const s = sectionAt(x), to = s === last ? b : Math.min(b, s.to);
        out.push([x, to, THEMES[s.theme], alive(s)]);
        x = to;
      }
      return out;
    };

    const parts = [];
    const add = (s, x, originX, y, originY) => { // переводим огни и листовки в координаты улицы
      const move = o => ({ ...o, x: o.x + originX, y: o.y + originY });
      parts.push({ cv: s.cv, x, y, w: s.w, lights: s.lights.map(move), smokes: s.smokes.map(move), slots: s.slots.map(move), signs: s.signs.map(move) });
    };
    const roofs = [...level.roofs].sort((a, b) => a[0] - b[0]);
    let edge = 0;
    for (const [a, b] of [...roofs, [level.width, level.width]]) { // дворы — всё, что между домами
      if (a - edge > 40) for (const [x0, x1, theme, lit] of split(edge, a))
        add(sheet(x1 - x0, YARD, 0, YARD, seed + x0, weather, theme.yard, lit), x0, x0, FLOOR_Y[0] - YARD, FLOOR_Y[0]);
      edge = b;
    }
    for (const [a, b] of roofs) for (const [x0, x1, theme, lit] of split(a, b))
      add(sheet(x1 - x0 + 60, WALL + HEAD, 30, HEAD, seed + x0, weather, theme.wall, lit), x0 - 30, x0, FLOOR_Y[1] - HEAD, FLOOR_Y[1]);

    const main = THEMES[level.theme];
    const sky = (depth, draw) => ({ depth, ...sheet(1300 + depth * Math.max(0, level.width - 1280), SKY_H, 0, 0, seed + depth * 100, weather, draw) });
    return {
      parts,
      far: sky(0.12, main.far),
      near: sky(0.3, main.near),
      grounds: split(0, level.width).map(([x0, x1, theme]) => ({ x: x0, ...sheet(x1 - x0, 110, 0, 0, seed + x0, weather, k => paintGround(k, theme.ground)) })),
      slots: parts.flatMap(p => p.slots),
      signs: parts.flatMap(p => p.signs),
      aliveAt: x => alive(sectionAt(x)),
      lampAt: x => THEMES[sectionAt(x).theme].lamp,
    };
  }

  return { build, leaf, snowCap, leafPile, LEAVES, SNOW, SNOW_YELLOW, SKY_H };
})();
