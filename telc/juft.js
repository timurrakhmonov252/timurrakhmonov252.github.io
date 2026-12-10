/* 👥 Sprechen — JUFTLIK rejimi (09.12.2026, ustoz so'rovi). Imtihon botida «Nur mündlich» / Gesamte Sprechen boshida tanlanadi.
   Ikki o'quvchi kutish zalida bir-biriga taklif oladi, ikkalasi ✅ bossa — haqiqiy telc kabi juftlikda:
     Teil 1: navbat bilan Präsentation (sherik jonli tinglaydi) → sherik 1 savol → javob; rollar almashadi.
     Teil 2: bitta tasodifiy mavzu, 5 daqiqa tayyorlanish («Tayyorman»), AI imtihonchi savollarni bittasiga / sherigiga / ikkalasiga beradi.
     Teil 3: birga reja tuzish, AI kerak bo'lsa aralashadi.
   Ovoz/video: WebRTC (signal — juftlik/sig). Ulanmasa — «deyarli jonli»: 8 kHz bo'laklar juftlik/chunk orqali (~2 s kechikish).
   Sherik 60 s ko'rinmasa — joriy Teil'dan yakka AI rejimi (ai.js) davom etadi. Server: Supabase funksiya «juftlik». */
(function () {
  var FN = "https://yhljeyxcporqienvdjax.supabase.co/functions/v1/juftlik";
  var KN = { present: "Präsentation", ask: "Savol", answer: "Javob", danswer: "Javob", reply: "Munosabat", plan: "Reja", extra: "Qo'shimcha fikr" };

  function start(el, data, K) {
    K.css(); css();
    var EX = data.exam, INIT = EX.initData || (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) || "";
    var esc = K.esc, mmss = K.mmss, hap = K.hap;
    var T2 = (data.t2 || []).map(function (m) { return { title: m.t, uz: m.u, head: m.ot || m.t, text: m.od || "", textUz: m.ou || "" }; });
    var T3 = (data.t3 || []).map(function (x) { return { title: x[1], uz: x[2], task: x[3], taskUz: x[4], points: (x[5] || []).map(function (p) { return p[0]; }).join(" / ") }; });
    // 09.12.2026 (ustoz so'rovi): namuna imtihon — shu ID lar juftligida Teil 2 = «Trinkgeld», Teil 3 = «Straßenfest». Ikkalasida ro'yxat 1 tadan bo'ladi → server 0-indeksni tanlaydi.
    (function () {
      // 10.12.2026 (ustoz so'rovi): ikkinchi juftlik uchun bir martalik mavzu — Teil 2 = «Alternative Lebensformen», Teil 3 = «Infotag Gesundheit» (11.12.2026 23:59 gacha).
      var FORCES = [
        { ids: ["1118450941", "827303031"], until: 1797292800000, t2: /trinkgeld/i, t3: /straßenfest|strassenfest/i, last3: true },
        { ids: ["953883666", "8821351482"], until: Date.parse("2026-12-11T23:59:00+05:00"), t2: /alternative\s+lebensform/i, t3: /infotag\s+gesundheit/i, last3: false, fb2: { title: "Alternative Lebensformen", uz: "Muqobil yashash shakllari", head: "Alternative Lebensformen", text: "Immer mehr Menschen suchen nach Alternativen zur klassischen Familie mit eigener Wohnung. Manche leben in einer Wohngemeinschaft, andere in einem Mehrgenerationenhaus, in einem Ökodorf oder in einem Tiny House. Sie möchten Kosten teilen, nicht allein sein oder nachhaltiger leben. Befürworter sagen, dass man dadurch mehr Gemeinschaft, Unterstützung im Alltag und oft auch niedrigere Mieten hat. Kritiker meinen, dass es weniger Privatsphäre gibt und dass es häufiger Streit über Regeln und Ordnung geben kann. Außerdem ist es nicht immer einfach, passende Mitbewohner zu finden. Was halten Sie von alternativen Lebensformen?", textUz: "" } }
      ];
      var uid = ""; try { uid = String((JSON.parse(new URLSearchParams(INIT).get("user") || "{}") || {}).id || ""); } catch (e) {}
      FORCES.forEach(function (FORCE) {
        if (Date.now() > FORCE.until || FORCE.ids.indexOf(uid) < 0) return;
        var f2 = T2.filter(function (t) { return FORCE.t2.test((t.title || "") + " " + (t.head || "")); });
        var f3 = T3.filter(function (t) { return FORCE.t3.test((t.title || "") + " " + (t.task || "")); });
        if (f2.length) T2 = f2.slice(0, 1); else if (FORCE.fb2) T2 = [FORCE.fb2];
        if (f3.length) T3 = FORCE.last3 ? f3.slice(-1) : f3.slice(0, 1);
      });
    })();
    el.innerHTML = '<div class="ai jf"></div>'; var root = el.firstChild;
    var alive = true, timer = null, lobbyT0 = 0, R = null, ver = -1, skew = 0, myRole = "a";
    var ls = 0, ss = 0, as = 0, pend = {}, feed = [], lastAi = 0, done = [], sentTeil = 0, posted = {}, finished = false;
    var media = { stream: null, ctx: null, src: null, proc: null, rec: false, bufs: [], relayBuf: [], seq: 0, t0: 0, turn: 0, tmr: null, sending: false };
    var rtc = { pc: null, ok: false, cam: null, pcam: false, hiT: 0, made: false, ice: [] };
    var play = { t: 0 }, aiPlayer = new Audio(), busy = false, prevStep = "";

    function post(path, body) {
      body = body || {}; body.initData = INIT;
      return fetch(FN + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j || j.ok === false) throw new Error((j && j.err) || "err"); return j; });
    }
    function stop() { alive = false; clearTimeout(timer); try { if (rtc.pc) rtc.pc.close(); } catch (e) {} stopMedia(); var b = document.getElementById("jf-bar"); if (b) b.remove(); }
    function solo(msg) {
      stop();
      var d = Object.assign({}, data, { nopair: 1 });
      d.exam = EX; EX.done = done.slice();
      if (msg) { root.innerHTML = '<div class="ai-card" style="text-align:center"><h3>ℹ️</h3><p>' + msg + '</p><button class="ai-btn" id="jfs">Davom etish ➜</button></div>'; root.querySelector("#jfs").onclick = function () { K.mount(el, d); }; }
      else K.mount(el, d);
    }

    // ================= 1) Tanlash
    function choice() {
      root.innerHTML =
        '<div class="ai-top"><b>Mündliche Prüfung</b><span>Sprechen</span></div>' +
        '<div class="ai-card"><h3>👥 Sherik bilan — haqiqiy imtihon kabi</h3><p>Hozir Sprechen topshirayotgan boshqa o\'quvchi bilan juftlikda: bir-biringizni <b>jonli eshitasiz</b> (xohlasangiz kamerani ham yoqasiz), Präsentationdan keyin sherigingizga savol berasiz, Diskussion va Planen qismlarini birga o\'tasiz. Imtihon oluvchi — AI.</p>' +
        '<button class="ai-btn" id="jfp">👥 Sherik bilan topshirish</button></div>' +
        '<div class="ai-card"><h3>🤖 Yakka — AI bilan</h3><p>Odatdagidek: imtihon oluvchi AI bilan yolg\'iz topshirasiz.</p><button class="ai-btn alt" id="jfa">🤖 Yakka topshirish</button></div>';
      root.querySelector("#jfp").onclick = function () { hap(); K.unlock(); lobbyT0 = Date.now(); lobby(); };
      root.querySelector("#jfa").onclick = function () { solo(); };
    }

    // ================= 2) Kutish zali va taklif
    function lobby() {
      if (!alive) return;
      post("/lobby").then(function (j) {
        if (!alive) return;
        if (j.allowed === false) return solo();
        if (!j.room) {
          var mins = (Date.now() - lobbyT0) / 60000;
          root.innerHTML = '<div class="ai-card" style="text-align:center"><div class="jf-pulse">👥</div><h3>Sherik qidirilmoqda…</h3>' +
            '<p>Hozir Sprechen topshirayotgan boshqa o\'quvchi kirishi bilan sizga taklif keladi. Ilovani yopmang' + (j.waiting ? '' : '') + '.</p>' +
            '<p style="color:#8a93a6;font-size:13px">Kutilmoqda: ' + mmss((Date.now() - lobbyT0) / 1000) + '</p>' +
            '<button class="ai-btn alt" id="jfa">🤖 Yakka (AI bilan) topshirish</button></div>';
          root.querySelector("#jfa").onclick = function () { post("/leave").catch(function () {}); solo(); };
          if (mins >= 5 && !lobby.asked) {
            lobby.asked = 1;
            if (confirm("5 daqiqadan beri sherik topilmadi. Yakka (AI bilan) davom etasizmi?")) { post("/leave").catch(function () {}); return solo(); }
          }
          timer = setTimeout(lobby, 2000); return;
        }
        R = j.room; myRole = R.role;
        if (R.status === "offer") return offer();
        if (R.status === "live") return enterRoom();
        timer = setTimeout(lobby, 2000);
      }, function () { timer = setTimeout(lobby, 3000); });
    }
    function offer() {
      var mine = R.ok[myRole], left = R.offerLeft;
      root.innerHTML = '<div class="ai-card" style="text-align:center"><div class="jf-pulse">🤝</div><h3>Sherik topildi!</h3>' +
        '<p style="font-size:17px"><b>' + esc(R.partner) + '</b> bilan sherik bo\'lasizmi?</p>' +
        (mine ? '<p>✅ Siz rozilik bildirdingiz. Sherigingiz javobini kutyapmiz…</p>'
          : '<div style="display:flex;gap:10px"><button class="ai-btn" id="jfy" style="flex:1">✅ Ha</button><button class="ai-btn alt" id="jfn" style="flex:1">❌ Yo\'q</button></div>') +
        '<p style="color:#8a93a6;font-size:13px">⏱ ' + left + ' soniya</p></div>';
      if (!mine) {
        try { hap("medium"); Telegram.WebApp.HapticFeedback.notificationOccurred("warning"); } catch (e) {}
        root.querySelector("#jfy").onclick = function () {
          K.unlock(); unlockAudio();
          getMic().then(function () {
            post("/answer", { room: R.id, yes: true, n2: T2.length, n3: T3.length }).then(function (j) { R = j.room; if (R.status === "live") enterRoom(); else offerWait(); }, function () { offerWait(); });
          }, function () {
            alert("🎙 Mikrofonga ruxsat kerak. Telegram sozlamalaridan mikrofonga ruxsat bering.");
            post("/answer", { room: R.id, yes: false }).catch(function () {}); lobby();
          });
        };
        root.querySelector("#jfn").onclick = function () { post("/answer", { room: R.id, yes: false }).then(lobby, lobby); };
      }
      offerWait();
    }
    function offerWait() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        post("/lobby").then(function (j) {
          if (!alive) return;
          if (!j.room) { note("Taklif bekor bo'ldi. Boshqa sherik qidirilmoqda…"); return lobby(); }
          R = j.room; myRole = R.role;
          if (R.status === "live") return enterRoom();
          offer();
        }, offerWait);
      }, 1500);
    }
    function note(t) { var n = document.createElement("div"); n.className = "ai-err"; n.textContent = t; root.prepend(n); }

    // ================= 3) Mikrofon, yozib olish, zaxira ovoz
    function getMic() {
      if (media.stream) return Promise.resolve(media.stream);
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (st) {
        media.stream = st;
        var AC = window.AudioContext || window.webkitAudioContext;
        media.ctx = media.ctx || new AC();
        // 09.12.2026: iPhone'da yoqib-o'chiriladigan (yoki WebRTC bilan bo'lishilgan) trekdan Web Audio butunlay jimlik olardi —
        // yozib olish uchun alohida, hech qachon o'chirilmaydigan nusxa (clone) ishlatiladi.
        try { media.recStream = new MediaStream([st.getAudioTracks()[0].clone()]); } catch (e) { media.recStream = st; }
        media.src = media.ctx.createMediaStreamSource(media.recStream);
        media.proc = media.ctx.createScriptProcessor(4096, 1, 1);
        media.proc.onaudioprocess = function (e) {
          if (!media.rec) {
            if (media.talk) {
              var dt = new Float32Array(e.inputBuffer.getChannelData(0)); media.relayBuf.push(dt);
              var pk = 0; for (var j = 0; j < dt.length; j += 32) pk = Math.max(pk, Math.abs(dt[j]));
              if (pk > 0.04) media.hang = 3;
              if (media.hang > 0) { media.hang--; media.talkBufs.push(dt); media.talkVoiced += dt.length / media.ctx.sampleRate; }
            }
            return;
          }
          var d = new Float32Array(e.inputBuffer.getChannelData(0));
          media.bufs.push(d); media.relayBuf.push(d);
          var lv = 0; for (var i = 0; i < d.length; i += 64) lv = Math.max(lv, Math.abs(d[i])); level(lv);
          if (lv > 0.002) media.heard = true;
        };
        media.src.connect(media.proc); var g = media.ctx.createGain(); g.gain.value = 0; media.proc.connect(g); g.connect(media.ctx.destination);
        st.getAudioTracks().forEach(function (t) { t.enabled = false; });
        return st;
      });
    }
    // Mikrofon jim qolsa (iPhone) — qayta ulash: yangi getUserMedia, WebRTC jo'natuvchisiga ham yangi trek
    function remic() {
      note("🎙 Mikrofon ovoz olmayapti — qayta ulanmoqda, gapirishda davom eting…");
      var old = media.stream, oldR = media.recStream;
      try { if (media.src) media.src.disconnect(); } catch (e) {}
      media.stream = null; media.recStream = null;
      getMic().then(function (st) {
        var t = st.getAudioTracks()[0]; t.enabled = !!media.rec;
        try { if (rtc.pc) rtc.pc.getTransceivers().forEach(function (x) { var k = x.receiver && x.receiver.track && x.receiver.track.kind; if (k === "audio") x.sender.replaceTrack(t).catch(function () {}); }); } catch (e) {}
        try { media.ctx.resume(); } catch (e) {}
        try { if (old) old.getTracks().forEach(function (x) { x.stop(); }); if (oldR && oldR !== old) oldR.getTracks().forEach(function (x) { x.stop(); }); } catch (e) {}
      }, function () { note("⚠️ Mikrofonga ruxsat yo'q. Telegram sozlamalaridan ruxsat bering."); });
    }
    function unlockAudio() {
      try { var AC = window.AudioContext || window.webkitAudioContext; media.ctx = media.ctx || new AC(); media.ctx.resume(); } catch (e) {}
      try { aiPlayer.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; var p = aiPlayer.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      var ra = document.getElementById("jf-ra"); if (ra) { var p2 = ra.play(); if (p2 && p2.catch) p2.catch(function () {}); }
      try { var fe = fbEl(); if (!fb.playing) { fe.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; var p3 = fe.play(); if (p3 && p3.catch) p3.catch(function () {}); } } catch (e) {}
    }
    function stopMedia() { try { media.rec = false; media.talk = false; clearInterval(media.talkTmr); clearInterval(media.tmr); if (media.stream) media.stream.getTracks().forEach(function (t) { t.stop(); }); if (media.recStream && media.recStream !== media.stream) media.recStream.getTracks().forEach(function (t) { t.stop(); }); if (rtc.cam) rtc.cam.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
    function level(v) { var b = document.getElementById("jf-lv"); if (b) b.style.width = Math.min(100, v * 220) + "%"; }
    function down(chunks, from, to) {
      var n = 0; chunks.forEach(function (c) { n += c.length; });
      var all = new Float32Array(n), o = 0; chunks.forEach(function (c) { all.set(c, o); o += c.length; });
      var ratio = from / to, len = Math.floor(n / ratio), out = new Int16Array(len);
      for (var i = 0; i < len; i++) { var s = all[Math.floor(i * ratio)] || 0; s = Math.max(-1, Math.min(1, s)); out[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
      return out;
    }
    function wav(pcm, rate) {
      var b = new ArrayBuffer(44 + pcm.length * 2), d = new DataView(b);
      var w = function (p, s) { for (var k = 0; k < s.length; k++) d.setUint8(p + k, s.charCodeAt(k)); };
      w(0, "RIFF"); d.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, pcm.length * 2, true);
      for (var i = 0; i < pcm.length; i++) d.setInt16(44 + i * 2, pcm[i], true);
      return new Blob([b], { type: "audio/wav" });
    }
    function i16b64(a) { var u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), s = ""; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
    function recStart(turn) {
      if (media.rec) return;
      talkOff();
      getMic().then(function () {
        try { media.ctx.resume(); } catch (e) {}
        stopAi();
        media.bufs = []; media.relayBuf = []; media.seq = 0; media.t0 = Date.now(); media.turn = turn.id; media.rec = true; media.heard = false; media.fixTried = false;
        media.stream.getAudioTracks().forEach(function (t) { t.enabled = true; });
        hap("medium");
        media.tmr = setInterval(function () {
          if (!media.rec) return;
          var sec = (Date.now() - media.t0) / 1000;
          if (sec > 3 && !media.heard && !media.fixTried) { media.fixTried = true; remic(); }
          var tb = document.getElementById("jf-tm"); if (tb) tb.textContent = mmss(sec) + " / " + mmss(turn.max);
          if (media.relayBuf.length && !media.sending) {
            var ch = media.relayBuf; media.relayBuf = [];
            var pcm = down(ch, media.ctx.sampleRate, 8000);
            media.sending = true;
            post("/chunk", { room: R.id, turn: turn.id, seq: ++media.seq, pcm: i16b64(pcm) }).then(function () { media.sending = false; }, function () { media.sending = false; });
          }
          if (sec >= turn.max) recStop(true);
        }, 1200);
        render(true);
      }, function () { alert("🎙 Mikrofonga ruxsat berilmadi. Telegram sozlamalaridan ruxsat bering."); });
    }
    // 09.12.2026 (ustoz so'rovi): mikrofon qoidasi.
    //  Teil 1: faqat navbatdagi gapiradi (taqdimotda tinglovchi mikrofoni yopiq; savol paytida — savol beruvchiniki ochiq).
    //  Teil 2 va 3: ikkala sherikning mikrofoni doim ochiq — navbatda bo'lmagan sherik ham jonli eshitiladi (bu ovoz baholanmaydi, faqat sherikka boradi).
    function talkWanted(st) { return !!(R && R.status === "live" && st && st.step === "turn" && st.turn && st.teil >= 2 && st.turn.who !== myRole && !finished); }
    function talkOn(st) {
      if (media.talk || media.rec) return;
      media.talk = true; media.talkTurn = st.turn.id; media.talkBufs = []; media.talkVoiced = 0; media.hang = 0;
      getMic().then(function () {
        if (!media.talk) return;
        try { media.ctx.resume(); } catch (e) {}
        media.relayBuf = []; media.stream.getAudioTracks().forEach(function (t) { t.enabled = true; });
        clearInterval(media.talkTmr);
        media.talkTmr = setInterval(function () {
          if (!media.talk) return;
          var cur = R && R.st && R.st.turn;
          if (!cur) return;
          if (cur.id !== media.talkTurn) { talkFlush(); media.talkTurn = cur.id; }
          if (media.relayBuf.length && !media.sending) {
            var ch = media.relayBuf; media.relayBuf = [];
            var pcm = down(ch, media.ctx.sampleRate, 8000), pk = 0;
            for (var i = 0; i < pcm.length; i += 16) pk = Math.max(pk, Math.abs(pcm[i]));
            if (pk < 300) return; // jimlik — yubormaymiz
            media.sending = true;
            post("/chunk", { room: R.id, turn: cur.id, seq: ++media.seq, pcm: i16b64(pcm) }).then(function () { media.sending = false; }, function () { media.sending = false; });
          }
        }, 1200);
      }, function () { media.talk = false; });
    }
    // Navbatda bo'lmagan paytdagi gaplar ham baholanadi: /extra orqali serverga (matnga aylantiriladi va transkriptga «Zwischenruf» sifatida qo'shiladi)
    function talkFlush() {
      var bufs = media.talkBufs || [], v = media.talkVoiced || 0, tid = media.talkTurn;
      media.talkBufs = []; media.talkVoiced = 0;
      if (v < 1.5 || !bufs.length || !R) return;
      var blob = wav(down(bufs, media.ctx.sampleRate, 16000), 16000);
      var fd = new FormData();
      fd.append("meta", JSON.stringify({ initData: INIT, room: R.id, turn: tid, sec: v }));
      fd.append("audio", blob, "x.wav");
      fetch(FN + "/extra", { method: "POST", body: fd }).catch(function () {});
    }
    function talkOff() {
      if (!media.talk) return;
      try { talkFlush(); } catch (e) {}
      media.talk = false; clearInterval(media.talkTmr); media.relayBuf = [];
      if (!media.rec && media.stream) media.stream.getAudioTracks().forEach(function (t) { t.enabled = false; });
    }
    function talkSync(st) { if (talkWanted(st)) talkOn(st); else talkOff(); }
    function recStop(send) {
      if (!media.rec) return;
      media.rec = false; clearInterval(media.tmr);
      if (media.stream) media.stream.getAudioTracks().forEach(function (t) { t.enabled = false; });
      var sec = (Date.now() - media.t0) / 1000, tid = media.turn;
      if (!send) { render(true); return; }
      if (sec < 1.5) { note("Juda qisqa. Qaytadan gapiring."); render(true); return; }
      var blob = wav(down(media.bufs, media.ctx.sampleRate, 16000), 16000); media.bufs = [];
      busy = true; render(true);
      var send1 = function (n) {
        var fd = new FormData();
        fd.append("meta", JSON.stringify({ initData: INIT, room: R.id, turn: tid, sec: sec }));
        fd.append("audio", blob, "a.wav");
        if (!n) { try { var fr = new FormData(); fr.append("meta", JSON.stringify({ initData: INIT, room: R.id, turn: tid, sec: sec, teil: (R.st || {}).teil || 0 })); fr.append("audio", blob, "a.wav"); fetch(FN.replace(/juftlik$/, "juftrec"), { method: "POST", body: fr }).catch(function () {}); } catch (e) {} }
        fetch(FN + "/speak", { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (j) {
          busy = false; if (j && j.room) apply(j.room); else render(true);
        }, function () { if (n < 2) setTimeout(function () { send1(n + 1); }, 2000); else { busy = false; note("⚠️ Yuborilmadi. Internetni tekshiring."); render(true); } });
      };
      send1(0);
    }
    // Zaxira ovozni eshitish (8 kHz bo'laklar).
    // 09.12.2026: Web Audio o'rniga <audio> element — iPhone'da mikrofon ochiq turganda Web Audio ovozi quloq dinamigiga (juda past) ketardi,
    // natijada bir o'quvchi sherigini eshitmasdi. Bo'laklar navbatga yig'iladi, ovoz kuchaytiriladi va ketma-ket chalinadi.
    var fb = { q: [], playing: false, el: null };
    function fbEl() {
      if (!fb.el) { fb.el = new Audio(); fb.el.setAttribute("playsinline", ""); fb.el.preload = "auto"; fb.el.volume = 1; }
      return fb.el;
    }
    function playChunk(b64) {
      try {
        var bin = atob(b64), n = bin.length >> 1; if (!n) return;
        var a = new Int16Array(n);
        for (var i = 0; i < n; i++) { var v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8); if (v >= 0x8000) v -= 0x10000; a[i] = v; }
        fb.q.push(a);
        if (!fb.playing) fbNext();
      } catch (e) {}
    }
    function fbNext() {
      if (!fb.q.length) { fb.playing = false; return; }
      var tot = 0; fb.q.forEach(function (c) { tot += c.length; });
      var m = new Int16Array(tot), o = 0; fb.q.forEach(function (c) { m.set(c, o); o += c.length; }); fb.q = [];
      var pk = 1; for (var i = 0; i < m.length; i++) { var x = m[i] < 0 ? -m[i] : m[i]; if (x > pk) pk = x; }
      var g = Math.min(6, 28000 / pk);
      if (g > 1.05) for (var j = 0; j < m.length; j++) m[j] = Math.max(-32767, Math.min(32767, Math.round(m[j] * g)));
      var url = URL.createObjectURL(wav(m, 8000)), el = fbEl();
      fb.playing = true;
      el.onended = el.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} fbNext(); };
      el.src = url;
      var p = el.play();
      if (p && p.catch) p.catch(function () { fb.playing = false; fbAsk(); });
    }
    function fbAsk() {
      if (document.getElementById("jf-unmute")) return;
      var b = document.createElement("button");
      b.id = "jf-unmute"; b.textContent = "🔊 Sherigingiz ovozini yoqish";
      b.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:9999;border:0;border-radius:14px;background:#e53935;color:#fff;font:700 16px system-ui;padding:14px 18px;box-shadow:0 6px 20px rgba(0,0,0,.25)";
      b.onclick = function () { b.remove(); unlockAudio(); fbNext(); };
      document.body.appendChild(b);
    }

    // ================= 4) WebRTC (jonli ovoz + video)
    function sig(d) { return post("/sig", { room: R.id, data: d }).catch(function () {}); }
    function makePc() {
      try { if (rtc.pc) rtc.pc.close(); } catch (e) {}
      rtc.ok = false; rtc.ice = [];
      var pc = new RTCPeerConnection({ iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }] });
      rtc.pc = pc;
      pc.onicecandidate = function (e) { if (e.candidate) sig({ t: "ice", c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
      pc.onconnectionstatechange = function () { var s = pc.connectionState; rtc.ok = s === "connected"; conn(); };
      pc.oniceconnectionstatechange = function () { var s = pc.iceConnectionState; if (s === "connected" || s === "completed") { rtc.ok = true; conn(); } if (s === "failed" || s === "disconnected") { rtc.ok = false; conn(); } };
      pc.ontrack = function (e) {
        var tr = e.track;
        if (tr.kind === "audio") { var a = document.getElementById("jf-ra"); if (a) { a.srcObject = new MediaStream([tr]); var p = a.play(); if (p && p.catch) p.catch(function () {}); } }
        else { var v = document.getElementById("jf-rv"); if (v) { v.srcObject = new MediaStream([tr]); var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } }
      };
      return pc;
    }
    function addLocal(pc, offerer) {
      var at = media.stream && media.stream.getAudioTracks()[0];
      if (offerer) {
        if (at) pc.addTransceiver(at, { direction: "sendrecv", streams: [media.stream] }); else pc.addTransceiver("audio", { direction: "sendrecv" });
        var vt = pc.addTransceiver("video", { direction: "sendrecv" });
        if (rtc.cam) vt.sender.replaceTrack(rtc.cam.getVideoTracks()[0]);
      } else {
        pc.getTransceivers().forEach(function (t) {
          var k = t.receiver && t.receiver.track && t.receiver.track.kind;
          t.direction = "sendrecv";
          if (k === "audio" && at) t.sender.replaceTrack(at);
          if (k === "video" && rtc.cam) t.sender.replaceTrack(rtc.cam.getVideoTracks()[0]);
        });
      }
    }
    function rtcOffer() {
      if (myRole !== "a" || !window.RTCPeerConnection) return;
      var pc = makePc(); addLocal(pc, true);
      pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { sig({ t: "offer", sdp: pc.localDescription.sdp }); }).catch(function () {});
    }
    function onSig(d) {
      if (!d || !window.RTCPeerConnection) return;
      if (d.t === "hi" && myRole === "a" && !rtc.ok) rtcOffer();
      else if (d.t === "offer" && myRole === "b") {
        var pc = makePc();
        pc.setRemoteDescription({ type: "offer", sdp: d.sdp }).then(function () { addLocal(pc, false); return pc.createAnswer(); })
          .then(function (a) { return pc.setLocalDescription(a); }).then(function () { sig({ t: "answer", sdp: pc.localDescription.sdp }); flushIce(); }).catch(function () {});
      } else if (d.t === "answer" && myRole === "a" && rtc.pc) {
        rtc.pc.setRemoteDescription({ type: "answer", sdp: d.sdp }).then(flushIce).catch(function () {});
      } else if (d.t === "ice" && rtc.pc) {
        if (rtc.pc.remoteDescription) rtc.pc.addIceCandidate(d.c).catch(function () {}); else rtc.ice.push(d.c);
      } else if (d.t === "cam") { rtc.pcam = !!d.on; conn(); }
    }
    function flushIce() { var a = rtc.ice; rtc.ice = []; a.forEach(function (c) { try { rtc.pc.addIceCandidate(c).catch(function () {}); } catch (e) {} }); }
    function camToggle() {
      if (rtc.cam) {
        rtc.cam.getTracks().forEach(function (t) { t.stop(); }); rtc.cam = null; setVideoSender(null); sig({ t: "cam", on: false }); conn(); return;
      }
      if (!rtc.ok) { alert("📷 Video uchun sherigingiz bilan to'g'ridan-to'g'ri aloqa kerak (🟢 Jonli). Hozir aloqa «deyarli jonli» rejimda — video ishlamaydi, ovoz ishlayveradi."); return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 } } }).then(function (s) {
        rtc.cam = s; setVideoSender(s.getVideoTracks()[0]); sig({ t: "cam", on: true }); conn();
      }, function () { alert("📷 Kameraga ruxsat berilmadi."); });
    }
    function setVideoSender(track) {
      if (!rtc.pc) return;
      rtc.pc.getTransceivers().forEach(function (t) { var k = (t.receiver && t.receiver.track && t.receiver.track.kind); if (k === "video") t.sender.replaceTrack(track).catch(function () {}); });
    }
    function conn() {
      var c = document.getElementById("jf-cn"); if (c) c.innerHTML = rtc.ok ? "🟢 Jonli aloqa" : "🟡 Deyarli jonli";
      var cb = document.getElementById("jf-cam"); if (cb) cb.textContent = rtc.cam ? "📷 Kamerani o'chirish" : "📷 Kamera";
      var lv = document.getElementById("jf-lvid"); if (lv) { lv.style.display = rtc.cam ? "" : "none"; if (rtc.cam && lv.srcObject !== rtc.cam) { lv.srcObject = rtc.cam; lv.play().catch(function () {}); } }
      var rv = document.getElementById("jf-rv"); if (rv) rv.style.display = rtc.pcam && rtc.ok ? "" : "none";
      var vw = document.getElementById("jf-vw"); if (vw) vw.style.display = (rtc.cam || (rtc.pcam && rtc.ok)) ? "" : "none";
    }

    // ================= 5) Xona
    function enterRoom() {
      clearTimeout(timer);
      root.innerHTML =
        '<div class="ai-top"><b>👥 ' + esc(R.me || "Siz") + ' + ' + esc(R.partner) + '</b><span id="jf-cn">🟡 Ulanmoqda…</span></div>' +
        '<div class="jf-vw" id="jf-vw" style="display:none"><video id="jf-rv" playsinline autoplay style="display:none"></video><video id="jf-lvid" playsinline autoplay muted style="display:none"></video></div>' +
        '<audio id="jf-ra" autoplay playsinline></audio>' +
        '<div style="display:flex;justify-content:flex-end;margin:-4px 0 8px"><button class="ai-x" id="jf-cam">📷 Kamera</button></div>' +
        '<div id="jf-main"></div><div class="ai-chat" id="jf-feed"></div><div style="height:140px"></div>';
      root.querySelector("#jf-cam").onclick = camToggle;
      getMic().then(function () {
        if (myRole === "a") rtcOffer(); else sig({ t: "hi" });
      }, function () {});
      rtc.hiT = Date.now();
      apply(R); poll();
    }
    function poll() {
      if (!alive) return;
      var st = R && R.st || {};
      var listening = st.turn && (st.turn.who !== myRole || st.teil >= 2) && !rtc.ok;
      post("/poll", { room: R.id, ls: ls, ss: ss, as: as, wantAudio: !!listening, pend: Object.keys(pend).map(Number) }).then(function (j) {
        if (!alive) return;
        (j.sigs || []).forEach(function (s) { ss = Math.max(ss, s.id); onSig(s.data); });
        (j.lines || []).forEach(function (l) { ls = Math.max(ls, l.id); if (l.pending) pend[l.id] = 1; addFeed(l); });
        (j.upd || []).forEach(function (l) { if (!l.pending) { delete pend[l.id]; updFeed(l); } });
        apply(j.room);
        if (!alive) return;
        (j.auds || []).forEach(function (a) { as = Math.max(as, a.id); if (R && R.st.turn && a.turn === R.st.turn.id) playChunk(a.pcm); });
        // b tomoni: ulanmagan bo'lsa 15 s da bir qayta «salom» (ko'pi bilan 4 marta)
        if (!rtc.ok && myRole === "b" && (rtc.hiN || 0) < 4 && Date.now() - rtc.hiT > 15000) { rtc.hiT = Date.now(); rtc.hiN = (rtc.hiN || 0) + 1; sig({ t: "hi" }); }
        timer = setTimeout(poll, 1000);
      }, function () { timer = setTimeout(poll, 2000); });
    }
    function apply(room) {
      if (!room) return;
      R = room; skew = room.now - Date.now();
      var st = room.st || {};
      if (room.status === "solo" || room.status === "cancel") {
        if (finished) return;
        return goneFlow(st);
      }
      // AI gapi
      if (st.ai && st.ai.id !== lastAi) { lastAi = st.ai.id; speakAi(st.ai.text); }
      // Mavzu matnini serverga (AI uchun) yuborish
      if (st.teil === 2 && st.t2ix >= 0 && !st.topic2 && !posted[2] && T2[st.t2ix]) { posted[2] = 1; var t = T2[st.t2ix]; post("/act", { room: R.id, act: "topic", teil: 2, ix: st.t2ix, title: t.head || t.title, text: t.text }).catch(function () { posted[2] = 0; }); }
      if (st.teil === 3 && st.t3ix >= 0 && !st.topic3 && !posted[3] && T3[st.t3ix]) { posted[3] = 1; var t3 = T3[st.t3ix]; post("/act", { room: R.id, act: "topic", teil: 3, ix: st.t3ix, title: t3.title, task: t3.task, points: t3.points }).catch(function () { posted[3] = 0; }); }
      // Tugagan Teil natijalarini saqlash (ilova yopilib qolsa ham)
      saveDone(st);
      if (st.step === "end" && st.res && st.res[1] && st.res[2] && st.res[3]) return finish(st);
      // Navbat almashganda yozuvni to'xtatish
      if (media.rec && (!st.turn || st.turn.id !== media.turn)) recStop(false);
      talkSync(st);
      if (room.ver !== ver || prevStep !== st.step) { ver = room.ver; prevStep = st.step; render(); }
      else tickUi(st);
    }
    function item(st, teil, role) {
      var ev = (st.res && st.res[teil] && st.res[teil][role]) || {}, sc = ev.scores || {}, s = {}, tot = 0;
      K.CR.forEach(function (c) { var v = Math.max(0, Math.min(5, Math.round(+sc[c[0]] || 0))); s[c[0]] = v; tot += v; });
      var arr = function (a, n) { return (Array.isArray(a) ? a : []).slice(0, n).map(function (x) { return String(x).slice(0, 300); }); };
      var title = teil === 1 ? ((st.topics && st.topics[role] && st.topics[role].title) || "") : teil === 2 ? ((st.topic2 && st.topic2.title) || "") : ((st.topic3 && st.topic3.title) || "");
      return {
        teil: teil, title: title + " · 👥 juftlikda", s: s, tot: tot, niveau: String(ev.niveau || "").slice(0, 20), summary: String(ev.summary || "").slice(0, 1200),
        good: arr(ev.good, 3), tips: arr(ev.tips, 4), phrases: arr(ev.phrases, 4),
        fixes: (Array.isArray(ev.fixes) ? ev.fixes : []).slice(0, 10).map(function (f) { return { wrong: String(f.wrong || "").slice(0, 300), right: String(f.right || "").slice(0, 300), why: String(f.why || "").slice(0, 300) }; })
      };
    }
    function saveDone(st) {
      var n = 0; while (n < 3 && st.res && st.res[n + 1]) n++;
      if (n > sentTeil) { sentTeil = n; done = []; for (var k = 1; k <= n; k++) done.push(item(st, k, myRole)); if (EX.onTeil && n < 3) try { EX.onTeil(done.slice()); } catch (e) {} }
    }
    function goneFlow(st) {
      finished = true; stopAi(); recStop(false);
      var who = st.gone === myRole ? "Aloqa uzilib qoldi." : "Sherigingiz aloqadan chiqib ketdi.";
      var need = Math.max(0, Math.min(3, (st.teil || 1) - 1));
      if (st.step === "eval" && st.teil === 3) need = 2;
      root.querySelector("#jf-main") && (root.querySelector("#jf-main").innerHTML = '<div class="ai-card" style="text-align:center"><h3>⚠️ ' + who + '</h3><p>Imtihon AI bilan davom etadi. Tugagan qismlaringiz natijasi saqlanmoqda…</p></div>');
      var t0 = Date.now();
      (function wait() {
        var have = 0; while (have < 3 && st.res && st.res[have + 1]) have++;
        if (have >= need || Date.now() - t0 > 90000) {
          done = []; for (var k = 1; k <= Math.min(have, need); k++) done.push(item(st, k, myRole));
          return solo(who + " Imtihonning qolgan qismi (Teil " + (done.length + 1) + " dan) imtihon oluvchi AI bilan davom etadi.");
        }
        post("/poll", { room: R.id, ls: 0, ss: ss, as: as }).then(function (j) { st = j.room.st || st; setTimeout(wait, 2500); }, function () { setTimeout(wait, 3000); });
      })();
    }
    function finish(st) {
      if (finished) return; finished = true;
      stop();
      var items = [1, 2, 3].map(function (k) { return item(st, k, myRole); });
      var pr = myRole === "a" ? "b" : "a";
      var pItems = [1, 2, 3].map(function (k) { return item(st, k, pr); });
      var r = null; try { r = EX.onDone(items); } catch (e) {}
      setTimeout(function () { try { overlay(items, pItems); } catch (e) {} }, 800);
      return r;
    }
    function overlay(items, pItems) {
      var sum = function (a) { return a.reduce(function (s, x) { return s + (+x.tot || 0); }, 0) * 3; };
      var row = function (lbl, a) { return '<div class="jf-res"><b>' + esc(lbl) + '</b><span>' + sum(a) + '/75</span><small>' + a.map(function (x) { return "T" + x.teil + ": " + x.tot + "/25"; }).join(" · ") + '</small></div>'; };
      var ul = function (a) { return a && a.length ? '<ul class="ai-l">' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; };
      var o = document.createElement("div"); o.className = "jf-ov";
      o.innerHTML = '<div class="jf-box"><h3>👥 Juftlikda Sprechen natijasi</h3>' + row("Siz", items) + row(R.partner || "Sherigingiz", pItems) +
        items.map(function (x) {
          return '<div class="ai-card"><h3>Teil ' + x.teil + ' · ' + x.tot + '/25</h3><p>' + esc(x.summary) + '</p>' +
            (x.fixes.length ? '<h4>✏️ Xatolar va to\'g\'risi</h4>' + x.fixes.map(function (f) { return '<div class="ai-fx"><div class="w">' + esc(f.wrong) + '</div><div class="r">✓ ' + esc(f.right) + '</div><div class="y">' + esc(f.why) + '</div></div>'; }).join("") : "") +
            (x.tips.length ? '<h4>💡 Maslahatlar</h4>' + ul(x.tips) : "") + (x.phrases.length ? '<h4>🗣 Foydali iboralar</h4>' + ul(x.phrases) : "") + '</div>';
        }).join("") +
        '<button class="ai-btn" id="jf-ox">Yopish</button></div>';
      document.body.appendChild(o);
      o.querySelector("#jf-ox").onclick = function () { o.remove(); };
    }

    // AI ovozi
    var ttsCache = {};
    function stopAi() { try { aiPlayer.pause(); } catch (e) {} }
    function speakAi(text) {
      if (!text) return;
      var go = function (url) { try { aiPlayer.src = url; var p = aiPlayer.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
      if (ttsCache[text]) return go(ttsCache[text]);
      fetch(FN + "/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: INIT, text: text }) })
        .then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { var u = URL.createObjectURL(b); ttsCache[text] = u; if (R && R.st.ai && R.st.ai.text === text && !media.rec) go(u); }, function () {});
    }

    // Suhbat lentasi
    function addFeed(l) {
      var f = document.getElementById("jf-feed"); if (!f) return;
      var d = document.createElement("div"), mine = l.who === myRole;
      d.className = "ai-m " + (l.who === "ai" ? "ai" : mine ? "me" : "ai jf-p"); d.id = "jf-l" + l.id;
      d.innerHTML = '<span class="who">' + (l.who === "ai" ? "🧑‍🏫 Prüfer" : mine ? "Siz · " + (KN[l.kind] || "") : "👤 " + esc(R.partner) + " · " + (KN[l.kind] || "")) + '</span><span class="tx">' + (l.pending ? "⏳ matnga aylantirilmoqda…" : esc(l.text)) + '</span>';
      f.appendChild(d);
      setTimeout(function () { try { d.scrollIntoView({ behavior: "smooth", block: "end" }); } catch (e) {} }, 30);
    }
    function updFeed(l) { var d = document.getElementById("jf-l" + l.id); if (d) d.querySelector(".tx").textContent = l.text; }

    // ================= 6) Asosiy ekran
    var T1N = { 1: "Teil 1 · Präsentation", 2: "Teil 2 · Diskussion", 3: "Teil 3 · Gemeinsam planen" };
    function render(local) {
      var m = document.getElementById("jf-main"); if (!m) return;
      var st = R.st || {}, h = "";
      var head = '<div class="jf-teil">' + (T1N[st.teil] || "") + '</div>';
      if (st.step === "choose") {
        var mine = st.topics && st.topics[myRole];
        if (mine) h = '<div class="ai-card" style="text-align:center"><h3>✅ Mavzu: ' + esc(mine.title) + '</h3><p>⏳ ' + esc(R.partner) + ' mavzu tanlamoqda…</p></div>';
        else {
          h = '<div class="ai-card"><h3>🎤 Teil 1 · Präsentation</h3><p>Mavzuingizni tanlang. Navbat bilan taqdimot qilasiz: sherigingiz jonli tinglaydi va oxirida sizga 1 ta savol beradi, siz ham uning taqdimotiga savol berasiz.</p></div>' +
            '<div class="ai-card"><button class="ai-it" data-own="1"><b>✏️ O\'z mavzuim</b><small>Boshqa mavzuni o\'zingiz yozing</small></button>' +
            K.T1.map(function (t, i) { return '<button class="ai-it" data-i="' + i + '"><b>' + esc(t[0]) + '</b><small>' + esc(t[1] + " · " + t[2]) + '</small></button>'; }).join("") + '</div>';
        }
      } else if (st.step === "prep") {
        var t = T2[st.t2ix] || {};
        var rd = st.ready || {};
        h = '<div class="ai-card"><h3>📰 Teil 2 · Diskussion — tayyorlanish</h3><p>Ikkalangizga bitta mavzu. Matnni o\'qing, fikr va misollar tayyorlang. <b id="jf-pt"></b></p>' +
          '<p style="font-size:17px;color:#1b2333"><b>' + esc(t.head || t.title || "") + '</b></p>' + (t.text ? '<div class="jf-txt">' + esc(t.text) + '</div>' : "") +
          (t.textUz ? '<details style="margin-top:8px"><summary>🇺🇿 Tarjimasi</summary><div class="jf-txt">' + esc(t.textUz) + '</div></details>' : "") + '</div>' +
          '<div class="ai-card" style="text-align:center">' + (rd[myRole] ? '<p>✅ Siz tayyorsiz.</p>' : '<button class="ai-btn" id="jf-rd">✅ Tayyorman</button>') +
          '<p style="color:#5b6577">' + esc(R.partner) + ': ' + (rd[myRole === "a" ? "b" : "a"] ? "✅ tayyor" : "⏳ tayyorlanmoqda") + '</p><p style="font-size:13px;color:#8a93a6">Ikkalangiz «Tayyorman» bossangiz, darhol boshlanadi.</p></div>';
      } else if (st.step === "ai") {
        h = '<div class="ai-card" style="text-align:center"><h3>🧑‍🏫 Imtihon oluvchi o\'ylayapti…</h3></div>';
      } else if (st.step === "eval") {
        h = '<div class="ai-card" style="text-align:center"><h3>⏳ Javoblaringiz saqlanmoqda…</h3><p>10–30 soniya. Ilovani yopmang.</p></div>';
      } else if (st.step === "turn" && st.turn) {
        h = turnHtml(st);
      } else h = '<div class="ai-card" style="text-align:center"><p>⏳</p></div>';
      m.innerHTML = head + topicBox(st) + h;
      [].forEach.call(m.querySelectorAll("[data-i]"), function (b) { b.onclick = function () { var t = K.T1[+b.dataset.i]; chooseT(t[0], t[2]); }; });
      var own = m.querySelector("[data-own]"); if (own) own.onclick = function () { var t = prompt("Mavzuni nemischa yozing:", ""); if (t && t.trim()) chooseT(t.trim(), ""); };
      var rdb = m.querySelector("#jf-rd"); if (rdb) rdb.onclick = function () { hap(); post("/act", { room: R.id, act: "ready" }).then(function (j) { apply(j.room); }, function () {}); };
      bar(st);
      tickUi(st);
    }
    function chooseT(title, points) { hap(); post("/act", { room: R.id, act: "choose", title: title, points: points }).then(function (j) { apply(j.room); }, function () { note("⚠️ Yuborilmadi, qayta bosing."); }); }
    function topicBox(st) {
      if (st.teil === 3 && st.t3ix >= 0 && T3[st.t3ix]) {
        var t = T3[st.t3ix];
        return '<div class="ai-card"><h3>🗂 ' + esc(t.title) + '</h3><p>' + esc(t.task || "") + '</p>' + (t.points ? '<p style="color:#5b6577">• ' + esc(t.points).split(" / ").join("<br>• ") + '</p>' : "") +
          (t.taskUz ? '<details><summary>🇺🇿 Tarjimasi</summary><p>' + esc(t.taskUz) + '</p></details>' : "") + '</div>';
      }
      if (st.teil === 2 && st.step !== "prep" && T2[st.t2ix]) return '<div class="ai-card"><details><summary><b>📰 ' + esc(T2[st.t2ix].head || T2[st.t2ix].title) + '</b> (matn)</summary><div class="jf-txt">' + esc(T2[st.t2ix].text || "") + '</div></details></div>';
      return "";
    }
    function turnHtml(st) {
      var t = st.turn, mine = t.who === myRole, pn = esc(R.partner), tps = st.topics || {};
      var tip = {
        present: mine ? "🎤 Sizning navbatingiz: <b>Präsentation</b> (taxminan 2 daqiqa). Mavzu: <b>" + esc((tps[myRole] || {}).title || "") + "</b>. Kirish → punktlar → xulosa." : "🎧 <b>" + pn + "</b> taqdimot qilmoqda: <b>" + esc((tps[t.who] || {}).title || "") + "</b>. Diqqat bilan tinglang — keyin unga 1 ta savol berasiz.",
        ask: mine ? "❓ Sherigingiz taqdimoti bo'yicha unga <b>1 ta savol</b> bering (nemischa)." : "🎧 <b>" + pn + "</b> sizga savol bermoqda — tinglang, keyin javob berasiz.",
        answer: mine ? "💬 Sherigingiz savoliga <b>javob bering</b>." : "🎧 <b>" + pn + "</b> savolingizga javob bermoqda.",
        danswer: mine ? "💬 Imtihon oluvchining savoliga <b>javob bering</b>." : "🎧 <b>" + pn + "</b> javob bermoqda — tinglang, keyin fikr bildirishingiz mumkin.",
        reply: mine ? "🗣 Sherigingiz fikriga <b>munosabat bildiring</b>: rozimisiz, qarshimisiz, savolingiz bormi? (ixtiyoriy)" : "🎧 <b>" + pn + "</b> sizning fikringizga munosabat bildirmoqda.",
        plan: mine ? "🗣 Sizning navbatingiz: <b>taklif bering</b>, sherigingiz aytganiga javob bering, vazifalarni bo'ling." : "🎧 <b>" + pn + "</b> gapirmoqda — tinglang, keyin siz javob berasiz."
      }[t.kind] || "";
      return '<div class="ai-card jf-turn ' + (mine ? "on" : "") + '"><p>' + tip + '</p>' +
        (mine ? '' : '<div class="jf-wave"><i></i><i></i><i></i><i></i><i></i></div><p style="font-size:13px;color:#8a93a6;text-align:center" id="jf-tl"></p>') + '</div>' +
        (st.teil === 3 ? '<button class="ai-fin" id="jf-fin">' + (st.fin && st.fin[myRole] ? "✅ Siz «rejani tugatdik» dedingiz — sherigingizni kutyapmiz" : "🏁 Rejani tugatdik (ikkalangiz bossangiz Teil 3 tugaydi)") + '</button>' : "");
    }
    function bar(st) {
      var old = document.getElementById("jf-bar"); if (old) old.remove();
      var t = st.turn;
      if (st.step !== "turn" || !t) return;
      var b = document.createElement("div"); b.id = "jf-bar"; b.className = "ai-bar";
      if (t.who === myRole) {
        if (busy) b.innerHTML = '<div class="in"><button class="ai-mic" disabled>⏳ Yuborilmoqda…</button></div>';
        else if (media.rec && media.turn === t.id) b.innerHTML = '<div class="jf-lvw"><b id="jf-lv"></b></div><div class="in"><button class="ai-mic rec" id="jf-mic">⏹ Tugatdim · <span id="jf-tm">0:00</span></button></div>';
        else b.innerHTML = '<div class="in"><button class="ai-mic" id="jf-mic">🎙 Gapirishni boshlash</button></div>' +
          '<p class="jf-sm" id="jf-tl"></p>' + (t.opt ? '<button class="ai-fin" id="jf-sk">➜ O\'tkazib yuborish</button>' : '<button class="ai-fin" id="jf-sk" style="opacity:.6">Javob bera olmayman — o\'tkazish</button>');
      } else {
        b.innerHTML = '<div class="in"><button class="ai-mic" disabled>🎧 ' + esc(R.partner) + ' gapiryapti…</button></div>' +
          (st.teil >= 2 ? '<p class="jf-sm">🎙 Mikrofoningiz ochiq — sherigingiz sizni eshitadi. Gapini to\'ldirsangiz, rozi/qarshi ekaningizni aytsangiz — bu gaplar ham baholanadi.</p>'
                        : '<p class="jf-sm">🔇 Mikrofoningiz yopiq — sherigingizni tinglang.' + (t.kind === "present" ? ' Keyin unga savol berasiz.' : '') + '</p>');
      }
      document.body.appendChild(b);
      var mic = b.querySelector("#jf-mic");
      if (mic) mic.onclick = function () { if (media.rec) recStop(true); else recStart(t); };
      var sk = b.querySelector("#jf-sk");
      if (sk) sk.onclick = function () { if (!t.opt && !confirm("Bu javobni o'tkazib yuborasizmi? Ball kamayadi.")) return; post("/act", { room: R.id, act: "skip", turn: t.id }).then(function (j) { apply(j.room); }, function () {}); };
      var fin = document.getElementById("jf-fin");
      if (fin) fin.onclick = function () { post("/act", { room: R.id, act: "fin" }).then(function (j) { apply(j.room); }, function () {}); };
    }
    function tickUi(st) {
      var now = Date.now() + skew;
      var pt = document.getElementById("jf-pt"); if (pt && st.prepUntil) pt.textContent = "⏱ " + mmss((st.prepUntil - now) / 1000);
      var tl = document.getElementById("jf-tl"); if (tl && st.turn) tl.textContent = "⏱ " + mmss(Math.max(0, st.turn.max - (now - st.turn.since) / 1000)) + " qoldi";
    }

    choice();
    return { stop: stop };
  }

  function css() {
    if (document.getElementById("jf-css")) return;
    var s = document.createElement("style"); s.id = "jf-css";
    s.textContent =
      ".jf-pulse{font-size:46px;animation:jfP 1.4s infinite}@keyframes jfP{50%{transform:scale(1.15)}}" +
      ".jf-teil{font-weight:800;color:#b0185f;font-size:13px;text-transform:uppercase;letter-spacing:.04em;margin:4px 2px 8px}" +
      ".jf-txt{white-space:pre-wrap;font-size:14.5px;line-height:1.5;background:#f7f8fc;border-radius:12px;padding:10px;margin-top:8px;max-height:320px;overflow:auto}" +
      ".jf-turn{border-left:4px solid #c9cfdc}.jf-turn.on{border-left-color:#db2777;background:#fff7fb}" +
      ".jf-wave{display:flex;justify-content:center;gap:5px;height:28px;align-items:center;margin-top:6px}.jf-wave i{width:6px;height:10px;background:#db2777;border-radius:4px;animation:jfW 1s infinite}" +
      ".jf-wave i:nth-child(2){animation-delay:.15s}.jf-wave i:nth-child(3){animation-delay:.3s}.jf-wave i:nth-child(4){animation-delay:.45s}.jf-wave i:nth-child(5){animation-delay:.6s}" +
      "@keyframes jfW{50%{height:26px}}" +
      ".jf-vw{position:relative;background:#111;border-radius:16px;overflow:hidden;margin-bottom:8px;min-height:60px}" +
      ".jf-vw #jf-rv{width:100%;max-height:260px;object-fit:cover;display:block}.jf-vw #jf-lvid{position:absolute;right:8px;bottom:8px;width:90px;height:120px;object-fit:cover;border-radius:10px;border:2px solid #fff}" +
      ".jf-lvw{max-width:560px;margin:0 auto 8px;height:6px;background:#eef1f6;border-radius:6px;overflow:hidden}.jf-lvw b{display:block;height:100%;width:0;background:#db2777;transition:width .1s}" +
      ".jf-sm{text-align:center;font-size:12.5px;color:#8a93a6;margin:6px 0 0}" +
      ".ai-m.jf-p{background:#eef4ff}" +
      ".jf-ov{position:fixed;inset:0;background:rgba(15,20,35,.55);z-index:9999;overflow:auto;padding:16px}.jf-box{max-width:560px;margin:0 auto;background:#f4f6fb;border-radius:18px;padding:14px}" +
      ".jf-res{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;background:#fff;border-radius:14px;padding:12px;margin:8px 0}.jf-res b{flex:1}.jf-res span{font-size:22px;font-weight:900;color:#db2777}.jf-res small{width:100%;color:#5b6577}" +
      ".jf-box h4{margin:10px 0 2px;font-size:13px;color:#b0185f}";
    document.head.appendChild(s);
  }

  window.AIJuft = { start: start };
})();
