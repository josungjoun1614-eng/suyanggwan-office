/* 홈페이지를 앱으로 설치 (PC·휴대폰 홈 화면) */
(function () {
  var btn = document.getElementById("installBtn"); if (!btn) return;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var EN = window.ME_LANG === "en";
  var installed = !!standalone;
  btn.hidden = false; // 언제나 보이게 한다
  if (standalone) { btn.onclick = function () { alert(EN ? "You are already using the installed app." : "이미 앱으로 설치되어 있습니다. 지금 설치된 앱으로 보고 계십니다."); }; return; }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // <head>에서 미리 받아 둔 설치 이벤트(window.__bip)를 쓴다. 늦게 오면 bipready로 받는다.
  function bip() { return window.__bip || null; }
  addEventListener("bipready", function () { btn.hidden = false; });
  addEventListener("appinstalled", function () { installed = true; window.__bip = null; });
  btn.hidden = false; // 자동 설치 창을 못 띄우는 브라우저에서도 방법을 안내한다
  // 이미 설치돼 있으면(안드로이드 크롬) 버튼을 숨긴다
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (a) { if (a && a.length) installed = true; }).catch(function () {});
  var how = document.getElementById("howInstall");
  function guide() {
    document.getElementById("howIos").hidden = !ios; document.getElementById("howOther").hidden = ios;
    if (how && how.showModal) how.showModal(); else alert(ios ? "Safari 아래쪽 공유 버튼(□↑) → 홈 화면에 추가 → 추가" : "브라우저 메뉴(⋮ 또는 ⋯) → 홈 화면에 추가 / 앱 설치 → 설치");
  }
  function prompt(e) {
    window.__bip = null;
    e.prompt();
    e.userChoice.then(function (r) { if (r.outcome === "accepted") installed = true; });
  }
  btn.onclick = function () {
    var e = bip(); if (e) return prompt(e);
    if (installed) return alert(EN ? "Already installed. Open it from your home screen or app list." : "이미 앱으로 설치되어 있습니다. 홈 화면이나 앱 목록에서 여세요.");
    if (ios) return guide();
    // 설치 이벤트가 조금 늦게 올 수 있어 잠깐 기다린 뒤, 그래도 없으면 안내를 띄운다
    btn.disabled = true;
    var done = false, t = setTimeout(function () { finish(); }, 1200);
    function finish() { if (done) return; done = true; clearTimeout(t); removeEventListener("bipready", finish); btn.disabled = false; var e2 = bip(); if (e2) prompt(e2); else guide(); }
    addEventListener("bipready", finish);
  };
  if (how) { document.getElementById("howClose").onclick = function () { how.close(); }; how.addEventListener("click", function (e) { if (e.target === how) how.close(); }); }
})();
/* 설치된 앱의 제목 줄 색: 레이저 7색(빨주노초파남보)이 차례로 흐르게 (theme-color 를 계속 바꾼다) */
(function () {
  var app = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: minimal-ui)").matches;
  if (!app || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var meta = document.querySelector('meta[name="theme-color"]'); if (!meta) return;
  var C = [[255,0,76],[255,122,0],[255,214,0],[0,200,110],[0,170,255],[58,91,255],[180,0,255]];
  var t0 = performance.now(), per = 900; // 한 색에서 다음 색까지 0.9초
  function hex(n) { n = Math.round(n); return (n < 16 ? "0" : "") + n.toString(16); }
  setInterval(function () {
    if (document.hidden) return;
    var x = ((performance.now() - t0) / per) % C.length, i = Math.floor(x), f = x - i, a = C[i], b = C[(i + 1) % C.length];
    meta.setAttribute("content", "#" + hex(a[0] + (b[0] - a[0]) * f) + hex(a[1] + (b[1] - a[1]) * f) + hex(a[2] + (b[2] - a[2]) * f));
  }, 80);
})();
