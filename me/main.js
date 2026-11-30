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

  var rows = [];
  if (S.email) rows.push("<dt>이메일</dt><dd><a href=\"mailto:" + esc(S.email) + "\">" + esc(S.email) + "</a></dd>");
  if (S.phone) rows.push("<dt>전화</dt><dd><a href=\"tel:" + S.phone.replace(/[^0-9+]/g, "") + "\">" + esc(S.phone) + "</a></dd>");
  if (S.github) rows.push("<dt>GitHub</dt><dd><a href=\"" + esc(S.github) + "\" target=\"_blank\" rel=\"noopener\">" + esc(S.github.replace(/^https?:\/\//, "")) + "</a></dd>");
  if (!S.email && !S.phone && !S.github) rows.unshift("<dt>이메일</dt><dd>" + todo() + "</dd>");
  $("contactInfo").innerHTML = rows.join("");
})();
