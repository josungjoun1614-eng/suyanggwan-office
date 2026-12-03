/* ================= 앱 설치 (PC·휴대폰) ================= */
(() => {
  const btn = document.getElementById('installBtn'); if (!btn) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (standalone) return;
  // <head>에서 미리 받아 둔 설치 이벤트(window.__bip)를 쓴다. 늦게 오면 bipready로 받는다.
  if (window.__bip) btn.hidden = false;
  addEventListener('bipready', () => { btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; window.__bip = null; window.toast ? toast('앱을 설치했습니다. 바탕화면·시작 메뉴에서 열 수 있습니다.') : 0; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) btn.hidden = false;
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { if (a && a.length) btn.hidden = true; }).catch(() => {});
  btn.onclick = async () => {
    const ev = window.__bip;
    if (ev) { window.__bip = null; ev.prompt(); const r = await ev.userChoice; if (r.outcome === 'accepted') btn.hidden = true; return; }
    const msg = ios ? 'Safari 아래쪽 공유 버튼(□↑) → 홈 화면에 추가 → 추가를 누르세요.' : '브라우저 메뉴(⋮ 또는 ⋯) → 홈 화면에 추가 / 앱 설치 → 설치를 누르세요.';
    if (!window.openModal) return alert(msg);
    openModal('앱으로 설치하기', ios
      ? '<p>Safari 아래쪽 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b> → <b>추가</b>를 누르세요.</p>'
      : '<p><b>휴대폰·태블릿:</b> 메뉴 ⋮ → <b>홈 화면에 추가</b> → <b>설치</b>(바로가기 아님)</p><p><b>컴퓨터:</b> 메뉴 ⋮ / ⋯ → <b>앱</b> → <b>이 사이트를 앱으로 설치</b></p><p>메뉴에 <b>앱 열기</b>가 보이면 이미 설치된 것입니다.</p>', [{ label: '확인', cls: 'pri' }]);
  };
})();
