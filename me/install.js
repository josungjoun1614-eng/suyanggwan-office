/* 홈페이지를 앱으로 설치 (PC·휴대폰 홈 화면) */
(function () {
  var btn = document.getElementById("installBtn"); if (!btn) return;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  var ev = null, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ev = e; btn.hidden = false; });
  addEventListener("appinstalled", function () { btn.hidden = true; });
  btn.hidden = false; // 자동 설치 창을 못 띄우는 브라우저에서도 방법을 안내한다
  var how = document.getElementById("howInstall");
  btn.onclick = function () {
    if (ev) { ev.prompt(); ev.userChoice.then(function (r) { if (r.outcome === "accepted") btn.hidden = true; }); ev = null; return; }
    document.getElementById("howIos").hidden = !ios; document.getElementById("howOther").hidden = ios;
    if (how && how.showModal) how.showModal(); else alert(ios ? "Safari 아래쪽 공유 버튼(□↑) → 홈 화면에 추가 → 추가" : "브라우저 메뉴(⋮ 또는 ⋯) → 홈 화면에 추가 / 앱 설치");
  };
  if (how) { document.getElementById("howClose").onclick = function () { how.close(); }; how.addEventListener("click", function (e) { if (e.target === how) how.close(); }); }
})();