/* ============================================================================
   arca-header-icons.js   — register as a Staffbase CUSTOM WIDGET (script URL)
   ----------------------------------------------------------------------------
   Staffbase loads every registered custom widget script in <head> on every
   page (desktop + mobile app), so this runs globally even though the widget
   itself is never placed on a page.
   The installer detects the widget through window.defineBlock() (called at the
   top of this file) — NOT customElements.define. Without it, "Install widget"
   times out ("El script no respondió a tiempo").
   Script URL: https://angelperez-se.github.io/my-widgets-demo/arca-header-icons.js
   ----------------------------------------------------------------------------
   Adds two persistent icon links to the Staffbase header (visible on every
   screen), left-to-right:
       [ Insignias ] [ Cumpleaños ]  ...rest of the header actions

   - Classic header : injects <a class="header-button"> in
                      ".header-right-container.actions"
   - New header     : injects <li><a class="ds-button ..."> at the start of the
                      right-hand actions list ("header nav ul.justify-end"),
                      copying the classes of the native search button so it
                      matches the theme (color, hover, 40px round button)
   - Mobile header  : inserts the icons before the search button of the mobile
                      header (found via the search icon), copying its classes
   - Re-applied every 500 ms because Staffbase re-renders the header
   - In-app navigation goes through window.NavigationMgr.goTo() (an href alone
     does not route inside the mobile app WebView), location.assign fallback
   - postMessage BRIDGE: widgets inside an iframe cannot call NavigationMgr.
     They post { type: "sb-goto", path: "/content/page/<id>" } to the page and
     this script routes in-app (and answers "sb-goto-ack").

   Single tenant (Arca Continental): the page paths below are the Insignias
   and Cumpleaños pages of this instance. If those pages are ever re-created,
   update PAGES (the URL id is the page id shown in the browser address bar).

   IMPORTANT: this file REPLACES the previous header-icons script in
   Studio > Settings > Custom widgets. Do not keep both registered, or two
   sets of icons fight each other in the header.
   ============================================================================ */
(function () {
  "use strict";

  // 1) Register an invisible, empty widget so the "Install widget" dialog accepts
  //    the script (same API the other custom widgets use).
  try {
    if (typeof window.defineBlock === "function") {
      window.defineBlock({
        blockDefinition: {
          name: "arca-header-icons",
          label: "Arca Header Icons",
          attributes: [],
          factory: function (BaseBlockClass) {
            return class ArcaHeaderIcons extends BaseBlockClass {
              renderBlock(container) { container.innerHTML = ""; }
              static get observedAttributes() { return []; }
            };
          },
          configurationSchema: { properties: {} },
          uiSchema: {},
          blockLevel: "block",
          iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%23E41F26'/%3E%3Ccircle cx='20' cy='17' r='7' fill='%23fff'/%3E%3C/svg%3E"
        },
        author: "Angel Perez",
        version: "1.0.0"
      });
    }
  } catch (e) { /* ignore — the header icons below still run */ }

  // 2) Staffbase may load custom widget scripts more than once — inject only once.
  if (typeof document === "undefined") return;
  if (window.__arcaHeaderIcons1) return;
  window.__arcaHeaderIcons1 = true;
  var VERSION = "arca1";

  // null = inherit the native header icon color. Set e.g. "#E41F26" to force one.
  var ICON_COLOR = null;

  var CAKE_PATH =
    "M448 384c-28.02 0-31.26-32-74.5-32-43.43 0-46.825 32-74.75 32-27.695 0-31.454-32-74.75-32-42.842 0-47.218 32-74.5 32-28.148 0-31.202-32-74.75-32-43.547 0-46.653 32-74.75 32v-80c0-26.5 21.5-48 48-48h16V112h64v144h64V112h64v144h64V112h64v144h16c26.5 0 48 21.5 48 48v80zm0 128H0v-96c43.356 0 46.767-32 74.75-32 27.951 0 31.253 32 74.75 32 42.843 0 47.217-32 74.5-32 28.148 0 31.201 32 74.75 32 43.357 0 46.767-32 74.75-32 27.488 0 31.252 32 74.5 32v96zM96 96c-17.75 0-32-14.25-32-32 0-31 32-23 32-64 12 0 32 29.5 32 56s-14.25 40-32 40zm128 0c-17.75 0-32-14.25-32-32 0-31 32-23 32-64 12 0 32 29.5 32 56s-14.25 40-32 40zm128 0c-17.75 0-32-14.25-32-32 0-31 32-23 32-64 12 0 32 29.5 32 56s-14.25 40-32 40z";

  var BADGE_PATH =
    "M173.8 5.5c11-7.3 25.4-7.3 36.4 0L228 17.2c6 3.9 13 5.8 20.1 5.4l21.3-1.3c13.2-.8 25.6 6.4 31.5 18.2l9.6 19.1c3.2 6.4 8.4 11.5 14.7 14.7L344.5 83c11.8 5.9 19 18.3 18.2 31.5l-1.3 21.3c-.4 7.1 1.5 14.2 5.4 20.1l11.8 17.8c7.3 11 7.3 25.4 0 36.4L366.8 228c-3.9 6-5.8 13-5.4 20.1l1.3 21.3c.8 13.2-6.4 25.6-18.2 31.5l-19.1 9.6c-6.4 3.2-11.5 8.4-14.7 14.7L301 344.5c-5.9 11.8-18.3 19-31.5 18.2l-21.3-1.3c-7.1-.4-14.2 1.5-20.1 5.4l-17.8 11.8c-11 7.3-25.4 7.3-36.4 0L156 366.8c-6-3.9-13-5.8-20.1-5.4l-21.3 1.3c-13.2 .8-25.6-6.4-31.5-18.2l-9.6-19.1c-3.2-6.4-8.4-11.5-14.7-14.7L39.5 301c-11.8-5.9-19-18.3-18.2-31.5l1.3-21.3c.4-7.1-1.5-14.2-5.4-20.1L5.5 210.2c-7.3-11-7.3-25.4 0-36.4L17.2 156c3.9-6 5.8-13 5.4-20.1l-1.3-21.3c-.8-13.2 6.4-25.6 18.2-31.5l19.1-9.6C65 70.2 70.2 65 73.4 58.6L83 39.5c5.9-11.8 18.3-19 31.5-18.2l21.3 1.3c7.1 .4 14.2-1.5 20.1-5.4L173.8 5.5zM272 192a80 80 0 1 0 -160 0 80 80 0 1 0 160 0zM1.3 441.8L44.4 339.3c.2 .1 .3 .2 .4 .4l9.6 19.1c11.7 23.2 36 37.3 62 35.8l21.3-1.3c.2 0 .5 0 .7 .2l17.8 11.8c5.1 3.3 10.5 5.9 16.1 7.7l-37.6 89.3c-2.3 5.5-7.4 9.2-13.3 9.7s-11.6-2.2-14.8-7.2L74.4 455.5l-56.1 8.3c-5.7 .8-11.4-1.5-15-6s-4.3-10.7-2.1-16zm248 60.4L211.7 413c5.6-1.8 11-4.3 16.1-7.7l17.8-11.8c.2-.1 .4-.2 .7-.2l21.3 1.3c26 1.5 50.3-12.6 62-35.8l9.6-19.1c.1-.2 .2-.3 .4-.4l43.2 102.5c2.2 5.3 1.4 11.4-2.1 16s-9.3 6.9-15 6l-56.1-8.3-32.2 49.2c-3.2 5-8.9 7.7-14.8 7.2s-11-4.3-13.3-9.7z";

  function svg(viewBox, path, size) {
    return '<svg viewBox="' + viewBox + '" width="' + size + '" height="' + size + '" ' +
      'xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true" focusable="false" ' +
      'style="width:' + size + 'px;height:' + size + 'px"><path d="' + path + '"></path></svg>';
  }

  // In-app paths of this instance (plain /content/page/<id>, no /openlink and
  // no query string, so they route inside the mobile app too).
  var PAGES = {
    badge: "/content/page/6b22ea49d91e3674b158e0d8",   // Insignias
    cake:  "/content/page/6b22ea49d0b75303dbfced43"    // Cumpleaños
  };

  // Left-to-right.
  var ICONS = [
    { mark: "arca-badge-button", label: "Insignias",  page: "badge", vb: "0 0 384 512", d: BADGE_PATH },
    { mark: "arca-cake-button",  label: "Cumpleaños", page: "cake",  vb: "0 0 448 512", d: CAKE_PATH  }
  ];

  function pagePath(cfg) { return PAGES[cfg.page]; }

  // Route in-app via the platform router (works inside the mobile app WebView).
  function goToInApp(path) {
    var w = window;
    var nav = w.NavigationMgr;
    if (nav && typeof nav.goTo === "function") {
      try {
        if (w.we && w.we.native && typeof nav.hideAllTabs === "function") nav.hideAllTabs();
        nav.goTo(path);
        return;
      } catch (e) { /* router unhappy — fall through to a plain load */ }
    }
    w.location.assign(path);
  }

  function makeClickHandler(cfg) {
    return function (ev) {
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      ev.stopPropagation();
      goToInApp(pagePath(cfg));
    };
  }

  function makeLink(cfg, className, size) {
    var el = document.createElement("a");
    el.className = className;
    el.setAttribute("data-sb", VERSION);
    el.href = pagePath(cfg);                    // fallback / accessibility
    el.setAttribute("aria-label", cfg.label);
    el.setAttribute("title", cfg.label);
    el.style.display = "inline-flex";
    el.style.alignItems = "center";
    el.style.justifyContent = "center";
    if (ICON_COLOR) el.style.color = ICON_COLOR;
    el.innerHTML = svg(cfg.vb, cfg.d, size);
    el.addEventListener("click", makeClickHandler(cfg), true); // capture
    return el;
  }

  // ---- Classic header (mobile app / older tenants) -------------------------
  function ensureClassic() {
    var containers = document.querySelectorAll(".header-right-container.actions");
    [].forEach.call(containers, function (container) {
      // Reverse order so insertBefore(firstChild) leaves them in ICONS order.
      for (var i = ICONS.length - 1; i >= 0; i--) {
        var cfg = ICONS[i];
        var el = container.querySelector("." + cfg.mark);
        if (!el) {
          el = makeLink(cfg, "header-button " + cfg.mark, 20);
          container.insertBefore(el, container.firstChild);
        }
        if (ICON_COLOR) el.style.color = ICON_COLOR;
      }
    });
  }

  // ---- New header (floating pill bar) --------------------------------------
  var FALLBACK_BTN_CLASS =
    "ds-button size-[40px] rounded-full text-nav-appintranet bg-nav-appintranet " +
    "hover:bg-nav-appintranet-hover focus-visible:bg-nav-appintranet-hover " +
    "active:bg-nav-appintranet-pressed";

  function ensureModern() {
    var lists = document.querySelectorAll("header nav ul.justify-end");
    [].forEach.call(lists, function (ul) {
      // Copy the classes of a native icon-only button (e.g. search) so we match the theme.
      var ref = ul.querySelector('button.ds-button[data-icon-only="true"]');
      var btnClass = (ref ? ref.className : FALLBACK_BTN_CLASS);
      for (var i = ICONS.length - 1; i >= 0; i--) {
        var cfg = ICONS[i];
        if (ul.querySelector("." + cfg.mark)) continue;
        var li = document.createElement("li");
        li.className = "empty:hidden";
        var a = makeLink(cfg, btnClass + " " + cfg.mark, 16);
        a.setAttribute("data-c13y-component", "button");
        a.setAttribute("data-variant", "ghost");
        a.setAttribute("data-color", "primary");
        a.setAttribute("data-icon-only", "true");
        li.appendChild(a);
        ul.insertBefore(li, ul.firstChild);
      }
    });
  }

  // ---- Mobile header (phone width / mobile app) ----------------------------
  // Different component: logo on the left, search button on the right. We find
  // it through the search ICON class (language-independent), copy the search
  // button's classes, and insert our icons right before it:  [badge][cake][search]
  function ensureMobile() {
    var searchIcons = document.querySelectorAll("header svg.ds-icon-search");
    [].forEach.call(searchIcons, function (ic) {
      var btn = ic.closest("button");
      if (!btn || btn.closest("ul")) return;           // desktop search lives in a <ul> (handled above)
      var wrap = btn.parentElement;
      var right = wrap && wrap.parentElement;
      if (!right) return;
      for (var i = 0; i < ICONS.length; i++) {          // forward order: each goes before the search wrapper
        var cfg = ICONS[i];
        if (right.querySelector("." + cfg.mark)) continue;
        var w = document.createElement("div");
        w.className = wrap.className;
        w.appendChild(makeLink(cfg, btn.className + " " + cfg.mark, 16));
        right.insertBefore(w, wrap);
      }
    });
  }

  // ---- postMessage bridge for widgets inside an iframe ---------------------
  // A cross-origin iframe cannot call NavigationMgr. It posts
  // { type: "sb-goto", path: "/content/page/<id>" } and we route in-app here.
  // Only your own GitHub Pages origin and internal /content/... paths are accepted.
  var BRIDGE_ORIGINS = ["https://angelperez-se.github.io"];
  window.addEventListener("message", function (ev) {
    var d = ev.data;
    if (!d || d.type !== "sb-goto" || typeof d.path !== "string") return;
    if (BRIDGE_ORIGINS.indexOf(ev.origin) === -1) return;          // only your widgets
    if (!/^\/content\/[A-Za-z0-9\/_-]+$/.test(d.path)) return;      // only internal routes
    try { if (ev.source) ev.source.postMessage({ type: "sb-goto-ack" }, ev.origin); } catch (e) {}
    // Ignore a duplicate of the same message (e.g. parent + top both relayed it).
    var now = Date.now();
    if (window.__sbGoto && window.__sbGoto.p === d.path && now - window.__sbGoto.t < 800) return;
    window.__sbGoto = { p: d.path, t: now };
    goToInApp(d.path);
  });

  function ensureIcons() { ensureClassic(); ensureModern(); ensureMobile(); }

  function safeEnsure() { try { ensureIcons(); } catch (e) { /* header not ready yet */ } }
  setInterval(safeEnsure, 500);
  safeEnsure();
})();
