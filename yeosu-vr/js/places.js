/* 여수 한 바퀴: 장소 여섯 곳. 문구를 바꾸려면 각 장소의 info, mission, quiz만 고치면 된다. */
"use strict";
(() => {
  const T = Y.T, M = Y.models, PI = Math.PI, D2R = PI / 180, L = Y.lerp;
  const at = (az, dist, y = 0) => { const d = Y.dir(az, 0); return [d.x * dist, y, d.z * dist]; };
  Y.places = {};
  Y.order = ["camellia", "lighthouse", "cable", "turtle", "hyang"];

  // ===== 지도(시작) =====
  Y.places.hub = {
    name: "여수 한 바퀴",
    info: "모형을 가리키고 방아쇠를 당기면 그곳으로 가요.\n다섯 곳의 할 일과 퀴즈를 끝내면 도장이 모여요.",
    env: [
      { sky: { top: "#3f7fae", mid: "#8fc1cf", hor: "#ffd9a0", low: "#e9b98a", sun: [22, 9], glowC: "#ff9a4a", cloud: .5, cloudC: "#fff0dc", cloudS: "#d99a86", seed: 4 }, fog: ["#f3cfa0", 160, 1000], hemi: ["#ffe9d0", "#6c7d86", 1.7], dir: ["#ffd2a0", 2.6, 22, 24], sea: ["#0f5a72", "#f2c79c", "#ffb060"], stars: 0 },
      { sky: { top: "#050d26", mid: "#0f2347", hor: "#2c4569", low: "#142a44", sun: [22, 9], glowC: "#0a1c38", cloud: .3, cloudC: "#25375a", cloudS: "#101d38", seed: 4 }, fog: ["#28405f", 160, 1000], hemi: ["#8fa8d6", "#26364a", 1.1], dir: ["#a9c4ff", .9, -30, 50], sea: ["#07243b", "#35507a", "#90a8e0"], stars: .9 }],
    sound: .16, seaY: -1.6, spots: [{ p: [0, 0, 0], yaw: 0 }], board: { dist: 1.5, y: .84, s: .92 },
    build(P, app) {
      const g = new Y.Geo(3); g.cyl(4.9, 4.9, .22, 40, "#8a6442", [0, -.12, 0]); for (let i = -12; i <= 12; i++) { const x = i * .39, w = Math.sqrt(Math.max(0, 4.75 ** 2 - x * x)) * 2; g.box(.36, .05, w, i % 2 ? "#b98a5c" : "#c4966a", [x, .01, 0]); }
      for (let i = 0; i < 12; i++) { const a = i * 30 + 15; g.cyl(.13, .16, 3, 8, "#6d4d32", at(a, 4.6, -1.3)); if (Math.abs(a - 180) < 200 && a > 75 && a < 285) g.cyl(.07, .07, 1, 6, "#efe6d6", at(a, 4.6, .5)); }
      M.islands(g, [[-70, 330, 120, 46], [-48, 520, 170, 70, "#5a8577"], [-20, 420, 90, 34], [-6, 640, 210, 78, "#6a9489"], [34, 560, 150, 52, "#6a9489"], [58, 360, 110, 48], [96, 300, 120, 60], [140, 420, 220, 90], [190, 380, 200, 84], [235, 420, 240, 100]], -1.6);
      P.add(g.mesh());
      this.minis = Y.order.map((id, i) => { const az = -62 + i * 31, R = 3.35, base = new Y.Geo(20 + i); base.cyl(.36, .46, 1.05, 24, "#e9e0cf", [0, .52, 0], undefined, .02); base.cyl(.52, .52, .1, 28, "#0f3d57", [0, 1.1, 0], undefined, .02); base.cyl(.46, .46, .04, 28, "#1d6f8f", [0, 1.17, 0], undefined, .03);
        const holder = new T.Group(); holder.position.set(...at(az, R)); holder.rotation.y = -az * D2R; holder.add(base.mesh());
        const m = new Y.Geo(40 + i); if (id === "camellia") { m.push(undefined, undefined, .165); M.camellia(m, 5, 34); m.pop(); } if (id === "lighthouse") { m.push(undefined, undefined, .034); M.lighthouse(m); m.pop(); M.rock(m, [0, -.02, 0], .26, [1, .25, 1]); }
        if (id === "cable") { m.push([0, .32, 0], undefined, .17); M.cabin(m); m.pop(); m.rod([-.5, .87, .12], [.5, .87, -.12], .008, "#4b555b"); for (const s of [-1, 1]) m.rod([s * .42, 0, s * -.1], [s * .42, .87, s * -.1], .02, "#c8d0d3"); }
        if (id === "turtle") { m.push([0, .06, 0], [0, .9, 0], .034); M.turtle(m); m.pop(); } if (id === "hyang") { m.push([0, .02, 0], [0, -.3, 0], .062); M.temple(m); m.pop(); }
        const mini = m.mesh(); mini.position.y = 1.19; const hit = new T.Mesh(new T.CylinderGeometry(.55, .5, 1.5, 12), Y.HIT); hit.position.y = 1.55; const grp = new T.Group(); grp.add(mini, hit); holder.add(grp);
        const lab = Y.label(Y.places[id].name, { h: .17, px: 60 }); lab.position.set(0, 2.32, 0); holder.add(lab);
        const ring = new T.Mesh(new T.TorusGeometry(.5, .035, 8, 40).rotateX(PI / 2), new T.MeshBasicMaterial({ color: "#ffcf5c", fog: false })); ring.position.y = 1.16; ring.visible = false; holder.add(ring);
        P.add(holder); app.click(P, grp, () => app.travel(id), { parent: holder, hover: s => mini.scale.setScalar(L(1, 1.14, s)) }); return { mini, ring, id }; });
      // 불꽃놀이
      const N = 5 * 130, pg = new T.BufferGeometry(); pg.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(N * 3).fill(-999), 3)); pg.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(N * 3), 3));
      const fw = new T.Points(pg, new T.PointsMaterial({ size: 3.6, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, fog: false, map: Y.softDot, blending: T.AdditiveBlending })); fw.frustumCulled = false; fw.visible = false; P.add(fw);
      const B = Array.from({ length: 5 }, () => ({ t: 9, c: new T.Color(), o: new T.Vector3(), v: [] })), R = Y.rng(77); let next = 0;
      return { enter: () => { this.minis.forEach(m => m.ring.visible = app.done.has(m.id)); const all = app.done.size === Y.order.length; fw.visible = all; if (all && P.k < 1) app.tween(2.5, k => app.env(P, k)); if (!all) app.env(P, 0); },
        tick: (t, dt) => { this.minis.forEach((m, i) => m.mini.rotation.y = Math.sin(t * .5 + i) * .5); if (!fw.visible) return; next -= dt;
          if (next < 0) { next = .55 + R() * .5; const b = B.reduce((a, c) => c.t > a.t ? c : a); b.t = 0; b.o.set(...at(-45 + R() * 90, 130, 55 + R() * 35)); b.c.setHSL([.97, .12, .52, .33, .8][Math.floor(R() * 5)], .9, .62); b.v = Array.from({ length: 130 }, () => { const u = R() * 2 - 1, a = R() * 6.283, q = Math.sqrt(1 - u * u), s = 21 + R() * 5; return [Math.cos(a) * q * s, u * s, Math.sin(a) * q * s]; }); Y.snd.burst(.9, 500, .8, { to: 70, at: .15 }); Y.snd.burst(.7, 5000, .12, { type: "highpass", to: 3000, at: .5 }); }
          const p = pg.attributes.position.array, c = pg.attributes.color.array; B.forEach((b, i) => { b.t += dt; const e = 1 - Math.exp(-b.t * 1.7), f = Math.max(0, 1 - b.t / 2.4), tw = f * f * (3 - 2 * f); for (let j = 0; j < 130; j++) { const q = (i * 130 + j) * 3, v = b.v[j]; if (!v || f <= 0) { p[q + 1] = -999; continue; } p[q] = b.o.x + v[0] * e; p[q + 1] = b.o.y + v[1] * e - b.t * b.t * 2.6; p[q + 2] = b.o.z + v[2] * e; c[q] = b.c.r * tw; c[q + 1] = b.c.g * tw; c[q + 2] = b.c.b * tw; } }); pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; } };
    }
  };

  // ===== 1. 오동도 동백숲 =====
  Y.places.camellia = {
    name: "오동도 동백숲",
    info: "768m 방파제를 건너면 만나는 섬이에요. 동백나무 3,000여 그루가 자라고, 1월에 피기 시작해 3월에 활짝 펴요.",
    mission: { text: "반짝이는 동백꽃 다섯 송이를 모아 보세요. 숲길을 따라 걸어 들어가면 더 있어요.", n: 5 },
    quiz: { q: "오동도로 들어가는 방파제는 얼마나 길까요?", a: ["300m", "768m", "2km"], ok: 1 },
    env: [{ sky: { top: "#4d92bb", mid: "#a5d0d8", hor: "#eef2d8", low: "#a9bf92", sun: [28, 38], glowC: "#ffd98a", cloud: .48, cloudC: "#ffffff", cloudS: "#c4d3da", seed: 8 }, fog: ["#cfdfc0", 16, 120], hemi: ["#f2f8e6", "#8f9a66", 2.0], dir: ["#fff0c8", 2.4, 28, 48], sea: ["#1a6f85", "#d6ead9", "#fff0c0"], stars: 0 }],
    sound: .07, seaY: -9, board: { dist: 1.5, y: .84, s: 1 },
    spots: [{ p: [0, 0, 2], yaw: 4, go: "숲 안쪽으로 걷기" }, { p: [0, 0, -11], yaw: -10, go: "바다 쪽으로 걷기" }, { p: [0, 0, -24], yaw: 4, go: "숲 입구로 가기" }],
    build(P, app) {
      const px = z => Math.sin(z * .16) * 1.9, H = (x, z) => { const d = Math.abs(x - px(z)), e = Y.smooth(1.5, 9, d); return e * (1.1 + Y.fbm(x * .16 + 9, z * .16) * 1.9) + (Y.fbm(x * .5, z * .5) - .5) * .22 * Y.smooth(.9, 2, d) - Y.smooth(-29, -40, z) * 9; };
      this.spots.forEach(s => { s.p[0] = px(s.p[2]); s.p[1] = 0; });
      const g = new Y.Geo(5); g.ground(56, 74, 56, 74, (x, z) => H(x, z - 14), (x, y, z) => { const d = Math.abs(x - px(z)); if (d < 1.9) return "#87764f"; return Y.noise(x * .8, z * .8) > .52 ? "#5f7a3e" : "#4c6a37"; }, [0, 0, -14], .09);
      { const G = new T.PlaneGeometry(1, 38, 6, 76).rotateX(-PI / 2), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, z = a.getZ(i) - 12; a.setXYZ(i, px(z) + u * (1.5 + (Y.noise(z * .9, u) - .5) * .22), .085 + (1 - u * u) * .035, z); } g.add(G, "#bd7650", undefined, undefined, 1, .045); }
      for (let z = 5; z > -30; z -= 2.1) for (const s of [-1, 1]) { const x = px(z) + s * 1.72, x2 = px(z - 2.1) + s * 1.72; g.cyl(.055, .065, .75, 6, "#7a5b3f", [x, .3, z]); g.rod([x, .56, z], [x2, .56, z - 2.1], .02, "#cdbb98", 4); }
      const R = Y.rng(12); for (let i = 0; i < 26; i++) { const z = 6 - R() * 38, s = R() < .5 ? -1 : 1, x = px(z) + s * (2.1 + R() * 6); M.rock(g, [x, H(x, z) + .02, z], .18 + R() * .34, [1, .7, 1.2], "#9a9688"); }
      M.islands(g, [[-14, 88, 26, 9, "#5b8a72"], [16, 100, 34, 12, "#6d9a86"]], -9); P.add(g.mesh());
      // 나무 (두 종류를 여러 번 그리기)
      const spots = []; for (let i = 0; i < 900 && spots.length < 74; i++) { const z = 11 - R() * 41, s = R() < .5 ? -1 : 1, d = 2.35 + Math.pow(R(), 1.5) * 14, x = px(z) + s * d; if (spots.every(q => Math.hypot(q[0] - x, q[1] - z) > 2.25)) spots.push([x, z, d]); }
      [3, 8].forEach((sd, k) => { const t = new Y.Geo(sd); M.camellia(t, sd, 44); const list = spots.filter((_, i) => i % 2 === k), m = new T.InstancedMesh(t.build(), Y.MAT2, list.length); list.forEach(([x, z, d], i) => { const lean = d < 4 ? Math.sign(px(z) - x) * -.13 : 0; m.setMatrixAt(i, Y.mat4([x, H(x, z) - .1, z], [0, R() * 6, lean], .92 + R() * .38)); }); m.computeBoundingSphere(); P.add(m); });
      // 떨어진 꽃과 떨어지는 꽃
      const f = new Y.Geo(2); M.flower(f, undefined, undefined, .075, true); const fg = f.build(), fall = new T.InstancedMesh(fg, Y.MAT2, 190); for (let i = 0; i < 190; i++) { const z = 6 - R() * 36, x = px(z) + (R() - .5) * (R() < .4 ? 3 : 7); fall.setMatrixAt(i, Y.mat4([x, H(x, z) + .03, z], [(R() - .5) * 1.2, R() * 6, (R() - .5) * 1.2], .8 + R() * .5)); } fall.frustumCulled = false; P.add(fall);
      const NF = 30, air = new T.InstancedMesh(fg, Y.MAT2, NF), A = Array.from({ length: NF }, () => [(R() - .5) * 9, R() * 5, 4 - R() * 34, R() * 6, .5 + R() * .5]); air.frustumCulled = false; P.add(air);
      // 나뭇잎 사이 햇살
      const sm = new T.MeshBasicMaterial({ map: Y.streak, color: "#fff2bf", transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); for (const [x, z, w] of [[-1.6, -6, 1.3], [1.5, -9.5, 1], [-.8, -17, 1.5], [2, -21, 1.1]]) { const s = new T.Mesh(new T.PlaneGeometry(w, 9).translate(0, -3.4, 0), sm); s.position.set(px(z) + x, 7.2, z); s.rotation.set(0, .3, -.38); P.add(s); }
      // 모을 꽃
      const big = new Y.Geo(6); M.flower(big, undefined, undefined, .2); const bg = big.build(); const want = [[-1.15, 1.35, -2.1], [1.45, 1.9, -2.9], [-1.5, 1.7, -15], [1.1, 1.25, -15.4], [-.2, 1.5, -28.2]], items = [];
      want.forEach(([x, y, z], i) => { const grp = new T.Group(), m = new T.Mesh(bg, Y.MAT), hit = new T.Mesh(new T.SphereGeometry(.34, 8, 6), Y.HIT), h = Y.sprite("#ffd1a0", .95); h.material.opacity = .5; m.rotation.x = .9; grp.add(m, hit, h); const home = new T.Vector3(px(z) + x, y, z); grp.position.copy(home); const it = { grp, m, h, home, got: false }; items.push(it);
        app.click(P, grp, () => { if (it.got) return; it.got = true; Y.snd.pick(P.count); const from = grp.position.clone(), to = app.boardPos(); app.tween(.7, k => { grp.position.lerpVectors(from, to, k * k * (3 - 2 * k)); grp.position.y += Math.sin(k * PI) * .45; grp.scale.setScalar(1 - k * .75); }, () => { grp.visible = false; app.step(P); }); }, { hover: s => m.scale.setScalar(L(1, 1.3, s)), live: () => !it.got }); });
      const q = new T.Matrix4(), e = new T.Euler(), Q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
      return { reset: () => items.forEach(i => { i.got = false; i.grp.visible = true; i.grp.scale.setScalar(1); i.grp.position.copy(i.home); }),
        tick: (t, dt) => { items.forEach((i, k) => { if (i.got) return; i.m.rotation.y += dt * .8; i.grp.position.y = i.home.y + Math.sin(t * 1.4 + k) * .05; i.h.scale.setScalar(.85 + Math.sin(t * 3 + k * 2) * .16); });
          A.forEach((a, i) => { a[1] -= dt * a[4] * .8; if (a[1] < 0) { a[1] = 4.6; } v.set(px(a[2]) + a[0] + Math.sin(t * .9 + a[3]) * .3, a[1], a[2]); air.setMatrixAt(i, q.compose(v, Q.setFromEuler(e.set(t * .9 + a[3], t * 1.3 + a[3], 0)), one)); }); air.instanceMatrix.needsUpdate = true; } };
    }
  };

  // ===== 2. 오동도 등대 =====
  Y.places.lighthouse = {
    name: "오동도 등대",
    info: "1952년부터 여수항과 광양항을 드나드는 배를 비춰 온 등대예요. 높이는 25m예요.",
    mission: { text: "전망대에 올라가 등대를 켜세요. 불빛을 움직여 어두운 바다에서 배 세 척을 찾아요.", n: 3 },
    quiz: { q: "오동도 등대는 언제 처음 불을 밝혔을까요?", a: ["1910년", "1952년", "1988년"], ok: 1 },
    env: [
      { sky: { top: "#35557f", mid: "#a07f97", hor: "#ffb27a", low: "#a9705f", sun: [-20, 3], glowC: "#ff7a3a", glowP: [4, 40], cloud: .56, cloudC: "#ffcaa2", cloudS: "#6f5a7d", seed: 13 }, fog: ["#e0a07e", 150, 950], hemi: ["#ffd9c4", "#4c5468", 1.7], dir: ["#ffb586", 2.3, -50, 22], sea: ["#173f5c", "#e39c7c", "#ff9a5c"], stars: 0 },
      { sky: { top: "#030a1c", mid: "#081733", hor: "#14294a", low: "#081428", sun: [-20, 3], glowC: "#061024", cloud: .42, cloudC: "#14233f", cloudS: "#0a1429", seed: 13 }, fog: ["#122440", 60, 700], hemi: ["#7d95c8", "#1a2436", .75], dir: ["#93b0f0", .45, 40, 50], sea: ["#041426", "#1b3355", "#6f8fcf"], stars: 1 }],
    sound: .2, seaY: -22, board: { dist: 1.5, y: .84, s: .95 },
    spots: [{ p: [0, 0, 4], yaw: 0, go: "전망대로 올라가기" }, { p: [0, 18.4, -18.05], yaw: 0, go: "아래로 내려가기", board: { dist: 1.02, y: .93, s: .7 } }],
    build(P, app) {
      const g = new Y.Geo(7), glow = new Y.Geo(8), H = (x, z) => { const r = Math.hypot(x * .92, (z + 8)) + (Y.fbm(x * .06 + 4, z * .06 + 7) - .5) * 20; const k = Y.smooth(25, 44, r); return -k * 24 + (r > 21 ? (Y.fbm(x * .2, z * .2) - .5) * 5 * Y.smooth(21, 30, r) : 0); };
      g.ground(130, 130, 62, 62, H, (x, y, z) => y < -9 ? (Y.noise(x * .5, z * .5) > .5 ? "#83796b" : "#6f675c") : Math.hypot(x, z + 11) < 17.5 ? ((Math.floor(x / 1.4) + Math.floor(z / 1.4)) % 2 ? "#b8ada0" : "#aca193") : y < -2.5 ? "#7f7a62" : "#50703f", undefined, .09);
      g.push([0, 0, -15]); glow.push([0, 0, -15]); M.lighthouse(g, glow); g.pop();
      const R = Y.rng(31); for (let i = 0; i < 230; i++) { const a = R() * 6.3, r = 21 + R() * 15, x = Math.cos(a) * r, z = -8 + Math.sin(a) * r, y = H(x, z); if (y < -9 || (z < -18 && Math.abs(x) < 26 && y > -1.5 && R() < .5)) continue; if (R() < .45) M.pine(g, [x, y - .2, z], .9 + R() * .7, i); else { const k = 1.1 + R() * 1.1; g.blob(k, 1, .3, R() < .5 ? "#2c5a36" : "#386b3e", [x, y + k * .5, z], undefined, [1.2, .85, 1.2], .13); } }
      for (let i = 0; i < 46; i++) { const a = R() * 6.3, r = 40 + R() * 11; M.rock(g, [Math.cos(a) * r, -22 + R() * 2.4, -8 + Math.sin(a) * r], 1.6 + R() * 2.8, [1.2, .9, 1.1], "#80776a"); }
      for (const [x, z] of [[-9, -2], [9, -2], [-11, -14], [11, -14]]) { g.cyl(.07, .1, 4, 7, "#3c4a52", [x, 2, z]); glow.add(new T.IcosahedronGeometry(.24, 1), "#ffe3a3", [x, 4.1, z]); }
      for (const x of [-6.5, 6.5]) { g.box(2.2, .12, .55, "#a5764c", [x, .5, -4]); g.box(.15, .5, .5, "#5a5f63", [x - .8, .25, -4]); g.box(.15, .5, .5, "#5a5f63", [x + .8, .25, -4]); }
      M.islands(g, [[-64, 520, 190, 80, "#4d6f6c"], [-40, 640, 150, 52, "#5d7c7c"], [-14, 760, 260, 74, "#6c8788"], [24, 700, 200, 66, "#6c8788"], [62, 480, 180, 84, "#4d6f6c"], [110, 400, 260, 110], [165, 360, 300, 130], [220, 420, 300, 120], [270, 480, 200, 90]], -22);
      P.add(g.mesh()); const lampM = Y.glow({ fog: false }), lampMesh = new T.Mesh(glow.build(), lampM); P.add(lampMesh);
      const lamp = new T.Vector3(0, 23, -15), halo = Y.sprite("#ffe3a0", 11); halo.position.copy(lamp); halo.visible = false; P.add(halo);
      const bm = new T.ShaderMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, uniforms: { o: { value: 0 } },
        vertexShader: "varying vec3 n,e; varying float k; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); e=-p.xyz; n=normalMatrix*normal; k=uv.y; gl_Position=projectionMatrix*p; }",
        fragmentShader: "precision highp float; varying vec3 n,e; varying float k; uniform float o; void main(){ float f=abs(dot(normalize(n),normalize(e))); float a=pow(f,1.6)*k*k*o*smoothstep(1.,7.,length(e)); gl_FragColor=vec4(vec3(1.,.93,.72)*a,1.); }" }); const cone = (r, l) => { const c = new T.CylinderGeometry(r, .5, l, 26, 1, true).translate(0, l / 2, 0).rotateX(-PI / 2); const uv = c.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5, uv.getY(i) > .5 ? .02 : .98); return c; };
      const beam = new T.Group(); beam.add(new T.Mesh(cone(11, 230), bm), new T.Mesh(cone(5, 230), bm)); beam.position.copy(lamp); beam.visible = false; P.add(beam);
      const pool = new T.Mesh(new T.CircleGeometry(1, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: Y.softDot, color: "#ffeec0", transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false, fog: false })); pool.visible = false; P.add(pool);
      const bg = new Y.Geo(9), bl = new Y.Geo(10); M.boat(bg, bl); const bgeo = bg.build(), blgeo = bl.build(); const boats = [[-34, 122, 60], [7, 104, -50], [41, 138, 110]].map(([az, d, r], i) => { const grp = new T.Group(), p = at(az, d); grp.position.set(p[0], -22, p[2] - 18); grp.rotation.y = r * D2R; grp.scale.setScalar(2.3); const lights = new T.Mesh(blgeo, Y.glow({ fog: false })); lights.visible = false; const s = Y.sprite("#ffcf7a", 9); s.position.set(0, 3, -1); s.visible = false; grp.add(new T.Mesh(bgeo, Y.MAT), lights, s); P.add(grp); return { grp, lights, s, hold: 0, found: false, i }; });
      // 전망대 스위치
      const sg = new Y.Geo(11); sg.box(.3, .36, .16, "#273944", [0, 0, 0]); sg.cyl(.1, .1, .1, 20, "#e2483c", [0, .02, .1], [PI / 2, 0, 0]); const sw = new T.Group(), swM = sg.mesh(); const sl = Y.label("등대 켜기", { h: .15 }); sl.position.set(0, .33, .02); const sh = new T.Mesh(new T.BoxGeometry(.55, .8, .3), Y.HIT); sw.add(swM, sl, sh); sw.position.set(.98, 19.62, -18.95); sw.rotation.y = -.83; sw.scale.setScalar(.62); let on = false; const dirv = new T.Vector3(0, -.1, -1), tgt = new T.Vector3(), lab = new T.Vector3();
      const power = v => { on = v; halo.visible = beam.visible = pool.visible = v; sl.visible = !v; };
      app.click(P, sw, () => { if (on) return; Y.snd.tone(120, .2, { v: .3, to: 60 }); Y.snd.tone(392, 1.4, { v: .12, at: .2 }); app.tween(2.2, k => app.env(P, k), () => 0); app.after(.7, () => power(true)); }, { hover: s => swM.scale.setScalar(L(1, 1.15, s)) });
      return { reset: () => { power(false); bm.uniforms.o.value = 0; app.env(P, 0); boats.forEach(b => { b.found = false; b.hold = 0; b.lights.visible = b.s.visible = false; }); }, state: () => ({ on, boats }),
        tick: (t, dt) => { boats.forEach(b => { b.grp.position.y = -22 + Math.sin(t * .8 + b.i * 2) * .35; b.grp.rotation.z = Math.sin(t * .7 + b.i) * .04; if (b.found) b.s.scale.setScalar(8.5 + Math.sin(t * 4 + b.i) * 1); });
          if (!on) return; const ray = app.aim(); lampM.color.setScalar(1.2);
          if (ray && P.spot === 1) { const r = ray.direction; if (r.y < -.01) tgt.copy(r).multiplyScalar(Math.min((-22 - ray.origin.y) / r.y, 230)).add(ray.origin); else tgt.copy(r).multiplyScalar(230).add(ray.origin); if (r.z < .15) { lab.copy(tgt).sub(lamp).normalize(); dirv.lerp(lab, 1 - Math.exp(-dt * 7)).normalize(); }
            for (const b of boats) if (!b.found) { lab.copy(b.grp.position); lab.y += 4; const a = lab.sub(ray.origin).angleTo(r); b.hold = a < .062 ? b.hold + dt : 0; if (b.hold > .45) { b.found = true; b.lights.visible = b.s.visible = true; Y.snd.horn(); app.buzz(); app.step(P); } } }
          bm.uniforms.o.value = Math.min(.3, bm.uniforms.o.value + dt * .35); beam.lookAt(lab.copy(lamp).addScaledVector(dirv, -10).add(P.root.object3D.position)); if (dirv.y < -.01) { const k = Math.min((-22 - lamp.y) / dirv.y, 400); pool.position.copy(lamp).addScaledVector(dirv, k); pool.position.y = -21.6; const w = 4 + k * .05; pool.scale.set(w, 1, w * 1.7); pool.rotation.y = Math.atan2(-dirv.x, -dirv.z); pool.material.opacity = .6 * Y.clamp(1.6 - k / 260); } } };
    }
  };

  // ===== 3. 해상케이블카와 돌산대교 =====
  Y.places.cable = {
    name: "여수 해상케이블카",
    info: "돌산공원과 자산공원을 잇는 1.5km 케이블카예요. 창밖의 돌산대교는 주탑에서 뻗은 줄이 다리를 붙잡는 사장교이고, 밤이면 조명 색이 바뀌어요.",
    mission: { text: "왼쪽의 빛나는 공을 눌러 돌산대교 조명을 세 가지 색으로 바꿔 보세요.", n: 3 },
    quiz: { q: "돌산대교처럼 주탑에서 뻗은 줄이 붙잡는 다리는?", a: ["아치교", "사장교", "출렁다리"], ok: 1 },
    env: [{ sky: { top: "#040b20", mid: "#0b1b3b", hor: "#30466f", low: "#12213d", sun: [-60, 2], glowC: "#3a2c4a", glowP: [3, 20], cloud: .4, cloudC: "#33436a", cloudS: "#131f3d", seed: 21 }, fog: ["#22365a", 220, 1050], hemi: ["#93a9dd", "#2b3448", 1.15], dir: ["#a8bfff", .8, 40, 50], sea: ["#06192f", "#33507f", "#ffcf90"], stars: .9 }],
    sound: .05, seaY: 0, board: { dist: 1.2, y: .88, s: .74 }, ride: true,
    spots: [{ p: [0, 58, 190], yaw: 0 }],
    build(P, app) {
      const land = new Y.Geo(14), lit = new Y.Geo(15), dark = new Y.Geo(16), glow = new Y.Geo(17);
      const Hs = (x, z) => { const k = Y.smooth(158, 235, z + (Y.fbm(x * .012 + 3, z * .012) - .5) * 60 + Math.abs(x) * .06); return -8 + k * (46 + Y.fbm(x * .014, z * .014 + 5) * 48); }, Hn = (x, z) => { const k = Y.smooth(-215, -300, z + (Y.fbm(x * .01 + 8, z * .01) - .5) * 80 - Math.max(0, -x - 120) * .16); return -8 + k * (30 + Y.fbm(x * .009 + 2, z * .009 + 5) * 105 * Y.smooth(-240, -480, z)) + 34 * Math.exp(-((x - 0) ** 2 + (z + 275) ** 2) / 2600) * k; };
      const col = (x, y) => y < 1.5 ? "#5d5a55" : Y.noise(x * .06, y * .1) > .5 ? "#2c4a3c" : "#263f36";
      land.ground(760, 330, 60, 28, (x, z) => Hs(x, z + 320), col, [0, 0, 320], .1); land.ground(1300, 460, 84, 32, (x, z) => Hn(x, z - 440), col, [0, 0, -440], .1); M.islands(land, [[70, 420, 160, 70, "#2b4a40"], [96, 620, 260, 110, "#2b4a40"], [52, 640, 190, 70, "#2b4a40"], [-98, 640, 300, 130, "#2b4a40"], [-80, 760, 260, 110, "#2b4a40"]], 0);
      // 케이블 지지탑
      for (const [z, h] of [[118, 88], [-160, 92]]) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) land.rod([a * 6, -4, z + b * 6], [a * 1.6, h, z + b * 1.6], .5, "#c9d2d6", 5); for (let y = 8; y < h; y += 9) { const r = L(6, 1.6, y / h); for (const s of [-1, 1]) { land.rod([-r, y, z + s * r], [r, y + 7, z + s * r], .22, "#9fabb1", 4); land.rod([s * r, y, z - r], [s * r, y + 7, z + r], .22, "#9fabb1", 4); } } land.box(13, 1, 2.4, "#c9d2d6", [2.6, h + 1, z]); glow.add(new T.IcosahedronGeometry(.7, 0), "#ff5a4a", [0, h + 3, z]); }
      for (const [z, y] of [[205, 53], [-262, 50]]) { land.box(24, 9, 22, "#46525c", [3, y + 1, z + Math.sign(z) * 8]); land.box(27, 1, 25, "#aeb8be", [3, y + 9, z + Math.sign(z) * 8]); glow.box(20, 3.6, .3, "#ffd894", [3, y + 1, z - Math.sign(z) * 3.2]); }
      const br = new T.Group(); M.bridge(lit, dark, glow2()); function glow2() { return br.g = new Y.Geo(18); } const litM = Y.glow({ color: "#4fc3ff" }), litMesh = new T.Mesh(lit.build(), litM); br.add(litMesh, dark.mesh(), new T.Mesh(br.g.build(), Y.glow())); br.position.set(-185, 0, -20); br.rotation.y = 1.879; P.add(br);
      // 물에 비친 조명
      const rm = new T.MeshBasicMaterial({ map: Y.streak, color: "#4fc3ff", transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide }), refl = []; for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(22, 120).translate(0, -60, 0).rotateX(-PI / 2), rm); const w = br.localToWorld(new T.Vector3()); m.position.set(-185 - Math.sin(.3) * s * 140 * 1, .4, -20 - Math.cos(.3) * s * 140); refl.push(m); P.add(m); }
      const rg = new Y.Geo(19), wm = new T.MeshBasicMaterial({ map: Y.streak, color: "#ffc77a", transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, fog: false });
      const sh = new T.InstancedMesh(new T.PlaneGeometry(7, 60).translate(0, -30, 0).rotateX(-PI / 2), wm, 46), R = Y.rng(41); for (let i = 0; i < 46; i++) { const x = -480 + i * 20 + R() * 12; let z = -190; while (z > -330 && Hn(x, z) < 0) z -= 3; sh.setMatrixAt(i, Y.mat4([x, .35, z + 2], [0, Math.atan2(-(0 - x), -(190 - z)) + PI, 0], [.6 + R(), 1, .6 + R()])); } sh.frustumCulled = false; P.add(sh);
      P.add(land.mesh(), new T.Mesh(glow.build(), Y.glow({ fog: false })));
      // 도시
      P.add(M.city(330, (r) => { for (let k = 0; k < 40; k++) { const x = -560 + r() * 960, z = -225 - r() * 190, y = Hn(x, z); if (y > 1.5 && y < 42 && Math.hypot(x, z + 270) > 40) { const tall = r() < .16; return [x, y - 3, z, 9 + r() * 11, tall ? 22 + r() * 26 : 6 + r() * 11, 9 + r() * 9, r() * .6]; } } return [0, -100, 0, 1, 1, 1]; }, 5));
      P.add(M.city(130, (r) => { for (let k = 0; k < 40; k++) { const s = r() < .5 ? -1 : 1, x = s * (45 + r() * 270), z = 188 + r() * 110, y = Hs(x, z); if (y > 1.5 && y < 48) return [x, y - 3, z, 9 + r() * 10, 8 + r() * 18, 9 + r() * 8, r() * .6]; } return [0, -100, 0, 1, 1, 1]; }, 6));
      // 탑승칸
      const c = new Y.Geo(20), w = 1.62; for (const x of [-w, w]) for (const z of [-w, w]) c.box(.1, 2.5, .1, "#e8edef", [x, 1.2, z]); for (const y of [0, .42, 2.45]) { for (const z of [-w, w]) c.box(w * 2 + .1, .08, .08, "#e8edef", [0, y, z]); for (const x of [-w, w]) c.box(.08, .08, w * 2 + .1, "#e8edef", [x, y, 0]); } c.box(w * 2 + .3, .12, w * 2 + .3, "#c23f36", [0, 2.55, 0]); c.box(.16, 1.9, .16, "#59636a", [0, 3.5, 0]); c.box(.4, .4, 1.7, "#59636a", [0, 4.5, 0]); for (const a of [-1, 0, 1]) { c.box(.045, .03, w * 2, "#aebac0", [a * .8, .015, 0]); c.box(w * 2, .03, .045, "#aebac0", [0, .015, a * .8]); }
      const cab = new T.Group(); cab.add(c.mesh()); const gl = new T.Mesh(new T.PlaneGeometry(w * 2, w * 2).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: "#9fd4ea", transparent: true, opacity: .13, depthWrite: false, fog: false })); cab.add(gl); P.add(cab);
      const yAt = z => { const seg = z > 118 ? [200, 60, 118, 86] : z > -160 ? [118, 86, -160, 90] : [-160, 90, -255, 58]; const k = (seg[0] - z) / (seg[0] - seg[2]); return L(seg[1], seg[3], k) - Math.sin(k * PI) * (seg[0] - seg[2]) * .045 - 2; }, z0 = 190, z1 = -240;
      const rope = new Y.Geo(22); for (const x of [0, 5.4]) for (let z = 200; z > -255; z -= 9) rope.rod([x, yAt(z) + 4.62, z], [x, yAt(z - 9) + 4.62, z - 9], .05, "#8c989e", 4); P.add(rope.mesh());
      const og = new Y.Geo(23); M.cabin(og); const oth = new T.InstancedMesh(og.build(), Y.MAT, 8); oth.frustumCulled = false; P.add(oth); const om = new T.Matrix4();
      const cols = [["#ff4f9a", "분홍"], ["#37e0c2", "옥색"], ["#ffc23d", "금색"]], used = new Set(), cur = new T.Color("#4fc3ff"), to = new T.Color("#4fc3ff");
      cols.forEach(([hex], i) => { const grp = new T.Group(), m = new T.Mesh(new T.IcosahedronGeometry(.105, 3), new T.MeshBasicMaterial({ color: hex, fog: false })), h = Y.sprite(hex, .42), hit = new T.Mesh(new T.SphereGeometry(.17, 8, 6), Y.HIT); h.material.opacity = .6; grp.add(m, h, hit); const p = at(-64 + i * 15, 1.5, 1.22); grp.position.set(...p); app.click(P, grp, () => { to.set(hex); Y.snd.pick(i * 2); if (!used.has(i)) { used.add(i); app.step(P); } }, { parent: cab, hover: s => m.scale.setScalar(L(1, 1.25, s)) }); });
      let s = 0, v = 0, dirn = 0; const setCab = () => { const z = L(z0, z1, s), k = s * (1 - s); cab.position.set(0, yAt(z), z); this.spots[0].p = [0, yAt(z), z]; }; setCab();
      return { reset: () => { s = v = 0; dirn = 0; used.clear(); to.set("#4fc3ff"); setCab(); }, state: () => ({ s, dirn }), skip: x => { s = x; const oy = cab.position.y, oz = cab.position.z; setCab(); app.shift(0, cab.position.y - oy, cab.position.z - oz); },
        action: () => dirn ? { label: "잠시 멈추기", fn: () => { dirn = 0; app.redraw(); } } : { label: s > .98 ? "돌산공원으로 돌아가기" : "케이블카 출발", fn: () => { dirn = s > .98 ? -1 : (this.last === -1 && s > .02 ? -1 : 1); this.last = dirn; Y.snd.tone(300, .5, { v: .1, to: 420 }); app.redraw(); } },
        tick: (t, dt) => { const goal = dirn * 6.2, rest = dirn > 0 ? 1 - s : s, br = Math.min(1, rest * 430 / 14 + .12); v += Y.clamp(goal * (dirn ? br : 1) - v, -dt * 1.6, dt * 1.6); if (Math.abs(v) > .001) { s = Y.clamp(s + v * dt / 430); const oy = cab.position.y, oz = cab.position.z; setCab(); app.shift(0, cab.position.y - oy, cab.position.z - oz); if ((dirn > 0 && s >= .999) || (dirn < 0 && s <= .001)) { dirn = 0; v = 0; Y.snd.good(); app.redraw(); } }
          for (let i = 0; i < 8; i++) { const z = -250 + ((i * 56 + t * 5) % 448); om.makeTranslation(5.4, yAt(z) + 1.5, z); oth.setMatrixAt(i, om); } oth.instanceMatrix.needsUpdate = true;
          cur.lerp(to, 1 - Math.exp(-dt * 3)); litM.color.copy(cur).multiplyScalar(1.05 + Math.sin(t * 1.5) * .08); rm.color.copy(cur); const cam = app.camPos(); refl.forEach(m => m.rotation.y = Math.atan2(cam.x - m.position.x, cam.z - m.position.z)); } };
    }
  };

  // ===== 4. 거북선 =====
  Y.places.turtle = {
    name: "거북선 바다",
    info: "여수에는 이순신이 이끈 전라좌수영이 있었어요. 난중일기에는 1592년 음력 4월 12일, 거북선에서 포를 쏘아 봤다는 기록이 있어요.",
    mission: { text: "바다에 띄운 나무 과녁을 가리키고 방아쇠를 당기면 거북선이 포를 쏴요. 다섯 개를 맞혀 보세요.", n: 5 },
    quiz: { q: "거북선에서 포를 시험한 기록이 남은 책은?", a: ["난중일기", "동의보감", "목민심서"], ok: 0 },
    env: [{ sky: { top: "#3d86b8", mid: "#8fc4d8", hor: "#dfeee8", low: "#9fc3c8", sun: [48, 34], glowC: "#ffe2a4", cloud: .55, cloudC: "#ffffff", cloudS: "#aabfcd", seed: 31 }, fog: ["#cfe4e2", 140, 900], hemi: ["#eaf6fb", "#5b7c84", 1.75], dir: ["#fff1d4", 2.5, 60, 42], sea: ["#0d5f78", "#bfe0e2", "#fff2cc"], stars: 0 }],
    sound: .24, seaY: -1.5, board: { dist: 1.5, y: .84, s: .92, az: -27 }, spots: [{ p: [0, 0, 0], yaw: 9 }],
    build(P, app) {
      const g = new Y.Geo(25); for (let i = 0; i < 17; i++) g.box(5, .1, .46, i % 2 ? "#a97b50" : "#b88858", [0, -.05, -2.1 + i * .5]); for (const x of [-2.3, 2.3]) for (const z of [-2, 1.4, 4.8]) { g.cyl(.16, .18, 3.4, 8, "#6b4a30", [x, -1.1, z]); g.cyl(.2, .2, .1, 8, "#d8c7a4", [x, .64, z]); } g.box(4.6, .2, .2, "#6b4a30", [0, -.25, -1.9]);
      for (const x of [-2.3, 2.3]) for (const [a, b] of [[-2, 1.4], [1.4, 4.8]]) for (let k = 0; k < 6; k++) { const y = u => .5 - Math.sin(u * PI) * .22; g.rod([x, y(k / 6), L(a, b, k / 6)], [x, y((k + 1) / 6), L(a, b, (k + 1) / 6)], .028, "#d9c79f", 5); }
      g.ground(90, 40, 30, 14, (x, z) => -3 + Y.smooth(-16, 6, z + (Y.fbm(x * .1, z * .1) - .5) * 9) * (4 + Y.fbm(x * .06, z * .06) * 9), (x, y) => y < -.6 ? "#c9b48a" : y < .8 ? "#a89a72" : "#5c7d46", [0, 0, 25]); const R = Y.rng(51); for (let i = 0; i < 40; i++) { const x = (R() - .5) * 80, z = 20 + R() * 20; if (Math.abs(x) > 5) M.pine(g, [x, 1 + R() * 2, z], 1.1 + R() * .9, i); }
      M.islands(g, [[-78, 260, 110, 52], [-52, 420, 170, 74, "#5d8a72"], [-26, 560, 190, 66, "#739d8b"], [4, 700, 230, 72, "#86ab9d"], [32, 520, 130, 46, "#739d8b"], [57, 400, 150, 62, "#5d8a72"], [88, 280, 130, 60]], -1.5); P.add(g.mesh());
      const flag = (x, z, c, t) => { const G = new T.PlaneGeometry(1.1, 1.5, 6, 1).translate(.55, 0, 0); const tex = Y.canvasTex(110, 150, k => { k.fillStyle = c; k.fillRect(0, 0, 110, 150); k.strokeStyle = "#f6e3a8"; k.lineWidth = 10; k.strokeRect(5, 5, 100, 140); k.fillStyle = "#fff6dc"; k.font = Y.font(74); k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(t, 55, 78); }); const m = new T.Mesh(G, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); m.position.set(x, 3.4, z); const pole = new Y.Geo(1); pole.cyl(.04, .05, 4.4, 6, "#5b3d28", [x, 2.1, z]); P.add(m, pole.mesh()); return m; }; const flags = [flag(-2.3, 1.4, "#b32a2a", "수"), flag(2.3, 1.4, "#1f4f8a", "군")];
      // 거북선
      const ship = new T.Group(), sg = new Y.Geo(26); M.turtle(sg); ship.add(sg.mesh()); const oars = [-1, 1].map(s => { const o = new Y.Geo(27); M.oars(o, s); const m = o.mesh(); ship.add(m); return m; }); ship.position.set(...at(-27, 25, -1.5)); ship.rotation.order = "YXZ"; const yaw0 = -66 * D2R; P.add(ship);
      const puffM = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: Y.softDot, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0 })); s.raycast = () => {}; s.visible = false; P.add(s); return { s, t: 9, d: 1, v: new T.Vector3(), a: 0, b: 1, o: .8 }; }, puffs = Array.from({ length: 44 }, puffM); let pi = 0;
      const puff = (p, v, d, a, b, color, o = .8) => { const q = puffs[pi++ % puffs.length]; q.s.position.copy(p); q.v.copy(v); q.t = 0; q.d = d; q.a = a; q.b = b; q.o = o; q.s.material.color.set(color); q.s.visible = true; };
      // 과녁
      const face = Y.canvasTex(256, 256, k => { [["#c0392b", 126], ["#fff7e6", 100], ["#c0392b", 72], ["#fff7e6", 46], ["#c0392b", 20]].forEach(([c, r]) => { k.fillStyle = c; k.beginPath(); k.arc(128, 128, r, 0, 7); k.fill(); }); }); const tb = new Y.Geo(28); tb.box(5, .4, 3.4, "#8d6238", [0, .2, 0]); for (let i = -2; i <= 2; i++) tb.cyl(.35, .35, 5, 8, "#7a532f", [0, 0, i * .75], [0, 0, PI / 2]); tb.cyl(2.35, 2.35, .3, 28, "#e6d3ab", [0, 3, 0], [PI / 2, 0, 0]); for (const x of [-1.5, 1.5]) tb.rod([x, .3, -1.2], [x * .7, 3.4, -.1], .12, "#6d4a2b"); const tgeo = tb.build(), fm = new T.MeshLambertMaterial({ map: face, transparent: true });
      const targets = [[9, 46], [19, 62], [28, 44], [36, 70], [45, 52]].map(([az, d], i) => { const grp = new T.Group(), f = new T.Mesh(new T.CircleGeometry(2.25, 32), fm); f.position.set(0, 3, .17); const hit = new T.Mesh(new T.SphereGeometry(3.4, 8, 6), Y.HIT); hit.position.y = 2.4; const inner = new T.Group(); inner.add(new T.Mesh(tgeo, Y.MAT), f); grp.add(inner, hit); grp.position.set(...at(az, d, -1.5)); grp.rotation.y = -az * D2R; const o = { grp, inner, state: 0, t: 0, i, az };
        app.click(P, grp, () => { if (o.state) return; o.state = 1; fire(o); }, { hover: s => inner.scale.setScalar(L(1, 1.12, s)), live: () => !o.state }); return o; });
      const ballG = new T.IcosahedronGeometry(.42, 2), ballM = new T.MeshLambertMaterial({ color: "#23282b" }), balls = Array.from({ length: 3 }, () => { const m = new T.Mesh(ballG, ballM); m.visible = false; P.add(m); return m; }); let bi = 0;
      const deb = new T.InstancedMesh(new T.BoxGeometry(1.3, .14, .34), new T.MeshLambertMaterial({ color: "#a5743f" }), 40), DB = Array.from({ length: 40 }, () => ({ t: 9, p: new T.Vector3(0, -99, 0), v: new T.Vector3(), r: 0 })); deb.frustumCulled = false; P.add(deb); let di = 0;
      const tmp = new T.Vector3(), tv = new T.Vector3(), fire = o => { const n = bi % 5, from = ship.localToWorld(new T.Vector3(-5.6, 4, -8 + n * 4)); P.root.object3D.worldToLocal(from); const to = o.grp.position.clone(); to.y += 3; const b = balls[bi++ % 3]; b.visible = true; Y.snd.boom(); app.buzz(); tv.copy(to).sub(from).normalize(); for (let i = 0; i < 7; i++) puff(from, tmp.copy(tv).multiplyScalar(2 + i * 1.6).add(new T.Vector3((R() - .5) * 1.6, .7 + R(), (R() - .5) * 1.6)), 1.9 + R(), 1.4, 5 + R() * 2.5, "#f2efe8", .85); puff(from, tmp.set(0, 0, 0), .22, 5, 7, "#ffb347", 1); kick = 1;
        app.tween(1.15, k => { b.position.lerpVectors(from, to, k); b.position.y += Math.sin(k * PI) * 9; }, () => { b.visible = false; o.state = 2; o.t = 0; Y.snd.splash(0); Y.snd.burst(.35, 1800, 1.2, { to: 300 }); for (let i = 0; i < 11; i++) puff(tmp.copy(to).setY(-1), new T.Vector3((R() - .5) * 5, 4 + R() * 6, (R() - .5) * 5), 1.3 + R() * .5, 1.6, 4.5, "#e8f6f8", .85); for (let i = 0; i < 9; i++) { const d = DB[di++ % 40]; d.t = 0; d.p.copy(to); d.v.set((R() - .5) * 11, 5 + R() * 7, (R() - .5) * 11); d.r = R() * 6; } app.step(P); }); };
      let kick = 0, sm = 0; const mt = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s1 = new T.Vector3(1, 1, 1);
      return { reset: () => targets.forEach(o => { o.state = 0; o.t = 0; o.grp.visible = true; o.inner.rotation.set(0, 0, 0); o.inner.position.set(0, 0, 0); }), state: () => targets.map(o => o.state),
        tick: (t, dt) => { kick = Math.max(0, kick - dt * 1.2); ship.position.y = -1.5 + Math.sin(t * .75) * .28; ship.rotation.set(Math.sin(t * .6) * .018, yaw0, Math.sin(t * .85) * .03 + Math.sin(kick * 9) * kick * .05); oars.forEach((o, i) => { o.rotation.z = Math.sin(t * 1.5) * .1 * (i ? 1 : -1); o.rotation.y = Math.cos(t * 1.5) * .05; o.position.z = Math.cos(t * 1.5) * .3; });
          sm -= dt; if (sm < 0) { sm = .5; tmp.set(0, 6.9, -17.2); ship.localToWorld(tmp); puff(tmp, new T.Vector3(.9 + R() * .5, .8, -.4), 2.6, .5, 2.6, "#d8dcd6", .5); }
          targets.forEach(o => { if (o.state === 2) { o.t += dt; o.inner.rotation.x = -Math.min(1.3, o.t * 1.6); o.inner.position.y = -o.t * o.t * 1.6; if (o.t > 2.2) { o.grp.visible = false; o.state = 3; } } else if (o.state < 2) { o.grp.position.y = -1.5 + Math.sin(t * .9 + o.i * 1.7) * .4; o.inner.rotation.z = Math.sin(t * .8 + o.i) * .06; } });
          for (const p of puffs) if (p.s.visible) { p.t += dt; const k = p.t / p.d; if (k >= 1) { p.s.visible = false; continue; } p.v.multiplyScalar(1 - dt * 1.1); p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(L(p.a, p.b, Math.sqrt(k))); p.s.material.opacity = p.o * (1 - k) * Math.min(1, p.t * 14); }
          DB.forEach((d, i) => { d.t += dt; if (d.t < 2.6) { d.v.y -= 12 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < -1.35) { d.p.y = -1.35; d.v.multiplyScalar(.2); } } else d.p.y = -99; deb.setMatrixAt(i, mt.compose(d.p, q.setFromEuler(e.set(d.r + d.t * 5, d.r, d.t * 3)), s1)); }); deb.instanceMatrix.needsUpdate = true;
          flags.forEach((f, k) => { const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(x * 4 - t * 4 + k) * .13 * x); } a.needsUpdate = true; }); } };
    }
  };

  // ===== 5. 향일암 =====
  Y.places.hyang = {
    name: "향일암 일출",
    info: "해 뜨는 모습이 아름다워 ‘향일암’이라는 이름이 붙었어요. 절 곳곳의 바위에는 거북 등껍질을 닮은 무늬가 있어요.",
    mission: { text: "돌거북 셋을 찾아 깨우면 해가 떠올라요. 하나는 뒤쪽 바위 문 옆에 있어요.", n: 3 },
    quiz: { q: "향일암이라는 이름은 무엇이 아름다워 붙었을까요?", a: ["해 뜨는 모습", "동백꽃", "밤바다 불빛"], ok: 0 },
    env: [
      { sky: { top: "#14264f", mid: "#3d4f7f", hor: "#c98a86", low: "#4a4a6b", sun: [9, -5], glowC: "#d0604a", glowP: [5, 30], cloud: .5, cloudC: "#8d7391", cloudS: "#2f3a63", seed: 41 }, fog: ["#9d7a86", 170, 1050], hemi: ["#a9b4e0", "#4a4658", 1.35], dir: ["#ffb39a", .7, 9, 12], sea: ["#16304f", "#a97f8c", "#ff8a6a"], stars: .45 },
      { sky: { top: "#4b8fc4", mid: "#f7c9a6", hor: "#ffb069", low: "#e08f5a", sun: [9, 8], glowC: "#ff8a4a", glowP: [14, 120], cloud: .52, cloudC: "#fff0d2", cloudS: "#e08a70", seed: 41 }, fog: ["#ffc78a", 190, 1100], hemi: ["#ffe8cc", "#7b6a58", 1.75], dir: ["#ffcf8e", 3, 9, 17], sea: ["#1d5b7a", "#ffc58c", "#ffb04c"], stars: 0 }],
    sound: .14, seaY: -52, board: { dist: 1.5, y: .84, s: .95 }, spots: [{ p: [0, 0, 0], yaw: 4 }],
    build(P, app) {
      const g = new Y.Geo(33), H = (x, z) => { const cliff = Y.smooth(-5, -30, z - Math.abs(x) * .13 + (Y.fbm(x * .09, z * .09) - .5) * 9), back = Y.smooth(10, 42, z + Math.abs(x + 2) * .3 + (Y.fbm(x * .08 + 5, z * .08) - .5) * 11); return -.06 - cliff * 55 + back * (24 + Y.fbm(x * .07, z * .07) * 26); };
      g.ground(170, 130, 72, 56, (x, z) => { const r = Math.hypot(x, z * 1.1); return r < 9 ? -.08 : H(x, z); }, (x, y, z) => y < -44 ? "#7d7468" : y > 5 ? (Y.noise(x * .25, z * .25 + y * .2) > .46 ? "#8b867b" : "#55703f") : y < -3 ? (Y.noise(x * .3, z * .3 + y * .3) > .5 ? "#7f7a6e" : "#4d6a3c") : "#8f8a7d", undefined, .1);
      for (let x = -9; x < 9; x++) for (let z = -4; z < 9; z++) { if (Math.hypot(x, z) > 9.4) continue; g.box(.97, .09, .97, (x + z) % 2 ? "#b3ab9c" : "#a79f90", [x + .5, 0, z + .5]); }
      for (let i = -9; i <= 9; i++) { g.box(.22, 1.05, .22, "#c3bcae", [i, .5, -3.9]); g.box(.3, .1, .3, "#d3ccbe", [i, 1.06, -3.9]); } for (const y of [.42, .8]) g.box(18, .13, .13, "#bdb6a8", [0, y, -3.9]);
      g.push([-10.4, 0, -1.6], [0, 1.12, 0]); M.temple(g, 8.4, 5); g.pop();
      // 뒤쪽 바위 문 (해탈문을 본뜸)
      const rockc = (x, y) => new T.Color("#8e897e").multiplyScalar(.7 + Y.clamp(y / 8) * .5); for (const [x, y, z, r, s, rot] of [[5.4, 2.6, 8.6, 2.7, [.8, 1.7, 1.1], .1], [9.2, 2.4, 6.4, 2.6, [.85, 1.8, 1.1], -.1], [7.6, 6.6, 7.6, 2.2, [1.7, .62, 1.2], .3], [12, 3, 3.4, 3, [1, 1.4, 1.2], .5], [1.6, 2, 11, 2.6, [1.2, 1.3, 1], .9], [-3.6, 2.2, 11.4, 2.8, [1.3, 1.2, 1], 1.4]]) g.blob(r, 2, .3, rockc, [x, y, z], [0, rot, 0], s, .12);
      const R = Y.rng(61); for (let i = 0; i < 95; i++) { const a = R() * PI * 1.5 - PI * .25, r = 13 + R() * 34, x = Math.cos(a) * r, z = Math.sin(a) * r, y = H(x, z); if (y < -30 || (Math.hypot(x + 10.4, z + 1.6) < 8.5) || Math.abs(Math.atan2(x, -z)) < .62) continue; if (R() < .5) M.pine(g, [x, y - .2, z], 1 + R() * .8, i); else { const k = 1.1 + R(); g.blob(k, 1, .3, R() < .5 ? "#35603a" : "#447043", [x, y + k * .5, z], undefined, [1.2, .85, 1.2], .13); } }
      M.pine(g, [7.2, 0, -2.4], 1.35, 5); M.pine(g, [-4.6, -.6, -6.2], 1.1, 8);
      M.islands(g, [[-52, 560, 170, 62, "#4c6a78"], [-34, 740, 150, 40, "#637f8d"], [30, 640, 140, 44, "#5a7684"], [48, 460, 150, 66, "#4c6a78"], [74, 520, 220, 90, "#4c6a78"]], -52);
      for (let i = -8; i <= 8; i += 2) { if (i === 4) continue; g.push([i, 1.11, -3.9], [0, 0, 0], .2); M.stoneTurtle(g); g.pop(); } // 난간 위 작은 돌거북
      // 석등
      for (const x of [-3.4, 3.6]) { g.push([x, .04, 2.6], undefined, .8); g.cyl(.5, .6, .3, 8, "#a7a194", [0, .15, 0]); g.cyl(.17, .2, 1.2, 8, "#b3ad9f", [0, .9, 0]); g.cyl(.46, .3, .24, 8, "#a7a194", [0, 1.6, 0]); g.cyl(.3, .3, .55, 8, "#c0b9ab", [0, 1.98, 0]); g.cone(.66, .5, 8, "#8f897d", [0, 2.5, 0]); g.pop(); }
      P.add(g.mesh());
      const sun = new T.Mesh(new T.CircleGeometry(34, 48), new T.MeshBasicMaterial({ color: "#fff1c4", fog: false, depthWrite: false })), halo = Y.sprite("#ff9d4a", 420); sun.renderOrder = -8; halo.renderOrder = -8.5; P.add(halo, sun); const place = k => { const el = L(-7.5, 7.4, k), d = Y.dir(9, el).multiplyScalar(1000); sun.position.copy(d); halo.position.copy(d); sun.lookAt(0, 0, 0); halo.material.opacity = .25 + k * .5; sun.material.color.set("#ff7a4a").lerp(new T.Color("#fff3cf"), k); }; place(0);
      // 깨울 돌거북 셋
      const tg = new Y.Geo(35); M.stoneTurtle(tg, "#a8a698"); const geo = tg.build(); let lvl = 0; const items = [[4, 1.11, -3.9, -.1, .3], [-5.5, .05, 1.55, 1.9, .62], [4.35, .05, 5.1, 3.5, .72]].map(([x, y, z, ry, s], i) => { const grp = new T.Group(), body = new T.Group(), m = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: "#000000" })), h = Y.sprite("#ffdf9a", 1.5), hit = new T.Mesh(new T.SphereGeometry(1, 8, 6), Y.HIT); body.add(m); hit.scale.setScalar(s < .4 ? .34 : .75); hit.position.y = s * .5; body.scale.setScalar(s); h.position.y = s * .7; h.material.opacity = .45; grp.add(body, h, hit); grp.position.set(x, y, z); grp.rotation.y = ry; const o = { grp, body, m, h, on: false, t: 0, y, s, i, base: s < .4 ? 1 : 2 };
        app.click(P, grp, () => { if (o.on) return; o.on = true; o.t = 0; Y.snd.pick(i * 2); m.material.emissive.set("#5a3a10"); const from = lvl, to = lvl = P.count + 1; app.tween(2.4, k => { const v = L(from, to, k * k * (3 - 2 * k)) / 3; app.env(P, v); place(v); }); if (to === 3) app.after(1.2, Y.snd.bell); app.step(P); }, { hover: v => body.scale.setScalar(s * L(1, 1.15, v)), live: () => !o.on }); return o; });
      return { reset: () => { lvl = 0; place(0); app.env(P, 0); items.forEach(o => { o.on = false; o.m.material.emissive.set("#000000"); o.h.visible = true; o.grp.position.y = o.y; o.body.rotation.set(0, 0, 0); }); }, state: () => items.map(o => o.on),
        tick: (t, dt) => items.forEach(o => { if (o.on) { o.t += dt; o.h.material.opacity = .25; o.grp.position.y = o.y + Math.max(0, Math.sin(o.t * 5)) * .16 * Math.exp(-o.t * .8); o.body.rotation.z = Math.sin(o.t * 7) * .12 * Math.exp(-o.t); } else { o.h.material.opacity = .4; o.h.scale.setScalar(o.base * (.8 + Math.sin(t * 2.6 + o.i * 2) * .14)); } }) };
    }
  };
})();
