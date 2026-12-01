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
  var ytId = function (s) {
    if (!s) return "";
    var m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(s);
    return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : "");
  };
  var vids = (S.videos || []).slice().sort(byDate);
  var vcats = [];
  vids.forEach(function (v) { if (v.cat && vcats.indexOf(v.cat) < 0) vcats.push(v.cat); });
  var drawVids = function (cat) {
    var list = vids.filter(function (v) { return !cat || v.cat === cat; });
    $("vidList").innerHTML = list.length ? list.map(function (v, i) {
      var id = ytId(v.youtube), media;
      if (id) media = '<button type="button" class="vplay" data-yt="' + id + '" aria-label="' + esc(v.title) + ' 재생">' +
        '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy"><span class="vbtn" aria-hidden="true"></span></button>';
      else if (v.file) media = '<video controls preload="metadata" playsinline src="' + esc(v.file) + '"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : "") + "></video>";
      else media = '<div class="vnone">' + todo("영상 준비 중") + "</div>";
      return '<article class="vcard"><div class="vmedia">' + media + "</div><div class=\"vbody\">" +
        (v.cat || v.date ? '<p class="region">' + esc([v.cat, v.date].filter(Boolean).join(" · ")) + "</p>" : "") +
        "<h3>" + esc(v.title) + "</h3>" + (v.desc ? '<p class="desc">' + esc(v.desc) + "</p>" : "") + "</div></article>";
    }).join("") : '<p class="empty">' + todo("홍보 영상이 준비되면 이곳에서 볼 수 있습니다.") + "</p>";
  };
  $("vidCats").innerHTML = vcats.length > 1 ? ['<button type="button" aria-pressed="true" data-cat="">전체</button>'].concat(vcats.map(function (c) {
    return '<button type="button" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
  })).join("") : "";
  $("vidCats").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    [].forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    drawVids(b.getAttribute("data-cat"));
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
  drawVids("");

  var lib = (S.library || []).slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  var cats = [];
  lib.forEach(function (d) { if (d.cat && cats.indexOf(d.cat) < 0) cats.push(d.cat); });
  var ext = function (d) { var m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(d.file || ""); return m ? m[1].toUpperCase() : (d.url ? "링크" : ""); };
  var drawLib = function (cat) {
    var list = lib.filter(function (d) { return !cat || d.cat === cat; });
    $("libList").innerHTML = list.length ? list.map(function (d) {
      var href = d.file || d.url || "#", isFile = !!d.file;
      return "<li><time class=\"num\">" + esc(d.date || "") + "</time><div>" +
        (d.cat ? '<span class="region">' + esc(d.cat) + "</span>" : "") +
        "<b>" + esc(d.title) + "</b>" + (d.desc ? "<p>" + esc(d.desc) + "</p>" : "") + "</div>" +
        '<a class="dl" href="' + esc(href) + '"' + (isFile ? " download" : ' target="_blank" rel="noopener"') + ">" +
        (ext(d) ? '<span class="tag">' + esc(ext(d)) + "</span>" : "") + (isFile ? "내려받기 ↓" : "열기 ↗") + "</a></li>";
    }).join("") : '<li class="empty">' + todo("올릴 자료가 생기면 이곳에 정리합니다.") + "</li>";
  };
  $("libCats").innerHTML = cats.length > 1 ? ['<button type="button" aria-pressed="true" data-cat="">전체</button>'].concat(cats.map(function (c) {
    return '<button type="button" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
  })).join("") : "";
  $("libCats").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    [].forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    drawLib(b.getAttribute("data-cat"));
  });
  drawLib("");

  var rows = [];
  if (S.email) rows.push("<dt>이메일</dt><dd><a href=\"mailto:" + esc(S.email) + "\">" + esc(S.email) + "</a></dd>");
  if (S.phone) rows.push("<dt>전화</dt><dd><a href=\"tel:" + S.phone.replace(/[^0-9+]/g, "") + "\">" + esc(S.phone) + "</a></dd>");
  if (S.github) rows.push("<dt>GitHub</dt><dd><a href=\"" + esc(S.github) + "\" target=\"_blank\" rel=\"noopener\">" + esc(S.github.replace(/^https?:\/\//, "")) + "</a></dd>");
  if (!S.email && !S.phone && !S.github) rows.unshift("<dt>이메일</dt><dd>" + todo() + "</dd>");
  $("contactInfo").innerHTML = rows.join("");
})();
