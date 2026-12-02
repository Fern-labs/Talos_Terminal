/* Talos Terminal: Factory guide (the FACTORY tile).
   A stage-by-stage AIC guide: where the story makes you use the factory, what unlocks, what to build,
   and a slot for helpful videos at each stage.
   Research checked against Game8, GameWith, Icy Veins, PowerPyx, PC Gamer and Mobalytics (see SOURCES).
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc, url, EXT } = window.TT;
  const host = document.getElementById("ttFactory");
  if (!host) return;

  /* ---------- videos: add links here ----------
     Each entry: { t: "Video title", by: "Channel", u: "https://www.youtube.com/watch?v=..." }
     A stage with no videos shows an empty "coming soon" slot. */
  const VIDEOS = {
    start: [],
    early: [],
    mid: [],
    late: [],
    prep: [],
    wuling: [],
    endgame: []
  };
  const PLAYLIST = { t: "KyoStinV's factory playlist", by: "KyoStinV", u: "https://www.youtube.com/playlist?list=PLNgrku2z_iBm4EHhOM8E2fcosAFY_T5m-" };

  /* ---------- stages ----------
     al: [from, to] Authority Level range used by "Find my stage" (to = 99 means open-ended).
     gates: the points where the story stops you, and what the factory has to do with it.
     story: true when the story makes you do factory work at this point. */
  const STAGES = [
    { id: "start", n: "01", name: "Getting started", where: "Prologue → Chapter I, Process I", al: [1, 9],
      sum: "The story hands you the factory. Follow the tutorial missions; you don't need to plan anything yet.",
      gates: [
        ["Valley Reboot", "Unlocks your first factory, the Core AIC in Valley IV.", true],
        ["Rally and Unite", "Andre has you mine Originium Ore nearby to set up the AIC. Needed to move on.", true],
        ["Building an Outpost", "Unlocks the Refugee Camp in Valley Pass, your second factory area.", true]
      ],
      unlocks: ["Core AIC Area (Valley IV)", "Refugee Camp AIC (Valley Pass)", "Your first blueprint, given automatically", "Basic AIC Index from Protocol Dataloggers (the yellow inflatable tube guys)"],
      build: ["Use the free blueprint the game gives you", "Place Portable Originium Rigs on ore when the tutorial asks"],
      tips: [
        "Don't skip the Refining Unit and Shredding Unit tutorials. Later steps assume you did them.",
        "Collect every Protocol Datalogger you pass. Each one gives Basic AIC Index for research.",
        "Mobalytics suggests saving big factory plans until you finish the first part of Chapter I. Story comes first."
      ] },
    { id: "early", n: "02", name: "Early Valley IV", where: "Chapter I, Process II", al: [10, 17],
      sum: "The AIC Factory Plan opens. Get Electric Mining Rigs running and start a few simple lines.",
      gates: [
        ["Paving the Way", "Opens the AIC Factory Plan and has you research Mining II for Electric Mining Rigs. You also make Amethyst Parts.", true],
        ["The Mission Continues", "Needs Authority Level 18. Factory output, outpost trades and side content all give Operational EXP to get there.", false]
      ],
      unlocks: ["AIC Factory Plan (research tree, opens in phases with the story)", "Electric Mining Rig (Mining II)", "Material Moulding → Planting, Parts Fitting → Packaging", "Field Stash (handy, not required)"],
      build: ["Amethyst Fiber and Amethyst Parts", "Originium and Origocrust", "Buckflower → Buck Capsules (healing, and an Outpost trade good)", "LC Valley Batteries for Thermal Banks"],
      tips: [
        "Build a power network out from the Core AIC and put a rig on every ore node you can reach.",
        "Thermal Banks fix power shortages. If four aren't enough, a better battery is usually close.",
        "Sell Buck Capsules at Valley IV Outposts for Stock Bills."
      ] },
    { id: "mid", n: "03", name: "Mid Valley IV", where: "Chapter I, Process III", al: [18, 33],
      sum: "Ferrium arrives. This is where the factory stops being optional: gear, upgrades and Regional Development all lean on it.",
      gates: [
        ["Outpost: Infra-Station", "Unlocks the Infra-Station AIC in the Originium Science Park.", true],
        ["Mystery in the Building", "Unlocks Basic AIC III, then Mining III and the Electric Mining Rig Mk II, the only rig that mines Ferrium.", true],
        ["Down the Hill", "Needs Authority Level 25 (this also raises Exploration Level to 3).", false]
      ],
      unlocks: ["Infra-Station AIC (Originium Science Park)", "Electric Mining Rig Mk II (1 Portable Originium Rig + 10 Ferrium Parts)", "Regional Development and Sub-PACs", "Depot Bus (more storage access)"],
      build: ["Ferrium Parts (Fitting Unit) and later Steel Parts", "Cryston and Originium Powder", "Components for Gear crafting", "Batteries for Thermal Banks"],
      tips: [
        "Ferrium is only in the Originium Science Park at first. Wire Mk II rigs on every Ferrium deposit with relays.",
        "Gear upgrades need Valley Stock Bills, which come from Regional Development. Ignore it and you'll hit a hard wall.",
        "Some story steps ask for a Regional Development level, so keep Outposts trading.",
        "Gear crafting keeps using power while it runs. Only run it while you're playing."
      ] },
    { id: "late", n: "04", name: "Late Valley IV", where: "Chapter I, Process IV", al: [34, 43],
      sum: "Gear up for the end of Chapter I. Sandleaf Powder feeds almost everything.",
      gates: [
        ["Eve of Battle / Entering the Endgame", "Takes you to the Power Plateau and Plateau Trunkway, where Cryston farming opens up.", false],
        ["Work Preparation", "The last gate before Chapter II: reach Authority Level 43.", false]
      ],
      unlocks: ["Reconstruction HQ outpost (Power Plateau)", "Cryston Components (Level 50 purple gear)", "SC Valley Batteries", "AIC Steward: buy more factory space with Stock Bills"],
      build: ["Sandleaf Powder (use all three Shredding Unit outputs)", "A self-looping Sandleaf farm", "Cryston Components (Packed Origocrust + Cryston Fiber)", "Buck Capsule A (Ground Buckflower Powder + Steel Bottles)", "SC Valley Batteries (Ferrium Parts + Originium Powder), about twice the power of LC"],
      tips: [
        "Swap LC battery lines to SC batteries.",
        "Split production into small areas, each with one job, and add Depot Buses.",
        "If AL43 is slow, outpost trades and Regional Development rewards help."
      ] },
    { id: "prep", n: "05", name: "Before you leave for Wuling", where: "End of Chapter I", al: [43, 45],
      sum: "Wuling leans on Valley IV. Get the Valley running on its own first and Wuling will be much easier.",
      gates: [
        ["Regional Development Level 11–12", "Level 11 unlocks moving materials between regions. Wuling needs Valley IV's Ferrium.", false]
      ],
      unlocks: ["Material transfer between regions (Valley IV RDL 11)", "Metastorage Transfer (max Valley IV Regional Development)"],
      build: ["A stable automated HC Battery line", "Enough Ferrium to send to Wuling"],
      tips: [
        "Icy Veins' checklist: Valley IV RDL 12, Stock & Depot maxed, all Outposts unlocked and levelled, mining routes finished.",
        "Factories and Outposts in each region work separately, and Wuling has its own currency."
      ] },
    { id: "wuling", n: "06", name: "Wuling", where: "Chapter II", al: [46, 70],
      sum: "A new region with a new factory, new research points and Xiranite. Push the story first: most of Wuling's factory is locked behind it.",
      gates: [
        ["A Breeze Away (Process II)", "Unlocks the Wuling Core AIC Area.", true],
        ["Forge of the Sky", "Unlocks Xiranite, Wuling's main material. Story-locked, like the Wuling Outpost and water facilities.", true],
        ["Qingbo Stockade", "Reaching it opens Wuling's mid game factory.", false]
      ],
      unlocks: ["Wuling Core AIC and its own AIC Plan (separate Industrial Points)", "Forge of the Sky (Xiranite = Stabilized Carbon + Clean Water)", "Liquid pumps and water processing", "Wuling Stock Bills and Stock Redistribution"],
      build: ["Xiranite", "LC Wuling Batteries (Xiranite + Dense Originium Powder)", "Yazhen Syringe [C] (early healing, and an Outpost trade good)"],
      tips: [
        "Wuling has only two Ferrium spots. Send Ferrium Ore from Valley IV by hand, or set up automatic transfer in Protocol Management (needs Valley IV RDL 12).",
        "Earn your first Wuling Stock Bills by moving batteries over from Valley IV.",
        "Expect Wuling Outposts to level more slowly than Valley IV's.",
        "Wuling's Environment Monitoring terminal is needed for its higher Regional Development levels."
      ] },
    { id: "endgame", n: "07", name: "Endgame and optimising", where: "After the current story", al: [71, 99],
      sum: "Nothing left blocks the story. Now it's about output: max-ore layouts, gear farming and auto-defence.",
      gates: [],
      unlocks: ["Higher Outpost and Regional Development caps added in updates", "Imminent Incursion (Outpost defence) from Outpost levels"],
      build: ["Xiranite Components (Xiranite + Packed Origocrust), current endgame gear", "Region-wide optimised blueprints"],
      tips: [
        "New versions often change the best layouts. Recheck blueprints after each update.",
        "Use community blueprint codes, but only once your outposts are upgraded and every area site is unlocked."
      ] }
  ];
  const SOURCES = [
    ["Game8: AIC Factory guide", "https://game8.co/games/Arknights-Endfield/archives/537154"],
    ["Game8: All AIC locations", "https://game8.co/games/Arknights-Endfield/archives/575913"],
    ["GameWith: Ferrium and Mk II rigs", "https://gamewith.net/akendfield/72723"],
    ["GameWith: Wuling AIC guide", "https://gamewith.net/akendfield/72717"],
    ["Icy Veins: What to do in Wuling", "https://www.icy-veins.com/arknights-endfield/"],
    ["PowerPyx: Main mission walkthroughs", "https://www.powerpyx.com/arknights-endfield-authority-level-explained/"],
    ["Mobalytics: Base guides", "https://mobalytics.gg/arknights-endfield/bases"]
  ];
  const CHECKED = "Dec 1, 2026";

  /* ---------- state ---------- */
  const KEY = "tt-factory";
  let cur = "start", done = {};
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (s && typeof s === "object") {
      if (STAGES.some(x => x.id === s.cur)) cur = s.cur;
      if (s.done && typeof s.done === "object") for (const k in s.done) if (/^[a-z]+:\d{1,2}$/.test(k) && s.done[k] === true) done[k] = true;
    }
  } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cur, done })); } catch (e) { /* ignore */ } };

  const vidCard = v => `<a class="fg__vid" href="${esc(url(v.u))}" target="_blank" ${EXT}>
      <span class="fg__play" aria-hidden="true"></span><span><b>${esc(v.t)}</b>${v.by ? `<small>${esc(v.by)}</small>` : ""}</span></a>`;

  function stageHTML(s) {
    const vids = VIDEOS[s.id] || [];
    const gatesDone = s.gates.filter((g, i) => done[s.id + ":" + i]).length;
    return `<header class="fg__head">
      <span class="fg__num">${esc(s.n)}</span>
      <div><p class="fg__where">${esc(s.where)} · Authority Level ${s.al[0]}${s.al[1] >= 99 ? "+" : "–" + s.al[1]}</p><h2>${esc(s.name)}</h2><p class="fg__sum">${esc(s.sum)}</p></div>
    </header>
    ${s.gates.length ? `<section class="fg__box fg__box--gates"><p class="fg__h">STORY CHECKPOINTS <small>${gatesDone}/${s.gates.length} done</small></p>
      <ul class="fg__gates">${s.gates.map(([m, d, story], i) => {
        const k = s.id + ":" + i;
        return `<li class="${done[k] ? "is-done" : ""}"><label><input type="checkbox" data-k="${k}" ${done[k] ? "checked" : ""}>
          <span><b>${esc(m)}</b> <em class="fg__tag ${story ? "fg__tag--aic" : ""}">${story ? "Factory required" : "Level gate"}</em><small>${esc(d)}</small></span></label></li>`;
      }).join("")}</ul></section>` : `<section class="fg__box fg__box--gates"><p class="fg__h">STORY CHECKPOINTS</p><p class="fg__none">Nothing in the story blocks you here. The factory is all about output now.</p></section>`}
    <div class="fg__cols">
      <section class="fg__box"><p class="fg__h">WHAT UNLOCKS</p><ul class="fg__list">${s.unlocks.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section class="fg__box"><p class="fg__h">WHAT TO BUILD</p><ul class="fg__list">${s.build.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    </div>
    <section class="fg__box"><p class="fg__h">TIPS</p><ul class="fg__list fg__list--tips">${s.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <section class="fg__box fg__box--vids"><p class="fg__h">VIDEOS FOR THIS STAGE</p>
      ${vids.length ? `<div class="fg__vids">${vids.map(vidCard).join("")}</div>` : `<div class="fg__vidsoon"><span class="fg__play" aria-hidden="true"></span><span><b>Videos coming soon</b><small>Hand-picked guides for this stage will be added here.</small></span></div>`}
    </section>
    <nav class="fg__step">
      ${idx(s) > 0 ? `<button type="button" data-st="${STAGES[idx(s) - 1].id}">‹ ${esc(STAGES[idx(s) - 1].name)}</button>` : "<span></span>"}
      ${idx(s) < STAGES.length - 1 ? `<button type="button" data-st="${STAGES[idx(s) + 1].id}">${esc(STAGES[idx(s) + 1].name)} ›</button>` : ""}
    </nav>`;
  }
  const idx = s => STAGES.indexOf(s);

  host.innerHTML = `<p class="tt__kicker">AIC FACTORY</p><h1>Factory guide</h1>
<p class="tt__lede">Where you are in the game decides what the factory needs to do. Pick your stage to see the story checkpoints, what unlocks, what to build and videos that help.</p>
<div class="fg__find">
  <label>Your Authority Level <input id="fgAL" type="number" min="1" max="99" inputmode="numeric" placeholder="e.g. 22"></label>
  <span id="fgHint" aria-live="polite">Enter it to jump to your stage.</span>
  ${vidCard(PLAYLIST)}
</div>
<div class="fg">
  <nav class="fg__nav" aria-label="Stages">${STAGES.map(s => `<button type="button" data-st="${s.id}"><span>${esc(s.n)}</span><b>${esc(s.name)}</b><small>${esc(s.where)}</small><i class="fg__bar"></i></button>`).join("")}</nav>
  <article class="fg__stage" id="fgStage" tabindex="-1"></article>
</div>
<p class="fg__note">Authority Level ranges are rough guides; missions are what actually unlock things. Checked ${esc(CHECKED)}. Sources: ${SOURCES.map(([t, u]) => `<a href="${esc(url(u))}" target="_blank" ${EXT}>${esc(t)}</a>`).join(" · ")}.</p>`;

  const stageEl = host.querySelector("#fgStage");
  function render(focus) {
    const s = STAGES.find(x => x.id === cur) || STAGES[0];
    stageEl.innerHTML = stageHTML(s);
    host.querySelectorAll(".fg__nav button").forEach(b => {
      const st = STAGES.find(x => x.id === b.dataset.st);
      const total = st.gates.length, n = st.gates.filter((g, i) => done[st.id + ":" + i]).length;
      b.classList.toggle("on", b.dataset.st === cur);
      b.setAttribute("aria-current", b.dataset.st === cur ? "step" : "false");
      b.classList.toggle("is-done", total > 0 && n === total);
      b.querySelector(".fg__bar").style.width = total ? (n / total * 100) + "%" : "0";
    });
    if (focus) { stageEl.focus({ preventScroll: true }); if (innerWidth < 900) stageEl.scrollIntoView({ block: "start", behavior: "smooth" }); }
  }
  host.addEventListener("click", e => {
    const b = e.target.closest("[data-st]"); if (!b) return;
    cur = b.dataset.st; save(); render(true);
  });
  host.addEventListener("change", e => {
    const c = e.target.closest("input[data-k]"); if (!c) return;
    if (c.checked) done[c.dataset.k] = true; else delete done[c.dataset.k];
    save(); render(false);
  });
  const al = host.querySelector("#fgAL"), hint = host.querySelector("#fgHint");
  al.addEventListener("input", () => {
    const n = Math.floor(Number(al.value));
    if (!al.value || !(n >= 1 && n <= 99)) { hint.textContent = "Enter it to jump to your stage."; return; }
    const s = STAGES.find(x => n >= x.al[0] && n <= x.al[1]) || STAGES[STAGES.length - 1];
    hint.textContent = `AL ${n}: ${s.name} (${s.where}).`;
    if (cur !== s.id) { cur = s.id; save(); render(false); }
  });
  render(false);
})();
