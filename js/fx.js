'use strict';
// Постобработка улицы: лунные лучи, мокрый асфальт, свечение, виньетка. Осадки: дождь, снег, листопад.
// Если WebGL недоступен, сцена выводится как есть.
const FX = (() => {
  const scene = document.createElement('canvas');
  scene.width = 1280;
  scene.height = 720;
  const sctx = scene.getContext('2d');
  const out = document.createElement('canvas');
  out.width = 1280;
  out.height = 720;

  const VERT = `
    attribute vec2 p;
    varying vec2 v;
    void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

  const FRAG = `
    precision mediump float;
    uniform sampler2D tex;
    uniform float time, cam, useRays, useRefl, useBloom;
    uniform vec2 moon;
    varying vec2 v;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }

    void main() {
      vec2 uv = v, asp = vec2(1.7778, 1.0);
      vec3 col = texture2D(tex, uv).rgb;

      // отражения в лужах
      float ground = 1.0 - 615.0 / 720.0;
      if (useRefl > 0.01 && uv.y < ground) {
        float d = ground - uv.y;
        vec2 r = vec2(uv.x + sin(d * 300.0 + time * 3.0 + uv.x * 40.0) * 0.0022, ground + d * 2.4);
        float puddle = smoothstep(0.42, 0.62, noise(vec2((uv.x * 1280.0 + cam) / 120.0, d * 45.0)));
        col = col * (1.0 - puddle * 0.25 * useRefl) + texture2D(tex, r).rgb * (0.12 + 0.5 * puddle) * (1.0 - d / ground * 0.6) * useRefl;
      }

      // объёмные лучи: идём от пикселя к луне и собираем незаслонённый свет
      vec2 p = uv, stp = (moon - uv) / 36.0;
      float rays = 0.0;
      for (int i = 0; i < 36; i++) {
        if (useRays < 0.5) break;
        p += stp;
        vec3 s = texture2D(tex, p).rgb;
        float near = smoothstep(0.11, 0.03, distance(p * asp, moon * asp));
        rays += near * smoothstep(0.55, 0.9, dot(s, vec3(0.3, 0.6, 0.1)));
      }
      rays /= 36.0;
      vec2 dm = (uv - moon) * asp;
      float a = atan(dm.y, dm.x);
      float beams = 0.65 + 0.35 * sin(a * 23.0 + time * 0.35) * sin(a * 11.0 - time * 0.22);
      col += vec3(0.55, 0.70, 1.0) * rays * 1.0 * beams;
      col += vec3(0.09, 0.14, 0.28) * exp(-length(dm) * 2.0) * beams * 0.4 * useRays;

      // свечение ярких пятен
      vec3 bloom = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float t = float(i) * 0.785398;
        vec3 s = texture2D(tex, uv + vec2(cos(t), sin(t) * 1.7778) * 0.006).rgb;
        bloom += max(s - 0.7, 0.0);
      }
      col += bloom * 0.11 * useBloom;

      // цветокоррекция, виньетка, зерно
      float lum = dot(col, vec3(0.3, 0.6, 0.1));
      col = mix(col, col * vec3(0.86, 0.94, 1.14), 1.0 - smoothstep(0.1, 0.7, lum));
      col *= 1.0 - 0.42 * pow(length(uv - 0.5) * 1.3, 2.5);
      col += (hash(uv * 800.0 + fract(time)) - 0.5) * 0.025;
      gl_FragColor = vec4(col, 1.0);
    }`;

  let gl = null, uni = null;
  try {
    gl = out.getContext('webgl', { antialias: false });
    if (gl) {
      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
        gl.texParameteri(gl.TEXTURE_2D, k, val);
      uni = {};
      for (const n of ['time', 'cam', 'moon', 'useRays', 'useRefl', 'useBloom']) uni[n] = gl.getUniformLocation(prog, n);
      gl.uniform2f(uni.moon, MOON.x / 1280, 1 - MOON.y / 720);
    }
  } catch (e) {
    console.warn('Шейдер отключён:', e.message);
    gl = null;
  }

  const wrap = (v, n) => ((v % n) + n) % n;

  // Осадки: положение каждой частицы — функция времени, поэтому хранить ничего не нужно.
  const FALL = {
    rain(ctx, time, cam, n) {
      ctx.strokeStyle = 'rgba(175,200,255,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 170 * n; i++) {
        const speed = 700 + hash(i) * 500;
        const y = (hash(i + 1) * 720 + time * speed) % 720;
        const x = wrap(hash(i + 2) * 1400 - time * speed * 0.12 - cam * 0.8, 1400) - 60;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 17);
      }
      // круги на лужах
      for (let i = 0; i < 26 * n; i++) {
        const t = (time * 1.6 + hash(i)) % 1, k = Math.floor(time * 1.6 + hash(i));
        const x = hash(i * 17 + k) * 1280, y = 622 + hash(i * 31 + k) * 90;
        ctx.moveTo(x + t * 11, y);
        ctx.ellipse(x, y, t * 11, t * 3, 0, 0, 7);
      }
      ctx.stroke();
    },
    snow(ctx, time, cam, n) {
      for (const yellow of [false, true]) { // каждая шестнадцатая снежинка жёлтая
        ctx.fillStyle = yellow ? 'rgba(240,215,95,0.95)' : 'rgba(232,240,255,0.85)';
        ctx.beginPath();
        for (let i = 0; i < 210 * n; i++) {
          if ((i % 16 === 7) !== yellow) continue;
          const d = 0.35 + hash(i + 3) * 0.9; // ближе — крупнее и быстрее
          const x = wrap(hash(i) * 1400 - cam * d * 0.8 - time * 16 * d + Math.sin(time * (0.6 + hash(i + 5)) + i) * 20, 1400) - 60;
          const y = wrap(hash(i + 1) * 740 + time * (36 + 52 * d), 740) - 10, r = 0.8 + d * 1.9;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, 7);
        }
        ctx.fill();
      }
    },
    leaves(ctx, time, cam, n) {
      for (let i = 0; i < 46 * n; i++) {
        const d = 0.5 + hash(i + 3) * 0.8, sway = Math.sin(time * (0.8 + hash(i + 4)) + i * 2);
        const x = wrap(hash(i) * 1440 - cam * d * 0.8 - time * 34 * d + sway * 42, 1440) - 80;
        const y = wrap(hash(i + 1) * 760 + time * (34 + 44 * d) + Math.cos(time * 1.7 + i) * 9, 760) - 20;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sway * 0.9 + i);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(time * (1.5 + hash(i + 6)) + i))); // лист кувыркается
        Scenery.leaf(ctx, 0, 0, 4 + d * 5, 0, Scenery.LEAVES[i % Scenery.LEAVES.length]);
        ctx.restore();
      }
    },
    clear() {},
  };
  // насколько мокро под ногами: от этого зависят отражения
  const WET = { rain: 1, clear: 0.5, leaves: 0.45, snow: 0.16 };

  return {
    sctx,
    get shader() { return !!gl; },
    // вывести нарисованную сцену на экран
    present(ctx, time, cam, weather) {
      const post = Settings.rays || Settings.reflect || Settings.bloom;
      if (post && gl && !gl.isContextLost()) {
        gl.uniform1f(uni.useRays, Settings.rays ? 1 : 0);
        gl.uniform1f(uni.useRefl, Settings.reflect ? WET[weather] : 0);
        gl.uniform1f(uni.useBloom, Settings.bloom ? 1 : 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene);
        gl.uniform1f(uni.time, time % 1000);
        gl.uniform1f(uni.cam, cam);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.drawImage(out, 0, 0);
      } else {
        ctx.drawImage(scene, 0, 0);
      }
      if (Settings.rain) FALL[weather](ctx, time, cam, 1);
    },
    // лёгкие осадки для меню
    fall(ctx, time, weather) { if (Settings.rain) FALL[weather](ctx, time, 0, 0.5); },
  };
})();
