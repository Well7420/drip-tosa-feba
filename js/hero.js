'use strict';
// Главный герой: райтер в худи с лисьими ушами, бандане, с рюкзаком и хвостом.
// Начало координат — под ногами; рисуется «лицом вправо», dir = -1 отражает.
// куртки: main — худи, shade — складки, far и near — рукава, trim — резинка, edge — край рукава
const JACKETS = {
  fox: { main: '#14a89a', shade: '#0f8f83', far: '#0d7d73', near: '#17bfae', trim: '#08403c', edge: '#0a5f57' },
  crimson: { main: '#b8324f', shade: '#962640', far: '#7d1f36', near: '#d03c5c', trim: '#47101f', edge: '#641a2c' },
  violet: { main: '#6d4bc4', shade: '#583aa3', far: '#492f89', near: '#7f5ad8', trim: '#281a50', edge: '#3b2670' },
  gold: { main: '#d9a21b', shade: '#b58412', far: '#976d0d', near: '#eeb62c', trim: '#57400a', edge: '#7c590b' },
};
const Hero = (() => {
  let J = JACKETS.fox;
  function limb(c, pts, width, color) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.stroke();
  }

  function shape(c, pts, color) {
    c.fillStyle = color;
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.closePath();
    c.fill();
  }

  function circle(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }

  function can(c, x, y, angle, cap, col) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = col('#d8dce6');
    c.fillRect(-4, -9, 8, 18);
    c.fillStyle = col(cap);
    c.fillRect(-4, -3, 8, 7);
    c.fillRect(-2, -13, 4, 4);
    c.restore();
  }

  function tail(c, x, y, sway, col) {
    c.fillStyle = col('#1fd6c1');
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 20, y - 2, x - 27 + sway, y + 17);
    c.quadraticCurveTo(x - 29 + sway, y + 30, x - 17 + sway, y + 34);
    c.quadraticCurveTo(x - 14, y + 18, x - 2, y + 11);
    c.closePath();
    c.fill();
    shape(c, [[x - 28 + sway, y + 22], [x - 24 + sway, y + 31], [x - 17 + sway, y + 34], [x - 17 + sway, y + 24], [x - 22 + sway, y + 27]], col('#f4fffd'));
  }

  function ears(c, x, y, col) {
    for (const [a, b, tip] of [[-13, -3, -11], [1, 12, 10]]) {
      shape(c, [[x + a, y - 7], [x + tip, y - 25], [x + b, y - 10]], col(J.main));
      shape(c, [[x + a + 4, y - 11], [x + tip, y - 20], [x + b - 3, y - 12]], col(J.trim));
    }
  }

  // вид сбоку: стоит, идёт, крадётся
  function side(c, o, col) {
    const walk = o.moving ? o.anim : 0;
    const crouch = o.crouch ? 9 : 0;
    const bob = o.moving ? Math.abs(Math.cos(walk)) * 2.5 : Math.sin(o.t * 2.2) * 1;
    const lean = o.moving ? (o.crouch ? 9 : 4) : 1;
    const hipY = -40 + crouch - bob;
    const shY = hipY - 32, headX = lean + 3, headY = shY - 13;
    const stride = o.moving ? (o.crouch ? 11 : 16) : 0;

    const leg = (phase, idle, pants, sole) => {
      const s = Math.sin(walk + phase), lift = Math.max(0, Math.cos(walk + phase)) * (o.moving ? 9 : 0);
      const fx = o.moving ? s * stride : idle, fy = -4 - lift;
      const knee = [fx / 2 + 4 + crouch * 0.8 + lift * 0.4, (hipY + fy) / 2 - lift * 0.3];
      limb(c, [[0, hipY], knee, [fx, fy]], 10, col(pants));
      // кроссовок
      shape(c, [[fx - 6, fy - 5], [fx + 3, fy - 5], [fx + 12, fy], [fx + 12, fy + 4], [fx - 7, fy + 4]], col(sole));
      c.fillStyle = col('#1fd6c1');
      c.fillRect(fx - 6, fy, 11, 2);
    };
    const arm = (phase, color, withCan) => {
      const s = o.moving ? Math.sin(walk + phase) : 0;
      const sh = [lean, shY + 5];
      const elbow = [lean + s * 9 + (withCan ? 2 : -3), shY + 21];
      const hand = [lean + s * 15 + (withCan ? 18 : 2), shY + (withCan ? 22 : 30) - Math.abs(s) * 3];
      if (withCan) limb(c, [sh, elbow, hand], 12, col(J.edge)); // тёмный край отделяет руку от худи
      limb(c, [sh, elbow, hand], 9, col(color));
      circle(c, hand[0], hand[1], 4.5, col('#2b2938'));
      if (withCan) can(c, hand[0] + 3, hand[1] - 5, 0.25 + s * 0.2, o.canColor || '#ff2e63', col); // цвет, которым рисовал последним
    };

    leg(Math.PI, -6, '#191823', '#b9bccb');
    arm(0, J.far, false);
    tail(c, lean - 12, hipY - 6, Math.sin(o.t * 3 + walk) * 3, col);
    leg(0, 6, '#272536', '#f4f4f0');
    // карман карго
    c.fillStyle = col('#35324a');
    c.fillRect(-4 + Math.sin(walk) * stride * 0.25, hipY + 8, 9, 9);

    // рюкзак с баллонами
    can(c, lean - 20, shY - 1, -0.3, '#ffd60a', col);
    can(c, lean - 12, shY - 3, -0.12, '#8b5cf6', col);
    shape(c, [[lean - 23, shY + 5], [lean - 9, shY + 3], [lean - 7, shY + 28], [lean - 21, shY + 27]], col('#34313f'));
    c.fillStyle = col('#4a4658');
    c.fillRect(lean - 22, shY + 15, 13, 8);

    // худи
    shape(c, [[lean - 11, shY], [lean + 9, shY - 1], [lean + 15, shY + 13], [11, hipY + 3], [-12, hipY + 3], [lean - 14, shY + 12]], col(J.main));
    shape(c, [[lean - 11, shY], [lean - 3, shY], [-4, hipY + 3], [-12, hipY + 3], [lean - 14, shY + 12]], col(J.shade));
    c.fillStyle = col(J.trim);
    c.fillRect(-12, hipY, 23, 4);
    limb(c, [[1, hipY - 13], [11, hipY - 9]], 2, col(J.trim));
    limb(c, [[lean - 9, shY + 2], [lean + 2, shY + 24]], 3, col('#34313f')); // лямка

    // голова: лицо, бандана, капюшон
    circle(c, headX + 1, headY + 1, 11, col('#e0ac84'));
    shape(c, [[headX - 3, headY + 2], [headX + 13, headY], [headX + 12, headY + 8], [headX + 3, headY + 17], [headX - 4, headY + 10]], col('#20202c'));
    limb(c, [[headX - 1, headY + 4], [headX + 12, headY + 2]], 2, col('#1fd6c1'));
    c.fillStyle = col('#14121a');
    c.fillRect(headX + 6, headY - 3, 4, 4);
    c.fillStyle = col('#ffffff');
    c.fillRect(headX + 8, headY - 3, 1.5, 1.5);
    ears(c, headX - 1, headY, col);
    c.fillStyle = col(J.main);
    c.beginPath();
    c.arc(headX - 1, headY - 1, 15, Math.PI * 0.55, Math.PI * 1.9);
    c.quadraticCurveTo(headX + 4, headY - 7, headX - 2, headY + 2);
    c.quadraticCurveTo(headX - 4, headY + 10, headX - 6, headY + 14);
    c.closePath();
    c.fill();
    shape(c, [[headX + 2, headY - 10], [headX + 14, headY - 9], [headX + 9, headY - 5], [headX + 4, headY - 4]], col('#3b2a4a')); // чёлка
    limb(c, [[headX, headY + 16], [headX - 1, headY + 26]], 1.5, col('#f4f4f0'));
    limb(c, [[headX + 6, headY + 15], [headX + 7, headY + 23]], 1.5, col('#f4f4f0'));

    if (!o.shadow) {
      Designs.drawFox(c, lean + 2, shY + 14, 12);
      // лунный контур
      c.strokeStyle = 'rgba(200,225,255,0.75)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(lean + 10, shY); c.lineTo(lean + 15, shY + 13); c.lineTo(11, hipY + 2);
      c.stroke();
    }
    arm(Math.PI, J.near, true);
  }

  // на лестнице — со спины, с большим лисом на худи
  function back(c, o, col) {
    const s = Math.sin(o.anim);
    for (const m of [-1, 1]) {
      const up = m * s * 9;
      limb(c, [[m * 6, -40], [m * 13, -24 - up * 0.6], [m * 9, -6 - up]], 10, col('#272536'));
      c.fillStyle = col('#f4f4f0');
      c.fillRect(m * 9 - 6, -9 - up, 12, 8);
      limb(c, [[m * 10, -68], [m * 21, -72 + up * 0.5], [m * 15, -92 + up]], 9, col(J.shade));
      circle(c, m * 15, -93 + up, 4, col('#2b2938'));
    }
    shape(c, [[-13, -74], [13, -74], [15, -38], [-15, -38]], col(J.main));
    c.fillStyle = col(J.trim);
    c.fillRect(-15, -41, 30, 4);
    if (!o.shadow) Designs.drawFox(c, 0, -57, 21);
    tail(c, 4, -40, s * 4 + 14, col);
    ears(c, 0, -85, col);
    circle(c, 0, -84, 14, col(J.main));
    limb(c, [[0, -97], [0, -74]], 1.5, col(J.far));
  }

  return {
    // o: { x, y, dir, anim, t, moving, crouch, climbing, shadow, scale, canColor }
    draw(c, o) {
      J = JACKETS[worn('jacket')];
      const col = color => o.shadow ? '#000' : color;
      c.save();
      c.translate(o.x, o.y);
      const k = o.scale || 1.04;
      c.scale(k * (o.climbing ? 1 : o.dir), k);
      c.lineCap = c.lineJoin = 'round';
      (o.climbing ? back : side)(c, o, col);
      c.restore();
    },
  };
})();
