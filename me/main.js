(function () {
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var todo = function (t) { return '<span class="todo">' + (t || "준비 중") + "</span>"; };
  var name = S.name || "이름";

  document.title = (S.name ? S.name + " · " : "") + "개인 홈페이지";
  $("mark").textContent = name.charAt(0);
  $("brandName").textContent = name;
  $("footName").textContent = name;
  $("name").innerHTML = S.name ? esc(S.name) : todo("이름 (준비 중)");
  $("role").textContent = S.role || "PERSONAL HOMEPAGE";
  $("tagline").textContent = S.tagline;
  $("intro").innerHTML = S.intro ? esc(S.intro) : todo("자기소개 (준비 중)");
  $("projCount").textContent = S.projects.length;
  $("year").textContent = new Date().getFullYear();

  $("workList").innerHTML = S.work.map(function (w) {
    return "<li><b>" + esc(w[0]) + "</b><p>" + esc(w[1]) + "</p></li>";
  }).join("");

  $("projList").innerHTML = S.projects.map(function (p, i) {
    return '<a class="card" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
      '<span class="idx num">' + String(i + 1).padStart(2, "0") + "</span>" +
      "<h3>" + esc(p.title) + "</h3>" +
      '<p class="region">' + p.tags.map(esc).join(" · ") + "</p>" +
      '<p class="desc">' + esc(p.desc) + "</p>" +
      '<span class="map">사이트 열기 ↗</span></a>';
  }).join("");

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
        return '<button type="button" aria-pressed="' + (c === cur) + '" data-cat="' + esc(c) + '">' + (c ? esc(c) : "전체") + "</button>";
      }).join("") : "";
      draw(items.filter(function (d) { return !cur || d.cat === cur; }));
    };
  };

  var setVids = filtered("vidCats", function (list) {
    $("vidList").innerHTML = list.length ? list.map(function (v) {
      var id = ytId(v.youtube), media;
      if (id) media = '<button type="button" class="vplay" data-yt="' + id + '" aria-label="' + esc(v.title) + ' 재생">' +
        '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy"><span class="vbtn" aria-hidden="true"></span></button>';
      else if (v.file) media = '<video controls preload="metadata" playsinline src="' + esc(safeUrl(v.file)) + '"></video>';
      else media = '<div class="vnone">' + todo("영상 준비 중") + "</div>";
      return '<article class="vcard"><div class="vmedia">' + media + "</div><div class=\"vbody\">" +
        (v.cat || v.date ? '<p class="region">' + esc([v.cat, v.date].filter(Boolean).join(" · ")) + "</p>" : "") +
        "<h3>" + esc(v.title) + "</h3>" + (v.desc ? '<p class="desc">' + esc(v.desc) + "</p>" : "") + "</div></article>";
    }).join("") : '<p class="empty">' + todo("홍보 영상이 준비되면 이곳에서 볼 수 있습니다.") + "</p>";
  });
  $("vidList").addEventListener("click", function (e) {
    var b = e.target.closest(".vplay"); if (!b) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.getAttribute("data-yt") + "?autoplay=1&rel=0";
    f.title = b.getAttribute("aria-label");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    b.replaceWith(f);
  });

  // 사진 전시실: 미리보기 격자 + 크게 보기(앞뒤 넘기기, 키보드 ←→, 휴대폰 밀기)
  var shown = [], at = 0, lb = $("lb");
  var setPhotos = filtered("phoCats", function (list) {
    shown = list;
    $("phoList").innerHTML = list.length ? list.map(function (p, i) {
      return '<button type="button" class="ph" data-i="' + i + '" aria-label="' + esc(p.title) + ' 크게 보기">' +
        '<img src="' + esc(safeUrl(p.thumb || p.src)) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' +
        '<span class="cap">' + esc(p.title) + "</span></button>";
    }).join("") : '<p class="empty">' + todo("사진이 준비되면 이곳에 전시합니다.") + "</p>";
  });
  var openAt = function (i) {
    if (!shown.length) return;
    at = (i + shown.length) % shown.length;
    var p = shown[at];
    $("lbImg").src = safeUrl(p.src); $("lbImg").alt = p.title || "";
    $("lbTitle").textContent = p.title || "";
    $("lbMeta").textContent = [p.cat, p.date].filter(Boolean).join(" · ");
    $("lbDesc").textContent = p.desc || "";
    $("lbCount").textContent = (at + 1) + " / " + shown.length;
    $("lbPrev").hidden = $("lbNext").hidden = shown.length < 2;
    if (!lb.open) { lb.showModal(); document.body.style.overflow = "hidden"; }
  };
  lb.addEventListener("close", function () { document.body.style.overflow = ""; $("lbImg").removeAttribute("src"); });
  $("phoList").addEventListener("click", function (e) { var b = e.target.closest(".ph"); if (b) openAt(+b.getAttribute("data-i")); });
  $("lbClose").onclick = function () { lb.close(); };
  $("lbPrev").onclick = function () { openAt(at - 1); };
  $("lbNext").onclick = function () { openAt(at + 1); };
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); }); // 바깥(어두운 곳) 누르면 닫기
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") openAt(at - 1); if (e.key === "ArrowRight") openAt(at + 1); });
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) openAt(at + (dx < 0 ? 1 : -1));
  });

  var ext = function (d) { var m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(d.name || d.file || ""); return m ? m[1].toUpperCase() : (d.url ? "링크" : ""); };
  var setLib = filtered("libCats", function (list) {
    $("libList").innerHTML = list.length ? list.map(function (d) {
      var isFile = !!d.file, href = safeUrl(d.file || d.url);
      return "<li><time class=\"num\">" + esc(d.date || "") + "</time><div>" +
        (d.cat ? '<span class="region">' + esc(d.cat) + "</span>" : "") +
        "<b>" + esc(d.title) + "</b>" + (d.desc ? "<p>" + esc(d.desc) + "</p>" : "") + "</div>" +
        '<a class="dl" href="' + esc(href) + '"' + (isFile ? ' download="' + esc(d.name || "") + '"' : ' target="_blank" rel="noopener"') + ">" +
        (ext(d) ? '<span class="tag">' + esc(ext(d)) + "</span>" : "") + (isFile ? "내려받기 ↓" : "열기 ↗") + "</a></li>";
    }).join("") : '<li class="empty">' + todo("올릴 자료가 생기면 이곳에 정리합니다.") + "</li>";
  });

  var baseVids = S.videos || [], baseLib = S.library || [], basePho = S.photos || [];
  setVids(baseVids); setLib(baseLib); setPhotos(basePho);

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
        setLib(baseLib.concat(rows.filter(function (r) { return r.kind === "file"; }).map(function (r) {
          var d = map(r);
          if (d.file) d.file += "?download=" + encodeURIComponent(r.file_name || ""); // 원래 파일 이름으로 내려받기
          return d;
        })));
      })
      .catch(function () {});
  }

  var rows = [];
  if (S.email) rows.push("<dt>이메일</dt><dd><a href=\"mailto:" + esc(S.email) + "\">" + esc(S.email) + "</a></dd>");
  if (S.phone) rows.push("<dt>전화</dt><dd><a href=\"tel:" + S.phone.replace(/[^0-9+]/g, "") + "\">" + esc(S.phone) + "</a></dd>");
  if (S.github) rows.push("<dt>GitHub</dt><dd><a href=\"" + esc(S.github) + "\" target=\"_blank\" rel=\"noopener\">" + esc(S.github.replace(/^https?:\/\//, "")) + "</a></dd>");
  if (!S.email && !S.phone && !S.github) rows.unshift("<dt>이메일</dt><dd>" + todo() + "</dd>");
  $("contactInfo").innerHTML = rows.join("");
})();
