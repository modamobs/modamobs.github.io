/* 여수 한 바퀴: 공통 도구 (도형 합치기, 하늘, 바다, 소리, 안내판) */
"use strict";
var Y = {};
(() => {
  const T = AFRAME.THREE;
  Y.T = T;

  // ---------- 난수와 노이즈 ----------
  Y.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  Y.noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  Y.fbm = (x, y) => Y.noise(x, y) * .55 + Y.noise(x * 2.1, y * 2.1) * .3 + Y.noise(x * 4.3, y * 4.3) * .15;
  Y.lerp = (a, b, t) => a + (b - a) * t;
  Y.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  Y.smooth = (a, b, x) => { x = Y.clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // ---------- 도형을 하나로 합치기 (그리기 횟수를 줄여 퀘스트 2에서 부드럽게) ----------
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();
  Y.mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const k = Array.isArray(s) ? s : [s, s, s];
    return new T.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] || "XYZ")), _s.set(...k)); };

  Y.Geo = class {
    constructor(seed = 1) { this.pos = []; this.col = []; this.rand = Y.rng(seed); this.stack = []; }
    push(p, r, s) { const m = Y.mat4(p, r, s); this.stack.push(this.stack.length ? this.stack[this.stack.length - 1].clone().multiply(m) : m); return this; }
    pop() { this.stack.pop(); return this; }
    // color: 색 또는 (x,y,z)=>색. jitter: 면마다 밝기를 조금씩 다르게
    add(geom, color, p, r, s, jitter = .05) {
      const g = geom.index ? geom.toNonIndexed() : geom.clone();
      _m.copy(Y.mat4(p, r, s)); if (this.stack.length) _m.premultiply(this.stack[this.stack.length - 1]);
      const flip = _m.determinant() < 0;
      g.applyMatrix4(_m);
      const a = g.attributes.position.array, fn = typeof color === "function";
      if (!fn) _c.set(color);
      for (let i = 0; i < a.length; i += 9) {
        if (fn) _c.set(color((a[i] + a[i + 3] + a[i + 6]) / 3, (a[i + 1] + a[i + 4] + a[i + 7]) / 3, (a[i + 2] + a[i + 5] + a[i + 8]) / 3));
        const k = 1 + (this.rand() - .5) * 2 * jitter;
        const o = flip ? [0, 6, 3] : [0, 3, 6];
        for (const j of o) { this.pos.push(a[i + j], a[i + j + 1], a[i + j + 2]); this.col.push(_c.r * k, _c.g * k, _c.b * k); }
      }
      g.dispose(); return this;
    }
    box(w, h, d, color, p, r, j) { return this.add(BOX, color, p, r, [w, h, d], j); }
    cyl(r1, r2, h, n, color, p, r, j) { const g = new T.CylinderGeometry(r1, r2, h, n); return this.add(g, color, p, r, 1, j); }
    cone(rad, h, n, color, p, r, j) { const g = new T.ConeGeometry(rad, h, n); return this.add(g, color, p, r, 1, j); }
    // 울퉁불퉁한 덩어리 (바위, 나뭇잎)
    blob(rad, detail, amp, color, p, r, s = 1, j = .07) {
      const g = new T.IcosahedronGeometry(1, detail), a = g.attributes.position, sd = this.rand() * 100;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
        const k = rad * (1 + (Y.noise(x * 1.7 + sd + z * .9, y * 1.7 + sd - z * 1.3) - .5) * 2 * amp); a.setXYZ(i, x * k, y * k, z * k); }
      return this.add(g, color, p, r, s, j);
    }
    // 두 점을 잇는 막대
    rod(a, b, rad, color, n = 5, j) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
      _q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); const e = new T.Euler().setFromQuaternion(_q), m = A.add(B).multiplyScalar(.5);
      const g = new T.CylinderGeometry(rad, rad, L, n, 1, true); return this.add(g, color, [m.x, m.y, m.z], [e.x, e.y, e.z], 1, j); }
    // 높이 함수로 만드는 땅
    ground(w, d, nx, nz, height, color, p, j = .06) {
      const g = new T.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) a.setY(i, height(a.getX(i), a.getZ(i)));
      return this.add(g, color, p, undefined, 1, j);
    }
    build() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.pos, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(this.col, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(new Float32Array(this.pos.length), 3));
      g.computeVertexNormals(); g.computeBoundingSphere(); this.pos = this.col = null; return g; }
    mesh(mat = Y.MAT) { return new T.Mesh(this.build(), mat); }
  };
  const BOX = new T.BoxGeometry(1, 1, 1);

  // ---------- 재질 ----------
  Y.MAT = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  Y.LEAF = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  Y.MAT2 = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
  Y.glow = (o = {}) => new T.MeshBasicMaterial({ vertexColors: true, fog: true, ...o });
  Y.HIT = new T.MeshBasicMaterial({ visible: false });

  Y.canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  Y.softDot = Y.canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  Y.streak = Y.canvasTex(32, 128, (g) => { for (let y = 0; y < 128; y++) { const a = Math.pow(1 - y / 128, 1.6) * (.55 + .45 * Math.sin(y * .9) ** 2);
    const r = g.createLinearGradient(0, 0, 32, 0); r.addColorStop(0, "rgba(255,255,255,0)"); r.addColorStop(.5, `rgba(255,255,255,${a})`); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, y, 32, 1); } });

  Y.sprite = (color, size, tex = Y.softDot) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.raycast = () => {}; return s; };

  // ---------- 하늘: 셰이더로 한 번만 그려 두고 사진처럼 붙인다 ----------
  const hex = c => { const k = new T.Color(c); k.convertLinearToSRGB(); return k; };
  Y.disp = hex;
  const BAKE = new T.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() }, glowC: { value: new T.Color() }, cloudC: { value: new T.Color() }, cloudS: { value: new T.Color() },
      sun: { value: new T.Vector3() }, glowP: { value: new T.Vector2() }, cloud: { value: 0 }, seed: { value: 0 }, low: { value: new T.Color() } },
    vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `precision highp float; varying vec2 vU; uniform vec3 top,mid,hor,low,glowC,cloudC,cloudS,sun; uniform vec2 glowP; uniform float cloud,seed;
      float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){ float ph=vU.x*6.2831853, th=(1.-vU.y)*3.14159265; vec3 d=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
        float e=d.y; vec3 c=mix(hor,mid,smoothstep(0.,.28,e)); c=mix(c,top,smoothstep(.18,.95,e)); c=mix(c,low,smoothstep(0.,-.25,e));
        float s=max(dot(d,sun),0.); c=1.-(1.-c)*(1.-glowC*(pow(s,glowP.x)*.62+pow(s,glowP.y)*.38)*smoothstep(-.35,.05,e+.12));
        if(cloud>0.&&e>0.){ vec3 q=vec3(d.x,0.,d.z)/(e+.16)*1.15+vec3(seed,0.,seed*.7); q.y=seed; float f=fbm(q+vec3(fbm(q*.6)*1.2)); float m=smoothstep(1.-cloud,1.-cloud+.32,f)*smoothstep(.015,.2,e);
          float l=smoothstep(1.-cloud,1.05,fbm(q+vec3(sun.x,0.,sun.z)*.22)); vec3 cc=1.-(1.-mix(cloudC,cloudS,l*.85))*(1.-glowC*pow(s,5.)*.45); c=mix(c,cc,m*.88); }
        c+=(h(vec3(gl_FragCoord.xy,1.7))-.5)/160.; gl_FragColor=vec4(clamp(c,0.,1.),1.); }` });
  const bakeScene = new T.Scene(), bakeCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), BAKE); quad.frustumCulled = false; bakeScene.add(quad);
  const dir = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); };
  Y.dir = dir; // 방위각(도, 오른쪽 +), 고도(도)
  Y.bakeSky = (renderer, s) => {
    const rt = new T.WebGLRenderTarget(2048, 1024, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
    const u = BAKE.uniforms; for (const k of ["top", "mid", "hor", "low", "glowC", "cloudC", "cloudS"]) u[k].value.copy(hex(s[k] || (k === "low" ? s.hor : k === "glowC" ? "#000000" : "#ffffff")));
    u.sun.value.copy(dir(...s.sun)); u.glowP.value.set(...(s.glowP || [6, 60])); u.cloud.value = s.cloud || 0; u.seed.value = s.seed || 3;
    const xr = renderer.xr.enabled, old = renderer.getRenderTarget(); renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.render(bakeScene, bakeCam); renderer.setRenderTarget(old); renderer.xr.enabled = xr;
    return rt.texture;
  };
  Y.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } },
    vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D a,b; uniform float k; varying vec2 vU; void main(){ vec3 c=texture2D(a,vU).rgb; if(k>0.) c=mix(c,texture2D(b,vU).rgb,k); gl_FragColor=vec4(c,1.); }" });
  Y.sky = new T.Mesh(new T.SphereGeometry(1200, 64, 40), Y.skyMat); Y.sky.renderOrder = -10; Y.sky.frustumCulled = false;

  // 별
  Y.stars = (() => { const r = Y.rng(9), p = [], c = []; for (let i = 0; i < 900; i++) { const a = r() * 6.283, y = Math.pow(r(), .8) * .98 + .02, q = Math.sqrt(1 - y * y), b = .35 + r() * .65; p.push(Math.cos(a) * q * 1100, y * 1100, Math.sin(a) * q * 1100); c.push(b, b, b * (0.9 + r() * .2)); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    const m = new T.Points(g, new T.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, map: Y.softDot, blending: T.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = -9; return m; })();

  // ---------- 바다 ----------
  Y.seaMat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, deep: { value: new T.Color() }, shine: { value: new T.Color() }, fogC: { value: new T.Color() }, fogR: { value: new T.Vector2(100, 900) }, sun: { value: new T.Vector3(0, .2, -1) }, sunC: { value: new T.Color() }, amp: { value: 1 } },
    vertexShader: "varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }",
    fragmentShader: `precision highp float; varying vec3 w; uniform float t,amp; uniform vec3 deep,shine,fogC,sun,sunC; uniform vec2 fogR;
      void main(){ vec3 v=cameraPosition-w; float dist=length(v); v/=dist; vec2 p=w.xz; float f=amp/(1.+dist*.012);
        vec2 g=vec2(0.); g+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*.55+t*1.1); g+=vec2(-.5,.86)*cos(dot(p,vec2(-.5,.86))*.93+t*1.4+sin(p.x*.13)*1.5); g+=vec2(.95,-.3)*cos(dot(p,vec2(.95,-.3))*1.7+t*1.9+sin(p.y*.21)*1.3)*.8; 
        float q=smoothstep(90.,10.,dist); g+=q*(vec2(.3,.95)*cos(dot(p,vec2(.3,.95))*3.1+t*2.6+sin(p.x*.7))+vec2(-.8,-.6)*cos(dot(p,vec2(-.8,-.6))*4.7+t*3.1+cos(p.y*.9)))*.55;
        vec3 n=normalize(vec3(-g.x*.085*f,1.,-g.y*.085*f)); float fr=pow(1.-max(dot(n,v),0.),3.); vec3 c=mix(deep,shine,clamp(.08+fr*.85,0.,1.)); c+=deep*(g.x+g.y)*.045*f;
        vec3 h=normalize(v+sun); vec3 nn=normalize(vec3(n.x*3.2,n.y,n.z*3.2)); float sp=pow(max(dot(nn,h),0.),70.); c+=sunC*sp*.9; 
        c=mix(c,fogC,smoothstep(fogR.x,fogR.y,dist)); gl_FragColor=vec4(c,1.); }` });
  Y.sea = new T.Mesh(new T.PlaneGeometry(2200, 2200, 6, 6).rotateX(-Math.PI / 2), Y.seaMat);

  // ---------- 소리 (모두 코드로 만든 소리) ----------
  const S = Y.snd = { ctx: null, amb: {} };
  S.init = () => { if (S.ctx) { S.ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = S.ctx = new AC(); S.out = c.createGain(); S.out.gain.value = .7; S.out.connect(c.destination);
    const b = S.noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .12; d[i] = l; }
    const n = c.createBufferSource(); n.buffer = b; n.loop = true; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700; S.sea = c.createGain(); S.sea.gain.value = 0; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .12; lg.gain.value = 300; lfo.connect(lg).connect(f.frequency); lfo.start(); n.connect(f).connect(S.sea).connect(S.out); n.start();
    S.amb.sea !== undefined && S.setSea(S.amb.sea); };
  S.setSea = v => { S.amb.sea = v; if (S.ctx) S.sea.gain.setTargetAtTime(v, S.ctx.currentTime, .6); };
  S.tone = (f, t = .15, o = {}) => { if (!S.ctx) return; const c = S.ctx, n = c.currentTime + (o.at || 0), a = c.createOscillator(), g = c.createGain(); a.type = o.type || "sine"; a.frequency.setValueAtTime(f, n); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, n + t);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(o.v || .2, n + (o.att || .008)); g.gain.exponentialRampToValueAtTime(.0001, n + t); a.connect(g).connect(S.out); a.start(n); a.stop(n + t + .05); };
  S.burst = (t, f, v, o = {}) => { if (!S.ctx) return; const c = S.ctx, n = c.currentTime + (o.at || 0), s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = S.noise; q.type = o.type || "lowpass"; q.frequency.setValueAtTime(f, n); q.frequency.exponentialRampToValueAtTime(o.to || f * .2, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(q).connect(g).connect(S.out); s.start(n, Math.random() * 2); s.stop(n + t); };
  S.click = () => S.tone(660, .09, { v: .12, to: 880 });
  S.pick = i => { S.tone([523, 587, 659, 784, 880][i % 5], .35, { v: .2, type: "triangle" }); S.tone([1046, 1174, 1318, 1568, 1760][i % 5], .5, { v: .08, at: .05 }); };
  S.good = () => [523, 659, 784, 1046].forEach((f, i) => S.tone(f, .5, { at: i * .1, v: .18, type: "triangle" }));
  S.bad = () => { S.tone(220, .25, { v: .16, type: "triangle", to: 180 }); };
  S.boom = () => { S.burst(1.2, 900, 2.4, { to: 60 }); S.tone(90, .7, { v: .6, to: 34 }); };
  S.splash = at => S.burst(.9, 2600, 1.1, { to: 400, at });
  S.horn = () => { S.tone(196, .9, { v: .14, type: "sawtooth", att: .06 }); S.tone(247, .9, { v: .1, type: "sawtooth", att: .06 }); };
  S.bell = () => [[132, 6, .4], [264.8, 4.6, .16], [331, 3.4, .12], [418, 2.6, .08], [560, 1.6, .05]].forEach(([f, t, v]) => S.tone(f, t, { v, att: .012 }));

  // ---------- 안내판 ----------
  const FONT = '"Pretendard","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  Y.font = px => `700 ${px}px ${FONT}`;
  Y.rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  // 띄어쓰기 단위로 줄바꿈
  Y.wrap = (g, text, x, y, w, lh) => { for (const para of String(text).split("\n")) { let line = ""; for (const word of para.split(" ")) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; } g.fillText(line, x, y); y += lh; } return y; };
  Y.label = (text, o = {}) => { const px = o.px || 64, pad = px * .55, m = document.createElement("canvas").getContext("2d"); m.font = Y.font(px); const w = Math.ceil(m.measureText(text).width + pad * 2), h = Math.ceil(px * 1.7);
    const tex = Y.canvasTex(w, h, g => { g.fillStyle = o.bg || "rgba(9,34,51,.9)"; Y.rr(g, 0, 0, w, h, h * .32); g.fill(); g.font = Y.font(px); g.fillStyle = o.fg || "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + px * .04); });
    const H = o.h || .16; return new T.Mesh(new T.PlaneGeometry(H * w / h, H), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })); };
})();
