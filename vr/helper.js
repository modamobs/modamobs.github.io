/* 여수 VR 만들기 도우미: A-Frame 바로 뒤, 장면보다 먼저 실행돼요.
   AI가 준 코드가 그대로 돌게 하고(한글, 컨트롤러, 마우스), 문제가 있으면 만들기 화면에 알려요. */
(function () {
  if (window.__vrk) return; window.__vrk = true;
  var say = function (kind, data) { try { if (parent !== window) parent.postMessage({ vrk: 1, kind: kind, data: data }, '*'); } catch (e) {} };
  // 저장소가 막힌 창에서도 점수 저장 코드가 멈추지 않게
  try { window.localStorage.getItem('x'); } catch (e) {
    var fake = function () { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; } }; };
    try { Object.defineProperty(window, 'localStorage', { value: fake() }); Object.defineProperty(window, 'sessionStorage', { value: fake() }); } catch (e2) {}
  }
  // 알림창은 헤드셋에서 화면을 멈추게 하므로 기록만 해요
  window.alert = function (m) { say('note', 'alert: ' + m); };
  window.confirm = function () { return true; };
  window.prompt = function () { return ''; };
  var seen = {};
  var err = function (m) { m = String(m || '').slice(0, 300); if (!m || seen[m] || /ResizeObserver/.test(m)) return; seen[m] = 1; say('error', m); };
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t !== window && (t.src || t.href)) return err('파일을 못 불러왔어요: ' + String(t.src || t.href).slice(0, 160));
    err((e.message || '알 수 없는 오류') + (e.lineno ? ' (' + e.lineno + '번째 줄)' : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (e) { err(e.reason && e.reason.message || e.reason); });
  // 3D 화면을 못 쓰는 PC라면 AI에게 고쳐 달라고 할 일이 아니라고 알려요
  if (!document.createElement('canvas').getContext('webgl2')) {
    say('nogl');
    var no = function () { var d = document.createElement('div'); d.textContent = '이 브라우저에서는 3D 화면(WebGL)이 꺼져 있어요. Chrome으로 열거나 다른 PC를 써 주세요.'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#0b3c5d;color:#fff;padding:40px;text-align:center;font:24px "Malgun Gothic",sans-serif'; document.body.appendChild(d); };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', no) : no();
    return;
  }
  if (!window.AFRAME) { err('A-Frame을 못 불러왔어요'); return; }
  var ce = console.error; console.error = function () { ce.apply(console, arguments); var s = [].map.call(arguments, function (a) { return a && a.message || a; }).join(' '); if (/Error|not defined|Cannot|Failed/.test(s)) err(s.replace(/%c|color:[^ ]*/g, '')); };
  window.addEventListener('vrk-asset', function (e) { err(e.detail); });

  var THREE = AFRAME.THREE;
  /* 1. 글자: A-Frame 기본 글꼴에는 한글이 없어서 그림으로 그려요. 속성 이름은 원래 text와 같아요. */
  var FONT = '"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  var num = function (d) { return { type: 'number', default: d }; };
  delete AFRAME.components.text;
  AFRAME.registerComponent('text', {
    multiple: true,
    schema: { value: { type: 'string', default: '' }, align: { type: 'string', default: 'left' }, anchor: { default: 'center' }, baseline: { default: 'center' }, color: { type: 'color', default: '#FFF' }, width: num(0), height: num(0), wrapCount: num(40), wrapPixels: num(0), lineHeight: num(0), letterSpacing: num(0), opacity: num(1), side: { default: 'front' }, transparent: { default: true }, whiteSpace: { default: 'normal' }, xOffset: num(0), yOffset: num(0), zOffset: num(0.001), alphaTest: num(0), font: { default: '' }, fontImage: { default: '' }, negate: { default: true }, shader: { default: '' }, tabSize: num(4) },
    init: function () {
      this.cv = document.createElement('canvas'); this.geo = new THREE.PlaneGeometry(1, 1);
      this.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false });
      this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.renderOrder = 1; this.el.setObject3D(this.attrName, this.mesh);
    },
    update: function () {
      var d = this.data, g = this.el.getAttribute('geometry'), W = d.width || (g && g.width) || 1;
      var em = W / (d.wrapCount || 40) * 1.8, px = 64, k = em / px, c = this.cv.getContext('2d'), f = 'bold ' + px + 'px ' + FONT;
      c.font = f; var max = W / k, lines = [];
      String(d.value).replace(/\\n/g, '\n').split('\n').forEach(function (p) {
        if (d.whiteSpace === 'nowrap' || c.measureText(p).width <= max) return lines.push(p);
        var cur = '';
        p.split(/(\s+)/).forEach(function (w) {
          if (c.measureText(cur + w).width <= max) { cur += w; return; }
          if (cur.trim()) lines.push(cur.trimEnd()); cur = w.trimStart();
          while (c.measureText(cur).width > max && cur.length > 1) { var n = cur.length; while (n > 1 && c.measureText(cur.slice(0, n)).width > max) n--; lines.push(cur.slice(0, n)); cur = cur.slice(n); }
        });
        if (cur.trim()) lines.push(cur);
      });
      var tw = Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; }).concat([1])), lh = px * 1.3, pad = 8;
      var w = tw + pad * 2, h = lines.length * lh + pad * 2, s = Math.min(1, 2048 / w, 2048 / h);
      this.cv.width = Math.max(2, Math.ceil(w * s)); this.cv.height = Math.max(2, Math.ceil(h * s));
      c.setTransform(s, 0, 0, s, 0, 0); c.font = f; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.textAlign = d.align === 'center' || d.align === 'right' ? d.align : 'left';
      var x = c.textAlign === 'center' ? w / 2 : c.textAlign === 'right' ? w - pad : pad;
      lines.forEach(function (l, i) { c.fillText(l, x, pad + lh * (i + .5)); });
      if (this.tex) this.tex.dispose();
      this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
      this.mat.map = this.tex; this.mat.color.set(d.color); this.mat.opacity = d.opacity; this.mat.side = d.side === 'double' ? THREE.DoubleSide : d.side === 'back' ? THREE.BackSide : THREE.FrontSide; this.mat.needsUpdate = true;
      var mw = w * k, mh = h * k, an = d.anchor === 'align' ? (d.align || 'left') : d.anchor, box = d.anchor === 'align' ? mw : W;
      // 상자(box) 안에서 정렬한 뒤, 상자를 기준점에 맞춰요
      var bx = an === 'left' ? box / 2 : an === 'right' ? -box / 2 : 0, ix = d.align === 'left' ? -(box - mw) / 2 : d.align === 'right' ? (box - mw) / 2 : 0;
      this.mesh.scale.set(mw, mh, 1);
      this.mesh.position.set(bx + ix + d.xOffset, (d.baseline === 'top' ? -mh / 2 : d.baseline === 'bottom' ? mh / 2 : 0) + d.yOffset, d.zOffset);
    },
    remove: function () { if (this.tex) this.tex.dispose(); this.geo.dispose(); this.mat.dispose(); this.el.removeObject3D(this.attrName); }
  });

  /* 2. 눌리는 물건 찾기: click을 듣는 물건은 이름표가 없어도 레이저에 맞게 해요. */
  var CLICK = /^(click|mousedown|mouseup)$/, proto = AFRAME.AEntity && AFRAME.AEntity.prototype || AFRAME.ANode.prototype, add = proto.addEventListener;
  proto.addEventListener = function (t) { if (CLICK.test(t) && !this.isScene && !(this.components && (this.components.cursor || this.components.raycaster)) && !this.hasAttribute('cursor') && !this.hasAttribute('laser-controls')) this.classList.add('vrk-click'); return add.apply(this, arguments); };
  var SEL = '.clickable, .vrk-click, [onclick]';

  function ready(scene) {
    var q = function (s) { return [].slice.call(scene.querySelectorAll(s)); };
    var mk = function (attrs, to) { var e = document.createElement('a-entity'); for (var k in attrs) e.setAttribute(k, attrs[k]); (to || scene).appendChild(e); return e; };
    var cam = scene.camera && scene.camera.el, rig = cam && cam.parentElement !== scene && !cam.parentElement.isScene ? cam.parentElement : scene;
    var mine = {};
    q('[raycaster],[cursor],[laser-controls]').forEach(function (e) {
      var r = e.getAttribute('raycaster'); var o = r && r.objects;
      if (o && o.indexOf('vrk-click') < 0) e.setAttribute('raycaster', 'objects', o + ', ' + SEL);
      else if (!o && r && r.far > 100) e.setAttribute('raycaster', 'far', 100);
      if (o) o.split(',').forEach(function (s) { mine[s.trim()] = 1; });
    });
    var objs = Object.keys(mine).concat([SEL]).join(', ');
    // 가운데 점(시선 커서)은 응시로 고르는 것만 남기고, 나머지는 마우스와 레이저로 바꿔요
    var cur = q('[cursor]').filter(function (e) { return !e.hasAttribute('laser-controls'); }) , mouse = scene.hasAttribute('cursor') && scene.getAttribute('cursor').rayOrigin === 'mouse';
    cur.forEach(function (e) { var c = e.getAttribute('cursor') || {}; if (c.rayOrigin === 'mouse') mouse = true; else if (!c.fuse) { e.setAttribute('visible', false); e.setAttribute('raycaster', 'enabled', false); e.removeAttribute('cursor'); } });
    if (!mouse) mk({ cursor: 'rayOrigin: mouse', raycaster: 'objects: ' + objs + '; far: 100' });
    if (!q('[laser-controls],[tracked-controls],[meta-touch-controls],[oculus-touch-controls],[hand-tracking-controls]').length)
      ['left', 'right'].forEach(function (h) { mk({ 'laser-controls': 'hand: ' + h + '; model: false', raycaster: 'objects: ' + objs + '; far: 30; lineColor: #FF7A59; lineOpacity: 0.9' }, rig); });
    // 카메라 부모를 눈높이만큼 올려 둔 코드는 헤드셋에서 키가 두 배가 돼요
    var up = 0;
    scene.addEventListener('enter-vr', function () { if (scene.is('vr-mode') && rig !== scene && rig.object3D && !rig.hasAttribute('animation')) { var y = rig.object3D.position.y; if (y >= 1.2 && y <= 2) { up = y; rig.object3D.position.y = 0; } } });
    scene.addEventListener('exit-vr', function () { if (up) { rig.object3D.position.y = up; up = 0; } });
    if (scene.getAttribute('xr-mode-ui') && scene.getAttribute('xr-mode-ui').enabled === false) scene.setAttribute('xr-mode-ui', 'enabled', true);
    var count = function () { return { objects: q('*').filter(function (e) { return e.isEntity && e.object3D && e.getObject3D('mesh'); }).length, clicks: q(SEL).length, sky: !!q('a-sky,[environment],a-gradient-sky,a-videosphere,[background]').length || scene.hasAttribute('background') || scene.hasAttribute('environment') || !!(scene.object3D && scene.object3D.background) }; };
    setTimeout(function () { say('ready', count()); }, 700);
  }
  var arm = function () { var s = document.querySelector('a-scene'); if (!s) return err('a-scene이 없어요'); s.hasLoaded ? ready(s) : s.addEventListener('loaded', function (e) { if (e.target === s) ready(s); }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', arm) : arm();
})();
