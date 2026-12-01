/* 개인 홈페이지 관리 — 관리자가 홍보 영상·자료실 글을 올리고 지운다 (Supabase me_posts / me-public) */
(function () {
  var C = window.OW_CONFIG, BUCKET = "me-public", DOMAIN = "suyanggwan.local", MAX = 50 * 1024 * 1024;
  var sb = window.supabase.createClient(C.url, C.key);
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var KIND = "video", POSTS = [], EDIT = null; // EDIT: 고치는 중인 글 (없으면 새 글)
  var today = function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  var size = function (n) { return n > 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB"; };
  var isYt = function (s) { return /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/))[\w-]{11}/.test(s); };
  var isHttp = function (s) { return /^https?:\/\/\S+$/i.test(s); };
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
    setKind(KIND);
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

  function setKind(k) {
    if (EDIT && EDIT.kind !== k) endEdit();
    KIND = k;
    document.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-k") === k)); });
    $("pf").setAttribute("data-kind", k);
    $("ftitle").textContent = EDIT ? "'" + EDIT.title + "' 고치기" : (k === "video" ? "홍보 영상 올리기" : "자료 올리기");
    $("srcLegend").textContent = k === "video" ? "영상" : "자료";
    $("fileHint").textContent = k === "video" ? "mp4 · 50MB까지 (긴 영상은 유튜브 주소 권장)" : "PDF·한글·엑셀 등 · 50MB까지";
    $("pfile").accept = k === "video" ? "video/mp4,video/webm" : "";
    $("perr").textContent = "";
    drawList();
  }
  document.querySelector(".tabs").onclick = function (e) { var b = e.target.closest("button"); if (b) setKind(b.getAttribute("data-k")); };

  async function load() {
    var r = await sb.from("me_posts").select("*").order("date", { ascending: false }).order("created_at", { ascending: false });
    if (r.error) { msg("목록을 불러오지 못했습니다: " + r.error.message); POSTS = []; }
    else POSTS = r.data || [];
    drawList();
  }

  function drawList() {
    var list = POSTS.filter(function (p) { return p.kind === KIND; });
    var cats = [];
    list.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    $("catlist").innerHTML = cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("");
    $("cnt").textContent = list.length ? list.length + "개" : "";
    $("posts").innerHTML = list.length ? list.map(function (p) {
      var src = p.youtube || p.url || (p.file_name ? p.file_name + (p.file_size ? " · " + size(p.file_size) : "") : "");
      return '<li><div><b>' + esc(p.title) + '</b><span class="meta">' + esc([p.date, p.cat, src].filter(Boolean).join(" · ")) + "</span></div>" +
        '<span class="acts"><button type="button" class="edit" data-id="' + esc(p.id) + '">편집</button>' +
        '<button type="button" class="del" data-id="' + esc(p.id) + '">삭제</button></span></li>';
    }).join("") : '<li class="empty">아직 올린 글이 없습니다.</li>';
  }

  function clearForm() { ["ptitle", "pcat", "pdesc", "pyt", "purl", "pfile"].forEach(function (id) { $(id).value = ""; }); $("pdate").value = today(); }
  function startEdit(p) {
    EDIT = p;
    $("ptitle").value = p.title || ""; $("pcat").value = p.cat || ""; $("pdate").value = p.date || today();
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

  $("posts").onclick = async function (e) {
    var ed = e.target.closest(".edit");
    if (ed) { var q = POSTS.filter(function (x) { return x.id === ed.getAttribute("data-id"); })[0]; if (q) startEdit(q); return; }
    var b = e.target.closest(".del"); if (!b) return;
    var p = POSTS.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0]; if (!p) return;
    if (!confirm("'" + p.title + "'을(를) 삭제할까요?\n홈페이지에서 바로 사라지고 되돌릴 수 없습니다.")) return;
    b.disabled = true;
    var r = await sb.from("me_posts").delete().eq("id", p.id);
    if (r.error) { b.disabled = false; alert("삭제하지 못했습니다: " + r.error.message); return; }
    if (p.file_path) await sb.storage.from(BUCKET).remove([p.file_path]);
    if (EDIT && EDIT.id === p.id) endEdit();
    load();
  };

  function upload(file, path, token) {
    return new Promise(function (ok, fail) {
      var x = new XMLHttpRequest(), bar = $("prog").firstElementChild;
      $("prog").hidden = false; bar.style.width = "0";
      x.open("POST", C.url + "/storage/v1/object/" + BUCKET + "/" + path);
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
    var title = $("ptitle").value.trim(), yt = $("pyt").value.trim(), url = $("purl").value.trim(), file = $("pfile").files[0];
    if (KIND === "video") url = ""; else yt = "";
    if (!title) return err("제목을 적어 주세요.");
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
        kind: KIND, title: title, cat: $("pcat").value.trim() || null, date: $("pdate").value || today(),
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
      if (old && old.file_path && old.file_path !== row.file_path) await sb.storage.from(BUCKET).remove([old.file_path]);
      if (old) endEdit(); else clearForm();
      await load();
      msg(old ? "고쳤습니다. 홈페이지에 바로 반영됩니다." : "올렸습니다. 홈페이지에 바로 보입니다.");
    } catch (ex) {
      if (path) await sb.storage.from(BUCKET).remove([path]);
      err("저장하지 못했습니다: " + (ex.message || ex));
      btn.textContent = label;
    } finally {
      btn.disabled = false;
      if (btn.textContent === "저장하는 중…") btn.textContent = EDIT ? "고친 내용 저장" : "올리기";
    }
  };

  $("pdate").value = today();
  start();
})();
