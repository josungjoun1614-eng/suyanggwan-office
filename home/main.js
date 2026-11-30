(function () {
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var tel = function (p) { return p ? '<a href="tel:' + p.replace(/[^0-9+]/g, "") + '">' + esc(p) + "</a>" : '<span class="todo">준비 중</span>'; };

  $("name").textContent = S.name;
  $("footName").textContent = S.name;
  $("tagline").textContent = S.tagline;
  $("intro").textContent = S.intro;
  $("count").textContent = S.places.length;
  $("year").textContent = new Date().getFullYear();
  $("officeLink").href = S.officeUrl;

  $("placeList").innerHTML = S.places.map(function (p, i) {
    var q = encodeURIComponent(p.address || p.name);
    return '<article class="card">' +
      '<span class="idx num">' + String(i + 1).padStart(2, "0") + "</span>" +
      "<h3>" + esc(p.name) + "</h3>" +
      '<p class="region">' + (esc(p.region) || '<span class="todo">지역 준비 중</span>') + "</p>" +
      (p.note ? "<p>" + esc(p.note) + "</p>" : "") +
      "<dl><dt>주소</dt><dd>" + (esc(p.address) || '<span class="todo">준비 중</span>') + "</dd>" +
      "<dt>전화</dt><dd>" + tel(p.phone) + "</dd></dl>" +
      '<a class="map" target="_blank" rel="noopener" href="https://map.naver.com/p/search/' + q + '">지도에서 보기 ↗</a>' +
      "</article>";
  }).join("");

  $("steps").innerHTML = S.steps.map(function (s) {
    return "<li><b>" + esc(s[0]) + "</b><p>" + esc(s[1]) + "</p></li>";
  }).join("");

  $("notices").innerHTML = S.notices.length ? S.notices.map(function (n) {
    return '<li><time class="num">' + esc(n.date) + "</time><div><b>" + esc(n.title) + "</b><p>" + esc(n.body) + "</p></div></li>";
  }).join("") : '<li class="note">공지가 없습니다.</li>';

  $("contactInfo").innerHTML =
    "<dt>대표 전화</dt><dd>" + tel(S.phone) + "</dd>" +
    "<dt>이메일</dt><dd>" + (S.email ? '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>" : '<span class="todo">준비 중</span>') + "</dd>";
})();
