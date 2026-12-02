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
  /* ---------- hand-picked teams: replace a slot in an element's list ----------
     slot is 0-based (2 = the 3rd team for that element). `note` replaces the "From X's build" line. */
  const PICKS = [
    { el: "Nature", slot: 2, ops: ["Typhoeus", "Arcane", "Kay", "Gilberta"], note: "Talos Terminal pick: what we run" }
  ];
  PICKS.forEach(p => {
    const key = p.ops.slice().sort().join("|");
    const dupe = TEAMS.findIndex(t => t.ops.slice().sort().join("|") === key);
    if (dupe >= 0) TEAMS.splice(dupe, 1);
    const pick = { ops: p.ops, el: p.el, from: [], note: p.note };
    const same = TEAMS.filter(t => t.el === p.el);
    if (same[p.slot]) TEAMS[TEAMS.indexOf(same[p.slot])] = pick;
    else TEAMS.push(pick);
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
  <div class="tm__chips" role="group" aria-label="Main element"><button class="tm__chip tm__chip--mine" data-tm-el="mine"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.8 12.5 7l5.7.6-4.3 3.8 1.3 5.6L10 14.1 4.8 17l1.3-5.6L1.8 7.6 7.5 7z"/></svg>My teams<small id="tmMineN">0</small></button>${ELEMENTS.map(e =>
    `<button class="tm__chip" data-tm-el="${e}" style="--pc:${EL[e]}"><i></i>${e}<small>${byEl(e).length}</small></button>`).join("")}</div>
  <b class="tm__big" id="tmBig" aria-hidden="true"></b>
  <div class="tm__stage" id="tmStage"></div>
  <button class="tm__arrow tm__arrow--l" data-tm-step="-1" aria-label="Previous team"><svg viewBox="0 0 20 40"><path d="M18 2 2 20l16 18z"/></svg></button>
  <button class="tm__arrow tm__arrow--r" data-tm-step="1" aria-label="Next team"><svg viewBox="0 0 20 40"><path d="M2 2l16 18L2 38z"/></svg></button>
  <div class="tm__foot">
    <div class="tm__name"><span class="tm__pen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15.5V17h1.5L14 7.5 12.5 6zM15 6.5 13.5 5l1.5-1.5L16.5 5z"/></svg></span><b id="tmName"></b><small id="tmFrom"></small></div>
    <div class="tm__tabs" id="tmTabs" role="tablist" aria-label="Teams"></div>
  </div>
  <div class="tm__tray" id="tmTray" hidden>
    <div class="tm__trayhead">
      <p class="tm__trayh">OPERATORS <small>Drag onto the stage, or tap to add</small></p>
      <input class="tm__q" id="tmQ" type="search" placeholder="Search" aria-label="Search operators">
      <div class="tm__trayel" role="group" aria-label="Filter by element">${ELEMENTS.map(e => `<button class="tm__tel" data-tm-tel="${e}" aria-pressed="false" style="--pc:${EL[e]}" title="${e}"><i></i></button>`).join("")}</div>
      <label class="tm__type">Type <select id="tmType" aria-label="Team type"><option value="">Auto</option>${ELEMENTS.map(e => `<option value="${e}">${e}</option>`).join("")}</select></label>
      <button class="tm__tbtn" data-tm-clear>Clear</button>
      <button class="tm__tbtn tm__tbtn--del" data-tm-del>Delete team</button>
    </div>
    <div class="tm__picks" id="tmPicks"></div>
  </div>
  <p class="tm__hint">Tap an operator to see their build</p>
  <p class="tm__credit">Teams from datafield.cc's calculations. Operator art © Hypergryph / GRYPHLINE; placeholders stand in where we have none.</p>
</div>`;
  const $ = s => host.querySelector(s);

  const tried = new Map();
  function fill(scope) {
    scope.querySelectorAll("[data-fig]").forEach(node => {
      const path = node.dataset.fig;
      if (!tried.has(path)) tried.set(path, window.TT.findArt(path));
      tried.get(path).then(u => { if (u && node.isConnected) { node.style.setProperty("--img", `url("${new URL(u, document.baseURI).href}")`); node.classList.add("has-img"); } });
    });
  }

  // Scroll the tab strip sideways to the selected tab (never the page: scrollIntoView would move it vertically too).
  function showTab() {
    const strip = $("#tmTabs"), on = strip.querySelector("[aria-selected=true]"); if (!on) return;
    const l = on.offsetLeft - strip.offsetLeft, r = l + on.offsetWidth;
    if (l < strip.scrollLeft) strip.scrollLeft = l; else if (r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = r - strip.clientWidth;
  }
  function draw() {
    const mineMode = el === "mine";
    host.querySelector(".tm").classList.toggle("is-mine", mineMode);
    $("#tmTray").hidden = !mineMode;
    $("#tmMineN").textContent = MINE.length;
    host.querySelectorAll("[data-tm-el]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tmEl === el));
    if (mineMode) { drawMine(); return; }
    const list = byEl(el);
    host.querySelectorAll("[data-tm-el]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tmEl === el));
    if (!list.length) { $("#tmStage").innerHTML = '<p class="tm__empty">No recommended teams with this main element yet.</p>'; $("#tmTabs").innerHTML = ""; $("#tmName").textContent = el; $("#tmFrom").textContent = ""; $("#tmBig").textContent = ""; return; }
    idx = (idx + list.length) % list.length;
    const t = list[idx];
    $("#tmBig").textContent = String(idx + 1).padStart(2, "0");
    $("#tmName").textContent = el;
    const who = t.from.map(n => `${n}'s`);
    if (t.note) $("#tmFrom").textContent = t.note; else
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
    showTab();
    fill($("#tmStage"));
  }

  host.addEventListener("click", e => {
    if (justDragged) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (el === "mine" && builderClick(e)) return;
    const fig = e.target.closest("[data-op]");
    if (fig) { location.hash = "operators"; if (window.TT.pickOp) window.TT.pickOp(fig.dataset.op, { from: "teams" }); return; }
    const chip = e.target.closest("[data-tm-el]");
    if (chip) { el = chip.dataset.tmEl; idx = 0; draw(); return; }
    const step = e.target.closest("[data-tm-step]");
    if (step) { idx += +step.dataset.tmStep; draw(); return; }
    const tab = e.target.closest("[data-tm-i]");
    if (tab) { idx = +tab.dataset.tmI; draw(); }
  });
  /* ---------- My teams: build your own on the same stage ----------
     Saved in this browser (localStorage "tt-myteams"): [{ name, ops: [name|null ×4] }].
     Mouse/pen: drag from the tray onto a spot, between spots to swap, or off the stage to remove.
     Touch and keyboard: tap an operator to fill the selected (or first empty) spot; × removes. */
  const KEY = "tt-myteams";
  let MINE = [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (Array.isArray(raw)) MINE = raw.slice(0, 50).filter(t => t && Array.isArray(t.ops)).map((t, i) => ({
      name: typeof t.name === "string" && t.name.trim() ? t.name.trim().slice(0, 40) : "Team " + (i + 1),
      ops: [0, 1, 2, 3].map(k => (typeof t.ops[k] === "string" && opOf(t.ops[k])) ? t.ops[k] : null),
      el: ELEMENTS.includes(t.el) ? t.el : ""
    }));
  } catch (_) { /* ignore */ }
  const saveMine = () => { try { localStorage.setItem(KEY, JSON.stringify(MINE)); } catch (_) { /* ignore */ } };
  const newTeam = () => { MINE.push({ name: "Team " + (MINE.length + 1), ops: [null, null, null, null], el: "" }); saveMine(); return MINE.length - 1; };
  let mineIdx = 0, selSlot = -1;
  const tf = { q: "", el: "" };
  const cur = () => MINE[mineIdx];

  const EMPTY = '<svg viewBox="0 0 120 300" aria-hidden="true"><path class="tm__ghostfig" d="M60 20c14 0 24 11 24 26s-10 27-24 27-24-12-24-27 10-26 24-26zM34 84h52l12 70-12 6-4 60 8 72H72l-12-96-12 96H30l8-72-4-60-12-6z"/></svg>';
  function slotHTML(n, i) {
    if (!n) return `<div class="tm__slot tm__slot--${i + 1} is-empty${selSlot === i ? " is-sel" : ""}" data-slot="${i}">
  <span class="tm__ring"></span><span class="tm__num">0${i + 1}</span>
  <button class="tm__empty-fig" data-tm-pick-slot="${i}" aria-label="Spot ${i + 1}: empty. Select, then tap an operator">${EMPTY}<b>+</b></button>
  <div class="tm__tag tm__tag--empty"><p class="tm__nm">Empty</p><p class="tm__meta">${selSlot === i ? "Now tap an operator" : "Drop an operator here"}</p></div>
</div>`;
    const o = opOf(n) || { n, r: 0, e: "", c: "" };
    const pc = color(o.e ? EL[o.e] : "", "#6b6e72");
    return `<div class="tm__slot tm__slot--${i + 1}" data-slot="${i}" style="--pc:${pc}">
  <span class="tm__ring"></span><span class="tm__num">0${i + 1}</span>
  <button class="tm__fig" data-fig="art/team/${slug(n)}" data-op="${esc(n)}" data-from-slot="${i}" aria-label="${esc(n)}: open build">${FIG}<b>${esc(initials(n))}</b></button>
  <div class="tm__tag"><p class="tm__nm">${esc(n)}</p><p class="tm__lv"><small>${o.r ? "★" : ""}</small>${o.r || "?"}</p>
    <p class="tm__meta">${o.e ? `<i></i>${esc(o.e)}` : ""}${CLS[o.c] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${CLS[o.c]}</svg>${esc(o.c)}` : ""}</p>
    <button class="tm__rm" data-tm-rm="${i}" aria-label="Remove ${esc(n)}">×</button></div>
</div>`;
  }
  function drawMine() {
    if (!MINE.length) newTeam();
    mineIdx = (mineIdx + MINE.length) % MINE.length;
    const t = cur();
    $("#tmBig").textContent = String(mineIdx + 1).padStart(2, "0");
    $("#tmName").textContent = t.name;
    const count = {}; t.ops.forEach(n => { const e = n && (opOf(n) || {}).e; if (e) count[e] = (count[e] || 0) + 1; });
    const auto = Object.keys(count).sort((a, b) => count[b] - count[a] || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b))[0] || "";
    const type = t.el || auto;
    $("#tmFrom").innerHTML = (type ? `<span class="tm__typetag" style="--pc:${EL[type]}"><i></i>${esc(type)} team${t.el ? "" : " (auto)"}</span> · ` : "") +
      `${t.ops.filter(Boolean).length}/4 · saved in this browser`;
    $("#tmType").value = t.el;
    $("#tmStage").innerHTML = t.ops.map(slotHTML).join("");
    $("#tmTabs").innerHTML = MINE.map((_, i) => `<button role="tab" aria-selected="${i === mineIdx}" data-tm-i="${i}">${String(i + 1).padStart(2, "0")}</button>`).join("") +
      `<button class="tm__new" data-tm-new aria-label="New team">+</button>`;
    showTab();
    fill($("#tmStage"));
    drawPicks();
  }
  function drawPicks() {
    const t = cur(), inTeam = new Set(t.ops.filter(Boolean));
    const list = OPS.slice().sort((a, b) => (b.r - a.r) || a.n.localeCompare(b.n))
      .filter(o => (!tf.el || o.e === tf.el) && (!tf.q || o.n.toLowerCase().includes(tf.q)));
    $("#tmPicks").innerHTML = list.map(o => `<button class="tm__pick${inTeam.has(o.n) ? " is-in" : ""}" data-pick="${esc(o.n)}" style="--pc:${color(EL[o.e], "#6b6e72")}" title="${esc(o.n)}${inTeam.has(o.n) ? " (in this team)" : ""}">
  <span class="tm__pickpor" data-por="art/portraits/${slug(o.n)}"><b>${esc(initials(o.n))}</b></span><span class="tm__pickn">${esc(o.n)}</span></button>`).join("") ||
      '<p class="tm__picknone">No operators match.</p>';
    $("#tmPicks").querySelectorAll("[data-por]").forEach(node => {
      window.TT.findArt(node.dataset.por).then(u => { if (u && node.isConnected) { node.style.backgroundImage = `url("${new URL(u, document.baseURI).href}")`; node.classList.add("has-img"); } });
    });
    host.querySelectorAll("[data-tm-tel]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tmTel === tf.el));
  }
  /** Put an operator in a spot. If they're already in the team, they move (the spots swap). */
  function place(n, slot) {
    const ops = cur().ops, from = ops.indexOf(n);
    if (from === slot) return;
    if (from >= 0) ops[from] = ops[slot];
    ops[slot] = n; selSlot = -1; saveMine(); draw();
  }
  function builderClick(e) {
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      const n = pick.dataset.pick, ops = cur().ops;
      if (ops.includes(n) && selSlot < 0) { flash("Already in this team: drag them to another spot to move them."); return true; }
      const slot = selSlot >= 0 ? selSlot : ops.indexOf(null);
      if (slot < 0) { flash("Team is full: drag onto a spot to swap, or remove someone first."); return true; }
      place(n, slot); return true;
    }
    const es = e.target.closest("[data-tm-pick-slot]");
    if (es) { const i = +es.dataset.tmPickSlot; selSlot = selSlot === i ? -1 : i; draw(); return true; }
    const rm = e.target.closest("[data-tm-rm]");
    if (rm) { cur().ops[+rm.dataset.tmRm] = null; saveMine(); draw(); return true; }
    if (e.target.closest("[data-tm-new]")) { mineIdx = newTeam(); selSlot = -1; draw(); return true; }
    if (e.target.closest("[data-tm-clear]")) { cur().ops = [null, null, null, null]; selSlot = -1; saveMine(); draw(); return true; }
    if (e.target.closest("[data-tm-del]")) {
      const b = e.target.closest("[data-tm-del]");
      if (!b.classList.contains("is-confirm")) { b.classList.add("is-confirm"); b.textContent = "Tap again to delete"; setTimeout(() => { if (b.isConnected) { b.classList.remove("is-confirm"); b.textContent = "Delete team"; } }, 2500); return true; }
      MINE.splice(mineIdx, 1); mineIdx = Math.max(0, mineIdx - 1); saveMine(); draw(); return true;
    }
    const tel = e.target.closest("[data-tm-tel]");
    if (tel) { tf.el = tf.el === tel.dataset.tmTel ? "" : tel.dataset.tmTel; drawPicks(); return true; }
    const tab = e.target.closest("[data-tm-i]");
    if (tab) { mineIdx = +tab.dataset.tmI; selSlot = -1; draw(); return true; }
    const step = e.target.closest("[data-tm-step]");
    if (step) { mineIdx += +step.dataset.tmStep; selSlot = -1; draw(); return true; }
    if (e.target.closest(".tm__pen")) { renameStart(); return true; }
    return false;
  }
  host.addEventListener("input", e => { if (e.target.id === "tmQ") { tf.q = e.target.value.toLowerCase().trim(); drawPicks(); } });
  host.addEventListener("change", e => {
    if (e.target.id !== "tmType") return;
    cur().el = ELEMENTS.includes(e.target.value) ? e.target.value : ""; saveMine(); draw();
  });
  let flashT = 0;
  function flash(msg) {
    const f = $("#tmFrom"); f.textContent = msg; f.classList.add("is-flash");
    clearTimeout(flashT); flashT = setTimeout(() => { f.classList.remove("is-flash"); if (el === "mine") draw(); }, 2200);
  }
  // Rename: the pen makes the team name editable (Enter or leaving the field saves; Esc cancels).
  function renameStart() {
    const nm = $("#tmName"); if (nm.isContentEditable) return;
    nm.contentEditable = "plaintext-only"; if (nm.contentEditable !== "plaintext-only") nm.contentEditable = "true";
    nm.classList.add("is-editing"); nm.focus();
    const r = document.createRange(); r.selectNodeContents(nm); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    const done = keep => {
      nm.removeEventListener("keydown", key); nm.removeEventListener("blur", blur);
      nm.contentEditable = "false"; nm.classList.remove("is-editing");
      const v = nm.textContent.replace(/\s+/g, " ").trim().slice(0, 40);
      if (keep && v) { cur().name = v; saveMine(); }
      draw();
    };
    const key = e => { if (e.key === "Enter") { e.preventDefault(); done(true); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(false); } };
    const blur = () => done(true);
    nm.addEventListener("keydown", key); nm.addEventListener("blur", blur);
  }

  /* Drag and drop (mouse and pen; touch uses taps so the tray can still scroll). */
  let drag = null, justDragged = false;
  function slotAt(x, y) {
    let best = -1, bestD = Infinity;
    host.querySelectorAll(".tm__slot[data-slot]").forEach(sl => {
      const f = sl.querySelector(".tm__fig, .tm__empty-fig"); if (!f) return;
      const r = f.getBoundingClientRect(), wide = sl.closest(".tm.is-wide-art") ? 1 : 0;
      const w = Math.max(r.width * 1.8, 120), cx = r.left + r.width / 2;
      const top = r.top - r.height * 0.15, bottom = r.bottom + r.height * 0.25;
      if (x < cx - w / 2 || x > cx + w / 2 || y < top || y > bottom) return;
      const d = Math.abs(x - cx); if (d < bestD) { bestD = d; best = +sl.dataset.slot; }
    });
    return best;
  }
  host.addEventListener("pointerdown", e => {
    if (el !== "mine" || e.button !== 0 || e.pointerType === "touch") return;
    const pick = e.target.closest("[data-pick]"), fig = e.target.closest("[data-from-slot]");
    if (!pick && !fig) return;
    drag = { n: pick ? pick.dataset.pick : fig.dataset.op, from: fig ? +fig.dataset.fromSlot : -1, x: e.clientX, y: e.clientY, on: false, ghost: null, target: -1, src: pick || fig };
  });
  addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.on = true;
      const o = opOf(drag.n) || {};
      const g = document.createElement("div");
      g.className = "tm__drag"; g.style.setProperty("--pc", color(EL[o.e], "#6b6e72"));
      const por = drag.src.querySelector(".tm__pickpor");
      g.innerHTML = `<span class="tm__pickpor${por && por.classList.contains("has-img") ? " has-img" : ""}" style="${por ? por.getAttribute("style") || "" : ""}"><b>${esc(initials(drag.n))}</b></span><span>${esc(drag.n)}</span>`;
      if (!por) window.TT.findArt("art/portraits/" + slug(drag.n)).then(u => { const pp = g.querySelector(".tm__pickpor"); if (u && pp) { pp.style.backgroundImage = `url("${new URL(u, document.baseURI).href}")`; pp.classList.add("has-img"); } });
      document.body.appendChild(g); drag.ghost = g;
      host.querySelector(".tm").classList.add("is-dragging");
      if (drag.from >= 0) host.querySelector(`.tm__slot[data-slot="${drag.from}"]`).classList.add("is-lifted");
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    const t = slotAt(e.clientX, e.clientY);
    if (t !== drag.target) {
      host.querySelectorAll(".tm__slot.is-drop").forEach(s => s.classList.remove("is-drop"));
      if (t >= 0) host.querySelector(`.tm__slot[data-slot="${t}"]`).classList.add("is-drop");
      drag.target = t;
    }
  });
  const endDrag = commit => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    d.ghost.remove(); host.querySelector(".tm").classList.remove("is-dragging");
    host.querySelectorAll(".is-drop, .is-lifted").forEach(s => s.classList.remove("is-drop", "is-lifted"));
    if (!commit) return;
    const ops = cur().ops;
    if (d.target >= 0) place(d.n, d.target);
    else if (d.from >= 0) { ops[d.from] = null; saveMine(); draw(); }   // dragged off the stage: remove
  };
  addEventListener("pointerup", () => endDrag(true));
  addEventListener("pointercancel", () => endDrag(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && drag && drag.on) endDrag(false); });

  /* Hover sway: the artwork under the cursor leans and drifts toward it (desktop, motion allowed).
     The art is drawn wider than its slot, so hits are tested against the art's own area, not the button. */
  const swayOK = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 901px)");
  const sway = new Map();   // fig -> {x, y, h, tx, ty, th}
  let swayRaf = 0;
  function swayTick() {
    swayRaf = 0; let moving = false;
    sway.forEach((v, fig) => {
      v.x += (v.tx - v.x) * 0.12; v.y += (v.ty - v.y) * 0.12; v.h += (v.th - v.h) * 0.14;
      const done = Math.abs(v.tx - v.x) < 0.002 && Math.abs(v.ty - v.y) < 0.002 && Math.abs(v.th - v.h) < 0.002;
      if (done) { v.x = v.tx; v.y = v.ty; v.h = v.th; } else moving = true;
      fig.style.setProperty("--sx", v.x.toFixed(3)); fig.style.setProperty("--sy", v.y.toFixed(3)); fig.style.setProperty("--sh", v.h.toFixed(3));
      if (done && !v.th) { sway.delete(fig); fig.style.removeProperty("--sx"); fig.style.removeProperty("--sy"); fig.style.removeProperty("--sh"); }
    });
    if (moving) swayRaf = requestAnimationFrame(swayTick);
  }
  const kick = () => { if (!swayRaf) swayRaf = requestAnimationFrame(swayTick); };
  function aim(e) {
    let best = null, bestD = Infinity;
    host.querySelectorAll(".tm__fig.has-img").forEach(fig => {
      const r = fig.getBoundingClientRect(), w = r.width * 2.45, cx = r.left + r.width / 2, top = r.bottom - w * 0.92;
      if (e.clientX < cx - w / 2 || e.clientX > cx + w / 2 || e.clientY < top || e.clientY > r.bottom + w * 0.08) return;
      const d = Math.abs(e.clientX - cx); if (d < bestD) { bestD = d; best = { fig, cx, w, top }; }
    });
    host.querySelectorAll(".tm__fig.has-img").forEach(fig => {
      const v = sway.get(fig) || { x: 0, y: 0, h: 0, tx: 0, ty: 0, th: 0 };
      fig.classList.toggle("is-hot", !!best && best.fig === fig);
      if (best && best.fig === fig) {
        v.tx = Math.max(-1, Math.min(1, (e.clientX - best.cx) / (best.w / 2)));
        v.ty = Math.max(-1, Math.min(1, (e.clientY - (best.top + best.w * 0.5)) / (best.w / 2)));
        v.th = 1;
      } else { v.tx = 0; v.ty = 0; v.th = 0; }
      if (v.th || v.x || v.y || v.h) sway.set(fig, v);
    });
    host.querySelector(".tm").classList.toggle("is-aiming", !!best);
    kick();
  }
  host.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && swayOK.matches) aim(e); });
  host.addEventListener("pointerleave", () => { sway.forEach((v, fig) => { v.tx = 0; v.ty = 0; v.th = 0; fig.classList.remove("is-hot"); }); host.querySelector(".tm").classList.remove("is-aiming"); kick(); });
  // Clicking anywhere on an artwork opens that operator (not just the narrow slot in the middle).
  host.addEventListener("click", e => {
    if (justDragged || el === "mine" && e.target.closest(".tm__tray") || e.target.closest("button, a") || !swayOK.matches) return;
    let hit = null; sway.forEach((v, fig) => { if (v.th === 1) hit = fig; });
    if (hit) hit.click();
  });

  host.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (e.target.closest("input,select,[contenteditable=true],[contenteditable=plaintext-only]")) return;
      const d = e.key === "ArrowRight" ? 1 : -1;
      if (el === "mine") { mineIdx += d; selSlot = -1; } else idx += d;
      draw(); e.preventDefault();
    }
  });

  draw();
})();
