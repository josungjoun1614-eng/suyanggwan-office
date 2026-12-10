/* 개인 홈페이지 관리 — 관리자가 홍보 영상·사진 전시실·자료실 글을 올리고 지운다 (Supabase me_posts / me-public) */
(function () {
  var C = window.OW_CONFIG, BUCKET = "me-public", DOMAIN = "suyanggwan.local", MAX = 50 * 1024 * 1024;
  var sb = window.supabase.createClient(C.url, C.key);
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var QUICK = location.hash === "#sphoto";
  var KIND = QUICK ? "photo" : /^#(video|photo|file)$/.test(location.hash) ? location.hash.slice(1) : "video", POSTS = [], EDIT = null; // EDIT: 고치는 중인 글 (없으면 새 글)
  var today = function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  var size = function (n) { return n > 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB"; };
  var isYt = function (s) { return /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/))[\w-]{11}/.test(s); };
  var isHttp = function (s) { return /^https?:\/\/\S+$/i.test(s); };
  var NAMES = { video: ["홍보 영상 올리기", "영상", "mp4 · 50MB까지 (긴 영상은 유튜브 주소 권장)", "video/mp4,video/webm"],
    photo: ["사진 올리기", "사진", "JPG·PNG 등 · 여러 장을 한 번에 고를 수 있습니다 (자동으로 줄여서 올립니다)", "image/*"],
    file: ["🔒 관리자 자료 올리기", "자료", "PDF·한글·엑셀 등 · 50MB까지", ""] };
  var thumbOf = function (p) { return p.replace(/\.jpg$/, "_t.jpg"); };
  var bk = function (p) { return /^file\//.test(p || "") ? "me-private" : BUCKET; }; // 자료실 파일은 비공개 보관함
  var rmFiles = function (paths) { return paths.length ? sb.storage.from(bk(paths[0])).remove(paths) : null; };
  var pathsOf = function (p) { return !p.file_path ? [] : p.kind === "photo" ? [p.file_path, thumbOf(p.file_path)] : [p.file_path]; };
  var pubUrl = function (p) { return C.url + "/storage/v1/object/public/" + BUCKET + "/" + p; };
  // 사진을 JPEG로 줄인다 (긴 변 max px). 휴대폰 사진(10MB 안팎)을 수백 KB로.
  async function toJpeg(file, max, q) {
    var bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    var k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    var c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return new Promise(function (ok, fail) { c.toBlob(function (b) { b ? ok(b) : fail(new Error("사진을 변환하지 못했습니다.")); }, "image/jpeg", q); });
  }
  var show = function (id) { ["login", "panel"].forEach(function (x) { $(x).hidden = x !== id; }); };
  var msg = function (t) { $("msg").textContent = t || ""; };

  async function me() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return null;
    var r = await sb.from("ow_profiles").select("name, role, active").eq("id", s.user.id).maybeSingle();
    return r.data || { name: s.user.email, role: "", active: false };
  }

  async function start() {
    msg("");
    var p = await me();
    if (!p) { show("login"); $("who").innerHTML = ""; $("lid").focus(); return; }
    $("who").innerHTML = "<span><b>" + esc(p.name) + "</b> " + esc(p.role) + "</span><button type=\"button\" id=\"out\">로그아웃</button>";
    $("out").onclick = async function () { await sb.auth.signOut(); start(); };
    if (!(p.active && p.role === "관리자")) { show(null); msg("관리자 계정만 홈페이지에 글을 올릴 수 있습니다. 사무 자동화 관리자에게 문의하세요."); return; }
    show("panel");
    setKind(KIND, QUICK);
    load();
  }

  $("lf").onsubmit = async function (e) {
    e.preventDefault();
    var btn = this.querySelector("button"); btn.disabled = true; $("lerr").textContent = "";
    var id = $("lid").value.trim().toLowerCase();
    var r = await sb.auth.signInWithPassword({ email: id.indexOf("@") >= 0 ? id : id + "@" + DOMAIN, password: $("lpw").value });
    btn.disabled = false;
    if (r.error) { $("lerr").textContent = /banned/i.test(r.error.message) ? "사용이 중지된 계정입니다." : "아이디 또는 비밀번호가 맞지 않습니다."; return; }
    $("lpw").value = "";
    start();
  };

  // 사진은 수양관마다 따로 전시된다. 수양관 이름은 site.js 의 places 에서 가져온다.
  var PLACES = (window.SITE && window.SITE.places) || [], OTHER = "기타";
  var opt = function (v, t, sel) { return '<option value="' + esc(v) + '"' + (sel ? " selected" : "") + ">" + esc(t) + "</option>"; };
  var placeOf = function (p) { return PLACES.indexOf(p.cat) >= 0 ? p.cat : ""; };
  $("psite").innerHTML = opt("", "수양관을 고르세요") + PLACES.map(function (n) { return opt(n, n); }).join("") + opt(OTHER, "기타 (수양관 아님)");
  $("pmove").innerHTML = opt("", "옮길 수양관 고르기") + PLACES.map(function (n) { return opt(n, n); }).join("") + opt(OTHER, "기타 (수양관 아님)");
  var VIEW = PLACES[0] || ""; // 처음엔 첫 수양관 사진만 보인다
  var PICK = {};

  // ── 수양관 사진 올리기: 사진 전시실과 따로, 관리자만 보는 보관함 (표 me_site_photos · me-private 의 sphoto/) ──
  var SP = { site: PLACES[0] || OTHER, rows: [], pick: {}, urls: {}, loaded: false }, SPB = "me-private";
  var spName = function (s) { return s === OTHER ? "기타" : s; };
  $("spDate").value = today();
  function spSites() {
    $("spSites").innerHTML = PLACES.concat([OTHER]).map(function (n) {
      return '<button type="button" data-s="' + esc(n) + '" aria-pressed="' + (n === SP.site) + '">' + esc(spName(n)) + "</button>";
    }).join("");
  }
  $("spSites").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return;
    SP.site = b.getAttribute("data-s"); SP.pick = {}; spSites(); spLoad();
  };
  async function spLoad() {
    var site = SP.site;
    $("spHead").textContent = spName(site) + " · 불러오는 중…"; $("spList").innerHTML = "";
    var r = await sb.from("me_site_photos").select("id,title,date,file_path,file_size").eq("site", site)
      .order("date", { ascending: false }).order("created_at", { ascending: false });
    if (site !== SP.site) return; // 그새 다른 수양관을 눌렀다
    if (r.error) { $("spHead").textContent = "불러오지 못했습니다: " + r.error.message; return; }
    SP.rows = r.data || [];
    var need = SP.rows.map(function (p) { return thumbOf(p.file_path); }).filter(function (p) { return !SP.urls[p]; });
    for (var i = 0; i < need.length; i += 100) {
      var s = await sb.storage.from(SPB).createSignedUrls(need.slice(i, i + 100), 6 * 3600);
      (s.data || []).forEach(function (x) { if (x.signedUrl) SP.urls[x.path] = x.signedUrl; });
    }
    if (site !== SP.site) return;
    spDraw();
  }
  function spDraw() {
    // 사진을 누르면 크게 보기, 왼쪽 위 네모를 누르면 고르기
    $("spList").innerHTML = SP.rows.length ? SP.rows.map(function (p, i) {
      return '<li><div class="pick"><button type="button" class="spimg" data-i="' + i + '" title="' + esc(p.title) + ' 크게 보기">' +
        '<img src="' + esc(SP.urls[thumbOf(p.file_path)] || "") + '" alt="' + esc(p.title) + '" loading="lazy"></button>' +
        '<label class="spck"><input type="checkbox" data-id="' + esc(p.id) + '"' + (SP.pick[p.id] ? " checked" : "") + ' aria-label="' + esc(p.title) + ' 고르기"></label></div>' +
        '<button type="button" class="spopen" data-i="' + i + '">' + esc(p.date) + " · 크게 보기</button></li>";
    }).join("") : '<li class="empty">아직 올린 사진이 없습니다.</li>';
    spCount();
  }
  function spCount() {
    var n = Object.keys(SP.pick).length;
    $("spHead").textContent = spName(SP.site) + " 사진 " + SP.rows.length + "장";
    $("spAll").checked = SP.rows.length > 0 && n === SP.rows.length;
    $("spDel").disabled = !n;
    $("spDel").textContent = n ? "고른 사진 " + n + "장 삭제" : "고른 것 삭제";
  }
  $("spList").addEventListener("change", function (e) {
    var c = e.target.closest("input"); if (!c) return;
    if (c.checked) SP.pick[c.getAttribute("data-id")] = 1; else delete SP.pick[c.getAttribute("data-id")];
    spCount();
  });
  $("spAll").onchange = function () {
    var on = this.checked; SP.pick = {};
    if (on) SP.rows.forEach(function (p) { SP.pick[p.id] = 1; });
    $("spList").querySelectorAll("input").forEach(function (c) { c.checked = on; });
    spCount();
  };
  // 크게 보기 (화면 안 창): 앞뒤 넘기기 ‹ › · 키보드 ←→ · Esc 닫기 · 휴대폰 밀기 · 이 창에서도 고르기
  var spAt = 0, spBig = {};
  async function spShow(i) {
    var n = SP.rows.length; if (!n) return;
    spAt = (i + n) % n;
    var p = SP.rows[spAt], img = $("spLbImg");
    img.src = SP.urls[thumbOf(p.file_path)] || ""; // 먼저 작은 사진, 큰 사진이 오면 바꾼다
    $("spLbCap").textContent = p.title + " · " + p.date;
    $("spLbCount").textContent = (spAt + 1) + " / " + n;
    $("spLbPick").checked = !!SP.pick[p.id];
    if (!$("spLb").open) $("spLb").showModal();
    var big = spBig[p.file_path];
    if (!big) {
      var s = await sb.storage.from(SPB).createSignedUrl(p.file_path, 3600);
      if (s.error) return;
      big = spBig[p.file_path] = s.data.signedUrl;
    }
    if (SP.rows[spAt] === p) img.src = big;
  }
  $("spList").onclick = function (e) {
    var b = e.target.closest(".spimg,.spopen"); if (b) spShow(+b.getAttribute("data-i"));
  };
  $("spLbPrev").onclick = function () { spShow(spAt - 1); };
  $("spLbNext").onclick = function () { spShow(spAt + 1); };
  $("spLbClose").onclick = function () { $("spLb").close(); };
  $("spLb").addEventListener("click", function (e) { if (e.target === this) this.close(); });
  $("spLb").addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); spShow(spAt - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); spShow(spAt + 1); }
  });
  var spX = null;
  $("spLb").addEventListener("touchstart", function (e) { spX = e.touches[0].clientX; }, { passive: true });
  $("spLb").addEventListener("touchend", function (e) {
    if (spX == null) return; var d = e.changedTouches[0].clientX - spX; spX = null;
    if (Math.abs(d) > 50) spShow(spAt + (d < 0 ? 1 : -1));
  });
  $("spLbPick").onchange = function () {
    var p = SP.rows[spAt]; if (!p) return;
    if (this.checked) SP.pick[p.id] = 1; else delete SP.pick[p.id];
    var c = $("spList").querySelector('input[data-id="' + p.id + '"]'); if (c) c.checked = this.checked;
    spCount();
  };
  async function spUpload(files) {
    files = [].filter.call(files || [], function (f) { return /^image\//.test(f.type); });
    if (!files.length) return;
    var site = SP.site, date = $("spDate").value || today(), ok = 0, bad = [];
    $("spFile").disabled = true;
    for (var i = 0; i < files.length; i++) {
      var f = files[i], paths = [];
      $("spProg").textContent = "'" + spName(site) + "'에 올리는 중… " + (i + 1) + " / " + files.length;
      try {
        var full = await toJpeg(f, 2000, 0.85), th = await toJpeg(f, 640, 0.8);
        var rnd = crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
        var path = "sphoto/" + date.slice(0, 7) + "/" + rnd + ".jpg";
        var u = await sb.storage.from(SPB).upload(path, full, { contentType: "image/jpeg" });
        if (u.error) throw u.error; paths.push(path);
        u = await sb.storage.from(SPB).upload(thumbOf(path), th, { contentType: "image/jpeg" });
        if (u.error) throw u.error; paths.push(thumbOf(path));
        var r = await sb.from("me_site_photos").insert({ site: site, title: (f.name.replace(/\.[^.]+$/, "") || "사진").slice(0, 200), date: date, file_path: path, file_size: full.size });
        if (r.error) throw r.error;
        ok++;
      } catch (err) {
        bad.push(f.name + " (" + (err.message || err) + ")");
        if (paths.length) await sb.storage.from(SPB).remove(paths);
      }
    }
    $("spFile").disabled = false; $("spFile").value = "";
    $("spProg").textContent = ok + "장을 '" + spName(site) + "'에 올렸습니다." + (bad.length ? " 실패 " + bad.length + "장: " + bad.join(", ") : "");
    if (site === SP.site) spLoad();
  }
  $("spFile").onchange = function () { spUpload(this.files); };
  ["dragenter", "dragover"].forEach(function (t) { $("spDrop").addEventListener(t, function (e) { e.preventDefault(); this.classList.add("on"); }); });
  ["dragleave", "drop"].forEach(function (t) { $("spDrop").addEventListener(t, function () { this.classList.remove("on"); }); });
  $("spDrop").addEventListener("drop", function (e) { e.preventDefault(); spUpload(e.dataTransfer.files); });
  $("spDel").onclick = async function () {
    var ids = Object.keys(SP.pick), b = this;
    if (!ids.length) return;
    if (!confirm("고른 사진 " + ids.length + "장을 모두 삭제할까요?\n되돌릴 수 없습니다.")) return;
    b.disabled = true; b.textContent = "삭제하는 중…";
    var gone = [], err = "";
    for (var i = 0; i < ids.length; i += 100) {
      var r = await sb.from("me_site_photos").delete().in("id", ids.slice(i, i + 100)).select("id,file_path");
      if (r.error) { err = r.error.message; break; }
      gone = gone.concat(r.data || []);
    }
    var paths = [];
    gone.forEach(function (p) { paths.push(p.file_path, thumbOf(p.file_path)); });
    for (var j = 0; j < paths.length; j += 100) await sb.storage.from(SPB).remove(paths.slice(j, j + 100));
    SP.pick = {};
    await spLoad();
    if (err || !gone.length) alert("삭제하지 못했습니다: " + (err || "삭제 권한이 없습니다.") + (gone.length ? "\n(" + gone.length + "장은 삭제됨)" : ""));
    else $("spProg").textContent = "사진 " + gone.length + "장을 삭제했습니다.";
  };

  // QUICK: '수양관 사진 올리기' 탭 — 위의 별도 보관함 화면을 보여 준다
  function setKind(k, q) {
    if (EDIT && (EDIT.kind !== k || q)) endEdit();
    KIND = k; QUICK = !!q && k === "photo";
    $("panel").toggleAttribute("data-quick", QUICK);
    if (QUICK && !SP.loaded) { SP.loaded = true; spSites(); spLoad(); }
    var alb = k === "photo" || k === "video"; // 사진·영상은 수양관별로 전시된다
    $("psiteL").hidden = !alb; $("pcatL").hidden = alb;
    $("bulk").hidden = !alb;
    document.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-k") === k && b.hasAttribute("data-q") === QUICK)); });
    $("pf").setAttribute("data-kind", k);
    $("pf").toggleAttribute("data-quick", QUICK);
    $("ftitle").textContent = EDIT ? "'" + EDIT.title + "' 고치기" : QUICK ? "수양관 사진 올리기" : NAMES[k][0];
    $("srcLegend").textContent = NAMES[k][1];
    $("pwarn").textContent = k === "file" ? "🔒 관리자 자료는 본부 관리자만 홈페이지 자료실에서 보고 내려받을 수 있습니다." : "여기 올린 글과 파일은 홈페이지에서 누구나 보고 내려받을 수 있습니다.";
    $("fileHint").textContent = EDIT && k === "photo" ? "사진을 바꾸려면 한 장만 고르세요" : NAMES[k][2];
    $("pfile").accept = NAMES[k][3];
    $("pfile").multiple = k === "photo" && !EDIT;
    $("ptitle").required = k !== "photo";
    $("ptitle").placeholder = k === "photo" ? "비워 두면 파일 이름으로 붙습니다" : "";
    $("perr").textContent = "";
    drawList();
  }
  document.querySelector(".tabs").onclick = function (e) { var b = e.target.closest("button"); if (b) setKind(b.getAttribute("data-k"), b.hasAttribute("data-q")); };

  async function load() {
    var r = await sb.from("me_posts").select("*").order("date", { ascending: false }).order("created_at", { ascending: false });
    if (r.error) { msg("목록을 불러오지 못했습니다: " + r.error.message); POSTS = []; }
    else POSTS = r.data || [];
    drawList();
  }

  function drawList() {
    var list = POSTS.filter(function (p) { return p.kind === KIND; });
    if (KIND === "photo" || KIND === "video") {
      var W = KIND === "photo" ? "사진" : "영상";
      var cnt = function (f) { return list.filter(f).length; };
      var none = cnt(function (p) { return !p.cat; });
      if (VIEW === "__none" && !none) VIEW = PLACES[0] || ""; // 다 정했으면 첫 수양관 보기로
      // 보기: 수양관 버튼 — 고른 수양관 사진만 목록에 나온다
      var vb = function (v, t, n) { return '<button type="button" data-v="' + esc(v) + '" aria-pressed="' + (VIEW === v) + '">' + esc(t) + " <small>" + n + "</small></button>"; };
      $("pview").innerHTML = PLACES.concat([OTHER]).map(function (n) { return vb(n, n === OTHER ? "기타" : n, cnt(function (p) { return n === OTHER ? !!(p.cat && !placeOf(p)) : p.cat === n; })); }).join("") +
        (none ? vb("__none", "수양관 안 정함", none) : "") + vb("", "전체", list.length);
      list = list.filter(function (p) {
        return !VIEW || (VIEW === "__none" ? !p.cat : VIEW === OTHER ? (p.cat && !placeOf(p)) : p.cat === VIEW);
      });
      Object.keys(PICK).forEach(function (id) { if (!list.some(function (p) { return p.id === id; })) delete PICK[id]; });
      showPick(list.length);
    }
    var cats = [];
    list.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    $("catlist").innerHTML = cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("");
    $("cnt").textContent = list.length ? list.length + "개" : "";
    $("posts").innerHTML = list.length ? list.map(function (p) {
      var src = p.youtube || p.url || (p.file_name ? p.file_name + (p.file_size ? " · " + size(p.file_size) : "") : "");
      var box = '<input type="checkbox" data-id="' + esc(p.id) + '"' + (PICK[p.id] ? " checked" : "") + ' aria-label="' + esc(p.title) + ' 고르기">';
      return "<li>" + (p.kind === "video" ? '<label class="pick pickv">' + box + "</label>" : "") + (p.kind === "photo" && p.file_path ? '<label class="pick"><input type="checkbox" data-id="' + esc(p.id) + '"' + (PICK[p.id] ? " checked" : "") + ' aria-label="' + esc(p.title) + ' 고르기"><img class="th" src="' + esc(pubUrl(thumbOf(p.file_path))) + '" alt="" loading="lazy"></label>' : "") +
        '<div><b>' + esc(p.title) + '</b><span class="meta">' + esc([p.date, p.kind !== "file" ? (p.cat || "수양관 안 정함") : p.cat, src].filter(Boolean).join(" · ")) + "</span></div>" +
        '<span class="acts"><button type="button" class="edit" data-id="' + esc(p.id) + '">편집</button>' +
        '<button type="button" class="del" data-id="' + esc(p.id) + '">삭제</button></span></li>';
    }).join("") : '<li class="empty">아직 올린 글이 없습니다.</li>';
  }

  function clearForm() { ["ptitle", "pcat", "pdesc", "pyt", "purl", "pfile"].forEach(function (id) { $(id).value = ""; }); $("pdate").value = today(); }
  function startEdit(p) {
    EDIT = p;
    $("ptitle").value = p.title || ""; $("pcat").value = p.cat || ""; $("pdate").value = p.date || today();
    $("psite").value = p.kind !== "file" ? (placeOf(p) || (p.cat ? OTHER : "")) : "";
    $("pdesc").value = p.description || ""; $("pyt").value = p.youtube || ""; $("purl").value = p.url || ""; $("pfile").value = "";
    $("curFile").textContent = p.file_name ? "지금 파일: " + p.file_name + " — 새 파일을 고르면 바뀝니다." : "";
    $("psave").textContent = "고친 내용 저장"; $("pcancel").hidden = false; $("perr").textContent = ""; msg("");
    setKind(p.kind);
    $("pf").scrollIntoView({ behavior: "smooth", block: "start" }); $("ptitle").focus({ preventScroll: true });
  }
  function endEdit() {
    EDIT = null; clearForm();
    $("curFile").textContent = ""; $("psave").textContent = "올리기"; $("pcancel").hidden = true;
    setKind(KIND);
  }
  $("pcancel").onclick = endEdit;

  // 사진 여러 장의 수양관을 한 번에 정하기
  function showPick(total) {
    var n = Object.keys(PICK).length;
    $("psel").textContent = "고른 " + (KIND === "photo" ? "사진 " + n + "장" : "영상 " + n + "개");
    $("pmoveBtn").textContent = "고른 " + (KIND === "photo" ? "사진" : "영상") + "을 이 수양관으로";
    $("pall").checked = total > 0 && n === total;
    $("pdelBtn").textContent = n ? "고른 " + (KIND === "photo" ? "사진 " + n + "장" : "영상 " + n + "개") + " 삭제" : "고른 것 삭제";
    $("pdelBtn").disabled = !n;
  }
  // 고른 글을 한꺼번에 삭제 (글 + 파일). 주소 길이 때문에 100개씩 나눠 지운다.
  $("pdelBtn").onclick = async function () {
    var ids = Object.keys(PICK), b = this;
    if (!ids.length) return;
    var what = KIND === "photo" ? "사진 " + ids.length + "장" : "영상 " + ids.length + "개";
    if (!confirm("고른 " + what + "을 모두 삭제할까요?\n홈페이지에서 바로 사라지고 되돌릴 수 없습니다.")) return;
    b.disabled = true; b.textContent = "삭제하는 중…";
    var gone = [], err = "";
    for (var i = 0; i < ids.length; i += 100) {
      var r = await sb.from("me_posts").delete().in("id", ids.slice(i, i + 100)).select("id,kind,file_path");
      if (r.error) { err = r.error.message; break; }
      gone = gone.concat(r.data || []);
    }
    var paths = [];
    gone.forEach(function (p) { paths = paths.concat(pathsOf(p)); });
    var byBk = {};
    paths.forEach(function (x) { (byBk[bk(x)] = byBk[bk(x)] || []).push(x); });
    for (var k in byBk) for (var j = 0; j < byBk[k].length; j += 100) await sb.storage.from(k).remove(byBk[k].slice(j, j + 100));
    if (EDIT && gone.some(function (p) { return p.id === EDIT.id; })) endEdit();
    PICK = {};
    await load();
    if (err || !gone.length) alert("삭제하지 못했습니다: " + (err || "삭제 권한이 없습니다.") + (gone.length ? "\n(" + gone.length + "개는 삭제됨)" : ""));
    else msg((KIND === "photo" ? "사진 " + gone.length + "장을" : "영상 " + gone.length + "개를") + " 삭제했습니다.");
  };
  $("pview").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; VIEW = b.getAttribute("data-v"); PICK = {}; drawList(); };
  $("posts").addEventListener("change", function (e) {
    var c = e.target.closest(".pick input"); if (!c) return;
    if (c.checked) PICK[c.getAttribute("data-id")] = 1; else delete PICK[c.getAttribute("data-id")];
    showPick($("posts").querySelectorAll(".pick input").length);
  });
  $("pall").onchange = function () {
    var on = this.checked; PICK = {};
    $("posts").querySelectorAll(".pick input").forEach(function (c) { c.checked = on; if (on) PICK[c.getAttribute("data-id")] = 1; });
    showPick($("posts").querySelectorAll(".pick input").length);
  };
  // 고른 사진을 이 수양관으로 — 버튼은 늘 눌리고, 결과는 버튼 바로 아래에 보여 준다
  var moveSay = function (t, bad) { $("pmoveMsg").textContent = t; $("pmoveMsg").classList.toggle("bad", !!bad); };
  $("pmoveBtn").onclick = async function () {
    var ids = Object.keys(PICK), to = $("pmove").value, b = this, W = KIND === "photo" ? "사진" : "영상";
    if (!ids.length) { moveSay("먼저 옮길 " + W + "을 체크하세요. (‘모두 고르기’로 한꺼번에 고를 수 있습니다)", true); return; }
    if (!to) { moveSay("옮길 수양관을 고르세요.", true); $("pmove").focus(); return; }
    var same = ids.filter(function (id) { var p = POSTS.filter(function (x) { return x.id === id; })[0]; return p && p.cat === to; }).length;
    if (same === ids.length) { moveSay("고른 " + W + "은 이미 '" + to + "'에 있습니다. 다른 수양관을 고르세요.", true); $("pmove").focus(); return; }
    b.disabled = true; b.textContent = "옮기는 중…"; moveSay("");
    var done = 0, err = "";
    for (var i = 0; i < ids.length; i += 100) {
      var r = await sb.from("me_posts").update({ cat: to }).in("id", ids.slice(i, i + 100)).select("id");
      if (r.error) { err = r.error.message; break; }
      done += (r.data || []).length;
    }
    b.disabled = false; b.textContent = "고른 " + W + "을 이 수양관으로";
    if (err || !done) { moveSay("옮기지 못했습니다: " + (err || "저장 권한이 없습니다."), true); return; }
    PICK = {};
    await load();
    moveSay("✔ " + W + " " + done + (KIND === "photo" ? "장" : "개") + "을 '" + to + "'(으)로 옮겼습니다. 홈페이지에 바로 반영됩니다.");
  };
  $("pmove").onchange = function () { moveSay(""); };

  $("posts").onclick = async function (e) {
    var ed = e.target.closest(".edit");
    if (ed) { var q = POSTS.filter(function (x) { return x.id === ed.getAttribute("data-id"); })[0]; if (q) startEdit(q); return; }
    var b = e.target.closest(".del"); if (!b) return;
    var p = POSTS.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0]; if (!p) return;
    if (!confirm("'" + p.title + "'을(를) 삭제할까요?\n홈페이지에서 바로 사라지고 되돌릴 수 없습니다.")) return;
    b.disabled = true;
    var r = await sb.from("me_posts").delete().eq("id", p.id);
    if (r.error) { b.disabled = false; alert("삭제하지 못했습니다: " + r.error.message); return; }
    if (p.file_path) await rmFiles(pathsOf(p));
    if (EDIT && EDIT.id === p.id) endEdit();
    load();
  };

  function upload(file, path, token) {
    return new Promise(function (ok, fail) {
      var x = new XMLHttpRequest(), bar = $("prog").firstElementChild;
      $("prog").hidden = false; bar.style.width = "0";
      x.open("POST", C.url + "/storage/v1/object/" + bk(path) + "/" + path);
      x.setRequestHeader("Authorization", "Bearer " + token);
      x.setRequestHeader("apikey", C.key);
      x.setRequestHeader("x-upsert", "false");
      x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      x.upload.onprogress = function (e) { if (e.lengthComputable) bar.style.width = Math.round(e.loaded / e.total * 100) + "%"; };
      x.onload = function () { $("prog").hidden = true; x.status < 300 ? ok() : fail(new Error((JSON.parse(x.responseText || "{}").message) || ("HTTP " + x.status))); };
      x.onerror = function () { $("prog").hidden = true; fail(new Error("네트워크 오류")); };
      x.send(file);
    });
  }

  $("pf").onsubmit = async function (e) {
    e.preventDefault();
    var err = function (t) { $("perr").textContent = t; };
    err("");
    if (KIND === "photo") return savePhotos(err);
    var title = $("ptitle").value.trim(), yt = $("pyt").value.trim(), url = $("purl").value.trim(), file = $("pfile").files[0];
    if (KIND === "video") url = ""; else yt = "";
    if (!title) return err("제목을 적어 주세요.");
    if (KIND === "video" && !$("psite").value) { $("psite").focus(); return err("어느 수양관 영상인지 골라 주세요."); }
    if (yt && !isYt(yt)) return err("유튜브 영상 주소가 아닙니다. 예: https://youtu.be/영상ID");
    if (url && !isHttp(url)) return err("인터넷 주소는 https:// 로 시작해야 합니다.");
    var keepFile = !!(EDIT && EDIT.file_path && !file && !yt && !url); // 고칠 때 새 파일·주소가 없으면 원래 파일 유지
    if (!yt && !url && !file && !keepFile) return err(KIND === "video" ? "유튜브 주소를 적거나 영상 파일을 골라 주세요." : "파일을 고르거나 인터넷 주소를 적어 주세요.");
    if ((yt || url) && file) return err("주소와 파일 중 하나만 넣어 주세요.");
    if (file && file.size > MAX) return err("파일이 50MB를 넘습니다 (" + size(file.size) + "). 영상은 유튜브에 올리고 주소를 넣어 주세요.");
    if (file && KIND === "video" && !/^video\/(mp4|webm)$/.test(file.type)) return err("영상 파일은 mp4 또는 webm만 올릴 수 있습니다.");

    var btn = $("psave"), label = btn.textContent; btn.disabled = true; btn.textContent = "저장하는 중…";
    var path = null;
    try {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) throw new Error("로그인이 끝났습니다. 다시 로그인해 주세요.");
      if (file) {
        var ext = (/\.([a-z0-9]{1,8})$/i.exec(file.name) || [, "bin"])[1].toLowerCase();
        var rnd = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2));
        path = KIND + "/" + today().slice(0, 7) + "/" + rnd + "." + ext;
        await upload(file, path, s.access_token);
      }
      var row = {
        kind: KIND, title: title, cat: KIND === "video" ? $("psite").value : ($("pcat").value.trim() || null), date: $("pdate").value || today(),
        description: $("pdesc").value.trim() || null, youtube: yt || null, url: url || null,
        file_path: keepFile ? EDIT.file_path : path,
        file_name: keepFile ? EDIT.file_name : (file ? file.name : null),
        file_size: keepFile ? EDIT.file_size : (file ? file.size : null)
      };
      var old = EDIT, r;
      if (old) {
        r = await sb.from("me_posts").update(row).eq("id", old.id).select("id");
        if (!r.error && !(r.data || []).length) r = { error: new Error("저장 권한이 없거나 글이 이미 지워졌습니다.") };
      } else r = await sb.from("me_posts").insert(row);
      if (r.error) throw r.error;
      // 고치면서 파일을 바꾸거나 주소로 바꿨다면 예전 파일은 지운다
      if (old && old.file_path && old.file_path !== row.file_path) await rmFiles([old.file_path]);
      if (old) endEdit(); else clearForm();
      await load();
      msg(old ? "고쳤습니다. 홈페이지에 바로 반영됩니다." : "올렸습니다. 홈페이지에 바로 보입니다.");
    } catch (ex) {
      if (path) await rmFiles([path]);
      err("저장하지 못했습니다: " + (ex.message || ex));
      btn.textContent = label;
    } finally {
      btn.disabled = false;
      if (btn.textContent === "저장하는 중…") btn.textContent = EDIT ? "고친 내용 저장" : "올리기";
    }
  };

  // 사진: 여러 장을 한 번에. 장마다 원본(긴 변 2000px)과 미리보기(640px)를 올리고 글을 하나씩 만든다.
  async function savePhotos(err) {
    var files = [].slice.call($("pfile").files), old = EDIT;
    var bad = files.filter(function (f) { return !/^image\//.test(f.type); });
    if (bad.length) return err("사진 파일이 아닙니다: " + bad.map(function (f) { return f.name; }).join(", "));
    if (!files.length && !old) return err("올릴 사진을 골라 주세요. (여러 장을 한 번에 고를 수 있습니다)");
    if (old && files.length > 1) return err("고칠 때는 사진을 한 장만 고를 수 있습니다.");
    if (!$("psite").value) { $("psite").focus(); return err("어느 수양관 사진인지 골라 주세요."); }
    var btn = $("psave"); btn.disabled = true;
    var base = { kind: "photo", cat: $("psite").value, date: $("pdate").value || today(), description: $("pdesc").value.trim() || null, youtube: null, url: null };
    var typed = $("ptitle").value.trim(), done = 0, fails = [];
    try {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) throw new Error("로그인이 끝났습니다. 다시 로그인해 주세요.");
      if (old && !files.length) { // 사진은 그대로, 글 내용만 고치기
        btn.textContent = "저장하는 중…";
        var r0 = await sb.from("me_posts").update(Object.assign({}, base, { title: typed || old.title })).eq("id", old.id).select("id");
        if (r0.error || !(r0.data || []).length) throw (r0.error || new Error("저장 권한이 없거나 글이 이미 지워졌습니다."));
        done = 1;
      }
      for (var i = 0; i < files.length; i++) {
        var f = files[i], paths = [];
        btn.textContent = "사진 올리는 중… (" + (i + 1) + "/" + files.length + ")";
        try {
          var full = await toJpeg(f, 2000, 0.85), thumb = await toJpeg(f, 640, 0.8);
          if (full.size > MAX) throw new Error("줄여도 50MB를 넘습니다");
          var rnd = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2));
          var path = "photo/" + today().slice(0, 7) + "/" + rnd + ".jpg";
          await upload(thumb, thumbOf(path), s.access_token); paths.push(thumbOf(path));
          await upload(full, path, s.access_token); paths.push(path);
          var stem = f.name.replace(/\.[^.]+$/, "");
          var title = typed ? typed + (files.length > 1 ? " " + (i + 1) : "") : stem;
          var row = Object.assign({}, base, { title: title, file_path: path, file_name: stem + ".jpg", file_size: full.size });
          var r = old ? await sb.from("me_posts").update(row).eq("id", old.id).select("id") : await sb.from("me_posts").insert(row);
          if (r.error || (old && !(r.data || []).length)) throw (r.error || new Error("저장 권한이 없거나 글이 이미 지워졌습니다."));
          if (old && old.file_path) await rmFiles(pathsOf(old));
          done++;
        } catch (ex) {
          if (paths.length) await rmFiles(paths);
          fails.push(f.name + " (" + (ex.message || ex) + ")");
        }
      }
      if (!fails.length) { if (old) endEdit(); else clearForm(); }
      await load();
      if (fails.length) err("올리지 못한 사진: " + fails.join(", "));
      if (done) msg(old ? "고쳤습니다. 홈페이지에 바로 반영됩니다." : "사진 " + done + "장을 '" + base.cat + "' 전시실에 올렸습니다. 홈페이지에 바로 보입니다.");
    } catch (ex) {
      err("저장하지 못했습니다: " + (ex.message || ex));
    } finally {
      btn.disabled = false; btn.textContent = EDIT ? "고친 내용 저장" : "올리기";
    }
  }

  window.addEventListener("hashchange", function () { if (!$("panel").hidden && /^#(video|photo|file)$/.test(location.hash)) setKind(location.hash.slice(1)); });
  $("pdate").value = today();
  start();
})();
