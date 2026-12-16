/* Sprechen — telc B2 mündliche Prüfung.
   Asosiy bot (app.html ichidan: AISprech.mount(el, {t2: MUND, t3: MT3})): AI yo'q, o'quvchi o'z ovozini yozib, qayta eshitadi.
   Imtihon boti (data.exam bilan): AI imtihon oluvchi (Gemini) va baho. */
(function () {
  var FN = "https://yhljeyxcporqienvdjax.supabase.co/functions/v1/sprechen";
  var MAXSEC = { 1: 210, 2: 120, 3: 120 };
  // telc B2 mündliche Prüfung – Teil 1: 7 rasmiy mavzu. Har biri: [nemischa, o'zbekcha, kichik punktlar (nemischa), o'zbekcha izoh]
  var T1 = [
    ["Reise", "Sayohat", "Ziel, Zeit, Land und Leute, Sehenswürdigkeiten", "Manzil, vaqt, mamlakat va odamlar, diqqatga sazovor joylar"],
    ["Buch", "Kitob", "Thema, Autor, Meinung", "Mavzu, muallif, fikringiz"],
    ["Film", "Film", "Thema, Handlung, Schauspieler, Meinung", "Mavzu, syujet, aktyorlar, fikringiz"],
    ["Sportereignis", "Sport voqeasi", "Sportart, Ort, Personen, Ergebnis", "Sport turi, joy, ishtirokchilar, natija"],
    ["Musikveranstaltung", "Musiqa tadbiri", "Musikrichtung, Musiker, Ort", "Musiqa yo'nalishi, musiqachi, joy"],
    ["Wichtige Person im Leben", "Hayotdagi muhim inson", "wer, wann, warum wichtig", "kim, qachon, nega muhim"],
    ["Wichtige Erfahrung", "Muhim tajriba", "was, wann, wo, mit wem, warum wichtig", "nima, qachon, qayerda, kim bilan, nega muhim"]
  ];
  var TN = { 1: "Teil 1 · Präsentation", 2: "Teil 2 · Diskussion", 3: "Teil 3 · Gemeinsam planen" };
  var CR = [["aufgabe", "Topshiriqni bajarish"], ["fluss", "Ravonlik"], ["korrekt", "Grammatika"], ["wortschatz", "So'z boyligi"], ["aussprache", "Talaffuz"]];

  // ---- Ovozli mashq (asosiy bot @Shogirtlarim_uchun_bot): AI yo'q. O'quvchi o'z ovozini yozib oladi va qayta eshitib tahlil qiladi.
  // Yozuvlar faqat telefonda (xotirada) turadi, serverga yuborilmaydi.
  var EXAM_BOT = "Timur_B2simulyatsiya_bot";
  var PR_RATE = 22050; // eshitish sifati uchun (AI uchun 16 kHz yetarli edi)
  var Q2 = [
    ["Worum geht es im Text?", "Matn nima haqida? Asosiy fikrni o'z so'zlaringiz bilan qisqacha aytib bering."],
    ["Haben Sie persönliche Erfahrungen zu diesem Thema?", "Bu mavzu bo'yicha shaxsiy tajribangiz bormi? Misol keltiring."],
    ["Welche positiven Aspekte hat das Thema?", "Ijobiy tomonlari qanday? Sabab bilan ayting."],
    ["Welche negativen Aspekte sehen Sie?", "Salbiy tomonlari qanday? Sabab bilan ayting."],
    ["Was ist Ihr Fazit?", "Xulosangiz: siz qaysi fikrdasiz va nega?"]
  ];
  var CHECK = {
    1: ["Mavzuni aytib, kirish qildimmi?", "Barcha punktlar bo'yicha gapirdimmi?", "Bog'lovchilar ishlatdimmi (zuerst, außerdem, deshalb, zum Schluss)?", "Xulosa bilan tugatdimmi?", "Taxminan 2 daqiqa gapira oldimmi?"],
    2: ["Matn mazmunini o'z so'zlarim bilan aytdimmi?", "Fikrimni sabab bilan asosladimmi (weil, da, denn)?", "Misol keltirdimmi?", "Ijobiy va salbiy tomonlarni aniq ajratdimmi?", "Aniq xulosa (Fazit) aytdimmi?"],
    3: ["Taklif berdimmi (Ich schlage vor …, Wie wäre es, wenn …)?", "Sherigimning fikrini so'radimmi?", "Rozilik yoki rad etishni sabab bilan aytdimmi?", "Vazifalarni taqsimladimmi (wer macht was)?", "Kelishilgan natijani yakunladimmi?"],
    all: ["Fe'l o'rni to'g'rimi (fe'l 2-o'rinda; weil/dass bilan oxirida)?", "Artikl va kelishiklar to'g'rimi (der/die/das, Akkusativ/Dativ)?", "Uzoq pauzalar va «äh» kam bo'ldimi?", "Talaffuz aniq, so'zlar tushunarlimi?"]
  };
  var PHRASES = {
    1: ["Ich möchte heute über … sprechen.", "Zuerst möchte ich erzählen, …", "Besonders gut gefallen hat mir, dass …", "Abschließend kann ich sagen, dass …"],
    2: ["In dem Text geht es um …", "Ich habe selbst die Erfahrung gemacht, dass …", "Ein großer Vorteil ist, dass …", "Andererseits muss man bedenken, dass …", "Zusammenfassend bin ich der Meinung, dass …"],
    3: ["Ich schlage vor, dass wir …", "Wie wäre es, wenn wir …?", "Das ist eine gute Idee, aber …", "Was hältst du davon?", "Dann machen wir es so: Ich kümmere mich um …"]
  };
  var prCleanup = null;

  var CSS =
    ".ai{max-width:560px;margin:0 auto;padding:4px 2px 30px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1b2333}" +
    ".ai-card{background:#fff;border-radius:16px;padding:16px;box-shadow:0 4px 16px rgba(30,42,68,.08);margin-bottom:12px}" +
    ".ai-card h3{margin:0 0 6px;font-size:17px}.ai-card p{margin:6px 0;color:#5b6577;font-size:14px;line-height:1.45}" +
    ".ai-tabs{display:flex;gap:6px;margin-bottom:12px}.ai-tabs button{flex:1;border:2px solid #e3d3ea;background:#fff;border-radius:12px;padding:10px 4px;font-weight:700;font-size:13px;color:#7a2a5a;cursor:pointer}" +
    ".ai-tabs button.on{background:#db2777;border-color:#db2777;color:#fff}" +
    ".ai-q{width:100%;box-sizing:border-box;border:2px solid #dde3ef;border-radius:12px;padding:11px 12px;font-size:15px;margin-bottom:10px;background:#fff;color:#1b2333}" +
    ".ai-it{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eef1f6;background:none;padding:11px 4px;font-size:15px;cursor:pointer;color:#1b2333}" +
    ".ai-it small{display:block;color:#8a93a6;font-size:12.5px;margin-top:2px}.ai-it:last-child{border-bottom:0}" +
    ".ai-btn{display:block;width:100%;margin-top:10px;background:#db2777;color:#fff;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:700;cursor:pointer}" +
    ".ai-btn.alt{background:#fbe7f1;color:#b0185f}.ai-btn:disabled{opacity:.5}" +
    ".ai-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:13px;color:#5b6577}" +
    ".ai-top b{color:#1b2333;font-size:14px}.ai-x{border:0;background:#eef2fb;color:#3b4a6b;border-radius:10px;padding:7px 10px;font-weight:700;cursor:pointer}" +
    ".ai-task{font-size:14px;line-height:1.45;color:#3b4a6b}.ai-task details{margin-top:6px}.ai-task summary{cursor:pointer;color:#b0185f;font-weight:700}" +
    ".ai-task .tx{white-space:pre-wrap;max-height:260px;overflow:auto;background:#f7f8fc;border-radius:10px;padding:10px;margin-top:6px;font-size:13.5px}" +
    ".ai-chat{display:flex;flex-direction:column;gap:10px;margin:12px 0 150px}" +
    ".ai-m{max-width:86%;padding:11px 13px;border-radius:16px;font-size:15.5px;line-height:1.45;word-break:break-word;position:relative}" +
    ".ai-m.ai{align-self:flex-start;background:#fff;box-shadow:0 2px 10px rgba(30,42,68,.08);border-bottom-left-radius:4px}" +
    ".ai-m.me{align-self:flex-end;background:#db2777;color:#fff;border-bottom-right-radius:4px}" +
    ".ai-m .who{display:block;font-size:11.5px;opacity:.65;margin-bottom:3px;font-weight:700}" +
    ".ai-m .pl{border:0;background:#fbe7f1;color:#b0185f;border-radius:20px;padding:4px 10px;font-size:13px;font-weight:700;margin-top:7px;cursor:pointer}" +
    ".ai-m.wait{opacity:.7;font-style:italic}" +
    ".ai-bar{position:fixed;left:0;right:0;bottom:0;background:rgba(244,246,251,.97);backdrop-filter:blur(6px);padding:10px 14px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(30,42,68,.08);z-index:50}" +
    ".ai-bar .in{max-width:560px;margin:0 auto;display:flex;align-items:center;gap:10px}" +
    ".ai-mic{flex:1;border:0;border-radius:16px;padding:16px 10px;font-size:17px;font-weight:800;background:#db2777;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".ai-mic.rec{background:#e0453a;animation:aiP 1.2s infinite}.ai-mic:disabled{background:#c9cfdc}" +
    "@keyframes aiP{50%{box-shadow:0 0 0 8px rgba(224,69,58,.18)}}" +
    ".ai-sm{border:0;background:#fff;border-radius:14px;padding:14px 13px;font-size:18px;box-shadow:0 2px 8px rgba(30,42,68,.1);cursor:pointer}" +
    ".ai-txt{display:flex;gap:8px;max-width:560px;margin:8px auto 0}.ai-txt textarea{flex:1;border:2px solid #dde3ef;border-radius:12px;padding:9px;font-size:15px;resize:none;font-family:inherit}" +
    ".ai-txt button{border:0;background:#db2777;color:#fff;border-radius:12px;padding:0 14px;font-weight:800;font-size:15px}" +
    ".ai-fin{max-width:560px;margin:6px auto 0;display:block;width:100%;border:0;background:none;color:#b0185f;font-weight:700;font-size:13.5px;padding:4px;cursor:pointer}" +
    ".ai-sc{display:flex;align-items:center;gap:8px;margin:7px 0;font-size:14px}.ai-sc span{width:130px}.ai-sc i{flex:1;height:9px;background:#eef1f6;border-radius:9px;overflow:hidden}" +
    ".ai-sc i b{display:block;height:100%;background:#db2777;border-radius:9px}.ai-sc em{font-style:normal;font-weight:800;width:34px;text-align:right}" +
    ".ai-big{text-align:center}.ai-big .n{font-size:42px;font-weight:900;color:#db2777;line-height:1.1}.ai-big .lv{display:inline-block;margin-top:6px;background:#fbe7f1;color:#b0185f;font-weight:800;border-radius:20px;padding:4px 12px}" +
    ".ai-l{margin:6px 0 0;padding-left:18px;font-size:14.5px;line-height:1.5}.ai-l li{margin:4px 0}" +
    ".ai-fx{border-top:1px solid #eef1f6;padding:9px 0;font-size:14.5px;line-height:1.45}.ai-fx .w{color:#b3261e;text-decoration:line-through}.ai-fx .r{color:#127a3e;font-weight:700}.ai-fx .y{color:#5b6577;font-size:13.5px}" +
    ".ai-err{background:#fdecec;color:#b3261e;border-radius:12px;padding:10px 12px;font-size:14px;margin:8px 0}" +
    // Ovozli mashq (asosiy bot)
    ".pr-st{border-left:4px solid #db2777}.pr-st .n{display:inline-block;background:#fbe7f1;color:#b0185f;font-weight:800;font-size:12px;border-radius:20px;padding:2px 9px;margin-bottom:6px}" +
    ".pr-st .de{font-size:16px;font-weight:700;color:#1b2333;margin:2px 0}.pr-st .uz{font-size:13.5px;color:#5b6577;margin:4px 0 8px;line-height:1.4}" +
    ".pr-rec{display:block;width:100%;border:0;border-radius:14px;padding:13px;font-size:16px;font-weight:800;background:#db2777;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".pr-rec.on{background:#e0453a;animation:aiP 1.2s infinite}.pr-rec:disabled{background:#c9cfdc}" +
    ".pr-tk{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #eef1f6}.pr-tk b{font-size:13px;white-space:nowrap;color:#3b4a6b}" +
    ".pr-tk audio{flex:1;min-width:0;height:38px}.pr-tk button{border:0;background:#eef2fb;border-radius:10px;padding:8px 9px;cursor:pointer;font-size:14px}" +
    ".pr-ck label{display:flex;gap:9px;align-items:flex-start;padding:7px 0;font-size:14.5px;line-height:1.4;border-bottom:1px solid #f1f3f8;cursor:pointer}.pr-ck label:last-child{border-bottom:0}" +
    ".pr-ck input{width:19px;height:19px;margin:1px 0 0;flex:none;accent-color:#db2777}.pr-ck h4{margin:12px 0 2px;font-size:13px;color:#b0185f;text-transform:uppercase;letter-spacing:.03em}";

  function css() { if (document.getElementById("ai-css")) return; var s = document.createElement("style"); s.id = "ai-css"; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var INIT = "";
  function initData() { if (INIT) return INIT; try { return (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) || ""; } catch (e) { return ""; } }
  function hap(t) { try { Telegram.WebApp.HapticFeedback.impactOccurred(t || "light"); } catch (e) {} }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function errText(e, msg) {
    if (msg && (e === "limit" || e === "nosession" || e === "moved")) return msg; // server yuborgan aniq xabar
    return { auth: "Kirish tasdiqlanmadi. Botdan saytni qayta oching.", nokey: "AI hali ulanmagan. Ustoz sozlashi kerak.", cap: "Bugungi limit tugadi. Ertaga davom eting.", limit: "Bugungi limit tugadi. Ertaga davom eting.", nosession: "Suhbat topilmadi. Mavzuni qaytadan tanlab boshlang.", big: "Yozuv juda uzun. Qisqaroq gapiring.", net: "Internet aloqasini tekshiring." }[e] || "AI hozir band (Google serverlari). Bir necha soniyadan keyin «Qayta yuborish»ni bosing.";
  }

  // AI band bo'lsa (Google serveri) bir marta avtomatik qayta urinadi
  function post(path, meta, blob) {
    return post1(path, meta, blob).catch(function (e) {
      if (e.message !== "ai") throw e;
      return new Promise(function (r) { setTimeout(r, 2500); }).then(function () { return post1(path, meta, blob); });
    });
  }
  function post1(path, meta, blob) {
    meta.initData = initData();
    var opt = { method: "POST" };
    if (blob) { var fd = new FormData(); fd.append("meta", JSON.stringify(meta)); fd.append("audio", blob, "a.wav"); opt.body = fd; }
    else { opt.headers = { "content-type": "application/json" }; opt.body = JSON.stringify(meta); }
    return fetch(FN + path, opt).then(function (r) {
      if (path === "/tts" && r.ok) return r.blob();
      return r.json().then(function (j) { if (!j.ok) { var er = new Error(j.err || "ai"); er.msg = j.msg; throw er; } return j; }, function () { throw new Error("ai"); });
    }, function () { throw new Error("net"); });
  }

  // ---- Ovoz yozish: 16 kHz mono WAV
  var Rec = {
    ctx: null, stream: null, node: null, src: null, bufs: [], rate: 16000, on: false,
    start: function (rate) {
      var self = this;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("nomic"));
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }).then(function (st) {
        var AC = window.AudioContext || window.webkitAudioContext;
        self.ctx = self.ctx || new AC();
        if (self.ctx.state === "suspended") self.ctx.resume();
        self.rate = Math.min(rate || 16000, self.ctx.sampleRate || 48000);
        self.stream = st; self.bufs = []; self.on = true;
        self.src = self.ctx.createMediaStreamSource(st);
        self.node = self.ctx.createScriptProcessor(4096, 1, 1);
        self.node.onaudioprocess = function (e) { if (self.on) self.bufs.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
        self.src.connect(self.node); self.node.connect(self.ctx.destination);
      });
    },
    stop: function () {
      this.on = false;
      try { this.src.disconnect(); this.node.disconnect(); } catch (e) {}
      try { this.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      var inRate = this.ctx ? this.ctx.sampleRate : 48000, n = 0, i, j;
      for (i = 0; i < this.bufs.length; i++) n += this.bufs[i].length;
      var all = new Float32Array(n), o = 0;
      for (i = 0; i < this.bufs.length; i++) { all.set(this.bufs[i], o); o += this.bufs[i].length; }
      this.bufs = [];
      var ratio = inRate / this.rate, len = Math.floor(n / ratio), pcm = new Int16Array(len);
      for (i = 0; i < len; i++) {
        var a = Math.floor(i * ratio), b = Math.min(n, Math.floor((i + 1) * ratio)), s = 0, c = 0;
        for (j = a; j < b; j++) { s += all[j]; c++; }
        var v = c ? s / c : 0; v = Math.max(-1, Math.min(1, v)); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      var buf = new ArrayBuffer(44 + pcm.length * 2), d = new DataView(buf), r = this.rate;
      var w = function (p, s) { for (var k = 0; k < s.length; k++) d.setUint8(p + k, s.charCodeAt(k)); };
      w(0, "RIFF"); d.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, r, true); d.setUint32(28, r * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, pcm.length * 2, true);
      new Int16Array(buf, 44).set(pcm);
      return { blob: new Blob([buf], { type: "audio/wav" }), sec: len / r };
    }
  };

  // ---- Ovoz chiqarish (iOS uchun bitta "ochilgan" audio element)
  var player = null, curUrl = null;
  function unlock() {
    if (!player) { player = new Audio(); player.setAttribute("playsinline", ""); }
    try { player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; var p = player.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function stopPlay() { try { player && player.pause(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
  function speakFallback(text) {
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = 0.95;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^de/i.test(x.lang); })[0]; if (v) u.voice = v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }
  var ttsCache = {};
  function say(text, btn) {
    stopPlay();
    if (btn) btn.textContent = "⏳ Ovoz…";
    var done = function () { if (btn) btn.textContent = "🔊 Qayta eshitish"; };
    var play = function (blob) {
      if (!player) unlock();
      if (curUrl && !ttsCache[text]) URL.revokeObjectURL(curUrl);
      curUrl = URL.createObjectURL(blob); ttsCache[text] = curUrl;
      player.src = curUrl; var p = player.play(); done();
      if (p && p.catch) p.catch(function () { speakFallback(text); });
    };
    if (ttsCache[text]) { player.src = ttsCache[text]; var p0 = player.play(); if (p0 && p0.catch) p0.catch(function () {}); done(); return; }
    post("/tts", { text: text, voice: "Charon" }).then(play, function () { done(); speakFallback(text); });
  }

  // 26.11.2026: telc B1 Sprechen (ustoz so'rovi) — faqat B1_IDS dagi o'quvchi imtihon botida B2 o'rniga ai_b1.js (B1 imtihoni) ni oladi.
  // Boshqa o'quvchilar uchun hech narsa o'zgarmaydi. Server tomoni: sprechen_b1 funksiyasi (bot_state.sprechen_b1_users bilan tekshiradi).
  var B1_IDS = ["5596845456", "8662699342"];
  var AI_BASE = (function () { try { var s = document.currentScript && document.currentScript.src; if (s && /\/ai\.js/.test(s)) return s.replace(/ai\.js.*$/, ""); } catch (e) {} return "https://timurrakhmonov252.github.io/telc/"; })();
  function b1User(EX) {
    var id = "";
    try { id = String((Telegram.WebApp.initDataUnsafe.user || {}).id || ""); } catch (e) {}
    if (!id) { try { id = String((JSON.parse(new URLSearchParams(EX.initData || "").get("user") || "{}") || {}).id || ""); } catch (e) {} }
    return !!id && B1_IDS.indexOf(id) >= 0;
  }
  // 09.12.2026: ustoz yuborgan telc B2 Sprechen Teil 3 (Gemeinsam etwas planen) imtihon savollari — 42 ta (nemischa + o'zbekcha).
  // Sahifa bergan data.t3 ro'yxatiga qo'shiladi (bir xil topshiriq takrorlanmaydi). Asosiy bot mashqi, imtihon va juftlik rejimi — hammasida.
  var T3_IMT = [["x1", "Umzug eines Freundes", "Do'stning ko'chishi", "Ihr Freund zieht in eine andere Stadt um und Sie wollen beim Umzug helfen. Überlegen Sie, wie Sie helfen können, und machen Sie Ihrem Partner Vorschläge.", "Do'stingiz boshqa shaharga ko'chmoqda va siz ko'chishda yordam bermoqchisiz. Qanday yordam bera olishingizni o'ylang va sherigingizga takliflar bering.", [["Transport und Umzugswagen"], ["Kartons packen"], ["Helfer und Termin"], ["Essen und Getränke für die Helfer"]]], ["x2", "Hochzeitsüberraschung", "To'y uchun ajablanish", "Ein gemeinsamer Freund will heiraten. Sie organisieren eine Hochzeitsüberraschung für Ihren Freund. Überlegen Sie, was für Überraschungen Sie anbieten können, und machen Sie Ihrem Partner Vorschläge.", "Umumiy do'stingiz turmush qurmoqchi. Siz do'stingiz uchun to'y ajablanishi tashkil qilyapsiz. Qanday ajablanishlar taklif qila olishingizni o'ylang va sherigingizga takliflar bering.", [["Art der Überraschung"], ["Geschenk"], ["Kosten"], ["Wer macht was?"]]], ["x3", "Besuch aus Amerika", "Amerikadan mehmon", "Ein Freund kommt aus Amerika nach Deutschland in den Urlaub und Sie wollen ihm helfen. Überlegen Sie gemeinsam, was Sie tun können.", "Do'stingiz Amerikadan Germaniyaga dam olishga keladi va siz unga yordam bermoqchisiz. Birgalikda nima qilishingiz mumkinligini o'ylang.", [["Abholung und Unterkunft"], ["Sehenswürdigkeiten"], ["Ausflüge"], ["Essen und Kultur"]]], ["x4", "Museumsexkursion", "Muzeyga ekskursiya", "Sie wollen mit Ihrem Sprachkurs eine Exkursion zu einem Museum im deutschsprachigen Raum unternehmen. Einigen Sie sich schnell auf ein Ziel. Falls Ihnen nichts einfällt: Besuchen Sie doch die Pinakothek der Moderne in München. Bereiten Sie dann die Exkursion vor. Denken Sie auch an eine Führung und daran, was Sie sonst am Zielort unternehmen können.", "Til kursingiz bilan nemis tilli hududdagi muzeyga ekskursiya qilmoqchisiz. Tezda bitta manzilga kelishing. Agar fikr bo'lmasa, Myunxendagi Zamonaviy san'at Pinakotekasiga boring. So'ng ekskursiyaga tayyorlaning. Ekskursovod va manzilda yana nima qilish mumkinligini ham o'ylang.", [["Ziel und Termin"], ["Anreise und Kosten"], ["Führung"], ["Programm am Zielort"]]], ["x5", "Kochnachmittag-Party", "Pishirish ziyofati", "Sie organisieren im Deutschkurs eine Kochnachmittag-Party. Planen Sie mit Ihrem Partner ein Programm dafür und machen Sie gemeinsam Vorschläge.", "Nemis tili kursida tushdan keyin pishirish ziyofati tashkil qilyapsiz. Sherigingiz bilan unga dastur tuzing va birgalikda takliflar bering.", [["Ort und Zeit"], ["Gerichte und Zutaten"], ["Einkauf und Kosten"], ["Aufgabenverteilung"]]], ["x6", "Besuch im Kinderkrankenhaus", "Bolalar kasalxonasiga tashrif", "Sie organisieren einen Besuch im Kinderkrankenhaus und sollen bei der Planung helfen. Überlegen Sie, wie der Besuch ablaufen sollte, und entwickeln Sie einen Plan, wie Sie den Kindern Vergnügen bringen.", "Bolalar kasalxonasiga tashrif tashkil qilyapsiz va rejalashtirishda yordam berishingiz kerak. Tashrif qanday o'tishi kerakligini o'ylang va bolalarga quvonch olib kelish rejasini ishlab chiqing.", [["Termin mit dem Krankenhaus"], ["Programm (Spiele, Musik, Vorlesen)"], ["Kleine Geschenke"], ["Wer macht was?"]]], ["x7", "Interkulturelles Sportfest", "Madaniyatlararo sport bayrami", "In Ihrer Stadt organisieren Sie ein interkulturelles Sportfest. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können. Planen Sie gemeinsam, was Sie organisieren können.", "Shahringizda madaniyatlararo sport bayrami tashkil qilinadi. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang. Birgalikda nimani tashkil qila olishingizni rejalashtiring.", [["Ort und Datum"], ["Sportarten"], ["Essen aus verschiedenen Ländern"], ["Werbung"]]], ["x8", "Kinobesuch am Kursende", "Kurs oxirida kinoga borish", "Nächsten Freitag ist der letzte Tag des Deutschkurses und Sie wollen zusammen ins Kino gehen. Schmieden Sie mit Ihrem Partner einen Plan für das aktuelle Kino-Programm. Überlegen Sie, was Sie machen können, und machen Sie gemeinsam Vorschläge.", "Kelasi juma nemis tili kursining so'nggi kuni, va siz birga kinoga bormoqchisiz. Sherigingiz bilan hozirgi kino dasturi bo'yicha reja tuzing. Nima qilish mumkinligini o'ylang va birgalikda takliflar bering.", [["Film auswählen"], ["Kino und Uhrzeit"], ["Tickets"], ["Danach: Essen gehen?"]]], ["x9", "Flohmarkt im Stadtviertel", "Mahallada bit bozori", "Im Frühling möchten Sie in Ihrem Stadtviertel einen Flohmarkt organisieren. Laden Sie Ihre Nachbarn zur gemeinsamen Organisation ein, überlegen Sie den Ablauf und machen Sie Ihrem Partner Vorschläge. Legen Sie gemeinsam Datum und Ort fest und besprechen Sie die Details, damit möglichst viele Nachbarn mitmachen.", "Bahorda o'z mahallangizda bit bozori (Flohmarkt) tashkil qilmoqchisiz. Qo'shnilarni birgalikda tashkil qilishga taklif qiling, tartibini o'ylang va sherigingizga takliflar bering. Sana va joyni birgalikda belgilang, tafsilotlarni muhokama qiling, shunda ko'proq qo'shni qatnashsin.", [["Datum und Ort"], ["Einladung der Nachbarn"], ["Stände und Ablauf"], ["Essen und Getränke"]]], ["x10", "Schlechte Noten", "Past baholar", "Das dreizehnjährige Kind eines Freundes hat schlechte Noten in der Schule. Überlegen Sie, was Sie tun können, um ihm zu helfen und die Noten zu verbessern. Entwickeln Sie dann gemeinsam einen Plan, wie das Kind in der Schule erfolgreicher werden kann.", "Do'stingizning o'n uch yoshli bolasining maktabdagi baholari past. Unga baholarini yaxshilashda yordam berish uchun nima qila olishingizni o'ylang. So'ng bola maktabda muvaffaqiyatli bo'lishi uchun birgalikda reja tuzing.", [["Gründe finden"], ["Gespräch mit Lehrern"], ["Nachhilfe und Lernplan"], ["Motivation"]]], ["x11", "Geld für Straßenkinder", "Ko'cha bolalari uchun pul", "Sie wollen gemeinsam Geld für Straßenkinder sammeln. Sie kennen eine Hilfsorganisation, die in den nächsten drei Monaten ein spezielles Programm für diese Kinder durchführt. Besprechen Sie mit Ihrem Partner Ihre Ideen und einigen Sie sich über die Einzelheiten: wer was wann machen soll.", "Ko'chadagi bolalar uchun birgalikda pul yig'moqchisiz. Siz bir yordam tashkilotini bilasiz, u keyingi uch oy ichida shu bolalar uchun maxsus dastur o'tkazadi. Sherigingiz bilan g'oyalaringizni muhokama qiling va tafsilotlarda kelishing: kim nima qachon qilishi kerak.", [["Ideen zum Sammeln"], ["Termine"], ["Werbung"], ["Wer macht was wann?"]]], ["x12", "Museumsbesuch mit dem Kurs", "Kurs bilan muzeyga", "Sie möchten mit Kolleginnen und Kollegen aus dem Sprachkurs ein Museum besuchen. Überlegen Sie gemeinsam, was Sie tun können. Teilen Sie Ihrem Partner Ihre Ideen mit. Entwickeln Sie dann gemeinsam Ihre Vorschläge für den Besuch.", "Til kursidagi hamkasblaringiz bilan muzeyga tashrif buyurmoqchisiz. Birgalikda nima qilishingiz mumkinligini o'ylang. Sherigingizga g'oyalaringizni ayting. So'ng tashrif uchun takliflaringizni birgalikda ishlab chiqing.", [["Welches Museum?"], ["Termin und Anreise"], ["Eintritt und Führung"], ["Programm danach"]]], ["x13", "Geburtstag im Kurs", "Kursdoshning tug'ilgan kuni", "Ein Teilnehmer aus Ihrem Sprachkurs hat am Wochenende Geburtstag. Überlegen Sie, was der Kurs dem Teilnehmer schenken könnte und wie die Feier ablaufen könnte. Teilen Sie Ihrem Partner Ihre Ideen mit. Entwickeln Sie dann gemeinsam Ihre Vorschläge für das Geschenk und das Programm der Feier am Wochenende.", "Til kursingizdagi ishtirokchining hafta oxirida tug'ilgan kuni bor. Kurs unga nima sovg'a qilishi va bayram qanday o'tishi mumkinligini o'ylang. Sherigingizga g'oyalaringizni ayting. So'ng sovg'a va hafta oxiridagi bayram dasturi bo'yicha takliflarni birgalikda ishlab chiqing.", [["Geschenk"], ["Ort und Zeit"], ["Essen und Musik"], ["Geld sammeln"]]], ["x14", "Fremdsprachen in der Schule", "Maktabda chet tili haqida", "Sie sind von einer Schule eingeladen worden, um über die Notwendigkeit des Fremdsprachenlernens aus Ihrer Sicht und Ihren Erfahrungen zu berichten. Sammeln Sie Argumente und machen Sie Ihrem Partner Vorschläge. Erstellen Sie zusammen eine Liste mit Stichpunkten für eine 15-minütige Präsentation vor den Schülern.", "Maktab sizni chet tilini o'rganish zarurati haqida o'z qarashingiz va tajribangiz asosida gapirib berish uchun taklif qildi. Dalillar to'plang va sherigingizga takliflar bering. O'quvchilar oldida 15 daqiqalik taqdimot uchun tezislar ro'yxatini birgalikda tuzing.", [["Argumente sammeln"], ["Eigene Erfahrungen"], ["Aufbau der Präsentation"], ["Wer spricht worüber?"]]], ["x15", "Buchmesse", "Kitob yarmarkasi", "An einem Kulturzentrum in Ihrer Stadt soll eine Buchmesse stattfinden. Sie wollen bei der Planung helfen. Überlegen Sie, was Sie tun können. Denken Sie beispielsweise an Informationsmaterial oder Poster.", "Shahringizdagi madaniyat markazida kitob yarmarkasi o'tkazilmoqchi. Rejalashtirishda yordam bermoqchisiz. Nima qila olishingizni o'ylang. Masalan, axborot materiallari yoki posterlar haqida o'ylang.", [["Informationsmaterial und Poster"], ["Programm (Lesungen)"], ["Werbung"], ["Helfer"]]], ["x16", "Studienreise von Schülern", "O'quvchilarning o'quv safari", "Eine Gruppe von Schülern macht eine Studienreise in Ihr Heimatland und möchte erfahren, was Schüler interessieren könnte. Sie sollen das Programm der Gruppe zusammen planen. Wenn Sie aus unterschiedlichen Heimatländern kommen, einigen Sie sich bitte schnell auf ein Land. Überlegen Sie, was zu tun ist, und denken Sie an Besuche von Schulen, Universitäten, Bibliotheken und Vorträge.", "O'quvchilardan iborat bir guruh vataningizga o'quv safari qilmoqchi va o'quvchilarni qiziqtirishi mumkin bo'lgan narsalarni bilmoqchi. Guruh dasturini birgalikda rejalashtirishingiz kerak. Turli vatandan bo'lsangiz, tezda bitta mamlakatga kelishing. Maktablar, universitetlar, kutubxonalar va ma'ruzalarga tashrif haqida o'ylang.", [["Schulen und Universitäten"], ["Bibliotheken und Vorträge"], ["Freizeit"], ["Unterkunft und Essen"]]], ["x17", "Interview mit einem Sänger", "Qo'shiqchi bilan intervyu", "Sie haben als Journalisten einer großen Zeitung die Chance, einen sehr bekannten Sänger zu interviewen. Bereiten Sie gemeinsam einen Fragenkatalog vor. Einigen Sie sich zunächst auf eine Person, die Sie interviewen wollen. Überlegen Sie dann gemeinsam, was Sie beruflich oder privat von dieser Person wissen wollen.", "Katta gazetaning jurnalisti sifatida mashhur qo'shiqchi bilan intervyu olish imkoniyatiga egasiz. Birgalikda bitta savollar ro'yxatini tayyorlang. Avval intervyu olinadigan shaxs ustida kelishing. So'ng u haqida kasbiy yoki shaxsiy jihatdan nimalarni bilmoqchi ekanligingizni o'ylang.", [["Wen interviewen?"], ["Berufliche Fragen"], ["Private Fragen"], ["Reihenfolge der Fragen"]]], ["x18", "Umzug in eine andere Stadt", "Boshqa shaharga ko'chish", "Ihr Freund möchte in eine andere Stadt umziehen und Sie wollen beim Umzug helfen. Überlegen Sie, wie Sie helfen können, und machen Sie Ihrem Partner Vorschläge.", "Do'stingiz boshqa shaharga ko'chmoqchi va siz ko'chishda yordam bermoqchisiz. Qanday yordam bera olishingizni o'ylang va sherigingizga takliflar bering.", [["Wohnungssuche"], ["Transport"], ["Packen"], ["Anmeldung in der neuen Stadt"]]], ["x19", "Reise in ein deutschsprachiges Land", "Nemis tilli mamlakatga sayohat", "Viele Teilnehmerinnen und Teilnehmer aus Ihrem Kurs möchten eine Reise in eines der deutschsprachigen Länder machen. Sie sollen gemeinsam bei der Planung helfen. Überlegen Sie gemeinsam, was Sie tun können.", "Kursingizdagi ko'plab ishtirokchilar nemis tilli mamlakatlardan biriga sayohat qilishni xohlashadi. Rejalashtirishda birgalikda yordam berishingiz kerak. Birgalikda nima qilishingiz mumkinligini o'ylang.", [["Reiseziel"], ["Anreise und Unterkunft"], ["Programm"], ["Kosten"]]], ["x20", "Deutsch als Fremdsprache", "\"Deutsch als Fremdsprache\" darsi", "Ihre Lehrerin hat Sie zu einer Lehrveranstaltung mit dem Titel „Deutsch als Fremdsprache“ eingeladen. Und Sie möchten helfen. Überlegen Sie, wie Sie helfen können, und machen Sie Ihrem Partner/Ihrer Partnerin Vorschläge.", "O'qituvchingiz sizni „Deutsch als Fremdsprache“ nomli darsga taklif qilgan. Siz yordam bermoqchisiz. Qanday yordam bera olishingizni o'ylang va sherigingizga takliflar bering.", [["Raum vorbereiten"], ["Material und Technik"], ["Eigene Erfahrungen erzählen"], ["Getränke und Pause"]]], ["x21", "Kursraum freundlicher machen", "Kurs xonasini qulay qilish", "Ihre Kursleiterin will den Kursraum freundlicher machen und bittet Sie um Hilfe. Welche Vorschläge können Sie ihr machen? Überlegen Sie gemeinsam, was zu tun ist, und denken Sie dabei auch an die Kosten und daran, wer helfen könnte.", "Kurs rahbaringiz kurs xonasini yanada qulay qilmoqchi va sizdan yordam so'radi. Unga qanday takliflar bera olasiz? Birgalikda nima qilish kerakligini o'ylang, xarajatlar va kim yordam berishi mumkinligini ham hisobga oling.", [["Farben, Bilder, Pflanzen"], ["Möbel"], ["Kosten"], ["Wer hilft?"]]], ["x22", "Valentin im Krankenhaus", "Kasalxonadagi Valentin", "Ihr Freund Valentin hat sich das Bein gebrochen und muss noch eine Woche im Krankenhaus bleiben. Er langweilt sich, weil er nicht herumlaufen darf. Überlegen Sie, wie Sie ihn aufmuntern können. Diskutieren Sie Ihre Ideen mit Ihrem Partner und denken Sie sich gemeinsam einen Plan für die Woche aus.", "Do'stingiz Valentin oyog'ini sindirib olgan va yana bir hafta kasalxonada qolishi kerak. U zerikyapti, chunki yurishi mumkin emas. Uni qanday ruhlantirish mumkinligini o'ylang. G'oyalaringizni sherigingiz bilan muhokama qiling va hafta uchun birgalikda reja tuzing.", [["Besuche planen"], ["Bücher, Spiele, Filme"], ["Essen mitbringen"], ["Wer kommt wann?"]]], ["x23", "Ein Land vorstellen", "Mamlakatni tanishtirish", "Sie müssen ein Land in Ihrer Klasse beschreiben. Denken Sie über das Land nach, das Sie beschreiben möchten. Erwähnen Sie die schönsten und berühmtesten Städte dort und beschreiben Sie sie. Sprechen Sie über das berühmte und traditionelle Essen und den Gesang dieses Landes.", "Sinfingizda bir mamlakatni tasvirlab berishingiz kerak. Tasvirlamoqchi bo'lgan mamlakatingiz haqida o'ylang. U yerdagi eng go'zal va mashhur shaharlarni eslatib, ularni tasvirlang. Shu mamlakatning mashhur an'anaviy taomlari va qo'shiqlari haqida gapiring.", [["Welches Land?"], ["Städte"], ["Traditionelles Essen"], ["Musik"]]], ["x24", "Blutspende-Veranstaltung", "Qon topshirish tadbiri", "An einer Gesundheitszentrale in Ihrer Stadt organisieren Sie eine Blutspende-Veranstaltung. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können, z. B. Informationsmaterial oder Poster. Planen Sie gemeinsam, was Sie organisieren können.", "Shahringizdagi sog'liqni saqlash markazida qon topshirish tadbirini tashkil qilyapsiz. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang, masalan, axborot materiallari yoki posterlar. Birgalikda nimani tashkil qila olishingizni rejalashtiring.", [["Informationsmaterial und Poster"], ["Termin und Ort"], ["Ärzte und Helfer"], ["Getränke und Imbiss für Spender"]]], ["x25", "Austauschprogramm", "Almashinuv dasturi", "Ihre Schule nimmt an einem Austauschprogramm mit deutschen Schülerinnen und Schülern teil. Die ausländischen Gastschüler bleiben vier Wochen in Ihrem Land. Organisieren Sie den ganzen Aufenthalt mit Programmvorschlägen!", "Maktabingiz nemis o'quvchilari bilan almashinuv dasturida qatnashadi. Xorijlik mehmon o'quvchilar sizning mamlakatingizda to'rt hafta qoladi. Dastur takliflari bilan ularning butun tashrifini tashkil qiling!", [["Unterkunft (Gastfamilien)"], ["Unterricht"], ["Ausflüge"], ["Abschiedsfest"]]], ["x26", "Tipps fürs Vorstellungsgespräch", "Ish suhbati uchun maslahatlar", "Ihre Freundin hat ein wichtiges Vorstellungsgespräch. Überlegen Sie, was für ein paar Tipps Sie für einen guten ersten Eindruck anbieten können, und machen Sie Ihrem Partner/Ihrer Partnerin Vorschläge.", "Do'stingizning muhim ish suhbati bor. Yaxshi birinchi taassurot uchun qanday maslahatlar bera olishingizni o'ylang va sherigingizga takliflar bering.", [["Kleidung"], ["Pünktlichkeit"], ["Informationen über die Firma"], ["Fragen üben"]]], ["x27", "Software-Seminar", "Dasturiy ta'minot seminari", "Sie organisieren ein Software-Seminar. Überlegen Sie gemeinsam, was Sie tun können. Teilen Sie Ihrem Partner Ihre Ideen mit. Entwickeln Sie dann gemeinsam Ihre Vorschläge für das Seminar.", "Dasturiy ta'minot bo'yicha seminar tashkil qilyapsiz. Birgalikda nima qilishingiz mumkinligini o'ylang. G'oyalaringizni sherigingizga ayting. So'ng seminar uchun takliflaringizni birgalikda ishlab chiqing.", [["Thema und Referenten"], ["Raum und Technik"], ["Termin und Anmeldung"], ["Werbung"]]], ["x28", "Infotag „Neue Medien“", "\"Yangi media\" axborot kuni", "An einem Bildungsinstitut in Ihrer Stadt soll ein Infotag zum Thema „Neue Medien: Internet, Handys/Smartphones und mehr“ stattfinden. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können, z. B. Informationsmaterial oder Poster, Vorträge/Präsentationen, aber auch Werbung für den Infotag.", "Shahringizdagi ta'lim muassasasida „Yangi media: internet, mobil telefonlar/smartfonlar va boshqalar“ mavzusida axborot kuni bo'lishi kerak. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang: masalan, axborot materiallari yoki posterlar, ma'ruzalar yoki taqdimotlar, shuningdek axborot kuniga reklama.", [["Informationsmaterial und Poster"], ["Vorträge und Präsentationen"], ["Werbung"], ["Termin und Raum"]]], ["x29", "Hilfe für die Nachbarin", "Qo'shniga yordam", "Ihre alleinerziehende Nachbarin wurde unerwartet ins Krankenhaus eingeliefert. Sie haben es sich zur Aufgabe gemacht, ihre Kinder zu besuchen und für die erste Zeit bei der Betreuung ihrer Kinder zu helfen. Sie können es tun, wenn Sie in der Schule sind. Organisieren Sie Kochen, Einkaufen und andere Übernachtungen.", "Yolg'iz ona bo'lgan qo'shningiz kutilmaganda kasalxonaga yotqizildi. Siz uning bolalarini ko'rish va dastlabki vaqtda ularga qarashda yordam berishni o'z zimmangizga oldingiz. Ovqat pishirish, xarid qilish va kechasi kim qolishini tashkil qiling.", [["Kochen"], ["Einkaufen"], ["Übernachtungen"], ["Schule und Freizeit der Kinder"]]], ["x30", "Infotag „Gesundheit“", "\"Sog'liq\" axborot kuni", "An einer Gesundheitszentrale in Ihrer Stadt soll ein Infotag zum Thema „Gesundheit“ stattfinden. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können, z. B. an Aufklärungskampagnen, Vorträge oder einen Ernährungsplan. Planen Sie gemeinsam, was Sie organisieren können.", "Shahringizdagi sog'liqni saqlash markazida „Sog'liq“ mavzusida axborot kuni bo'lishi kerak. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang, masalan, ma'rifiy kampaniyalar, ma'ruzalar yoki ovqatlanish rejasi haqida. Birgalikda nimani tashkil qila olishingizni rejalashtiring.", [["Aufklärungskampagnen"], ["Vorträge"], ["Ernährungsplan"], ["Werbung"]]], ["x31", "Infoveranstaltung „Schule, Ausbildung, Beruf“", "\"Maktab, ta'lim, kasb\" tadbiri", "Sie wollen an einer Schule eine Informationsveranstaltung zum Thema „Schule, Ausbildung, Beruf“ organisieren. Überlegen Sie, welche Experten Sie für einen Vortrag einladen möchten. Besprechen Sie auch die Rahmenbedingungen (wann, Räume, Dauer, evtl. Verpflegung) und was Sie sonst noch brauchen, z. B. Material, Technik.", "Maktabda „Maktab, ta'lim, kasb“ mavzusida axborot tadbirini tashkil qilmoqchisiz. Qaysi ekspertlarni ma'ruza uchun taklif qilishni o'ylang. Shuningdek, shart-sharoitlarni muhokama qiling (qachon, xona, davomiyligi, ehtimol ovqatlanish) va yana nima kerakligini (masalan, material, texnika).", [["Experten"], ["Wann und wie lange?"], ["Räume und Technik"], ["Verpflegung"]]], ["x32", "Straßenfest", "Ko'cha bayrami", "In vielen deutschen Städten gibt es im Sommer Straßenfeste, bei denen alle Nachbarn einer Straße gemeinsam feiern. Sie finden diese Idee sehr schön und möchten auch in Ihrer Straße ein Fest mit allen Nachbarn organisieren. Sammeln Sie Ideen für das Fest und teilen Sie die Aufgaben unter sich auf. Sie haben insgesamt 6 Minuten Zeit.", "Nemis shaharlarining ko'pida yozda ko'cha bayramlari o'tkaziladi, unda ko'chadagi barcha qo'shnilar birga nishonlaydi. Siz bu g'oyani juda yoqtirasiz va o'z ko'changizda barcha qo'shnilar bilan bayram tashkil qilmoqchisiz. Bayram uchun g'oyalar to'plang va vazifalarni o'zaro taqsimlang. Jami 6 daqiqa vaqtingiz bor.", [["Datum und Genehmigung"], ["Essen und Getränke"], ["Musik und Spiele"], ["Aufgaben verteilen"]]], ["x33", "Programm für Studenten", "Talabalar uchun dastur", "Mein Chef hat mir mitgeteilt, dass ich mich nächste Woche mit einer Gruppe Studenten befassen muss. Sie möchten unsere Stadt besichtigen. Kannst du mir helfen, damit wir gemeinsam ein gutes Programm planen?", "Boshlig'im menga aytdi, kelasi hafta talabalar guruhi bilan shug'ullanishim kerak. Ular shahrimizni ko'rmoqchi. Menga yordam bera olasanmi, shunda birgalikda yaxshi dastur tuzamiz?", [["Stadtführung"], ["Sehenswürdigkeiten"], ["Essen"], ["Abendprogramm"]]], ["x34", "Überraschungsfest für die Lehrerin", "O'qituvchi uchun ajablantiruvchi bayram", "Ihre Kursteilnehmer möchten ein Überraschungsfest für Ihre Lehrerin organisieren. Sie sollen bei der Planung helfen. Überlegen Sie gemeinsam, was Sie tun können.", "Kurs ishtirokchilari o'qituvchingiz uchun ajablantiruvchi bayram tashkil qilmoqchi. Rejalashtirishda yordam berishingiz kerak. Birgalikda nima qila olishingizni o'ylang.", [["Ort und Zeit"], ["Geschenk"], ["Essen und Dekoration"], ["Geheim halten"]]], ["x35", "Sportveranstaltungen für Kinder", "Bolalar uchun sport tadbirlari", "In Ihrer Stadt organisieren Sie Sportveranstaltungen für Kinder. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können. Planen Sie gemeinsam, was Sie organisieren können.", "Shahringizda bolalar uchun sport tadbirlari tashkil qilyapsiz. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang. Birgalikda nimani tashkil qila olishingizni rejalashtiring.", [["Sportarten"], ["Ort und Termin"], ["Preise für die Kinder"], ["Helfer und Sicherheit"]]], ["x36", "Theaterstück für Wohltätigkeit", "Xayriya uchun spektakl", "Sie organisieren ein Theaterstück und spenden das Geld für Wohltätigkeit. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können. Planen Sie gemeinsam, was Sie organisieren können.", "Teatr spektaklini tashkil qilyapsiz va undan tushgan pulni xayriyaga topshirasiz. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang. Birgalikda nimani tashkil qila olishingizni rejalashtiring.", [["Stück und Schauspieler"], ["Ort und Termin"], ["Eintrittskarten"], ["Für wen spenden?"]]], ["x37", "Buchvorstellung", "Kitob taqdimoti", "Sie sollen gemeinsam ein Buch in Ihrer Klasse vorstellen. Überlegen Sie, welches Buch Sie präsentieren möchten, wie Sie die Präsentation strukturieren (kapitelweise oder gesamt) und wer von Ihnen welche Schwerpunkte übernehmen soll (Inhalt, Interpretation, Hintergrundinformationen). Überlegen Sie auch, ob Sie aus dem Buch vorlesen möchten und ob Sie Handzettel (mit welchem Inhalt?) erstellen und verteilen möchten. Planen Sie gemeinsam, was Sie tun wollen.", "Sinfingizda birgalikda bitta kitobni taqdim etishingiz kerak. Qaysi kitobni taqdim qilmoqchi ekanligingizni, taqdimotni qanday tuzishni (bob-bob yoki umumiy) va kim qaysi qismni olishini (mazmun, talqin, qo'shimcha ma'lumotlar) o'ylang. Kitobdan o'qib berishni va tarqatma varaqalar (qanday mazmunda?) tayyorlashni ham o'ylang. Birgalikda nima qilmoqchi ekanligingizni rejalashtiring.", [["Welches Buch?"], ["Aufbau der Präsentation"], ["Wer übernimmt was?"], ["Vorlesen und Handzettel"]]], ["x38", "Spielemesse (Planung)", "O'yinlar yarmarkasi", "An einem Kulturzentrum in Ihrer Stadt soll eine Spielemesse stattfinden. Sie sollen bei der Planung helfen. Überlegen Sie, was Sie tun können. Denken Sie beispielsweise an Informationsmaterial oder Poster.", "Shahringizdagi madaniyat markazida o'yinlar yarmarkasi bo'lishi kerak. Rejalashtirishda yordam berishingiz kerak. Nima qila olishingizni o'ylang. Masalan, axborot materiallari yoki posterlar haqida o'ylang.", [["Informationsmaterial und Poster"], ["Welche Spiele?"], ["Ort und Termin"], ["Helfer"]]], ["x39", "Auf der Spielemesse präsentieren", "Yarmarkada o'yin taqdim etish", "In Ihrer Stadt wird bald eine Spielemesse stattfinden, auf der alte und neue Spiele präsentiert und ausprobiert werden können. Sie möchten auf der Spielemesse auch etwas präsentieren. Überlegen Sie gemeinsam, was Sie tun können. Denken Sie auch daran, ob Sie Werbung machen oder kleine Geschenke verteilen möchten. Planen Sie gemeinsam, was zu tun ist.", "Shahringizda tez orada o'yinlar yarmarkasi bo'lib o'tadi, unda eski va yangi o'yinlar taqdim etiladi va sinab ko'riladi. Siz yarmarkada ham biror narsa taqdim etmoqchisiz. Birgalikda nima qilishingiz mumkinligini o'ylang. Reklama qilish yoki kichik sovg'alar tarqatish kerakligini ham o'ylang. Birgalikda nima qilish kerakligini rejalashtiring.", [["Was präsentieren?"], ["Stand gestalten"], ["Werbung"], ["Kleine Geschenke"]]], ["x40", "Bücher für die Bibliothek", "Kutubxona uchun kitob yig'ish", "Sie organisieren eine Veranstaltung, bei der Sie Bücher für die lokale Bibliothek in Ihrer Straße sammeln. Sammeln Sie Ideen für diese gemeinsame Aktion und teilen Sie die Aufgaben unter sich auf.", "Siz ko'changizdagi mahalliy kutubxona uchun kitob yig'adigan tadbir o'tkazasiz. Bu birgalikdagi aksiya uchun g'oyalar to'plang va vazifalarni o'zaro taqsimlang.", [["Werbung bei den Nachbarn"], ["Ort und Zeit"], ["Bücher sortieren"], ["Aufgaben verteilen"]]], ["x41", "Reise ans Meer", "Dengiz bo'yiga sayohat", "Sie möchten mit einigen Teilnehmern aus Ihrem Sprachkurs eine 3-tägige Reise ans Meer machen. Überlegen Sie, was Sie alles dazu brauchen. Planen Sie gemeinsam den Aufenthalt der Gruppe.", "Til kursingizdagi bir nechta ishtirokchilar bilan uch kunlik dengiz bo'yiga sayohat qilmoqchisiz. Buning uchun nima kerakligini o'ylang. Guruhning turish rejasini birgalikda tuzing.", [["Reiseziel und Anreise"], ["Unterkunft"], ["Programm"], ["Kosten"]]], ["x42", "Fahrradreise", "Velosipedda sayohat", "Sie möchten mit einigen Teilnehmern aus Ihrem Sprachkurs eine 3-tägige Reise mit dem Fahrrad durch eine schöne Landschaft in Deutschland oder Ihrem Heimatland machen. Planen Sie gemeinsam den Aufenthalt der Gruppe. Wenn Sie aus unterschiedlichen Heimatländern kommen, einigen Sie sich bitte ganz schnell auf ein Reiseziel. Überlegen Sie, wie weit Sie täglich fahren möchten, was Sie dabei eventuell besichtigen können und wo und wie Sie übernachten wollen. Wie sieht das optimale Reisegepäck aus?", "Til kursingizdagi bir nechta ishtirokchilar bilan Germaniya yoki vataningizdagi go'zal tabiat bo'ylab velosipedda 3 kunlik sayohat qilmoqchisiz. Guruhning turish rejasini birgalikda tuzing. Turli vatandan bo'lsangiz, tezda bitta manzilga kelishing. Kuniga qancha masofa yurmoqchi ekanligingizni, nimalarni ko'rishingiz mumkinligini va qayerda hamda qanday tunashni o'ylang. Eng qulay sayohat yuki qanday bo'lishi kerak?", [["Route und Strecke pro Tag"], ["Sehenswürdigkeiten"], ["Übernachtung"], ["Reisegepäck"]]]];
  function addT3(data) {
    if (!data || data._t3x) return; data._t3x = 1;
    var key = function (s) { return String(s || "").toLowerCase().replace(/[^a-zäöüß]/g, "").slice(0, 60); };
    var have = {}; (data.t3 || []).forEach(function (x) { have[key(x[3])] = 1; });
    data.t3 = (data.t3 || []).concat(T3_IMT.filter(function (x) { var k = key(x[3]); if (have[k]) return false; have[k] = 1; return true; }));
  }
  function mount(el, data) {
    if (data && data.exam && !window.__aiB1Loaded && b1User(data.exam)) {
      el.innerHTML = '<div style="padding:40px 16px;text-align:center;font:600 16px -apple-system,system-ui,sans-serif;color:#5b6577">⏳ telc B1 · Sprechen yuklanmoqda…</div>';
      var sc = document.createElement("script");
      sc.src = AI_BASE + "ai_b1.js?v=2";
      sc.onload = function () { try { window.AISprech.mount(el, data); } catch (e) { el.innerHTML = '<div class="ai-err">⚠️ Yuklashda xato. Botni yopib, qayta oching.</div>'; } };
      sc.onerror = function () { el.innerHTML = '<div style="padding:40px 16px;text-align:center">⚠️ Internet aloqasini tekshiring va botni qayta oching.</div>'; };
      document.head.appendChild(sc);
      return;
    }
    addT3(data);
    // 09.12.2026: 👥 Juftlik rejimi — imtihon boshida (hali hech bir Teil topshirilmagan) ruxsat berilganlarga «Sherik bilan / Yakka» tanlovi (juft.js).
    // Ruxsat serverda (juftlik/hello): ustoz + bot_state.juft_testers, juft_open = '1' bo'lsa hamma. Javob kelmasa — odatdagi yakka rejim.
    if (data && data.exam && !data.nopair && !data._jc && !(data.exam.done || []).length) {
      data._jc = 1;
      el.innerHTML = '<div style="padding:40px 16px;text-align:center;font:600 16px -apple-system,system-ui,sans-serif;color:#5b6577">⏳ Sprechen yuklanmoqda…</div>';
      var fell = false, fall = function () { if (fell) return; fell = true; mount(el, data); };
      var tmo = setTimeout(fall, 3500);
      var ini = data.exam.initData || ""; if (!ini) { try { ini = Telegram.WebApp.initData || ""; } catch (e) {} }
      fetch("https://yhljeyxcporqienvdjax.supabase.co/functions/v1/juftlik/hello", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: ini }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (fell || !j || !j.allowed) { clearTimeout(tmo); return fall(); }
          var go = function () { if (fell) return; clearTimeout(tmo); fell = true; try { window.AIJuft.start(el, data, KIT); } catch (e) { fell = false; fall(); } };
          if (window.AIJuft) return go();
          var sc = document.createElement("script"); sc.src = AI_BASE + "juft.js?v=5"; sc.onload = go; sc.onerror = function () { clearTimeout(tmo); fall(); };
          document.head.appendChild(sc);
        }, function () { clearTimeout(tmo); fall(); });
      return;
    }
    css();
    data = data || {};
    var T2 = (data.t2 || []).map(function (m) { return { title: m.t, uz: m.u, head: m.ot || m.t, text: m.od || "", textUz: m.ou || "" }; });
    var T3 = (data.t3 || []).map(function (x) { return { title: x[1], uz: x[2], task: x[3], taskUz: x[4], points: (x[5] || []).map(function (p) { return p[0]; }).join(" / ") }; });
    var teil = +(localStorage.getItem("ai_teil") || 2) || 2, q = "", S = null;
    // Imtihon rejimi (@Timur_B2simulyatsiya_bot): Teil 1→2→3 ketma-ket, baho oxirida
    var EX = data.exam || null, done = [];
    if (EX) { INIT = EX.initData || ""; done = (EX.done || []).slice(); teil = done.length + 1; EX.topics = EX.topics || {}; }
    el.innerHTML = '<div class="ai"></div>'; var root = el.firstChild;

    function list() {
      if (teil === 1) return T1.map(function (t) { return { title: t[0], uz: t[1], points: t[2] || "", pointsUz: t[3] || "" }; });
      return teil === 2 ? T2 : T3;
    }

    function home() {
      if (EX) return examHome();
      if (prCleanup) prCleanup();
      stopPlay(); S = null; removeBar();
      var L = list(), qq = q.trim().toLowerCase();
      var rows = L.map(function (t, i) { return [t, i]; }).filter(function (p) { return !qq || (p[0].title + " " + (p[0].uz || "")).toLowerCase().indexOf(qq) >= 0; });
      root.innerHTML =
        '<div class="ai-card"><h3>🎙 Sprechen: o\'z ovozingizni eshiting</h3><p>Mavzuni tanlang, savollarga <b>nemischa gapirib yozib oling</b>, keyin o\'z ovozingizni qayta eshitib tahlil qiling. Bir savolga bir necha marta yozib, urinishlarni solishtirishingiz mumkin.</p><p>🔒 Yozuvlar faqat telefoningizda qoladi, hech qayerga yuborilmaydi.</p></div>' +
        '<div class="ai-card"><h3>🤖 AI bilan baho</h3><p>AI imtihon oluvchi bilan to\'liq Sprechen va telc mezonlari bo\'yicha baho endi imtihon botida.</p><button class="ai-btn alt" id="aiexam">@' + EXAM_BOT + ' ga o\'tish</button></div>' +
        '<div class="ai-tabs">' + [1, 2, 3].map(function (n) { return '<button data-tl="' + n + '" class="' + (teil === n ? "on" : "") + '">Teil ' + n + '<br><small style="font-weight:600">' + ["Präsentation", "Diskussion", "Planen"][n - 1] + '</small></button>'; }).join("") + '</div>' +
        '<div class="ai-card"><input class="ai-q" id="aiq" placeholder="Mavzu qidirish…" value="' + esc(q) + '" autocomplete="off">' +
        (teil === 1 ? '<button class="ai-it" data-own="1"><b>✏️ O\'z mavzuim</b><small>Imtihonda tushgan mavzuni o\'zingiz yozing</small></button>' : "") +
        rows.map(function (p) { var sub = teil === 1 ? ((p[0].uz ? p[0].uz + " · " : "") + (p[0].points || "")) : (p[0].uz || ""); return '<button class="ai-it" data-i="' + p[1] + '"><b>' + esc(p[0].title) + '</b><small>' + esc(sub) + '</small></button>'; }).join("") +
        (rows.length ? "" : '<p>Topilmadi.</p>') + '</div>';
      root.querySelector("#aiexam").onclick = function () {
        var u = "https://t.me/" + EXAM_BOT;
        try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.openTelegramLink) { Telegram.WebApp.openTelegramLink(u); return; } } catch (e) {}
        window.open(u, "_blank");
      };
      [].forEach.call(root.querySelectorAll("[data-tl]"), function (b) { b.onclick = function () { teil = +b.dataset.tl; q = ""; try { localStorage.setItem("ai_teil", teil); } catch (e) {} home(); }; });
      var qi = root.querySelector("#aiq"); qi.oninput = function () { q = qi.value; var pos = qi.selectionStart; home(); var n = root.querySelector("#aiq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
      [].forEach.call(root.querySelectorAll("[data-i]"), function (b) { b.onclick = function () { begin(list()[+b.dataset.i]); }; });
      var own = root.querySelector("[data-own]");
      if (own) own.onclick = function () {
        var t = prompt("Mavzuni nemischa yozing:", ""); if (!t || !t.trim()) return; begin({ title: t.trim(), uz: "" });
      };
    }

    // 16.12.2026 (ustoz so'rovi): 1118450941 ID imtihonida Teil 2 = «Glücklich ohne Geld», Teil 3 = «Bücher für die Bibliothek» (x40) — 17.12.2026 23:59 gacha. Teil 1 — o'quvchi o'zi tanlaydi. Boshqalar uchun o'zgarish yo'q.
    var FORCE_SOLO = [{
      ids: ["1118450941"], until: Date.parse("2026-12-17T23:59:00+05:00"),
      t2: /gl[\u00fcu]cklich\s+ohne\s+geld/i, t3: /b[\u00fcu]cher\s+f[\u00fcu]r\s+die\s+bibliothek|lokale\s+bibliothek/i,
      fb2: { title: "Glücklich ohne Geld", uz: "Pulsiz baxtli", head: "Glücklich ohne Geld", text: "Viele Menschen glauben, dass man viel Geld braucht, um glücklich zu sein. Andere sagen, dass wirklich wichtige Dinge wie Freundschaft, Gesundheit, Familie und Zeit für Hobbys nichts kosten. Studien zeigen, dass Geld zwar Sorgen verringern kann, aber ab einem gewissen Einkommen nicht mehr viel zum Glück beiträgt. Manche Menschen leben bewusst mit wenig Besitz und fühlen sich dabei freier. Kritiker meinen jedoch, dass ohne ein sicheres Einkommen kaum jemand wirklich entspannt leben kann.", textUz: "Ko'pchilik baxtli bo'lish uchun ko'p pul kerak deb o'ylaydi. Boshqalar esa do'stlik, sog'liq, oila va sevimli mashg'ulotlarga vaqt kabi muhim narsalar pulga turmaydi, deydi. Tadqiqotlar pul tashvishlarni kamaytirishi mumkinligini, lekin ma'lum daromaddan keyin baxtga deyarli ta'sir qilmasligini ko'rsatadi. Ba'zilar ongli ravishda kam narsa bilan yashaydi va o'zini erkin his qiladi. Tanqidchilar esa ishonchli daromadsiz hech kim chinakam xotirjam yashay olmaydi, deydi." }
    }];
    function myUid() { try { return String((JSON.parse(new URLSearchParams(INIT).get("user") || "{}") || {}).id || ""); } catch (e) { return ""; } }
    function forcedTopic(tl, L) {
      var id = myUid(), res = null;
      FORCE_SOLO.forEach(function (F) {
        if (res || Date.now() > F.until || F.ids.indexOf(id) < 0) return;
        var rx = tl === 2 ? F.t2 : tl === 3 ? F.t3 : null; if (!rx) return;
        for (var i = 0; i < L.length; i++) { if (rx.test((L[i].title || "") + " " + (L[i].head || "") + " " + (L[i].task || ""))) { res = { ix: i, t: L[i] }; return; } }
        if (tl === 2 && F.fb2) res = { ix: -1, t: F.fb2 };
      });
      return res;
    }

    function examHead() {
      return '<div class="ai-top"><b>Mündliche Prüfung · Teil ' + teil + ' / 3</b><span>' + ["Präsentation", "Diskussion", "Gemeinsam planen"][teil - 1] + '</span></div>';
    }
    function examHome() {
      stopPlay(); S = null; removeBar();
      if (teil > 3) return exDone(done.slice());
      if (teil === 1) {
        var L1 = list();
        root.innerHTML = examHead() +
          '<div class="ai-card"><h3>🎤 Teil 1 · Präsentation</h3><p>Gapirmoqchi bo\'lgan mavzuingizni tanlang. Taxminan 2 daqiqa taqdimot qilasiz, keyin imtihon oluvchi 1 ta savol beradi.</p><p><i>Wählen Sie das Thema Ihrer Präsentation.</i></p></div>' +
          '<div class="ai-card"><button class="ai-it" data-own="1"><b>✏️ O\'z mavzuim</b><small>Boshqa mavzuni o\'zingiz yozing</small></button>' +
          L1.map(function (t, i) { return '<button class="ai-it" data-i="' + i + '"><b>' + esc(t.title) + '</b><small>' + esc((t.uz ? t.uz + " · " : "") + (t.points || "")) + '</small></button>'; }).join("") + '</div>';
        [].forEach.call(root.querySelectorAll("[data-i]"), function (b) { b.onclick = function () { begin(L1[+b.dataset.i]); }; });
        root.querySelector("[data-own]").onclick = function () { var t = prompt("Mavzuni nemischa yozing:", ""); if (!t || !t.trim()) return; begin({ title: t.trim(), uz: "" }); };
        return;
      }
      var L = teil === 2 ? T2 : T3;
      var ix = +EX.topics[teil];
      var forced = forcedTopic(teil, L);
      if (forced) { ix = forced.ix; if (ix >= 0 && +EX.topics[teil] !== ix) { EX.topics[teil] = ix; if (EX.onTopic) EX.onTopic(teil, ix); } }
      else if (!(ix >= 0 && ix < L.length)) { ix = Math.floor(Math.random() * L.length); EX.topics[teil] = ix; if (EX.onTopic) EX.onTopic(teil, ix); }
      var t = forced ? forced.t : L[ix];
      root.innerHTML = examHead() +
        '<div class="ai-card"><h3>🎲 Ihr Thema · Sizning mavzuingiz</h3><p style="font-size:17px;color:#1b2333"><b>' + esc(teil === 2 ? t.head : t.title) + '</b></p><p>' +
        (teil === 2 ? "Mavzu tasodifiy tanlandi. Matnni o'qiysiz, keyin imtihon oluvchi 5 ta savol beradi." : "Mavzu tasodifiy tanlandi. Imtihon oluvchi bilan birgalikda reja tuzasiz: taklif bering, fikr bildiring, vazifalarni bo'ling.") +
        '</p><button class="ai-btn" id="aigo">🎙 Boshlash</button></div>';
      root.querySelector("#aigo").onclick = function () { begin(t); };
    }
    // 21.11.2026 (ustoz so'rovi): imtihon tugagach, past ball olgan o'quvchiga AI tahlili — xatolar va to'g'risi,
    // nega past ball olgani (o'zbekcha), maslahatlar, maslahatlar va foydali iboralar. Natija avval odatdagidek yuboriladi (EX.onDone),
    // keyin tahlil oynasi ochiladi. Past ball: Mündlich < 45/75 yoki biror Teil < 15/25. Boshqalarga — «📋 Sprechen tahlili» tugmasi.
    function exDone(items) {
      var r = EX.onDone(items);
      setTimeout(function () { try { analysisUI(items); } catch (e) {} }, 700);
      return r;
    }
    function analysisUI(items) {
      if (!items || !items.length) return;
      var tot = items.reduce(function (a, x) { return a + (+x.tot || 0); }, 0);
      var low = tot < 45 || items.some(function (x) { return (+x.tot || 0) < 15; });
      var old = document.getElementById("ai-anb"); if (old) old.remove();
      var b = document.createElement("button");
      b.id = "ai-anb"; b.type = "button";
      b.textContent = "📋 Sprechen tahlili: xatolar va maslahatlar";
      b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;border:0;border-radius:24px;padding:12px 18px;font:800 14.5px -apple-system,system-ui,sans-serif;background:#db2777;color:#fff;box-shadow:0 6px 20px rgba(219,39,119,.35);cursor:pointer;max-width:92vw";
      b.onclick = function () { openAnalysis(items, tot, low); };
      document.body.appendChild(b);
      if (low) openAnalysis(items, tot, low);
    }
    function openAnalysis(items, tot, low) {
      css();
      var o = document.createElement("div");
      o.id = "ai-an";
      o.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#f4f6fb;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 12px calc(40px + env(safe-area-inset-bottom))";
      var ul = function (a) { return (a && a.length) ? '<ul class="ai-l">' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; };
      var teilHTML = function (x) {
        var bad = (+x.tot || 0) < 15;
        var sc = x.s || {};
        return '<details class="ai-card"' + (bad || !low ? " open" : "") + ' style="border-left:5px solid ' + (bad ? "#e0453a" : "#16a34a") + '">' +
          '<summary style="cursor:pointer;font-weight:800;font-size:16px;list-style:none">' + (bad ? "🔴 " : "🟢 ") + esc(TN[x.teil] || ("Teil " + x.teil)) + ' — ' + (+x.tot || 0) + ' / 25' + (x.title ? '<div style="font-weight:600;font-size:13px;color:#5b6577;margin-top:2px">' + esc(x.title) + '</div>' : "") + '</summary>' +
          '<div style="margin-top:8px">' + CR.map(function (c) { var v = Math.max(0, Math.min(5, +sc[c[0]] || 0)); return '<div class="ai-sc"><span>' + c[1] + '</span><i><b style="width:' + (v * 20) + '%;background:' + (v < 3 ? "#e0453a" : "#db2777") + '"></b></i><em>' + v + '/5</em></div>'; }).join("") + '</div>' +
          (x.summary ? '<h3 style="margin-top:12px">📝 Nega shu ball?</h3><p style="color:#1b2333">' + esc(x.summary) + '</p>' : "") +
          (x.fixes && x.fixes.length ? '<h3 style="margin-top:12px">✏️ Xatolar va to\'g\'risi</h3>' + x.fixes.map(function (f) { return '<div class="ai-fx"><div class="w">' + esc(f.wrong) + '</div><div class="r">✓ ' + esc(f.right) + '</div><div class="y">' + esc(f.why) + '</div></div>'; }).join("") : "") +
          (x.tips && x.tips.length ? '<h3 style="margin-top:12px">🎯 Maslahatlar</h3>' + ul(x.tips) : "") +
          (x.phrases && x.phrases.length ? '<h3 style="margin-top:12px">💬 Foydali iboralar</h3>' + ul(x.phrases) : "") +
          (x.good && x.good.length ? '<h3 style="margin-top:12px">👍 Yaxshi tomonlar</h3>' + ul(x.good) : "") +
          '</details>';
      };
      o.innerHTML = '<div class="ai" style="padding-top:0">' +
        '<div class="ai-card ai-big"><div>🗣 Mündliche Prüfung — AI tahlili</div><div class="n" style="color:' + (tot < 45 ? "#e0453a" : "#16a34a") + '">' + tot + ' / 75</div>' +
        '<div style="color:#5b6577;font-size:14px">' + (low ? "Ballingiz past chiqqan qismlar qizil bilan belgilangan. Quyida AI xatolaringizni to\'g\'rilab, nega past ball olganingizni tushuntirib beradi." : "Yaxshi natija! Quyida har bir Teil bo\'yicha tahlil.") + '</div></div>' +
        items.slice().sort(function (a, b) { return (a.tot || 0) - (b.tot || 0); }).map(teilHTML).join("") +
        '<button class="ai-btn" id="ai-anx">Yopish ✕</button></div>';
      document.body.appendChild(o);
      o.querySelector("#ai-anx").onclick = function () { o.remove(); };
    }
    function examNext(item) {
      done.push(item);
      if (EX.onTeil) EX.onTeil(done.slice());
      teil++; stopPlay(); removeBar(); S = null;
      if (teil > 3) return exDone(done.slice());
      root.innerHTML = '<div class="ai-card" style="text-align:center"><h3>✅ Teil ' + (teil - 1) + ' tugadi</h3><p>Natijalar barcha qismlar tugagandan keyin chiqadi.</p><button class="ai-btn" id="ainx">Teil ' + teil + ' ga o\'tish ➜</button></div>';
      root.querySelector("#ainx").onclick = examHome;
      window.scrollTo(0, 0);
    }
    function examItem(ev) {
      var sc = ev.scores || {}, s = {}, tot = 0;
      CR.forEach(function (c) { var v = Math.max(0, Math.min(5, Math.round(+sc[c[0]] || 0))); s[c[0]] = v; tot += v; });
      var arr = function (a, n) { return (Array.isArray(a) ? a : []).slice(0, n).map(function (x) { return String(x).slice(0, 300); }); };
      return {
        teil: teil, title: S.topic.title, s: s, tot: tot, niveau: String(ev.niveau || "").slice(0, 20), summary: String(ev.summary || "").slice(0, 1200),
        good: arr(ev.good, 3), tips: arr(ev.tips, 4), phrases: arr(ev.phrases, 4),
        fixes: (Array.isArray(ev.fixes) ? ev.fixes : []).slice(0, 10).map(function (f) { return { wrong: String(f.wrong || "").slice(0, 300), right: String(f.right || "").slice(0, 300), why: String(f.why || "").slice(0, 300) }; })
      };
    }

    function removeBar() { var b = document.getElementById("ai-bar"); if (b) b.remove(); }

    function begin(topic) {
      if (!EX) return practice(topic); // asosiy bot: AI o'rniga ovozli mashq
      unlock(); hap();
      S = { topic: topic, hist: [], busy: false, ended: false, rec: false, t0: 0, tmr: null, typing: false };
      chat(); ask({ start: true });
    }

    function topicMeta() {
      var t = S.topic;
      if (teil === 1) return { title: t.title, task: t.points ? ("Der Kandidat soll diese Punkte ansprechen: " + t.points) : "", points: t.points || "" };
      return { title: t.title, task: t.task || t.head || "", text: t.text || "", points: t.points || "" };
    }

    // ---------- Ovozli mashq: yozib olish va qayta eshitish ----------
    function practice(topic) {
      if (prCleanup) prCleanup();
      stopPlay(); removeBar(); hap();
      var t = topic, steps;
      if (teil === 1) {
        steps = [
          { de: "Präsentation (ca. 2 Minuten)", uz: "Kirish → punktlar bo'yicha asosiy qism → xulosa. Taxminan 2 daqiqa to'xtamasdan gapiring.", max: MAXSEC[1] },
          { de: "Nachfrage des Prüfers", uz: "Imtihonda taqdimotdan keyin 1 ta savol beriladi. Taqdimotda aytmagan bir jihat haqida 30–60 soniya javob bering, masalan: «Wie ist das in Usbekistan?»", max: 90 }
        ];
      } else if (teil === 2) {
        steps = Q2.map(function (x) { return { de: x[0], uz: x[1], max: 120 }; });
      } else {
        var pts = String(t.points || "").split(" / ").map(function (s) { return s.trim(); }).filter(Boolean);
        steps = pts.map(function (p) { return { de: "Vorschlag: " + p, uz: "Shu punkt bo'yicha taklif bering, sababini ayting va sherigingiz fikrini so'rang.", max: 120 }; });
        if (!steps.length) steps.push({ de: "Gemeinsam planen", uz: "Takliflar bering, fikr bildiring, vazifalarni taqsimlang.", max: 120 });
        steps.push({ de: "Zusammenfassung", uz: "Kelishilgan rejani qisqacha yakunlang: kim nima qiladi.", max: 90 });
      }
      steps.forEach(function (s) { s.takes = []; });
      var P = { steps: steps, rec: -1, t0: 0, tmr: null };
      prCleanup = function () {
        if (P.tmr) clearInterval(P.tmr);
        if (P.rec >= 0) { try { Rec.stop(); } catch (e) {} P.rec = -1; }
        P.steps.forEach(function (s) { s.takes.forEach(function (k) { try { URL.revokeObjectURL(k.url); } catch (e) {} }); s.takes = []; });
        prCleanup = null;
      };
      var ul = function (a) { return '<ul class="ai-l">' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
      var ck = function (a) { return a.map(function (x) { return '<label><input type="checkbox"><span>' + esc(x) + '</span></label>'; }).join(""); };
      root.innerHTML =
        '<div class="ai-top"><b>' + TN[teil] + '</b><button class="ai-x" id="prback">✕ Chiqish</button></div>' +
        '<div class="ai-card ai-task">' + taskHtml(t) + '</div>' +
        steps.map(function (s, i) {
          return '<div class="ai-card pr-st" data-st="' + i + '"><span class="n">' + (steps.length > 1 ? (i + 1) + ' / ' + steps.length : "Javob") + '</span>' +
            '<div class="de">' + esc(s.de) + '</div><div class="uz">' + esc(s.uz) + '</div>' +
            '<button class="pr-rec" data-rec="' + i + '">🎙 Yozib olish</button><div class="pr-takes"></div></div>';
        }).join("") +
        '<div class="ai-card"><h3>🎧 Qanday tahlil qilish kerak</h3><p>1) Yozuvni eshiting va xatolaringizni yozib oling. 2) Shu javobni qayta yozing. 3) Ikki urinishni solishtiring. 4) Pastdagi ro\'yxatni belgilang.</p></div>' +
        '<div class="ai-card pr-ck"><h3>✅ O\'zingizni tekshiring</h3><h4>' + esc(TN[teil]) + '</h4>' + ck(CHECK[teil]) + '<h4>Til</h4>' + ck(CHECK.all) + '</div>' +
        '<div class="ai-card"><h3>💬 Foydali iboralar</h3>' + ul(PHRASES[teil]) + '</div>' +
        '<button class="ai-btn alt" id="prhome">Boshqa mavzu</button>';
      window.scrollTo(0, 0);
      root.querySelector("#prback").onclick = root.querySelector("#prhome").onclick = function () {
        var n = 0; P.steps.forEach(function (s) { n += s.takes.length; });
        if (P.rec >= 0 || n) { if (!confirm("Chiqsangiz yozuvlaringiz o'chadi. Chiqasizmi?")) return; }
        home();
      };
      [].forEach.call(root.querySelectorAll("[data-rec]"), function (b) { b.onclick = function () { tap(+b.dataset.rec); }; });

      function syncBtns() {
        [].forEach.call(root.querySelectorAll("[data-rec]"), function (b) {
          var i = +b.dataset.rec;
          if (P.rec === i) { b.className = "pr-rec on"; b.disabled = false; b.textContent = "⏹ To'xtatish · " + mmss((Date.now() - P.t0) / 1000) + " / " + mmss(P.steps[i].max); }
          else { b.className = "pr-rec"; b.disabled = P.rec >= 0; b.textContent = P.steps[i].takes.length ? "🎙 Yana yozib olish" : "🎙 Yozib olish"; }
        });
      }
      function note(i, html, ms) {
        var box = root.querySelector('[data-st="' + i + '"]'); if (!box) return;
        var e = document.createElement("div"); e.className = "ai-err"; e.innerHTML = html; box.appendChild(e);
        if (ms) setTimeout(function () { e.remove(); }, ms);
      }
      function drawTakes(i) {
        var box = root.querySelector('[data-st="' + i + '"] .pr-takes'); if (!box) return;
        var s = P.steps[i];
        box.innerHTML = s.takes.map(function (k, j) {
          return '<div class="pr-tk"><b>' + (j + 1) + '-urinish · ' + mmss(k.sec) + '</b><audio controls preload="metadata" playsinline src="' + k.url + '"></audio><button data-del="' + j + '" title="O\'chirish">🗑</button></div>';
        }).join("");
        [].forEach.call(box.querySelectorAll("audio"), function (a) {
          a.addEventListener("play", function () { [].forEach.call(root.querySelectorAll("audio"), function (o) { if (o !== a) try { o.pause(); } catch (e) {} }); });
        });
        [].forEach.call(box.querySelectorAll("[data-del]"), function (d) {
          d.onclick = function () { var j = +d.dataset.del; try { URL.revokeObjectURL(s.takes[j].url); } catch (e) {} s.takes.splice(j, 1); drawTakes(i); syncBtns(); };
        });
      }
      function tap(i) {
        if (P.rec >= 0 && P.rec !== i) return;
        if (P.rec < 0) {
          [].forEach.call(root.querySelectorAll("audio"), function (o) { try { o.pause(); } catch (e) {} });
          hap("medium");
          Rec.start(PR_RATE).then(function () {
            if (!prCleanup) { try { Rec.stop(); } catch (e) {} return; } // foydalanuvchi chiqib ketgan
            P.rec = i; P.t0 = Date.now(); syncBtns();
            P.tmr = setInterval(function () { if (P.rec < 0) return; syncBtns(); if ((Date.now() - P.t0) / 1000 >= P.steps[P.rec].max) tap(P.rec); }, 500);
          }, function () {
            note(i, "🎙 Mikrofonga ruxsat berilmadi. Telegram sozlamalaridan mikrofonga ruxsat bering va qayta urinib ko'ring.");
          });
          return;
        }
        clearInterval(P.tmr); P.tmr = null; P.rec = -1; hap("medium");
        var r = Rec.stop();
        if (r.sec < 1) { syncBtns(); note(i, "Juda qisqa yozuv. Tugmani bosing, gapiring, tugatgach yana bosing.", 4000); return; }
        P.steps[i].takes.push({ url: URL.createObjectURL(r.blob), sec: r.sec });
        drawTakes(i); syncBtns();
      }
    }

    function taskHtml(t) {
      return teil === 1
        ? '<b>Thema: ' + esc(t.title) + '</b>' + (t.uz ? ' <span style="color:#8a93a6">(' + esc(t.uz) + ')</span>' : "") + (t.points ? '<br><span style="color:#5b6577">Punkte: ' + esc(t.points) + '</span>' + (t.pointsUz ? ' <span style="color:#8a93a6">(' + esc(t.pointsUz) + ')</span>' : "") : "") + '<br>Taqdimot ~2 daqiqa: kirish → asosiy qism (yuqoridagi punktlar bo\'yicha) → xulosa. Keyin Prüfer 1 ta savol beradi.'
        : EX && teil === 2
        ? '<b>' + esc(t.head) + '</b>' + (t.text ? '<div class="tx">' + esc(t.text) + '</div>' : "")
        : EX
        ? '<b>' + esc(t.title) + '</b><br>' + esc(t.task || "")
        : teil === 2
        ? '<b>' + esc(t.head) + '</b>' + (t.text || t.textUz ? '<details><summary>Matnni o\'qish</summary><div class="tx">' + esc(t.text || t.textUz) + '</div>' + (t.text && t.textUz ? '<details><summary>O\'zbekcha tarjima</summary><div class="tx">' + esc(t.textUz) + '</div></details>' : "") + '</details>' : "")
        : '<b>' + esc(t.title) + '</b><br>' + esc(t.task || "") + (t.taskUz ? '<details><summary>O\'zbekcha</summary><div class="tx">' + esc(t.taskUz) + '</div></details>' : "");
    }

    function chat() {
      var task = taskHtml(S.topic);
      root.innerHTML =
        '<div class="ai-top"><b>' + TN[teil] + (EX ? " · " + teil + "/3" : "") + '</b>' + (EX ? "" : '<button class="ai-x" id="aiback">✕ Chiqish</button>') + '</div>' +
        '<div class="ai-card ai-task">' + task + '</div><div class="ai-chat" id="aich"></div>';
      if (!EX) root.querySelector("#aiback").onclick = function () { if (S && S.rec) { try { Rec.stop(); } catch (e) {} } if (!S || S.hist.length < 3 || confirm("Suhbatdan chiqasizmi? Baho olinmaydi.")) home(); };
      S.hist.forEach(function (h) { bubble(h.role, h.text, true); });
      bar();
    }

    function bar() {
      removeBar();
      var b = document.createElement("div"); b.id = "ai-bar"; b.className = "ai-bar";
      b.innerHTML =
        '<div class="in"><button class="ai-sm" id="aikb" title="Yozish">⌨️</button><button class="ai-mic" id="aimic">🎙 Gapirish</button></div>' +
        '<div class="ai-txt" id="aitx" hidden><textarea id="aita" rows="2" placeholder="Nemischa yozing…"></textarea><button id="aisend">➤</button></div>' +
        '<button class="ai-fin" id="aifin">🏁 Yakunlash va baho olish</button>';
      document.body.appendChild(b);
      b.querySelector("#aimic").onclick = micTap;
      b.querySelector("#aikb").onclick = function () { S.typing = !S.typing; b.querySelector("#aitx").hidden = !S.typing; if (S.typing) b.querySelector("#aita").focus(); };
      b.querySelector("#aisend").onclick = function () { var ta = b.querySelector("#aita"), v = ta.value.trim(); if (!v || S.busy) return; ta.value = ""; bubble("me", v); S.hist.push({ role: "me", text: v }); ask({ text: v }); };
      b.querySelector("#aifin").onclick = finish;
      sync();
    }

    function sync() {
      var m = document.getElementById("aimic"); if (!m || !S) return;
      var f = document.getElementById("aifin");
      if (f) f.textContent = EX ? (S.ended ? (teil < 3 ? "➜ Keyingi qismga o'tish" : "🏁 Imtihonni yakunlash") : "🏁 Shu qismni yakunlash") : S.ended ? "🏁 Baho olish" : "🏁 Yakunlash va baho olish";
      if (S.rec) { m.className = "ai-mic rec"; m.disabled = false; m.textContent = "⏹ To'xtatish · " + mmss((Date.now() - S.t0) / 1000) + " / " + mmss(MAXSEC[teil]); return; }
      m.className = "ai-mic"; m.disabled = S.busy || S.ended;
      m.textContent = S.ended ? "✅ Suhbat tugadi" : S.busy ? "⏳ AI o'ylayapti…" : "🎙 Gapirish";
    }

    function bubble(role, text, silent) {
      var ch = root.querySelector("#aich"); if (!ch) return null;
      var d = document.createElement("div"); d.className = "ai-m " + (role === "ai" ? "ai" : role === "me" ? "me" : "ai wait");
      d.innerHTML = '<span class="who">' + (role === "ai" ? "🧑‍🏫 Prüfer" : role === "me" ? "Siz" : "") + '</span>' + esc(text) + (role === "ai" ? '<br><button class="pl">🔊 Qayta eshitish</button>' : "");
      ch.appendChild(d);
      var pl = d.querySelector(".pl"); if (pl) pl.onclick = function () { say(text, pl); };
      if (!silent) setTimeout(function () { d.scrollIntoView({ behavior: "smooth", block: "end" }); }, 30);
      return d;
    }

    function micTap() {
      if (!S || S.busy || S.ended) return;
      if (!S.rec) {
        stopPlay(); hap("medium");
        Rec.start().then(function () {
          S.rec = true; S.t0 = Date.now(); sync();
          S.tmr = setInterval(function () { if (!S || !S.rec) return; sync(); if ((Date.now() - S.t0) / 1000 >= MAXSEC[teil]) micTap(); }, 500);
        }, function () {
          var ch = root.querySelector("#aich");
          if (ch) { var e = document.createElement("div"); e.className = "ai-err"; e.innerHTML = "🎙 Mikrofonga ruxsat berilmadi. Telegram sozlamalaridan mikrofonga ruxsat bering yoki ⌨️ tugmasi orqali yozib javob bering."; ch.appendChild(e); }
          S.typing = true; var tx = document.getElementById("aitx"); if (tx) tx.hidden = false;
        });
        return;
      }
      clearInterval(S.tmr); S.rec = false; hap("medium");
      var r = Rec.stop(); sync();
      if (r.sec < 1.2) { var ch = root.querySelector("#aich"); if (ch) { var e = document.createElement("div"); e.className = "ai-err"; e.textContent = "Juda qisqa yozuv. Tugmani bosib, gapirib bo'lgach yana bosing."; ch.appendChild(e); setTimeout(function () { e.remove(); }, 4000); } return; }
      ask({ blob: r.blob, sec: r.sec });
    }

    function ask(o) {
      S.busy = true; sync();
      var mine = o.blob ? bubble("me", "🎙 " + mmss(o.sec) + " · tinglanmoqda…") : null;
      var w = bubble("wait", "Prüfer javob yozmoqda…");
      var meta = { teil: teil, topic: topicMeta(), hist: S.hist, start: !!o.start, text: o.text || "", sec: o.sec || 0 };
      var cur = S;
      post("/turn", meta, o.blob).then(function (j) {
        if (cur !== S) return;
        w && w.remove();
        if (o.blob) {
          var heard = j.heard || "(tushunarsiz)";
          if (mine) mine.innerHTML = '<span class="who">Siz · 🎙 ' + mmss(o.sec) + '</span>' + esc(heard);
          S.hist.push({ role: "me", text: heard });
        }
        if (j.reply) { S.hist.push({ role: "ai", text: j.reply }); var b = bubble("ai", j.reply); say(j.reply, b && b.querySelector(".pl")); }
        if (j.end) S.ended = true;
        S.busy = false; sync();
      }, function (e) {
        if (cur !== S) return;
        w && w.remove();
        if (mine) mine.remove();
        var ch = root.querySelector("#aich");
        if (ch) {
          var lim = e.message === "limit" || e.message === "nosession"; // limit tugagan: qayta yuborishning foydasi yo'q
          var d = document.createElement("div"); d.className = "ai-err"; d.innerHTML = "⚠️ " + esc(errText(e.message, e.msg)) + (!lim && (o.blob || o.start) ? ' <button class="ai-x" style="margin-left:6px">🔁 Qayta yuborish</button>' : "");
          ch.appendChild(d); var rb = d.querySelector("button"); if (rb) rb.onclick = function () { d.remove(); ask(o); };
          if (lim && o.start) {
            removeBar();
            if (!EX) { var hb = document.createElement("button"); hb.className = "ai-btn alt"; hb.textContent = "Mavzular"; hb.onclick = home; ch.appendChild(hb); }
          }
        }
        if (o.text) S.hist.pop();
        S.busy = false; sync();
      });
    }

    function finish() {
      if (!S || S.busy) return;
      if (S.rec) { clearInterval(S.tmr); S.rec = false; try { Rec.stop(); } catch (e) {} }
      var mineN = S.hist.filter(function (h) { return h.role === "me"; }).length;
      if (mineN < 1) {
        if (EX) {
          if (!confirm("Hali hech narsa gapirmadingiz. Bu qism 0 ball bo'ladi. Keyingisiga o'tasizmi?")) return;
          return examNext({ teil: teil, title: S.topic.title, s: { aufgabe: 0, fluss: 0, korrekt: 0, wortschatz: 0, aussprache: 0 }, tot: 0, niveau: "", summary: "Bu qismda javob berilmadi.", good: [], tips: [], fixes: [] });
        }
        if (confirm("Hali hech narsa gapirmadingiz. Chiqasizmi?")) home(); return;
      }
      stopPlay(); removeBar();
      var cur = S;
      root.innerHTML = '<div class="ai-card" style="text-align:center"><h3>⏳ AI suhbatingizni baholamoqda…</h3><p>10–20 soniya kuting.</p></div>';
      if (EX) root.innerHTML = '<div class="ai-card" style="text-align:center"><h3>⏳ Javoblaringiz saqlanmoqda…</h3><p>10–20 soniya kuting. Ilovani yopmang.</p></div>';
      post("/eval", { teil: teil, topic: topicMeta(), hist: S.hist }).then(function (j) { if (cur === S) { if (EX) examNext(examItem(j.ev || {})); else result(j.ev || {}); } }, function (e) {
        if (cur !== S) return;
        root.innerHTML = '<div class="ai-err">⚠️ ' + esc(errText(e.message, e.msg)) + '</div><button class="ai-btn" id="airt">🔁 Qayta urinish</button>' + (EX ? "" : '<button class="ai-btn alt" id="aih">Mavzular</button>');
        root.querySelector("#airt").onclick = finish; if (!EX) root.querySelector("#aih").onclick = home;
      });
    }

    function result(ev) {
      var sc = ev.scores || {}, tot = 0;
      CR.forEach(function (c) { tot += Math.max(0, Math.min(5, +sc[c[0]] || 0)); });
      var pct = Math.round(tot / 25 * 100);
      var ul = function (a) { return (a && a.length) ? '<ul class="ai-l">' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; };
      root.innerHTML =
        '<div class="ai-top"><b>' + TN[teil] + ' · ' + esc(S.topic.title) + '</b></div>' +
        '<div class="ai-card ai-big"><div>Natija</div><div class="n">' + tot + ' / 25</div><div style="color:#5b6577">' + pct + '%' + (pct >= 60 ? " — imtihon darajasiga yaqin ✅" : " — yana mashq qiling 💪") + '</div>' + (ev.niveau ? '<span class="lv">Taxminiy daraja: ' + esc(ev.niveau) + '</span>' : "") + '</div>' +
        '<div class="ai-card">' + CR.map(function (c) { var v = Math.max(0, Math.min(5, +sc[c[0]] || 0)); return '<div class="ai-sc"><span>' + c[1] + '</span><i><b style="width:' + (v * 20) + '%"></b></i><em>' + v + '/5</em></div>'; }).join("") +
        '<p style="font-size:12.5px">Talaffuz bahosi taxminiy (yozuv matni asosida).</p></div>' +
        (ev.summary ? '<div class="ai-card"><h3>📝 Umumiy xulosa</h3><p style="color:#1b2333">' + esc(ev.summary) + '</p></div>' : "") +
        (ev.good && ev.good.length ? '<div class="ai-card"><h3>👍 Yaxshi tomonlaringiz</h3>' + ul(ev.good) + '</div>' : "") +
        (ev.fixes && ev.fixes.length ? '<div class="ai-card"><h3>✏️ Xatolar va to\'g\'risi</h3>' + ev.fixes.map(function (f) { return '<div class="ai-fx"><div class="w">' + esc(f.wrong) + '</div><div class="r">✓ ' + esc(f.right) + '</div><div class="y">' + esc(f.why) + '</div></div>'; }).join("") + '</div>' : "") +
        (ev.tips && ev.tips.length ? '<div class="ai-card"><h3>🎯 Maslahatlar</h3>' + ul(ev.tips) + '</div>' : "") +
        (ev.phrases && ev.phrases.length ? '<div class="ai-card"><h3>💬 Foydali iboralar</h3>' + ul(ev.phrases) + '</div>' : "") +
        '<button class="ai-btn" id="aiag">🔁 Shu mavzuni qayta</button><button class="ai-btn alt" id="aih">Boshqa mavzu</button>';
      var t = S.topic;
      root.querySelector("#aiag").onclick = function () { begin(t); };
      root.querySelector("#aih").onclick = home;
      window.scrollTo(0, 0);
    }

    home();
  }

  function unmount() {
    try { if (prCleanup) prCleanup(); } catch (e) {}
    try { stopPlay(); } catch (e) {}
    try { if (Rec.on) Rec.stop(); } catch (e) {}
    var b = document.getElementById("ai-bar"); if (b) b.remove();
  }

  var KIT = { T1: T1, CR: CR, esc: esc, mmss: mmss, hap: hap, unlock: unlock, css: css, mount: function (el, d) { mount(el, d); } };
  window.AISprech = { mount: mount, unmount: unmount };
})();
