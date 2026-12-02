/* Talos Terminal: Teams screen, laid out like the game's Team screen without its 3D models.
   Four placeholder figures stand on numbered floor rings; a picture at art/team/<slug>.webp|.jpg|.png replaces a
   placeholder when present. Teams are the recommended teams from datafield.cc (via operators.js), without
   duplicates, grouped by their main element. GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc, color } = window.TT;
  const OPS = window.TT.ops, EL = window.TT.EL, BUILDS = window.TT.builds;
  const host = document.getElementById("ttTM");
  if (!host || !OPS || !BUILDS) return;

  const opOf = n => OPS.find(o => o.n === n);
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const initials = n => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const ELEMENTS = ["Physical", "Heat", "Cryo", "Electric", "Nature"];
  const CLS = {
    Guard: '<path d="M5 19 17 7M14.5 4.5H19.5V9.5M7 14l3 3M4 20l2-2" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    Striker: '<path d="M13.5 2.5 5.5 13.5h5.5l-1.5 8 9-11.5h-5.5z" fill="currentColor"/>',
    Vanguard: '<path d="M6.5 21V3.5M6.5 4.5h11l-3 4 3 4h-11" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    Defender: '<path d="M12 3 19 6v6c0 4.2-3 7.2-7 9-4-1.8-7-4.8-7-9V6z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    Caster: '<path d="M12 2.5 15 12l-3 9.5L9 12z" fill="currentColor"/><path d="M3.5 12h17" stroke="currentColor" stroke-width="2"/>',
    Supporter: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v9M7.5 12h9" stroke="currentColor" stroke-width="2.4"/>'
  };

  /* ---------- every recommended team, once, with who recommends it ---------- */
  const seen = new Map();
  Object.entries(BUILDS).forEach(([owner, b]) => (b.teams || []).forEach(t => {
    if (t.length !== 4) return;
    const key = t.slice().sort().join("|");
    if (seen.has(key)) seen.get(key).from.add(owner); else seen.set(key, { ops: t, from: new Set([owner]) });
  }));
  const TEAMS = [...seen.values()].map(t => {
    const count = {};
    t.ops.forEach(n => { const e = (opOf(n) || {}).e; if (e) count[e] = (count[e] || 0) + 1; });
    const el = Object.keys(count).sort((a, b) => count[b] - count[a] || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b))[0] || "Physical";
    return { ops: t.ops, el, from: [...t.from] };
  });
  const byEl = el => TEAMS.filter(t => t.el === el);

  let el = "Nature", idx = 0;

  /* ---------- placeholder figure: an original standing silhouette ---------- */
  const FIG = '<svg viewBox="0 0 120 300" aria-hidden="true"><path class="tm__body" d="M60 20c14 0 24 11 24 26s-10 27-24 27-24-12-24-27 10-26 24-26zM34 84h52l12 70-12 6-4 60 8 72H72l-12-96-12 96H30l8-72-4-60-12-6z"/><path class="tm__edge" d="M84 84l14 70-12 6M60 124v40"/></svg>';

  host.innerHTML = `<div class="tm">
  <svg class="tm__lines" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i =>
    `<ellipse cx="${420 + i * 150}" cy="${170 + i * 30}" rx="${260 + i * 60}" ry="${70 + i * 12}"/>`).join("")}
    <path d="M0 700C300 640 520 760 800 700S1300 620 1600 680"/><path d="M0 820C400 760 700 880 1000 810S1400 760 1600 800"/></svg>
  <p class="tm__title"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M4 22 14 8l10 14H4zM18 22 28 8l10 14H18z"/></svg>// Team</p>
  <div class="tm__chips" role="group" aria-label="Main element">${ELEMENTS.map(e =>
    `<button class="tm__chip" data-tm-el="${e}" style="--pc:${EL[e]}"><i></i>${e}<small>${byEl(e).length}</small></button>`).join("")}</div>
  <b class="tm__big" id="tmBig" aria-hidden="true"></b>
  <div class="tm__stage" id="tmStage"></div>
  <button class="tm__arrow tm__arrow--l" data-tm-step="-1" aria-label="Previous team"><svg viewBox="0 0 20 40"><path d="M18 2 2 20l16 18z"/></svg></button>
  <button class="tm__arrow tm__arrow--r" data-tm-step="1" aria-label="Next team"><svg viewBox="0 0 20 40"><path d="M2 2l16 18L2 38z"/></svg></button>
  <div class="tm__foot">
    <div class="tm__name"><span class="tm__pen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15.5V17h1.5L14 7.5 12.5 6zM15 6.5 13.5 5l1.5-1.5L16.5 5z"/></svg></span><b id="tmName"></b><small id="tmFrom"></small></div>
    <div class="tm__tabs" id="tmTabs" role="tablist" aria-label="Teams"></div>
  </div>
  <div class="tm__acts">
    <button class="tm__btn" id="tmBuilds">Operator builds<i>›</i></button>
    <button class="tm__btn tm__btn--alt" id="tmCopy">Copy team<i>✓</i></button>
  </div>
  <p class="tm__credit">Teams from datafield.cc's calculations. Placeholders stand in for operator art.</p>
</div>`;
  const $ = s => host.querySelector(s);

  const tried = new Map();
  function fill(scope) {
    scope.querySelectorAll("[data-fig]").forEach(node => {
      const path = node.dataset.fig;
      if (!tried.has(path)) tried.set(path, window.TT.findArt(path));
      tried.get(path).then(u => { if (u && node.isConnected) { node.style.backgroundImage = `url("${new URL(u, document.baseURI).href}")`; node.classList.add("has-img"); } });
    });
  }

  function draw() {
    const list = byEl(el);
    host.querySelectorAll("[data-tm-el]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tmEl === el));
    if (!list.length) { $("#tmStage").innerHTML = '<p class="tm__empty">No recommended teams with this main element yet.</p>'; $("#tmTabs").innerHTML = ""; $("#tmName").textContent = el; $("#tmFrom").textContent = ""; $("#tmBig").textContent = ""; return; }
    idx = (idx + list.length) % list.length;
    const t = list[idx];
    $("#tmBig").textContent = String(idx + 1).padStart(2, "0");
    $("#tmName").textContent = el;
    const who = t.from.map(n => `${n}'s`);
    $("#tmFrom").textContent = `From ${who.length > 1 ? who.slice(0, -1).join(", ") + " and " + who[who.length - 1] + " builds" : who[0] + " build"}`;
    $("#tmStage").innerHTML = t.ops.map((n, i) => {
      const o = opOf(n) || { n, r: 0, e: "", c: "" };
      const pc = color(o.e ? EL[o.e] : "", "#6b6e72");
      return `<div class="tm__slot tm__slot--${i + 1}" style="--pc:${pc}">
  <span class="tm__ring"></span><span class="tm__num">0${i + 1}</span>
  <button class="tm__fig" data-fig="art/team/${slug(n)}" data-op="${esc(n)}" aria-label="${esc(n)}: open build">${FIG}<b>${esc(initials(n))}</b></button>
  <div class="tm__tag"><p class="tm__nm">${esc(n)}</p><p class="tm__lv"><small>${o.r ? "★" : ""}</small>${o.r || "?"}</p>
    <p class="tm__meta">${o.e ? `<i></i>${esc(o.e)}` : ""}${CLS[o.c] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${CLS[o.c]}</svg>${esc(o.c)}` : ""}</p></div>
</div>`;
    }).join("");
    $("#tmTabs").innerHTML = list.map((_, i) => `<button role="tab" aria-selected="${i === idx}" data-tm-i="${i}">${String(i + 1).padStart(2, "0")}</button>`).join("");
    const on = $("#tmTabs [aria-selected=true]"); if (on) on.scrollIntoView({ block: "nearest", inline: "nearest" });
    fill($("#tmStage"));
  }

  host.addEventListener("click", e => {
    const fig = e.target.closest("[data-op]");
    if (fig) { location.hash = "operators"; if (window.TT.pickOp) window.TT.pickOp(fig.dataset.op); return; }
    const chip = e.target.closest("[data-tm-el]");
    if (chip) { el = chip.dataset.tmEl; idx = 0; draw(); return; }
    const step = e.target.closest("[data-tm-step]");
    if (step) { idx += +step.dataset.tmStep; draw(); return; }
    const tab = e.target.closest("[data-tm-i]");
    if (tab) { idx = +tab.dataset.tmI; draw(); }
  });
  $("#tmBuilds").addEventListener("click", () => {
    const t = byEl(el)[idx]; if (!t) return;
    location.hash = "operators"; if (window.TT.pickOp) window.TT.pickOp(t.from[0]);
  });
  $("#tmCopy").addEventListener("click", async e => {
    const t = byEl(el)[idx]; if (!t) return;
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(t.ops.join(" / ")); btn.classList.add("ok"); setTimeout(() => btn.classList.remove("ok"), 1400); }
    catch (_) { btn.firstChild.textContent = t.ops.join(" / "); }
  });
  host.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if (e.target.closest("input,select")) return; idx += e.key === "ArrowRight" ? 1 : -1; draw(); e.preventDefault(); }
  });

  draw();
})();
