(function () {
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // ── 언어: 한국어 / English (머리말 단추로 고름, 이 브라우저에 기억. 주소 ?lang=en 으로도 열림) ──
  var EN = window.ME_LANG === "en";
  var L = function (ko, en) { return EN ? en : ko; };
  // 수양관·폴더 이름 등 화면에 보이는 이름의 영문 (주소 #gallery/… 는 한글 이름 그대로 쓴다)
  var DICT = {
    "삼봉리수양관": "Sambong-ri Retreat Center", "안산수양관": "Ansan Retreat Center", "몽산포수양관": "Mongsanpo Retreat Center",
    "덕정수양관": "Deokjeong Retreat Center", "충주수양관": "Chungju Retreat Center", "청풍기도원": "Cheongpung Prayer House", "한라수양관": "Halla Retreat Center",
    "사진 전시실": "Photo Gallery", "전체 사진": "All Photos", "기타 사진": "Other Photos",
    "홍보 영상": "Promo Videos", "기타 영상": "Other Videos", "자료실": "Library", "전체": "All",
    "웹앱": "Web app", "홈페이지": "Website", "반응형": "Responsive"
  };
  var tr = function (k) { return EN && DICT[k] || k; };
  window.ME_TR = tr;
  // 사진·영상 내려받기는 관리자만. 일반 방문자는 길게 누르기·오른쪽 클릭 저장, 영상 메뉴의 다운로드를 막는다.
  var ADM = false;
  var dlUrl = function (u, name) { // Supabase 공개 파일은 ?download= 를 붙여야 내려받기로 열린다
    u = safeUrl(u); if (!/\/storage\/v1\/object\/public\//.test(u)) return u;
    return u + (u.indexOf("?") < 0 ? "?" : "&") + "download=" + encodeURIComponent(name || "");
  };
  var noSave = function (e) { if (!ADM && e.target.closest && e.target.closest("img, video, .lb figure")) e.preventDefault(); };
  document.addEventListener("contextmenu", noSave);
  document.addEventListener("dragstart", noSave);
  var setAdm = function (on) {
    if (ADM === on) return; ADM = on;
    document.body.classList.toggle("isadm", on);
    document.querySelectorAll("video[controls]").forEach(function (v) {
      if (on) { v.removeAttribute("controlslist"); v.disablePictureInPicture = false; }
      else { v.setAttribute("controlslist", "nodownload noremoteplayback"); v.disablePictureInPicture = true; }
    });
    if (typeof vidsNow !== "undefined" && vidsNow.length) setVids(vidsNow);
  };
  if (EN) document.querySelectorAll("[data-en]").forEach(function (el) { el.textContent = el.getAttribute("data-en"); });
  // 영어 화면에서는 영어 자막·내레이션 영상으로 바꾼다 (data-en-src / data-en-poster)
  if (EN) document.querySelectorAll("a[data-en-href]").forEach(function (a) { a.href = a.getAttribute("data-en-href"); });
  if (EN) document.querySelectorAll("iframe[data-en-src]").forEach(function (f) { f.src = f.getAttribute("data-en-src"); });
  if (EN) document.querySelectorAll("video[data-en-src]").forEach(function (v) {
    if (v.getAttribute("data-en-poster")) v.poster = v.getAttribute("data-en-poster");
    v.src = v.getAttribute("data-en-src");
  });
  if (EN) document.querySelectorAll("[data-en-label]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute("data-en-label")); });
  // KO/EN 은 보통 링크(?lang=ko|en)라 스크립트 없이도 어느 휴대폰에서나 바뀐다.
  // 여기서는 지금 언어 표시만 하고, 단추 사이 빈틈을 눌러도 다른 언어로 가게 한다.
  document.querySelectorAll(".langsw").forEach(function (sw) {
    sw.querySelectorAll("a").forEach(function (a) { a.setAttribute("aria-current", String(a.getAttribute("data-lang") === (EN ? "en" : "ko"))); });
    sw.addEventListener("click", function (e) {
      if (e.target.closest("a")) return; // 링크는 그대로 이동
      location.href = "?lang=" + (EN ? "ko" : "en");
    });
  });

  var todo = function (t) { return '<span class="todo">' + (t || L("준비 중", "Coming soon")) + "</span>"; };
  var NM = L(S.name, S.name_en || S.name);
  var name = NM || "이름";

  document.title = (NM ? NM + " · " : "") + L("성락교회 수양관", "Sungrak Church Retreat Centers");
  $("brandName").textContent = name;
  $("footName").textContent = name;
  $("name").innerHTML = NM ? esc(NM) : todo("이름 (준비 중)");
  $("role").textContent = L(S.role, S.role_en || S.role) || "PERSONAL HOMEPAGE";
  $("tagline").textContent = L(S.tagline, S.tagline_en || S.tagline);
  var INTRO = L(S.intro, S.intro_en || S.intro);
  $("intro").innerHTML = INTRO ? esc(INTRO) : todo("자기소개 (준비 중)");
  $("projCount").textContent = S.projects.length;
  $("year").textContent = new Date().getFullYear();

  $("workList").innerHTML = S.work.map(function (w) {
    return '<li class="hcard"><span class="shine" aria-hidden="true"></span><b>' + esc(L(w[0], w[2] || w[0])) + "</b><p>" + esc(L(w[1], w[3] || w[1])) + "</p></li>";
  }).join("");

  $("projList").innerHTML = S.projects.map(function (p, i) {
    return '<a class="card hcard" href="' + esc(p.url) + '" target="_blank" rel="noopener"><span class="shine" aria-hidden="true"></span>' +
      '<span class="idx num">' + String(i + 1).padStart(2, "0") + "</span>" +
      "<h3>" + esc(L(p.title, p.title_en || p.title)) + "</h3>" +
      '<p class="region">' + p.tags.map(function (t) { return esc(tr(t)); }).join(" · ") + "</p>" +
      '<p class="desc">' + esc(L(p.desc, p.desc_en || p.desc)) + "</p>" +
      '<span class="map">' + L("사이트 열기 ↗", "Visit site ↗") + "</span></a>";
  }).join("") +
    '<a class="card hcard upf" href="admin.html#sphoto"><span class="shine" aria-hidden="true"></span>' +
    '<span class="upico" aria-hidden="true">📂</span>' +
    "<h3>" + L("수양관 사진 올리기", "Upload Retreat Center Photos") + "</h3>" +
    '<p class="region">' + L("관리자 전용 보관함", "Admin-only archive") + "</p>" +
    '<p class="desc">' + L("수양관별 사진을 따로 모아 두는 관리자 전용 보관함입니다. 홈페이지에는 나오지 않으며, 관리자 로그인이 필요합니다.",
      "A private archive of photos for each retreat center. It is not shown on the website and requires an administrator login.") + "</p>" +
    '<span class="map">' + L("사진 올리러 가기 →", "Go to upload →") + "</span></a>";

  // 홀로그램 카드: 마우스를 따라 살짝 기울어짐
  if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    ["workList", "projList"].forEach(function (id) {
      $(id).addEventListener("pointermove", function (e) {
        var c = e.target.closest(".hcard"); if (!c) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty("--ry", (x * 14).toFixed(1) + "deg"); c.style.setProperty("--rx", (-y * 14).toFixed(1) + "deg");
      });
      $(id).addEventListener("pointerout", function (e) {
        var c = e.target.closest(".hcard"); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
      });
    });
  }

  var byDate = function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); };
  var safeUrl = function (u) { return /^(https?:\/\/|files\/|videos\/|photos\/)/i.test(u || "") ? u : "#"; };
  var ytId = function (s) {
    if (!s) return "";
    var m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(s);
    return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : "");
  };

  // 분류 버튼 + 목록을 그리는 공통 도구. set(items)로 언제든 다시 그린다.
  var filtered = function (catsId, draw) {
    var items = [], cur = "";
    $(catsId).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      cur = b.getAttribute("data-cat");
      [].forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      draw(items.filter(function (d) { return !cur || d.cat === cur; }));
    });
    return function set(list) {
      items = list.slice().sort(byDate);
      var cats = [];
      items.forEach(function (d) { if (d.cat && cats.indexOf(d.cat) < 0) cats.push(d.cat); });
      if (cats.indexOf(cur) < 0) cur = "";
      $(catsId).innerHTML = cats.length > 1 ? [""].concat(cats).map(function (c) {
        return '<button type="button" aria-pressed="' + (c === cur) + '" data-cat="' + esc(c) + '">' + (c ? esc(tr(c)) : L("전체", "All")) + "</button>";
      }).join("") : "";
      draw(items.filter(function (d) { return !cur || d.cat === cur; }));
    };
  };

  // 수양관별 앨범: 처음엔 수양관 카드, 카드를 누르면 그 수양관 것만 모아 보여 준다.
  // 주소 끝이 #gallery/수양관이름 (사진) · #videos/수양관이름 (영상) 이면 그 앨범이 바로 열린다 (링크로 보내기 좋음).
  // 소개 아래 영상: 화면에 보이면 소리 없이 재생, 벗어나면 멈춤 (소리는 사용자가 켠다)
  (function () {
    var v = $("introVid"); if (!v || !("IntersectionObserver" in window)) return;
    var mine = false; // 사용자가 직접 멈췄으면 다시 자동 재생하지 않는다
    v.addEventListener("pause", function () { if (!v._auto) mine = true; v._auto = false; });
    v.addEventListener("play", function () { mine = false; });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.5) { if (v.paused && !mine) { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (!v.paused) { v._auto = true; v.pause(); }
      });
    }, { threshold: [0, 0.5] }).observe(v);
  })();

  var PLACES = S.places || [];
  // 사진 전시실·홍보 영상·자료실은 한 줄에 나란히. 하나를 열면(#gallery/… 등) 그것만 넓게 보인다.
  // (다른 hashchange 처리보다 먼저 등록해야 열린 칸으로 바르게 스크롤된다)
  var rowRoute = function () {
    var m = /^#(gallery|videos|library)\/./.exec(location.hash);
    if ($("mediaRow")) $("mediaRow").setAttribute("data-open", m ? m[1] : "");
  };
  addEventListener("hashchange", rowRoute); rowRoute();
  var albums = function (o) { // o: sec, head, list, other, unit, what, cover(item), grid, item(item,i), empty
    var all = [], open = null;
    var placeOf = function (d) { return PLACES.indexOf(d.cat) >= 0 ? d.cat : o.other; };
    var link = function (n) { return "#" + o.sec + "/" + encodeURIComponent(n); };
    var cnt = function (n) { return EN ? n + " " + (n === 1 ? o.unitEn1 : o.unitEn) : n + o.unit; }; // 개수 표시 (영문: 3 photos)
    var draw = function () {
      // o.folder: 처음에는 폴더 하나만 보이고, 열면 수양관 폴더들이 나온다
      if (o.folder && !open) {
        if (o.onOpen) o.onOpen([]);
        $(o.head).innerHTML = '<p class="note">' + L("폴더를 누르면 수양관별 " + o.what + "을 볼 수 있습니다.", "Open the folder to browse " + o.whatEn + " by retreat center.") + "</p>";
        $(o.list).className = "agrid";
        $(o.list).innerHTML = '<a class="alb allb rootb" href="' + link(o.folder) + '">' + (all[0] ? o.cover(all[0]) : '<span class="ph0" aria-hidden="true"></span>') +
          '<span class="acap"><b>📁 ' + esc(tr(o.folder)) + '</b><span class="num">' + (all.length ? cnt(all.length) : L("준비 중", "Coming soon")) + "</span></span></a>";
        return;
      }
      if (open && open !== o.folder) {
        var list = open === o.all ? all : all.filter(function (d) { return placeOf(d) === open; }); // o.all: 모든 수양관을 모은 폴더
        if (o.onOpen) o.onOpen(list);
        $(o.head).innerHTML = '<a class="back" href="' + (o.folder ? link(o.folder) : "#" + o.sec) + '">' + L("← 수양관 목록", "← All retreat centers") + "</a><h3>" + esc(tr(open)) + '</h3><span class="note">' + cnt(list.length) + "</span>";
        $(o.list).className = o.grid;
        $(o.list).innerHTML = list.length ? list.map(o.item).join("") : '<p class="empty">' + todo(L("이 수양관 " + o.what + "이 준비되면 이곳에서 볼 수 있습니다.", "Coming soon: " + o.whatEn + " for this retreat center will appear here.")) + "</p>";
        return;
      }
      if (o.onOpen) o.onOpen([]);
      $(o.head).innerHTML = (o.folder ? '<a class="back" href="#' + o.sec + '">' + L("← 폴더 닫기", "← Close folder") + "</a><h3>📁 " + esc(tr(o.folder)) + "</h3>" : "") +
        '<p class="note">' + L("수양관을 누르면 그곳 " + o.what + "만 모아 볼 수 있습니다.", "Choose a retreat center to see only its " + o.whatEn + ".") + "</p>";
      $(o.list).className = "agrid";
      var names = PLACES.slice();
      if (all.some(function (d) { return placeOf(d) === o.other; })) names.push(o.other);
      var head = "";
      if (o.all && all.length) head = '<a class="alb allb" href="#' + o.sec + "/" + encodeURIComponent(o.all) + '">' + o.cover(all[0]) +
        '<span class="acap"><b>📁 ' + esc(tr(o.all)) + '</b><span class="num">' + cnt(all.length) + "</span></span></a>";
      $(o.list).innerHTML = head + names.map(function (n) {
        var list = all.filter(function (d) { return placeOf(d) === n; }), c = list[0];
        return '<a class="alb' + (list.length ? "" : " none") + '" href="#' + o.sec + "/" + encodeURIComponent(n) + '">' +
          (c ? o.cover(c) : '<span class="ph0" aria-hidden="true"></span>') +
          '<span class="acap"><b>' + esc(tr(n)) + '</b><span class="num">' + (list.length ? cnt(list.length) : L("준비 중", "Coming soon")) + "</span></span></a>";
      }).join("");
    };
    var route = function (scroll) {
      var m = new RegExp("^#" + o.sec + "/(.+)$").exec(location.hash), n = null, was = open;
      if (m) { try { n = decodeURIComponent(m[1]); } catch (e) {} }
      if (n && PLACES.indexOf(n) < 0 && n !== o.other && n !== o.all && n !== o.folder) n = null;
      open = n; draw();
      if (scroll && (open || (was && location.hash === "#" + o.sec))) $(o.sec).scrollIntoView();
    };
    addEventListener("hashchange", function () { route(true); });
    return { set: function (list) { all = list.slice().sort(byDate); draw(); }, route: route };
  };

  var vidMedia = function (v) {
    var id = ytId(v.youtube);
    if (id) return '<button type="button" class="vplay" data-yt="' + id + '" aria-label="' + esc(v.title) + L(" 재생", " – play") + '">' +
      '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy"><span class="vbtn" aria-hidden="true"></span></button>';
    if (v.file) return '<video controls' + (ADM ? "" : ' controlslist="nodownload noremoteplayback" disablepictureinpicture') + ' preload="metadata" playsinline src="' + esc(safeUrl(v.file)) + '"></video>';
    return '<div class="vnone">' + todo(L("영상 준비 중", "Video coming soon")) + "</div>";
  };
  var VID = albums({ sec: "videos", head: "vidHead", list: "vidList", other: "기타 영상", folder: "홍보 영상", unit: "개", what: "영상", unitEn: "videos", unitEn1: "video", whatEn: "videos", grid: "vgrid",
    cover: function (v) {
      var id = ytId(v.youtube);
      return (id ? '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy">'
        : v.file ? '<video class="vcover" muted playsinline preload="metadata" src="' + esc(safeUrl(v.file)) + '#t=1" aria-hidden="true" tabindex="-1"></video>'
        : '<span class="ph0" aria-hidden="true"></span>') + '<span class="vbtn" aria-hidden="true"></span>';
    },
    item: function (v) {
      return '<article class="vcard"><div class="vmedia">' + vidMedia(v) + "</div><div class=\"vbody\">" +
        (v.date ? '<p class="region">' + esc(v.date) + "</p>" : "") +
        "<h3>" + esc(v.title) + "</h3>" + (v.desc ? '<p class="desc">' + esc(v.desc) + "</p>" : "") +
        (v.file ? '<a class="dl adm" href="' + esc(dlUrl(v.file, v.name || v.title + ".mp4")) + '" download="' + esc(v.name || "") + '">' + L("⬇ 내려받기 (관리자)", "⬇ Download (admin)") + "</a>" : "") + "</div></article>";
    } });
  var vidsNow = [], setVids = function (l) { vidsNow = l; VID.set(l); };
  $("vidList").addEventListener("click", function (e) {
    var b = e.target.closest(".vplay"); if (!b) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.getAttribute("data-yt") + "?autoplay=1&rel=0";
    f.title = b.getAttribute("aria-label");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    b.replaceWith(f);
  });

  // 사진 전시실: 앨범을 열면 미리보기 격자 + 크게 보기(앞뒤 넘기기, 키보드 ←→, 휴대폰 밀기)
  var shown = [], at = 0, lb = $("lb");
  var PHO = albums({ sec: "gallery", head: "phoHead", list: "phoList", other: "기타 사진", all: "전체 사진", folder: "사진 전시실", unit: "장", what: "사진", unitEn: "photos", unitEn1: "photo", whatEn: "photos", grid: "pgrid",
    onOpen: function (list) { shown = list; },
    cover: function (p) { return '<img src="' + esc(safeUrl(p.thumb || p.src)) + '" alt="" loading="lazy" decoding="async">'; },
    item: function (p, i) {
      return '<button type="button" class="ph" data-i="' + i + '" aria-label="' + esc(p.title) + L(" 크게 보기", " – view larger") + '">' +
        '<img src="' + esc(safeUrl(p.thumb || p.src)) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' +
        '<span class="cap">' + esc(p.title) + "</span></button>";
    } });
  var setPhotos = PHO.set;
  var route = function (scroll) { PHO.route(scroll); VID.route(scroll); };
  // 자동 넘김(슬라이드 쇼): 사진을 열면 4초마다 다음 사진으로 넘어가고 끝나면 처음으로 돌아간다.
  var DELAY = 4000, play = false, tmr = null;
  var arm = function () {
    clearTimeout(tmr);
    var bar = $("lbBar").firstElementChild, on = play && lb.open && shown.length > 1;
    $("lbBar").hidden = !on; bar.style.animation = "none";
    if (!on) return;
    void bar.offsetWidth; bar.style.animation = "lbprog " + DELAY + "ms linear forwards";
    tmr = setTimeout(function () { openAt(at + 1); }, DELAY);
  };
  var setPlay = function (v) {
    play = !!v; var b = $("lbPlay");
    b.textContent = play ? L("❚❚ 일시정지", "❚❚ Pause") : L("▶ 자동 넘김", "▶ Slideshow");
    b.setAttribute("aria-pressed", play ? "true" : "false");
    b.hidden = shown.length < 2; arm();
  };
  $("lbImg").onload = $("lbImg").onerror = function () { if (lb.open) arm(); }; // 사진이 다 뜬 뒤부터 시간을 잰다

  // 배경음악: 사진을 열면 은은하게 커지며 흐르고, 닫으면 줄어들며 멈춘다. 소리 끄기는 기억해 둔다.
  var bgm = null, fadeT = null, VOL = 0.5, MKEY = "me_bgm_muted";
  var muted = function () { try { return localStorage.getItem(MKEY) === "1"; } catch (x) { return false; } };
  var fadeTo = function (v, done) {
    clearInterval(fadeT); if (!bgm) return;
    fadeT = setInterval(function () {
      var d = v - bgm.volume, s = 0.05;
      if (Math.abs(d) <= s) { bgm.volume = v; clearInterval(fadeT); if (done) done(); } else bgm.volume += d > 0 ? s : -s;
    }, 60);
  };
  var sndBtn = function () {
    var m = muted(), b = $("lbSnd");
    b.textContent = m ? L("🔇 음악 꺼짐", "🔇 Music off") : L("🔊 음악", "🔊 Music"); b.setAttribute("aria-pressed", m ? "false" : "true");
  };
  var musicOn = function () {
    sndBtn(); if (muted()) return;
    if (!bgm) { bgm = new Audio("bgm.m4a?v=1"); bgm.loop = true; bgm.preload = "auto"; bgm.volume = 0; }
    var pr = bgm.play(); if (pr && pr.catch) pr.catch(function () {});
    fadeTo(VOL);
  };
  var musicOff = function () { if (bgm && !bgm.paused) fadeTo(0, function () { bgm.pause(); }); };
  $("lbSnd").onclick = function () {
    try { localStorage.setItem(MKEY, muted() ? "0" : "1"); } catch (x) {}
    if (muted()) { musicOff(); sndBtn(); } else musicOn();
  };
  var openAt = function (i) {
    if (!shown.length) return;
    at = (i + shown.length) % shown.length;
    var p = shown[at];
    clearTimeout(tmr);
    $("lbImg").src = safeUrl(p.src); $("lbImg").alt = p.title || "";
    $("lbDl").href = ADM ? dlUrl(p.src, (p.title || "photo") + ".jpg") : "#";
    if (shown.length > 1) { var nx = new Image(); nx.src = safeUrl(shown[(at + 1) % shown.length].src); } // 다음 사진 미리 받기
    $("lbTitle").textContent = p.title || "";
    $("lbMeta").textContent = [tr(p.cat), p.date].filter(Boolean).join(" · ");
    $("lbDesc").textContent = p.desc || "";
    $("lbCount").textContent = (at + 1) + " / " + shown.length;
    $("lbPrev").hidden = $("lbNext").hidden = shown.length < 2;
    if (!lb.open) { lb.showModal(); document.body.style.overflow = "hidden"; }
  };
  lb.addEventListener("close", function () { clearTimeout(tmr); play = false; musicOff(); document.body.style.overflow = ""; $("lbImg").removeAttribute("src"); });
  $("phoList").addEventListener("click", function (e) { var b = e.target.closest(".ph"); if (b) { openAt(+b.getAttribute("data-i")); setPlay(true); musicOn(); } });
  $("lbPlay").onclick = function () { setPlay(!play); };
  $("lbClose").onclick = function () { lb.close(); };
  $("lbPrev").onclick = function () { openAt(at - 1); };
  $("lbNext").onclick = function () { openAt(at + 1); };
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); }); // 바깥(어두운 곳) 누르면 닫기
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") openAt(at - 1); if (e.key === "ArrowRight") openAt(at + 1); if (e.key === " " && e.target === lb) { e.preventDefault(); setPlay(!play); } });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { clearTimeout(tmr); if (bgm) bgm.pause(); } else if (lb.open) { arm(); if (bgm && !muted()) { var pr = bgm.play(); if (pr && pr.catch) pr.catch(function () {}); } } });
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) openAt(at + (dx < 0 ? 1 : -1));
  });

  var ext = function (d) { var m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(d.name || d.file || ""); return m ? m[1].toUpperCase() : (d.url ? L("링크", "Link") : ""); };
  // 자료를 화면에서 바로 보기: PDF·사진·영상·글은 그대로, 한글이 아닌 오피스 문서(워드·엑셀·파워포인트)는 마이크로소프트 보기로.
  var viewKind = function (d) {
    if (!d.file && !d.priv) return "";
    var e = ext(d).toLowerCase(), src = d.priv ? "https://" : (d.view || d.file);
    if (e === "pdf") return "pdf";
    if (/^(jpe?g|png|gif|webp|svg)$/.test(e)) return "img";
    if (/^(mp4|webm)$/.test(e)) return "video";
    if (/^(mp3|m4a|wav|ogg)$/.test(e)) return "audio";
    if (e === "txt") return "pdf";
    if (/^(docx?|xlsx?|pptx?)$/.test(e) && /^https:\/\//.test(src)) return "office";
    return "";
  };
  var libShown = [], fv = $("fv");
  // 자료실도 폴더 하나로: 처음엔 폴더만 보이고, 누르면(#library/자료실) 자료 목록이 열린다
  var LIBF = "자료실", libAll = [], libOpen = false, libAdmin = false, libMsg = "";
  var drawLibFolder = function () {
    $("libFolder").hidden = libOpen; $("libBody").hidden = !libOpen; $("libCats").hidden = !libOpen;
    $("libHead").innerHTML = libOpen
      ? '<a class="back" href="#library">' + L("← 폴더 닫기", "← Close folder") + "</a><h3>📁 " + esc(tr(LIBF)) + '</h3><span class="note">' + libAll.length + L("개", libAll.length === 1 ? " file" : " files") + "</span>"
      : '<p class="note">' + (libAdmin ? L("폴더를 누르면 자료 목록을 볼 수 있습니다.", "Open the folder to see the files.")
        : L("🔒 자료실은 관리자만 보고 내려받을 수 있습니다. 폴더를 누르고 관리자 계정으로 로그인하세요.", "🔒 The library is for administrators only. Open the folder and sign in with an admin account.")) + "</p>";
    $("libFolder").innerHTML = libOpen ? "" : '<a class="alb allb rootb libf" href="#library/' + encodeURIComponent(LIBF) + '"><span class="ph0" aria-hidden="true"></span>' +
      '<span class="libicon" aria-hidden="true">📂</span><span class="acap"><b>📁 ' + esc(tr(LIBF)) + '</b><span class="num">' + (!libAdmin ? L("🔒 관리자 전용", "🔒 Admins only") : libAll.length ? libAll.length + L("개", libAll.length === 1 ? " file" : " files") : L("준비 중", "Coming soon")) + "</span></span></a>";
  };
  var libRoute = function (scroll) {
    var was = libOpen, h = location.hash;
    libOpen = h === "#library/" + encodeURIComponent(LIBF) || h === "#library/" + LIBF;
    drawLibFolder();
    if (scroll && (libOpen || (was && h === "#library"))) $("library").scrollIntoView();
  };
  addEventListener("hashchange", function () { libRoute(true); });
  var setLib = function (list) { libAll = list; setLib0(list); drawLibFolder(); };
  var setLib0 = filtered("libCats", function (list) {
    libShown = list;
    if (!libAdmin) {
      $("libList").innerHTML = '<li class="empty"><p>' + (libMsg || L("🔒 자료실은 관리자만 보고 내려받을 수 있습니다.", "🔒 The library is for administrators only.")) + "</p>" +
        '<button type="button" class="dl" id="libLogin">' + L("관리자 로그인", "Admin sign-in") + "</button></li>";
      return;
    }
    $("libList").innerHTML = list.length ? list.map(function (d, i) {
      var isFile = !!(d.file || d.priv), href = safeUrl(d.file || d.url), vk = viewKind(d);
      var tag = ext(d) ? '<span class="tag">' + esc(ext(d)) + "</span>" : "";
      return "<li><time class=\"num\">" + esc(d.date || "") + "</time><div>" +
        (d.cat ? '<span class="region">' + esc(tr(d.cat)) + "</span>" : "") +
        "<b>" + esc(d.title) + "</b>" + (d.desc ? "<p>" + esc(d.desc) + "</p>" : "") +
        (d.priv ? '<span class="lock">' + L("🔒 관리자 전용", "🔒 Admins only") + "</span>" : "") + "</div>" +
        '<span class="dls">' + (vk ? '<button type="button" class="dl see" data-i="' + i + '">' + L("보기", "View") + "</button>" : "") +
        (d.priv ? '<button type="button" class="dl get" data-i="' + i + '">' + tag + L("내려받기 ↓", "Download ↓") + "</button>"
          : '<a class="dl" href="' + esc(href) + '"' + (isFile ? ' download="' + esc(d.name || "") + '"' : ' target="_blank" rel="noopener"') + ">" +
            tag + (isFile ? L("내려받기 ↓", "Download ↓") : L("열기 ↗", "Open ↗")) + "</a>") + "</span></li>";
    }).join("") : '<li class="empty">' + todo(L("올릴 자료가 생기면 이곳에 정리합니다.", "Files will be listed here when available.")) + "</li>";
  });
  // 자료실 파일은 비공개 보관함(me-private)에 있다. 사무 자동화 계정으로 로그인해야 잠깐 쓸 수 있는 주소를 받는다.
  var CF = window.OW_CONFIG || {}, KEYS = "me_lib_session", lg = $("lg"), lgWant = null;
  var getTok = function () {
    try { var t = JSON.parse(sessionStorage.getItem(KEYS) || "null"); return t && t.exp > Date.now() / 1000 + 60 ? t : null; } catch (x) { return null; }
  };
  var showWho = function () {
    var t = getTok();
    $("libWho").innerHTML = t ? "<span>" + esc(t.id) + L(" 로그인됨", " signed in") + "</span><button type=\"button\" id=\"libOut\">" + L("로그아웃", "Sign out") + "</button>" : "";
    if (t) $("libOut").onclick = function () { sessionStorage.removeItem(KEYS); showWho(); adminInfo(); libLoad(); };
  };
  var signed = async function (d, t) {
    var path = d.priv.split("/").map(encodeURIComponent).join("/");
    var r = await fetch(CF.url + "/storage/v1/object/sign/me-private/" + path, {
      method: "POST", headers: { apikey: CF.key, Authorization: "Bearer " + t.tok, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 3600 })
    });
    var j = await r.json().catch(function () { return {}; });
    // 로그인이 끝났거나 잘못된 표: 다시 로그인하게 한다
    if (r.status === 401 || r.status === 403 || /^40[13]$/.test(String(j.statusCode || "")) || /jw[st]|expired|token/i.test(j.message || "")) { sessionStorage.removeItem(KEYS); showWho(); return null; }
    if (!r.ok || !j.signedURL) throw new Error(/not.?found|denied|unauthor/i.test(j.message || j.error || "") ? L("이 계정으로는 열 수 없는 자료입니다.", "This account cannot open this file.") : (j.message || "HTTP " + r.status));
    var u = CF.url + "/storage/v1" + j.signedURL;
    return { view: u, file: u + "&download=" + encodeURIComponent(d.name || "") };
  };
  var askLogin = function (fn) {
    lgWant = fn; $("lgErr").textContent = ""; $("lgPw").value = "";
    lg.showModal(); setTimeout(function () { $("lgId").focus(); }, 30);
  };
  var withFile = async function (d, fn) {
    var t = getTok();
    if (!t) return askLogin(function () { withFile(d, fn); });
    try {
      var u = await signed(d, t);
      if (!u) return askLogin(function () { withFile(d, fn); });
      fn(u);
    } catch (ex) { alert(L("자료를 열지 못했습니다: ", "Could not open the file: ") + (ex.message || ex)); }
  };
  $("lgForm").onsubmit = async function (e) {
    e.preventDefault();
    var id = $("lgId").value.trim(), pw = $("lgPw").value, btn = $("lgGo");
    if (!id || !pw) { $("lgErr").textContent = L("아이디와 비밀번호를 넣어 주세요.", "Enter your ID and password."); return; }
    btn.disabled = true; btn.textContent = L("확인하는 중…", "Checking…"); $("lgErr").textContent = "";
    try {
      var r = await fetch(CF.url + "/auth/v1/token?grant_type=password", {
        method: "POST", headers: { apikey: CF.key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: id.indexOf("@") >= 0 ? id : id + "@suyanggwan.local", password: pw })
      });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || !j.access_token) { $("lgErr").textContent = /banned/i.test(j.msg || j.error_description || j.message || "") ? L("사용이 중지된 계정입니다.", "This account is disabled.") : L("아이디 또는 비밀번호가 맞지 않습니다.", "Incorrect ID or password."); return; }
      sessionStorage.setItem(KEYS, JSON.stringify({ id: id.split("@")[0], tok: j.access_token, exp: j.expires_at || (Date.now() / 1000 + (j.expires_in || 3600)) }));
      $("lgPw").value = ""; lg.close(); showWho(); adminInfo(); libLoad();
      var f = lgWant; lgWant = null; if (f) f();
    } catch (ex) { $("lgErr").textContent = L("연결하지 못했습니다. 잠시 뒤 다시 해 주세요.", "Could not connect. Please try again shortly."); }
    finally { btn.disabled = false; btn.textContent = L("로그인", "Sign in"); }
  };
  $("lgClose").onclick = function () { lgWant = null; lg.close(); };
  lg.addEventListener("click", function (e) { if (e.target === lg) { lgWant = null; lg.close(); } });
  showWho();

  $("libList").addEventListener("click", function (e) {
    if (e.target.closest("#libLogin")) return askLogin(null);
    var g = e.target.closest(".get");
    if (g) {
      var dd = libShown[+g.getAttribute("data-i")]; if (!dd) return;
      return withFile(dd, function (u) { var a = document.createElement("a"); a.href = u.file; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); });
    }
    var b = e.target.closest(".see"); if (!b) return;
    var d = libShown[+b.getAttribute("data-i")]; if (!d) return;
    if (d.priv) return withFile(d, function (u) { openView(Object.assign({}, d, { priv: null, view: u.view, file: u.file })); });
    openView(d);
  });
  function openView(d) {
    var src = safeUrl(d.view || d.file), vk = viewKind(d), body;
    if (vk === "img") body = '<img src="' + esc(src) + '" alt="' + esc(d.title) + '">';
    else if (vk === "video") body = '<video controls autoplay playsinline src="' + esc(src) + '"></video>';
    else if (vk === "audio") body = '<audio controls autoplay src="' + esc(src) + '"></audio>';
    else if (vk === "office") body = '<iframe title="' + esc(d.title) + '" src="https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(src) + '"></iframe>';
    else body = '<iframe title="' + esc(d.title) + '" src="' + esc(src) + '"></iframe>';
    $("fvTitle").textContent = d.title || "";
    $("fvBody").innerHTML = body;
    $("fvOpen").href = src;
    $("fvDl").href = safeUrl(d.file); $("fvDl").setAttribute("download", d.name || "");
    if (!fv.open) fv.showModal(); document.body.style.overflow = "hidden";
  }
  $("fvClose").onclick = function () { fv.close(); };
  fv.addEventListener("click", function (e) { if (e.target === fv) fv.close(); });
  fv.addEventListener("close", function () { if (fv.open) return; $("fvBody").innerHTML = ""; document.body.style.overflow = ""; }); // 바로 다른 자료를 열었으면 지우지 않음

  var baseVids = S.videos || [], baseLib = S.library || [], basePho = S.photos || [];
  setVids(baseVids); setLib(baseLib); setPhotos(basePho); route(true); libRoute(true);

  // 관리자가 올린 글(Supabase me_posts)을 더한다. 실패해도 site.js 내용은 그대로 보인다.
  var C = window.OW_CONFIG;
  if (C && C.url && C.key && window.fetch) {
    fetch(C.url + "/rest/v1/me_posts?select=*&order=date.desc", { headers: { apikey: C.key, Authorization: "Bearer " + C.key } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) return;
        var pub = function (p) { return p ? C.url + "/storage/v1/object/public/me-public/" + p.split("/").map(encodeURIComponent).join("/") : ""; };
        var map = function (r) { return { title: r.title, cat: r.cat, date: r.date, desc: r.description, youtube: r.youtube, url: r.url, file: pub(r.file_path), name: r.file_name }; };
        setPhotos(basePho.concat(rows.filter(function (r) { return r.kind === "photo" && r.file_path; }).map(function (r) {
          var d = map(r); d.src = d.file; d.thumb = pub(r.file_path.replace(/\.jpg$/, "_t.jpg")); return d;
        })));
        setVids(baseVids.concat(rows.filter(function (r) { return r.kind === "video"; }).map(map)));
      })
      .catch(function () {});
  }

  var rows = [];
  if (S.email) rows.push("<dt>" + L("이메일", "Email") + "</dt><dd><a href=\"mailto:" + esc(S.email) + "\">" + esc(S.email) + "</a></dd>");
  if (S.phone) rows.push("<dt>" + L("전화", "Phone") + "</dt><dd><a href=\"tel:" + S.phone.replace(/[^0-9+]/g, "") + "\">" + esc(S.phone) + "</a></dd>");
  if (!S.email && !S.phone) rows.unshift("<dt>" + L("이메일", "Email") + "</dt><dd>" + todo() + "</dd>");
  $("contactInfo").innerHTML = rows.join("");
  adminInfo();

  // 자료실: 본부 관리자로 로그인했을 때만 목록을 불러온다 (Supabase 정책도 본부 관리자만 허용).
  // 수양관 계정이나 비로그인은 목록·파일 모두 받을 수 없다.
  function libLoad() {
    var toks = adminTokens();
    libAdmin = false; libMsg = ""; setAdm(false);
    if (!toks.length || !CF.url || !window.fetch) { setLib(baseLib); return; }
    var H = function (t) { return { headers: { apikey: CF.key, Authorization: "Bearer " + t } }; };
    (function next(i) {
      if (i >= toks.length) {
        libMsg = L("이 계정으로는 자료실을 볼 수 없습니다. 자료실은 관리자만 보고 내려받을 수 있습니다.", "This account cannot open the library. It is for administrators only.");
        setLib(baseLib); return;
      }
      fetch(CF.url + "/rest/v1/rpc/ow_is_hq_admin", { method: "POST", headers: { apikey: CF.key, Authorization: "Bearer " + toks[i], "Content-Type": "application/json" }, body: "{}" })
        .then(function (r) { return r.ok ? r.json() : false; })
        .then(function (ok) {
          if (ok !== true) return next(i + 1);
          setAdm(true);
          return fetch(CF.url + "/rest/v1/me_posts?select=*&kind=eq.file&order=date.desc", H(toks[i]))
            .then(function (r) { return r.ok ? r.json() : []; })
            .then(function (rows) {
              libAdmin = true;
              setLib(baseLib.concat((Array.isArray(rows) ? rows : []).map(function (r) {
                return { title: r.title, cat: r.cat, date: r.date, desc: r.description, url: r.url, file: "", priv: r.file_path || null, name: r.file_name };
              })));
            });
        })
        .catch(function () { next(i + 1); });
    })(0);
  }
  libLoad();

  // 관리자에게만: GitHub 주소는 Supabase 표 me_admin_info(관리자만 읽기)에서 가져온다.
  // 관리 페이지나 자료실에서 관리자 계정으로 로그인해 있으면 연락처에 나타난다.
  function adminTokens() {
    var out = [], t = getTok(); if (t) out.push(t.tok);
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!/^sb-.*-auth-token$/.test(k)) continue;
        var s = JSON.parse(localStorage.getItem(k) || "null");
        if (s && s.access_token && (!s.expires_at || s.expires_at > Date.now() / 1000 + 30)) out.push(s.access_token);
      }
    } catch (x) {}
    return out;
  }
  function adminInfo() {
    var old = document.getElementById("ghRow"); if (old) { old.previousElementSibling.remove(); old.remove(); }
    return; // GitHub 행은 표시하지 않음 (요청에 따라 숨김)
    var toks = adminTokens(); if (!toks.length || !CF.url || !window.fetch) return;
    (function next(i) {
      if (i >= toks.length) return;
      fetch(CF.url + "/rest/v1/me_admin_info?select=github&id=eq.1", { headers: { apikey: CF.key, Authorization: "Bearer " + toks[i] } })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (a) {
          var g = a && a[0] && a[0].github;
          if (!g || !/^https:\/\//.test(g)) return next(i + 1);
          if (document.getElementById("ghRow")) return;
          $("contactInfo").insertAdjacentHTML("beforeend", "<dt>GitHub</dt><dd id=\"ghRow\"><a href=\"" + esc(g) + "\" target=\"_blank\" rel=\"noopener\">" + esc(g.replace(/^https?:\/\//, "")) + "</a> <span class=\"adminonly\">" + L("관리자만 보임", "Admins only") + "</span></dd>");
        })
        .catch(function () { next(i + 1); });
    })(0);
  }
})();
