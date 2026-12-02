/* Talos Terminal: a customizable profile in the style of the game's Friends / Profile screen, opened from the player
   badge. Everything is saved only in this browser (localStorage); nothing is sent anywhere. Portraits are placeholders
   (initials on the operator's element colour) unless art/portraits/<slug>.webp|.jpg exists.
   All input is length-limited, range-checked and escaped on output. GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const { esc } = window.TT;
  const OPS = window.TT.ops || [];
  const EL = window.TT.EL || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const box = $("#ttProfile");
  if (!box) return;

  const THEMES = [
    { id: "shroom", name: "Shroom World", bg: "radial-gradient(circle at 30% 30%, #ff9db5 0, transparent 40%), radial-gradient(circle at 75% 60%, #ffd27a 0, transparent 45%), linear-gradient(135deg, #7d4a8c, #d9606e 45%, #f2b25c)" },
    { id: "jade", name: "Wuling Jade", bg: "radial-gradient(circle at 70% 30%, #bff2dc 0, transparent 40%), linear-gradient(135deg, #10302a, #2f8f74 55%, #a6e3c8)" },
    { id: "valley", name: "Valley Dusk", bg: "radial-gradient(circle at 25% 70%, #ffcf8a 0, transparent 40%), linear-gradient(160deg, #1f2a44, #6a5a8c 50%, #e08a5c)" },
    { id: "cryo", name: "Cryo Night", bg: "radial-gradient(circle at 60% 25%, #bfe6ff 0, transparent 35%), linear-gradient(150deg, #0b1626, #1f4f7a 55%, #79b8e0)" },
  ];
  const DEFAULT = {
    name: "Endministrator", tag: "0001", awake: "2026-01-22", uid: "", portrait: "Endministrator",
    authority: 1, exploration: 1, storyTitle: "Awakening", storySub: "Chapter I — Process I",
    operators: 0, weapons: 0, files: 0, valley: 1, wuling: 1,
    showcase: ["Endministrator", "Perlica", "Chen Qianyu", "Ember"], eow: "Season of Scattering", eowTitle: "Frontier Recruit",
    quote: "Ready for deployment.", theme: 0,
  };
  // field rules: [kind, limit] — text max length, or numeric [min, max]
  const RULES = {
    name: ["text", 16], tag: ["digits", 4], awake: ["date"], uid: ["digits", 12], storyTitle: ["text", 32], storySub: ["text", 40],
    authority: ["num", 1, 60], exploration: ["num", 1, 20], operators: ["num", 0, 999], weapons: ["num", 0, 999], files: ["num", 0, 9999],
    valley: ["num", 1, 99], wuling: ["num", 1, 99], eow: ["text", 32], eowTitle: ["text", 28], quote: ["text", 80],
  };
  function clean(key, v) {
    const r = RULES[key];
    if (!r) return v;
    const s = String(v == null ? "" : v);
    if (r[0] === "text") return s.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, r[1]);
    if (r[0] === "digits") return s.replace(/\D/g, "").slice(0, r[1]);
    if (r[0] === "date") return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) ? s : DEFAULT.awake;
    const n = Math.round(Number(s));
    return Number.isFinite(n) ? Math.min(r[2], Math.max(r[1], n)) : DEFAULT[key];
  }
  const opNames = new Set(OPS.map(o => o.n));
  function load() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem("tt-profile") || "{}") || {}; } catch (e) { p = {}; }
    const out = Object.assign({}, DEFAULT);
    Object.keys(DEFAULT).forEach(k => { if (k in p) out[k] = p[k]; });
    Object.keys(RULES).forEach(k => { out[k] = clean(k, out[k]); });
    if (!opNames.has(out.portrait)) out.portrait = DEFAULT.portrait;
    out.showcase = (Array.isArray(out.showcase) ? out.showcase : []).slice(0, 4).map((n, i) => opNames.has(n) ? n : DEFAULT.showcase[i]);
    while (out.showcase.length < 4) out.showcase.push(DEFAULT.showcase[out.showcase.length]);
    out.theme = Math.abs(Math.round(Number(out.theme)) || 0) % THEMES.length;
    return out;
  }
  function save() { try { localStorage.setItem("tt-profile", JSON.stringify(prof)); } catch (e) { /* storage blocked: kept for this visit */ } }
  let prof = load(), editing = false;

  /* ---------- portraits: initials on the element colour, or a picture from art/portraits/ ---------- */
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const opOf = n => OPS.find(o => o.n === n) || { n, e: "" };
  const initials = n => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  function portrait(n, cls) {
    const o = opOf(n), c = EL[o.e] || "#6b6e74";
    return `<span class="pf-por ${cls || ""}" data-por="art/portraits/${slug(n)}" style="--pc:${c}"><b>${esc(initials(n))}</b></span>`;
  }
  const tried = new Map();
  function fillPortraits(scope) {
    scope.querySelectorAll("[data-por]").forEach(el => {
      const path = el.dataset.por;
      if (!tried.has(path)) tried.set(path, window.TT.findArt(path));
      tried.get(path).then(url => { if (url && el.isConnected) { el.style.backgroundImage = `url("${new URL(url, document.baseURI).href}")`; el.classList.add("has-img"); } });
    });
  }

  /* ---------- the page ---------- */
  function field(key, label, type) {
    const v = prof[key];
    if (!editing) return esc(v);
    const r = RULES[key];
    const attrs = r[0] === "num" ? `type="number" min="${r[1]}" max="${r[2]}" inputmode="numeric"` : r[0] === "date" ? 'type="date"' :
      r[0] === "digits" ? `inputmode="numeric" maxlength="${r[1]}" pattern="\\d*"` : `maxlength="${r[1]}"`;
    return `<input class="pf-in pf-in--${type || "t"}" data-k="${key}" aria-label="${esc(label)}" ${attrs} value="${esc(v)}">`;
  }
  function render() {
    const t = THEMES[prof.theme];
    box.innerHTML = `<div class="pf" style="--pf-bg:${t.bg}">
  <div class="pf__crumb">// FRIENDS <span>/PROFILE</span></div>
  <div class="pf__card">
    <div class="pf__left">
      <div class="pf__id">
        <button class="pf__portrait" data-pf="portrait" aria-label="Change portrait">${portrait(prof.portrait, "pf-por--lg")}<i class="pf__edit-ic" aria-hidden="true">✎</i></button>
        <div>
          <p class="pf__name">${field("name", "Name", "name")}<span class="pf__tag">#${field("tag", "Tag", "tag")}</span></p>
          <p class="pf__awake"><span>▶▶ Awakening Day</span><b>${editing ? field("awake", "Awakening Day", "date") : esc(prof.awake)}</b></p>
          <p class="pf__uid">${editing ? `UID ${field("uid", "UID (optional, stays in this browser)", "uid")}` : prof.uid ? `UID ${esc(prof.uid)}` : '<span class="pf__muted">UID not set</span>'}</p>
        </div>
      </div>
      <div class="pf__levels">
        <p><span>Authority Level</span><b>${field("authority", "Authority Level", "n")}</b></p>
        <p><span>Exploration Level</span><b>${field("exploration", "Exploration Level", "n")}</b></p>
      </div>
      <div class="pf__story"><small>[STORY_PROGRESS]</small><b>${field("storyTitle", "Story title")}</b><span>${field("storySub", "Story chapter")}</span></div>
      <div class="pf__stats">
        <p><b>${field("operators", "Operators", "n")}</b><span>Operators</span></p>
        <p><b>${field("weapons", "Weapons", "n")}</b><span>Weapons</span></p>
        <p><b>${field("files", "Files", "n")}</b><span>Files</span></p>
      </div>
      <p class="pf__sec">Regional Development Summary</p>
      <div class="pf__regions">
        <p><span>Level</span><b>${field("valley", "Valley IV level", "n")}</b><em>Valley IV</em></p>
        <p><span>Level</span><b>${field("wuling", "Wuling level", "n")}</b><em>Wuling</em></p>
      </div>
    </div>
    <div class="pf__right">
      <div class="pf__panel pf__glory"><p class="pf__ph">Path of Glory</p><div class="pf__hexes">${Array.from({ length: 10 }, (_, i) => `<i class="pf__hex" style="--h:${i * 36}"></i>`).join("")}</div></div>
      <div class="pf__panel pf__show"><p class="pf__ph">ENDFIELD <small>MK-24</small></p>
        <div class="pf__showrow"><p class="pf__showl">Operator<br>Showcase</p>
        ${prof.showcase.map((n, i) => `<button class="pf__slot" data-pf="slot" data-i="${i}" aria-label="Showcase slot ${i + 1}: ${esc(n)}">${portrait(n, "pf-por--slot")}<span class="pf__slotname">${esc(n)}</span></button>`).join("")}</div></div>
      <div class="pf__panel pf__eow"><p class="pf__ph">Echoes of War</p><span>${field("eow", "Echoes of War season")}</span><b>${field("eowTitle", "Echoes of War title")}</b></div>
      <p class="pf__quote">“${field("quote", "Signature quote", "quote")}”</p>
    </div>
  </div>
  <div class="pf__bar">
    <span class="pf__note">Saved only in this browser. Nothing is uploaded.</span>
    <button class="pf__btn" data-pf="theme">Change Profile Theme <small>${esc(t.name)}</small></button>
    <button class="pf__btn pf__btn--y" data-pf="${editing ? "save" : "edit"}">${editing ? "Save" : "Edit profile"}</button>
    ${editing ? '<button class="pf__btn" data-pf="cancel">Cancel</button>' : '<button class="pf__btn" data-pf="reset">Reset</button>'}
  </div>
</div>`;
    fillPortraits(box);
  }

  /* ---------- portrait / showcase picker (the game's "// Portrait" dialog) ---------- */
  const dlg = document.createElement("div");
  dlg.className = "pf-dlg";
  dlg.setAttribute("role", "dialog");
  dlg.setAttribute("aria-modal", "true");
  document.body.appendChild(dlg);
  let pick = null, target = null;   // target: "portrait" or a showcase index
  function openPicker(t) {
    target = t;
    pick = t === "portrait" ? prof.portrait : prof.showcase[t];
    drawPicker();
    dlg.classList.add("on");
    const cur = dlg.querySelector(".pf-dlg__cell.on");
    (cur || dlg.querySelector(".pf-dlg__cell")).focus();
  }
  function drawPicker() {
    const title = target === "portrait" ? "Portrait" : `Showcase slot ${target + 1}`;
    dlg.setAttribute("aria-label", title);
    dlg.innerHTML = `<div class="pf-dlg__box">
  <p class="pf-dlg__title">// ${esc(title)}</p>
  <button class="pf-dlg__x" data-d="cancel" aria-label="Close">✕</button>
  <div class="pf-dlg__body">
    <div class="pf-dlg__gridwrap"><p class="pf-dlg__sub">${target === "portrait" ? "Change Portrait" : "Choose Operator"}</p>
      <div class="pf-dlg__grid">${OPS.map(o => `<button class="pf-dlg__cell${o.n === pick ? " on" : ""}" data-n="${esc(o.n)}" aria-pressed="${o.n === pick}" title="${esc(o.n)}">${portrait(o.n)}</button>`).join("")}</div></div>
    <div class="pf-dlg__prev">${portrait(pick, "pf-por--lg")}<b>${esc(pick)}</b></div>
  </div>
  <div class="pf-dlg__foot"><button data-d="cancel">Cancel <i>✕</i></button><button class="pf-dlg__ok" data-d="ok">Confirm <i>✓</i></button></div>
</div>`;
    fillPortraits(dlg);
  }
  function closePicker() { dlg.classList.remove("on"); const back = target === "portrait" ? $(".pf__portrait", box) : $(`.pf__slot[data-i="${target}"]`, box); if (back) back.focus(); }
  dlg.addEventListener("click", e => {
    if (e.target === dlg) return closePicker();
    const cell = e.target.closest(".pf-dlg__cell");
    if (cell && opNames.has(cell.dataset.n)) { pick = cell.dataset.n; drawPicker(); const c = dlg.querySelector(".pf-dlg__cell.on"); if (c) c.focus(); return; }
    const d = e.target.closest("[data-d]");
    if (!d) return;
    if (d.dataset.d === "ok" && opNames.has(pick)) {
      if (target === "portrait") prof.portrait = pick; else prof.showcase[target] = pick;
      save(); render(); updateBadge();
    }
    closePicker();
  });
  dlg.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); closePicker(); } }, true);

  /* ---------- page actions ---------- */
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-pf]");
    if (!b) return;
    const a = b.dataset.pf;
    if (a === "portrait") openPicker("portrait");
    else if (a === "slot") openPicker(+b.dataset.i);
    else if (a === "theme") { prof.theme = (prof.theme + 1) % THEMES.length; save(); render(); }
    else if (a === "edit") { editing = true; render(); const f = $(".pf-in", box); if (f) f.focus(); }
    else if (a === "cancel") { editing = false; render(); }
    else if (a === "save") {
      box.querySelectorAll(".pf-in").forEach(inp => { prof[inp.dataset.k] = clean(inp.dataset.k, inp.value); });
      editing = false; save(); render(); updateBadge();
    } else if (a === "reset") {
      if (b.dataset.confirm) { prof = Object.assign({}, DEFAULT, { showcase: DEFAULT.showcase.slice() }); save(); render(); updateBadge(); }
      else { b.dataset.confirm = "1"; b.textContent = "Tap again to reset"; setTimeout(() => { if (b.isConnected) { delete b.dataset.confirm; b.textContent = "Reset"; } }, 3000); }
    }
  });
  box.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("pf-in")) { e.preventDefault(); $('[data-pf="save"]', box).click(); } });

  /* ---------- the menu's player badge (and the phone chip) show the profile ---------- */
  const badge = $(".ef-badge");
  if (badge) {
    badge.setAttribute("data-action", "profile");
    badge.setAttribute("role", "button");
    badge.setAttribute("tabindex", "0");
    badge.setAttribute("aria-label", "Your profile");
    badge.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); badge.click(); } });
  }
  /* Show the whole name on the badge: shrink the text to fit its box instead of cutting it off with "…". */
  function fitName() {
    const el = $(".ef-badge__name"); if (!el) return;
    el.style.fontSize = "";
    const full = parseFloat(getComputedStyle(el).fontSize) || 24, room = el.clientWidth, need = el.scrollWidth;
    if (room && need > room) el.style.fontSize = Math.max(12, Math.floor(full * room / need * 10) / 10) + "px";
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitName());
  function updateBadge() {
    const set = (sel, t) => { const el = $(sel); if (el) el.textContent = t; };
    set(".ef-badge__name", prof.name.toUpperCase());
    fitName();
    set(".ef-badge__sub", `[ #${prof.tag} ]`);
    set(".ef-badge__lv", String(prof.authority));
    set(".ef-badge__uid", prof.uid ? `UID:${prof.uid}` : "EDIT PROFILE ›");
    const small = $(".ef-badge__permtxt small"), big = $(".ef-badge__permtxt b");
    if (small) small.textContent = "AUTHORITY";
    if (big) big.textContent = prof.authority >= 60 ? "MAXED" : `LV ${prof.authority}`;
    const av = $(".ef-badge__avatar");
    if (av) {
      let p = av.querySelector(".pf-por");
      av.firstChild && av.firstChild.nodeType === 3 && (av.firstChild.textContent = "");
      if (p) p.remove();
      av.insertAdjacentHTML("afterbegin", portrait(prof.portrait, "pf-por--badge"));
      fillPortraits(av);
    }
    set("#mMe", initials(prof.portrait));
  }
  render();
  updateBadge();
})();
