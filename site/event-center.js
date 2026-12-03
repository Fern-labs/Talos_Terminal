/* Talos Terminal: Event Center (the Events section) and live countdowns (Events and Banners).
   Layout loosely follows the in-game Event Center: a list of events on the left, the selected event on the right
   with a big title, a live countdown, a type pill, a summary and a rewards preview. Backgrounds are original
   generated art (no game assets). Times are server time; the viewer picks Asia / Americas / Europe.
   GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const { esc, color } = window.TT;   // site/safe.js
  const $ = (sel, root) => (root || document).querySelector(sel);

  /* ---------- server time ---------- */
  // Server clocks: Asia UTC+8, Americas UTC-5, Europe UTC+1. A version starts everywhere at once, when maintenance
  // ends (Nov 25, 12:00 UTC+8); later starts and ends follow each server's own clock.
  const SERVERS = { asia: { label: "Asia", off: 8 }, amer: { label: "Americas", off: -5 }, eu: { label: "Europe", off: 1 } };
  function guessServer() {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    return /^America\//.test(tz) ? "amer" : /^(Europe|Africa|Atlantic)\//.test(tz) ? "eu" : "asia";
  }
  let server = guessServer();
  try { const s = localStorage.getItem("tt-server"); if (s && SERVERS[s]) server = s; } catch (e) { /* storage may be blocked */ }
  const VERSION_START = Date.UTC(2026, 10, 25, 4, 0);   // 12:00 UTC+8
  const RESET = [4, 0];                                  // daily reset, used where only a date is announced
  function at(date, hm) {
    if (!date) return null;
    if (date === "2026-11-25" && (!hm || hm[0] === RESET[0])) return VERSION_START;
    const [y, m, d] = date.split("-").map(Number), t = hm || RESET;
    return Date.UTC(y, m - 1, d, t[0] - SERVERS[server].off, t[1]);
  }

  /* ---------- data ---------- */
  // rewards: [icon, label]; icons are drawn below. word/colours drive the generated art.
  const EVENTS = [
    { n: "Caps! Shrooms! FUNGI!", type: "Guide Event", s: "2026-11-25", e: "2026-12-23", word: "FUNGI", c: ["#c2557d", "#3b1d2e", "#ffb3cf"],
      sum: "Follow the guide through the Old Dam, the new mushroom-filled area outside Wuling, and meet its strange new wildlife.",
      rew: [["oro", "Oroberyl ×1200"], ["mark", "Mark of Perseverance ×7"]] },
    { n: "Roaming Wilderpaw", type: "Sign-in", s: "2026-11-25", e: "2026-12-23", word: "PAW", c: ["#c27b3b", "#2e1d10", "#ffd29a"],
      sum: "Log in during the event to collect limited Headhunting Permits for this version's banners.",
      rew: [["permit", "Limited HH Permit ×5"]] },
    { n: "I Dream of Honey Waffles", type: "Narrative", s: "2026-11-25", e: null, word: "WAFFLES", c: ["#d6a531", "#3a2a0c", "#ffe9a3"],
      sum: "Kay's story event. Investigate the hallucination-causing mushrooms with Rhodes Island's new arrival.",
      rew: [] },
    { n: "Array Building: Mend the Old Gash", type: "Building Event", s: "2026-11-25", e: "2027-01-06", word: "ARRAY", c: ["#2fb3a1", "#13302f", "#9ff5e6"],
      sum: "The Array Building mode stays permanently; its limited-time rebuilding missions expire with the event.",
      rew: [["oro", "Oroberyl ×1000"], ["mark", "Mark of Perseverance"], ["crate", "Adv. Progression Crate II"]] },
    { n: "Protocol Pass: Shroom World", type: "Protocol Pass", s: "2026-11-25", e: null, word: "PASS", c: ["#7b7f2e", "#22240d", "#e9f08a"],
      sum: "This version's pass track, including a 6★ weapon of your choice.",
      rew: [["weapon", "6★ Weapon of Choice (Raid Comet)"], ["sanity", "Sanity Med: Mound of Waffles"], ["theme", "Profile theme"]] },
    { n: "Echoes of War: Scattering", type: "New Season", s: "2026-11-25", e: "2026-12-16", word: "ECHOES", c: ["#a33a3a", "#2a1212", "#ffb0a0"],
      sum: "A new Echoes of War season begins.", rew: [] },
    { n: "Monumental Revelation: Tyranny", type: "Challenge", s: "2026-12-02", e: "2026-12-23", word: "TYRANNY", c: ["#6b4bb3", "#1b1330", "#cdb8ff"],
      sum: "The Umbral Monument boss challenge.",
      rew: [["oro", "Oroberyl ×1200"], ["crate", "Adv. Progression Crate II"], ["carrier", "Adv. Cognitive Carrier"]] },
    { n: "PIZZA-LA Collaboration", type: "Collaboration", region: "Japan", irl: true, s: "2026-12-03", e: "2027-01-31", word: "PIZZA", c: ["#c23b2a", "#2c110c", "#ffc2a6"],
      sum: "A real-world collaboration in Japan.", rew: [] },
    { n: "Sanity Supply", type: "Limited-time", s: "2026-12-09", e: "2026-12-31", word: "SANITY", c: ["#3f9a5a", "#11281a", "#b2f5c6"],
      sum: "Extra sanity to spend over the holidays.",
      rew: [["sanity", "Emergency Sanity Boosters"], ["permit", "Sanity Usage Permits"]] },
    { n: "Workers' Guards: Roll Call", type: "Free Operator", s: "2026-12-16", e: "2027-01-06", word: "MIMINO", c: ["#8a8f98", "#1e2126", "#e8edf5"],
      sum: "Recruit Mimino, a 5★ Physical Supporter, for free, along with her weapon Star of Tomorrow, both at max Potential.",
      rew: [["op", "Mimino (max Potential)"], ["weapon", "Star of Tomorrow"]] },
    { n: "Lucky Carrot's Games of Wonder", type: "Fun & Games", s: "2026-12-16", e: "2027-01-06", word: "CARROT", c: ["#e0782c", "#33190a", "#ffd0a8"],
      sum: "A set of mini-games for the holidays.",
      rew: [["oro", "Oroberyl ×1000"], ["mark", "Mark of Perseverance"], ["crate", "Adv. Progression Crate II"]] },
    { n: "RISE! MEGA ARENA!", type: "Challenge", s: "2026-12-16", e: "2027-01-06", word: "ARENA", c: ["#c99a2e", "#2b200a", "#ffe49a"],
      sum: "An arena challenge with an event portrait frame for clearing it.",
      rew: [["frame", "Event portrait frame"], ["oro", "Oroberyl ×1200"], ["crate", "Adv. Progression Crate II"]] },
    { n: "Ginza Mitsukoshi: Star-Rain Finale", type: "Collaboration", region: "Japan", irl: true, s: "2026-12-16", e: "2026-12-21", word: "GINZA", c: ["#3a6fb3", "#0f1b2e", "#b5d3ff"],
      sum: "A real-world collaboration in Tokyo.", rew: [] },
    { n: "Endmin! Let's Sort the Prezzies!", type: "Fun & Games", s: "2026-12-23", e: "2027-01-06", word: "PREZZIES", c: ["#b33a4a", "#2a0f14", "#ffb8c2"],
      sum: "A holiday sorting mini-game.", rew: [["oro", "Oroberyl"], ["creds", "T-Creds"]] },
    { n: "Delver of the Cryptic Special Edition", type: "Puzzle", s: "2026-12-26", e: null, word: "DELVER", c: ["#4b5fb3", "#121730", "#bcc8ff"],
      sum: "A special edition of the puzzle-solving mode.",
      rew: [["oro", "Oroberyl"], ["carrier", "Adv. Cognitive Carrier"], ["mark", "Mark of Perseverance"]] },
    { n: "Comic Market 109 (C109)", type: "Convention", region: "Japan", irl: true, s: "2026-12-29", e: "2026-12-31", word: "C109", c: ["#5a5a62", "#18181c", "#dcdce4"],
      sum: "An in-person convention appearance in Tokyo.", rew: [] },
  ];

  // Headhunting: operator banners, then weapon banners (Arsenal Issue). Banners end at 12:00 server time, which is
  // when the next phase opens. pair = the index of the paired banner (operator <-> signature weapon).
  const BANNERS = [
    { kind: "op", n: "Anvil, Backpack, Plus A Pot o'Honey", who: "Kay", tag: "Limited · New", s: ["2026-11-25"], e: ["2026-12-23", [12, 0]],
      rarity: 6, role: "Nature · Vanguard · Polearm", off: "Argent Flow, Si", pair: 3, c: ["#f0a92a", "#7a3f0c", "#ffe27a"],
      note: "Kay's debut. She fires honey waffles at mushrooms to open the way through the Old Dam." },
    { kind: "op", n: "To Every Wish Adrift", who: "Gilberta", tag: "Rerun · Phase 1", s: ["2026-11-25"], e: ["2026-12-16", [12, 0]],
      rarity: 6, role: "Nature · Supporter · Arts Unit", off: "", pair: 4, c: ["#2fa37c", "#0f3328", "#a8f2d4"],
      note: "Gilberta returns: a support who groups enemies and stacks debuffs." },
    { kind: "op", n: "Precious Scarlet", who: "Rossi", tag: "Rerun · Phase 2", s: ["2026-12-16", [12, 0]], e: ["2027-01-06", [12, 0]],
      rarity: 6, role: "Physical · Guard · Sword", off: "", pair: 5, c: ["#c2363c", "#2e0d10", "#ffb3b0"],
      note: "Rossi returns for the second half of Version 1.7." },
    { kind: "weapon", n: "Casual Roamer Issue", who: "Sweet Deal", tag: "Arsenal Issue", s: ["2026-11-25"], e: null,
      rarity: 6, role: "Kay's signature polearm", pair: 0, c: ["#d98a2b", "#3a1f08", "#ffd79a"], note: "Runs until the next version." },
    { kind: "weapon", n: "Floaty Traveler Issue", who: "Delivery Guaranteed", tag: "Arsenal Issue", s: ["2026-11-25"], e: ["2026-12-16", [12, 0]],
      rarity: 6, role: "Alongside Gilberta's rerun", pair: 1, c: ["#3a9c8a", "#10302b", "#b2efe2"], note: "" },
    { kind: "weapon", n: "Lupine Scarlet Issue", who: "Lupine Scarlet", tag: "Arsenal Issue", s: ["2026-12-16", [12, 0]], e: null,
      rarity: 6, role: "Alongside Rossi's rerun", pair: 2, c: ["#b8323a", "#2a0b0e", "#ffb0b4"], note: "Runs until the next version." },
    { kind: "weapon", n: "Seal of Jade Issue", who: "Jade Vessel", tag: "Arsenal Issue", s: ["2026-10-15"], e: ["2026-12-23", [12, 0]],
      rarity: 6, role: "Carried over from Version 1.6", c: ["#4f9a6a", "#132a1c", "#bdf0cf"], note: "" },
  ];
  const atArr = a => a ? (a[0] === "2026-10-15" ? Date.UTC(2026, 9, 15, 4, 0) : at(a[0], a[1])) : null;

  /* ---------- helpers ---------- */
  const fmtDate = (date) => new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const pad = n => String(n).padStart(2, "0");
  function cd(ms) {
    if (ms < 0) ms = 0;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return (d ? d + "d " : "") + pad(h) + "h " + pad(m) + "m " + pad(s % 60) + "s";
  }
  function state(start, end, now) { return now < start ? "soon" : end != null && now >= end ? "done" : "live"; }
  /** A countdown element: data-cd = target time, data-cd-pre = words before it. The ticker fills it every second. */
  const cdSpan = (target, pre, cls) => `<span class="${cls || ""}" data-cd="${target}" data-cd-pre="${esc(pre)}">${esc(pre)}${cd(target - Date.now())}</span>`;

  /* ---------- reward icons (original, simple shapes) ---------- */
  const ICON = {
    oro: '<path d="M20 4 33 12v16L20 36 7 28V12Z" fill="#e5484d"/><path d="M20 4v32M7 12l26 16M33 12 7 28" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>',
    permit: '<path d="M5 11h30v6a3 3 0 0 0 0 6v6H5v-6a3 3 0 0 0 0-6z" fill="#ffde00"/><path d="M15 11v18" stroke="#141414" stroke-dasharray="2 2"/>',
    mark: '<circle cx="20" cy="22" r="11" fill="#d6b16a"/><path d="M13 4h5l2 7-4 2zM27 4h-5l-2 7 4 2z" fill="#8a6f3a"/><circle cx="20" cy="22" r="6" fill="none" stroke="#fff" stroke-opacity=".6"/>',
    crate: '<path d="M6 13 20 6l14 7v15l-14 7-14-7z" fill="#b98b52"/><path d="M6 13l14 7 14-7M20 20v15" stroke="#5a3e1c" stroke-width="2" fill="none"/>',
    carrier: '<rect x="9" y="9" width="22" height="22" rx="3" fill="#4fb6e8"/><path d="M14 4v5M20 4v5M26 4v5M14 31v5M20 31v5M26 31v5M4 14h5M4 20h5M4 26h5M31 14h5M31 20h5M31 26h5" stroke="#4fb6e8" stroke-width="2"/><rect x="15" y="15" width="10" height="10" fill="#0e1011"/>',
    weapon: '<path d="M30 4 36 6 34 12 14 30l-4-4z" fill="#d9dde3"/><path d="M8 24l8 8-3 3-8-8zM4 33l3 3-3 1z" fill="#ffde00"/>',
    frame: '<rect x="5" y="5" width="30" height="30" fill="none" stroke="#ffde00" stroke-width="4"/><rect x="11" y="11" width="18" height="18" fill="#3a3d42"/>',
    sanity: '<path d="M15 4h10v8l7 16a5 5 0 0 1-5 8H13a5 5 0 0 1-5-8l7-16z" fill="#6cc46a"/><path d="M15 4h10" stroke="#fff" stroke-width="3"/>',
    op: '<circle cx="20" cy="13" r="7" fill="#ecebe4"/><path d="M6 36c1-10 7-14 14-14s13 4 14 14z" fill="#ecebe4"/>',
    creds: '<circle cx="20" cy="20" r="14" fill="#e3c35a"/><path d="M14 15h12M20 15v12" stroke="#5a4a14" stroke-width="3"/>',
    theme: '<rect x="5" y="8" width="30" height="24" rx="2" fill="#8a7fd6"/><path d="M5 28l9-9 7 7 5-5 9 9" fill="#c9c1ff"/><circle cx="27" cy="15" r="3" fill="#fff"/>',
  };
  const rewardTile = ([ic, label]) => `<div class="ec__rt" title="${esc(label)}"><svg viewBox="0 0 40 40" aria-hidden="true">${ICON[ic] || ""}</svg><span>${esc(label)}</span></div>`;

  /* ---------- image slots ----------
     Each event and banner looks for its own picture: art/events/<slug>.webp or .jpg, art/banners/<operator>.webp or
     .jpg (slug = the name in lower case, words joined by hyphens). When one loads it fades in over the generated art;
     when none exists the generated art stays. */
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const found = new Map();   // path -> Promise<url|null>
  function probe(path) {
    if (!found.has(path)) found.set(path, window.TT.findArt(path));
    return found.get(path);
  }
  /** Fills every [data-art] element under root whose picture exists. */
  function applyArt(scope) {
    scope.querySelectorAll("[data-art]").forEach(el => probe(el.dataset.art).then(url => {
      if (!url || !el.isConnected) return;
      el.style.setProperty("--img", `url("${new URL(url, document.baseURI).href}")`);   // absolute: CSS would resolve it against site.css
      el.classList.add("has-img");
    }));
  }

  /* ---------- generated art ---------- */
  function art(ev, small) {
    const [c1, c2] = ev.c;
    return `<span class="ec__art${small ? " ec__art--sm" : ""}" data-art="art/events/${slug(ev.n)}" style="--c1:${color(c1)};--c2:${color(c2)};--c3:${color(ev.c[2])}" aria-hidden="true">` +
      `<b class="ec__word">${esc(ev.word)}</b>` +
      (small ? "" : '<i class="ec__beam" style="left:58%"></i><i class="ec__beam" style="left:74%;animation-delay:-3s"></i>' +
        '<i class="ec__sq" style="left:62%;top:22%"></i><i class="ec__sq ec__sq--2" style="left:70%;top:30%"></i><i class="ec__sq" style="left:48%;top:64%;width:22px;height:22px"></i>') +
      "</span>";
  }

  /* ---------- Event Center ---------- */
  const root = $("#ttEC");
  if (!root) return;
  let selected = null, showEnded = false;

  function times(ev) { return { start: at(ev.s), end: at(ev.e) }; }
  /* Re-rendering replaces the markup, which would reset the side list and the page to the top.
     Remember where every scrolled box (and the page) was, and put them back. */
  function keepScroll(scope, fn) {
    const page = scope.closest(".tt__scroll");
    const top = page ? page.scrollTop : 0;
    const boxes = [...scope.querySelectorAll("*")].filter(el => el.scrollTop > 0).map(el => [el.className, el.scrollTop]);
    fn();
    boxes.forEach(([cls, y]) => { const el = cls && scope.getElementsByClassName(String(cls).split(" ")[0])[0]; if (el) el.scrollTop = y; });
    if (page) page.scrollTop = top;
  }
  function render() {
    const now = Date.now();
    // region-locked events (Japan collaborations and conventions) only show for the Asia server
    const visible = ev => !ev.region || server === "asia";
    const rows = EVENTS.map((ev, i) => Object.assign({ i }, times(ev))).map(r => Object.assign(r, { st: state(r.start, r.end, now) }));
    const shown = rows.filter(r => visible(EVENTS[r.i]));
    // real-world events (collaborations, conventions) get their own group
    const irlRows = shown.filter(r => EVENTS[r.i].irl && r.st !== "done").sort((a, b) => a.start - b.start);
    const liveRows = shown.filter(r => !EVENTS[r.i].irl && r.st === "live").sort((a, b) => (a.end || 9e15) - (b.end || 9e15));
    const soonRows = shown.filter(r => !EVENTS[r.i].irl && r.st === "soon").sort((a, b) => a.start - b.start);
    const doneRows = shown.filter(r => r.st === "done");
    if (selected == null || !visible(EVENTS[selected]) || (!showEnded && rows[selected].st === "done")) selected = (liveRows[0] || soonRows[0] || irlRows[0] || shown[0]).i;
    const item = r => {
      const ev = EVENTS[r.i];
      const soonFlag = (r.st === "live" && r.end && r.end - now < 3 * 864e5) || (r.st === "soon" && r.start - now < 2 * 864e5);
      return `<li><button class="ec__item${r.i === selected ? " on" : ""}${r.st === "done" ? " done" : ""}" data-i="${r.i}" aria-pressed="${r.i === selected}">` +
        art(ev, true) + (ev.irl ? '<b class="ec__irl">IRL</b>' : "") + `<span class="ec__name">${esc(ev.n)}</span>` +
        (r.st === "done" ? '<svg class="ec__check" viewBox="0 0 24 24" aria-label="Ended"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7 12 3.5 3.5L17 9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>' : "") +
        (soonFlag ? '<i class="ef-dot" title="Starting or ending soon"></i>' : "") + "</button></li>";
    };
    const r = rows[selected], ev = EVENTS[selected];
    const clock = r.st === "live" ? (r.end ? cdSpan(r.end, "Ends in ") : '<span>Runs until the next version</span>')
      : r.st === "soon" ? cdSpan(r.start, "Starts in ") : "<span>Ended</span>";
    root.innerHTML = `<div class="ec">
<aside class="ec__side" aria-label="Events">
  <p class="ec__kick">// EVENT CENTER</p>
  <p class="ec__sec">Live now <small>${liveRows.length}</small></p><ul>${liveRows.map(item).join("")}</ul>
  ${soonRows.length ? `<p class="ec__sec">Coming up <small>${soonRows.length}</small></p><ul>${soonRows.map(item).join("")}</ul>` : ""}
  ${irlRows.length ? `<p class="ec__sec ec__sec--irl">Real-world events <small>${irlRows.length}</small></p><ul>${irlRows.map(item).join("")}</ul>` : ""}
  ${doneRows.length ? `${showEnded ? `<p class="ec__sec">Ended <small>${doneRows.length}</small></p><ul>${doneRows.map(item).join("")}</ul>` : ""}
  <button class="ec__tab" data-ended>${showEnded ? "Hide ended" : "Show ended"}<kbd>${doneRows.length}</kbd></button>` : ""}
</aside>
<section class="ec__stage" aria-live="polite">
  ${art(ev)}
  <div class="ec__detail">
    <p class="ec__dk">Event details · Version 1.7</p>
    <h1 class="ec__title">${esc(ev.n)}</h1>
    <p class="ec__clock"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 6v6l4 2" stroke="#0e1011" stroke-width="2.4" fill="none"/></svg>${clock}</p>
    <span class="ec__type">${esc(ev.type)}</span>${ev.irl ? `<span class="ec__region"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="currentColor"/></svg>Real-world event · ${esc(ev.region)}</span>` : ev.region ? `<span class="ec__region">${esc(ev.region)} only</span>` : ""}
    <p class="ec__sum">${esc(ev.sum)}</p>
    <p class="ec__when">${fmtDate(ev.s)} – ${ev.e ? fmtDate(ev.e) : "next version"} · ${ev.irl ? `local dates in ${esc(ev.region)}` : `${SERVERS[server].label} server time${ev.s === "2026-11-25" ? "" : ", from daily reset"}`}</p>
    ${ev.rew.length ? `<div class="ec__rew"><p>Rewards preview</p><div class="ec__tiles">${ev.rew.map(rewardTile).join("")}</div></div>` : ev.irl ? '<p class="ec__norew"></p>' : '<p class="ec__norew">Rewards not announced in English yet.</p>'}
    ${serverPicker()}
  </div>
</section></div>`;
    applyArt(root);
  }
  // The region switch lives in Settings now; pages just say which server's clock they use.
  function serverPicker() {
    return `<p class="ec__srvnote">Times use the <b>${SERVERS[server].label}</b> server · <a href="#settings">Change in Settings</a></p>`;
  }
  root.addEventListener("click", e => {
    const it = e.target.closest(".ec__item");
    if (it) { selected = +it.dataset.i; keepScroll(root, render); const st = $(".ec__stage", root); if (st) st.scrollTop = 0; return; }
    if (e.target.closest("[data-ended]")) { showEnded = !showEnded; render(); }
  });

  /* ---------- Headhunting (Banners section) ---------- */
  const hh = $("#ttHH");
  let hhSel = null;
  /** "12-23 12:00 (UTC-5)" in the chosen server's clock. */
  function serverStamp(ms) {
    const t = new Date(ms + SERVERS[server].off * 3600e3), off = SERVERS[server].off;
    return `${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())} ${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())} (UTC${off >= 0 ? "+" : "−"}${Math.abs(off)})`;
  }
  function renderBanners() {
    if (!hh) return;
    const now = Date.now();
    const rows = BANNERS.map((b, i) => ({ i, b, s: atArr(b.s), e: atArr(b.e) })).map(r => Object.assign(r, { st: state(r.s, r.e, now) }));
    const shown = rows.filter(r => r.st !== "done");
    if (hhSel == null || rows[hhSel].st === "done") hhSel = (shown.find(r => r.st === "live") || shown[0] || rows[0]).i;
    const r = rows[hhSel], b = r.b, isOp = b.kind === "op";
    const theme = `--c1:${color(b.c[0])};--c2:${color(b.c[1])};--c3:${color(b.c[2])}`;
    const tab = x => `<li><button class="hh__tab${x.i === hhSel ? " on" : ""}" data-hh="${x.i}" aria-pressed="${x.i === hhSel}">
      <span class="ec__art ec__art--sm" data-art="art/banners/${slug(x.b.who)}" style="--c1:${color(x.b.c[0])};--c2:${color(x.b.c[1])};--c3:${color(x.b.c[2])}"><b class="ec__word">${esc(x.b.who.toUpperCase())}</b></span>
      <span class="hh__tabname">${esc(x.b.who)}</span>${x.st === "soon" ? '<small class="hh__soon">Soon</small>' : ""}</button></li>`;
    const timeLine = r.st === "live"
      ? (r.e ? `${cdSpan(r.e, "")} left. Ending at ${serverStamp(r.e)}` : "Live until the next version")
      : r.st === "soon" ? `${cdSpan(r.s, "Opens in ")}. Starting at ${serverStamp(r.s)}` : "Ended";
    hh.innerHTML = `<div class="hh">
<aside class="ec__side hh__side" aria-label="Banners">
  <p class="ec__kick">// HEADHUNTING</p>
  <ul>${shown.filter(x => x.b.kind === "op").map(tab).join("")}</ul>
  <p class="ec__sec">Arsenal Issue</p>
  <ul>${shown.filter(x => x.b.kind === "weapon").map(tab).join("")}</ul>
</aside>
<section class="hh__stage" style="${theme}" aria-live="polite">
  <div class="hh__art" data-art="art/banners/${slug(b.who)}"><b class="hh__ghost">${esc(b.who.toUpperCase())}</b><i class="ec__sq" style="left:56%;top:18%"></i><i class="ec__sq ec__sq--2" style="left:63%;top:27%"></i></div>
  <div class="hh__band"><b>${esc(b.who.toUpperCase())}</b></div>
  <div class="hh__top">
    <h1 class="hh__title">${esc(b.n)}</h1>
    <p class="hh__target"><span>${isOp ? "Target Operator" : "Target Weapon"}</span> Drop Rate UP</p>
    <p class="hh__time"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 6v6l4 2" stroke="#fff" stroke-width="2.4" fill="none"/></svg>${timeLine}</p>
    ${b.note ? `<p class="hh__note">${esc(b.note)}</p>` : ""}
  </div>
  <div class="hh__name">
    <p class="hh__nm"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m15 15 5 5" stroke="currentColor" stroke-width="2.6"/></svg>${esc(b.who)}</p>
    <p class="hh__stars" aria-label="${b.rarity} star">${"★".repeat(b.rarity)}</p>
    ${b.role ? `<p class="hh__role">${esc(b.role)}</p>` : ""}
    ${b.off ? `<p class="hh__off">Also up (off-rate 6★): ${esc(b.off)}</p>` : ""}
    <p class="hh__tagline">${esc(b.tag)}</p>
  </div>
  <div class="hh__pills">
    ${isOp ? `<button class="hh__pill" data-hh-op="${esc(b.who)}">Operator details <span aria-hidden="true">›</span></button>` : ""}
    ${b.pair != null ? `<button class="hh__pill" data-hh="${b.pair}">${isOp ? "Signature weapon" : "Operator banner"} <span aria-hidden="true">›</span></button>` : ""}
    <div class="hh__srv">${serverPicker()}</div>
  </div>
</section></div>`;
    applyArt(hh);
  }
  if (hh) hh.addEventListener("click", e => {
    const t = e.target.closest("[data-hh]");
    if (t) { hhSel = +t.dataset.hh; keepScroll(hh, renderBanners); const st = hh.querySelector(".hh__stage"); if (st) st.scrollTop = 0; return; }
    const op = e.target.closest("[data-hh-op]");
    if (op) {
      location.hash = "operators";
      if (window.TT.pickOp) window.TT.pickOp(op.dataset.hhOp);
      return;
    }
    onServer(e);
  });

  function onServer(e) {
    const b = e.target.closest("[data-server]");
    if (!b) return;
    server = b.dataset.server;
    try { localStorage.setItem("tt-server", server); } catch (err) { /* ignore */ }
    render();
    renderBanners();
    updateClock();
  }
  root.addEventListener("click", onServer);
  // shared with the title screen's server pill
  window.TT = Object.assign(window.TT || {}, {
    servers: SERVERS,
    getServer: () => server,
    banners: BANNERS, atArr: a => atArr(a),
    at: (date, hm) => at(date, hm), cdSpan: (t, pre, cls) => cdSpan(t, pre, cls),
    setServer: k => { if (!SERVERS[k]) return; server = k; try { localStorage.setItem("tt-server", k); } catch (err) { /* ignore */ } render(); renderBanners(); updateClock(); },
  });

  render();
  renderBanners();

  /* ---------- top bar: server clock, daily reset countdown, server date ---------- */
  const DAY = 864e5;
  function serverNow() { return new Date(Date.now() + SERVERS[server].off * 3600e3); }   // read with getUTC*
  function updateClock() {
    const t = serverNow(), hh = pad(t.getUTCHours()), mm = pad(t.getUTCMinutes());
    // next daily reset (04:00 server time)
    let reset = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), RESET[0], RESET[1]) - SERVERS[server].off * 3600e3;
    if (reset <= Date.now()) reset += DAY;
    const left = Math.max(0, reset - Date.now()), rh = Math.floor(left / 3600e3), rm = Math.floor(left % 3600e3 / 60e3);
    const date = t.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "2-digit" }).toUpperCase();
    const label = SERVERS[server].label;
    const put = (sel, text, title) => { const el = $(sel); if (el) { el.textContent = text; if (title) (el.parentElement || el).title = title; } };
    put(".ef-cur--a .ef-cur__num", hh + ":" + mm, label + " server time · press + to switch server");
    put(".ef-cur--b .ef-cur__num", rh + "h " + pad(rm) + "m", "Daily reset (04:00 " + label + " server time)");
    put(".ef-stamina b", date, label + " server date");
    // the yellow button shows which server is on and switches to the next one
    const btn = $(".ef-cur--a .ef-plus");
    if (btn) {
      const tag = { asia: "ASIA", amer: "NA", eu: "EU" }[server];
      let t = btn.querySelector(".ef-srv");
      if (!t) { t = document.createElement("span"); t.className = "ef-srv"; btn.appendChild(t); }
      t.textContent = tag;
      t.classList.toggle("ef-srv--long", tag.length > 2);
      btn.title = label + " server · tap to switch";
      btn.setAttribute("aria-label", label + " server, switch server");
    }
    // small captions under the readouts, so the numbers say what they are
    const cap = (sel, text) => {
      const c = $(sel); if (!c) return;
      let l = c.querySelector(".ef-cur__lbl");
      if (!l) { l = document.createElement("small"); l.className = "ef-cur__lbl"; c.appendChild(l); }
      l.textContent = text;
    };
    cap(".ef-cur--a", ({ asia: "ASIA", amer: "NA", eu: "EU" }[server]) + " SERVER TIME");
    cap(".ef-cur--b", "DAILY RESET IN");
    cap(".ef-stamina", "SERVER DATE");
    layoutTopBar();
    put("#mClock", hh + ":" + mm); put("#mServer", label + " time"); put("#mReset", rh + "h " + pad(rm) + "m"); put("#mDate", date);
  }
  /** Places each "+" just after its value and centres the pair over the disc. The values' widths depend on the font,
      so this measures them (layout px: the scene's 3D transforms don't change offsetWidth). */
  const TOP_CENTER = 980, GAP = 14, PAIR_GAP = 46, BADGE = 26, PLUS_R = 21.9, NUM_X = 32.45, NUM_SCALE = 1.06;
  function layoutTopBar() {
    const curs = [".ef-cur--a", ".ef-cur--b"].map(c => $(c));
    if (curs.some(c => !c)) return;
    const spans = curs.map(c => {
      const num = c.querySelector(".ef-cur__num"), plus = c.querySelector(".ef-plus");
      const plusX = NUM_X + num.offsetWidth * NUM_SCALE + GAP + PLUS_R;
      plus.style.left = plusX.toFixed(1) + "px";
      return BADGE + plusX + PLUS_R;   // from the badge's left edge to the plus's right edge
    });
    const left = TOP_CENTER - (spans[0] + PAIR_GAP + spans[1]) / 2;
    curs[0].style.left = (left + BADGE).toFixed(1) + "px";
    curs[1].style.left = (left + spans[0] + PAIR_GAP + BADGE).toFixed(1) + "px";
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutTopBar);

  updateClock();
  (function everyMinute() { setTimeout(() => { if (!document.hidden) updateClock(); everyMinute(); }, 60e3 - Date.now() % 60e3 + 50); })();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateClock(); });
  // the yellow "+" (and the clock chip on phones) switches server
  document.addEventListener("ef-action", e => {
    if (e.detail.action !== "topup-a") return;
    const keys = Object.keys(SERVERS);
    window.TT.setServer(keys[(keys.indexOf(server) + 1) % keys.length]);
  });

  /* ---------- the ticker: every second while a panel is open ---------- */
  setInterval(() => {
    const panel = $("#tt");
    if (!panel || !panel.classList.contains("on") || document.hidden) return;
    const now = Date.now();
    let crossed = false;
    panel.querySelectorAll("[data-cd]").forEach(el => {
      const left = +el.dataset.cd - now;
      if (left <= 0) crossed = true;
      el.textContent = el.dataset.cdPre + cd(left);
    });
    panel.querySelectorAll("[data-meter]").forEach(el => {
      const [s, e] = el.dataset.meter.split(",").map(Number);
      el.style.width = Math.max(0, Math.min(100, (now - s) / (e - s) * 100)).toFixed(2) + "%";
    });
    if (crossed) { render(); renderBanners(); }   // an event started or ended: move it between the lists
  }, 1000);
})();
