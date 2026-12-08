/* sw_b1.js — ✍️ telc Deutsch B1 «Schriftlicher Ausdruck» (08.12.2026, ustoz so'rovi). AI tekshiradi.
   Faqat B1 o'quvchilar (ai.js dagi B1_IDS): ai_b1.js imtihon sahifasida (Nur mündlich) shu faylni yuklaydi va
   «✍️ B1 Schreiben» kartasini qo'yadi. Server: Supabase funksiya schreiben_b1 (/check, /result) — ruxsat ro'yxati
   bot_state.sprechen_b1_users + exam_access muddati. Mavzular: sw_b1_topics.json (34 ta shaxsiy xat).
   Format: mavzu tasodifiy, 30 daqiqa (tugasa avtomatik topshiriladi), 4 bandga javob, ~100+ so'z, 45 ball (3 mezon A–D).
   Copy-paste taqiqlangan (B2 Schreiben kabi). Natija sahifada + ustozga va o'quvchiga Telegramda. */
(function () {
  if (window.B1SW) return;
  var FN = "https://yhljeyxcporqienvdjax.supabase.co/functions/v1/schreiben_b1";
  var TP_URL = "https://timurrakhmonov252.github.io/telc/sw_b1_topics.json?v=1";
  var LIM = 30; // daqiqa
  var KEY = "b1sw_state";
  var TP = null, st = null, ov = null, tick = null;

  function init() { try { return window.__B1SW_INIT || (Telegram.WebApp.initData || ""); } catch (e) { return window.__B1SW_INIT || ""; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var nw = function (s) { return (String(s || "").match(/[A-Za-zÄÖÜäöüß0-9]+(?:[-'][A-Za-zÄÖÜäöüß0-9]+)*/g) || []).length; };
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  var rem = function () { return st && st.t0 ? LIM * 60 - Math.floor((Date.now() - st.t0) / 1000) : LIM * 60; };

  var CSS =
    "#b1sw{position:fixed;inset:0;z-index:2147483100;background:#f4f1f8;overflow:auto;-webkit-overflow-scrolling:touch;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1b2333}" +
    "#b1sw .w{max-width:620px;margin:0 auto;padding:10px 12px calc(40px + env(safe-area-inset-bottom))}" +
    "#b1sw .bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;background:#7c3aed;color:#fff;border-radius:0 0 14px 14px;padding:11px 14px;margin:-10px -12px 12px;font-weight:800}" +
    "#b1sw .bar button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:10px;padding:6px 10px;font-weight:700}" +
    "#b1sw .c{background:#fff;border-radius:16px;padding:14px;box-shadow:0 4px 16px rgba(30,42,68,.08);margin-bottom:12px}" +
    "#b1sw h3{margin:0 0 8px;font-size:17px}#b1sw p,#b1sw li{font-size:14.5px;line-height:1.5}#b1sw ul{margin:6px 0;padding-left:20px}" +
    "#b1sw .brief{white-space:pre-wrap;background:#fffbea;border:1.5px solid #e9c46a;border-radius:12px;padding:12px;font-size:14.5px;line-height:1.5}" +
    "#b1sw .intro{font-style:italic;color:#5b6577;font-size:14px;margin:0 0 8px}" +
    "#b1sw .pts li{font-weight:700}" +
    "#b1sw textarea{width:100%;box-sizing:border-box;min-height:48vh;font:16px/1.5 system-ui,-apple-system,sans-serif;padding:12px;border:2px solid #ddd3ee;border-radius:14px;background:#fff;color:#1b2333;resize:vertical}" +
    "#b1sw textarea:focus{outline:none;border-color:#7c3aed}" +
    "#b1sw .wc{display:flex;justify-content:space-between;font-size:13px;color:#6b7280;margin:6px 2px 0}" +
    "#b1sw .btn{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:800 16px system-ui,-apple-system,sans-serif;background:#7c3aed;color:#fff;margin-top:10px;cursor:pointer}" +
    "#b1sw .btn.alt{background:#efe7fb;color:#5b21b6}#b1sw .btn:disabled{opacity:.6}" +
    "#b1sw .msg{color:#c62828;font-size:14px;min-height:1em;margin:8px 0 0}" +
    "#b1sw .big{font:900 34px system-ui;text-align:center;margin:4px 0}#b1sw .sub{text-align:center;color:#5b6577;font-size:14px}" +
    "#b1sw .cr{display:flex;gap:10px;align-items:center;border-top:1px solid #eee;padding:9px 0}" +
    "#b1sw .g{flex:none;width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font:800 19px system-ui;color:#fff}" +
    "#b1sw .cr .t{flex:1;font-size:14px;line-height:1.35}#b1sw .cr .t small{color:#6b7280;display:block}#b1sw .cr .p{font:700 15px ui-monospace,Menlo,monospace}" +
    "#b1sw .fx{border-top:1px solid #eee;padding:7px 0;font-size:14px;line-height:1.4}#b1sw .fx s{color:#c62828}#b1sw .fx b{color:#15803d}#b1sw .fx small{display:block;color:#6b7280}" +
    "#b1sw .tx{white-space:pre-wrap;background:#f6f7fb;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.5}" +
    "#b1sw .pk{display:flex;gap:8px;border-top:1px solid #eee;padding:6px 0;font-size:14px;line-height:1.35}" +
    ".b1sw-card{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;border-radius:16px;padding:14px 16px;margin:0 0 12px;box-shadow:0 6px 18px rgba(124,58,237,.25)}" +
    ".b1sw-card h3{margin:0 0 4px;font-size:17px}.b1sw-card p{margin:0 0 10px;font-size:13.5px;opacity:.95;line-height:1.4}" +
    ".b1sw-card button{border:0;border-radius:12px;padding:11px 14px;font:800 15px system-ui;background:#fff;color:#6d28d9;width:100%}";
  function css() { if (document.getElementById("b1sw-css")) return; var s = document.createElement("style"); s.id = "b1sw-css"; s.textContent = CSS; document.head.appendChild(s); }
  var GC = { A: "#15803d", B: "#3b82f6", C: "#d97706", D: "#c62828" };
  var CR = [["aufgabe", "I. Aufgabenbewältigung", "4 ta bandni bajarish"], ["gestaltung", "II. Kommunikative Gestaltung", "Xat tuzilishi, bog'lovchilar"], ["korrekt", "III. Formale Richtigkeit", "Grammatika va imlo"]];

  function post(path, body) {
    body.initData = init();
    return fetch(FN + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, err: "ai" }; }); }, function () { return { ok: false, err: "net" }; });
  }
  function errMsg(j) {
    if (j && j.msg) return j.msg;
    return { auth: "Kirish tasdiqlanmadi. Botni yopib, qayta oching.", net: "Internet aloqasini tekshiring.", nokey: "AI hali ulanmagan." }[j && j.err] || "AI hozir band. Bir necha soniyadan keyin qayta bosing.";
  }
  function loadTopics(cb) {
    if (TP) return cb();
    fetch(TP_URL).then(function (r) { return r.json(); }).then(function (a) { TP = a; cb(); }, function () { body('<div class="c">⚠️ Mavzular yuklanmadi. Internetni tekshiring.</div><button class="btn" id="rl">Qayta urinish</button>'); q("#rl").onclick = function () { loadTopics(cb); }; });
  }
  var topic = function () { return TP && st ? TP.filter(function (t) { return t.id === st.tid; })[0] || TP[0] : null; };
  function q(s) { return ov.querySelector(s); }
  function body(h, timer) {
    ov.innerHTML = '<div class="w"><div class="bar"><span>✍️ telc B1 · Schreiben</span>' + (timer ? '<span id="tm">' + mmss(rem()) + '</span>' : '<button id="cl">✕ Yopish</button>') + '</div>' + h + '</div>';
    var c = q("#cl"); if (c) c.onclick = close;
  }
  function close() { clearInterval(tick); tick = null; if (ov) ov.remove(); ov = null; document.body.style.overflow = ""; }

  function open() {
    css();
    if (!ov) { ov = document.createElement("div"); ov.id = "b1sw"; document.body.appendChild(ov); document.body.style.overflow = "hidden"; }
    st = load();
    loadTopics(render);
  }
  function render() {
    clearInterval(tick); tick = null;
    if (!st || st.ph === "done" && st.closed) st = null;
    if (!st) return pre();
    if (st.ph === "run") return run();
    if (st.ph === "sending") return sending();
    if (st.ph === "done") return result();
    pre();
  }
  function taskHTML(t) {
    return '<div class="c"><h3>📩 ' + esc(t.id + ". " + t.name) + '</h3>' + (t.intro ? '<p class="intro">' + esc(t.intro) + '</p>' : '') +
      '<div class="brief">' + esc(t.brief) + '</div>' +
      '<p style="margin:12px 0 4px"><b>Antworten Sie. Schreiben Sie etwas zu allen vier Punkten:</b></p><ul class="pts">' + t.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul>' +
      '<p style="color:#5b6577;font-size:13.5px">Überlegen Sie sich eine passende Reihenfolge der Punkte, eine passende Einleitung und einen passenden Schluss. Vergessen Sie nicht Datum und Anrede.</p></div>';
  }
  function pre() {
    body('<div class="c"><h3>✍️ B1 Schreiben · shaxsiy xat</h3><ul>' +
      '<li>Sizga tanishingizdan xat keladi (mavzu <b>tasodifiy</b>, 34 ta mavzudan)</li>' +
      '<li>Javob xat yozasiz: <b>4 ta bandning hammasiga</b> javob bering</li>' +
      '<li>Datum, Anrede (<i>Liebe …, / Lieber …,</i>), Einleitung, Schluss va Gruß bo\'lsin; <b>du</b> bilan yozing</li>' +
      '<li>Vaqt: <b>' + LIM + ' daqiqa</b> — tugasa yozganingiz avtomatik topshiriladi. Kamida <b>100 so\'z</b> tavsiya etiladi</li>' +
      '<li>Nusxa ko\'chirib joylashtirish mumkin emas — xatni o\'zingiz yozasiz</li>' +
      '<li>AI xatolarni to\'g\'rilaydi va telc mezonlari bo\'yicha <b>45 ball</b>dan baholaydi. Natija ustozga ham boradi</li></ul>' +
      '<button class="btn" id="go">✍️ Boshlash</button></div>');
    q("#go").onclick = function () {
      var t = TP[Math.floor(Math.random() * TP.length)];
      st = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tid: t.id, ph: "run", t0: Date.now(), text: "" };
      save(); render(); ov.scrollTop = 0;
    };
  }
  function run() {
    if (rem() <= 0) return submit(true);
    var t = topic();
    body(taskHTML(t) + '<div class="c"><label for="ta"><b>Sizning xatingiz (nemis tilida):</b></label>' +
      '<textarea id="ta" spellcheck="false" autocapitalize="sentences" placeholder="Taschkent, den …&#10;&#10;Liebe(r) …,&#10;…"></textarea>' +
      '<div class="wc"><span id="wc">0 so\'z</span><span>tavsiya: 100+ so\'z</span></div><p class="msg" id="msg"></p>' +
      '<button class="btn" id="send">✅ Tekshirishga yuborish</button><button class="btn alt" id="later">⏸ Keyinroq davom etish</button></div>', true);
    var ta = q("#ta"); ta.value = st.text || "";
    var wc = function () { q("#wc").textContent = nw(ta.value) + " so'z"; }; wc();
    var last = ta.value;
    var noPaste = function (e) { e.preventDefault(); q("#msg").textContent = "⛔ Nusxa ko'chirib joylashtirish mumkin emas — xatni o'zingiz yozing."; };
    ["paste", "drop", "dragover", "copy", "cut", "contextmenu"].forEach(function (ev) { ta.addEventListener(ev, noPaste); });
    ta.addEventListener("beforeinput", function (e) { var x = e.inputType || ""; if (/^insertFrom(Paste|PasteAsQuotation|Drop|Yank)$/.test(x)) noPaste(e); });
    var tmr = null;
    ta.oninput = function () {
      if (ta.value.length - last.length > 30) { var p = ta.selectionStart; ta.value = last; try { ta.selectionStart = ta.selectionEnd = Math.min(p, last.length); } catch (_e) {} noPaste({ preventDefault: function () {} }); return; }
      last = ta.value; st.text = ta.value; wc(); clearTimeout(tmr); tmr = setTimeout(save, 400); q("#msg").textContent = "";
    };
    tick = setInterval(function () { var r = rem(), el = q("#tm"); if (el) el.textContent = mmss(r); if (r <= 0) { st.text = ta.value; save(); submit(true); } }, 1000);
    var warned = false;
    q("#send").onclick = function () {
      st.text = ta.value; save(); var n = nw(st.text);
      if (n < 1) { q("#msg").textContent = "Xat bo'sh."; return; }
      if (n < 80 && !warned) { warned = true; q("#msg").textContent = "Xatingiz qisqa (" + n + " so'z, tavsiya 100+). Baribir yuborasizmi? (yana bir marta bosing)"; return; }
      submit(false);
    };
    q("#later").onclick = function () { st.text = ta.value; save(); close(); };
  }
  function sending() {
    body('<div class="c" style="text-align:center"><h3>⏳ AI xatingizni tekshirmoqda…</h3><p>Odatda 15–40 soniya. Sahifani yopmang.</p></div>', false);
  }
  function submit(auto) {
    clearInterval(tick); tick = null;
    st.ph = "sending"; st.auto = !!auto; save(); sending();
    post("/check", { exam: st.id, topic: st.tid, text: st.text || "", auto: !!auto }).then(function (j) {
      if (j && j.ok && j.res) { st.ph = "done"; st.res = j.res; save(); return result(); }
      st.ph = "run"; save();
      body('<div class="c"><h3>⚠️ Tekshirib bo\'lmadi</h3><p>' + esc(errMsg(j)) + '</p><p>Xatingiz saqlangan.</p><button class="btn" id="again">🔁 Qayta yuborish</button><button class="btn alt" id="back">✏️ Xatga qaytish</button></div>');
      q("#again").onclick = function () { submit(auto); };
      q("#back").onclick = function () { if (rem() <= 0) st.t0 = Date.now() - (LIM * 60 - 120) * 1000; save(); run(); };
    });
  }
  function result() {
    var r = st.res, t = topic();
    var h = '<div class="c"><div class="big" style="color:' + (r.total >= 27 ? "#15803d" : "#c62828") + '">' + r.total + ' / 45</div><div class="sub">' +
      esc(t ? t.name : "") + ' · ' + r.words + " so'z" + (r.niveau ? " · daraja: " + esc(r.niveau) : "") + (st.auto ? " · ⏱ avtomatik topshirildi" : "") + '</div>' +
      (r.zero ? '<p class="msg">I mezon D — telc qoidasi bo\'yicha butun xat 0 ball.</p>' : '') +
      CR.map(function (k) { var c = r.c[k[0]]; return '<div class="cr"><div class="g" style="background:' + GC[c.grade] + '">' + c.grade + '</div><div class="t"><b>' + k[1] + '</b><small>' + k[2] + ' — ' + esc(c.why) + '</small></div><div class="p">' + r.pts[k[0]] + '/15</div></div>'; }).join("") + '</div>';
    if (r.summary) h += '<div class="c"><h3>💬 Nega shu ball?</h3><p>' + esc(r.summary) + '</p></div>';
    if (r.punkte && r.punkte.length) h += '<div class="c"><h3>📋 4 ta band</h3>' + r.punkte.map(function (p) { return '<div class="pk"><span>' + ({ ja: "✅", teilweise: "🟡", nein: "❌" }[p.status] || "🟡") + '</span><span><b>' + esc(p.punkt) + '</b><br>' + esc(p.kommentar) + '</span></div>'; }).join("") + '</div>';
    if (r.fixes && r.fixes.length) h += '<div class="c"><h3>✏️ Xatolar (' + r.fixes.length + ')</h3>' + r.fixes.map(function (f) { return '<div class="fx"><s>' + esc(f.wrong) + '</s> → <b>' + esc(f.right) + '</b><small>' + esc(f.why) + '</small></div>'; }).join("") + '</div>';
    if (r.corrected) h += '<div class="c"><h3>✅ To\'g\'rilangan xat</h3><div class="tx">' + esc(r.corrected) + '</div></div>';
    if (r.good && r.good.length) h += '<div class="c"><h3>👍 Yaxshi tomonlar</h3><ul>' + r.good.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>';
    if (r.tips && r.tips.length) h += '<div class="c"><h3>💡 Maslahatlar</h3><ul>' + r.tips.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>';
    if (r.phrases && r.phrases.length) h += '<div class="c"><h3>🗂 Foydali iboralar</h3><ul>' + r.phrases.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>';
    h += '<div class="c"><h3>📄 Sizning xatingiz</h3><div class="tx">' + esc(st.text || "") + '</div></div>' +
      '<button class="btn" id="new">✍️ Yangi mavzu bilan yana yozish</button><button class="btn alt" id="cl2">⬅️ Orqaga</button>' +
      '<p class="sub" style="margin-top:12px">Bu AI bahosi — mashq simulyatsiyasi, rasmiy telc natijasi emas.</p>';
    body(h);
    ov.scrollTop = 0;
    q("#new").onclick = function () { st = null; save(); pre(); ov.scrollTop = 0; };
    q("#cl2").onclick = function () { st.closed = true; save(); close(); };
  }

  // ai_b1.js imtihon sahifasiga karta qo'yadi
  function card(el) {
    css();
    var s = load(), inRun = s && (s.ph === "run" || s.ph === "sending");
    var d = document.createElement("div"); d.className = "b1sw-card";
    d.innerHTML = '<h3>✍️ telc B1 · Schreiben (AI)</h3><p>Shaxsiy xat yozing — AI tekshiradi va 45 balldan baholaydi. ' + LIM + ' daqiqa.</p><button type="button">' + (inRun ? "▶️ Xatni davom ettirish" : "✍️ Schreiben boshlash") + '</button>';
    d.querySelector("button").onclick = open;
    el.insertBefore(d, el.firstChild);
  }
  window.B1SW = { open: open, card: card };
})();
