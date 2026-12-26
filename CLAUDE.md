# telc B2 site — instructions for Claude

The telc B2 prep site is at `telc/`. Students open it ONLY through the Telegram bot @Shogirtlarim_uchun_bot (Mini App).

## Files
- `telc/index.html` — loader. It checks the Telegram login, then receives the real site from the server. **Do not put the real site here.**
- `telc/app.bin` — the real site (all content and answers), AES-GCM encrypted. The plaintext lives only locally as `telc/app.html` (in .gitignore, never commit it).
- `telc/admin.html` — admin panel (opened in the bot with /panel).
- `telc/*.js`, `telc/h`, `l1`, … — images. They are public, which is fine.
- `tools/pack.mjs` — encrypt/decrypt.

## Changing the site
The key (`TELC_KEY`) is not in this repo. Ask the admin for it and never write it into a file.

```bash
export TELC_KEY=...                  # key from the admin
node tools/pack.mjs unpack           # app.bin -> telc/app.html
# ... edit telc/app.html (one big HTML file: data constants + JS) ...
node tools/pack.mjs pack             # telc/app.html -> app.bin
git add telc/app.bin && git commit -m "..." && git push
```
Changes reach students within about 2–10 minutes (GitHub Pages + server cache). Students then reopen the bot.

## Server
Supabase project `telc-b2` (ref `hveicvjjqiehjxkwqobr`). Its Edge Function `tg`:
- `/webhook` — the bot (/start, /admin CODE, /panel; connects a group automatically when an admin adds the bot to it);
- `/open` — initData check + group membership check, then returns the HTML;
- `/ping` — time tracking, one session per user;
- `/admin` — data for the panel.

Tables: `users`, `visits`, `groups`, `denied`.

## Phone app (PWA) — `telc/ilova.html`
Students install https://timurrakhmonov252.github.io/telc/ilova.html to the home screen (Safari → Share → Add to Home Screen). It opens the same `app.bin` without Telegram, but each phone works only after the teacher approves it.
- `telc/ilova.html` — loader; `telc/ilova.webmanifest`, `telc/ic/*` — icon/manifest.
- Server: Supabase project `yhljeyxcporqienvdjax`, Edge Function `ilova` (`/req`, `/status`, `/open`, `/ping`, `/webhook`, `/setup`), table `app_dev`.
- Each phone makes a non-extractable ECDSA key; every request is signed. Copying the app to another phone doesn't work — a new phone means a new request.
- Approval: student sends `/start app_CODE` to @Timur_B2simulyatsiya_bot → teacher gets ✅/❌ buttons. Approving a new phone closes the student's previous one. The exam bot's webhook points to `ilova/webhook`; everything except these app updates is forwarded unchanged to `imtihon/webhook`. To undo: `ilova/setup` with `what: "restore"`.
- Revoke by hand: `update app_dev set status = 'old' where tg_id = <ID> and status = 'ok';`

## Live "who is online" — `telc/live.js`
A small 👥 button (bottom left) shows who is studying right now and in which section. It is loaded by `telc/index.html` (mode `tg`), `telc/ilova.html` (mode `app`) and `telc/exam.html` (mode `exam`, replaces the exam page's own 👥 button and also shows the current Teil).
- Server: Supabase `yhljeyxcporqienvdjax`, function `ilova`: `/livetg`, `/live`, `/examlive`. Tables `main_live` (platform) and `exam_live` (+ column `teil`); SQL functions `main_live_ping`, `exam_live_ping2`. The teacher is never listed.

## Schreiben (exam bot) — `telc/sw.js`
Added 20.11.2026. telc B2 «Schriftlicher Ausdruck»: a random Beschwerde topic, the student writes the letter (typing or paste), AI corrects and grades it (3 criteria A–D ×3 = max 45; criterion I = D → 0).
- Flow: Gesamte = Lesen → Hören → **Schreiben** → Sprechen; Nur schriftlich = Lesen → Hören → **Schreiben** → result; new mode «4) Nur Schreiben». 60 minutes (auto-submit), student can skip (0/45).
- Scoring (teacher's decision 20.11.2026): Schreiben is part of Schriftlich — Lesen 75 + Hören 75 + Schreiben 45 = **195, pass mark stays 135**. The certificate shows a «Schriftlicher Ausdruck x / 45» row. If an exam has no Schreiben row (section closed / ended before), the old 150 scoring applies.
- Because of that, `sw.js` holds back the Lesen/Hören submit until Schreiben is done; the `imtihon` function then looks up `schreiben_results` (tg_id + exam id = the page's `S.id`) and adds it (`/submit`, `submitMund`, certificate). `exam_results.schreiben` stores the Schreiben points (`total` includes them).
- The `imtihon` function now loads its FINX («⏹ Yakunlash») and LIVE patch code from `telc/xp_finx.txt` and `telc/xp_live.txt` (previously the modules finx.ts / live.ts). Don't delete those files.
- `telc/sw_topics.json` — the 35 topics (from the teacher's PDF, typos fixed). Used by both the page and the server.
- `telc/exam.html` loads `sw.js` only if `schreiben/result` answers OK: the teacher (EXAM_TEACHER_ID) always; everyone else only when `bot_state.schreiben_open = '1'` (opened for students 21.11.2026 18:10 by a one-shot pg_cron job; a red «Schreiben qismi test rejimida ishlayapti!» banner shows on the start page until 22.11.2026 18:10, set in `telc/exam.html`). Open for students: `update bot_state set value = '1' where key = 'schreiben_open';`
- Server: Supabase `yhljeyxcporqienvdjax`, function `schreiben` (`/check`, `/result`, `/devcheck`), table `schreiben_results` (one row per student + exam id). Same Gemini keys/model as Sprechen. Limit 12 letters per student per day.

## Blocking and access reports
- `blocked_users` table (project `yhljeyxcporqienvdjax`): a blocked Telegram ID can't open either bot (checked in the SQL function `device_check`). Add: `insert into blocked_users (tg_id, note) values (<ID>, '...')`.
- "Texnik ishlar" block, both bots: `main_maint` table (same project). The `qurilma` function answers `err: "maint"` for these IDs (both @Shogirtlarim_uchun_bot and @Timur_B2simulyatsiya_bot), and `telc/index.html` / `telc/exam.html` show "🛠 Texnik ishlar ketayotgani sababli vaqtinchalik kirib bo‘lmaydi." Add: `insert into main_maint (tg_id, note) values (<ID>, '...')`; remove: `delete from main_maint where tg_id = <ID>`.
- Refused attempts (not in group / other device / blocked) are logged by `telc/index.html` and `telc/exam.html` to `hisobot/attempt` → table `access_attempts`. Reports (cron_secret): `hisobot/attempts`, `hisobot/nonmembers`.

## 21.11.2026 changes
- Schreiben: copy-paste is now FORBIDDEN in the letter box (`telc/sw.js`): paste/drop/copy/cut/context menu are blocked, and any single input that adds 30+ characters is reverted. `exam.html` loads `sw.js?v=3`.
- Sprechen (exam bot, `telc/ai.js`): when the whole oral exam ends, results go to the server as before (`EX.onDone`), then an «AI tahlili» overlay opens automatically if Mündlich < 45/75 or any Teil < 15/25 — per Teil: why this score (Uzbek summary), errors with corrections, tips, useful phrases, strengths. Everyone else gets a «📋 Sprechen tahlili» button.

## 23.11.2026 changes
- Public simulator buyers (@telcB2_imtihon_bot tariffs via @timur_lehrer_bot) are listed in `exam_quiet` (filled by trigger `lb_quiet_on_pay` on `lb_payments`; removed if the person buys a course package). The `imtihon` function (`isQuiet`) does NOT send their results to the teacher; results are still saved (`exam_results`, `mund_results`) and the student still gets their own result/certificate. Their Lesen 1 results are not added to the teacher's daily Lesen ranking. Re-enable for one person: `delete from exam_quiet where tg_id = <ID>;`
- `zentrale/index.html` (Agent markaz): status colours — green = working, yellow = waiting for approval / important, red = sleeping. New agent «Kuzatuvchi» (table `sim_visitors`, daily report `sim_daily_report()` via pg_cron `sim-kunlik-2100`).

## 23.11.2026 — bot roles
- @timur_lehrer_bot (function `lehrer`) is ONLY for payments: packages, receipts (✅/❌), access, student reminders.
- Every agent message to the teacher goes to @Agent_ofis_bot (token `zentrale_bot_token`): Reels/Stories previews (✅/❌/✏️), "muddati tugadi" (x/e/k buttons), Mini App report, material requests, Instagram posts/reports, failures. `lehrer` sends them with `ztg`; `zentrale` forwards those callbacks and the teacher's agent messages (caption edit, files, /tayyor) to `lehrer/zbot`. The zentrale webhook allows `message` + `callback_query`. Scheduled tasks use `zentrale_bot_token`, never `lehrer_bot_token`.

## 23.11.2026 — «★ Nur Hören» (until 24.11.2026 00:00)
- Members of the lesson groups «noyabr 17:00» and «noyabr 20:00» get a Hören-only exam in @Timur_B2simulyatsiya_bot: Teil 1 + 2 + 3, random tickets each attempt, 20 min, 75 points (shown threshold 45). Unlimited attempts until 00:00; every result goes to the teacher and to the student as a text message (not saved to `exam_results`; `exam_done.kind = 'HX'`).
- `imtihon` function: `hxPage()` adds mode `H` to the exam page; scope `HX` = not in the main group → only this mode; main-group members who are also in these groups get it as an extra mode. `HX_UNTIL` closes it automatically.
- Groups: table `horen_groups` (until = 24.11 00:00). Filled by `/ulash` in the group (@timur_lehrer_bot; BEFORE INSERT trigger `lb_groups_horen` diverts «noyabr 17:00/20:00» away from `lb_groups`) or by the exam bot's webhook (`seen_chats` → trigger `seen_chats_horen`). Membership is checked with the @timur_lehrer_bot token (fallback: exam bot token).
- Individual IDs can be added to `horen_groups` with `chat_id = <tg_id>`: the bot's getChatMember on that private chat returns only that user, so it opens Nur Hören for that one person. Added 23.11 for 6 IDs (the group `/ulash` route did not register).

## 25.11.2026 — «📖 Lesen Teil 3» bir martalik (scope `L3`)
- `imtihon` function: new scope `L3` (`l3Page`, same engine as `L2`): main Lesen 3 tickets 1–39 shuffled (no 1a/3b variants), 10 letters per ticket (A–L or X; no l→i conversion), result `kind = "lesen3"` → image to teacher and student, then access closes. `exam_access_scope_check` now allows `L3`.
- Give: `insert into exam_access (tg_id, scope, once, expires_at) values (<ID>, 'L3', true, now() + interval '7 days');` (if the ID already has a row: `update exam_access set scope='L3', once=true, started_at=null, used_at=null, expires_at=now()+interval '7 days' where tg_id=<ID>;`)

## 26.11.2026 — 🇩🇪 telc B1 Sprechen (AI) — faqat ruxsat berilgan ID lar
- Exam bot, «Nur mündlich»: `telc/ai.js` checks `B1_IDS` (now `5596845456`, `8662699342` — 08.12.2026, 20 kun); for those IDs it loads `telc/ai_b1.js` instead of the B2 Sprechen. Everyone else is unchanged.
- `ai_b1.js`: telc Deutsch B1 format — Teil 1 Einander kennenlernen (15), Teil 2 Über ein Thema sprechen (30, 53 topics from the teacher's PDF «B1 Sprechen 2.teil», text A = student, text B = AI partner), Teil 3 Gemeinsam etwas planen (30, 55 tasks from «Sprechen B1 Teil 3 – TELC mit FARRUX»). Total 75, pass 45. AI scores 5 criteria × 0–5 per Teil (=25), converted ×15/25 and ×30/25.
- Server: Supabase function `sprechen_b1` (`/turn`, `/eval`, `/tts`, `/done`), only for IDs in `bot_state.sprechen_b1_users` (+ teacher). `/done` sends the B1 result to the teacher and the student in Telegram (logged in `ai_turns` with `bot = 'exam_b1'`).
- The student also needs: `exam_access` scope `M` (opens «Nur mündlich» only) and a row in `exam_quiet` (so the `imtihon` function does not send its B2-format Mündlich message).
- Add a student: add the ID to `B1_IDS` in `telc/ai.js` AND `update bot_state set value = value || ', <ID>' where key = 'sprechen_b1_users';` AND `insert into exam_access (tg_id, scope, expires_at) values (<ID>, 'M', now() + interval '30 days');` AND `insert into exam_quiet (tg_id, note) values (<ID>, 'B1 Sprechen');`
- Daily limit (26.11.2026): `sprechen_b1` allows each student 5 full B1 exams per day (each Teil can be started 5 times per Samarkand day; turns/evals/TTS capped accordingly, teacher unlimited). Change: `update bot_state set value = '<N>' where key = 'sprechen_b1_daylimit';`

## 28.11.2026 — TELC_KEY yangilandi, platforma o'z serverimizga ko'chirildi
- `TELC_KEY` almashtirildi (eskisi begona odamda bor edi). `app.bin` va `exam.bin` yangi kalit bilan qayta shifrlandi. Yangi kalit faqat Supabase `yhljeyxcporqienvdjax` → Edge Functions → Secrets → `TELC_KEY` da (bu loyihada `EXAM_KEY` yo'q). Faylga yozmang.
- Eski `telc-b2` loyihasiga (`hveicvjjqiehjxkwqobr`, funksiya `tg`) kirish yo'q va u yerda eski kalit qolgan — u endi `app.bin` ni ocha olmaydi.
- Asosiy bot to'liq o'z loyihamizga ko'chirildi: Supabase `yhljeyxcporqienvdjax` → funksiya `platforma`:
  `/open` (ustoz, guruh a'zolari — `EXAM_GROUP_ID`, `main_access`; `blocked_users` rad etiladi), `/ping` (vaqt/bo'lim/to'g'ri-xato; kick, blok, guruhdan chiqish → sahifa yopiladi),
  `/admin` (`telc/admin.html`: list, user, set, kick, days, day, weeks, week, sendimg; admin = ustoz yoki `main_users.is_admin`),
  `/webhook` (@Shogirtlarim_uchun_bot: /start, /panel; sir `bot_state.main_wh_secret`), `/setup` (cron_secret; `what`: set | info | test).
- Jadvallar: `main_users`, `main_visits`, `main_stats` (kun 21:00 da yopiladi, SQL `main_day()`); SQL: `main_open`, `main_ping`, `main_day_rows`. Eski statistika begona serverda qoldi (ko'chirib bo'lmadi).
- `ochiq` funksiyasi endi zaxira (ishlatilmaydi). `#k=` shaxsiy havolalar va `telc/me.bin` (Behzodning nusxasi) ustozning qarori bilan 28.11.2026 da o'chirildi. Sayt endi begona `hveicvjjqiehjxkwqobr` serveriga umuman murojaat qilmaydi — uni qaytarmang.

## 28.11.2026 — sayt ustozning o'z akkauntiga ko'chirildi
- Repo endi `timurrakhmonov252/timurrakhmonov252.github.io` (ustozniki), sayt: https://timurrakhmonov252.github.io/ . Eski `osonyodlash/osonyodlash.github.io` boshqa odamniki — u yerda faqat yo'naltirish sahifasi qoldirildi, hech narsa qaytarmang va u yerga murojaat qilmang.
- Serverlardagi manzillar yangilandi: `platforma`, `ilova`, `schreiben`, `zentrale`, `simulyator`, `mehnatkash`/`dangasalar` (panel endi `platforma/admin`). `imtihon` manzilni `EXAM_SITE` sirridan oladi (= https://timurrakhmonov252.github.io/telc/).
- `ochiq`, `src`, `devsrc`, `exampack` — o'chirilgan stub'lar.
- Asosiy bot tokeni 28.11.2026 da yangilandi (`bot_state.main_token`), webhook — `platforma/webhook`.

## 28.11.2026 (kechqurun) — kunlik bepul imtihon, exam.bin manzili, tarqatma
- `exam.bin` ichida `ai.js` va `yangi-yil.mp3` hali eski `osonyodlash.github.io` dan yuklanardi → Mündlich hammada «Yuklab bo'lmadi». Yangi manzilga almashtirildi va qayta shifrlandi.
- `imtihon` (v53): 🎁 bepul sinov endi **kuniga 1 marta** (Samarqand kuni), faqat kanal (t.me/timur_lehrer, `FREE_CHANNEL`) obunachilariga; obuna bo'lmagan → `FREESUB` sahifasi. Schreiben/Sprechen — faqat pullik obunada. Kanal a'zoligi @timur_lehrer_bot tokeni bilan tekshiriladi.
- `fn_source` jadvalida `imtihon` (joriy) va `imtihon_prev` (oldingi) manba kodlari saqlanadi: `select body from fn_source where name='imtihon'`. Supabase deploy o'z domenidan import qilmaydi — deploy uchun to'liq kodni yuborish kerak.
- @timur_lehrer_bot ga ulangan 19 kishiga 2 ta xabar yuborildi (bepul imtihon + taklif bonuslari). `tarqat`, `tekshir`, `fnsrc` funksiyalari — o'chirilgan stub'lar.

## 07.12.2026 — 🎤 «Mening Sprechenim» (faqat ustoz uchun)
- `telc/men.html` — ustozning shaxsiy 2 haftalik Sprechen mashq sahifasi: 📅 14 kunlik reja (belgilar localStorage'da), 💬 kunlik iboralar (14×10, kartochka bilan o'zini sinash), 🎯 ish suhbati (o'zini tanishtirish matnlari, ombor/restoran va klinika savollari + namunaviy javoblar, 🎤 javobni AI tekshiradi), 🤖 AI rolli suhbat (10 ta vaziyat: ombor/restoran/klinika suhbati, Anamnez, Oberarzt, Ausländerbehörde, Krankenkasse, tug'ruqxona, uy-joy, smalltalk; har javobdan keyin xatolar tuzatmasi, oxirida baho).
- Kirish: admin panel (`/panel`) → «🎤 Mening Sprechenim» tugmasi. initData `sessionStorage.men_init` orqali o'tadi.
- Server: Supabase `yhljeyxcporqienvdjax`, funksiya `mening` (`/me`, `/chat`, `/check`, `/eval`, `/tts`). Faqat `EXAM_TEACHER_ID` ga ruxsat (boshqalar → `notme`). Gemini kalitlari va modellari Sprechen bilan bir xil; `ai_turns` ga `bot = 'mening'` bilan yoziladi, kuniga 400 so'rov chegarasi.
- 07.12.2026: asosiy platforma menyusida (#drw, «Xatolarim» ostida) **«🎓 Ustoz uchun»** bo'limi — `telc/ustoz.js` (`telc/index.html` yuklaydi). `mening/me` ok qaytarsagina (faqat ustoz) ko'rinadi, bosilsa `men.html` ochiladi; orqaga — `sessionStorage.men_back` (platforma yoki admin panel). `app.bin` o'zgarmagan.

## 08.12.2026 — ✍️ telc B1 Schreiben (AI) — faqat B1 o'quvchilar
- B1 o'quvchilar (`B1_IDS` / `bot_state.sprechen_b1_users`) imtihon botidagi «Nur mündlich» sahifasida (ai_b1.js) tepada «✍️ telc B1 · Schreiben (AI)» kartasini ko'radi → `telc/sw_b1.js` (to'liq ekran oynasi).
- Format: 34 ta shaxsiy xat mavzusi (`telc/sw_b1_topics.json`, ustoz PDF «Themen Schreiben telc B1»), mavzu tasodifiy, 30 daqiqa (avtomatik topshirish), 4 band, ~100+ so'z, copy-paste taqiqlangan. Holat `localStorage.b1sw_state`.
- Server: Supabase funksiya `schreiben_b1` (`/check`, `/result`, `/devcheck`). Ruxsat: `sprechen_b1_users` ro'yxati + `exam_access` muddati tugamagan (ustoz har doim). Baholash: 3 mezon A–D (5/3/1/0 ×3) = 45, I = D → 0. Natija `schreiben_results` ga (`mode='B1'`, `exam_id='b1…'`), ustozga va o'quvchiga Telegramda.
- Kunlik limit: 5 ta xat (`bot_state.schreiben_b1_daylimit`). B2 Schreiben (`schreiben`, `sw.js`) o'zgarmagan.
- Yangi o'quvchi qo'shish B1 Sprechen bilan bir xil (yuqoridagi 4 qadam) — Schreiben avtomatik ochiladi.

## 08.12.2026 — Google Meet xabari (yangi o'quvchilar)
- `kirish` funksiyasi (@timur_lehrer_bot /start → havolalar) havolalardan keyin har bir yangi o'quvchiga `telc/img/google_meet.jpg` rasmini «Google Meet dasturini yuklab oling — shu dasturdan foydalanamiz» xabari va App Store / Google Play tugmalari bilan yuboradi.
- Bitta odamga qo'lda: `kirish/meet` (`{tg_id}`, sarlavha `x-lehrer-key`).

## 09.12.2026 — 👥 Sprechen juftlik rejimi (imtihon boti) — SINOV REJIMIDA
- `telc/ai.js`: imtihon Sprechen boshida (hali hech bir Teil topshirilmagan, B1 emas) `juftlik/hello` so'raladi; ruxsat bo'lsa `telc/juft.js` yuklanadi va «👥 Sherik bilan / 🤖 Yakka» tanlovi chiqadi. Javob 3.5 s da kelmasa yoki ruxsat yo'q — odatdagi yakka rejim (o'zgarishsiz).
- `telc/juft.js`: kutish zali → taklif (✅/❌, 60 s) → xona. Teil 1: navbat bilan Präsentation, sherik 1 savol, javob; Teil 2: bitta tasodifiy mavzu, 5 daq tayyorlanish + «Tayyorman», AI savollarni bittasiga/sherigiga/ikkalasiga beradi, sherik munosabati (ixtiyoriy); Teil 3: navbat bilan reja, AI har 4 gapdan keyin aralashadi, «Rejani tugatdik». Natija: `EX.onDone` (odatdagi natija/sertifikat) + ikkalasining ballari oynasi; ustozga qo'shimcha «👥 Juftlikda Sprechen yakunlandi» xabari.
- Ovoz/video: WebRTC (STUN, signal `juftlik/sig`); ulanmasa «deyarli jonli» — 8 kHz bo'laklar `juftlik/chunk`. Kamera ixtiyoriy (faqat 🟢 jonli aloqada). Mikrofon faqat o'z navbatida yoqiladi.
- Sherik 60 s ko'rinmasa → `status = solo`, qolgan o'quvchi joriy Teil'dan yakka AI (ai.js) bilan davom etadi; tugagan Teil natijalari saqlanadi.
- Server: Supabase funksiya `juftlik` (`/hello /lobby /leave /answer /poll /act /speak /sig /chunk /tts`), jadvallar `juft_lobby`, `juft_rooms` (state jsonb — server boshqaradi), `juft_lines`, `juft_sig`, `juft_audio`, `juft_decl`; SQL `juft_match()`. AI chaqiruvlari `ai_turns` ga `bot = 'juft'`.
- Kimga ochiq: ustoz (`EXAM_TEACHER_ID`) + `bot_state.juft_testers` ("ID, ID"). Hammaga ochish: `update bot_state set value = '1' where key = 'juft_open';` Yopish: `'0'`.
- B1 o'quvchilar (ai_b1.js) uchun juftlik hali yo'q.

## 09.12.2026 — Agent markaz: faqat 3 agent; kanal qo'llanmalari; Sprechen Teil 3 savollari
- Ustozning qarori: Agent markazda faqat **G'oya muallifi** (`goyachi`), **Kassir** (`kassir`), **Ijrochi** (`ijrochi`). `zentrale/index.html` va `zentrale` funksiyasi (AGENT_NAMES) shunga moslandi. O'chirilgan (rejalashtirilgan vazifalar to'xtatilgan, o'chirilmagan): Kontent zavodi (Reels+Stories), Instagram Stories/Reels joylash, Instagram kunlik hisobot; pg_cron `direktor-nazorat`, `direktor-kunlik-2140`, `sim-kunlik-2100` (active=false).
- Kanal (@timur_lehrer) qo'llanmalari: G'oya muallifi har kuni 10:17 da `kanal_goya` ga g'oya yozadi va @Agent_ofis_bot'ga ✅/❌ (`gA:/gR:`) yuboradi → Ijrochi (soatlik vazifa) `tasdiq` g'oyadan PDF yasaydi (shablon `kanal_fayl.shablon.html`, `pdf_builder.py`), `kanal_navbat` ga 15:00 ga qo'yadi va ustozga ko'rsatadi (`kX:` — bekor qilish). Funksiya `kanal`: `/yubor` (pg_cron `kanal_navbat` har daqiqa), `/upload`, `/fayl`, `/preview` (x-lehrer-key), `/tekshir`. Post @timur_lehrer_bot orqali.
- `telc/ai.js`: `T3_IMT` — ustoz yuborgan 42 ta telc B2 Sprechen Teil 3 (Gemeinsam etwas planen) topshirig'i; `addT3(data)` ularni sahifa bergan `data.t3` ga qo'shadi (takrorlarsiz). Asosiy bot mashqi, imtihon boti va juftlik rejimida ishlaydi.

## 09.12.2026 — Lesen 1 biletlar oralig'i + vaqtincha ruxsat almashtirish
- `telc/exam.html`: `L1R` — alohida ID uchun Lesen Teil 1 biletlar oralig'i (`{"ID":[dan,gacha,muddat_ms]}`), sahifadagi `const all=DATA.L1…` va `L15_N` ni shu oraliqqa cheklaydi. Hozir: 7083253975 → 1–30, 7402748118 → 15–30, 8932298395 → 1–15, 6057084350 → 16–30 (16.12.2026 gacha).
- `exam_access_restore` jadvali: to'liq ruxsati bor o'quvchiga vaqtincha bir martalik mashq berish uchun. Asl qator shu yerga saqlanadi, `exam_access` qatori bir martalikka (masalan `L1`) almashtiriladi; o'quvchi topshirgach (BEFORE UPDATE trigger `exam_access_restore_t`, used_at qo'yilganda) yoki muddati o'tsa (pg_cron `exam-access-restore`, soatiga 2 marta) asl ruxsat avtomatik qaytadi.
- `kirish` (v6, 09.12.2026): `sendInvite` havolalardan oldin o'quvchini barcha guruh/kanallarda (lb_groups + EXTRA + @timur_lehrer) qora ro'yxatdan chiqaradi (`unbanChatMember`, only_if_banned); chiqarib bo'lmaganlari ustozga xabarda yoziladi. Bot hali tanimagan ID uchun Telegram `PARTICIPANT_ID_INVALID` beradi — shuning uchun /start bosilganda qayta uriniladi.
- Namuna juftlik imtihoni (09.12.2026): `telc/juft.js` `FORCE` — 1118450941 va 827303031 juftligida Teil 2 = «Trinkgeld», Teil 3 = Straßenfest (15.12.2026 gacha). Ovozlar yozib olinadi: funksiya `juftrec` (faqat `bot_state.juft_rec_ids`), Storage bucket `juft_rec`, jadval `juft_rec`. Video: `juft_lines` (matn) + `juft_rec` (o'quvchi ovozi) + AI ovozi (`sprechen_tts_cache`, kalit = sha256("Charon|"+matn)) + `juft_rooms.state.res` (baholar).
- Juftlik ovozi (09.12.2026 kech): WebRTC faqat STUN bilan — mobil tarmoqlarda (CGNAT) ko'pincha ulanmaydi, «deyarli jonli» zaxira ishlaydi. Zaxira ovoz endi Web Audio emas, `<audio>` element orqali chalinadi (iPhone'da mikrofon ochiqligida Web Audio juda past/quloq dinamigida edi), ovoz kuchaytiriladi; bo'laklar rtc holatidan qat'i nazar har doim yuboriladi (tinglovchi o'zi tanlaydi). Chalinmasa — «🔊 Sherigingiz ovozini yoqish» tugmasi chiqadi.
- Mikrofon tuzatish (09.12.2026 tun): iPhone'da o'quvchi B ning Teil 1–2 yozuvlari butunlay jim (-91 dB) edi — o'chirib-yoqiladigan mic trek Web Audio'ga sukunat berardi. Endi yozish/bo'laklar mic trekning `clone()` nusxasidan olinadi (hech qachon o'chirilmaydi); navbat boshlanib 3 s ichida ovoz sezilmasa `remic()` mikrofonni qayta ochadi (yangi getUserMedia + WebRTC `replaceTrack`).
- Mikrofon qoidasi (09.12.2026, ustoz so'rovi, `juft.js?v=4`): Teil 1 — faqat navbatdagi o'quvchining mikrofoni ochiq (taqdimotda tinglovchiniki yopiq, savol paytida savol beruvchiniki ochiq). Teil 2 va 3 — ikkalasining mikrofoni doim ochiq: navbatda bo'lmagan sherik ham jonli eshitiladi (`talkOn/talkOff/talkSync`, bo'laklar joriy navbat id si bilan `/chunk` ga). Bu gaplar ham BAHOLANADI (`juft.js?v=5`): oddiy VAD bilan yig'ilib, navbat almashganda `juftlik/extra` ga yuboriladi → `juft_lines.kind = "extra"`, transkriptda «Zwischenruf» sifatida baholashga kiradi. Tinglovchiga holat yozuvi chiqadi (🔇 / 🎙).
- Kamera faqat 🟢 to'g'ridan-to'g'ri (WebRTC) aloqada ishlaydi; mobil tarmoqlarda buning uchun TURN server kerak (hozir yo'q).

## 10.12.2026 — ✍️ Schreiben: Beschwerde yoki Informationsbrief (o'quvchi tanlaydi)
- `telc/sw.js` (`exam.html` → `sw.js?v=5`): Schreiben boshida ikki tugma — 📮 Beschwerde / ℹ️ Informationsbrief; mavzu tanlangan turdan tasodifiy (`pickIdx("sw")` / `pickIdx("swi")`), vaqt tanlovdan keyin boshlanadi. E'lon qutisida «Tayyorladi @Timur_Rakhmonov». Copy-paste taqiqi o'zgarmagan.
- `telc/sw_topics.json` (`?v=2`): 35 Beschwerde (typ yo'q) + 8 Informationsbrief (`typ: "info"`, id 101–108; ustoz PDF «1-Beschwerdebrif_Voll_Thema_1», 48–55-betlar). Bewerbung topshiriqlari (45–47-betlar) qo'shilmagan.
- `schreiben` funksiyasi (v5): prompt xat turiga qarab (Informationsbrief = Anfrage/Bitte um Informationen; noto'g'ri tur → I = D), `res.typ`, `topic_title` oldiga «[Info] », ustoz xabarida xat turi.

## 10.12.2026 — juftlik: bir martalik mavzu (ikkinchi juftlik)
- `telc/juft.js`: `FORCE` endi `FORCES` ro'yxati. Ikkinchi yozuv: 953883666 va 8821351482 juftligida Teil 2 = «Alternative Lebensformen» (bankda topilmasa `fb2` — o'zimiz yozgan qisqa matn), Teil 3 = «Infotag Gesundheit»; 11.12.2026 23:59 gacha. Ikkala ID ham `bot_state.juft_testers` va `juft_rec_ids` ga qo'shilgan (ovozlar yoziladi).

## 16.12.2026 — ID 1118450941 uchun belgilangan Sprechen mavzulari (ustoz so'rovi)
- `telc/ai.js`: `FORCE_SOLO` + `forcedTopic()` — imtihon botidagi Sprechen (yakka rejim) da shu ID uchun Teil 2 = «Glücklich ohne Geld», Teil 3 = «Bücher für die Bibliothek» (x40, kutubxona uchun kitob yig'ish); Teil 1 — o'quvchi o'zi tanlaydi. 17.12.2026 23:59 (Samarqand) gacha; boshqa ID larga ta'sir qilmaydi. Teil 2 matni sahifa ma'lumotida topilmasa, ichki zaxira matn ishlatiladi.
- Boshqa ID qo'shish/uzaytirish: `FORCE_SOLO` ga ID yoki `until` qo'shing.

## 23.12.2026 — 🏥 «Қишлоқ» (@oqdaryo_topshiriq_bot, telc'ga aloqasi yo'q)
- `qishloq/index.html` — Oqdaryo topshiriqlar botining Mini App'i: 20 ta poliklinika qishloq ko'rinishida, ichida xodimlar va topshiriq holati (qizil — ochmagan, sariq — ochgan, yashil — bajargan yoki topshiriq yo'q). Sahifada hech qanday ism/telefon yo'q — hammasi Telegram initData tekshirilgandan keyin serverdan keladi. Bu faylga ism, telefon yoki kalit yozmang.
- Server: Supabase `yhljeyxcporqienvdjax`, funksiya `patronaj-app` (bot webhooki + qishloq API). Topshiriq tugmalari va fayllar shu yerda, qolgan xabarlar o'zgarishsiz `patronaj` ga uzatiladi. Topshiriq yuborish: `patronaj-xabar`.
- Webhook: `patronaj-app?job=setup` (yangi), `patronaj?job=setup` (eskisiga qaytarish), ikkalasi ham `x-cron-key` bilan.
- Kimga ochiq: `patronaj_config.app_open` = `admin` | `8` (yoki `8,9`) | `all`.
- 24.12.2026: таътил ва ишдан бўшаш. Функция `patronaj-xodim` (`?app`: list | dam | qayt | chiq; `?job=muddat|check`): мудир ўз ОПи (бошқа мудирлардан ташқари), админ ҳамма ОП. `patronaj_users.status`: `dam` (`dam_gacha` гача, 1 ой) ёки `rejected`; журнал `patronaj_kadr`. Муддати тугаганларни pg_cron `patronaj-tatil-0750` қайтаради. Таътилдагилар саҳнаси фаслга қараб (`SC`, `fasl()`) ўзи алмашади.
- 24.12.2026: ҳамшираларни амалиётчига бириктириш. `qishloq/hamshira.html` + функция `patronaj-birik` (`?app`: list | set | yoq | yoqdel | tayyor; `?job=namuna|send|eslat|svod|check&task=ID`). `patronaj_users.amaliy` = амалиётчининг tg_id си; ботда йўқлар `patronaj_yoq`. Раҳбар очса 12-ОП намунаси, ҳеч нарса сақланмайди.
- 24.12.2026: «📊 Hisobotlar» (функция `patronaj-hisobot`): кун → топшириқ → Excel, ҳафта/ой, юкланган файллар. `patronaj` тугмани ва `h*` callback'ларни унга узатади. Ҳозир фақат раҳбарда; мудир ва катта ҳамширага очиш (фақат ўз ОПи): `insert into patronaj_config values ('hisobot_open','boss')`. Такрорий рўйхатдан ўтган ходимнинг `op` = null (ҳисоботга кирмайди).
- 24.12.2026: «✅ Kim bajardi?» (функция `patronaj-kim`, callback `k*`): кун → топшириқ → ҳолат, ОП бўйича рўйхат, эслатма, кун якуни. «Topshirmaganlar» ва «Tanishmaganlar» ўрнига. `hisobot_open = boss` иккала янги тугмани мудир/катта ҳамширага очади; кейин `patronaj-kim?job=menu&who=boss` уларга янги клавиатурани юборади.
- 24.12.2026: бир кунда бир нечта топшириқ. `patronaj-app` state: `people[].d` = [[id, ҳолат, кечиккан]], `ts` = топшириқлар, `vil[].t` = {id:[жами, бажарган]}. Саҳифада исм ранги умумий (`eva`), нуқталар (`dots`) ҳар бир топшириқ, `F` = танланган топшириқ. Муддат: `patronaj_tasks.due_at` (топшириқ беришда сўралади).
- Текширув: `patronaj_tasks.tekshir='admin'` → ходим топширса `patronaj_ack.topshir_at`, файллар раҳбарга боради, `tq`/`tr` тугмалари: тасдиқласа `done_at`, қайтарса `return_note` ва қайта юклаш.
- 24.12.2026 (эрталаб): патронаж ҳисоботи ва тугмалари фақат `nurse` да. Амалиётчида (`amaliy`) пастки тугма йўқ: `patronaj` → `onAmaliy` ҳар қандай ёзувга ўз топшириғини эслатади. Янги ходимларни оммавий тасдиқлаш: `patronaj-qabul?job=qabul` (салом + бугунги топшириқ), `?job=aloqa&ids=` ботни блоклаганми текширади. `patronaj-tuzat` бир марталик эди.
- 24.12.2026: `patronaj-app` — раҳбар «Қайтариш»да изоҳ ёзади ёки изоҳсиз қайтаради (`tr` → `ti`/`tz`/`tx`; step `q`, узун изоҳ давоми учун `qd` 60 сония). Изоҳ кесилмайди, 4000 белгидан узуни бўлиниб боради (`sendLong`). `?job=nusxa&task=ID&tg=ID` ходимга борган қайтариш хабарининг нусхасини раҳбарга юборади. Бемор ҳақидаги эслатма фақат номида «патронаж» бор топшириқда чиқади.
- Тез-тез керак бўладиган ишлар (`x-cron-key` билан, `net.http_post`): кеч тасдиқланганларга топшириқ `patronaj-xabar?job=late&task=ID&to=nurse|amaliy|head|mudir`; ходимни бошқа ОПга ўтказиш — `patronaj_users.op` ва `patronaj_reports.op`; такрорий рўйхат — эскисига `status='rejected', op=null`.
- Қоида: ходимларга хабар аввал раҳбарга кўрсатилади, у тасдиқлагач юборилади. Функцияни ўзгартиришдан олдин серверда турган охирги кодини олинг (локал нусхалар эски).
- Келишилган кейинги иш: «Ким текширади?» (патронаж → амалиётчи/катта ҳамшира/мудир/раҳбар, босқичма-босқич), ҳар ОПдан тасодифий битта файл, тармоқ режа Excel'ини автоматик текшириш.
- 24.12.2026 (кечқурун): таътил санаси танланади (`patronaj-xodim` `dam` → `g` = охирги кун YYYY-MM-DD, эртадан 1100 кунгача; таътилдагида сана ўзгаради). Саҳифада тез танлов (15 кун … 2 ой) ва календарь (`kadr`, `TEZ`, `sana`). Амалиётчи доим ўз хонасида, ташқарида фақат очмаган патронажлар. Янги функциялар: `patronaj-bildir` (танланганларга хабар), `patronaj-qaytar` (файлни изоҳ билан қайтариш), `patronaj-rol?id=` (амалиётчини патронаж ҳамширага ўтказиш). Такрорий аккаунтни чиқаришдан олдин `patronaj-qabul?job=aloqa&ids=` билан қайси бири ишлаётганини текширинг.
- 24.12.2026: топшириқни қишлоқдан ўчириш — функция `patronaj-yop` (`yop`/`och`, фақат раҳбар, `closed_at`; `daily` ўчирилмайди). Саҳифада `yo()`, `#tyo`, `YO`.
- 24.12.2026: жонли жойлашув — функция `patronaj-joy`. **Бот webhook'и энди шунга келади**, у жойлашув, `j:*` ва /joylashuv ни ўзи бажаради, қолганини `patronaj-app` га узатади (қайтариш: `patronaj-app?job=setup`). Жадваллар `patronaj_joy` (фақат охирги нуқта, ҳар кеча тозаланади), `patronaj_joy_log` (ким кўрди). Фақат розилик берган патронаж, ду–ша 08:00–16:00. Очиш: `patronaj_config.joy_open` = `admin` | `4,5` | `all`, кейин `?job=taklif&op=N` (розилик сўрови), `?job=ertalab` (ҳали cron йўқ).
- 24.12.2026 (тун): жойлашув изи — жадвал `patronaj_joy_iz` (охирги 3 соат кўринади, ҳар кеча тозаланади; `patronaj_joy.iz` фақат охирги из нуқтаси), харита `qishloq/xarita.html?k=ID` (Leaflet `qishloq/leaflet/`, OSM), карточкада iframe. Узоқ тўхтаган жойлар саҳифада ҳисобланади (`toxtash`: 100 м ичида 20 дақиқадан кўп). Розилик матнида 3 соатлик йўл ва тўхташлар ёзилган, қамров ўзгарса матн ҳам ўзгарсин.
- 25.12.2026: 9 та янги лавозим (`patronaj_users.role`): `oila`, `ped`, `gin` (шифокорлар) ва `ekg`, `kst`, `muol`, `eml`, `ster`, `doya` (ҳамширалар). Лавозим номлари ҳар функцияда алоҳида `POS` да, саҳифада `RN`/`ORD` да. Бинода ўз хонасида чизилади (`role:'x'`, хоналар `XR`, жиҳоз `JIH`, ҳар хонада 2 киши, бино `XD` га узаяди). Қаватлар тартиби (раҳбар қарори): мудир + катта ҳамшира → гинеколог (чап) + педиатр (ўнг) → фақат оила шифокорлари → бошқа ҳамширалар → амалиётчилар → энг пастда патронажлар; гинеколог ва педиатр хонаси ходимсиз ҳам фақат 1–6-ОПда туради (қолган ОПлар 1-тип, уларда тор мутахассис йўқ), оила шифокори хонаси ҳамма ОПда («Ходим йўқ»); бошқа ҳамма хона фақат ходим қўшилса очилади (хона тоқ қолса ёнига «Кўрик хонаси»/«Кутиш зали» чизилади, топшириғини очган ходимлар у ерга ўтиб юради: `XQ`); `XR` да йўқ лавозим умумий «Ходимлар» хонасида чиқади.
- 25.12.2026: янги ходимни раҳбар ҳам, ўз ОП мудири ҳам қабул қилади (мудирни фақат раҳбар): `patronaj` → `qabulQila`, `sorovlar` (хабар рақамлари `draft.q` да), кутаётганлар «👥 Ro‘yxatdagilar» остида чиқади.
- 25.12.2026: мудир ўз ОПидаги фақат 6 та ҳамшира лавозимига топшириқ беради (`patronaj-topshiriq`, `HAMSH`): `patronaj_tasks.op`, `kim`, `kimga_tg`. Дарров кетади, нусхаси раҳбарга боради. Раҳбар исталган вақтда бекор қилади (`tb`/`tv`, `bekor_at`), рўйхати «📋 Mudir topshiriqlari» (`tl:0`).
- 25.12.2026: `pedh` (педиатр ҳамшираси) ҳам қўшилди, мудир топшириқ бера олади. Янги лавозим энди базадан: `patronaj_config.lavozim` = `[{k, lot, kir, belgi, g: hamsh|shif}]` (`k` фақат кичик лотин ҳарф; `hamsh` = мудир топшириқ бера олади). `patronaj`, `patronaj-topshiriq`, `patronaj-xabar`, `patronaj-kim` уни ўқийди (`lavozimlar()`); саҳифада `RN`/`ORD` га қўлда қўшинг.
- 25.12.2026: аватар жинси `patronaj_users.ayol` дан олинади. Уни база ўзи тўлдиради: SQL `patronaj_jins(исм)` + trigger `patronaj_jins_t` (фамилия «-ов/-ев» ёки «-ович/ўғли» → эркак, «-ова/-ева/қизи/-вна» → аёл, аниқ бўлмаса null = аёл чизилади). Қўлда тузатиш: `update patronaj_users set ayol = false where tg_id = <ID>` (исм ўзгармаса сақланиб қолади).
- 25.12.2026: саҳифа тепасида, соат тагида муаллиф ёзуви (`#avt`) — раҳбар ўзи сўраган, ўчирманг. «Исм ёзманг» қоидаси ходимларга тегишли.
- 25.12.2026: топшириққа Word/Excel файл бириктириш: `patronaj-rasm?task=ID&fayl=nom.docx` (POST, файл; олдин `patronaj_config.rasm_sha` = `ID:sha256`), кейин `patronaj-xabar?job=send`. Файл билан борадиган матн 1024 белгидан ошмасин.
- 25.12.2026: раҳбарнинг ўзига тайёр файл юбориш: `patronaj-rasm?task=0&fayl=nom.xlsx&izoh=matn` (калит `0:sha256`).
- 25.12.2026 (14:05): GPS янги тартиб. Розилик `patronaj_joy.oy_at` (`oy_usul`: `bot` ёки раҳбар телефонда олган рухсат): 08:00–16:00 даги йўл 1 ой сақланади ва исталган вақт кўрилади; `oy_at` йўқда эски тартиб (3 соат, ҳар кеча ўчади). Янги жадвал `patronaj_joy_seans` (ёқилди/тугади/ўчирилди), тозалаш SQL `patronaj_joy_tozala()` (cron 00:10). Харитада кун танланади (`xarita.html?k=ID&kun=YYYY-MM-DD`), кунлик жадвал `qishloq/nazorat.html` (`patronaj-joy?app` act `naz`; мудир ва катта ҳамшира фақат ўз ОПи). Розилик матни ўзгарса ёки сақлаш муддати/қамрови кенгайса, қайта розилик олинади. Текшириш: `patronaj-joy?job=tekshir&v=АДМИН&op=N|k=ID`.
- 25.12.2026: GPS сўровини тасдиқламаганлар рўйхати (Excel) ҳар ОПнинг мудири ва катта ҳамширасига: функция `patronaj-gpsr` (`?job=namuna&op=N` фақат раҳбарга; `?job=send&task=ID`, `patronaj_tasks` да янги қатор керак, `kimga` бўш, `kind=info`).
- 25.12.2026: такрорий рўйхатдан ўтиш. `patronaj` → `oxshash`/`kalit`: янги сўровнинг фамилия-исми (кирилл/лотин фарқсиз) ёки рақами рўйхатдаги билан бир хил бўлса, раҳбар ва мудирга «⚠️ SHUBHALI SO‘ROV» боради, рухсатни улар беради. Оммавий тасдиқлашдан (`patronaj-qabul?job=qabul`) олдин ҳам такрорийларни текширинг. `nazorat.html` да «Ёққанлар» ва «Ҳозир ёниқ» саралаши бор.
- 25.12.2026: телефон GPSни энди ёққанда бемаъни нуқта (0,0 атрофи, океан) юборади. Ўзбекистондан ташқаридаги нуқталар базада ушланади: SQL `patronaj_joy_togri` + trigger `patronaj_joy_t`, `patronaj_joy_iz_t` (раҳбар чет элдан синаса ҳам сақланмайди). Харитада якка сакрашлар `toza()` да ташланади.
- 25.12.2026: кунлик 18:00 ҳисобот (`patronaj-kech`) энди раҳбар берган жадвал шаклида: битта варақ, ОП бўйича гуруҳ, жами; Excel'ни функциянинг ўзи ясайди (exceljs). Кириллча исмлар лотинчага ўгирилади (`lat`), бир телефондаги икки аккаунтдан охиргиси олинади (`tanla`). `?kun=YYYY-MM-DD` бошқа кун, `?fayl` матнсиз, `?check` юбормасдан текшириш. «📊 Hisobotlar» тугмаси (`patronaj-hisobot`) онлайн патронаж учун кун ва давр Excel'ини ҳам шу функциядан олади (`?chat=ID&op=N`, давр: `?dan=&gacha=` — «Jami», «Hamshiralar» ва 7 кунгача ҳар кун варағи); бошқа топшириқлар Excel'и эскича. Топширмаганлар рўйхати фақат «✅ Kim bajardi?» да (раҳбар қарори).
- 25.12.2026 (кечқурун): 🏛 бошқарув ходимлари. /start энди аввал «🏛 Boshqaruv» / «🏥 Poliklinika xodimi» сўрайди (step `tur`). `patronaj_users.role='boshq'`, `op` = null, `lavozim` (номи, кириллча: «Етакчи мутахассис»), `huquq` (`kor` — ҳамма ОПни кўриш ва «Kim bajardi?», `top` — ҳаммага топшириқ бериш). Лавозим ва рухсатни раҳбар айтади: `patronaj?job=boshq` body `{id, lavozim, huquq}` (олдиндан берилса, рўйхатдан ўтгач ўзи тасдиқланади; кутаётган бўлса дарров тасдиқлайди; қайта чақирилса янгилайди; `{id, chiq:true}` чиқаради). Янги рухсат тури: `patronaj` → `HUQ`. Унинг топшириғи `patronaj_tasks.boshq=true`, `kim`; нусхаси раҳбарга боради, раҳбар «📋 Mudir topshiriqlari» дан бекор қилади. GPS, таътил, ходим қабул қилиш, қайтариш, Excel ҳисобот унда йўқ. Саҳифада `D.hamma`. Аватари ҳали йўқ: раҳбар кейин сўраса, лавозими тепада, исми остида.
- 25.12.2026 (тун): поликлиникалар жойи — жадвал `patronaj_op_joy` (op, lat, lon, kim). Катта ҳамшира (ёки мудир) ботга оддий геопозиция юборади → `patronaj-joy` `opJoy` тасдиқ сўрайди (`j:op:lat:lon`), сақлангач раҳбарга хабар ва «🗑 Нотўғри, ўчириш» (`j:opx:N`) боради. Харитада ҳамма ОП «🏥 N-ОП» белгиси билан чиқади; ўз ОПидан 150 м ичидаги тўхташ (`OPR`) яшил, «ўз поликлиникасида» деб ёзилади. Харитада «🕐 Вақт танлаш» (`w=='o'`, `OR`): 08:00–16:00 ичида исталган оралиқ, 15 дақиқа қадам, ўтган кунларда ҳам; фақат `oy_at` борларда.
- 26.12.2026: GPS фақат душанба–жума, 08:00–16:00 (раҳбар қарори; шанба олиб ташланди): `patronaj-joy` `ish`, cron `patronaj-joy-ertalab` 1–5, назорат саҳифаси дам олиш кунида охирги иш кунини очади. `patronaj-gpsr` энди фақат катта ҳамширага (`?job=send&task=ID`); рухсат бермаган ҳамшираларнинг ўзига савол `?job=eslat` (кунига бир марта), `?job=check` сонини кўрсатади, `?job=namuna&op=N` иккала матнни раҳбарга юборади.
- 26.12.2026: онлайн патронаж ҳар куни, шанба-якшанба ҳам, 08:00 да (`patronaj-kunlik-0800`, кеч қўшилганларга 08:08, 18:00 ҳисобот ҳам ҳар куни; `patronaj-app` да `work = true`). Фақат 26.12.2026 да 09:30 (SQL `patronaj_kunlik` ичида шарт). GPS эслатмасида (`patronaj-gpsr?job=eslat`) сақлаш муддати ва ким кўриши ёзилмайди (раҳбар қарори), шунинг учун у фақат тўлиқ шартларни олганларга (`taklif2_at` бор) боради; олмаганларга `patronaj-joy?job=taklif`.
- 26.12.2026 (13:50, юқоридагини бекор қилади): шанба, якшанба ва байрамлар дам. SQL `patronaj_dam_kuni(date)` (ҳафта куни ёки `patronaj_bayram` жадвали); `patronaj_kunlik` ва `patronaj-joy-ertalab` cron шу кунларда ҳеч нарса юбормайди. 18:00 ҳисобот (`patronaj-kech`) ҳали ҳар куни.
- 26.12.2026: қишлоқда дам олиш режими. Функция `patronaj-dam` (`?app`: `holat` | `navb` {k,kun,on} | `bay` {kun,nom,on}; `?job=sinov` body {uid,act,…} `x-cron-key` билан), жадваллар `patronaj_navbat` (tg_id, kun, op), `patronaj_bayram` (kun, nom, bayram). Саҳифада `Z` = жавоби, `D.rest`/`RS()` = дам олиш куни, `drawRest` = поликлиника ичи. Поликлиникада фақат навбатчи (`p.nv`) ва шу куни берилган топшириқни ҳали бажармаганлар (`p.navb`, «ШОШИЛИНЧ ИШ»); қолганлар қор ўйнайди, ўчоқда ёки уйида. Раҳбар қарори: аёллар фақат аёллар билан, эркаклар фақат эркаклар билан ўйнайди; саҳналар устида ёзув йўқ. Навбатчини раҳбар ҳамма ОПга, мудир фақат ўзиникига қўяди; байрамни фақат раҳбар қўшади. Навбатчига хабар юборилмайди. Ўчоқ (`oshS`) фақат эркак ходими бор ОПда поликлиника олдида туради (йўқ бўлса чизилмайди, эркак ходим қўшилса ўзи чиқади; раҳбар қарори); навбатчи бўлса ўчоқ пастга, алоҳида қаторга тушади. Навбатчи бўлмаган ҳамма эркак ходим ўчоқда, исми билан (уйда ва қор ўйинида эмас; 4 тадан кўп бўлса яна битта ўчоқ).
- 26.12.2026 (15:05): дам олиш куни (`patronaj_dam_kuni`) топшириқ берилмайди (раҳбар қарори): мудир, бошқарув ва кейин қўшиладиган ҳар қандай раҳбарга ёпиқ, фақат `patronaj_config.dam_ruxsat` даги tg_id лар (вергул билан) бера олади. `patronaj-topshiriq` → `damYopiq` (тугмага жавоб), базада trigger `patronaj_dam_topshiriq_t` (`patronaj_tasks`, `kim` бор қатор яратиш ва юбориш) ва `patronaj_dam_eslatma_t` (`patronaj_ack.nudged_at`: эски топшириқларга эслатма кетмайди).
