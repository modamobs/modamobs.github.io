/* 여수 한 바퀴: 모형들. 모두 코드로 만든 도형이고, 실제 모습을 단순하게 표현했다. */
"use strict";
(() => {
  const T = Y.T, M = Y.models = {}, PI = Math.PI;

  // 동백꽃 한 송이 (붉은 꽃잎 + 노란 꽃술). 위(+y)를 보고 핀다.
  const petal = n => { const g = new T.CircleGeometry(.5, n), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i) + .5; a.setXYZ(i, x * (.75 + y * .35), -.12 + y * y * .5 + x * x * .7, y); } g.computeVertexNormals(); return g; };
  const P9 = petal(9), two = g => { const b = g.clone(); b.index.array.reverse(); return b; }, P9b = two(P9);
  M.flower = (g, p, r, s, low) => { g.push(p, r, s); const R = g.rand;
    if (low) { // 멀리서 보는 가벼운 꽃: 넓은 꽃잎 다섯 장
      const v = []; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, q = (da, rad, y) => [Math.cos(a + da) * rad, y, Math.sin(a + da) * rad]; const A = [0, 0, 0], B = q(-.56, .78, .3), C = q(0, 1.02, .42), D = q(.56, .78, .3); v.push(...A, ...C, ...B, ...A, ...D, ...C); }
      const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.add(G, "#cf1c2e", undefined, undefined, 1, .16); g.add(new T.ConeGeometry(.24, .5, 4, 1, true), "#ffc93c", [0, .3, 0], [PI, 0, 0]);
    } else { for (const [n, sc, y, tilt, c] of [[6, 1, 0, 0, "#c0182a"], [5, .74, .1, -.42, "#d9283a"]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + (n === 5 ? .35 : 0); for (const G of [P9, P9b]) g.add(G, (x, yy, z) => c, [0, y, 0], [tilt, a, 0, "YXZ"], sc, .07); }
      g.cyl(.2, .15, .5, 9, "#ffd65a", [0, .3, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; g.add(new T.IcosahedronGeometry(.06, 0), "#ffb81f", [Math.cos(a) * .19, .57, Math.sin(a) * .19]); } }
    g.pop(); };

  // 동백나무
  M.camellia = (g, seed = 1, flowers = 26) => { const R = Y.rng(seed), bark = "#7d7367";
    const h = 2.1 + R() * .7; let tips = [];
    g.add(new T.CylinderGeometry(.13, .24, h, 7, 3), (x, y) => y < .5 ? "#5f564c" : bark, [0, h / 2, 0], [0, 0, (R() - .5) * .16]);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + R(), b = [Math.cos(a) * (.9 + R() * .5), h + .7 + R() * .8, Math.sin(a) * (.9 + R() * .5)]; g.rod([0, h * (.55 + i * .08), 0], b, .07, bark, 5); tips.push(b); }
    tips.push([0, h + 1.5, 0]); tips.push([.2, h + .6, .1]);
    const greens = ["#2a6238", "#33743f", "#3f8549", "#24573a"], shade = (y, i) => { const k = Y.smooth(h - .4, h + 2.5, y); return new T.Color("#1f4f33").lerp(new T.Color(greens[i % 4]), .45 + k * .6).lerp(new T.Color("#8fc05c"), k * .3); };
    tips.forEach((t, i) => g.blob(1.02 + R() * .32, 1, .28, (x, y) => shade(y, i), t, [R() * 3, R() * 3, 0], [1.1, .82, 1.1], .13));
    const onLeaf = (i, lo, k) => { const t = tips[i % tips.length], a = R() * PI * 2, e = lo + R() * (1.35 - lo), n = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); return [[t[0] + n.x * k * 1.14, t[1] + n.y * k * .88, t[2] + n.z * k * 1.14], n]; };
    // 윤기 나는 잎: 덩어리 겉에 작은 잎을 붙여 나무처럼 보이게
    const LG = new T.BufferGeometry(); LG.setAttribute("position", new T.Float32BufferAttribute([-.11, 0, 0, .11, 0, 0, 0, .05, .3, -.11, 0, 0, 0, -.04, -.12, .11, 0, 0], 3));
    for (let i = 0; i < 330; i++) { const [p, n] = onLeaf(i, -1.1, 1.06 + R() * .22); const c = shade(p[1], i).multiplyScalar(.8 + R() * .75); g.add(LG, () => c, p, [(R() - .5) * 2.2, R() * 6.3, (R() - .5) * 2.2], 1 + R() * .5, .04); }
    for (let i = 0; i < flowers; i++) { const [p, n] = onLeaf(i, -1.15, 1.2), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)); M.flower(g, p, [q.x, q.y, q.z], .15 + R() * .04, true); }
  };

  // 소나무
  M.pine = (g, p, s, seed) => { const R = Y.rng(seed); g.push(p, [0, R() * 6, (R() - .5) * .2], s); g.cyl(.08, .18, 3, 6, "#6b4a38", [0, 1.5, 0]); for (let i = 0; i < 5; i++) { const a = R() * 6.3, k = i / 5; g.blob(1.05 - k * .4, 1, .3, i % 2 ? "#2c5a3a" : "#3a6b41", [Math.cos(a) * .6 * (1 - k), 2 + i * .5, Math.sin(a) * .6 * (1 - k)], undefined, [1.2, .42, 1.2], .12); } g.pop(); };

  // 바위
  M.rock = (g, p, r, s, color = "#8b8579") => g.blob(r, 1, .42, (x, y) => new T.Color(color).multiplyScalar(.72 + .4 * Y.clamp((y - p[1]) / r * .5 + .5)), p, [g.rand() * 6, g.rand() * 6, g.rand() * 6], s, .1);

  // 오동도 등대: 위로 갈수록 좁아지는 흰 탑, 불룩한 전망대, 작은 등실
  M.lighthouse = (g, glow) => { const W = "#f3f1ea", n = 28;
    g.cyl(5.4, 5.7, .5, n, "#b9b4a8", [0, .25, 0]); g.cyl(4.4, 4.7, .5, n, "#cfcabd", [0, .7, 0]);
    g.add(new T.CylinderGeometry(2.05, 3.5, 15.6, n, 10), (x, y) => y < 2.2 ? "#d9d5ca" : W, [0, 8.6, 0], undefined, 1, .025);
    for (let k = 0; k < 7; k++) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4, y = 3 + k * 1.95, r = Y.lerp(3.5, 2.05, (y - .8) / 15.6); g.box(.5, .8, .3, "#49616e", [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0]); }
    g.box(1.5, 2.6, .5, "#3f6f8a", [0, 2.2, 3.28]); g.box(1.9, .3, .9, "#e9e6de", [0, 3.7, 3.4]);
    g.cyl(4.1, 2.1, 1.7, n, W, [0, 17.2, 0], undefined, .025); g.cyl(4.6, 4.6, .35, n, "#e4e1d8", [0, 18.2, 0]); // 전망대 바닥 y=18.4
    g.cyl(2.5, 2.5, 2.5, n, "#5a8296", [0, 19.6, 0], undefined, .08); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.box(.16, 2.5, .16, W, [Math.sin(a) * 2.5, 19.6, Math.cos(a) * 2.5], [0, a, 0]); }
    g.cyl(3.1, 3.1, .3, n, W, [0, 21, 0]); g.cyl(1.7, 2.9, .8, n, "#dcd8cd", [0, 21.5, 0]);
    g.cyl(1.35, 1.35, .3, 16, W, [0, 22.1, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.box(.09, 1.7, .09, "#c23b34", [Math.sin(a) * 1.15, 23, Math.cos(a) * 1.15], [0, a, 0]); }
    g.cyl(.2, 1.4, .9, 16, "#c23b34", [0, 24.3, 0]); g.cyl(.05, .05, 1.2, 5, "#c23b34", [0, 25.1, 0]);
    for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; g.box(.06, 1.05, .06, "#dfe4e5", [Math.sin(a) * 4.45, 18.9, Math.cos(a) * 4.45]); }
    for (const y of [18.85, 19.42]) g.add(new T.TorusGeometry(4.45, .045, 4, 40).rotateX(PI / 2), "#eef1f1", [0, y, 0]);
    if (glow) glow.cyl(.55, .55, 1.2, 12, "#fff0b8", [0, 22.95, 0]);
  };

  // 고깃배
  M.boat = (g, glow) => { const hull = new T.BoxGeometry(2.6, 1.3, 9, 2, 1, 8), a = hull.attributes.position;
    for (let i = 0; i < a.count; i++) { const z = a.getZ(i) / 4.5, y = a.getY(i), k = z < 0 ? 1 - Math.pow(-z, 2.6) * .92 : 1 - z * z * .16; a.setX(i, a.getX(i) * k * (y < 0 ? .68 : 1)); a.setY(i, y + (z < 0 ? z * z * .95 : 0) * (y > 0 ? 1 : .3)); }
    g.add(hull, (x, y) => y < .1 ? "#234a63" : "#f0ede4", [0, .35, 0]); g.box(1.7, 1.7, 2.4, "#f7f4ec", [0, 1.7, 1.4]); g.box(2, .16, 2.9, "#2f7c93", [0, 2.6, 1.4]);
    g.box(1.75, .6, 1.6, "#28404d", [0, 1.95, 1.2]); g.cyl(.06, .08, 3.6, 5, "#d8d2c4", [0, 2.6, -1.2]); g.rod([0, 4.3, -1.2], [0, 1.2, -4.1], .03, "#d8d2c4"); g.rod([0, 4.3, -1.2], [0, 2.7, 1.8], .03, "#d8d2c4");
    if (glow) { for (let i = 0; i < 6; i++) { const k = i / 5; glow.add(new T.IcosahedronGeometry(.17, 0), "#ffe08a", [0, Y.lerp(4.2, 1.6, k) - Math.sin(k * PI) * .15, Y.lerp(-1.4, -3.9, k)]); } glow.box(1.78, .5, 1.1, "#ffd27a", [0, 1.98, 1.2]); } };

  // 케이블카 (바깥에서 보는 작은 칸)
  M.cabin = (g, color = "#d8463c") => { g.box(2.1, .9, 2.1, color, [0, -.65, 0]); g.box(2.0, 1.1, 2.0, "#8fc3d6", [0, .35, 0], undefined, .1); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(.12, 1.1, .12, color, [x, .35, z]); g.box(2.2, .22, 2.2, color, [0, 1, 0]); g.box(.14, 2, .14, "#59636a", [0, 2.1, 0]); g.box(.3, .3, 1.2, "#59636a", [0, 3.1, 0]); };

  // 돌산대교: A자 주탑 두 개에서 뻗은 줄이 다리를 붙잡는 사장교 (길이 450, 높이 62)
  M.bridge = (lit, dark, glow) => { const top = 62, deck = 20;
    for (const s of [-1, 1]) { const x = s * 140;
      dark.box(12, 13, 24, "#8f979c", [x, 5, 0]); dark.box(15, 5, 27, "#a5423a", [x, 0, 0]);
      for (const z of [-1, 1]) lit.rod([x, 11, z * 9.4], [x, top, z * 1.1], 1.25, "#ffffff", 4); lit.box(3, 2.4, 4.4, "#ffffff", [x, top - 1, 0]); lit.box(2.2, 2, 12, "#ffffff", [x, deck - 2.4, 0]);
      for (const z of [-1, 1]) for (let i = 1; i <= 7; i++) for (const e of [-1, 1]) { const L = i * (e * s > 0 ? 11.5 : 18.6); lit.rod([x, top - 3 - (7 - i) * 1.5, z * 1.1], [x + e * L, deck + .6, z * 5.6], .17, "#9fb4c0", 3); } }
    dark.box(450, 1.7, 11.7, "#5d6a72", [0, deck, 0]); for (let i = -13; i <= 13; i++) for (const z of [-1, 1]) { dark.rod([i * 16.5, deck, z * 5.6], [i * 16.5, deck + 5, z * 5.4], .09, "#b9c4ca", 3); glow.add(new T.IcosahedronGeometry(.5, 0), "#ffe6a6", [i * 16.5, deck + 5.1, z * 5]); }
    for (const x of [-205, 205]) dark.box(5, 20, 9, "#8f979c", [x, 9, 0]);
  };

  // 거북선 (길이 약 28)
  M.turtle = (g, sails = true) => { const L = 26, N = 14, half = L / 2, wood = "#8a5a35", dark = "#5e3b24";
    const w = z => 4.3 * (1 - Math.pow(Math.abs(z / half), 5) * .42), hull = new T.BoxGeometry(2, 1, L, 2, 3, N), a = hull.attributes.position;
    for (let i = 0; i < a.count; i++) { const z = a.getZ(i), y = a.getY(i) + .5; a.setXYZ(i, a.getX(i) * w(z) * Y.lerp(.62, 1, y), y * 4.2 - 1.2 + Math.pow(Math.abs(z / half), 3) * (1 - y) * 1.5, z); }
    g.add(hull, (x, y) => y < 0 ? "#43301f" : (Math.floor(y * 1.8) % 2 ? wood : "#7b4e2d"), [0, 0, 0], undefined, 1, .1);
    // 옆판과 포 구멍
    for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) { const z = -10 + i * 2, x = s * (w(z) + .12); g.box(.25, 2.1, 1.82, i % 2 ? "#96643c" : "#a37046", [x, 4, z]); if (i % 2) { g.box(.1, .85, .85, "#1c130d", [x + s * .12, 4, z]); g.add(new T.CylinderGeometry(.2, .27, 1.2, 8), "#33383b", [x + s * .5, 4, z], [0, 0, s * PI / 2]); } } g.box(.5, .3, L - 3, dark, [s * (w(0) - .1), 5.1, 0]); }
    // 거북 등: 육각 판과 쇠못
    const roof = z => 1 - Math.pow(Math.abs(z / half), 6) * .5;
    { const G = new T.PlaneGeometry(1, 1, 12, N * 2), b = G.attributes.position; for (let i = 0; i < b.count; i++) { const u = b.getX(i) * PI, z = b.getY(i) * (L - .8), k = roof(z); b.setXYZ(i, Math.sin(u) * (w(z) + .2), 5.1 + Math.cos(u) * 2.9 * k, z); }
      g.add(G, (x, y, z) => { const row = Math.floor(z / 1.7), c = Math.floor(Math.atan2(x, y - 5) * 3 + (row % 2) * .5); return (row + c) % 2 ? "#3f5a4c" : "#4d6b58"; }, undefined, undefined, [-1, 1, 1], .12); }
    for (let j = 0; j < 12; j++) for (let i = -3; i <= 3; i++) { if (!i && j % 2) continue; const z = -11 + j * 2, u = i * .38 + (j % 2 ? .19 : 0), k = roof(z), x = Math.sin(u) * (w(z) + .2), y = 5.1 + Math.cos(u) * 2.9 * k; g.cone(.12, .75, 4, "#c9ccc4", [x + Math.sin(u) * .3, y + Math.cos(u) * .3, z], [0, 0, -u]); }
    g.box(.7, .3, L - 2, "#6b4a2d", [0, 8, 0]);
    // 용머리 (뱃머리 -z)
    g.rod([0, 4.6, -12], [0, 6.6, -14.6], .85, "#3f7a55", 8); g.box(1.7, 1.25, 2.5, "#4a8c62", [0, 7.2, -15.6], [.12, 0, 0]); g.box(1.45, .4, 2.1, "#c7443a", [0, 6.45, -15.7], [-.12, 0, 0]); g.box(1.5, .35, 2.2, "#4a8c62", [0, 6.1, -15.6], [-.2, 0, 0]);
    for (const s of [-1, 1]) { g.add(new T.IcosahedronGeometry(.3, 1), "#fff3c4", [s * .72, 7.75, -15.6]); g.add(new T.IcosahedronGeometry(.15, 0), "#1a1a1a", [s * .9, 7.8, -15.75]); g.cone(.17, 1.5, 5, "#e8c65a", [s * .5, 8.4, -14.6], [.9, 0, -s * .3]); g.cone(.24, .9, 4, "#e8c65a", [s * 1, 7.1, -14.4], [1.3, 0, -s * .8]); for (let i = 0; i < 3; i++) g.cone(.1, .38, 4, "#ffffff", [s * .5, 6.62, -16.5 + i * .55], [PI, 0, 0]); g.rod([s * .4, 7.3, -16.8], [s * 1.5, 6.6, -17.9], .05, "#e8c65a", 4); }
    g.add(new T.IcosahedronGeometry(.42, 1), "#3f7a55", [0, 7.65, -16.7], undefined, [1.3, .8, .8]);
    // 돛대와 돛
    if (sails) for (const [z, h] of [[-4, 13], [4.6, 11]]) { g.cyl(.14, .22, h, 6, dark, [0, 7 + h / 2 - .4, z]); g.push([0, 7.8, z], [0, .5, 0]); const S = new T.PlaneGeometry(5.4, h - 3, 5, 8), c = S.attributes.position; for (let i = 0; i < c.count; i++) c.setZ(i, Math.cos(c.getX(i) / 5.4 * PI) * .7); const back = S.clone().scale(-1, 1, 1).rotateY(0); g.add(S, (x, y) => Math.floor(y * 1.05) % 2 ? "#c9a56c" : "#d8b981", [.5, (h - 3) / 2 + 1.2, .2]); const bk = S.clone(); bk.index.array.reverse(); g.add(bk, (x, y) => Math.floor(y * 1.05) % 2 ? "#b8955f" : "#c6a872", [.5, (h - 3) / 2 + 1.2, .2]); for (let i = 0; i <= 5; i++) g.rod([-2.3, 1.3 + i * (h - 3) / 5, .3], [3.3, 1.3 + i * (h - 3) / 5, .3], .05, dark, 4); g.pop(); }
  };
  M.oars = (g, s) => { for (let i = 0; i < 8; i++) g.push([s * 4.3, 2.4, -8.6 + i * 2.4], [0, 0, -s * .62]).box(5.4, .13, .13, "#a67a4b", [s * 2.6, 0, 0]).box(1.6, .08, .5, "#8d6238", [s * 5.6, 0, 0]).pop(); };

  // 한옥 지붕: 가운데가 처지고 추녀가 들린 곡선
  M.roof = (g, W, D, H, p, tile = "#4b5257") => { const nx = 44, nz = 9; g.push(p);
    const f = (u, v) => { const lift = Math.pow(Math.abs(u), 5) * .9 * v * v, x = u * W / 2 * Y.lerp(.78, 1, v), y = H * (1 - v) * (1 - v * .42) + lift, z = v * D / 2; return [x, y, z]; };
    for (const s of [1, -1]) { const G = new T.PlaneGeometry(1, 1, nx, nz), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = .5 - a.getY(i); let [x, y, z] = f(u, v); y += (Math.round((u + 1) / 2 * nx) % 2) * .09; a.setXYZ(i, x * s, y, z * s); } let c = 0; g.add(G, x => (Math.floor((x / W + .5) * nx) % 2) ? tile : "#3a4045", undefined, undefined, 1, .06);
      const U = G.clone(); U.index.array.reverse(); g.add(U, "#7c4a33", [0, -.18, 0]); }
    for (const s of [1, -1]) { const G = new T.BufferGeometry(), P = []; for (let i = 0; i < 6; i++) { const a = f(s, i / 6), b = f(s, (i + 1) / 6), A = [a[0], a[1], a[2]], A2 = [a[0], a[1], -a[2]], B = [b[0], b[1], b[2]], B2 = [b[0], b[1], -b[2]]; const q = s > 0 ? [A, B, A2, A2, B, B2] : [A, A2, B, A2, B2, B]; q.forEach(v => P.push(...v)); } G.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.add(G, "#a8563c"); for (const z of [1, -1]) for (let i = 0; i < 6; i++) { const a = f(s, i / 6), b = f(s, (i + 1) / 6); g.rod([a[0], a[1] + .12, a[2] * z], [b[0], b[1] + .12, b[2] * z], .15, "#33393d", 5); } }
    g.rod([-W * .39, H + .16, 0], [W * .39, H + .16, 0], .24, "#33393d", 6); for (const s of [1, -1]) g.box(.5, .8, .5, "#33393d", [s * W * .39, H + .35, 0]); g.pop(); };

  // 절집: 돌 기단, 붉은 기둥, 옥빛 문, 단청
  M.temple = (g, W = 9, D = 6) => { const h = 3.4, n = 3;
    g.box(W + 1.8, .8, D + 1.8, "#a39d90", [0, .4, 0]); g.box(W + 1, .2, D + 1, "#bdb7a9", [0, .9, 0]); g.box(3, .27, 1, "#b2ac9e", [0, .13, D / 2 + 1.4]); g.box(3, .54, .6, "#b2ac9e", [0, .27, D / 2 + 1.1]);
    g.box(W - .5, h, D - .5, "#c9b189", [0, 1 + h / 2, 0]);
    for (let i = 0; i <= n; i++) for (const z of [-1, 1]) g.cyl(.22, .24, h, 10, "#9c3528", [(i / n - .5) * W, 1 + h / 2, z * D / 2]);
    for (const z of [-1, 1]) for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const x = ((i + .5) / n - .5) * W + k * W / n * .2; g.box(W / n * .37, h - .9, .1, "#2f8f83", [x, 1.35 + (h - .9) / 2, z * (D / 2 - .16)]); for (let q = 0; q < 3; q++) g.box(W / n * .31, .06, .12, "#e6d9b0", [x, 2.1 + q * .55, z * (D / 2 - .15)]); g.box(.05, 1.6, .12, "#e6d9b0", [x, 2.7, z * (D / 2 - .15)]); }
    const bands = [["#1f6e63", .3], ["#c23b2e", .14], ["#2c5fa0", .2], ["#e0b84a", .1]]; let y = 1 + h; for (const [c, t] of bands) { g.box(W + .5, t, D + .5, c, [0, y + t / 2, 0]); y += t; }
    for (let i = 0; i < 13; i++) for (const z of [-1, 1]) { const x = (i / 12 - .5) * W; g.box(.3, .5, .9, i % 2 ? "#1f7a6c" : "#c23b2e", [x, y + .22, z * (D / 2 + .4)]); g.box(.24, .2, 1.3, "#e0b84a", [x, y + .42, z * (D / 2 + .45)]); }
    M.roof(g, W + 4.4, D + 4.4, 2.9, [0, y + .3, 0]);
    g.box(2.3, .8, .12, "#1d2b2e", [0, y - .1, D / 2 + .95], [.18, 0, 0]); };

  // 돌거북
  M.stoneTurtle = (g, c = "#8f9088") => { const G = new T.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2); g.add(G, (x, y, z) => (Math.floor(x * 3 + 9) + Math.floor(z * 3 + 9)) % 2 ? c : "#7b7d75", [0, .22, 0], undefined, [.62, .52, .8], .1); g.cyl(.66, .7, .2, 12, "#74766f", [0, .16, 0], undefined, .1);
    g.rod([0, .3, -.7], [0, .62, -1.05], .15, c, 7); g.blob(.24, 1, .1, c, [0, .72, -1.15], undefined, [.9, .85, 1.25]); for (const s of [-1, 1]) { g.add(new T.IcosahedronGeometry(.045, 0), "#26282a", [s * .16, .8, -1.3]); for (const z of [-.55, .55]) g.blob(.2, 1, .15, c, [s * .6, .13, z], undefined, [1.1, .6, 1.2]); } g.cone(.08, .3, 5, c, [0, .15, .92], [PI / 2, 0, 0]); };

  // 다도해 섬들
  M.islands = (g, list, y = 0) => { for (const [az, dist, w, h, c = "#4d7a5a"] of list) { const d = Y.dir(az, 0), base = new T.Color(c), rock = new T.Color("#8d8674");
    const G = new T.CylinderGeometry(.06, 1, 1, 22, 7), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), t = a.getY(i) + .5, A = Math.atan2(z, x), r = Math.hypot(x, z); const R = Y.lerp(1, .05, Math.pow(t, 1.5)) * (.72 + .55 * Y.noise(Math.cos(A) * 2 + az * .13 + 20, Math.sin(A) * 2 + dist * .02 + 20)); if (r > 1e-4) { a.setX(i, Math.cos(A) * R); a.setZ(i, Math.sin(A) * R); } a.setY(i, t * (.8 + .4 * Y.noise(Math.cos(A) * 1.5 + dist, az))); }
    g.add(G, (X, H) => (H - y) / h < .09 ? rock : base.clone().multiplyScalar(.78 + .5 * (H - y) / h), [d.x * dist, y - .5, d.z * dist], [0, az * PI / 180, 0], [w, h, w * .55], .12); } };

  // 언덕 위 도시
  M.city = (count, place, seed) => { const R = Y.rng(seed);
    const tex = Y.canvasTex(128, 256, (g) => { g.fillStyle = "#2a3650"; g.fillRect(0, 0, 128, 256); for (let y = 8; y < 250; y += 27) for (let x = 7; x < 120; x += 24) { const k = R(); g.fillStyle = k < .55 ? "#1c263a" : k < .8 ? "#ffd58a" : k < .9 ? "#ffe9c2" : "#a9d4ff"; g.globalAlpha = k < .55 ? 1 : .5 + R() * .5; g.fillRect(x, y, 14, 14); } }); tex.generateMipmaps = true;
    const top = Y.canvasTex(4, 4, g => { g.fillStyle = "#1a2230"; g.fillRect(0, 0, 4, 4); }), m = new T.MeshBasicMaterial({ map: tex }), t = new T.MeshBasicMaterial({ map: top });
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), [m, m, t, t, m, m], count), c = new T.Color(); for (let i = 0; i < count; i++) { const [x, y, z, w, h, d, r] = place(R, i); mesh.setMatrixAt(i, Y.mat4([x, y, z], [0, r || 0, 0], [w, h, d])); c.setScalar(.6 + R() * .5); mesh.setColorAt(i, c); } mesh.computeBoundingSphere(); return mesh; };
})();
