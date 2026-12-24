/* 바다 쓰레기 줍기: 쓰레기, 통, 배, 손 모형. 쓰레기 이름과 종류를 바꾸려면 맨 위 표만 고치면 된다. */
"use strict";
(() => {
  const T = Y.T, PI = Math.PI, M = Y.models;

  // 통 다섯 개 (왼쪽부터). color: 통 색, ink: 글자 색
  Y.BINS = [
    { id: "plastic", name: "플라스틱", color: "#2f7fd6", ink: "#ffffff" },
    { id: "can", name: "캔", color: "#f2b632", ink: "#14222c" },
    { id: "vinyl", name: "비닐", color: "#8a5fc7", ink: "#ffffff" },
    { id: "styro", name: "스티로폼", color: "#f3f5f4", ink: "#14222c" },
    { id: "general", name: "일반쓰레기", color: "#4a5358", ink: "#ffffff" },
  ];
  // 한 판에 나오는 쓰레기 (n을 모두 더하면 12개)
  Y.TRASH = [
    { id: "bottle", name: "페트병", bin: "plastic", n: 2 },
    { id: "jug", name: "세제 통", bin: "plastic", n: 1 },
    { id: "soda", name: "음료 캔", bin: "can", n: 2 },
    { id: "tin", name: "통조림 캔", bin: "can", n: 1 },
    { id: "bag", name: "비닐봉지", bin: "vinyl", n: 1 },
    { id: "snack", name: "과자 봉지", bin: "vinyl", n: 1 },
    { id: "box", name: "스티로폼 상자", bin: "styro", n: 1, lift: .045 },
    { id: "foam", name: "스티로폼 조각", bin: "styro", n: 1 },
    { id: "rope", name: "헌 밧줄", bin: "general", n: 1 },
    { id: "glove", name: "고무장갑", bin: "general", n: 1 },
  ];

  // 모형은 모두 가운데가 원점이고, 물에 누운 모습이다.
  const SHAPES = {
    bottle(g) { const c = "#a9def0"; g.push([0, 0, 0], [0, 0, -PI / 2]);
      g.add(new T.CylinderGeometry(.05, .046, .17, 12, 3), (x, y) => Math.abs(y + .01) < .04 ? "#2b74c9" : c, [0, -.02, 0]); g.cyl(.018, .05, .05, 12, c, [0, .09, 0]); g.cyl(.018, .018, .03, 10, c, [0, .13, 0]); g.cyl(.024, .024, .028, 10, "#e8483c", [0, .148, 0]); g.pop(); },
    jug(g) { g.push(undefined, [PI / 2, 0, .2]); g.box(.15, .19, .085, "#ff8f3d", [0, -.02, 0]); g.box(.11, .1, .09, "#ffffff", [0, -.03, 0]); g.box(.08, .012, .094, "#2f9e6e", [0, -.01, 0]); g.box(.08, .012, .094, "#2f9e6e", [0, -.045, 0]);
      g.box(.06, .05, .07, "#ff8f3d", [-.04, .1, 0]); g.cyl(.024, .024, .045, 10, "#ffffff", [-.04, .145, 0]); g.rod([.0, .1, 0], [.062, .1, 0], .014, "#ff8f3d", 6); g.rod([.062, .1, 0], [.062, .06, 0], .014, "#ff8f3d", 6); g.pop(); },
    soda(g) { g.push(undefined, [0, 0, PI / 2 - .12]); g.add(new T.CylinderGeometry(.045, .045, .13, 14, 4), (x, y, z) => Math.abs(y + z * .5) < .028 ? "#ffffff" : "#d9322e"); for (const s of [-1, 1]) { g.cyl(s > 0 ? .036 : .045, s > 0 ? .045 : .036, .016, 14, "#cfd6d9", [0, s * .072, 0]); } g.box(.02, .006, .034, "#8e999e", [0, .083, .004]); g.pop(); },
    tin(g) { g.push(undefined, [.25, 0, .15]); g.cyl(.075, .075, .07, 18, "#c9d0d3"); g.cyl(.0765, .0765, .045, 18, "#2f9e6e"); g.cyl(.064, .064, .004, 16, "#5c676c", [0, .036, 0]); g.cyl(.07, .07, .006, 18, "#dfe5e7", [0, .08, -.085], [1.05, 0, 0]); g.pop(); },
    bag(g) { g.blob(.105, 2, .55, "#3c4350", [0, 0, 0], undefined, [1.25, .55, 1.05], .16); for (const s of [-1, 1]) g.add(new T.TorusGeometry(.05, .012, 5, 12, PI), "#4a5262", [s * .055, .035, -.05], [-.5, s * .5, 0], 1, .15); g.blob(.05, 1, .5, "#4a5262", [.12, .01, .05], undefined, [1.2, .5, 1], .15); },
    snack(g) { const G = new T.BoxGeometry(.25, .075, .17, 8, 2, 6), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / .125, z = a.getZ(i) / .085, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3)), .6) * (1 - z * z * .45); a.setY(i, a.getY(i) * (.08 + k) + Math.sin(x * 5 + z * 3) * .004); }
      g.add(G, (x, y, z) => Math.abs(x) > .108 ? "#c9d0d3" : Math.hypot(x * .9, z) < .048 ? "#ffd23f" : (x + z * .4 > .06 ? "#ffd23f" : "#e2467c"), undefined, undefined, 1, .1); },
    box(g) { const c = "#fbfcfa", e = "#dfe6e6"; g.push(undefined, [.1, 0, -.08]); g.box(.27, .03, .19, c, [0, -.05, 0]); g.box(.27, .11, .024, c, [0, 0, -.084], undefined, .02); g.box(.18, .11, .024, c, [-.045, 0, .084], undefined, .02); g.box(.09, .06, .024, e, [.09, -.025, .084]); for (const s of [-1, 1]) g.box(.024, .11, .15, c, [s * .123, 0, 0], undefined, .02); g.box(.21, .006, .14, "#b9c6c8", [0, -.032, 0]); g.pop(); },
    foam(g) { g.blob(.088, 2, .32, (x, y, z) => (Math.floor(x * 60) + Math.floor(z * 60) + Math.floor(y * 60)) % 3 ? "#fdfdfb" : "#e6ecec", undefined, undefined, [1.35, .85, 1], .05); },
    rope(g) { const c = "#d9893a"; for (const [r, y, x, t] of [[.095, -.02, 0, .1], [.085, .008, .014, -.14], [.07, .034, -.01, .18]]) g.add(new T.TorusGeometry(r, .018, 6, 20).rotateX(PI / 2), (x, y, z) => Math.floor(Math.atan2(z, x) * 8) % 2 ? c : "#b56a24", [x, y, 0], [t, 0, t], 1, .1); g.rod([.09, 0, .02], [.17, -.01, .08], .017, c, 6); for (const s of [-1, 0, 1]) g.rod([.17, -.01, .08], [.2, -.01 + s * .012, .1 + s * .014], .006, "#e8b06c", 4); },
    glove(g) { const c = "#ff6f91"; g.blob(.062, 2, .14, c, [0, 0, 0], undefined, [1.05, .42, 1.15], .06); g.cyl(.045, .055, .09, 12, "#ff8aa6", [0, 0, .1], [PI / 2, 0, 0]); g.cyl(.058, .058, .014, 12, "#ffd0dc", [0, 0, .148], [PI / 2, 0, 0]); [[-.045, -.1], [-.016, -.13], [.015, -.128], [.044, -.1]].forEach(([x, z], i) => { g.rod([x * .9, 0, -.04], [x * 1.25, .008 * (i % 2), z], .0155, c, 7); g.add(new T.IcosahedronGeometry(.0165, 1), c, [x * 1.25, .008 * (i % 2), z]); }); g.rod([-.05, 0, .02], [-.1, .005, -.03], .0165, c, 7); g.add(new T.IcosahedronGeometry(.0175, 1), c, [-.1, .005, -.03]); },
  };
  Y.trashGeo = id => { const g = new Y.Geo(7); g.push(undefined, undefined, 1.18); SHAPES[id](g); g.pop(); return g.build(); };

  // ---------- 배와 통 ----------
  Y.WATER = .5; Y.RIM = .57; // 물 높이, 통 윗면 높이
  Y.outline = a => { const s = Math.abs(Math.sin(a)), c = -Math.cos(a); return c < 0 ? .8 : Math.min(.8 / Math.max(s, 1e-4), 1.15 / Math.max(c, 1e-4)); }; // a=0이 앞쪽
  const N = 96, ang = i => i / N * PI * 2, pt = (a, d, y) => { const r = Y.outline(a) + d; return [Math.sin(a) * r, y, -Math.cos(a) * r]; };
  const strip = (d1, y1, d2, y2) => { const v = []; for (let i = 0; i < N; i++) { const A = pt(ang(i), d1, y1), B = pt(ang(i + 1), d1, y1), C = pt(ang(i), d2, y2), D = pt(ang(i + 1), d2, y2); v.push(...A, ...C, ...B, ...B, ...C, ...D); } const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(v, 3)); return G; };
  Y.binAt = i => { const a = (-64 + i * 32) * PI / 180; return [Math.sin(a) * .57, Y.RIM, -Math.cos(a) * .57, a]; };
  Y.boat = () => { const g = new Y.Geo(5);
    g.add(strip(.045, .56, -.045, .56), "#f6efe0", undefined, undefined, 1, .015); g.add(strip(.045, .56, .02, .2), "#e2574a", undefined, undefined, 1, .02); g.add(strip(-.045, .56, -.045, .52), "#e8dcc4", undefined, undefined, 1, .01); g.add(strip(-.02, .52, -.14, .02), "#c98f5b", undefined, undefined, 1, .05);
    for (let i = -4; i <= 4; i++) { const x = i * .16, z1 = -Math.sqrt(Math.max(0, .5 - x * x)); g.box(.152, .03, 1.08 - z1, i % 2 ? "#b07a49" : "#bd8653", [x, .015, (1.08 + z1) / 2]); }
    g.box(1.56, .01, 1.9, "#6d4526", [0, .001, .2]);
    g.box(1.5, .04, .3, "#d9a56e", [0, .42, .55]); g.box(1.5, .04, .22, "#d9a56e", [0, .44, .98]);
    for (const s of [-1, 1]) { g.add(new T.TorusGeometry(.1, .035, 8, 18), (x, y, z) => Math.floor(Math.atan2(y - .42, z - .25) * 4 / PI + 8) % 2 ? "#ffffff" : "#ff7a3a", [s * .86, .42, .25], [0, PI / 2, 0]); }
    Y.BINS.forEach((b, i) => { const [x, , z] = Y.binAt(i), c = new T.Color(b.color), in_ = c.clone().multiplyScalar(.45), H = Y.RIM;
      g.add(new T.CylinderGeometry(.135, .105, H - .06, 20, 1, true), b.color, [x, (H + .06) / 2, z], undefined, 1, .025); g.add(new T.CylinderGeometry(.128, .1, H - .1, 20, 1, true), () => in_, [x, (H + .1) / 2, z], undefined, 1, .04); g.add(new T.CircleGeometry(.112, 20).rotateX(-PI / 2), () => in_.clone().multiplyScalar(.6), [x, .3, z]);
      g.add(new T.TorusGeometry(.133, .009, 6, 26).rotateX(PI / 2), () => c.clone().lerp(new T.Color("#ffffff"), .35), [x, H, z], undefined, 1, .01); });
    return g; };
  // 배 자리만 비워 둔 바다
  Y.seaGeo = () => { const R = [0, .6, 2, 6, 20, 70, 250, 1100], v = []; for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) { const a = ang(i), b = ang(i + 1), A = pt(a, R[k], 0), B = pt(b, R[k], 0), C = pt(a, R[k + 1], 0), D = pt(b, R[k + 1], 0); v.push(...A, ...B, ...C, ...B, ...D, ...C); } const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(v, 3)); return G; };

  // 통 이름표의 그림
  const ICON = {
    plastic(g) { Y.rr(g, -16, -18, 32, 56, 9); g.fill(); g.fillRect(-9, -34, 18, 18); g.fillRect(-12, -46, 24, 10); },
    can(g) { Y.rr(g, -22, -38, 44, 76, 9); g.fill(); g.globalCompositeOperation = "destination-out"; g.fillRect(-22, -26, 44, 5); g.fillRect(-22, 21, 44, 5); g.globalCompositeOperation = "source-over"; },
    vinyl(g) { g.beginPath(); g.moveTo(-30, -12); g.lineTo(30, -12); g.lineTo(36, 40); g.lineTo(-36, 40); g.fill(); g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 17, -14, 11, PI, 0); g.stroke(); } },
    styro(g) { g.beginPath(); g.moveTo(0, -38); g.lineTo(38, -20); g.lineTo(0, -2); g.lineTo(-38, -20); g.fill(); g.beginPath(); g.moveTo(-38, -12); g.lineTo(-4, 5); g.lineTo(-4, 42); g.lineTo(-38, 24); g.fill(); g.beginPath(); g.moveTo(38, -12); g.lineTo(4, 5); g.lineTo(4, 42); g.lineTo(38, 24); g.fill(); },
    general(g) { Y.rr(g, -25, -18, 50, 58, 8); g.fill(); Y.rr(g, -34, -34, 68, 11, 5); g.fill(); g.fillRect(-11, -43, 22, 10); },
  };
  Y.binSign = b => { const W = 420, H = 150; const tex = Y.canvasTex(W, H, g => { g.font = Y.font(60);
      const w = g.measureText(b.name).width; let px = 60; if (w > 262) px = Math.floor(60 * 262 / w); g.save(); g.translate(76, 75); g.fillStyle = g.strokeStyle = b.ink; ICON[b.id](g); g.restore(); g.globalCompositeOperation = "destination-over"; g.fillStyle = b.color; Y.rr(g, 4, 4, W - 8, H - 8, 34); g.fill(); g.globalCompositeOperation = "source-over"; g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke();
      g.fillStyle = b.ink; g.font = Y.font(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b.name, 268, 79); });
    return new T.Mesh(new T.PlaneGeometry(.29, .29 * H / W), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })); };

  // ---------- 손 (하얀 목장갑). -z 앞, +y 손등 ----------
  Y.hand = (side, closed) => { const g = new Y.Geo(3), c = "#fbf7ee", p = "#ff9a57", s = side === "left" ? 1 : -1; // s: 엄지가 있는 쪽
    g.blob(.045, 2, .06, c, [0, 0, 0], undefined, [.95, .46, 1.05], .03); g.cyl(.031, .034, .05, 12, "#e9dfca", [0, 0, .06], [PI / 2, 0, 0]); g.cyl(.037, .037, .014, 12, "#4a90b8", [0, 0, .088], [PI / 2, 0, 0]);
    [-.03, -.01, .01, .03].forEach((x, i) => { const L = [.038, .045, .043, .034][s > 0 ? 3 - i : i], a = [x, .002, -.036]; let q = [x * 1.12, 0, -.036 - L], e; if (closed) { q = [x * 1.02, -.004, -.036 - L * .62]; e = [x * .95, -.036, -.04 - L * .3]; } else e = [x * 1.3, -.006, q[2] - L * .55]; g.rod(a, q, .0112, c, 7, .02); g.rod(q, e, .0108, c, 7, .02); g.add(new T.IcosahedronGeometry(.0114, 1), c, q, undefined, 1, .02); g.add(new T.IcosahedronGeometry(.0112, 1), p, e, undefined, 1, .02); });
    const t0 = [s * .034, -.004, .012], t1 = closed ? [s * .042, -.024, -.022] : [s * .066, -.004, -.018], t2 = closed ? [s * .014, -.04, -.044] : [s * .078, -.004, -.05]; g.rod(t0, t1, .0128, c, 7, .02); g.rod(t1, t2, .012, c, 7, .02); g.add(new T.IcosahedronGeometry(.0128, 1), c, t1, undefined, 1, .02); g.add(new T.IcosahedronGeometry(.0124, 1), p, t2, undefined, 1, .02);
    return g.mesh(); };

  // 시작 부표
  Y.buoyMesh = () => { const g = new Y.Geo(4); g.add(new T.SphereGeometry(.11, 20, 14), (x, y) => Math.abs(y) < .03 ? "#ffffff" : "#ff6f2e", undefined, undefined, 1, .02); g.cyl(.022, .03, .05, 10, "#ffffff", [0, .125, 0]); g.add(new T.TorusGeometry(.028, .009, 6, 14), "#ffcf5c", [0, .165, 0]); return g.mesh(); };

  // 상괭이 (다 주웠을 때 인사하는 작은 고래)
  Y.porpoise = () => { const g = new Y.Geo(6), G = new T.SphereGeometry(1, 14, 10), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const z = a.getZ(i), k = z > 0 ? 1 - z * z * .55 : 1; a.setXYZ(i, a.getX(i) * .23 * k, a.getY(i) * .25 * k, z * .85); }
    g.add(G, (x, y) => y < -.1 ? "#c9d3d8" : "#76899a", undefined, undefined, 1, .03); g.add(new T.ConeGeometry(.26, .3, 4), "#6c7f90", [0, 0, .92], [PI / 2, 0, 0], [1.3, .9, .16]); for (const s of [-1, 1]) { g.cone(.09, .3, 4, "#6c7f90", [s * .24, -.13, -.3], [0, 0, s * 2.2]); g.add(new T.IcosahedronGeometry(.022, 0), "#16202a", [s * .16, .04, -.62]); } return g.mesh(); };
})();
