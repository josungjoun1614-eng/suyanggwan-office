/* 홈페이지를 앱으로 설치 (PC·휴대폰 홈 화면) */
(function () {
  var btn = document.getElementById("installBtn"); if (!btn) return;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // <head>에서 미리 받아 둔 설치 이벤트(window.__bip)를 쓴다. 늦게 오면 bipready로 받는다.
  function bip() { return window.__bip || null; }
  addEventListener("bipready", function () { btn.hidden = false; });
  addEventListener("appinstalled", function () { btn.hidden = true; window.__bip = null; });
  btn.hidden = false; // 자동 설치 창을 못 띄우는 브라우저에서도 방법을 안내한다
  // 이미 설치돼 있으면(안드로이드 크롬) 버튼을 숨긴다
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (a) { if (a && a.length) btn.hidden = true; }).catch(function () {});
  var how = document.getElementById("howInstall");
  function guide() {
    document.getElementById("howIos").hidden = !ios; document.getElementById("howOther").hidden = ios;
    if (how && how.showModal) how.showModal(); else alert(ios ? "Safari 아래쪽 공유 버튼(□↑) → 홈 화면에 추가 → 추가" : "브라우저 메뉴(⋮ 또는 ⋯) → 홈 화면에 추가 / 앱 설치 → 설치");
  }
  function prompt(e) {
    window.__bip = null;
    e.prompt();
    e.userChoice.then(function (r) { if (r.outcome === "accepted") btn.hidden = true; });
  }
  btn.onclick = function () {
    var e = bip(); if (e) return prompt(e);
    if (ios) return guide();
    // 설치 이벤트가 조금 늦게 올 수 있어 잠깐 기다린 뒤, 그래도 없으면 안내를 띄운다
    btn.disabled = true;
    var done = false, t = setTimeout(function () { finish(); }, 1200);
    function finish() { if (done) return; done = true; clearTimeout(t); removeEventListener("bipready", finish); btn.disabled = false; var e2 = bip(); if (e2) prompt(e2); else guide(); }
    addEventListener("bipready", finish);
  };
  if (how) { document.getElementById("howClose").onclick = function () { how.close(); }; how.addEventListener("click", function (e) { if (e.target === how) how.close(); }); }
})();
