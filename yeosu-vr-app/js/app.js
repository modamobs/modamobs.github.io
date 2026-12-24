/* 여수 한 바퀴: 이동, 안내판, 할 일, 퀴즈, 도장 */
"use strict";
(() => {
  const T = Y.T, D2R = Math.PI / 180, $ = id => document.getElementById(id);
  const scene = document.querySelector("a-scene"), rig = $("rig"), head = $("head"), hands = [$("handR"), $("handL")];
  const C = { ink: "#eaf4f8", soft: "#a9c8d6", bg: "#0a2a3d", card: "#123d55", btn: "#1d5a78", btnH: "#2b7ba1", gold: "#ffcf5c", goldH: "#ffe08f", dark: "#14222c", ok: "#5fd3a5" };
  const W = 1536, H = 896;
  const app = window.TOUR = { done: new Set(), P: null, places: {}, tweens: [], inVR: false };
  let boardEl, boardMesh, g2, tex, buttons = [], hoverId = null, note = "", credits = false, fade, fading = 0, recenterIn = 0, lastHand = null, turnReady = true, dots = [], hemi, sunL, frame = 0;

  // ---------- 장면 준비 ----------
  function makePlace(id) {
    const def = Y.places[id], root = document.createElement("a-entity"), P = { id, def, root, count: 0, phase: "mission", spot: 0, k: 0, el: [] };
    P.add = (...o) => root.object3D.add(...o); scene.appendChild(root); root.object3D.visible = false; app.places[id] = P;
    P.h = def.build(P, app) || {}; P.sky = def.env.map(e => Y.bakeSky(scene.renderer, e.sky)); return P;
  }
  app.click = (P, obj, fn, o = {}) => { const el = document.createElement("a-entity"); el.setObject3D("mesh", obj); const rec = { el, obj, live: o.live, s: 0, h: 0, hover: o.hover, on: 0 }; P.el.push(rec);
    if (o.parent) el.addEventListener("loaded", () => o.parent.add(el.object3D), { once: true });
    el.addEventListener("mouseenter", () => { rec.h++; if (!o.live || o.live()) { Y.snd.tone(1200, .03, { v: .03 }); app.buzz(.15, 15); } }); el.addEventListener("mouseleave", () => rec.h = Math.max(0, rec.h - 1));
    el.addEventListener("click", () => { if (app.P === P && !fading && (!o.live || o.live())) fn(); }); P.root.appendChild(el); return el; };
  const setLive = (P, on) => P.el.forEach(r => { r.h = 0; r.el.setAttribute("class", on ? "clickable" : "off"); });

  // ---------- 빛, 하늘, 안개 ----------
  const a = new T.Color(), b = new T.Color(), mix = (x, y, k, out) => out.copy(a.set(x)).lerp(b.set(y), k), dsp = (x, y, k, out) => out.copy(Y.disp(x)).lerp(Y.disp(y), k);
  app.env = (P, k) => { P.k = k; if (app.P !== P) return; const E = P.def.env, A = E[0], B = E[1] || A, l = (x, y) => Y.lerp(x, y, k);
    const u = Y.skyMat.uniforms; u.a.value = P.sky[0]; u.b.value = P.sky[1] || P.sky[0]; u.k.value = E[1] ? k : 0;
    const f = scene.object3D.fog; mix(A.fog[0], B.fog[0], k, f.color); f.near = l(A.fog[1], B.fog[1]); f.far = l(A.fog[2], B.fog[2]);
    mix(A.hemi[0], B.hemi[0], k, hemi.color); mix(A.hemi[1], B.hemi[1], k, hemi.groundColor); hemi.intensity = l(A.hemi[2], B.hemi[2]); mix(A.dir[0], B.dir[0], k, sunL.color); sunL.intensity = l(A.dir[1], B.dir[1]); sunL.position.copy(Y.dir(A.dir[2], A.dir[3])).lerp(Y.dir(B.dir[2], B.dir[3]), k);
    const s = Y.seaMat.uniforms; dsp(A.sea[0], B.sea[0], k, s.deep.value); dsp(A.sea[1], B.sea[1], k, s.shine.value); dsp(A.fog[0], B.fog[0], k, s.fogC.value); dsp(A.sea[2], B.sea[2], k, s.sunC.value); s.sun.value.copy(Y.dir(...A.sky.sun)).lerp(Y.dir(...B.sky.sun), k); s.sun.value.y = Math.max(.05, s.sun.value.y); s.sun.value.normalize(); s.fogR.value.set(f.near, f.far);
    Y.stars.material.opacity = l(A.stars, B.stars); Y.stars.visible = Y.stars.material.opacity > .01; };

  // ---------- 시간 ----------
  app.tween = (d, fn, end) => app.tweens.push({ t: 0, d, fn, end, P: app.P });
  app.after = (d, fn) => app.tween(d, () => 0, fn);
  app.buzz = (v = .6, ms = 70) => hands.forEach(h => { try { h.components["tracked-controls"].controller.gamepad.hapticActuators[0].pulse(v, ms); } catch (e) { /* 진동이 없는 컨트롤러 */ } });

  // ---------- 서 있는 자리 ----------
  const q1 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), e1 = new T.Euler(0, 0, 0, "YXZ");
  function stand() { // 지금 보는 방향이 장면의 앞이 되도록 맞춘다
    const P = app.P, s = P.def.spots[P.spot], cam = head.object3D, o = rig.object3D, lc = head.components["look-controls"];
    if (!app.inVR && lc && lc.yawObject) { lc.yawObject.rotation.y = 0; lc.pitchObject.rotation.x = -.2; cam.rotation.set(-.2, 0, 0); }
    const yaw = e1.setFromQuaternion(cam.quaternion).y; o.rotation.set(0, -s.yaw * D2R - yaw, 0); v1.set(cam.position.x, 0, cam.position.z).applyAxisAngle(v2.set(0, 1, 0), o.rotation.y); o.position.set(s.p[0] - v1.x, s.p[1], s.p[2] - v1.z); placeBoard(); }
  function placeBoard() { const P = app.P, s = P.def.spots[P.spot], B = s.board || P.def.board, az = s.yaw + (B.az || 0), d = Y.dir(az, 0), o = boardEl.object3D; o.position.set(s.p[0] + d.x * B.dist, s.p[1] + B.y, s.p[2] + d.z * B.dist); o.rotation.set(-.78, -az * D2R, 0, "YXZ"); o.scale.setScalar(B.s); }
  app.shift = (x, y, z) => { const d = v1.set(x, y, z); rig.object3D.position.add(d); boardEl.object3D.position.add(d); };
  app.boardPos = () => boardEl.object3D.position.clone();
  app.camPos = () => head.object3D.getWorldPosition(v2);
  app.aim = () => { let el = $("mouse"); if (app.inVR) { el = lastHand && lastHand.on ? lastHand : hands.find(h => h.on); if (!el) return null; } const r = el.components.raycaster; return r && r.raycaster.ray; };
  const blackout = (mid) => { if (fading) return; fading = 1; const f = fade.material; fade.visible = true; const keep = app.P; app.tweens.push({ t: 0, d: .28, fn: k => f.opacity = k, end: () => { mid(); app.tweens.push({ t: 0, d: .5, fn: k => f.opacity = 1 - Y.smooth(.2, 1, k), end: () => { fade.visible = false; fading = 0; } }); } }); };
  function show(id) { const old = app.P, P = app.places[id]; if (old) { old.root.object3D.visible = false; setLive(old, false); } app.P = P; P.root.object3D.visible = true; setLive(P, true); credits = false; note = ""; Y.sea.position.y = P.def.seaY; app.env(P, P.k); if (P.h.enter) P.h.enter(); Y.snd.setSea(P.def.sound); stand(); draw(); }
  app.travel = id => { Y.snd.click(); blackout(() => show(id)); };
  app.walk = i => { Y.snd.click(); blackout(() => { app.P.spot = i; stand(); draw(); }); };
  app.jump = (id, spot = 0) => { app.places[id].spot = spot; show(id); }; // 확인용
  const reset = P => { app.tweens = app.tweens.filter(t => t.P !== P); P.count = 0; P.phase = "mission"; P.k = 0; app.done.delete(P.id); if (P.h.reset) P.h.reset(); };
  app.step = P => { if (P.phase !== "mission") return; P.count++; if (P.count >= P.def.mission.n) { P.phase = "quiz"; note = ""; setTimeout(Y.snd.good, 350); } if (app.P === P) draw(); };

  // ---------- 안내판 ----------
  const btn = (id, x, y, w, h, text, fn, o = {}) => { const hv = hoverId === id, gold = o.gold; g2.fillStyle = gold ? (hv ? C.goldH : C.gold) : (hv ? C.btnH : C.btn); Y.rr(g2, x, y, w, h, 26); g2.fill(); if (hv) { g2.strokeStyle = "#fff"; g2.lineWidth = 6; g2.stroke(); }
    g2.fillStyle = gold ? C.dark : "#fff"; let px = o.px || 42; g2.font = Y.font(px); while (g2.measureText(text).width > w - 36 && px > 26) g2.font = Y.font(--px); g2.textAlign = "center"; g2.textBaseline = "middle"; g2.fillText(text, x + w / 2, y + h / 2 + 2); buttons.push({ id, x, y, w, h, fn }); };
  const para = (t, x, y, w, px, lh, color) => { g2.fillStyle = color; g2.font = Y.font(px); g2.textAlign = "left"; g2.textBaseline = "alphabetic"; return Y.wrap(g2, t, x, y, w, lh); };
  const stamp = (x, y, r, on) => { g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fillStyle = on ? C.gold : "rgba(255,255,255,.08)"; g2.fill(); g2.lineWidth = 4; g2.strokeStyle = on ? C.gold : "#4d7a90"; g2.stroke(); if (on) { g2.strokeStyle = C.dark; g2.lineWidth = r * .22; g2.lineCap = g2.lineJoin = "round"; g2.beginPath(); g2.moveTo(x - r * .42, y + r * .02); g2.lineTo(x - r * .1, y + r * .36); g2.lineTo(x + r * .46, y - r * .34); g2.stroke(); } };
  const head2 = (title) => { g2.clearRect(0, 0, W, H); g2.fillStyle = C.bg; Y.rr(g2, 4, 4, W - 8, H - 8, 48); g2.fill(); g2.strokeStyle = "#2f6a86"; g2.lineWidth = 6; g2.stroke(); buttons = []; para(title, 64, 122, 1000, 76, 80, "#fff"); Y.order.forEach((id, i) => stamp(1156 + i * 76, 96, 28, app.done.has(id))); };
  const cardBox = (label, color) => { g2.fillStyle = C.card; Y.rr(g2, 772, 176, 700, 520, 32); g2.fill(); para(label, 816, 246, 600, 38, 40, color); };
  function draw() {
    const P = app.P, d = P.def, NY = 732, NH = 112;
    if (P.id === "hub") {
      const n = app.done.size; head2(d.name);
      if (credits) { para("실제 장소를 단순하게 표현한 3D 장면이에요. 크기와 거리는 실제와 달라요.", 64, 226, 1400, 40, 58, C.ink);
        para("장소 정보: 여수시 관광 누리집, 한국민족문화대백과사전(한국학중앙연구원), 주간경향 2026년 8월 거북선 기사에 인용된 난중일기", 64, 366, 1400, 36, 54, C.soft);
        para("프로그램: A-Frame 1.7.1 (MIT), 글꼴: Pretendard (SIL Open Font License 1.1)\n3D 모형과 소리는 이 투어를 위해 코드로 만들었어요.", 64, 560, 1400, 36, 54, C.soft);
        btn("back", 64, NY, 440, NH, "돌아가기", () => { credits = false; draw(); }, { gold: true }); }
      else { para(d.info, 64, 238, 656, 48, 72, C.ink); cardBox(n === 5 ? "여수 한 바퀴 완주!" : `모은 도장 ${n} / 5`, C.gold); Y.order.forEach((id, i) => { const y = 312 + i * 80; stamp(846, y, 26, app.done.has(id)); para(Y.places[id].name, 900, y + 15, 540, 42, 50, app.done.has(id) ? "#fff" : C.soft); });
        btn("cred", 64, NY, 320, NH, "자료 출처", () => { credits = true; draw(); }); if (n || Object.values(app.places).some(p => p.count)) btn("again", 408, NY, 400, NH, "처음부터 다시", () => { Object.values(app.places).forEach(p => p.id !== "hub" && reset(p)); P.h.enter(); Y.snd.pick(2); draw(); });
        const nx = Y.order.find(id => !app.done.has(id)) || Y.order[0]; btn("next", 832, NY, 640, NH, n === 5 ? "다시 둘러보기" : `${Y.places[nx].name}(으)로 가기`.replace("숲(으)로", "숲으로").replace("대(으)로", "대로").replace("카(으)로", "카로").replace("다(으)로", "다로").replace("출(으)로", "출로"), () => app.travel(nx), { gold: true }); }
    } else {
      head2(d.name); para(d.info, 64, 238, 656, 48, 72, C.ink); const m = d.mission;
      if (P.phase === "mission") { cardBox("할 일", C.gold); para(m.text, 816, 322, 620, 44, 66, "#fff"); for (let i = 0; i < m.n; i++) stamp(850 + i * 92, 630, 32, i < P.count); para(`${P.count} / ${m.n}`, 850 + m.n * 92, 646, 200, 44, 44, C.soft); }
      else if (P.phase === "quiz") { cardBox(note || "퀴즈", note ? "#ff9d8a" : C.gold); para(d.quiz.q, 816, 312, 620, 42, 58, "#fff"); d.quiz.a.forEach((t, i) => btn("q" + i, 816, 408 + i * 94, 612, 82, t, () => answer(i))); }
      else { cardBox("도장을 받았어요!", C.gold); stamp(1122, 400, 96, true); para(`정답: ${d.quiz.a[d.quiz.ok]}`, 816, 580, 620, 44, 60, "#fff"); btn("redo", 816, 604, 300, 74, "다시 하기", () => { reset(P); app.env(P, 0); app.walk(0); }, { px: 36 }); }
      btn("map", 64, NY, 260, NH, "지도로", () => app.travel("hub"));
      const act = P.h.action && P.h.action(), s = d.spots[P.spot]; if (act) btn("act", 348, NY, 508, NH, act.label, act.fn, { gold: P.phase !== "done" }); else if (s.go) btn("go", 348, NY, 508, NH, s.go, () => app.walk((P.spot + 1) % d.spots.length), { gold: P.phase === "mission" });
      const i = Y.order.indexOf(P.id), nx = Y.order[i + 1]; btn("next", 880, NY, 592, NH, nx ? "다음: " + Y.places[nx].name : "지도로 돌아가 마무리", () => app.travel(nx || "hub"), { gold: P.phase === "done" });
    }
    tex.needsUpdate = true;
  }
  app.redraw = draw; app.buttons = () => buttons; app.board = () => boardMesh; app.fading = () => fading; app.frames = () => frame; // 뒤의 넷은 점검용
  function answer(i) { const P = app.P; if (i === P.def.quiz.ok) { P.phase = "done"; note = ""; app.done.add(P.id); Y.snd.good(); app.buzz(); } else { note = "아쉬워요. 다시 골라 보세요!"; Y.snd.bad(); } draw(); }
  const hitBtn = uv => { const x = uv.x * W, y = (1 - uv.y) * H; return buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); };

  // 컨트롤러를 쥔 자세와 가리키는 방향은 각도가 다르다. 기기가 알려 주는 방향에 레이저를 맞춘다.
  function alignRay(h) { const tc = h.components["tracked-controls"], src = tc && tc.controller, fr = scene.frame; if (!h.on || !src || !src.gripSpace || !fr) return; const p = fr.getPose(src.targetRaySpace, src.gripSpace); if (!p) return;
    const o = p.transform.position, q = p.transform.orientation, d = v2.set(0, 0, -1).applyQuaternion(q1.set(q.x, q.y, q.z, q.w)); if (h.rayD && h.rayD.distanceToSquared(d) < 1e-5 && h.rayO.distanceToSquared(o) < 1e-6) return;
    h.rayD = d.clone(); h.rayO = new T.Vector3(o.x, o.y, o.z); h.setAttribute("raycaster", { origin: { x: o.x, y: o.y, z: o.z }, direction: { x: d.x, y: d.y, z: d.z } }); h.grip.position.copy(h.rayO); h.grip.quaternion.copy(q1); }

  // ---------- 매 프레임 ----------
  AFRAME.registerComponent("tour", { tick: function (t, dt) {
    if (!app.P) return; t /= 1000; dt = Math.min(.05, dt / 1000); frame++;
    if (recenterIn && --recenterIn === 0) stand();
    if (app.inVR) hands.forEach(alignRay);
    const list = app.tweens; app.tweens = []; for (const w of list) { w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(k); if (k >= 1) { if (w.end) w.end(); } else app.tweens.push(w); }
    app.P.h.tick && app.P.h.tick(t, dt); Y.seaMat.uniforms.t.value = t;
    head.object3D.getWorldPosition(v1); Y.sky.position.copy(v1); Y.stars.position.copy(v1); Y.sea.position.x = v1.x + 61.3; Y.sea.position.z = v1.z + 47.7;
    for (const r of app.P.el) if (r.hover) { const goal = r.h && (!r.live || r.live()) ? 1 : 0; if (Math.abs(goal - r.s) > .001) { r.s += (goal - r.s) * Math.min(1, dt * 14); r.hover(r.s); } }
    // 가리킨 곳 표시와 안내판 단추 강조
    let hv = null; (app.inVR ? hands : [$("mouse")]).forEach((el, i) => { const rc = el.components.raycaster, dot = dots[i]; dot.visible = false; if (!rc || (app.inVR && !el.on)) return; const I = rc.intersections[0]; if (!I) return; if (app.inVR) { dot.visible = true; dot.position.copy(I.point); dot.scale.setScalar(Math.max(.6, I.distance * .55)); } const u = I.object.el === boardEl && I.uv && hitBtn(I.uv); if (u) hv = u.id; });
    if (hv !== hoverId) { hoverId = hv; if (hv) app.buzz(.12, 12); draw(); }
  } });
  if (scene.components && !scene.components.tour) scene.setAttribute("tour", "");

  // ---------- 시작 ----------
  // 헤드셋 앱으로 열면(?app=1) 장면을 만들기 전에 먼저 VR로 들어간다
  const asApp = /[?&]app=1/.test(location.search) || window.getDigitalGoodsService !== undefined && /OculusBrowser/.test(navigator.userAgent);
  const enterVR = () => new Promise(ok => { try { Promise.resolve(scene.enterVR()).then(() => ok(!!scene.xrSession), () => ok(false)); } catch (e) { ok(false); } });
  let wait = null;
  async function init() {
    const vrOK = navigator.xr ? await navigator.xr.isSessionSupported("immersive-vr").catch(() => false) : false; if (asApp && vrOK) enterVR();
    try { await Promise.race([document.fonts.load('700 40px "Pretendard"', "여수 한 바퀴"), new Promise(r => setTimeout(r, 6000))]); } catch (e) { /* 기본 글꼴로 계속 */ }
    const S = scene.object3D; S.fog = new T.Fog("#ffffff", 100, 900); hemi = new T.HemisphereLight(); sunL = new T.DirectionalLight(); S.add(hemi, sunL, sunL.target, Y.sky, Y.stars, Y.sea);
    fade = new T.Mesh(new T.SphereGeometry(.4, 16, 10), new T.MeshBasicMaterial({ color: "#04101a", side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); fade.renderOrder = 999; fade.visible = false; fade.frustumCulled = false; head.object3D.add(fade);
    dots = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(.012, 12, 8), new T.MeshBasicMaterial({ color: "#fff3c4", fog: false, depthTest: false, transparent: true })); m.renderOrder = 50; m.visible = false; S.add(m); return m; });
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; g2 = cv.getContext("2d"); tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    boardEl = document.createElement("a-entity"); boardEl.setAttribute("class", "clickable"); boardMesh = new T.Mesh(new T.PlaneGeometry(1.5, 1.5 * H / W), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })); boardMesh.renderOrder = 5; const legs = new Y.Geo(1); legs.box(1.44, .82, .03, "#6b4a30", [0, 0, -.025]); boardEl.setObject3D("mesh", boardMesh); boardEl.object3D.add(legs.mesh()); scene.appendChild(boardEl);
    boardEl.addEventListener("click", e => { if (fading) return; const I = e.detail.intersection, u = I && I.uv && hitBtn(I.uv); if (u) { Y.snd.click(); u.fn(); } });
    hands.forEach(h => { const g = new Y.Geo(2); g.cyl(.017, .02, .12, 12, "#e9eef0", [0, -.012, .05], [Math.PI / 2 - .25, 0, 0]); g.cyl(.024, .017, .03, 12, "#ffcf5c", [0, 0, -.015], [Math.PI / 2, 0, 0]); const m = g.mesh(); m.visible = false; h.object3D.add(m); h.grip = m;
      h.addEventListener("controllerconnected", () => { h.on = true; m.visible = true; }); h.addEventListener("controllerdisconnected", () => { h.on = false; m.visible = false; }); h.addEventListener("triggerdown", () => { lastHand = h; Y.snd.init(); });
      h.addEventListener("thumbstickmoved", e => { const x = e.detail.x; if (Math.abs(x) < .35) turnReady = true; else if (turnReady && Math.abs(x) > .7) { turnReady = false; const o = rig.object3D, c = head.object3D.getWorldPosition(v1).clone(), an = -Math.sign(x) * 30 * D2R; o.position.sub(c).applyAxisAngle(v2.set(0, 1, 0), an).add(c); o.rotation.y += an; } });
      ["abuttondown", "xbuttondown"].forEach(n => h.addEventListener(n, () => { if (!fading) stand(); })); });
    if (asApp) { wait = Y.label("여수를 만들고 있어요", { h: .12 }); wait.position.set(0, 0, -1.4); wait.material.depthTest = false; wait.renderOrder = 1000; head.object3D.add(wait); Y.sea.visible = Y.sky.visible = false; }
    const lead = $("lead"), all = ["hub", ...Y.order]; for (const [i, id] of all.entries()) { lead.textContent = `장면을 만들고 있어요. ${i + 1} / ${all.length}`; await new Promise(r => setTimeout(r, 30)); makePlace(id); }
    // 첫 이동 때 멈칫하지 않게 미리 한 번씩 그려 둔다
    const R = scene.renderer, cam = new T.PerspectiveCamera(100, 1, .1, 1600), rt = new T.WebGLRenderTarget(32, 32), oldRT = R.getRenderTarget(); app.stats = {}; await new Promise(r => setTimeout(r, 60)); for (const id of all) { show(id); S.updateMatrixWorld(true); const s = app.P.def.spots[0].p; let calls = 0, tris = 0; for (let k = 0; k < 4; k++) { cam.position.set(s[0], s[1] + 1.6, s[2]); cam.rotation.set(0, k * Math.PI / 2, 0); cam.updateMatrixWorld(); const xr = R.xr.enabled; R.xr.enabled = false; R.setRenderTarget(rt); R.render(S, cam); R.xr.enabled = xr; calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles); } app.stats[id] = { calls, tris }; R.setRenderTarget(oldRT); }
    rt.dispose(); if (wait) { head.object3D.remove(wait); Y.sea.visible = Y.sky.visible = true; } show("hub"); app.ready = true;
    lead.textContent = "오동도, 케이블카, 거북선, 향일암을 3D로 둘러봐요."; $("goFlat").disabled = false;
    const begin = () => { Y.snd.init(); $("start").style.display = "none"; stand(); };
    $("goFlat").onclick = begin; $("goVR").onclick = async () => { begin(); if (!await enterVR()) $("start").style.display = ""; };
    $("goVR").hidden = !vrOK;
    const entered = () => { app.inVR = scene.is("vr-mode") && !!scene.xrSession; Y.snd.init(); $("start").style.display = "none"; $("mouse").setAttribute("raycaster", "enabled", !app.inVR); recenterIn = 12; }; scene.addEventListener("enter-vr", entered); if (scene.xrSession) entered(); else if (asApp && vrOK) setTimeout(() => scene.xrSession || $("goVR").click(), 600);
    scene.addEventListener("exit-vr", () => { app.inVR = false; $("mouse").setAttribute("raycaster", "enabled", true); recenterIn = 5; });
  }
  const go = () => init().catch(e => { console.error(e); $("lead").textContent = "장면을 만들지 못했어요. 페이지를 새로 고쳐 주세요."; });
  if (scene.hasLoaded) go(); else scene.addEventListener("loaded", go);
})();
