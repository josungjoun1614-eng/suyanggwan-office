/* 네트워크 데이터 통신 — 인터넷·라우터·스위치·기기들이 빛 신호(패킷)를 주고받는 움직이는 화면 */
(function () {
function setup(cv, bare) {
if (!cv || !cv.getContext) return;
var ctx = cv.getContext("2d");
var EN = window.ME_LANG === "en";
var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
var COL = ["#ff004c", "#ff7a00", "#ffd600", "#00e07a", "#00b4ff", "#4a6bff", "#c000ff"];
var W = 0, H = 0, t = 0, last = 0, running = false, nodes = {}, links = [], packets = [];

// 기기 배치 (1000 x 560 기준)
var DEF = [
  { id: "cloud", ico: "☁️", ko: "인터넷", en: "Internet", sub: EN ? "Cloud servers" : "클라우드 서버", x: 500, y: 62, w: 210, h: 70, cloud: true },
  { id: "fw", ico: "🛡️", ko: "방화벽", en: "Firewall", sub: EN ? "Security" : "보안", x: 175, y: 190, w: 150, h: 62 },
  { id: "rt", ico: "🔀", ko: "라우터", en: "Router", sub: EN ? "Gateway" : "길잡이", x: 500, y: 190, w: 170, h: 62, main: true },
  { id: "ap", ico: "📶", ko: "와이파이", en: "Wi-Fi AP", sub: EN ? "Wireless" : "무선 공유기", x: 825, y: 190, w: 150, h: 62 },
  { id: "sw", ico: "", ko: "스위치", en: "Switch", sub: EN ? "24-port" : "24포트", x: 500, y: 320, w: 330, h: 58, sw: true },
  { id: "cam", ico: "📷", ko: "CCTV", en: "CCTV", sub: EN ? "Camera" : "카메라", x: 110, y: 470, w: 130, h: 62 },
  { id: "pc", ico: "🖥️", ko: "사무실 PC", en: "Office PC", sub: EN ? "Desktop" : "업무용", x: 300, y: 470, w: 140, h: 62 },
  { id: "nas", ico: "🗄️", ko: "서버", en: "Server", sub: EN ? "NAS storage" : "NAS 저장소", x: 500, y: 470, w: 140, h: 62 },
  { id: "prn", ico: "🖨️", ko: "프린터", en: "Printer", sub: EN ? "Print" : "출력", x: 700, y: 470, w: 140, h: 62 },
  { id: "ph1", ico: "📱", ko: "휴대폰", en: "Phone", sub: "", x: 760, y: 70, w: 110, h: 50, mob: true },
  { id: "ph2", ico: "💻", ko: "노트북", en: "Laptop", sub: "", x: 920, y: 70, w: 110, h: 50, mob: true },
  { id: "ph3", ico: "📱", ko: "태블릿", en: "Tablet", sub: "", x: 900, y: 470, w: 120, h: 62, mob: true }
];

function N(id) { return nodes[id]; }

// 두 기기를 잇는 선: 위아래로 꺾이는 케이블, 또는 무선(곡선)
function link(a, b, kind, lanes, ax, mf) {
  var A = N(a), B = N(b);
  for (var k = 0; k < (lanes || 1); k++) {
    var off = ((lanes || 1) > 1 ? (k - ((lanes || 1) - 1) / 2) * 10 : 0), pts;
    if (kind === "air") {
      var sx = A.x, sy = A.y + (B.y < A.y ? -A.h / 2 : A.h / 2), ex = B.x, ey = B.y + (B.y < A.y ? B.h / 2 : -B.h / 2);
      var cx = (sx + ex) / 2 + (ex > sx ? -40 : 40), cy = (sy + ey) / 2;
      pts = [];
      for (var i = 0; i <= 24; i++) { var u = i / 24, v = 1 - u; pts.push([v * v * sx + 2 * v * u * cx + u * u * ex, v * v * sy + 2 * v * u * cy + u * u * ey]); }
    } else if (Math.abs(A.y - B.y) < 20) { // 옆으로
      var d = B.x > A.x ? 1 : -1;
      pts = [[A.x + d * A.w / 2, A.y + off], [B.x - d * B.w / 2, B.y + off]];
    } else { // 위에서 아래로 꺾여 내려감
      var top = A.y < B.y ? A : B, bot = A.y < B.y ? B : A;
      var x0 = (ax != null ? ax : top.x) + off, y0 = top.y + top.h / 2, x1 = bot.x + off, y1 = bot.y - bot.h / 2, my = y0 + (y1 - y0) * (mf || 0.5);
      pts = [[x0, y0], [x0, my], [x1, my], [x1, y1]];
      if (top !== A) pts.reverse();
    }
    var len = 0, seg = [];
    for (var j = 1; j < pts.length; j++) { var dd = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); seg.push(dd); len += dd; }
    links.push({ pts: pts, seg: seg, len: len, a: A, b: B, air: kind === "air", fiber: kind === "fiber" });
  }
}

function build() {
  DEF.forEach(function (d) { nodes[d.id] = { id: d.id, ico: d.ico, name: EN ? d.en : d.ko, sub: d.sub, x: d.x, y: d.y, w: d.w, h: d.h, main: d.main, sw: d.sw, cloud: d.cloud, mob: d.mob, glow: 0, col: COL[4] }; });
  var sw = N("sw"), port = function (i) { return sw.x - sw.w / 2 + 30 + i * (sw.w - 60) / 3; };
  link("cloud", "rt", "fiber", 3);
  link("fw", "rt", "cable", 2);
  link("rt", "ap", "cable", 2);
  link("rt", "sw", "cable", 3);
  link("sw", "cam", "cable", 1, port(0), 0.3);
  link("sw", "pc", "cable", 1, port(1), 0.62);
  link("sw", "nas", "cable", 2, sw.x);
  link("sw", "prn", "cable", 1, port(2), 0.62);
  link("ap", "ph1", "air"); link("ap", "ph2", "air");
  link("sw", "ph3", "cable", 1, port(3), 0.3);
}

function at(l, p) {
  var d = p * l.len;
  for (var i = 0; i < l.seg.length; i++) {
    if (d <= l.seg[i] || i === l.seg.length - 1) {
      var f = l.seg[i] ? Math.min(1, d / l.seg[i]) : 0, a = l.pts[i], b = l.pts[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    d -= l.seg[i];
  }
  return l.pts[l.pts.length - 1];
}

function hex() { var s = ""; for (var i = 0; i < 4; i++) s += (Math.random() < 0.5 ? "1" : "0"); return s; }
function spawn() {
  var l = links[(Math.random() * links.length) | 0];
  packets.push({ l: l, p: 0, back: Math.random() < 0.5, v: (l.fiber ? 0.7 : 0.4) + Math.random() * 0.4, col: COL[(Math.random() * COL.length) | 0], bits: hex() });
}

function size() {
  var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  W = r.width; H = r.width * 0.56; if (!bare) cv.style.height = H + "px";
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr * W / 1000, 0, 0, dpr * W / 1000, 0, 0);
}

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function rainbow(x, y, w, h) { var g = ctx.createLinearGradient(x, y, x + w, y + h), o = (t * 0.15) % 1; for (var s = 0; s < COL.length; s++) g.addColorStop(((s / COL.length) + o) % 1, COL[s]); return g; }

function draw() {
  if (bare) ctx.clearRect(0, 0, 1000, 560); else { var g = ctx.createLinearGradient(0, 0, 1000, 560); g.addColorStop(0, "#050d1a"); g.addColorStop(1, "#0d0620"); ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 560); }
  // 별처럼 깔린 점
  ctx.fillStyle = "rgba(120,180,255,.10)";
  for (var gx = 12; gx < 1000; gx += 28) for (var gy = 12; gy < 560; gy += 28) ctx.fillRect(gx, gy, 1.4, 1.4);

  // 와이파이 전파 (공유기에서 퍼지는 원)
  var ap = N("ap");
  for (var r = 0; r < 3; r++) {
    var ph = ((t * 0.6 + r / 3) % 1);
    ctx.strokeStyle = "rgba(0,200,255," + (0.35 * (1 - ph)) + ")"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ap.x, ap.y - ap.h / 2, 20 + ph * 110, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }

  // 선
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  links.forEach(function (l) {
    ctx.beginPath(); ctx.moveTo(l.pts[0][0], l.pts[0][1]);
    for (var i = 1; i < l.pts.length; i++) ctx.lineTo(l.pts[i][0], l.pts[i][1]);
    if (l.air) { ctx.setLineDash([4, 7]); ctx.strokeStyle = "rgba(120,220,255,.35)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); return; }
    ctx.strokeStyle = l.fiber ? "rgba(255,180,90,.18)" : "rgba(120,200,255,.15)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = l.fiber ? "rgba(255,200,120,.45)" : "rgba(160,220,255,.32)"; ctx.lineWidth = 1.2; ctx.stroke();
  });

  // 패킷 (빛 신호)
  ctx.globalCompositeOperation = "lighter";
  packets.forEach(function (k) {
    for (var j = 0; j < 10; j++) {
      var pp = k.p - j * 0.014; if (pp < 0) break;
      var q = at(k.l, k.back ? 1 - pp : pp), a = 1 - j / 10;
      ctx.globalAlpha = a * 0.9; ctx.fillStyle = k.col;
      if (j === 0) { ctx.fillRect(q[0] - 5, q[1] - 3.5, 10, 7); } // 머리: 네모난 패킷
      else { ctx.beginPath(); ctx.arc(q[0], q[1], 3 * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
    }
    var h = at(k.l, k.back ? 1 - k.p : k.p);
    ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(h[0], h[1], 14, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = "#fff"; ctx.font = "bold 9px monospace"; ctx.fillText(k.bits, h[0] + 8, h[1] - 7);
  });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

  // 기기
  for (var id in nodes) {
    var c = nodes[id], x = c.x - c.w / 2, y = c.y - c.h / 2;
    if (c.glow > 0.02) { ctx.shadowColor = c.col; ctx.shadowBlur = 30 * c.glow; }
    var bg = ctx.createLinearGradient(x, y, x, y + c.h); bg.addColorStop(0, "#1c2434"); bg.addColorStop(1, "#0b0f18");
    rr(x, y, c.w, c.h, c.cloud ? 35 : c.mob ? 14 : 9); ctx.fillStyle = bg; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = rainbow(x, y, c.w, c.h); ctx.lineWidth = c.main || c.sw || c.cloud ? 2.6 : 1.8;
    ctx.globalAlpha = 0.55 + c.glow * 0.45; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (c.sw) {
      // 스위치 포트 불빛
      for (var p = 0; p < 24; p++) {
        var on = (Math.sin(t * (5 + p % 5) + p * 2.1) > 0.3) || c.glow > 0.5 && p % 3 === 0;
        ctx.fillStyle = on ? COL[p % 7] : "rgba(120,140,170,.25)";
        ctx.fillRect(x + 108 + (p % 12) * 17, y + 14 + ((p / 12) | 0) * 16, 11, 9);
      }
      ctx.fillStyle = "#fff"; ctx.font = "800 20px 'Sofia Sans Condensed','Noto Sans KR',sans-serif"; ctx.fillText(c.name, x + 50, c.y - 6);
      ctx.fillStyle = "rgba(200,215,235,.8)"; ctx.font = "500 11px 'Noto Sans KR',sans-serif"; ctx.fillText(c.sub, x + 50, c.y + 14);
    } else {
      var hasSub = !!c.sub, cy = c.y - (hasSub ? 8 : 0);
      ctx.font = (c.mob ? 18 : 22) + "px sans-serif"; ctx.fillText(c.ico, x + (c.mob ? 22 : 28), c.y);
      ctx.fillStyle = "#fff"; ctx.font = "800 " + (c.main || c.cloud ? 20 : c.mob ? 14 : 16) + "px 'Sofia Sans Condensed','Noto Sans KR',sans-serif";
      ctx.fillText(c.name, c.x + (c.mob ? 12 : 16), cy);
      if (hasSub) { ctx.fillStyle = "rgba(200,215,235,.8)"; ctx.font = "500 11px 'Noto Sans KR',sans-serif"; ctx.fillText(c.sub, c.x + 16, c.y + 14); }
    }
    ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }
}

function step(now) {
  if (!running) return;
  var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
  if (Math.random() < dt * 16 && packets.length < 70) spawn();
  for (var i = packets.length - 1; i >= 0; i--) {
    var k = packets[i]; k.p += (k.v * dt * 520) / k.l.len;
    if (k.p >= 1) { var dst = k.back ? k.l.a : k.l.b; dst.glow = 1; dst.col = k.col; packets.splice(i, 1); }
  }
  for (var id in nodes) nodes[id].glow = Math.max(0, nodes[id].glow - dt * 1.6);
  draw();
  requestAnimationFrame(step);
}
function start() { if (running || still) return; running = true; last = 0; requestAnimationFrame(step); }
function stop() { running = false; }

build(); size();
for (var j = 0; j < 22; j++) { spawn(); packets[j].p = Math.random(); }
draw();
addEventListener("resize", function () { size(); draw(); });
if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.1 }).observe(cv);
else start();
document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (cv.getBoundingClientRect().top < innerHeight) start(); });
}
setup(document.getElementById("netCanvas"), false);
setup(document.getElementById("heroNet"), true);
})();
