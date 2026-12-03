/* Talos Terminal: original artwork for the menu buttons, replacing the upstream site-art.js (which held artwork
   traced from the game and is not used here). Every icon below is a simple geometric shape drawn for this site.
   Each icon is designed in a 100 x 100 box and placed at the spot its button expects (left cards in the 440 x 172
   card box, right tiles in the 107 x 104 tile face, disc buttons in stage px, counters in their own frames).
   Shapes use fill-rule evenodd and take their colour from the <use> that draws them, except the counter badges,
   which carry their own colours. Licensed with the rest of this project under GPL-3.0-or-later. */
(function () {
  "use strict";

  const ring = (cx, cy, r, t) =>
    `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` +
    `M${cx - r + t} ${cy}a${r - t} ${r - t} 0 1 0 ${2 * (r - t)} 0a${r - t} ${r - t} 0 1 0 ${-2 * (r - t)} 0Z`;
  const disc = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  function star(cx, cy, ro, ri, n) {
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = -Math.PI / 2 + (i * Math.PI) / n;
      d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(2) + " " + (cy + r * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  }

  /* Icons in a 100 x 100 design box. */
  const ICON = {
    operators: disc(50, 26, 15) + "M20 92C20 64 33 52 50 52S80 64 80 92Z" + "M50 62L57 71L50 80L43 71Z",
    events: "M50 4L90 27V73L50 96L10 73V27Z" + "M50 15L81 33V67L50 85L19 67V33Z" + star(50, 51, 25, 10.5, 5),
    banner: "M22 6H78V94L50 76L22 94Z" + "M50 24L64 43L50 62L36 43Z",
    bannerRing: ring(50, 50, 50, 4).replace(/Z/g, "Z"),
    bannerSheen: "M30 14H40L28 40H18Z",
    community: "M6 14H60V54H30L16 68V54H6Z" + "M40 62H70L84 76V62H94V24H68V62H40Z" + rect(16, 26, 34, 6) + rect(16, 38, 24, 6),
    lore: "M18 10H74C82 10 86 16 86 22V80H30C22 80 18 74 18 68Z" + "M10 80C10 72 16 68 22 68H30V80C30 88 26 92 20 92H22C14 92 10 88 10 80Z" + rect(30, 26, 42, 6) + rect(30, 40, 42, 6) + rect(30, 54, 28, 6),
    planner: rect(10, 14, 80, 76) + rect(18, 30, 64, 6) + rect(18, 46, 40, 6) + rect(18, 62, 52, 6) + rect(18, 78, 28, 6) + rect(26, 2, 8, 12) + rect(66, 2, 8, 12),
    gacha: "M30 6H70L84 20V80L70 94H30L16 80V20Z" + "M30 16H70L74 20V80L70 84H30L26 80V20Z" + "M50 30L56 44L71 45L59 54L63 69L50 60L37 69L41 54L29 45L44 44Z",
    contact: "M8 22H92V82H8Z" + "M16 30V74H84V30L50 56Z",
    siteupdates: "M50 6L96 90H4Z" + "M50 26L80 82H20Z" + rect(46, 40, 8, 24) + rect(46, 68, 8, 8),
    settings: ring(50, 50, 34, 14) + "M82.0 58.0L96.0 58.0L96.0 42.0L82.0 42.0ZM67.0 78.3L76.9 88.2L88.2 76.9L78.3 67.0ZM42.0 82.0L42.0 96.0L58.0 96.0L58.0 82.0ZM21.7 67.0L11.8 76.9L23.1 88.2L33.0 78.3ZM18.0 42.0L4.0 42.0L4.0 58.0L18.0 58.0ZM33.0 21.7L23.1 11.8L11.8 23.1L21.7 33.0ZM58.0 18.0L58.0 4.0L42.0 4.0L42.0 18.0ZM78.3 33.0L88.2 23.1L76.9 11.8L67.0 21.7Z",
    tier: rect(10, 10, 80, 18) + rect(10, 41, 58, 18) + rect(10, 72, 34, 18),
    updates: ring(50, 50, 44, 9) + "M50 20L74 46H59V78H41V46H26Z",
    starter: rect(16, 6, 8, 90) + "M24 10H88L74 31L88 52H24Z",
    factory: "M6 92V44L30 58V44L54 58V22H66V8H80V92Z" + rect(14, 70, 10, 10) + rect(34, 70, 10, 10) + rect(54, 70, 10, 10),
    teams: disc(30, 28, 13) + disc(70, 28, 13) + "M6 86C6 62 16 52 30 52S48 60 49 70V86Z" + "M51 86V70C52 60 58 52 70 52S94 62 94 86Z",
    checklist: rect(16, 12, 68, 84) + rect(25, 26, 50, 62) + rect(36, 4, 28, 16) + "M32 56L40 48L47 55L62 40L70 48L47 71Z",
    gift: rect(10, 30, 80, 16) + rect(16, 46, 68, 46) + rect(44, 30, 12, 62) + "M50 30L28 8L22 24Z" + "M50 30L72 8L78 24Z",
    next: "M8 18L40 50L8 82H26L58 50L26 18Z" + "M42 18L74 50L42 82H60L92 50L60 18Z",
    streams: rect(6, 18, 88, 66) + rect(14, 26, 72, 50) + "M42 38L64 51L42 64Z" + rect(30, 88, 40, 8) + "M30 4L50 18L70 4L74 8L50 24L26 8Z",
    credits: ring(50, 50, 45, 9) + disc(50, 29, 7) + rect(43, 42, 14, 34),
    source: "M36 20L6 50L36 80L45 71L24 50L45 29Z" + "M64 20L94 50L64 80L55 71L76 50L55 29Z",
    calendar: rect(6, 14, 88, 80) + rect(16, 38, 68, 46) + rect(22, 4, 12, 22) + rect(66, 4, 12, 22) + rect(24, 48, 14, 12) + rect(43, 48, 14, 12) + rect(62, 48, 14, 12) + rect(24, 66, 14, 12) + rect(43, 66, 14, 12),
    permit: "M50 2L96 50L50 98L4 50Z" + "M50 18L80 50L50 82L20 50Z" + "M50 34L64 50L50 66L36 50Z",
  };

  /** Places an icon centred at (cx, cy) with the given size, as an evenodd path. */
  const at = (name, cx, cy, size, extra) =>
    `<path fill-rule="evenodd" transform="translate(${(cx - size / 2).toFixed(2)} ${(cy - size / 2).toFixed(2)}) scale(${(size / 100).toFixed(4)})" d="${ICON[name]}"${extra || ""}></path>`;

  // centres measured from where each slot keeps its icon
  const CARD = [238, 71, 70], TILE = [54, 38, 46];
  const ART = {
    "card-operators": at("operators", ...CARD),
    "card-events": at("events", ...CARD),
    "card-headhunt-ring": at("bannerRing", 234, 69, 78),
    "card-headhunt": at("banner", 234, 69, 62),
    "card-headhunt-sheen": at("bannerSheen", 234, 69, 62),
    "card-community": at("community", ...CARD),
    "tile-tier": at("tier", ...TILE),
    "tile-tierlist": at("tier", ...TILE),
    "tile-updates": at("updates", ...TILE),
    "tile-starter": at("starter", ...TILE),
    "tile-factory": at("factory", ...TILE),
    "tile-teams": at("teams", ...TILE),
    "tile-checklist": at("checklist", ...TILE),
    "tile-lore": at("lore", ...TILE),
    "tile-planner": at("planner", ...TILE),
    "tile-gacha": at("gacha", ...TILE),
    "tile-contact": at("contact", ...TILE),
    "tile-siteupdates": at("siteupdates", ...TILE),
    "tile-settings": at("settings", ...TILE),
    "tile-gift": at("gift", ...TILE),
    "tile-next": at("next", ...TILE),
    "tile-streams": at("streams", ...TILE),
    "tile-credits": at("credits", ...TILE),
    "tile-source": at("source", ...TILE),
    "disc-plan": at("calendar", 793, 902, 40),
    "disc-brief": at("permit", 1152, 888, 42),
    "disc-decal": '<path d="M990 944h34v5h-34Z"></path>',
    "disc-square": '<path d="M944 943h7v6h-7Z"></path>',
    // counters carry their own colours
    "counter-a": '<path d="M0 -19L17 -9.5V9.5L0 19L-17 9.5V-9.5Z" fill="#ffde00"></path><path d="M0 -10L9 0L0 10L-9 0Z" fill="#1a1c1e"></path>',
    "counter-b": '<circle r="19" fill="#fd7500"></circle><circle r="13" fill="none" stroke="#fff" stroke-width="3"></circle><path d="M-3 -9h6v6h6v6h-6v6h-6v-6h-6v-6h6Z" fill="#fff"></path>',
    "stamina": '<circle cx="4" cy="-3" r="34" fill="#686867"></circle><path d="M10 -30L-14 2H2L-4 26L22 -8H6Z" fill="#fff"></path>',
    "badge-tier": '<path fill-rule="evenodd" d="M6 14L19 22L32 14V20L19 28L6 20Z M6 24L19 32L32 24V30L19 38L6 30Z M6 34L19 42L32 34V40L19 48L6 40Z"></path>',
    "level-radar": '<path fill-rule="evenodd" d="' + disc(33, 20.5, 3) + ring(33, 20.5, 9, 2.4) + ring(33, 20.5, 16, 2.4).replace(/^/, "") + '"></path>',
  };

  const groups = Object.keys(ART).map(function (id) { return '<g id="art-' + id + '">' + ART[id] + "</g>"; }).join("");
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + groups + "</defs></svg>");
})();
