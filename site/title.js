/* Talos Terminal: title screen. Shown when the menu is closed (red power button or Esc), in the style of the game's
   title screen: a light field with scan lines, a dotted perspective floor, crosshairs, a yellow glitch band through
   the middle and "Click to continue". The wordmark and the sky shard are original (no official logo or character).
   Continuing glitches out and reopens the menu. GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const ICONS = {
    news: '<path d="M4 10v4h3l5 4V6L7 10zM15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    updates: '<path d="M12 4v11M7 10l5-6 5 6M5 19h14" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    about: '<circle cx="12" cy="7" r="1.6" fill="currentColor"/><path d="M12 11v8" stroke="currentColor" stroke-width="2.6"/>',
    play: '<path d="M9 6l9 6-9 6z" fill="currentColor"/>',
    power: '<path d="M8.5 6.5a7.5 7.5 0 1 0 7 0M12 3v9" fill="none" stroke="currentColor" stroke-width="2.6"/>',
    list: '<path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.6"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
  // a contour-line texture for the glitch blocks, drawn once
  const CONTOUR = "url(\"data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60" viewBox="0 0 240 60" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1">' +
    [0, 1, 2, 3, 4, 5].map(k => `<path d="M${-20 + k * 8} 60C${20 + k * 10} ${30 - k * 3} ${60 + k * 6} ${50 - k * 6} ${110 + k * 4} ${20 + k * 2}S${190 - k * 4} ${-4 + k * 5} ${260} ${18 + k * 4}"/>`).join("") +
    '</svg>').replace(/\(/g, "%28").replace(/\)/g, "%29") + "\")";

  const el = document.createElement("div");
  el.className = "tt-title";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Talos Terminal title screen");
  el.style.setProperty("--contour", CONTOUR);
  el.innerHTML = `
<div class="tt-title__bg" aria-hidden="true">
  <i class="tt-title__x"></i><i class="tt-title__x tt-title__x--b"></i>
  <div class="tt-title__floor"></div>
  <svg class="tt-title__arc" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M-20 190C300 60 700 60 1020 190" fill="none" stroke="#c9c9c4" stroke-width="2"/></svg>
  <span class="tt-title__plus" style="left:28%;top:30%"><b>2P0A</b></span><span class="tt-title__plus" style="left:72%;top:30%"></span>
  <span class="tt-title__plus" style="left:28%;top:70%"></span><span class="tt-title__plus tt-title__plus--l" style="left:72%;top:70%"><b>2P0A</b></span>
  <span class="tt-title__plus tt-title__plus--s" style="left:35.5%;top:69%"></span><span class="tt-title__plus tt-title__plus--s" style="left:64.5%;top:42%"></span>
</div>
<div class="tt-title__shard" aria-hidden="true"><i class="tt-title__city"></i></div>
<div class="tt-title__band" aria-hidden="true">
  <i class="tt-title__blk" style="--w:13%;--h:220%;--y:-125%;--o:.95"></i><i class="tt-title__blk tt-title__blk--g" style="--w:15%;--h:70%;--y:-200%;--o:.6"></i>
  <i class="tt-title__blk" style="--w:28%;--h:100%;--y:0;--o:.55"></i><i class="tt-title__blk tt-title__blk--r" style="--w:11%;--h:70%;--y:110%;--o:.75"></i>
  <span class="tt-title__code">0x7A1·SYS</span>
</div>
<div class="tt-title__mark">
  <p class="tt-title__kick">A R K N I G H T S &nbsp;:&nbsp; E N D F I E L D &nbsp; · &nbsp; F A N &nbsp; H U B</p>
  <h1 class="tt-title__word" data-text="TALOS TERMINAL">TALOS TERMINAL<i class="tt-title__cursor"></i></h1>
  <p class="tt-title__sub">ESTABLISH UPLINK</p>
</div>
<button class="tt-title__go" type="button">Click to continue ${ic("play")}</button>
<nav class="tt-title__side" aria-label="Quick links">
  <button type="button" data-go="events">News ${ic("news")}</button>
  <button type="button" data-go="updates">Updates ${ic("updates")}</button>
  <button type="button" data-go="credits">About ${ic("about")}</button>
</nav>
<button class="tt-title__power" type="button" aria-label="Continue">${ic("power")}</button>
<button class="tt-title__server" type="button" aria-label="Server for event times"><span></span>${ic("list")}</button>
<p class="tt-title__ver">TALOS_WEB_REL_1.7_2026.11.30</p>
<p class="tt-title__foot">UNOFFICIAL FAN SITE</p>`;
  document.body.appendChild(el);

  const serverLabel = el.querySelector(".tt-title__server span");
  const ORDER = ["asia", "amer", "eu"];
  function showServer() {
    const k = window.TT && TT.getServer ? TT.getServer() : "asia";
    serverLabel.textContent = (window.TT && TT.servers ? TT.servers[k].label : "Asia") + " server";
  }

  let leaving = false;
  /** Glitch out, then reopen the menu through its own reopen control (app.js), optionally on a section. */
  function proceed(section) {
    if (leaving) return;
    leaving = true;
    el.classList.add("is-out");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      const hint = document.getElementById("efClosedHint");
      if (hint) hint.click();
      if (section) location.hash = section;
    }, reduce ? 0 : 420);
  }

  el.addEventListener("click", e => {
    const go = e.target.closest("[data-go]");
    if (go) { proceed(go.dataset.go); return; }
    if (e.target.closest(".tt-title__server")) {
      if (window.TT && TT.setServer) TT.setServer(ORDER[(ORDER.indexOf(TT.getServer()) + 1) % ORDER.length]);
      showServer();
      return;
    }
    proceed();   // anywhere else, like the game: click to continue
  });
  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("ef-closed") || leaving) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); proceed(); }
  });

  // replay the intro every time the menu closes
  new MutationObserver(() => {
    const closed = document.body.classList.contains("ef-closed");
    if (closed && !el.classList.contains("on")) {
      leaving = false;
      showServer();
      el.classList.remove("is-out");
      el.classList.add("on");
      el.querySelector(".tt-title__go").focus({ preventScroll: true });
    } else if (!closed && el.classList.contains("on")) {
      el.classList.remove("on", "is-out");
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();
