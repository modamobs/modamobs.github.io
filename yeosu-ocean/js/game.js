/* 바다 쓰레기 줍기: 규칙, 손으로 잡기, 점수, 시간 */
"use strict";
(() => {
  // ===== 규칙 (숫자만 바꾸면 된다) =====
  const RULE = { seconds: 120, point: 10, bonus: 5, resultSeconds: 10 };

  const T = Y.T, D2R = Math.PI / 180, $ = id => document.getElementById(id), L = Y.lerp;
  const scene = document.querySelector("a-scene"), rig = $("rig"), head = $("head");
  const EYE = 1.25, WATER = Y.WATER, RIM = Y.RIM, REACH = .2; // 앉은 눈높이, 물 높이, 통 윗면, 손이 닿는 거리
  const G = window.GAME = { state: "load", left: RULE.seconds, score: 0, count: 0, items: [], grab: [], RULE, inVR: false, frame: 0, by: {} };
  let S, hemi, sun, fade, fading = 0, tweens = [], settle = 0, away = 0, resultLeft = 0, clean = 0, cleanTo = 0, lastSec = -1, msg = null, msgT = 0, nowT = 0;
  let board, hud, buoy, buoyGrp, rings = [], pops = [], porps = [], binGlow = [], nextRing = 0, nextPop = 0, tries = 0;
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q1 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, "YXZ"), UP = new T.Vector3(0, 1, 0);
  const tween = (d, fn, end, tag) => tweens.push({ t: 0, d, fn, end, tag });
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? a : b); };

  // ---------- 안내판 ----------
  const C = { bg: "#0a2a3d", card: "#123d55", soft: "#a9c8d6", gold: "#ffcf5c", dark: "#14222c", ok: "#7fe3b8", bad: "#ffab9a" };
  const panel = (W, H, w) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, w * H / W), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })); return { g: c.getContext("2d"), W, H, tex, m }; };
  const txt = (g, t, x, y, px, color, align = "center", max) => { g.font = Y.font(px); while (max && g.measureText(t).width > max && px > 24) g.font = Y.font(px -= 2); g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle"; g.fillText(t, x, y); };
  const base = P => { P.g.clearRect(0, 0, P.W, P.H); P.g.fillStyle = C.bg; Y.rr(P.g, 4, 4, P.W - 8, P.H - 8, 46); P.g.fill(); P.g.strokeStyle = "#2f6a86"; P.g.lineWidth = 6; P.g.stroke(); };
  // 컨트롤러 그림: 검지 단추를 노란색으로
  const pad = (g, x, y, on) => { g.save(); g.translate(x, y); g.lineCap = "round"; g.strokeStyle = "#e9f1f4"; g.lineWidth = 12; g.beginPath(); g.arc(14, -46, 50, 0, 7); g.stroke(); g.fillStyle = "#e9f1f4"; g.rotate(.22); Y.rr(g, -26, -34, 54, 126, 24); g.fill(); g.fillStyle = "#7d95a1"; g.beginPath(); g.arc(2, -8, 13, 0, 7); g.fill();
    g.fillStyle = C.gold; Y.rr(g, on ? -44 : -54, -20, 34, 48, 14); g.fill(); g.restore(); };
  const steps = [
    g => { g.fillStyle = "#1c7f9c"; Y.rr(g, 40, 178, 320, 44, 14); g.fill(); g.save(); g.translate(292, 160); g.rotate(-.3); g.fillStyle = "#a9def0"; Y.rr(g, -46, -19, 76, 38, 14); g.fill(); g.fillRect(28, -9, 18, 18); g.fillStyle = "#e8483c"; g.fillRect(44, -11, 12, 22); g.fillStyle = "#2b74c9"; g.fillRect(-22, -19, 26, 38); g.restore(); g.strokeStyle = C.gold; g.lineWidth = 6; g.setLineDash([12, 12]); g.beginPath(); g.moveTo(154, 92); g.lineTo(250, 140); g.stroke(); g.setLineDash([]); pad(g, 104, 104, false); },
    g => { pad(g, 172, 120, true); g.strokeStyle = C.gold; g.lineWidth = 7; g.lineCap = "round"; for (const [a, b, c, d] of [[84, 92, 62, 80], [80, 122, 54, 122], [86, 150, 64, 164]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.save(); g.translate(292, 110); g.rotate(-.9); g.fillStyle = "#a9def0"; Y.rr(g, -46, -19, 76, 38, 14); g.fill(); g.fillRect(28, -9, 18, 18); g.fillStyle = "#e8483c"; g.fillRect(44, -11, 12, 22); g.fillStyle = "#2b74c9"; g.fillRect(-22, -19, 26, 38); g.restore(); },
    g => { g.fillStyle = "#2f7fd6"; g.beginPath(); g.moveTo(132, 126); g.lineTo(268, 126); g.lineTo(254, 226); g.lineTo(146, 226); g.fill(); g.strokeStyle = "#a9cdf2"; g.lineWidth = 8; g.beginPath(); g.moveTo(130, 126); g.lineTo(270, 126); g.stroke(); txt(g, "플라스틱", 200, 178, 26, "#fff"); g.save(); g.translate(200, 56); g.rotate(1.3); g.fillStyle = "#a9def0"; Y.rr(g, -40, -17, 66, 34, 12); g.fill(); g.fillRect(24, -8, 16, 16); g.fillStyle = "#e8483c"; g.fillRect(38, -10, 11, 20); g.restore(); g.strokeStyle = C.gold; g.lineWidth = 8; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(290, 40); g.lineTo(290, 92); g.moveTo(272, 74); g.lineTo(290, 94); g.lineTo(308, 74); g.stroke(); },
  ];
  function drawBoard() { const P = board, g = P.g, W = P.W; base(P);
    if (G.state === "result") { const all = G.count === G.items.length;
      txt(g, all ? "바다가 깨끗해졌어요!" : "시간이 다 됐어요!", W / 2, 116, 92, C.gold); txt(g, `${G.count}개를 주웠어요`, W / 2, 262, 72, "#fff"); txt(g, `점수 ${G.score}점`, W / 2, 384, 118, "#fff");
      Y.BINS.forEach((b, i) => { const x = 66 + i * 256, n = G.by[b.id] || 0; g.fillStyle = b.color; Y.rr(g, x, 482, 240, 132, 26); g.fill(); txt(g, b.name, x + 120, 522, 36, b.ink, "center", 216); txt(g, `${n}개`, x + 120, 576, 50, b.ink); });
      txt(g, `${Math.ceil(resultLeft)}초 뒤에 처음 화면으로 돌아가요`, W / 2, 684, 40, C.soft);
    } else { txt(g, "여수 바다 쓰레기 줍기", W / 2, 94, 84, "#fff"); txt(g, `${RULE.seconds / 60}분 동안 바다 쓰레기 ${G.items.length}개를 주워요`, W / 2, 180, 46, C.soft);
      const cap = G.inVR ? ["쓰레기를 가리켜요", "검지 단추를 꾹 눌러요", "맞는 통 위에서 놓아요"] : ["쓰레기를 눌러요", "누른 채 끌어요", "맞는 통에서 놓아요"];
      steps.forEach((f, i) => { const x = 56 + i * 438; g.fillStyle = C.card; Y.rr(g, x, 232, 412, 340, 30); g.fill(); g.save(); g.translate(x + 6, 250); f(g); g.restore(); txt(g, `${i + 1}. ${cap[i]}`, x + 206, 528, 40, "#fff", "center", 384); });
      g.fillStyle = C.gold; Y.rr(g, 56, 600, W - 112, 118, 30); g.fill(); txt(g, G.inVR ? "눈앞의 주황색 부표를 잡으면 시작해요" : "주황색 부표를 누르면 시작해요", W / 2, 661, 56, C.dark); }
    P.tex.needsUpdate = true; }
  const mmss = s => { s = Math.ceil(Math.max(0, s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function drawHud() { const P = hud, g = P.g, W = P.W, hot = G.left <= 10; base(P);
    txt(g, "남은 시간", 200, 58, 38, C.soft); txt(g, mmss(G.left), 200, 142, 104, hot ? C.bad : "#fff"); txt(g, "점수", W - 200, 58, 38, C.soft); txt(g, String(G.score), W - 200, 142, 104, "#fff");
    const n = G.items.length; txt(g, `주운 쓰레기 ${G.count} / ${n}`, W / 2, 58, 38, C.soft); for (let i = 0; i < n; i++) { const x = W / 2 + (i % 6 - 2.5) * 74, y = 112 + Math.floor(i / 6) * 56; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fillStyle = i < G.count ? C.gold : "rgba(255,255,255,.12)"; g.fill(); }
    g.fillStyle = msg ? (msg.ok ? "#1c6a55" : "#8a3527") : C.card; Y.rr(g, 40, 216, W - 80, 88, 26); g.fill(); txt(g, msg ? msg.t : "쓰레기를 이름표에 맞는 통에 넣어요", W / 2, 262, 48, "#fff", "center", W - 140); P.tex.needsUpdate = true; }
  const say = (t, ok, s = 2.6) => { msg = { t, ok }; msgT = s; drawHud(); };

  // ---------- 효과 ----------
  const buzz = (h, v = .5, ms = 60) => { try { h && h.src && h.src.gamepad.hapticActuators[0].pulse(v, ms); } catch (e) { /* 진동이 없는 컨트롤러 */ } };
  const splash = (x, z, k = 1) => { const r = rings[nextRing = (nextRing + 1) % rings.length]; r.visible = true; r.position.set(x, WATER + .012, z); r.t = 0; r.k = k; };
  const pop = (i, kind) => { const p = pops[nextPop = (nextPop + 1) % pops.length], b = Y.binAt(i); p.children.forEach(c => c.visible = c.name === kind); p.visible = true; p.position.set(b[0] * 1.1, RIM + .2, b[2] * 1.1); p.t = 0; };
  const binIdx = id => Y.BINS.findIndex(b => b.id === id);

  // ---------- 흐름: 대기 → 2분 → 결과 → 대기 ----------
  function ready() { G.state = "ready"; G.left = RULE.seconds; G.score = G.count = 0; G.by = {}; msg = null; cleanTo = 0; tweens = tweens.filter(t => t.tag !== "item"); G.grab.forEach(h => { h.held = null; h.latched = false; h.btn = null; });
    G.items.forEach(it => { it.state = "off"; it.m.visible = false; }); buoyGrp.visible = true; board.m.visible = true; hud.m.visible = false; porps.forEach(p => p.visible = false); G.grab.forEach(h => { if (h.tip) h.tip.visible = true; }); drawBoard(); }
  function start() { if (G.state !== "ready") return; G.state = "play"; if (!G.inVR) stand(); G.left = RULE.seconds; G.score = G.count = 0; G.by = {}; lastSec = -1; tries = 0; buoyGrp.visible = false; splash(buoyGrp.position.x, -1.05, 1.6); board.m.visible = false; hud.m.visible = true; G.grab.forEach(h => { if (h.tip) h.tip.visible = false; }); Y.snd.horn(); spawn(); drawHud(); }
  function spawn() { // 앞쪽 반원 12자리에 섞어서 띄운다. 몇 개는 손을 뻗으면 닿는 자리
    const n = G.items.length, slot = G.items.map((_, i) => i), near = [1.1, 1.8, 2.5]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slot[i], slot[j]] = [slot[j], slot[i]]; }
    G.items.forEach((it, i) => { const k = slot[i], az = (-60 + 120 * k / (n - 1) + (Math.random() - .5) * 5) * D2R, r = near[k % 3] + (k % 3 ? (Math.random() - .5) * .3 : 0); it.home.set(Math.sin(az) * r, WATER, -Math.cos(az) * r); it.state = "wait"; it.m.visible = false; it.yaw = Math.random() * 6.28; it.m.scale.setScalar(1); it.pos.copy(it.home);
      tween(.25 + i * .06, () => 0, () => { it.state = "float"; it.pop = 0; it.m.visible = true; splash(it.home.x, it.home.z, .8); }, "item"); }); }
  function finish() { const all = G.count === G.items.length; G.state = "result"; resultLeft = RULE.resultSeconds; tweens = tweens.filter(t => t.tag !== "item");
    G.grab.forEach(h => { h.held = null; h.latched = false; }); G.items.forEach(it => { if (it.state !== "done") { it.state = "off"; it.m.visible = false; } }); hud.m.visible = false; board.m.visible = true; drawBoard(); Y.snd.good(); G.grab.forEach(h => buzz(h, .7, 200)); if (all) { cleanTo = 1; porps.forEach(p => { p.visible = true; p.t = -p.delay; }); } }
  function again() { blackout(() => { if (G.inVR) stand(); ready(); }); }
  Object.assign(G, { start, ready, again, finish }); // 점검용

  function judge(it, i, h) { const b = Y.BINS[i], right = it.def.bin === b.id, c = Y.binAt(i); it.state = "in"; const from = it.pos.clone();
    if (right) { G.count++; G.score += RULE.point + RULE.bonus; G.by[b.id] = (G.by[b.id] || 0) + 1; cleanTo = G.count / G.items.length; Y.snd.pick(G.count); buzz(h, .7, 90); pop(i, "ok"); say(`${josa(it.def.name, "을", "를")} ${b.name} 통에 잘 넣었어요!`, true); if (G.count === G.items.length) G.left = Math.max(G.left, .9); }
    else { tries++; Y.snd.bad(); buzz(h, .9, 160); pop(i, "bad"); const ok = binIdx(it.def.bin); binGlow[ok].t = 2.2; say(`다른 통이에요! ${josa(it.def.name, "은", "는")} ${Y.BINS[ok].name} 통에 넣어요`, false, 4); }
    tween(.26, k => { it.pos.set(L(from.x, c[0], k), L(from.y, right ? .4 : RIM + .02, k * k), L(from.z, c[2], k)); it.m.scale.setScalar(L(1, .72, k)); }, () => { if (right) { it.state = "done"; it.m.visible = false; if (G.count === G.items.length && G.state === "play") finish(); } else goHome(it, .9); }, "item"); }
  function goHome(it, d = .7) { it.state = "back"; const a = it.pos.clone(), s = it.m.scale.x; tween(d, k => { it.pos.lerpVectors(a, it.home, k); it.pos.y += Math.sin(k * Math.PI) * .55; it.m.scale.setScalar(L(s, 1, k)); }, () => { it.state = "float"; it.pos.copy(it.home); splash(it.home.x, it.home.z); Y.snd.splash(); }, "item"); }

  // ---------- 잡기 ----------
  // h.o, h.d: 손의 위치와 가리키는 방향. h.p: 물건을 쥐는 자리. h.q: 손의 기울기
  const binUnder = (p, r = .19) => { let best = -1, bd = r; for (let i = 0; i < Y.BINS.length; i++) { const b = Y.binAt(i), d = Math.hypot(p.x - b[0], p.z - b[2]); if (d < bd) { bd = d; best = i; } } return best >= 0 && p.y > RIM - .14 && p.y < RIM + .62 ? best : -1; };
  function look(h) { // 지금 손이 향한 물건 찾기: 가까우면 닿은 것, 멀면 가리킨 것
    h.target = null; h.bin = -1;
    if (h.held) { h.bin = h.mouse ? h.mouseBin : binUnder(h.p); return; }
    const pool = G.state === "ready" ? [buoy] : G.state === "play" ? G.items.filter(i => i.state === "float") : []; let best = null, bs = 1e9;
    for (const it of pool) { v1.copy(it.pos).sub(h.o); const near = h.mouse ? 9 : it.pos.distanceTo(h.p), R = it === buoy ? .24 : REACH; let s; if (near < R) s = near - 10; else { const D = v1.length(), a = v1.angleTo(h.d) - Math.atan(.1 / D); if (a > (h.mouse ? 1.2 : 6.5) * D2R || D > 7) continue; s = a + (h.last === it ? -.025 : 0); } if (s < bs) { bs = s; best = it; } }
    if (best && best !== h.last) { buzz(h, .15, 14); if (best !== buoy) Y.snd.tone(1100, .03, { v: .03 }); } h.last = h.target = best; }
  function press(h, btn) { Y.snd.init(); if (h.btn) return; h.btn = btn; if (h.held && h.latched) { drop(h); return; } if (fading || h.held) return; look(h); const it = h.target; if (!it) return; buzz(h, .45, 45);
    if (it === buoy) { start(); return; } it.state = "held"; h.held = it; h.latched = false; h.pressT = nowT; h.k = 0; h.from = it.pos.clone(); h.vel.set(0, 0, 0); Y.snd.tone(420, .16, { v: .12, to: 760 }); splash(it.pos.x, it.pos.z, .7); }
  function release(h, btn) { if (h.btn !== btn) return; h.btn = null; if (!h.held || h.latched) return; if (nowT - h.pressT < .45) { h.latched = true; return; } drop(h); } // 짧게 누르면 손에 붙고, 다시 누르면 놓는다
  function drop(h) { const it = h.held; h.held = null; h.latched = false; if (!it) return; look2(h, it); if (h.bin >= 0) judge(it, h.bin, h); else if (h.mouse) goHome(it); else { it.state = "fall"; it.v = h.vel.clone().clampLength(0, 2.2); it.by = h; } }
  const look2 = (h, it) => { h.bin = h.mouse ? h.mouseBin : binUnder(it.pos); if (h.bin < 0 && !h.mouse) h.bin = binUnder(h.p); };

  function updateItem(it, i, t, dt) { const m = it.m;
    if (it.state === "float") { it.pop = Math.min(1, (it.pop || 0) + dt * 3); m.position.set(it.pos.x, WATER + .015 + (it.def.lift || 0) + Math.sin(t * 1.3 + i * 1.7) * .018, it.pos.z); m.rotation.set(Math.sin(t * 1.1 + i) * .1, it.yaw + Math.sin(t * .4 + i) * .25, Math.cos(t * .9 + i * 2) * .1); const hot = G.grab.some(h => h.target === it); it.s = L(it.s || 1, hot ? 1.22 : 1, Math.min(1, dt * 14)); m.scale.setScalar(it.s * it.pop); return; }
    if (it.state === "fall") { it.v.y -= 6.5 * dt; const y0 = it.pos.y; it.pos.addScaledVector(it.v, dt); m.rotation.x += dt * 3;
      if (y0 > RIM && it.pos.y <= RIM) { const b = binUnder(v1.set(it.pos.x, RIM, it.pos.z), .16); if (b >= 0 && G.state === "play") { judge(it, b, it.by); return; } }
      const a = Math.atan2(it.pos.x, -it.pos.z), r = Math.hypot(it.pos.x, it.pos.z), inside = r < Y.outline(a) + .06; if (!inside && it.pos.y <= WATER) { splash(it.pos.x, it.pos.z); Y.snd.splash(); if (Math.abs(a) < 72 * D2R && r > .98 && r < 3.4) { it.home.set(it.pos.x, WATER, it.pos.z); it.pos.y = WATER; it.state = "float"; it.yaw = m.rotation.y; } else goHome(it); } else if (inside && it.pos.y < .3) goHome(it); }
    m.position.copy(it.pos); }
  function updateHand(h, t, dt) { const it = h.held; h.on ? look(h) : (h.target = null);
    if (it) { v2.copy(h.p); if (h.k < 1) { h.k = Math.min(1, h.k + dt / .3); const e = Y.smooth(0, 1, h.k); it.pos.lerpVectors(h.from, v2, e); it.pos.y += Math.sin(e * Math.PI) * .14; } else { if (dt > 0) h.vel.lerp(v1.copy(v2).sub(it.pos).divideScalar(dt), .4); it.pos.copy(v2); }
      it.m.position.copy(it.pos); it.m.quaternion.slerp(q1.copy(h.q), Math.min(1, dt * 12)); it.m.scale.setScalar(h.mouse ? .8 : .9); if (h.bin !== h.lastBin && h.bin >= 0) { buzz(h, .3, 25); Y.snd.tone(900, .04, { v: .05 }); } }
    h.lastBin = h.bin;
    const goal = h.target, tag = it || (goal && goal !== buoy ? goal : null); h.tags.forEach((l, i) => l.visible = !!tag && tag.kind === i); if (tag) { const l = h.tags[tag.kind]; l.position.copy(tag.pos); l.position.y += it ? .15 : .24; const far = l.position.distanceTo(headPos()); l.scale.setScalar(Math.max(.55, far * .62)); l.lookAt(headPos()); }
    h.ring.visible = !!goal; if (goal) { h.ring.position.copy(goal.pos); h.ring.scale.setScalar(goal === buoy ? 1.05 : 1.2 + Math.sin(t * 7) * .06); h.ring.lookAt(headPos()); }
    if (h.line) { const showL = h.on && !it && G.state !== "result"; h.line.visible = showL; if (showL) { const end = goal ? goal.pos : v1.copy(h.o).addScaledVector(h.d, .9); v2.copy(h.o).addScaledVector(h.d, .06); const len = v2.distanceTo(end); h.line.position.copy(v2); h.line.lookAt(end); h.line.scale.set(1, 1, len); h.line.material.opacity = goal ? .85 : .35; }
      if (h.open) { const shut = !!h.btn || !!it; h.open.visible = !shut; h.shut.visible = shut; } } }
  const hp = new T.Vector3(); const headPos = () => hp;

  // ---------- 서 있는 자리: 지금 보는 쪽을 앞으로, 눈높이를 앉은 높이로 맞춘다 ----------
  function stand() { const cam = head.object3D, o = rig.object3D, lc = head.components["look-controls"];
    if (!G.inVR) { if (lc && lc.yawObject) { lc.yawObject.rotation.y = 0; lc.pitchObject.rotation.x = G.state === "play" ? -.42 : -.12; } o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); cam.position.set(0, EYE, 0); return; }
    const yaw = e1.setFromQuaternion(cam.quaternion).y; o.rotation.set(0, -yaw, 0); v1.set(cam.position.x, 0, cam.position.z).applyAxisAngle(UP, -yaw); o.position.set(-v1.x, EYE - cam.position.y, -v1.z); }
  G.stand = stand;
  const blackout = mid => { if (fading) return; fading = 1; fade.visible = true; const f = fade.material; tween(.22, k => f.opacity = k, () => { mid(); tween(.4, k => f.opacity = 1 - k, () => { fade.visible = false; fading = 0; }); }); };
  const recenter = () => { if (G.inVR) blackout(stand); };

  // ---------- 컨트롤러 (두 손 똑같이) ----------
  const helper = (h) => { h.p = new T.Vector3(); h.o = new T.Vector3(); h.d = new T.Vector3(0, 0, -1); h.q = new T.Quaternion(); h.vel = new T.Vector3(); h.ring = new T.Mesh(new T.RingGeometry(.125, .142, 36), new T.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: .95, fog: false, depthTest: false })); h.ring.renderOrder = 20; h.ring.visible = false; S.add(h.ring);
    h.tags = Y.TRASH.map(d => { const l = Y.label(d.name, { h: .1, px: 56 }); l.visible = false; l.renderOrder = 22; l.material.depthTest = false; S.add(l); return l; }); G.grab.push(h); return h; };
  function makeHand(i) { const R = scene.renderer, ctl = R.xr.getController(i), h = helper({ i, ctl, on: false }); rig.object3D.add(ctl);
    h.line = new T.Mesh(new T.CylinderGeometry(.0022, .0034, 1, 6, 1, true).rotateX(-Math.PI / 2).translate(0, 0, .5), new T.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: .6, fog: false })); h.line.visible = false; S.add(h.line);
    ctl.addEventListener("connected", e => { h.src = e.data; h.on = true; h.side = e.data.handedness === "left" ? "left" : "right"; if (h.grp) ctl.remove(h.grp); h.grp = new T.Group(); h.open = Y.hand(h.side, false); h.shut = Y.hand(h.side, true); h.shut.visible = false; h.grp.add(h.open, h.shut); h.grp.position.set(0, -.012, .02); h.grp.scale.setScalar(1.12);
      h.tip = Y.label("검지 단추를 꾹!", { h: .034, px: 48, bg: "rgba(255,207,92,.96)", fg: "#14222c" }); h.tip.position.set(0, .085, .03); h.tip.rotation.x = -.5; h.tip.visible = G.state === "ready"; h.grp.add(h.tip); ctl.add(h.grp); });
    ctl.addEventListener("disconnected", () => { h.on = false; h.src = null; h.btn = null; if (h.held) { goHome(h.held); h.held = null; h.latched = false; } h.line.visible = h.ring.visible = false; });
    ctl.addEventListener("selectstart", () => press(h, "t")); ctl.addEventListener("selectend", () => release(h, "t")); ctl.addEventListener("squeezestart", () => press(h, "g")); ctl.addEventListener("squeezeend", () => release(h, "g")); }
  function readHand(h, dt) { if (!h.ctl || !h.on) return; h.ctl.updateWorldMatrix(true, false); h.o.setFromMatrixPosition(h.ctl.matrixWorld); h.q.setFromRotationMatrix(h.ctl.matrixWorld); h.d.set(0, 0, -1).applyQuaternion(h.q); h.p.set(0, -.045, -.085).applyQuaternion(h.q).add(h.o);
    // A·X: 자리 다시 맞추기, B·Y를 1초 누르기: 처음 화면으로
    const b = h.src && h.src.gamepad && h.src.gamepad.buttons; if (!b) return; const A = !!(b[4] && b[4].pressed), B = !!(b[5] && b[5].pressed); if (A && !h.a) recenter(); h.a = A; h.b = B ? (h.b || 0) + dt : 0; if (h.b > 1 && G.state !== "ready" && !fading) { h.b = -99; again(); } }

  // ---------- 마우스와 손가락 (컴퓨터에서 해 볼 때) ----------
  function makeMouse() { const h = helper({ mouse: true, on: true, mouseBin: -1 }), cv = scene.canvas, rc = new T.Raycaster(), xy = new T.Vector2(0, -.2); let lc = null; h.move = e => { xy.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); aim(); };
    const aim = () => { if (!scene.camera) return; scene.camera.updateMatrixWorld(); rc.setFromCamera(xy, scene.camera); h.o.copy(rc.ray.origin); h.d.copy(rc.ray.direction); let best = -1, ba = .125; for (let i = 0; i < Y.BINS.length; i++) { const b = Y.binAt(i); v1.set(b[0], RIM - .05, b[2]).sub(h.o); const a = v1.angleTo(h.d); if (a < ba + .02) { ba = a; best = i; } } h.mouseBin = best; if (best >= 0) { const b = Y.binAt(best); h.p.set(b[0], RIM + .16, b[2]); } else h.p.copy(h.o).addScaledVector(h.d, .78); }; h.aim = aim;
    h.pan = dt => { const l = head.components["look-controls"], e = Math.abs(xy.x) - .8; if (h.finger || e <= 0 || G.state !== "play" || !l.yawObject) return; l.yawObject.rotation.y = Y.clamp(l.yawObject.rotation.y - Math.sign(xy.x) * Math.min(1, e * 6) * dt * 1.1, -.85, .85); };
    cv.addEventListener("pointermove", h.move); cv.addEventListener("pointerdown", e => { if (G.inVR) return; h.finger = e.pointerType !== "mouse"; h.move(e); press(h, "m"); lc = head.components["look-controls"]; if (h.held || h.btn && G.state === "play" && h.mouseBin >= 0) head.setAttribute("look-controls", "enabled", false); }); addEventListener("pointerup", e => { if (G.inVR) return; if (e.target === cv) h.move(e); release(h, "m"); h.btn = null; if (lc) head.setAttribute("look-controls", "enabled", true); });
    addEventListener("keydown", e => { if ((e.key === "r" || e.key === "R" || e.key === "ㄱ") && !G.inVR && G.state !== "ready" && G.state !== "load") again(); }); return h; }

  // ---------- 매 프레임 ----------
  const murk = [Y.disp("#4a6a52"), Y.disp("#a9b99a")], clear_ = [Y.disp("#0b7d99"), Y.disp("#bfe4e6")];
  AFRAME.registerComponent("ocean", { tick(t, ms) { if (G.state === "load") return; t /= 1000; nowT = t; const dt = Math.min(.05, ms / 1000); G.frame++;
    if (settle && --settle === 0) stand();
    head.object3D.getWorldPosition(hp); const list = tweens; tweens = []; for (const w of list) { w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(k); if (k >= 1) { if (w.end) w.end(); } else tweens.push(w); }
    // 다음 사람이 쓰면 자리를 다시 맞춘다 (대기 화면에서만)
    if (G.inVR && G.state === "ready" && !fading && !settle) { away = Math.hypot(hp.x, hp.z) > .4 || Math.abs(hp.y - EYE) > .22 ? away + dt : 0; if (v3.distanceTo(hp) > .012) away = Math.min(away, .5); v3.copy(hp); if (away > 1.2) { away = 0; recenter(); } }
    if (G.state === "play") { const s0 = Math.ceil(G.left); if (!document.hidden) G.left -= dt; const s = Math.ceil(G.left); if (msg && (msgT -= dt) <= 0) { msg = null; drawHud(); } if (s !== lastSec) { lastSec = s; drawHud(); if (s <= 10 && s > 0 && s !== s0) Y.snd.tone(740, .1, { v: .1 }); } if (G.left <= 0) { if (G.count < G.items.length) { G.left = 0; finish(); } else G.left = .01; } }
    else if (G.state === "result") { const a = Math.ceil(resultLeft); resultLeft -= dt; if (Math.ceil(resultLeft) !== a && resultLeft > 0) drawBoard(); if (resultLeft <= 0 && !fading) again(); }
    if (buoyGrp.visible) { buoyGrp.position.y = .9 + Math.sin(t * 1.6) * .015; buoyGrp.rotation.z = Math.sin(t * 1.2) * .08; buoy.pos.copy(buoyGrp.position); buoyGrp.scale.setScalar(G.grab.some(h => h.target === buoy) ? 1.12 : 1); }
    G.items.forEach((it, i) => { if (it.m.visible && it.state !== "held") updateItem(it, i, t, dt); });
    for (const h of G.grab) { if (h.mouse) { h.on = !G.inVR; if (h.on) { h.pan(dt); h.aim(); h.q.setFromAxisAngle(UP, .5); } } else readHand(h, dt); updateHand(h, t, dt); }
    binGlow.forEach((g, i) => { g.t = Math.max(0, g.t - dt); const on = G.grab.some(h => h.held && h.bin === i), k = on ? 1 : g.t > 0 ? .5 + .5 * Math.sin(t * 9) : 0; g.visible = k > 0; g.material.opacity = k; g.scale.setScalar(1 + k * .05); });
    rings.forEach(r => { if (!r.visible) return; r.t += dt; const k = r.t / .8; if (k >= 1) { r.visible = false; return; } r.scale.setScalar((.12 + k * .3) * r.k); r.material.opacity = (1 - k) * .75; });
    pops.forEach(p => { if (!p.visible) return; p.t += dt; const k = p.t / 1.2; if (k >= 1) { p.visible = false; return; } p.position.y = RIM + .2 + Y.smooth(0, 1, k) * .22; p.children.forEach(c => c.material.opacity = Y.clamp(3 - k * 3)); p.lookAt(hp); });
    porps.forEach((p, i) => { if (!p.visible) return; const o = p.t; p.t += dt; const T0 = 1.5, gap = 2.6, c = p.t < 0 ? -1 : p.t % gap, k = c / T0, side = i ? 1 : -1; p.m.visible = k >= 0 && k <= 1; if (!p.m.visible) return; p.position.set(side * L(1.9, 4.3, k), WATER + Math.sin(k * Math.PI) * 1.25 - .35, -3.9 - i * .4); p.m.rotation.set(0, side * -Math.PI / 2, 0); p.rotation.z = side * Math.cos(k * Math.PI) * .9; if (o < 0 || Math.floor(o / gap) !== Math.floor(p.t / gap)) { splash(p.position.x, p.position.z, 5); Y.snd.splash(); Y.snd.splash(T0); } });
    clean += (cleanTo - clean) * Math.min(1, dt * 1.2); const u = Y.seaMat.uniforms; u.t.value = t; u.deep.value.copy(murk[0]).lerp(clear_[0], clean); u.shine.value.copy(murk[1]).lerp(clear_[1], clean); Y.sky.position.copy(hp);
  } });

  // ---------- 풍경 ----------
  const ENV = { sky: { top: "#3f8cc0", mid: "#93c9df", hor: "#eaf1e6", low: "#a9c9cc", sun: [38, 36], glowC: "#ffe2a4", cloud: .5, cloudC: "#ffffff", cloudS: "#b4c9d5", seed: 17 }, fog: ["#d6e6e4", 140, 900] };
  function build() { const M = Y.models, at = (az, d, y) => { const v = Y.dir(az, 0); return [v.x * d, y, v.z * d]; }; S = scene.object3D; S.fog = new T.Fog(ENV.fog[0], ENV.fog[1], ENV.fog[2]);
    hemi = new T.HemisphereLight("#eef7fb", "#7d8f8c", 1.9); sun = new T.DirectionalLight("#fff1d4", 2.3); sun.position.copy(Y.dir(48, 46)); S.add(hemi, sun, sun.target, Y.sky);
    const u = Y.skyMat.uniforms; u.a.value = u.b.value = Y.bakeSky(scene.renderer, ENV.sky); const s = Y.seaMat.uniforms; s.fogC.value.copy(Y.disp(ENV.fog[0])); s.fogR.value.set(ENV.fog[1], ENV.fog[2]); s.sunC.value.copy(Y.disp("#fff2cc")).multiplyScalar(.5); s.sun.value.copy(Y.dir(38, 36)); s.amp.value = .8; const sea = new T.Mesh(Y.seaGeo(), Y.seaMat); sea.position.y = WATER; sea.frustumCulled = false; S.add(sea);
    const far = new Y.Geo(12); M.islands(far, [[-74, 300, 120, 50], [-50, 480, 170, 74, "#5a8577"], [-8, 620, 210, 78, "#6a9489"], [66, 330, 130, 62], [100, 300, 140, 70], [150, 420, 220, 90], [200, 380, 200, 84], [250, 420, 240, 100]], WATER);
    { const p = at(-27, 150, 0); far.push([p[0], 0, p[2]]); far.blob(26, 2, .2, (x, y) => y < 2.5 ? "#8b8272" : "#3f7348", [0, -2, 0], undefined, [1.5, .5, 1], .12); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 6 + (i * 7 % 23); far.blob(4.2, 1, .25, i % 3 ? "#2f6a3f" : "#3c7d49", [Math.cos(a) * r * 1.3, 9.5 - r * .22, Math.sin(a) * r * .8], undefined, [1.1, .8, 1.1], .1); } far.push([2, 10.5, 2], undefined, .85); M.lighthouse(far); far.pop(); far.pop(); }
    { const lit = new Y.Geo(3), dark = far, g2 = new Y.Geo(4), p = at(27, 430, 0); for (const k of [lit, dark]) k.push([p[0], WATER, p[2]], [0, -.25, 0]); M.bridge(lit, dark, g2); lit.pop(); dark.pop(); S.add(lit.mesh()); }
    for (const [az, d, r, k] of [[-44, 46, 1.2, 1], [48, 62, -1.9, 1.1], [6, 105, .7, 1.3]]) { const p = at(az, d, WATER + .1); far.push(p, [0, r, 0], k); M.boat(far); far.pop(); } S.add(far.mesh());
    S.add(Y.boat().mesh(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })));
    Y.BINS.forEach((b, i) => { const [x, y, z, a] = Y.binAt(i), l = Y.binSign(b); l.position.set(x * 1.27, y + .045, z * 1.27); l.rotation.set(-.82, -a, 0, "YXZ"); S.add(l); const g = new T.Mesh(new T.TorusGeometry(.142, .014, 8, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff27a", transparent: true, opacity: 0, fog: false })); g.position.set(x, y + .006, z); g.visible = false; g.t = 0; S.add(g); binGlow.push(g); });
    Y.TRASH.forEach((d, kind) => { const geo = Y.trashGeo(d.id); for (let i = 0; i < d.n; i++) { const m = new T.Mesh(geo, Y.MAT); m.visible = false; S.add(m); G.items.push({ def: d, kind, m, pos: new T.Vector3(), home: new T.Vector3(), state: "off", yaw: 0 }); } });
    buoyGrp = Y.buoyMesh(); buoyGrp.position.set(0, .9, -.6); S.add(buoyGrp); buoy = { pos: buoyGrp.position.clone(), buoy: true }; G.buoy = buoy;
    board = panel(1400, 750, 2.15); board.m.position.set(0, 1.7, -2.7); S.add(board.m); hud = panel(1400, 330, 1.95); hud.m.position.set(0, 1.86, -2.7); hud.m.visible = false; S.add(hud.m);
    for (let i = 0; i < 14; i++) { const r = new T.Mesh(new T.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false })); r.visible = false; S.add(r); rings.push(r); }
    for (let i = 0; i < 3; i++) { const p = new T.Group(), a = Y.label(`+${RULE.point + RULE.bonus}`, { h: .13, bg: "rgba(28,122,94,.95)" }), b = Y.label("다른 통!", { h: .11, bg: "rgba(178,62,44,.95)" }); a.name = "ok"; b.name = "bad"; p.add(a, b); p.visible = false; S.add(p); pops.push(p); }
    porps = [0, 1].map(i => { const p = new T.Group(); p.m = Y.porpoise(); p.m.scale.setScalar(1.25); p.add(p.m); p.delay = .4 + i * .7; p.t = 0; p.visible = false; S.add(p); return p; });
    fade = new T.Mesh(new T.SphereGeometry(.4, 16, 10), new T.MeshBasicMaterial({ color: "#04101a", side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); fade.renderOrder = 999; fade.visible = false; fade.frustumCulled = false; head.object3D.add(fade); }

  // ---------- 시작 ----------
  // 헤드셋 앱(APK)으로 열면 이 기능이 있다. 그때는 첫 화면 없이 바로 VR로 들어간다. ?app=1을 붙이면 같은 동작을 시험할 수 있다.
  const asApp = window.getDigitalGoodsService !== undefined && /OculusBrowser/.test(navigator.userAgent) || /[?&]app=1/.test(location.search); G.asApp = asApp;
  const enterVR = () => new Promise(ok => { try { const p = scene.enterVR(); Promise.resolve(p).then(() => ok(!!scene.xrSession), () => ok(false)); } catch (e) { ok(false); } });
  async function init() { const lead = $("lead"), t0 = performance.now(); if (asApp && navigator.xr && await navigator.xr.isSessionSupported("immersive-vr").catch(() => false)) enterVR(); try { await Promise.race([document.fonts.load('700 40px "Pretendard"', "바다 쓰레기 줍기"), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* 기본 글꼴로 계속 */ }
    build(); makeHand(0); makeHand(1); makeMouse(); stand(); ready(); scene.setAttribute("ocean", ""); 
    // 처음 잡을 때 멈칫하지 않게 숨은 모형까지 한 번 그려 둔다
    const hid = []; S.traverse(o => { if (!o.visible && o !== fade) { hid.push(o); o.visible = true; } }); scene.renderer.compile(S, scene.camera); const rt = new T.WebGLRenderTarget(16, 16), R = scene.renderer, old = R.getRenderTarget(), xr = R.xr.enabled, cam = new T.PerspectiveCamera(100, 1, .05, 1600); cam.position.set(0, EYE, .8); cam.updateMatrixWorld(); R.xr.enabled = false; R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(old); R.xr.enabled = xr; rt.dispose(); hid.forEach(o => o.visible = false); G.loadMs = Math.round(performance.now() - t0);
    lead.textContent = "배에 앉아 바다 쓰레기 12개를 줍고 분리수거해요. 한 판은 2분이에요."; $("goFlat").disabled = false; const hide = () => { $("start").style.display = "none"; };
    const goVR = async () => { Y.snd.init(); if (!await enterVR()) lead.textContent = "VR 화면을 열지 못했어요. 단추를 다시 눌러 주세요."; };
    $("goFlat").onclick = () => { Y.snd.init(); hide(); stand(); }; $("goVR").onclick = goVR;
    const entered = () => { G.inVR = scene.is("vr-mode") && !!scene.xrSession; if (!G.inVR) return; Y.snd.init(); hide(); settle = 14; ready(); const X = scene.renderer.xr, ref = X.getReferenceSpace && X.getReferenceSpace(); if (ref && ref.addEventListener) ref.addEventListener("reset", () => settle = 6); scene.xrSession.addEventListener("visibilitychange", () => { if (scene.xrSession && scene.xrSession.visibilityState === "visible" && G.state === "ready") settle = 20; }); }; scene.addEventListener("enter-vr", entered); if (scene.xrSession) entered();
    scene.addEventListener("exit-vr", () => { G.inVR = false; settle = 5; ready(); $("start").style.display = ""; });
    Y.snd.setSea(.16); G.ready_ = true; if (navigator.xr) { const ok = await navigator.xr.isSessionSupported("immersive-vr").catch(() => false); $("goVR").hidden = !ok; if (ok && asApp && !scene.xrSession) setTimeout(() => scene.xrSession || goVR(), 600); } }
  const go = () => init().catch(e => { console.error(e); $("lead").textContent = "장면을 만들지 못했어요. 페이지를 새로 고쳐 주세요."; });
  if (scene.hasLoaded) go(); else scene.addEventListener("loaded", go);
})();
