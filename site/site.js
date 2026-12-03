/* Talos Terminal: the wiki behind the menu. Listens for the menu's ef-action events, opens the matching section
   in a terminal panel over the menu, keeps the section in location.hash, and fills the menu's readouts with live
   numbers (banner days left, live events, days to the anniversary). Data current as of Nov 30, 2026.
   GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";

  /* ---------- data ---------- */
  const EL = { Physical: "var(--phys)", Heat: "var(--heat)", Cryo: "var(--cryo)", Electric: "var(--elec)", Nature: "var(--nat)" };
  const OPS = [
    ["Endministrator", 6, "Physical", "Guard", "1.0"], ["Ardelia", 6, "Nature", "Supporter", "1.0"], ["Laevatain", 6, "Heat", "Striker", "1.0"],
    ["Yvonne", 6, "Cryo", "Striker", "1.0"], ["Last Rite", 6, "Cryo", "Striker", "1.0"], ["Ember", 6, "Heat", "Defender", "1.0"],
    ["Gilberta", 6, "Nature", "Supporter", "1.0"], ["Lifeng", 6, "Physical", "Guard", "1.0"], ["Pogranichnik", 6, "Physical", "Vanguard", "1.0"],
    ["Alesh", 5, "Cryo", "Vanguard", "1.0"], ["Arclight", 5, "Electric", "Vanguard", "1.0"], ["Avywenna", 5, "Electric", "Striker", "1.0"],
    ["Chen Qianyu", 5, "Physical", "Guard", "1.0"], ["Da Pan", 5, "Physical", "Striker", "1.0"], ["Perlica", 5, "Electric", "Caster", "1.0"],
    ["Snowshine", 5, "Cryo", "Defender", "1.0"], ["Wulfgard", 5, "Heat", "Caster", "1.0"], ["Xaihi", 5, "Cryo", "Supporter", "1.0"],
    ["Akekuri", 4, "Heat", "Vanguard", "1.0"], ["Antal", 4, "Electric", "Supporter", "1.0"], ["Catcher", 4, "Physical", "Defender", "1.0"],
    ["Estella", 4, "Cryo", "Guard", "1.0"], ["Fluorite", 4, "Nature", "Caster", "1.0"],
    ["Tangtang", 6, "Cryo", "Caster", "1.1"], ["Rossi", 6, "Physical", "Guard", "1.1"], ["Zhuang Fangyi", 6, "Electric", "Striker", "1.2"], ["Arcane", 6, "Nature", "Caster", "1.4"],
    ["Typhoeus", 6, "Nature", "Striker", "1.5"], ["Purrchena", 5, "Physical", "Defender", "1.5"], ["Si", 6, "Cryo", "Supporter", "1.6"], ["Argent Flow", 6, "Electric", "Guard", "1.6"],
    ["Kay", 6, "Nature", "Vanguard", "1.7"], ["Mimino", 5, "Physical", "Supporter", "1.7"],
    ["Camille", 6, "Heat", "Vanguard", ""], ["Liino", 6, "Electric", "Supporter", ""], ["Mi Fu", 6, "Physical", "Guard", ""],
  ].map(([n, r, e, c, v]) => ({ n, r, e, c, v }));
  window.TT.ops = OPS;

  const EVENTS = [
    ["Caps! Shrooms! FUNGI!", "Guide event", "2026-11-25", "2026-12-23", "Tour the new Old Dam area. Oroberyl ×1200, Mark of Perseverance ×7."],
    ["Roaming Wilderpaw", "Sign-in", "2026-11-25", "2026-12-23", "Log in for 5 limited Headhunting Permits."],
    ["I Dream of Honey Waffles", "Narrative", "2026-11-25", null, "Kay's story event in the mushroom-filled dam. Runs until the next version."],
    ["Array Building: Mend the Old Gash", "Building", "2026-11-25", "2027-01-06", "Oroberyl ×1000, Mark of Perseverance, Advanced Progression Selection Crate II."],
    ["Protocol Pass: Shroom World", "Protocol Pass", "2026-11-25", null, "Includes a 6★ Weapon of Choice supply (Raid Comet)."],
    ["Echoes of War: Scattering", "New season", "2026-11-25", "2026-12-16", "New Echoes of War season."],
    ["Monumental Revelation: Tyranny", "Challenge", "2026-12-02", "2026-12-23", "Umbral Monument boss challenge. Oroberyl ×1200, Advanced Cognitive Carrier."],
    ["PIZZA-LA collaboration", "Collaboration", "2026-12-03", "2027-01-31", "Real-world collab in Japan."],
    ["Sanity Supply", "Limited-time", "2026-12-09", "2026-12-31", "Emergency Sanity Boosters and Sanity Usage Permits."],
    ["Workers' Guards: Roll Call", "Free operator", "2026-12-16", "2027-01-06", "Get Mimino and her weapon Star of Tomorrow free, both at max Potential."],
    ["Lucky Carrot's Games of Wonder", "Fun & games", "2026-12-16", "2027-01-06", "Oroberyl ×1000 plus progression crates."],
    ["RISE! MEGA ARENA!", "Challenge", "2026-12-16", "2027-01-06", "Event portrait frame, Oroberyl ×1200."],
    ["Ginza Mitsukoshi: Star-Rain Finale", "Collaboration", "2026-12-16", "2026-12-21", "Real-world collab in Japan."],
    ["Endmin! Let's Sort the Prezzies!", "Fun & games", "2026-12-23", "2027-01-06", "Holiday mini-game. Oroberyl, T-Creds."],
    ["Delver of the Cryptic Special Edition", "Puzzle", "2026-12-26", null, "Puzzle-solving mode. Oroberyl, Advanced Cognitive Carrier."],
    ["Comic Market 109 (C109)", "Offline", "2026-12-29", "2026-12-31", "In-person convention appearance."]];


  // Lore page outline (in progress): planned sections, filled in later.
  const LORE = [
    ["Terra and Originium", "The world of the original Arknights, and the crystal that powers it and endangers it."],
    ["From Terra to Talos-II", "How people came to Talos-II, and what they found there."],
    ["Endfield Industries", "Who the Endministrator works for, and what the company is trying to do."],
    ["Peoples and factions", "The groups, races and organizations you meet in Endfield."],
    ["Who's who", "Short backgrounds for operators who also appear in, or link back to, the original game."],
    ["Glossary", "Terms the game uses without explaining them."]];

  const COMMUNITY = [
    ["Tools and databases", [
      ["datafield.cc", "https://datafield.cc/", "Calculated operator builds: ranked weapons, gear sets, skill priority and teams. Our Operators page builds come from here."],
      ["Warfarin Wiki", "https://warfarin.wiki/en", "Fan-made wiki and database: operators, weapons, gear, enemies, missions and story."],
      ["Warfarin Studio", "https://studio.warfarin.wiki/", "Browser viewer for the game's 3D models and animations: operators, weapons, enemies and facilities."]]],
    ["YouTube", [
      ["KyoStinV: Endfield playlist", "https://www.youtube.com/playlist?list=PLNgrku2z_iBm4EHhOM8E2fcosAFY_T5m-", "KyoStinV's Endfield videos. The Factory tile on the menu opens this playlist."]]],
    ["Reddit", [
      ["r/Endfield: top this week", "https://www.reddit.com/r/Endfield/top/?t=week", "The most upvoted posts of the week on the main Arknights: Endfield subreddit."],
      ["r/Endfield: newest", "https://www.reddit.com/r/Endfield/new/", "Fresh posts, questions and discussion as they come in."]]],
    ["Twitch", [
      ["Live now on Twitch", "https://www.twitch.tv/directory/category/arknights-endfield", "Everyone streaming Arknights: Endfield right now."]]]];

  const VERSIONS = [
    ["1.0", "Zeroth Directive", "2026-01-22", "Global launch on PC, PS5, iOS and Android."],
    ["1.1", "Old Deep Water Dies, by Rising Tide It is Denied", "2026-03-12", "Tangtang and Rossi; hydro-industrial systems."],
    ["1.2", "At the Wake of Spring", "2026-04-17", "Zhuang Fangyi joins; new areas."],
    ["1.3", "Sketches of Lost Heirlooms", "2026-06-05", "New area; Contingency Contract debuts."],
    ["1.4", "Homecoming", "2026-07-16", "Half-anniversary and the biggest main-story map expansion since launch; Arcane."],
    ["1.5", "Dreamscape of Wind and Snow", "2026-09-02", "The Snowy Forest, Suiming's time loop, Purrchena and Typhoeus."],
    ["1.6", "Sanctuary of Ink", "2026-10-15", "Si and Argent Flow; Steam launch; Contingency Contract Season 2."],
    ["1.7", "Meeting You in the World o'Shrooms", "2026-11-25", "Kay, free Mimino, and the Old Dam in Wuling."],
    ["2.0", "Gypsosia chapter", "2027", "Rhodes Island arrives: four new maps including the landship, ten new companions and new modes. Date not announced. 1st Anniversary festival Jan 9–10, 2027."]];

  window.TT.versions = VERSIONS;

  /* ---------- helpers ---------- */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const D = s => new Date(s + "T00:00:00");
  const fmt = s => D(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const days = s => Math.ceil((D(s) - today) / 864e5);
  const status = (s, e) => D(s) > today ? "soon" : (e && D(e) < today ? "done" : "live");
  const { esc, color, url, EXT } = window.TT;   // site/safe.js
  window.TT.EL = { Physical: "#a6a6a0", Heat: "#ff6a3d", Cryo: "#4fb6e8", Electric: "#b98cff", Nature: "#6cc46a" };
  const $ = (sel, root) => (root || document).querySelector(sel);

  /* ---------- panel markup ---------- */
  const PAGES = [["operators", "Operators"], ["banners", "Banners"], ["events", "Events"], ["community", "Community"], ["updates", "Updates"], ["streams", "Livestreams"], ["profile", "Profile"], ["credits", "Credits"]];
  const panel = document.createElement("div");
  panel.className = "tt"; panel.id = "tt"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-label", "Talos Terminal");
  panel.innerHTML = `
<div class="tt__bar">
  <button class="tt__back" id="ttBack"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 1 3 7l6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>MENU</button>
</div>
<div class="tt__scroll" id="ttScroll"><div class="tt__wrap">
  <section class="tt__view" data-view="operators"><div id="ttOP"></div></section>
  <section class="tt__view" data-view="banners"><div id="ttHH"></div></section>
  <section class="tt__view" data-view="teams"><div id="ttTM"></div></section>
  <section class="tt__view" data-view="events"><div id="ttEC"></div></section>
  <section class="tt__view" data-view="settings"><div id="ttSettings"></div></section>
  <section class="tt__view" data-view="tierlist"><div id="ttTier"></div></section>
  <section class="tt__view" data-view="factory"><div id="ttFactory"></div></section>
  <section class="tt__view" data-view="free"><div id="ttFree"></div></section>
  <section class="tt__view" data-view="planner"><div id="ttPlan"></div></section>
  <section class="tt__view" data-view="gacha"><div id="ttGacha"></div></section>
  <section class="tt__view" data-view="contact"><div id="ttContact"></div></section>
  <section class="tt__view" data-view="siteupdates"><div id="ttSiteLog"></div></section>
  <section class="tt__view" data-view="lore">
    <p class="tt__kicker">LORE ARCHIVE</p><h1>Arknights lore</h1>
    <div class="lr__wip" role="note"><b>IN PROGRESS</b><span>This page is being built by Talos Terminal Industries.</span></div>
    <p class="tt__lede">The story behind Arknights: Endfield, written for players who only play Endfield and never played the original Arknights.</p>
    <div class="lr">${LORE.map(([t, d]) => `<div class="lr__sec"><h2>${esc(t)}</h2><p>${esc(d)}</p><small>Coming soon</small></div>`).join("")}</div>
  </section>
  <section class="tt__view" data-view="community">
    <p class="tt__kicker">COMMUNITY</p><h1>Community</h1>
    <p class="tt__lede">Fan-made tools, wikis and places to talk about Arknights: Endfield. These sites are run by other fans, not by this site or GRYPHLINE.</p>
    <div id="ttCommunity"></div>
  </section>
  <section class="tt__view" data-view="updates">
    <p class="tt__kicker">ARCHIVE</p><h1>Update history</h1>
    <p class="tt__lede">Every major version since the January 22, 2026 global launch, and what's next.</p>
    <div class="tl" id="ttTimeline"></div>
  </section>
  <section class="tt__view" data-view="streams">
    <p class="tt__kicker">BROADCASTS</p><h1>Dev livestreams</h1>
    <p class="tt__lede">Official special programs, shown in your own time zone. A countdown appears as soon as the next one is announced.</p>
    <div id="ttStreams"></div>
  </section>
  <section class="tt__view" data-view="profile"><div id="ttProfile"></div></section>
  <section class="tt__view" data-view="credits">
    <p class="tt__kicker">// CREDITS & ABOUT</p><h1>Credits & about</h1>
    <div class="prose">
      <p>Talos Terminal is an unofficial fan site for Arknights: Endfield. It isn't affiliated with, endorsed by or connected to GRYPHLINE, Hypergryph or the Arknights: Endfield team. Arknights: Endfield and related names are trademarks of their owners.</p>
      <div class="ab__notice"><b>A fan-made collection</b><p>This site gathers Arknights: Endfield information from many community sources and the game's official announcements in one place, and credits them throughout. If we've missed crediting your content, or you'd like it taken off the site, please <a href="#contact">contact us</a> and it will be fixed or removed.</p></div>
      <h2>Menu credits and license</h2>
      <p>The home menu is built on <a href="https://github.com/ccdr4gon/endfield_menu" ${EXT}>Endfield Menu</a> by ccdr4gon, a fan recreation of the game's main menu, used under the GNU General Public License v3.0 or later. This site as a whole is distributed under the same license. Its full, unminified source is on <a href="https://github.com/Fern-labs/Talos_Terminal" ${EXT}>GitHub</a> and is also served with the site: see <a href="LICENSE.txt">LICENSE.txt</a> and <a href="README.md">README.md</a>, and every script under <code>components/</code> and <code>site/</code>.</p>
      <p>Changes from the original:</p>
      <ul>
        <li>The upstream files traced from the game's artwork (button icons, background colour field and card contour lines) are not used. Original icons, a generated background and generated contour lines replace them.</li>
        <li>Labels, readouts and the news carousel show this site's content in English.</li>
        <li>The menu's buttons open the wiki sections in this panel.</li>
      </ul>
      <h2>Build data</h2>
      <p>Operator builds come from <a href="https://datafield.cc/" ${EXT}>datafield.cc</a>, a community hobby project that calculates them. That covers ranked weapons, gear sets, skill priority, recommended teammates and teams. All credit for those calculations goes to the datafield team. Their numbers come from simulations and may contain errors. Each operator's build panel links to its datafield page. The builds were last copied on Dec 1, 2026; check datafield for their latest numbers. Pogranichnik's gear set comes from <a href="https://www.icy-veins.com/arknights-endfield/pogranichnik-guide-best-builds" ${EXT}>Icy Veins</a>, because datafield doesn't list one yet.</p>
      <h2>Sources</h2>
      <p>Event, banner and version dates come from GRYPHLINE's announcements as reported by Game8, Gematsu and community trackers. Data is current as of Nov 30, 2026.</p>
    </div>
  </section>
</div></div>`;
  document.body.appendChild(panel);


  /* ---------- renderers ---------- */
  // The Operators screen (roster + build panel) is rendered by operators.js.


  // Banners and weapon banners are rendered (with live countdowns) by event-center.js.

  $("#ttCommunity").innerHTML = COMMUNITY.map(([h, links]) => `<h2 class="cm__h">${esc(h)}</h2><div class="cm">${links.map(([t, u, d]) =>
    `<a class="cm__card" href="${esc(url(u))}" target="_blank" ${EXT}><b>${esc(t)}</b><small>${esc(new URL(u).hostname.replace(/^www\./, ""))}</small><span>${esc(d)}</span><i aria-hidden="true">OPEN ↗</i></a>`).join("")}</div>`).join("") +
    `<p class="tt__note">Live Reddit posts and a list of who's streaming can't load here yet: this host blocks requests to other sites. They can be added once the site moves to its own hosting.</p>`;
  $("#ttTimeline").innerHTML = VERSIONS.slice().reverse().map(([v, n, d, t]) =>
    `<div class="${v === "1.7" ? "cur" : v === "2.0" ? "next" : ""}"><b>${esc(v)} · ${esc(n)}</b><small>${d.length > 4 ? D(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Expected " + d}</small><p>${esc(t)}</p></div>`).join("");


  /* ---------- routing ---------- */
  // menu action -> [page, optional anchor]
  const ROUTE = { operators: ["operators"], events: ["events"], banners: ["banners"], community: ["community"], updates: ["updates"],
    teams: ["teams"], tierlist: ["tierlist"], settings: ["settings"], factory: ["factory"], lore: ["lore"], planner: ["planner"], gacha: ["gacha"], contact: ["contact"], siteupdates: ["siteupdates"],
    gift: ["free"], next: ["updates"], streams: ["streams"], profile: ["profile"], credits: ["credits"], news: ["events"], "topup-b": ["events"], stamina: ["events"] };
  const FREE_ON = (window.TT_CONFIG || {}).freeOp !== false;   // site/config.js
  const VALID = new Set(PAGES.map(p => p[0]).concat("teams", "tierlist", "settings", "factory", "lore", "planner", "gacha", "contact", "siteupdates", FREE_ON ? "free" : []));
  if (!FREE_ON) delete ROUTE.gift;

  function show(page, anchor) {
    if (!VALID.has(page)) { panel.classList.remove("on"); return; }
    panel.querySelectorAll(".tt__view").forEach(v => v.classList.toggle("on", v.dataset.view === page));
    panel.classList.add("on");
    const sc = $("#ttScroll"); sc.scrollTop = 0;
    if (anchor) { const a = document.getElementById(anchor); if (a) requestAnimationFrame(() => a.scrollIntoView({ block: "start" })); }
    $("#ttBack").focus({ preventScroll: true });
  }
  function go(page, anchor) {
    if (("#" + page) === location.hash) show(page, anchor);
    else { pendingAnchor = anchor; location.hash = page; }
  }
  let pendingAnchor = null;
  function fromHash() {
    const h = location.hash.slice(1);
    if (VALID.has(h)) show(h, pendingAnchor); else panel.classList.remove("on");
    pendingAnchor = null;
  }
  function backToMenu() { if (location.hash && location.hash !== "#home") location.hash = "home"; panel.classList.remove("on"); }

  // External links some menu buttons open (in a new tab, from the click that triggered them).
  // Tiles that open another site in a new tab. Source = this site's code on GitHub (GPL source offer).
  const EXTERNAL = { source: "https://github.com/Fern-labs/Talos_Terminal" };
  function openExternal(href) {
    const a = document.createElement("a");
    a.href = url(href); a.target = "_blank"; a.rel = "noopener noreferrer";
    document.body.appendChild(a); a.click(); a.remove();
  }
  document.addEventListener("ef-action", e => {
    const ext = EXTERNAL[e.detail.action];
    if (ext) { openExternal(ext); return; }
    const r = ROUTE[e.detail.action]; if (r) go(r[0], r[1]);
  });
  panel.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
  // iOS only shows :active pressed states once the page listens for touches
  document.addEventListener("touchstart", () => {}, { passive: true });
  $("#ttBack").addEventListener("click", backToMenu);
  // Esc closes the panel first; the menu's own Esc handling only runs when no panel is open
  document.addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("on")) { e.stopImmediatePropagation(); backToMenu(); } }, true);
  addEventListener("hashchange", fromHash);
  fromHash();

  /* ---------- live readouts on the menu ---------- */
  const live = EVENTS.filter(x => status(x[2], x[3]) === "live").length;
  const set = (sel, text, title) => { const el = $(sel); if (!el) return; el.textContent = text; if (title) (el.closest("[class*=ef-]") || el).title = title; };
  // the top bar's server clock, reset countdown and date are kept by event-center.js (it owns the server choice)
  set("#ttAnnivN", String(Math.max(0, days("2027-01-09"))), "Days until the 1st Anniversary festival");

  /* ---------- map in the disc well ---------- */
  const MAP_SVG = `<svg class="tt-map" viewBox="0 0 1000 1000" aria-hidden="true">
  <defs><pattern id="ttHex" width="44" height="38" patternUnits="userSpaceOnUse"><path d="M11 0h22l11 19-11 19H11L0 19z" fill="none" stroke="#ffffff" stroke-opacity=".05" stroke-width="1.5"/></pattern>
  <radialGradient id="ttGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffde00" stop-opacity=".10"/><stop offset="1" stop-color="#ffde00" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="1000" fill="url(#ttHex)"/><circle cx="500" cy="500" r="420" fill="url(#ttGlow)"/>
  <g fill="#2b2f2e" stroke="#7d8278" stroke-opacity=".55" stroke-width="3">
    <path d="M250 430c50-80 170-100 240-60s80 100 160 92 116 60 80 124-140 80-220 60-100 40-180 8-140-120-80-224z"/>
    <path d="M580 250c44-20 104-8 116 32s-36 60-80 56-68-68-36-88z"/>
    <path d="M300 690c36-16 80 0 80 32s-48 44-80 28-32-48 0-60z"/>
  </g>
  <g stroke="#ffde00" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 10" fill="none"><path d="M370 470L650 560M650 560L640 320"/></g>
  <g font-family="Rajdhani, sans-serif" font-weight="700" font-size="30" fill="#ecebe4">
    <circle cx="370" cy="470" r="12" fill="#ffde00"/><text x="392" y="462">VALLEY IV</text>
    <circle cx="650" cy="560" r="12" fill="#ffde00"/><text x="672" y="552">WULING</text>
    <path d="M640 302l16 18-16 18-16-18z" fill="#fd7500"/><text x="540" y="282" fill="#fd7500">OLD DAM · NEW</text>
  </g>
  <text x="500" y="160" text-anchor="middle" font-family="Rajdhani, sans-serif" font-weight="700" font-size="40" fill="#ecebe4" fill-opacity=".9" letter-spacing="6">TALOS-II</text>
</svg>`;
  const map = $(".ef-core__map");
  if (map) map.insertAdjacentHTML("beforeend", MAP_SVG);

  /* ---------- portrait phone home (shown by CSS on narrow portrait screens) ---------- */
  const M_CARDS = [["operators", "Operators", "art-card-operators", "203 36 70 70"], ["events", "Events", "art-card-events", "203 36 70 70"],
    ["banners", "Banners", "art-card-headhunt", "195 30 78 78", true], ["community", "Community", "art-card-community", "203 36 70 70"]];
  const M_TILES = [["tierlist", "Tier list"], ["factory", "Factory"], ["teams", "Teams"], ["lore", "Lore"], ["planner", "Pull planner"],
    ["gift", "Free op"], ["gacha", "Gacha sim"], ["streams", "Streams"], ["credits", "Credits"], ["settings", "Settings"],
    ["contact", "Contact"], ["siteupdates", "Site updates"]];
  if ((window.TT_CONFIG || {}).freeOp === false) M_TILES.splice(M_TILES.findIndex(t => t[0] === "gift"), 1);
  const M_NEWS = [["VER 1.7 · World o'Shrooms is live", "#4f5a3d", "#1a2016"], ["Kay banner · ends Dec 23", "#5c5420", "#1d1a0b"],
    ["Free Mimino · from Dec 16", "#3d4f63", "#161c24"], ["1st Anniversary · Jan 9–10, 2027", "#7e3d49", "#23191f"],
    ["Ver 2.0 · Rhodes Island returns", "#5a4a2f", "#221c12"]];
  const mobileHome = document.createElement("main");
  mobileHome.className = "tt-m"; mobileHome.setAttribute("aria-label", "Talos Terminal home");
  mobileHome.innerHTML = `
<header class="m-top">
  <div class="m-brand"><i>T</i><span><b>TALOS TERMINAL</b><small>Arknights: Endfield fan hub · v1.7</small></span><button class="m-me" data-action="profile" aria-label="Your profile"><b id="mMe">E</b></button></div>
  <div class="m-read">
    <button data-action="topup-a" class="m-chip" title="Tap to switch server"><svg viewBox="-26 -24 52 48" aria-hidden="true"><use href="#art-counter-a"></use></svg><b id="mClock">--:--</b><small id="mServer">server time</small></button>
    <button data-action="topup-b" class="m-chip"><svg viewBox="-26 -26 52 52" aria-hidden="true"><use href="#art-counter-b"></use></svg><b id="mReset">--</b><small>daily reset</small></button>
    <button data-action="stamina" class="m-chip"><svg viewBox="-50 -50 105 95" aria-hidden="true"><use href="#art-stamina"></use></svg><b id="mDate">--</b><small>server date</small></button>
  </div>
</header>
<section class="m-news" aria-label="Breaking news">
  <span class="m-news__head">BREAKING NEWS</span>
  <div class="m-news__track" id="mNews">${M_NEWS.map(([c, c1, c2]) => `<button class="m-news__slide" data-action="news" style="background:linear-gradient(115deg,${c1},${c2} 72%)">${esc(c)}</button>`).join("")}</div>
  <div class="m-news__bars">${M_NEWS.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
</section>
<section class="m-disc">
  <div class="m-disc__well">${MAP_SVG.replace(/tt(Hex|Glow)/g, "ttm$1")}</div>
  <svg class="m-disc__rings" viewBox="0 0 1000 1000" aria-hidden="true">
    <circle cx="500" cy="500" r="474" fill="none" stroke="#F08D36" stroke-width="2.5" stroke-dasharray="1200 80 4 14 4 14 4 80"/>
    <path d="M154 156A490 490 0 0 1 380 25M24 380A490 490 0 0 0 60 720M845 140A490 490 0 0 1 990 470" fill="none" stroke="#fff" stroke-width="14"/>
  </svg>
  <button class="m-patch" data-action="updates"><i></i>PATCH<b>1.7</b></button>
  <span class="m-anniv"><b>${Math.max(0, days("2027-01-09"))}</b> days to 1st Anniversary</span>
</section>
<div class="m-btns">
  <button data-action="events"><svg viewBox="772 881 42 42" aria-hidden="true"><use href="#art-disc-plan"></use></svg>EVENTS</button>
  <button data-action="banners">BANNERS<svg viewBox="1130 866 44 44" aria-hidden="true"><use href="#art-disc-brief"></use></svg></button>
</div>
<nav class="m-cards" aria-label="Main sections">${M_CARDS.map(([a, t, art, vb, noted]) => `<button class="m-card" data-action="${a}"><svg viewBox="${vb}" aria-hidden="true">${noted ? `<use href="#${art}-ring" fill="#E8C800"></use>` : ""}<use href="#${art}"></use></svg><span>${t}</span></button>`).join("")}</nav>
<nav class="m-tiles" aria-label="More">${M_TILES.map(([a, t]) => `<button class="m-tile" data-action="${a}"><svg viewBox="31 15 46 46" aria-hidden="true"><use href="#art-tile-${a}"></use></svg><span>${t}</span>${a === "gift" || a === "siteupdates" ? '<i class="ef-dot"></i>' : ""}</button>`).join("")}</nav>
<p class="m-rotate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2v14h7V5zM18 7a5 5 0 0 1 3 4.6h-2l3 3 3-3h-2A7 7 0 0 0 19 5.3z" fill="currentColor"/></svg>Turn your phone sideways for the full 3D menu</p>
<footer class="m-foot">Unofficial fan site · not affiliated with GRYPHLINE or Hypergryph</footer>`;
  document.body.appendChild(mobileHome);

  // the news strip: swipe or wait; the bars follow the slide in view
  const mNews = $("#mNews"), mBars = mobileHome.querySelectorAll(".m-news__bars i");
  let mIdx = 0;
  mNews.addEventListener("scroll", () => {
    const i = Math.round(mNews.scrollLeft / Math.max(1, mNews.clientWidth));
    if (i !== mIdx) { mIdx = i; mBars.forEach((b, k) => b.classList.toggle("on", k === i)); }
  }, { passive: true });
  setInterval(() => {
    if (!mNews.offsetParent || panel.classList.contains("on")) return;
    const next = (mIdx + 1) % M_NEWS.length;
    mNews.scrollTo({ left: next * mNews.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, 6000);

  /* ---------- tilt-to-sway permission (iOS) ---------- */
  // shown only where the browser can ask for permission and no motion data arrived on its own (iOS until allowed)
  if (window.EF && EF.scene && EF.scene.tiltNeedsPermission && matchMedia("(hover: none)").matches) setTimeout(() => {
    if (EF.scene.tiltActive()) return;
    const tilt = document.createElement("button");
    tilt.className = "tt-tilt"; tilt.type = "button";
    tilt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h8V4zM2 9l2 3-2 3M22 9l-2 3 2 3" fill="none" stroke="currentColor" stroke-width="2"/></svg>Tilt to look around';
    tilt.addEventListener("click", () => {
      EF.scene.enableTilt().then(ok => { if (ok) tilt.remove(); else { tilt.textContent = "Tilt unavailable"; setTimeout(() => tilt.remove(), 2500); } });
    });
    document.body.appendChild(tilt);
  }, 1500);

  /* ---------- performance: run the 3D menu only while it can be seen ---------- */
  // Lighter mode on touch screens and low-end machines (see site.css).
  if (matchMedia("(hover: none)").matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4)
    document.documentElement.classList.add("tt-lite");
  // The menu is covered by an open panel, or replaced by the portrait home on phones: pause its camera, sensors and
  // news carousel then, and resume them when it shows again.
  const portrait = matchMedia("(orientation: portrait) and (max-width: 599px)");
  let menuRunning = true;
  function syncMenu() {
    const covered = panel.classList.contains("on") || portrait.matches;
    document.body.classList.toggle("tt-open", panel.classList.contains("on"));
    if (!window.EF || !EF.scene) return;
    if (covered && menuRunning) { EF.scene.pause(); EF.news && EF.news.pause(); menuRunning = false; }
    else if (!covered && !menuRunning && !document.body.classList.contains("ef-closed")) { EF.scene.resume(); EF.news && EF.news.resume(); menuRunning = true; }
  }
  new MutationObserver(syncMenu).observe(panel, { attributes: true, attributeFilter: ["class"] });
  portrait.addEventListener("change", syncMenu);
  syncMenu();
})();

/* Press-and-hold on a phone: don't open the browser's copy/save/link menu over buttons and menu tiles
   (it highlights the screen and can leave the button stuck mid-press). Text on pages can still be selected. */
(function () {
  let touch = false;
  addEventListener("pointerdown", e => { touch = e.pointerType === "touch" || e.pointerType === "pen"; }, { capture: true, passive: true });
  addEventListener("contextmenu", e => {
    if (touch && e.target instanceof Element && e.target.closest("button, .tt-m, .tt-title, .ef-root, [data-action], [data-st], [data-gs]")) e.preventDefault();
  }, { capture: true });
})();
