/* Talos Terminal: Free Operator showcase (the FREE OP tile). The current free operator, how to get them and a live
   countdown in the chosen server's time. Art: art/free/<slug>.webp|.jpg|.png replaces the placeholder when present.
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc, url, EXT } = window.TT;
  const host = document.getElementById("ttFree");
  if (!host) return;

  /* On/off: site/config.js (TT_CONFIG.freeOp). When off, the tile and this page are hidden completely.
     Update FREE (and drop new art in art/free/) when the next free operator is announced. */
  const ENABLED = (window.TT_CONFIG || {}).freeOp !== false;
  if (!ENABLED) return;

  const FREE = {
    n: "Mimino", real: "Magdaline Kryukova", r: 5, e: "Physical", c: "Supporter", w: "Handcannon",
    faction: "United Workers' Syndicates of Talos II", tags: ["Protect", "Vulnerable", "Amp"], attr: "Strength",
    desc: "Throws a portable device and sets it off with her Battle Skill or Combo Skill. The blast applies Vulnerability and leaves a zone on the ground that buffs the team.",
    event: "Workers' Guards: Roll Call", how: "Login reward", s: "2026-12-16", e2: "2027-01-06",
    gets: ["Mimino at max Potential", "Her weapon, Star of Tomorrow, at max Potential"],
    src: ["Endfield Talos Wiki: Mimino", "https://endfield.wiki.gg/wiki/Mimino"]
  };
  const EL = window.TT.EL || {};
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function times() {
    const at = window.TT.at;
    return { start: at ? at(FREE.s) : Date.parse(FREE.s), end: at ? at(FREE.e2) : Date.parse(FREE.e2) };
  }
  const fmt = d => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  function renderOff() {
    host.innerHTML = `<div class="fo-off">
  <p class="tt__kicker">// FREE OPERATOR</p>
  <h1>No free operator right now</h1>
  <p class="tt__lede">When the game gives away an operator (a login event, a story reward or a welfare banner) they'll be showcased here with how to get them and a countdown.</p>
  <p class="fo-off__last">Last one: <b>${esc(FREE.n)}</b>, ${esc(FREE.event)} (${esc(fmt(FREE.s))} – ${esc(fmt(FREE.e2))}).</p>
  <div class="fo-off__btns"><button class="fo__btn" data-fo-go="events">Event Center <i>›</i></button><button class="fo__btn fo__btn--alt" data-fo-go="operators">${esc(FREE.n)}'s build <i>›</i></button></div>
</div>`;
  }
  function setDots() {
    document.querySelectorAll('[data-action="gift"] .ef-dot').forEach(d => { d.hidden = !ENABLED; d.style.display = ENABLED ? "" : "none"; });
  }

  function render() {
    setDots();
    if (!ENABLED) { renderOff(); return; }
    const { start, end } = times(), now = Date.now();
    const st = now < start ? "soon" : now < end ? "live" : "done";
    const cdSpan = window.TT.cdSpan;
    const timer = st === "soon" ? (cdSpan ? cdSpan(start, "Starts in ") : "") : st === "live" ? (cdSpan ? cdSpan(end, "Ends in ") : "") : "Event ended";
    host.innerHTML = `<div class="fo" style="--pc:${EL[FREE.e] || "#a6a6a0"}">
  <div class="fo__art" data-fo-art="art/free/${slug(FREE.n)}">
    <span class="fo__img" aria-hidden="true"></span>
    <b class="fo__ghost" aria-hidden="true">${esc(FREE.n.toUpperCase())}</b>
    <span class="fo__ph"><svg viewBox="0 0 120 300" aria-hidden="true"><path d="M60 20c14 0 24 11 24 26s-10 27-24 27-24-12-24-27 10-26 24-26zM34 84h52l12 70-12 6-4 60 8 72H72l-12-96-12 96H30l8-72-4-60-12-6z"/></svg><i>${esc(FREE.n.slice(0, 2).toUpperCase())}</i></span>
    <span class="fo__stamp">FREE</span>
  </div>
  <div class="fo__info">
    <p class="fo__kick">// FREE OPERATOR <span class="fo__st fo__st--${st}">${st === "soon" ? "COMING SOON" : st === "live" ? "AVAILABLE NOW" : "ENDED"}</span></p>
    <p class="fo__stars">${"★".repeat(FREE.r)}</p>
    <h1 class="fo__name">${esc(FREE.n)}</h1>
    <p class="fo__real">${esc(FREE.real)}</p>
    <p class="fo__chips"><span><i></i>${esc(FREE.e)}</span><span>${esc(FREE.c)}</span><span>${esc(FREE.w)}</span><span>Main: ${esc(FREE.attr)}</span></p>
    <p class="fo__desc">${esc(FREE.desc)}</p>
    <p class="fo__tags">${FREE.tags.map(t => `<span>${esc(t)}</span>`).join("")}</p>
    <p class="fo__fac"><small>Faction</small>${esc(FREE.faction)}</p>
    <div class="fo__get">
      <p class="fo__h">HOW TO GET</p>
      <p class="fo__ev"><b>${esc(FREE.event)}</b><small>${esc(FREE.how)} · ${fmt(FREE.s)} – ${fmt(FREE.e2)} (server time)</small></p>
      <ul>${FREE.gets.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
      <p class="fo__cd">${timer}</p>
    </div>
    <div class="fo__acts">
      <button class="fo__btn" data-fo-go="events">Event Center<i>›</i></button>
      <button class="fo__btn fo__btn--alt" data-fo-go="operators">Operator page<i>›</i></button>
    </div>
    <p class="fo__src">Details from the <a href="${esc(url(FREE.src[1]))}" target="_blank" ${EXT}>${esc(FREE.src[0])}</a>, which marks her as upcoming content, so they may change. Build guide: datafield.cc hasn't published one yet.</p>
    <p class="fo__src fo__art-credit" hidden>Artwork © Hypergryph / GRYPHLINE (promotional art), used here as fan content.</p>
  </div>
</div>`;
    const art = host.querySelector("[data-fo-art]"), base = art.dataset.foArt;
    window.TT.findArt(base).then(u => { if (u && art.isConnected) { art.style.setProperty("--img", `url("${new URL(u, document.baseURI).href}")`); art.classList.add("has-img"); const c = host.querySelector(".fo__art-credit"); if (c) c.hidden = false; } });
  }

  /* The art leans and drifts toward the cursor (desktop only, eased; off with reduced motion). */
  const swayOK = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function frame() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    const art = host.querySelector(".fo__art");
    if (art) { art.style.setProperty("--mx", cx.toFixed(4)); art.style.setProperty("--my", cy.toFixed(4)); }
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(frame) : 0;
  }
  function aim(x, y) { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(frame); }
  host.addEventListener("pointermove", e => {
    if (!swayOK.matches || e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    aim(Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)));
  });
  host.addEventListener("pointerleave", () => aim(0, 0));

  host.addEventListener("click", e => {
    const b = e.target.closest("[data-fo-go]");
    if (!b) return;
    location.hash = b.dataset.foGo;
    if (b.dataset.foGo === "operators" && window.TT.pickOp) window.TT.pickOp(FREE.n);
  });
  window.addEventListener("hashchange", () => { if (location.hash === "#free") render(); });
  document.addEventListener("click", e => { if (e.target.closest("[data-srv], .ec__server, .tt-title__srv")) setTimeout(render, 0); });
  render();
})();
