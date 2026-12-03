/* landing.js — THE one copy of the event pages' tracking and sign-up form code (4.11.2026).
 *
 * Until 4.11.2026 this code was pasted into every template (6 copies of the tracking block, 2 of the form
 * handler) and from there into every built page. Every page now loads this file:
 *   <script src="/_assets/shared/landing.js?v={{LANDING_JS_V}}"></script>   (build.py fills the version)
 * and a landing page starts its form with  joinWebForm('st-join-web-form-<FORM_ID>', '<share page>').
 *
 * What it sends (read daily by lauren-agent-hub-data scripts/landing_funnel.py → /experiments/):
 *   signup_form_seen       the sign-up form came into view (40% of it on screen)
 *   signup_form_tap        the FIRST interaction with the form, param via = focusin|click|input|change|submit.
 *                          4.11.2026: it was focusin only, and Meta's in-app browser fills the phone by autofill
 *                          without focusing the field, and on an iPhone a button tap focuses nothing — so on
 *                          Meta paid traffic more women "signed up" than "tapped" (Tucson 118%), while on
 *                          direct traffic tapped→signed was 56–93%. Not touchstart/pointerdown: a finger that
 *                          starts a scroll on the form is not a tap.
 *   signup_done            a NEW sign-up, ONCE per page (GA4 enhanced measurement sends its own form_submit
 *                          on every submit — 29.10.2026).
 *   signup_double_submit   a second submit while the first was still on its way — blocked. 4.11.2026: the
 *                          button had no lock; Tucson GA4 counted 646 new sign-ups 30.10–4.11 while the
 *                          SimpleTexting list grew by 485 (no TikTok there). Two requests both answered 200.
 *   signup_error_<kind>    the form refused her (15.11.2026) — kind = phone (not 10 digits, stopped before sending) |
 *                          server (SimpleTexting said no) | network (no answer) | terms (the box was unticked).
 *                          Until 15.11.2026 a refusal left no trace anywhere: 14–17% of the women who touched the
 *                          form never finished, and nothing said how many of them were turned away by an error.
 *   SMS engine (3.12.2026, SPEC-sms-engine.md step 6 — Lauren: "גם וגם"): AFTER SimpleTexting accepted a sign-up
 *                          (new or already on the list), the same sign-up goes to the new engine with the evidence of
 *                          consent — the box's wording as she saw it, the page, the language, whether the box was
 *                          ticked by her. navigator.sendBeacon: no wait, no answer, no effect on her page; SimpleTexting
 *                          stays where she is subscribed until the number moves. The engine sends her nothing.
 * Meta gets Lead only for a NEW sign-up, once; a woman already on the list gets AlreadySubscribed (28.10.2026).
 * TikTok gets SubmitForm on the same rule.
 *
 * Page test (lpx): a page built with <html data-lpx="<test id>"> puts each browser in arm a or b (50/50,
 * kept for that browser), sets class lpx-b on <html> for arm b, runs ARM_B[<test id>] for arm b, and sends lpx_<arm>_view / lpx_<arm>_done
 * next to the normal events — so GA4 counts each arm by event name, no custom dimension needed.
 * A page without data-lpx is untouched.
 */
(function (w, d) {
  'use strict';

  /* ── page test arm ─────────────────────────────────────────────────────────────── */
  var html = d.documentElement, lpx = html.getAttribute('data-lpx'), arm = null;
  if (lpx) {
    var key = 'lpx_' + lpx;
    try { arm = w.localStorage.getItem(key); } catch (e) {}
    if (arm !== 'a' && arm !== 'b') {
      arm = Math.random() < 0.5 ? 'a' : 'b';
      try { w.localStorage.setItem(key, arm); } catch (e) {}
    }
    if (arm === 'b') html.className += (html.className ? ' ' : '') + 'lpx-b';
    html.setAttribute('data-lpx-arm', arm);
  }

  /* What arm B changes, per test id. A test id with no entry here changes nothing (both arms see the normal page).
     "form-above-fold" (9–15.11.2026, Santa Ana) is decided and gone: the whole form inside the first screen brought
     FEWER sign-ups (17.6% vs 20.2%) — what stops her is not a button she cannot see.
     "page-shows-the-gift" (15.11.2026): the page asked for a phone number in return for an eyeshadow and showed no
     eyeshadow anywhere. Arm B puts one small photo of the pots handed out at the door next to the form's headline.
     No word changes; the big title and the offer stay as they are. */
  var ARM_B = {
    'page-shows-the-gift': function () {
      var c = d.querySelector('.hero-form'), h = c && c.querySelector('.hf-h'), s = c && c.querySelector('.hf-sub');
      if (!c || !h || !s || c.querySelector('.lpx-gift')) return;
      var row = d.createElement('div'), img = d.createElement('img'), txt = d.createElement('div');
      row.className = 'lpx-gift';
      row.style.cssText = 'display:flex;align-items:center;gap:12px;text-align:left;margin-bottom:12px';
      img.src = '/_assets/shared/gift-eyeshadow.jpg'; img.alt = ''; img.width = 92; img.height = 92;
      img.style.cssText = 'width:92px;height:92px;flex:0 0 92px;object-fit:cover;border:3px solid var(--ink);border-radius:14px;box-shadow:3px 3px 0 var(--ink)';
      c.insertBefore(row, h); txt.appendChild(h); txt.appendChild(s); s.style.margin = '4px 0 0';
      row.appendChild(img); row.appendChild(txt);
    }
  };

  var doneSent = false;
  w.trackEvent = function (name, params) {
    params = params || {};
    try { if (w.gtag) gtag('event', name, params); } catch (e) {}
    if (name === 'form_submit' && !params.already_subscribed) {
      if (doneSent) return;               /* a NEW sign-up is counted once per page, whatever happens after */
      doneSent = true;
      try { if (w.gtag) gtag('event', 'signup_done', {}); } catch (e) {}
      try { if (w.gtag && arm) gtag('event', 'lpx_' + arm + '_done', { lpx: lpx }); } catch (e) {}
    }
    try { if (w.fbq && name === 'form_submit') { if (params.already_subscribed) fbq('trackCustom', 'AlreadySubscribed', params); else fbq('track', 'Lead', params); } } catch (e) {}
    try { if (w.fbq && name === 'share_click') fbq('track', 'ClickButton', params); } catch (e) {}
    try { if (w.ttq && name === 'form_submit' && !params.already_subscribed) ttq.track('SubmitForm', params); } catch (e) {}
    try { if (w.ttq && name === 'share_click') ttq.track('ClickButton', params); } catch (e) {}
    try { if (w.ttq && name === 'tiktok_arrival') ttq.track('CompleteRegistration', params); } catch (e) {}
  };

  function funnel() {
    var f = d.querySelector('form.st-signupform');
    if (!f) return;
    if (arm) trackEvent('lpx_' + arm + '_view', { lpx: lpx });
    var seen = false, tapped = false;
    try {
      if ('IntersectionObserver' in w) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (x) { if (x.isIntersecting && !seen) { seen = true; trackEvent('signup_form_seen', {}); io.disconnect(); } });
        }, { threshold: 0.4 });
        io.observe(f);
      }
    } catch (e) {}
    function tap(ev) { if (tapped) return; tapped = true; trackEvent('signup_form_tap', { via: ev.type }); }
    ['focusin', 'click', 'input', 'change', 'submit'].forEach(function (t) { f.addEventListener(t, tap, true); });
  }

  d.addEventListener('DOMContentLoaded', function () {
    d.querySelectorAll('a[href*="instagram.com"]').forEach(function (a) { a.addEventListener('click', function () { trackEvent('share_click', { platform: 'instagram' }); }); });
    d.querySelectorAll('a[href*="facebook.com"], a[href*="fb.watch"]').forEach(function (a) { a.addEventListener('click', function () { trackEvent('share_click', { platform: 'facebook' }); }); });
    d.querySelectorAll('a[href*="tiktok.com"]').forEach(function (a) { a.addEventListener('click', function () { trackEvent('share_click', { platform: 'tiktok' }); }); });
    if (w.location.pathname.indexOf('tiktok') !== -1) { trackEvent('tiktok_arrival', {}); }
    if (arm === 'b' && ARM_B[lpx]) { try { ARM_B[lpx](); } catch (e) {} }
    funnel();
  });

  /* ── the SimpleTexting web form ─────────────────────────────────────────────────── */
  /* 418 DuplicateContactPhone/Email = she is already on the list → treated as success (2.7.2026,
     Santa Maria), sent as already_subscribed (never Lead). */
  var DUP = ['DuplicateContactPhoneException', 'DuplicateContactEmailException'];
  /* 15.11.2026 — measured on the live Santa Ana page (Playwright): a number that arrives with the US country code
     ("+1 (714) 555-1234", "17145551234" — what a phone's autofill gives from a contact card) was cut to its first
     10 digits and shown as "(171) 455-5123": the 1 kept, the last digit dropped. A US area code never starts with
     1, so a leading 1 is always the country code — digits() drops it. And every refusal on the SPANISH page was
     written in English ("Internal Error. Please, try later." + SimpleTexting's own English reason): the words a
     woman reads at the moment she is stuck. MSG is per page language (<html lang>). */
  var ES = (html.getAttribute('lang') || '').toLowerCase().indexOf('es') === 0;
  var MSG = ES
    ? { phone: 'Revisa tu número: son 10 dígitos, con el código de área.', retry: 'Algo falló de nuestro lado. Espera un momentito y vuelve a intentarlo.' }
    : { phone: 'Please enter your 10-digit phone number.', retry: 'Internal Error. Please, try later.' };
  var ENGINE_SIGNUP = 'https://sms-engine.laurenlev10.workers.dev/signup';
  function toEngine(form, params) {
    try {
      if (!w.navigator.sendBeacon) return;
      var ph = form.querySelector('input[data-type="phone"]'), box = form.querySelector('input[name="terms-agreed"]');
      var m = w.location.pathname.match(/\/events\/([a-z0-9-]+)\//);
      if (!ph || !box || !m) return;
      var label = box.parentNode ? (box.parentNode.innerText || box.parentNode.textContent || '') : '';
      var body = w.JSON.stringify({
        phone: digits(ph.value), slug: m[1], page_url: w.location.href.split('#')[0],
        consent_text: label.replace(/\s+/g, ' ').trim(), checkbox: box.defaultChecked ? 'prechecked' : 'checked-by-user',
        lang: ES ? 'es' : 'en', already_subscribed: params && params.already_subscribed ? 1 : 0
      });
      w.navigator.sendBeacon(ENGINE_SIGNUP, new w.Blob([body], { type: 'text/plain' }));
    } catch (e) {}
  }
  function digits(v) { var n = String(v || '').replace(/\D/g, ''); return n.charAt(0) === '1' ? n.substring(1) : n; }
  function oops(kind) { try { trackEvent('signup_error_' + kind, {}); } catch (e) {} }
  w.joinWebForm = function (formId, shareUrl) {
    var XHR = ('onload' in new w.XMLHttpRequest()) ? w.XMLHttpRequest : w.XDomainRequest;
    var form, errEl, tEl, busy = false;
    function se(m) { errEl.innerText = m; }
    function ta() { return form.querySelector('input[name="terms-agreed"]').checked; }
    function leave(params) {
      toEngine(form, params);                         /* before reset: the phone is still in the field */
      form.querySelector('.step1-form').style.display = 'none';
      try { trackEvent('form_submit', params); } catch (e) {}
      d.location.href = shareUrl;
      form.reset();
    }
    function load() {
      if (this.status === 200) { leave({}); return; }
      if (this.status === 418) {
        var e = null; try { e = w.JSON.parse(this.responseText); } catch (_) {}
        if (e && DUP.indexOf(e.code) !== -1) { leave({ already_subscribed: 1 }); return; }
        /* SimpleTexting's reason is English: shown as it is on the English page, our own words on the Spanish one */
        busy = false; oops('server'); se(ES ? MSG.phone : ((e && (e.reason || e.message)) || 'Validation error.')); return;
      }
      busy = false; oops('server'); se(MSG.retry);
    }
    function err() { busy = false; oops('network'); se(MSG.retry); }
    function send() {
      var data = {};
      Array.prototype.slice.call(form).forEach(function (f) { data[f.name] = f.value; });
      var x = new XHR();
      x.open(form.method, 'https://app2.simpletexting.com/join/joinContact?r=' + Date.now());
      x.onload = load; x.onerror = err; x.ontimeout = err;
      try { x.setRequestHeader('Content-Type', 'application/json; charset=UTF-8'); } catch (_) {}
      x.send(w.JSON.stringify(data));
    }
    function sub(e) {
      e.preventDefault();
      if (busy) { try { trackEvent('signup_double_submit', {}); } catch (_) {} return false; }
      se('');
      if (!ta()) { tEl.style.display = 'block'; oops('terms'); return false; }
      var ph = form.querySelector('input[data-type="phone"]');
      if (ph) {
        ph.value = fmt(ph.value);                       /* autofill puts the value in with no input event */
        if (digits(ph.value).length !== 10) { oops('phone'); se(MSG.phone); return false; }
      }
      busy = true; send();
      return false;
    }
    function fmt(v) { var n = digits(v); var a = n.substring(0, 3), b = n.substring(3, 6), c = n.substring(6, 10), r = ''; if (a) r += '(' + a; if (b) r += ') ' + b; if (c) r += '-' + c; return r; }
    function pc(e) { e.currentTarget.value = fmt(e.currentTarget.value); }
    function go() {
      form = d.getElementById(formId);
      if (!form) return;
      errEl = form.querySelector('.st-signupform-server-error-message');
      tEl = form.querySelector('.st-signupform-terms-agreed-error');
      form.addEventListener('submit', sub);
      form.querySelectorAll('input[data-type="phone"]').forEach(function (f) { f.addEventListener('input', pc); });
    }
    if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', go); } else { go(); }
  };
})(window, document);
