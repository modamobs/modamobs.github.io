/* 헤드셋 보기 화면: 큰 VR 단추를 얹어요 */
(function () {
  var box, go, info;
  var btn = function (t, big) { var b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:bold ' + (big ? 44 : 26) + 'px "Noto Sans KR",sans-serif;color:' + (big ? '#16232e' : '#fff') + ';background:' + (big ? '#ff7a59' : 'transparent') + ';border:3px solid ' + (big ? '#ff7a59' : '#fff') + ';border-radius:12px;padding:' + (big ? '30px 64px' : '16px 30px') + ';margin:12px;cursor:pointer'; return b; };
  function mount(scene) {
    box = document.createElement('div'); box.id = 'vrk-enter'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(11,60,93,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font:26px "Noto Sans KR",sans-serif';
    go = btn('VR 시작', true); var home = btn('처음으로', false); info = document.createElement('div'); info.textContent = '끝낼 때는 B 버튼을 1초 동안 눌러요.'; info.style.margin = '18px';
    go.onclick = function () { info.textContent = '들어가는 중이에요.'; Promise.resolve(scene.enterVR()).then(function () { info.textContent = '끝낼 때는 B 버튼을 1초 동안 눌러요.'; }).catch(function (e) { info.textContent = 'VR을 못 열었어요. 처음으로 돌아가 다시 눌러 주세요. ' + (e && e.message || ''); }); };
    home.onclick = function () { location.href = './'; };
    box.append(go, info, home); document.body.appendChild(box);
    scene.addEventListener('enter-vr', function () { box.style.display = 'none'; }); scene.addEventListener('exit-vr', function () { box.style.display = 'flex'; });
    var hold; ['bbutton', 'ybutton'].forEach(function (k) { scene.addEventListener(k + 'down', function () { clearTimeout(hold); hold = setTimeout(function () { scene.exitVR(); }, 1000); }); scene.addEventListener(k + 'up', function () { clearTimeout(hold); }); });
    if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(function (ok) { if (!ok) info.textContent = '이 기기에서는 VR을 켤 수 없어요. 헤드셋에서 열어 주세요.'; }); else info.textContent = '이 브라우저에서는 VR을 켤 수 없어요. 헤드셋에서 열어 주세요.';
  }
  var t = setInterval(function () { var s = document.querySelector('a-scene'); if (s && s.hasLoaded && document.body) { clearInterval(t); mount(s); } }, 100);
})();
