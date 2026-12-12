/* 이웨모 상담 도우미 "Min" — 화면(채팅 창). 답변 내용은 min-faq.js에서 고칩니다.
   서버·API 없이 매뉴얼 안에서만 답하고, 못 찾으면 메일 문의로 안내합니다. 대화는 저장하지 않습니다. */
(function () {
  var M = window.EWEMO_MIN; if (!M) return;
  var me = document.currentScript && document.currentScript.src;
  var BASE = window.EWEMO_MIN_BASE || (me ? me.replace(/assets\/min-chat\.js.*$/, "") : "./");
  var css = ''
  + '.mn-fab{position:fixed;right:16px;bottom:16px;z-index:9998;display:flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border:1px solid rgba(255,255,255,.8);border-radius:99px;font:inherit;font-size:15px;font-weight:700;color:#191f28;cursor:pointer;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 30px rgba(25,31,40,.14);transition:transform .3s cubic-bezier(.16,1,.3,1)}'
  + '.mn-fab:active{transform:scale(.95)}.mn-fab i{width:28px;height:28px;border-radius:50%;background:#191f28;color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px}'
  + '.mn-fab.hide{opacity:0;pointer-events:none}'
  + '.mn-box{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100dvh - 32px));display:flex;flex-direction:column;background:#fff;border-radius:24px;box-shadow:0 20px 60px rgba(25,31,40,.22);overflow:hidden;opacity:0;transform:translateY(16px) scale(.98);pointer-events:none;transition:opacity .25s,transform .35s cubic-bezier(.16,1,.3,1)}'
  + '.mn-box.on{opacity:1;transform:none;pointer-events:auto}'
  + '@media (max-width:520px){.mn-box{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}}'
  + '.mn-head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid #e5e8eb}'
  + '.mn-head i{width:34px;height:34px;border-radius:50%;background:#191f28;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:14px;flex:none}'
  + '.mn-head b{display:block;font-size:15px;color:#191f28}.mn-head small{display:block;font-size:12px;color:#8b95a1;line-height:1.3}'
  + '.mn-x{margin-left:auto;width:36px;height:36px;border:0;border-radius:50%;background:#f2f4f6;font-size:18px;cursor:pointer;color:#4e5968}'
  + '.mn-log{flex:1;overflow-y:auto;padding:16px 14px;background:#f9fafb;display:flex;flex-direction:column;gap:10px}'
  + '.mn-m{max-width:86%;padding:10px 13px;border-radius:18px;font-size:14.5px;line-height:1.55;white-space:pre-line;word-break:keep-all}'
  + '.mn-m.b{background:#fff;color:#191f28;border:1px solid #eef0f2;border-top-left-radius:6px;align-self:flex-start}'
  + '.mn-m.u{background:#191f28;color:#fff;border-top-right-radius:6px;align-self:flex-end}'
  + '.mn-acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:92%}'
  + '.mn-acts a,.mn-acts button{display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border:1px solid #e5e8eb;border-radius:99px;background:#fff;font:inherit;font-size:13px;font-weight:600;color:#191f28;text-decoration:none;cursor:pointer}'
  + '.mn-acts a.pri{background:#191f28;color:#fff;border-color:#191f28}'
  + '.mn-form{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #e5e8eb;background:#fff}'
  + '.mn-form input{flex:1;min-width:0;height:44px;border:1px solid #e5e8eb;border-radius:99px;padding:0 16px;font:inherit;font-size:16px;color:#191f28;background:#f9fafb}'
  + '.mn-form input:focus{outline:none;border-color:#191f28;background:#fff}'
  + '.mn-form button{height:44px;padding:0 16px;border:0;border-radius:99px;background:#191f28;color:#fff;font:inherit;font-weight:700;cursor:pointer}'
  + '.mn-note{font-size:11.5px;color:#8b95a1;text-align:center;padding:0 12px 8px;background:#fff}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  var fab = el("button", "mn-fab"); fab.type = "button"; fab.setAttribute("aria-label", "상담 창 열기");
  fab.innerHTML = '<i>M</i>궁금한 점 물어보기';
  var box = el("div", "mn-box"); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "이웨모 상담 도우미 Min");
  box.innerHTML = '<div class="mn-head"><i>M</i><div><b>Min · 이웨모 상담 도우미</b><small>정해진 안내 안에서 자동으로 답해요</small></div><button class="mn-x" type="button" aria-label="닫기">×</button></div>'
    + '<div class="mn-log" aria-live="polite"></div>'
    + '<form class="mn-form"><input type="text" placeholder="궁금한 점을 적어 주세요" maxlength="200" aria-label="질문 입력"><button type="submit">보내기</button></form>'
    + '<div class="mn-note">대화 내용은 저장되지 않아요 · 개인정보는 적지 마세요</div>';
  document.body.appendChild(fab); document.body.appendChild(box);
  var log = box.querySelector(".mn-log"), form = box.querySelector("form"), input = form.querySelector("input");
  var started = false, misses = 0;

  function scroll() { log.scrollTop = log.scrollHeight; }
  function say(text, who) { log.appendChild(el("div", "mn-m " + (who || "b"), text)); scroll(); }
  function acts(list) {
    if (!list.length) return; var w = el("div", "mn-acts");
    list.forEach(function (a) { w.appendChild(a); }); log.appendChild(w); scroll();
  }
  function link(label, path, pri) { var a = el("a", pri ? "pri" : "", label); a.href = BASE + path + (location.protocol === "file:" && (!path || /\/$/.test(path)) ? "index.html" : ""); return a; }
  function chip(label) { var b = el("button", "", label); b.type = "button"; b.onclick = function () { ask(label); }; return b; }
  function contactActs() {
    var out = [];
    if (M.CONTACT_EMAIL) {
      var body = "문의 내용:\n\n\n(보낸 페이지: " + location.href.split("?")[0] + ")";
      var a = el("a", "pri", "메일로 문의하기");
      a.href = "mailto:" + M.CONTACT_EMAIL + "?subject=" + encodeURIComponent("[이웨모 문의] ") + "&body=" + encodeURIComponent(body);
      out.push(a);
      var c = el("button", "", "메일 주소 복사"); c.type = "button";
      c.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(M.CONTACT_EMAIL) : Promise.reject()).then(function () { c.textContent = "복사했어요"; }, function () { c.textContent = M.CONTACT_EMAIL; }); };
      out.push(c);
    } else {
      var d = el("a", "pri", "인스타 DM으로 문의"); d.href = M.INSTAGRAM; d.target = "_blank"; d.rel = "noopener"; out.push(d);
    }
    return out;
  }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, "").replace(/[?!.,~^]/g, ""); }
  function find(q) {
    var n = norm(q), best = null, bestScore = 0;
    M.FAQ.forEach(function (f) {
      var s = 0;
      if (norm(f.title) === n) s += 100;
      f.keys.forEach(function (k) { var kk = norm(k); if (kk && n.indexOf(kk) > -1) s += 2 + kk.length * 0.3; });
      if (s > bestScore) { bestScore = s; best = f; }
    });
    return bestScore >= 2 ? best : null;
  }
  var OOS = ["추천", "어디가", "어디가좋", "후기", "업체좀", "예약해", "할인"];
  function ask(q) {
    q = String(q).trim(); if (!q) return;
    say(q, "u");
    setTimeout(function () {
      var f = find(q), n = norm(q);
      var oos = OOS.some(function (k) { return n.indexOf(k) > -1; });
      if (f && !(oos && !f.contact)) {
        misses = 0; say(f.answer);
        var a = (f.links || []).map(function (l, i) { return link(l[0], l[1], i === 0); });
        if (f.contact) a = a.concat(contactActs());
        acts(a);
      } else {
        misses++;
        say(oos ? M.OUT_OF_SCOPE : M.FALLBACK);
        acts(contactActs().concat(misses < 2 ? M.QUICK.slice(0, 4).map(chip) : []));
      }
    }, 260);
  }
  function open() {
    box.classList.add("on"); fab.classList.add("hide");
    if (!started) { started = true; say(M.GREETING); acts(M.QUICK.map(chip)); }
    setTimeout(function () { if (window.innerWidth > 520) input.focus(); }, 300);
  }
  function close() { box.classList.remove("on"); fab.classList.remove("hide"); fab.focus(); }
  fab.onclick = open; box.querySelector(".mn-x").onclick = close;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("on")) close(); });
  form.onsubmit = function (e) { e.preventDefault(); var v = input.value; input.value = ""; ask(v); };
})();
