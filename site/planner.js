/* Talos Terminal: Pull Planner, modelled on arkpedia.net's planner. Left: every banner you could plan for (live,
   upcoming, the 2.0 teasers and past limited operators that might rerun), each with an Add button. Right: savings
   and income, a pull calculation up to a chosen date, and "Your banners" with pulls planned, pulls available by that
   banner's end and what's left. Saved only in this browser (localStorage "tt-plan2"), validated on read.
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc, url, EXT } = window.TT;
  const host = document.getElementById("ttPlan");
  if (!host) return;

  const ORO = 500, GEO = 75;                    // Oroberyl per pull; Oroberyl per Origeometry
  const INCOME = { daily: 200, weekly: 500, monthlyDaily: 200, monthlyGeo: 12 };
  const KEY = "tt-plan2";
  const DAY = 864e5;
  const ADVICE_SRC = ["LDPlayer: 1.7 banner guide", "https://www.ldplayer.net/weblog/arknights-endfield-1-7-banner-guide-kay-vs-gilberta.html"];
  const ADVICE = {
    Kay: ["You want the newest limited operator, or your team needs a frontline Nature Vanguard. Her banner runs the longest.", "You already have enough Vanguards, or your account needs a Supporter more."],
    Gilberta: ["You missed her first banner and don't have a strong 6★ Supporter yet. Only start if you can finish before it ends.", "Your account mostly needs damage dealers, or you can't reach your target in time."],
    Rossi: ["Your team needs a Physical Sword Guard and you've kept resources aside for her.", "You don't have that gap, or you're already set on Kay or Gilberta."]
  };
  const TEASED = [["Warfarin", "Leader of Rhodes Island", true], ["M3", "Returns with a new look", true], ["Gunslinger", "Cowboy-style girl with a gun"],
    ["Biker", "Guy on a motorbike"], ["Pink-haired elf", "Girl in Greek-style clothes"], ["Sword and shield", "Horse-eared girl"],
    ["Sankta", "Haloed girl who resembles Exusiai"], ["Fan-wielding cat girl", "Cat-eared girl with a fan"], ["Liberi with an umbrella", "Winged girl with an umbrella"]];
  const PAST = ["Laevatain", "Yvonne", "Tangtang", "Zhuang Fangyi", "Arcane", "Liino", "Typhoeus", "Si", "Argent Flow", "Camille", "Mi Fu"];
  const GOALS = [[30, "30"], [60, "60"], [80, "80 · 6★"], [120, "120 · featured"], [240, "240 · +token"]];

  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const ymd = t => new Date(t).toISOString().slice(0, 10);
  const fmt = d => d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "No date";
  const at = d => window.TT.at ? window.TT.at(d, [12, 0]) : Date.parse(d + "T12:00:00Z");

  /* ---------- catalog: everything you can add ---------- */
  function catalog() {
    const now = Date.now(), ops = window.TT.ops || [], list = [];
    (window.TT.banners || []).filter(b => b.kind === "op").forEach(b => {
      const start = window.TT.atArr(b.s), end = window.TT.atArr(b.e);
      if (end <= now) return;
      list.push({ id: slug(b.who), who: b.who, group: start > now ? "Upcoming" : "Live now", sub: b.tag, date: b.e[0], fixed: true });
    });
    TEASED.forEach(([n, d, named]) => list.push({ id: "v2-" + slug(n), who: n, group: "Version 2.0 (teased)", sub: (named ? "Named · " : "Unnamed · ") + d, date: "", tba: true }));
    PAST.forEach(n => { if (!list.some(x => x.who === n)) { const o = ops.find(o => o.n === n); list.push({ id: "re-" + slug(n), who: n, group: "Possible reruns", sub: o && o.e ? `${o.e} · ${o.c}` : "Limited", date: "" }); } });
    return list;
  }
  const byId = id => catalog().find(c => c.id === id);

  /* ---------- saved plan ---------- */
  const num = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
  const okDate = d => typeof d === "string" && /^20\d\d-\d\d-\d\d$/.test(d) ? d : "";
  function load() {
    let r = {};
    try { r = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { r = {}; }
    const inc = r.inc || {};
    const rows = Array.isArray(r.rows) ? r.rows.slice(0, 40).filter(x => x && /^[a-z0-9-]{1,40}$/.test(x.id)).map(x => ({ id: x.id, date: okDate(x.date), pulls: num(x.pulls, 999) })) : [];
    return { oro: num(r.oro, 9999999), geo: num(r.geo, 99999), permits: num(r.permits, 9999), pity: num(r.pity, 79), extra: num(r.extra, 9999),
      inc: { daily: inc.daily !== false, weekly: inc.weekly !== false, monthly: !!inc.monthly, useGeo: !!inc.useGeo },
      until: okDate(r.until), rows };
  }
  let P = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage may be blocked */ } };

  /* ---------- maths ---------- */
  // Oroberyl earned from now until the end of a server day (resets at 04:00 server time).
  function incomeTo(date) {
    if (!date) return { oro: 0, geo: 0 };
    const now = Date.now(), end = at(date) + 16 * 3600e3;     // through the end of that server day
    const days = Math.max(0, Math.floor((end - now) / DAY)), weeks = Math.floor(days / 7);
    let oro = 0, geo = 0;
    if (P.inc.daily) oro += days * INCOME.daily;
    if (P.inc.weekly) oro += weeks * INCOME.weekly;
    if (P.inc.monthly) { oro += days * INCOME.monthlyDaily; geo += Math.floor(days / 30) * INCOME.monthlyGeo; }
    return { oro, geo };
  }
  const geoOro = g => P.inc.useGeo ? g * GEO : 0;
  const nowPulls = () => Math.floor((P.oro + geoOro(P.geo)) / ORO) + P.permits;
  const pullsBy = date => { const i = incomeTo(date); return Math.floor((P.oro + i.oro + geoOro(P.geo + i.geo)) / ORO) + P.permits + P.extra; };

  function sortedRows() {
    return P.rows.map(r => Object.assign({}, r, { c: byId(r.id) })).filter(r => r.c).sort((a, b) => (a.date || "9999") < (b.date || "9999") ? -1 : (a.date || "9999") > (b.date || "9999") ? 1 : 0);
  }

  /* ---------- render ---------- */
  function render() {
    const cat = catalog(), added = new Set(P.rows.map(r => r.id)), rows = sortedRows();
    const lastDate = rows.reduce((m, r) => r.date && r.date > m ? r.date : m, "");
    const until = P.until || lastDate || ymd(Date.now() + 30 * DAY);
    const inc = incomeTo(until), total = pullsBy(until);
    const perMonth = ((P.inc.daily ? INCOME.daily * 30 : 0) + (P.inc.weekly ? INCOME.weekly * 30 / 7 : 0) + (P.inc.monthly ? INCOME.monthlyDaily * 30 + (P.inc.useGeo ? INCOME.monthlyGeo * GEO : 0) : 0)) / ORO;

    let spent = 0;
    const rowHTML = rows.map(r => {
      const avail = (r.date ? pullsBy(r.date) : total) - spent, left = avail - r.pulls;
      spent += r.pulls;
      const adv = ADVICE[r.c.who];
      return `<div class="pl__row${left < 0 ? " is-short" : ""}">
  <div class="pl__who"><b>${esc(r.c.who)}</b><small>${esc(r.c.group)}${r.c.tba ? " · not confirmed" : ""}</small>
    <div class="pl__goals">${GOALS.map(([n, l]) => `<button data-goal="${n}" data-row="${esc(r.id)}" aria-pressed="${r.pulls === n}">${l}</button>`).join("")}</div>
    ${adv ? `<details class="pl__adv"><summary>Pull or skip?</summary><p><b>Pull if</b> ${esc(adv[0])}</p><p><b>Skip if</b> ${esc(adv[1])}</p></details>` : ""}</div>
  <label class="pl__cell"><span>Until</span>${r.c.fixed ? `<em>${fmt(r.date)}</em>` : `<input type="date" data-date="${esc(r.id)}" value="${esc(r.date)}" min="${ymd(Date.now())}">`}</label>
  <label class="pl__cell"><span>Pulls</span><input type="number" min="0" max="999" inputmode="numeric" data-pulls="${esc(r.id)}" value="${r.pulls}"></label>
  <p class="pl__cell"><span>Available</span><b>${avail}</b></p>
  <p class="pl__cell pl__left"><span>Left</span><b>${left}</b></p>
  <button class="pl__x" data-remove="${esc(r.id)}" aria-label="Remove ${esc(r.c.who)}">×</button>
</div>`;
    }).join("");
    const planned = rows.reduce((s, r) => s + r.pulls, 0), after = total - planned;
    const groups = [...new Set(cat.map(c => c.group))];
    const q = (host.querySelector("#plQ") || {}).value || "";

    host.innerHTML = `<p class="tt__kicker">TALOS-II // HEADHUNTING BUDGET</p><h1>Pull planner</h1>
<p class="tt__lede">Add banners from the list, including ones that aren't confirmed yet, and see if your savings and income cover them.</p>
<div class="pl">
  <aside class="pl__side" aria-label="All banners">
    <p class="pl__h">BANNERS</p>
    <input id="plQ" class="pl__q" type="search" placeholder="Search" value="${esc(q)}" aria-label="Search banners">
    ${groups.map(g => `<p class="pl__g">${esc(g)}</p>${cat.filter(c => c.group === g).map(c => `<div class="pl__item${added.has(c.id) ? " is-added" : ""}" data-name="${esc(c.who.toLowerCase())}">
      <div><b>${esc(c.who)}</b><small>${esc(c.sub)}${c.date ? " · until " + fmt(c.date) : ""}</small></div>
      <button data-add="${esc(c.id)}" ${added.has(c.id) ? "disabled" : ""} aria-label="${added.has(c.id) ? "Added" : "Add " + esc(c.who)}">${added.has(c.id) ? "✓" : "+"}</button></div>`).join("")}`).join("")}
  </aside>
  <div class="pl__main">
    <section class="pl__box">
      <p class="pl__h">RESOURCES &amp; INCOME</p>
      <div class="pl__res">
        <label>Oroberyl<input type="number" min="0" step="500" inputmode="numeric" data-f="oro" value="${P.oro}"></label>
        <label>Origeometry<input type="number" min="0" inputmode="numeric" data-f="geo" value="${P.geo}"></label>
        <label>Chartered HH Permits<input type="number" min="0" inputmode="numeric" data-f="permits" value="${P.permits}"></label>
        <label>Pity count<input type="number" min="0" max="79" inputmode="numeric" data-f="pity" value="${P.pity}"></label>
      </div>
      <div class="pl__inc">
        <label><input type="checkbox" data-inc="daily"${P.inc.daily ? " checked" : ""}>Daily missions <small>200/day</small></label>
        <label><input type="checkbox" data-inc="weekly"${P.inc.weekly ? " checked" : ""}>Weekly assignments <small>500/week</small></label>
        <label><input type="checkbox" data-inc="monthly"${P.inc.monthly ? " checked" : ""}>Monthly Pass <small>200/day + 12 Origeometry</small></label>
        <label><input type="checkbox" data-inc="useGeo"${P.inc.useGeo ? " checked" : ""}>Use Origeometry for pulls <small>1 = 75 Oroberyl</small></label>
        <p class="pl__rate"><b>${perMonth.toFixed(1)}</b> pulls / 30 days</p>
      </div>
      <label class="pl__extra">Event and other pulls <small>(new maps, events, sign-ins: add your own estimate)</small><input type="number" min="0" inputmode="numeric" data-f="extra" value="${P.extra}"></label>
    </section>
    <section class="pl__box">
      <div class="pl__calc-h"><p class="pl__h">PULL CALCULATION</p><label>Until<input type="date" data-until value="${esc(until)}" min="${ymd(Date.now())}"></label></div>
      <div class="pl__calc">
        <p><span>Available now</span><b>${nowPulls()}</b></p>
        <p><span>Income</span><b>+ ${Math.floor((inc.oro + geoOro(inc.geo)) / ORO)}</b></p>
        <p><span>Events &amp; other</span><b>+ ${P.extra}</b></p>
        <p class="pl__eq"><span>Before spending</span><b>= ${total} <small>pulls</small></b></p>
      </div>
      <p class="pl__pity">Next 6★ guaranteed within <b>${80 - P.pity}</b> pulls. The featured operator is guaranteed at 120 pulls on one banner; that counter doesn't carry over, pity does.</p>
    </section>
    <section class="pl__box">
      <p class="pl__h">YOUR BANNERS <small>${rows.length}</small></p>
      ${rows.length ? `<div class="pl__rows">${rowHTML}</div>` : `<p class="pl__empty">Add a banner from the list on the left to start planning.</p>`}
      <div class="pl__foot"><p>${planned ? `<b>${planned}</b> pulls planned` : "No planned spending"}<small>${planned ? (after >= 0 ? `Budget covered through ${fmt(until)}` : `Over budget by ${-after} pulls`) : ""}</small></p>
        <p class="pl__save"><span>Savings after your plan</span><b class="${after < 0 ? "neg" : ""}">${after}</b> <small>pulls</small></p></div>
    </section>
    <p class="pl__src">Income figures are community estimates (daily missions, weekly assignments, Monthly Pass). Advice is paraphrased from <a href="${esc(url(ADVICE_SRC[1]))}" target="_blank" ${EXT}>${esc(ADVICE_SRC[0])}</a>. Undated banners aren't confirmed: pick a date to play out "what if". Your plan is saved only in this browser.</p>
  </div>
</div>`;
    filter();
  }

  function filter() {
    const q = ((host.querySelector("#plQ") || {}).value || "").toLowerCase().trim();
    host.querySelectorAll(".pl__item").forEach(i => { i.hidden = !!q && !i.dataset.name.includes(q); });
  }

  /* ---------- events ---------- */
  host.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const c = byId(add.dataset.add); if (!c || P.rows.some(r => r.id === c.id)) return;
      const last = sortedRows().reduce((m, r) => r.date && r.date > m ? r.date : m, ymd(Date.now()));
      P.rows.push({ id: c.id, date: c.date || ymd(at(last) + 21 * DAY), pulls: 120 });
      save(); render(); return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) { P.rows = P.rows.filter(r => r.id !== rm.dataset.remove); save(); render(); return; }
    const g = e.target.closest("[data-goal]");
    if (g) { const r = P.rows.find(r => r.id === g.dataset.row); if (r) { r.pulls = +g.dataset.goal; save(); render(); } }
  });
  host.addEventListener("input", e => { if (e.target.id === "plQ") filter(); });
  host.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.f) { const max = { oro: 9999999, geo: 99999, permits: 9999, pity: 79, extra: 9999 }[t.dataset.f]; P[t.dataset.f] = num(t.value, max); }
    else if (t.dataset.inc) P.inc[t.dataset.inc] = t.checked;
    else if (t.hasAttribute("data-until")) P.until = okDate(t.value);
    else if (t.dataset.date) { const r = P.rows.find(r => r.id === t.dataset.date); if (r) r.date = okDate(t.value); }
    else if (t.dataset.pulls) { const r = P.rows.find(r => r.id === t.dataset.pulls); if (r) r.pulls = num(t.value, 999); }
    else return;
    save(); render();
  });
  window.addEventListener("hashchange", () => { if (location.hash === "#planner") render(); });
  render();
})();
