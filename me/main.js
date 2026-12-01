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
