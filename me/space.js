// 움직이는 우주 배경 (별 · 성운 · 행성 · 별똥별) — <canvas class="space"> 마다 그립니다.
// data-planet="0" 이면 행성 없이 별과 성운만 그립니다.
document.querySelectorAll("canvas.space").forEach(function (cv) {
  if (!cv.getContext) return;
  const cx = cv.getContext("2d");
  const withPlanet = cv.dataset.planet !== "0";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, D = 1, stars = [], dust = [], shoots = [], run = true, last = 0, t0 = performance.now();

  const rnd = (a, b) => a + Math.random() * (b - a);
  const TINTS = ["255,255,255", "200,220,255", "255,236,210", "180,200,255", "255,210,190"];

  function size() {
    const r = cv.getBoundingClientRect();
    D = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    cx.setTransform(D, 0, 0, D, 0, 0);
    const n = Math.round(W * H / 2200);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      z: Math.random() ** 2,                       // 0 멀리 ~ 1 가까이
      tw: rnd(0, Math.PI * 2), sp: rnd(.6, 2.2),
      c: TINTS[(Math.random() * TINTS.length) | 0]
    }));
    dust = Array.from({ length: 5 }, (_, i) => ({
      x: rnd(.05, .95), y: rnd(.1, .9), r: rnd(.25, .5),
      c: ["120,80,255", "255,74,28", "40,150,255", "255,60,140", "80,220,200"][i], a: rnd(.10, .18), ph: rnd(0, 6)
    }));
    if (still) draw(0);
  }

  function planet(t) {
    const narrow = W < 700;   // 휴대폰: 글자를 가리지 않도록 작게 구석으로
    const r = narrow ? W * .26 : Math.min(W, H) * .32 + 40;
    const px = narrow ? W - r * .15 : W - r * .55, py = narrow ? r * .45 : H * .18 + r * .1;
    // 대기 빛
    const g = cx.createRadialGradient(px, py, r * .9, px, py, r * 1.35);
    g.addColorStop(0, "rgba(255,120,70,.28)"); g.addColorStop(1, "rgba(255,120,70,0)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(px, py, r * 1.35, 0, 7); cx.fill();
    // 몸체
    cx.save(); cx.beginPath(); cx.arc(px, py, r, 0, 7); cx.clip();
    const b = cx.createRadialGradient(px - r * .45, py - r * .4, r * .1, px, py, r);
    b.addColorStop(0, "#ff8a5c"); b.addColorStop(.45, "#c2381a"); b.addColorStop(1, "#2a0a12");
    cx.fillStyle = b; cx.fillRect(px - r, py - r, r * 2, r * 2);
    // 천천히 도는 줄무늬
    cx.globalAlpha = .08; cx.strokeStyle = "#ffd2b8";
    for (let i = -6; i <= 6; i++) {
      const yy = py + i * r * .16 + Math.sin(t * .00025 + i) * r * .03;
      cx.lineWidth = r * (.03 + .02 * Math.sin(i * 1.7)); cx.beginPath();
      cx.ellipse(px + Math.sin(t * .0001) * r * .1, yy, r * 1.2, r * .05, 0, 0, 7); cx.stroke();
    }
    // 그림자
    cx.globalAlpha = 1;
    const s = cx.createRadialGradient(px - r * .6, py - r * .5, r * .2, px - r * .2, py - r * .1, r * 1.5);
    s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(.6, "rgba(4,4,16,.25)"); s.addColorStop(1, "rgba(4,4,16,.92)");
    cx.fillStyle = s; cx.fillRect(px - r, py - r, r * 2, r * 2);
    cx.restore();
    // 고리
    cx.save(); cx.translate(px, py); cx.rotate(-.35);
    cx.strokeStyle = "rgba(255,210,180,.35)"; cx.lineWidth = Math.max(1.5, r * .035);
    cx.beginPath(); cx.ellipse(0, 0, r * 1.7, r * .32, 0, Math.PI * 1.04, Math.PI * 1.96, true); cx.stroke();
    cx.strokeStyle = "rgba(255,210,180,.18)"; cx.lineWidth = Math.max(1, r * .02);
    cx.beginPath(); cx.ellipse(0, 0, r * 1.95, r * .38, 0, Math.PI * 1.04, Math.PI * 1.96, true); cx.stroke();
    cx.restore();
  }

  function draw(t) {
    cx.clearRect(0, 0, W, H);
    // 성운
    cx.globalCompositeOperation = "lighter";
    for (const d of dust) {
      const x = (d.x + Math.sin(t * .00004 + d.ph) * .04) * W, y = (d.y + Math.cos(t * .00003 + d.ph) * .05) * H, r = d.r * Math.max(W, H);
      const g = cx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${d.c},${d.a})`); g.addColorStop(1, `rgba(${d.c},0)`);
      cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 별 (가까운 별일수록 빠르게 흐름)
    for (const s of stars) {
      if (!still) { s.x -= (.02 + s.z * .22) * 1.0; if (s.x < -2) { s.x = W + 2; s.y = Math.random() * H; } }
      const a = (.35 + s.z * .65) * (.65 + .35 * Math.sin(s.tw + t * .001 * s.sp));
      const r = .4 + s.z * 1.5;
      cx.fillStyle = `rgba(${s.c},${a})`;
      cx.beginPath(); cx.arc(s.x, s.y, r, 0, 7); cx.fill();
      if (s.z > .85) { cx.fillStyle = `rgba(${s.c},${a * .15})`; cx.beginPath(); cx.arc(s.x, s.y, r * 4, 0, 7); cx.fill(); }
    }
    cx.globalCompositeOperation = "source-over";
    if (withPlanet) planet(t);
    // 별똥별
    cx.globalCompositeOperation = "lighter";
    if (!still && Math.random() < .006 && shoots.length < 2)
      shoots.push({ x: rnd(W * .2, W * 1.1), y: rnd(-20, H * .4), vx: -rnd(7, 12), vy: rnd(2.5, 4.5), life: 1 });
    shoots = shoots.filter(m => m.life > 0);
    for (const m of shoots) {
      m.x += m.vx; m.y += m.vy; m.life -= .012;
      const g = cx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
      g.addColorStop(0, `rgba(255,255,255,${m.life})`); g.addColorStop(1, "rgba(255,255,255,0)");
      cx.strokeStyle = g; cx.lineWidth = 1.6; cx.beginPath();
      cx.moveTo(m.x, m.y); cx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); cx.stroke();
    }
    cx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    if (!run) return;
    if (now - last > 30) { draw(now - t0); last = now; }   // 약 30fps로 가볍게
    requestAnimationFrame(loop);
  }
  function start() { if (!still && !run) { run = true; requestAnimationFrame(loop); } }

  addEventListener("resize", size);
  size();
  if (still) { run = false; return; }
  // 화면 밖이거나 탭이 가려지면 멈춤
  new IntersectionObserver(e => { e[0].isIntersecting && !document.hidden ? start() : (run = false); }).observe(cv);
  document.addEventListener("visibilitychange", () => document.hidden ? (run = false) : start());
  requestAnimationFrame(loop);
});
