/* Rebook Buddy Pro: optional one-time unlock via native StoreKit 2 (Capacitor plugin StoreKitPaywall).
 * The whole original Rebook Buddy app stays free. Pro only adds optional extras. */
(function () {
  "use strict";
  var PRODUCT_ID = "com.rebookbuddy.app.pro";
  var FALLBACK_PRICE = "$3.99";
  var KEY = "rebookBuddy.pro.unlocked";
  var CODE_KEY = "rebookBuddy.pro.code";
  var Cap = window.Capacitor;
  var native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.getPlatform() === "ios");
  var SK = native && Cap.registerPlugin ? Cap.registerPlugin("StoreKitPaywall") : null;
  var price = FALLBACK_PRICE;
  var lastFocus = null;
  var $ = function (id) { return document.getElementById(id); };
  var state = function () { return (window.__rb && window.__rb.state) || null; };

  function unlocked() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function setUnlocked(v) {
    try { if (v) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) {}
    renderPro();
  }
  function status(msg) { var s = $("pwStatus"); if (s) s.textContent = msg || ""; }
  function setPrice(p) {
    price = p || FALLBACK_PRICE;
    if ($("pwPrice")) $("pwPrice").textContent = price;
    if ($("pwBuyPrice")) $("pwBuyPrice").textContent = price;
  }
  async function refreshProduct() {
    if (!SK) return;
    try { var p = await SK.getProduct({ productId: PRODUCT_ID }); if (p && p.displayPrice) setPrice(p.displayPrice); } catch (e) {}
  }
  async function refreshEntitlement() {
    if (!SK) return;
    try { var r = await SK.checkEntitlement({ productId: PRODUCT_ID }); if (r && typeof r.unlocked === "boolean" && r.unlocked !== unlocked()) setUnlocked(r.unlocked); } catch (e) {}
  }
  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll('button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])')).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function setBackgroundInert(on) {
    ["main", "tabbar"].forEach(function (id) { var el = $(id); if (el) { if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert"); } });
    var tb = document.querySelector(".topbar"); if (tb) { if (on) tb.setAttribute("inert", ""); else tb.removeAttribute("inert"); }
  }
  function open(trigger) {
    lastFocus = trigger || document.activeElement;
    var st = $("settings"); if (st && st.open) st.close();
    var ov = $("paywall");
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    setBackgroundInert(true);
    var u = unlocked();
    status(u ? "Rebook Buddy Pro is already unlocked. Thank you!" : "");
    $("pwBuy").hidden = u;
    refreshProduct();
    setTimeout(function () { $("pwClose").focus(); }, 30);
  }
  function close() {
    var ov = $("paywall");
    if (ov.hidden) return;
    ov.hidden = true;
    document.body.style.overflow = "";
    setBackgroundInert(false);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
    else $("btnSettings").focus();
  }
  async function buy() {
    if (unlocked()) { status("Rebook Buddy Pro is already unlocked. Thank you!"); return; }
    if (!SK) { status("Purchases are completed in the Rebook Buddy iPhone and iPad app through the App Store. Every Rebook Buddy tool stays free here."); return; }
    status("Contacting the App Store.");
    $("pwBuy").disabled = true;
    try {
      var r = await SK.purchase({ productId: PRODUCT_ID });
      if (r && r.unlocked) { setUnlocked(true); status("Thank you. Rebook Buddy Pro is unlocked."); $("pwBuy").hidden = true; }
      else if (r && r.status === "pending") status("The purchase is pending approval. Pro unlocks when it is approved.");
      else status("Purchase cancelled. Nothing was charged.");
    } catch (e) {
      status("The purchase could not be completed. " + ((e && e.message) || "Please try again."));
    } finally { $("pwBuy").disabled = false; }
  }
  async function restore() {
    if (!SK) { status("Restore Purchases is available in the Rebook Buddy iPhone and iPad app."); return; }
    status("Restoring purchases.");
    try {
      var r = await SK.restore({ productId: PRODUCT_ID });
      if (r && r.unlocked) { setUnlocked(true); status("Purchases restored. Rebook Buddy Pro is unlocked."); $("pwBuy").hidden = true; }
      else status("No previous Rebook Buddy Pro purchase was found for this Apple Account.");
    } catch (e) { status("Restore could not be completed. " + ((e && e.message) || "Please try again.")); }
  }

  /* ---------- Pro extras ---------- */
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmtT = function (iso) { try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
  function extraScripts() {
    var S = state() || { flight: {} }, f = S.flight || {};
    var code = ""; try { code = localStorage.getItem(CODE_KEY) || ""; } catch (e) {}
    return [
      { id: "pro-super", t: "Ask for a supervisor", s: "I understand you are doing your best. Could I please speak with a supervisor or a rebooking specialist? I want to make sure every option to get me to " + (f.to || "my destination") + " has been checked." },
      { id: "pro-bags", t: "Checked bags", s: "My bags were checked on " + (f.number || "my cancelled flight") + ". Will they be moved automatically to my new flight, and where do I pick them up if I have to stay overnight?" },
      { id: "pro-access", t: "Accessibility help", s: "I need accessibility assistance" + (code ? "" : "") + ". Can you note that on my new booking and arrange help at the gate and during any connection?" },
      { id: "pro-costs", t: "Expenses to keep", s: "If I have to pay for a meal, a hotel or a ride because of this cancellation, can you tell me what the airline will reimburse and how I should submit my receipts?" }
    ];
  }
  var speakingId = null;
  function sayExtra(id, btn) {
    if (!window.speechSynthesis) return;
    if (speakingId === id) { speechSynthesis.cancel(); speakingId = null; btn.textContent = "Read aloud"; btn.setAttribute("aria-pressed", "false"); return; }
    speechSynthesis.cancel();
    document.querySelectorAll("[data-prosay]").forEach(function (b) { b.textContent = "Read aloud"; b.setAttribute("aria-pressed", "false"); });
    var sc = extraScripts().find(function (x) { return x.id === id; }); if (!sc) return;
    speakingId = id; btn.textContent = "Stop reading"; btn.setAttribute("aria-pressed", "true");
    var u = new SpeechSynthesisUtterance(sc.s); u.rate = 0.95;
    u.onend = function () { if (speakingId === id) { speakingId = null; btn.textContent = "Read aloud"; btn.setAttribute("aria-pressed", "false"); } };
    speechSynthesis.speak(u);
  }
  function copyText(text, msgEl) {
    var done = function () { if (msgEl) msgEl.textContent = "Copied."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(); }); else fallback();
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }
  }
  function summary() {
    var S = state(); if (!S) return "Rebook Buddy trip summary";
    var f = S.flight || {}, L = S.line || {};
    var lines = ["Rebook Buddy trip summary"];
    lines.push("Flight: " + (f.airline || "Airline") + " " + (f.number || "") + " " + (f.from || "") + " to " + (f.to || "") + (f.date ? ", " + f.date : "") + (f.status === "cancelled" ? " (cancelled)" : ""));
    if (L.total) { var ahead = Math.max(0, L.pos - 1 - L.served); lines.push("Rebooking line: #" + Math.max(1, L.pos - L.served) + " of " + L.total + ", " + ahead + " ahead."); }
    var names = { flight: "Next flight", hotel: "Hotel", voucher: "Vouchers and rights", notify: "Told someone", calendar: "Calendar and alarm" };
    var done = Object.keys(names).filter(function (k) { return S.done && S.done[k]; }).map(function (k) { return names[k]; });
    lines.push("Checklist done: " + (done.length ? done.join(", ") : "none yet") + " (" + done.length + " of 5).");
    if (S.pick) lines.push("New flight picked: " + S.pick.airline + " " + S.pick.number + ", leaves " + fmtT(S.pick.depart) + ", arrives " + fmtT(S.pick.arrive) + ".");
    var code = ""; try { code = localStorage.getItem(CODE_KEY) || ""; } catch (e) {}
    if (code) lines.push("Confirmation code: " + code);
    return lines.join("\n");
  }
  function renderScripts() {
    var box = $("scripts"); if (!box) return;
    var old = $("proScripts"); if (old) old.remove();
    if (!unlocked()) return;
    var wrap = document.createElement("div"); wrap.id = "proScripts"; wrap.className = "scripts pro-scripts";
    wrap.setAttribute("role", "group"); wrap.setAttribute("aria-labelledby", "proScriptsTitle");
    wrap.innerHTML = '<h2 class="sec-h" id="proScriptsTitle">Pro scripts</h2>' + extraScripts().map(function (x) {
      return '<div class="script"><h3>' + esc(x.t) + '</h3><p>' + esc(x.s) + '</p><div class="btn-row"><button type="button" class="btn ghost" data-prosay="' + x.id + '" aria-pressed="false" aria-label="Read aloud: ' + esc(x.t) + '">Read aloud</button><button type="button" class="btn ghost" data-procopy="' + x.id + '" aria-label="Copy: ' + esc(x.t) + '">Copy</button></div></div>';
    }).join("");
    box.parentNode.insertBefore(wrap, box.nextSibling);
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.prosay) sayExtra(b.dataset.prosay, b);
      if (b.dataset.procopy) { var sc = extraScripts().find(function (x) { return x.id === b.dataset.procopy; }); if (sc) copyText(sc.s, null); b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); }
    });
  }
  function buildTools() {
    var main = $("main");
    var sec = document.createElement("section");
    sec.className = "card pro-tools"; sec.id = "proTools"; sec.setAttribute("aria-labelledby", "proToolsTitle"); sec.hidden = true;
    sec.innerHTML = '<h2 id="proToolsTitle">Pro tools</h2>' +
      '<div class="field"><label for="proCode">Confirmation code (saved only on this phone)</label><input id="proCode" autocomplete="off" maxlength="12" autocapitalize="characters" spellcheck="false"></div>' +
      '<h3 id="proSumTitle">Trip summary</h3><pre class="pro-summary" id="proSummary" aria-labelledby="proSumTitle" tabindex="0"></pre>' +
      '<div class="btn-row"><button type="button" class="btn" id="proShare">Share trip summary</button><button type="button" class="btn ghost" id="proCopySum">Copy trip summary</button></div>' +
      '<p class="small" id="proMsg" role="status" aria-live="polite"></p>';
    main.appendChild(sec);
    $("proCode").addEventListener("input", function (e) { try { localStorage.setItem(CODE_KEY, e.target.value.trim().toUpperCase()); } catch (x) {} $("proSummary").textContent = summary(); renderScripts(); });
    $("proCopySum").addEventListener("click", function () { copyText(summary(), $("proMsg")); });
    $("proShare").addEventListener("click", function () {
      var t = summary();
      if (navigator.share) navigator.share({ title: "Rebook Buddy trip summary", text: t }).catch(function () {});
      else copyText(t, $("proMsg"));
    });
  }
  function renderPro() {
    var u = unlocked();
    var tools = $("proTools");
    if (tools) {
      var view = state() ? state().view : "setup";
      tools.hidden = !(u && (view === "line" || view === "rescue"));
      if (!tools.hidden) {
        var code = ""; try { code = localStorage.getItem(CODE_KEY) || ""; } catch (e) {}
        if (document.activeElement !== $("proCode")) $("proCode").value = code;
        $("proSummary").textContent = summary();
      }
    }
    var btn = $("btnPro");
    if (btn) btn.textContent = u ? "Open Pro tools" : "See Rebook Buddy Pro";
    var txt = $("proBoxText");
    if (txt && u) txt.textContent = "Rebook Buddy Pro is unlocked. Your extra call scripts are on the Call tab, and your trip summary and confirmation-code note appear on the Line and Checklist tabs.";
    renderScripts();
  }

  function init() {
    buildTools();
    $("pwClose").addEventListener("click", close);
    $("pwBuy").addEventListener("click", buy);
    $("pwRestore").addEventListener("click", restore);
    $("paywall").addEventListener("click", function (e) { if (e.target === $("paywall")) close(); });
    $("btnPro").addEventListener("click", function (e) {
      if (unlocked()) { $("settings").close(); var t = $("proTools"); var S = state(); if (S && S.view !== "line" && S.view !== "rescue") document.querySelector('#tabbar button[data-view="line"]').click(); renderPro(); t.hidden = false; t.scrollIntoView({ block: "start" }); $("proToolsTitle").setAttribute("tabindex", "-1"); $("proToolsTitle").focus(); }
      else open(e.currentTarget);
    });
    document.addEventListener("keydown", function (e) {
      var ov = $("paywall");
      if (ov.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Tab") {
        var f = focusables(ov.querySelector(".paywall"));
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Re-render extras after the original app changes views or content.
    document.addEventListener("click", function () { setTimeout(renderPro, 0); });
    document.addEventListener("submit", function () { setTimeout(renderPro, 0); });
    if (SK && SK.addListener) SK.addListener("entitlementChanged", function (d) { if (d && d.productId === PRODUCT_ID) setUnlocked(!!d.unlocked); });
    refreshEntitlement();
    renderPro();
    if (new URLSearchParams(location.search).has("paywall")) setTimeout(function () { open(null); }, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.RBPro = { productId: PRODUCT_ID, isUnlocked: unlocked, open: open, close: close };
})();
