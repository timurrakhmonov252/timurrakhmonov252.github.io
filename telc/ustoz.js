// «🎓 Ustoz uchun» — asosiy platforma menyusiga (#drw) faqat ustozga ko'rinadigan bo'lim qo'shadi (07.12.2026).
// telc/index.html yuklaydi (window.__USTOZ = {initData}). Kim ustoz ekanini server hal qiladi: mening/me faqat EXAM_TEACHER_ID ga ok qaytaradi.
// Bosilganda telc/men.html («Mening Sprechenim») ochiladi. app.bin ga tegilmaydi.
(function () {
  var I = window.__USTOZ || {};
  if (!I.initData) return;
  var MEN = "https://yhljeyxcporqienvdjax.supabase.co/functions/v1/mening";
  var ok = false;

  function go() {
    try {
      sessionStorage.setItem("men_init", I.initData);
      sessionStorage.setItem("men_back", "index.html");
    } catch (e) {}
    location.href = "men.html";
  }

  function add() {
    if (!ok) return;
    var drw = document.getElementById("drw");
    if (!drw || drw.querySelector("#__ustoz")) return;
    var items = [].slice.call(drw.querySelectorAll(".dg"));
    if (!items.length) return;
    var src = items.filter(function (x) { return /Xatolarim/.test(x.textContent); })[0] || items[items.length - 1];
    var c = src.cloneNode(true);
    c.id = "__ustoz";
    c.classList.remove("on");
    // nusxadan inline hodisalar va ma'lumot atributlarini olib tashlash (asl bo'lim ochilib ketmasin)
    [c].concat([].slice.call(c.querySelectorAll("*"))).forEach(function (e) {
      [].slice.call(e.attributes || []).forEach(function (a) {
        if (/^on/i.test(a.name) || /^data-/i.test(a.name) || a.name === "href") e.removeAttribute(a.name);
      });
    });
    var sp = c.querySelector("span");
    if (sp) sp.textContent = "Ustoz uchun";
    // ikonka: yozuvdan boshqa birinchi element
    var ic = [].slice.call(c.children).filter(function (e) { return e !== sp && !e.contains(sp); })[0];
    if (ic) {
      ic.textContent = "🎓";
      ic.style.background = "linear-gradient(135deg,#f5b400,#e07b00)";
    }
    c.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); go(); }, true);
    src.parentNode.insertBefore(c, src.nextSibling);
  }

  fetch(MEN + "/me", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: I.initData }) })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j || !j.ok) return;
      ok = true;
      add();
      // menyu qayta chizilsa — qayta qo'shiladi
      try { new MutationObserver(function () { add(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    })
    .catch(function () {});
})();
