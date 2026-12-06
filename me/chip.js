/* 반도체 데이터 통신 — 기판 위 칩들이 빛 신호(데이터)를 주고받는 움직이는 화면 */
(function () {
function setup(cv, bare) {
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var EN = window.ME_LANG === "en";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COL = ["#ff004c", "#ff7a00", "#ffd600", "#00e07a", "#00b4ff", "#4a6bff", "#c000ff"];
  var W = 0, H = 0, S = 1, chips = [], wires = [], packets = [], t = 0, last = 0, running = false;

  // 칩 배치 (기판 1000 x 560 기준 좌표)
  var DEF = [
    { id: "cpu", ko: "CPU", en: "CPU", sub: EN ? "Processor" : "중앙처리장치", x: 500, y: 280, w: 190, h: 190, main: true },
    { id: "ram", ko: "RAM", en: "RAM", sub: EN ? "Memory" : "메모리", x: 175, y: 120, w: 150, h: 80 },
    { id: "ssd", ko: "SSD", en: "SSD", sub: EN ? "Storage" : "저장장치", x: 175, y: 440, w: 150, h: 80 },
    { id: "gpu", ko: "GPU", en: "GPU", sub: EN ? "Graphics" : "그래픽", x: 825, y: 120, w: 150, h: 80 },
    { id: "net", ko: "NET", en: "NET", sub: EN ? "Network" : "통신", x: 825, y: 440, w: 150, h: 80 },
    { id: "ai", ko: "NPU", en: "NPU", sub: EN ? "AI engine" : "AI 연산", x: 500, y: 60, w: 130, h: 56 },
    { id: "io", ko: "I/O", en: "I/O", sub: EN ? "Sensors" : "센서", x: 500, y: 505, w: 130, h: 56 }
  ];

  function chipById(id) { for (var i = 0; i < chips.length; i++) if (chips[i].id === id) return chips[i]; }

  // 두 칩 사이를 직각으로 꺾이는 배선 여러 가닥(버스)으로 잇는다
  function bus(a, b, lanes) {
    var A = chipById(a), B = chipById(b), out = [];
    for (var k = 0; k < lanes; k++) {
      var off = (k - (lanes - 1) / 2) * 12, pts;
      if (Math.abs(A.y - B.y) < 30) { // 같은 높이: 가로로
        var sx = A.x + (B.x > A.x ? A.w / 2 : -A.w / 2), ex = B.x + (B.x > A.x ? -B.w / 2 : B.w / 2);
        pts = [[sx, A.y + off], [ex, A.y + off]];
      } else if (Math.abs(A.x - B.x) < 30) { // 같은 줄: 세로로
        var sy = A.y + (B.y > A.y ? A.h / 2 : -A.h / 2), ey = B.y + (B.y > A.y ? -B.h / 2 : B.h / 2);
        pts = [[A.x + off, sy], [A.x + off, ey]];
      } else { // CPU 옆면에서 나가 꺾여서 칩 옆면으로
        var dir = B.x > A.x ? 1 : -1, vy = B.y > A.y ? 1 : -1;
        var x0 = A.x + dir * A.w / 2, y0 = A.y + vy * 40 + off;
        var x1 = B.x - dir * B.w / 2, y1 = B.y + off;
        var mx = (x0 + x1) / 2 + dir * off * vy * -1;
        pts = [[x0, y0], [mx, y0], [mx, y1], [x1, y1]];
      }
      var len = 0, seg = [];
      for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
      out.push({ pts: pts, seg: seg, len: len, a: A, b: B });
    }
    return out;
  }

  function build() {
    chips = DEF.map(function (d) { return { id: d.id, name: EN ? d.en : d.ko, sub: d.sub, x: d.x, y: d.y, w: d.w, h: d.h, main: d.main, glow: 0, col: COL[0] }; });
    wires = [].concat(bus("cpu", "ram", 4), bus("cpu", "ssd", 4), bus("cpu", "gpu", 4), bus("cpu", "net", 4), bus("cpu", "ai", 3), bus("cpu", "io", 3));
  }

  function at(w, p) { // 배선 위 p(0~1) 지점 좌표
    var d = p * w.len;
    for (var i = 0; i < w.seg.length; i++) {
      if (d <= w.seg[i] || i === w.seg.length - 1) {
        var f = w.seg[i] ? Math.min(1, d / w.seg[i]) : 0, a = w.pts[i], b = w.pts[i + 1];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
      d -= w.seg[i];
    }
    return w.pts[w.pts.length - 1];
  }

  function spawn() {
    var w = wires[(Math.random() * wires.length) | 0];
    var back = Math.random() < 0.5;
    packets.push({ w: w, p: 0, back: back, v: 0.35 + Math.random() * 0.45, col: COL[(Math.random() * COL.length) | 0], bits: Math.random() < 0.5 ? "1" : "0" });
  }

  function size() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.width * 0.56;
    if (!bare) cv.style.height = H + "px";
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    S = W / 1000; ctx.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  }

  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function draw() {
    // 기판
    if (bare) ctx.clearRect(0, 0, 1000, 560);
    else { var g = ctx.createLinearGradient(0, 0, 1000, 560); g.addColorStop(0, "#06111c"); g.addColorStop(1, "#0b0620"); ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 560); }
    ctx.strokeStyle = "rgba(80,160,255,.06)"; ctx.lineWidth = 1;
    for (var gx = 0; gx <= 1000; gx += 25) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 560); ctx.stroke(); }
    for (var gy = 0; gy <= 560; gy += 25) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(1000, gy); ctx.stroke(); }

    // 배선
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    wires.forEach(function (w) {
      ctx.beginPath(); ctx.moveTo(w.pts[0][0], w.pts[0][1]);
      for (var i = 1; i < w.pts.length; i++) ctx.lineTo(w.pts[i][0], w.pts[i][1]);
      ctx.strokeStyle = "rgba(120,200,255,.16)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "rgba(160,220,255,.32)"; ctx.lineWidth = 1; ctx.stroke();
      [w.pts[0], w.pts[w.pts.length - 1]].forEach(function (q) { ctx.fillStyle = "rgba(255,215,120,.55)"; ctx.beginPath(); ctx.arc(q[0], q[1], 2.6, 0, 7); ctx.fill(); });
    });

    // 데이터(빛 신호)
    ctx.globalCompositeOperation = "lighter";
    packets.forEach(function (k) {
      for (var j = 0; j < 9; j++) {
        var pp = k.p - j * 0.012; if (pp < 0) break;
        var q = at(k.w, k.back ? 1 - pp : pp), a = (1 - j / 9);
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = k.col;
        ctx.beginPath(); ctx.arc(q[0], q[1], (j ? 3.2 : 4.6) * (0.6 + a * 0.4), 0, 7); ctx.fill();
      }
      var h = at(k.w, k.back ? 1 - k.p : k.p);
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(h[0], h[1], 13, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.fillStyle = "#fff"; ctx.font = "bold 10px monospace"; ctx.fillText(k.bits, h[0] + 6, h[1] - 6);
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

    // 칩
    chips.forEach(function (c) {
      var x = c.x - c.w / 2, y = c.y - c.h / 2;
      // 다리(핀)
      ctx.fillStyle = "#b9c3cf";
      var n = c.main ? 9 : 6;
      for (var i = 0; i < n; i++) {
        var px = x + 12 + i * (c.w - 24) / (n - 1), py = y + 12 + i * (c.h - 24) / (n - 1);
        ctx.fillRect(px - 2.5, y - 7, 5, 7); ctx.fillRect(px - 2.5, y + c.h, 5, 7);
        if (c.main || c.h > 70) { ctx.fillRect(x - 7, py - 2.5, 7, 5); ctx.fillRect(x + c.w, py - 2.5, 7, 5); }
      }
      // 빛 (데이터를 받으면 반짝)
      if (c.glow > 0.02) { ctx.shadowColor = c.col; ctx.shadowBlur = 30 * c.glow; }
      var bg = ctx.createLinearGradient(x, y, x + c.w, y + c.h); bg.addColorStop(0, "#1d2330"); bg.addColorStop(1, "#0c0f16");
      rr(x, y, c.w, c.h, 8); ctx.fillStyle = bg; ctx.fill(); ctx.shadowBlur = 0;
      // 테두리: 레이저 7색이 돈다
      var lg = ctx.createLinearGradient(x, y, x + c.w, y + c.h), o = (t * 0.15) % 1;
      for (var s = 0; s < COL.length; s++) lg.addColorStop(((s / COL.length) + o) % 1, COL[s]);
      ctx.strokeStyle = lg; ctx.lineWidth = c.main ? 3 : 2; ctx.globalAlpha = 0.55 + c.glow * 0.45; ctx.stroke(); ctx.globalAlpha = 1;
      // CPU 안쪽 코어 무늬
      if (c.main) {
        for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) {
          var on = (Math.sin(t * 3 + a * 1.7 + b * 2.3) + 1) / 2;
          ctx.fillStyle = "rgba(0,180,255," + (0.08 + on * 0.25) + ")";
          ctx.fillRect(c.x - 60 + a * 30, c.y - 52 + b * 22, 24, 16);
        }
      }
      // 글자
      ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      ctx.font = "800 " + (c.main ? 34 : 22) + "px 'Sofia Sans Condensed', 'Noto Sans KR', sans-serif";
      ctx.fillText(c.name, c.x, c.y + (c.main ? 50 : 4));
      ctx.fillStyle = "rgba(200,215,235,.8)"; ctx.font = "500 " + (c.main ? 14 : 12) + "px 'Noto Sans KR', sans-serif";
      ctx.fillText(c.sub, c.x, c.y + (c.main ? 72 : 22));
      ctx.textAlign = "start";
    });
  }

  function step(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    if (Math.random() < dt * 14 && packets.length < 70) spawn();
    for (var i = packets.length - 1; i >= 0; i--) {
      var k = packets[i]; k.p += (k.v * dt * 600) / k.w.len;
      if (k.p >= 1) { var dst = k.back ? k.w.a : k.w.b; dst.glow = 1; dst.col = k.col; packets.splice(i, 1); }
    }
    chips.forEach(function (c) { c.glow = Math.max(0, c.glow - dt * 1.6); });
    draw();
    requestAnimationFrame(step);
  }

  function start() { if (running || still) return; running = true; last = 0; requestAnimationFrame(step); }
  function stop() { running = false; }

  build(); size();
  if (still) { for (var i = 0; i < 30; i++) { spawn(); packets[i].p = Math.random(); } draw(); }
  else { for (var j = 0; j < 20; j++) { spawn(); packets[j].p = Math.random(); } draw(); }
  addEventListener("resize", function () { size(); draw(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.1 }).observe(cv);
  } else start();
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (cv.getBoundingClientRect().top < innerHeight) start(); });
}
setup(document.getElementById("chipCanvas"), false);
setup(document.getElementById("heroChip"), true);
})();
