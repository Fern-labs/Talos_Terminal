/* Talos Terminal: Headhunting simulator, modelled on arkpedia.net's gacha simulator, with Arknights: Endfield's
   published rules: 6★ 0.8% / 5★ 8% / 4★ 91.2%; from the 66th pull without a 6★ the 6★ rate rises 5% a pull and the
   80th is a sure 6★; a 6★ on a Chartered banner is the featured operator half the time; the featured operator is
   guaranteed by the 120th pull on that banner (once); every 10 pulls hold at least one 5★; after 30 pulls on a
   Chartered banner a free ten-pull is granted (it doesn't count towards pity); every 240 pulls give a copy token.
   Nothing is spent and nothing is saved. GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc } = window.TT;
  const host = document.getElementById("ttGacha");
  if (!host) return;

  const OPS = window.TT.ops || [], EL = window.TT.EL || {};
  const STANDARD6 = ["Ardelia", "Pogranichnik", "Last Rite", "Ember", "Lifeng"];
  const POOL5 = OPS.filter(o => o.r === 5 && o.n !== "Mimino").map(o => o.n);
  const POOL4 = OPS.filter(o => o.r === 4).map(o => o.n);
  const LIMITED = ["Laevatain", "Gilberta", "Yvonne", "Tangtang", "Rossi", "Zhuang Fangyi", "Arcane", "Liino", "Typhoeus", "Si", "Argent Flow", "Camille", "Mi Fu", "Kay"];

  // Banners: featured operator, the two earlier limited operators that share the off-rate (when known), live dates.
  const BANNERS = [
    { id: "kay", name: "Anvil, Backpack, Plus A Pot o'Honey", feat: "Kay", off: ["Argent Flow", "Si"], group: "Live now", note: "Ends Dec 23 (server time)" },
    { id: "gilberta", name: "To Every Wish Adrift", feat: "Gilberta", off: [], group: "Live now", note: "Rerun · ends Dec 16" },
    { id: "rossi", name: "Precious Scarlet", feat: "Rossi", off: [], group: "Upcoming", note: "Rerun · Dec 16 – Jan 6" },
    { id: "basic", name: "Basic Headhunting", feat: null, off: [], group: "Standard", note: "Permanent banner" }
  ];
  LIMITED.filter(n => !BANNERS.some(b => b.feat === n)).forEach(n => BANNERS.push({ id: "w-" + n.toLowerCase().replace(/\W+/g, "-"), name: "What if: " + n, feat: n, off: [], group: "What if (past limited)", note: "Imagined rerun" }));

  const fresh = () => ({ total: 0, pity: 0, since5: 0, gotFeat: false, bonus: "locked", n6: 0, n5: 0, n4: 0, last: [], hist: [], spent: 0 });
  const state = {};
  let cur = "kay", startPity = 0;
  const S = () => state[cur] || (state[cur] = Object.assign(fresh(), { pity: startPity }));
  const B = () => BANNERS.find(b => b.id === cur);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // Who a 6★ is on this banner: featured 50%; otherwise one of the other six 6★ evenly (the two previous limited
  // operators and the standard five, about 7.14% each, as published for Chartered banners).
  function six(b, s, forceFeat) {
    if (!b.feat) return pick(STANDARD6);
    if (forceFeat || Math.random() < 0.5) return b.feat;
    const others = b.off.concat(STANDARD6);
    return pick(others.length >= 7 ? others.slice(0, 7) : others);
  }

  function roll(counts) {
    const b = B(), s = S();
    if (counts) { s.total++; s.pity++; s.since5++; s.spent += 500; }
    const n = s.pity;
    const rate6 = n >= 80 ? 1 : n >= 66 ? 0.008 + 0.05 * (n - 65) : 0.008;
    const force120 = counts && b.feat && !s.gotFeat && s.total === 120;
    let r = Math.random(), rar;
    if (force120 || r < rate6) rar = 6;
    else if (r < rate6 + 0.08 || (counts && s.since5 >= 10)) rar = 5;
    else rar = 4;
    let who;
    if (rar === 6) { who = six(b, s, force120); if (counts) s.pity = 0; s.since5 = 0; s.n6++; if (who === b.feat) s.gotFeat = true; }
    else if (rar === 5) { who = pick(POOL5); s.since5 = 0; s.n5++; }
    else { who = pick(POOL4); s.n4++; }
    const rec = { who, rar, feat: who === b.feat, n: counts ? s.total : "bonus", guaranteed: force120 };
    s.hist.unshift(rec);
    if (s.hist.length > 500) s.hist.length = 500;
    return rec;
  }

  let mode = 10, busy = false;
  function pull(times, bonus) {
    const s = S(), b = B(), out = [];
    for (let i = 0; i < times; i++) out.push(roll(!bonus));
    s.last = out;
    if (b.feat && s.bonus === "locked" && s.total >= 30) s.bonus = "ready";
    if (bonus) s.bonus = "used";
    render(true);
  }

  const card = r => {
    const o = OPS.find(o => o.n === r.who) || {};
    return `<div class="gs__card gs__card--${r.rar}${r.feat ? " is-feat" : ""}" style="--pc:${EL[o.e] || "#6b6e72"}">
  <span class="gs__ini">${esc(r.who.split(/\s+/).map(w => w[0]).join("").slice(0, 2))}</span>
  <b>${esc(r.who)}</b><small>${"★".repeat(r.rar)}</small>${r.feat ? '<i>FEATURED</i>' : ""}</div>`;
  };

  function rates(b) {
    if (!b.feat) return STANDARD6.map(n => [n, 100 / STANDARD6.length]);
    const others = b.off.concat(STANDARD6).slice(0, 7);
    return [[b.feat, 50]].concat(others.map(n => [n, 50 / others.length]));
  }

  function render(fromPull) {
    const b = B(), s = S();
    const groups = [...new Set(BANNERS.map(x => x.group))];
    const rate6 = s.pity >= 79 ? 100 : s.pity >= 65 ? (0.8 + 5 * (s.pity + 1 - 65)) : 0.8;
    const o = b.feat ? OPS.find(o => o.n === b.feat) : null;
    host.innerHTML = `<p class="tt__kicker">TALOS-II // HEADHUNTING SIMULATION</p><h1>Headhunting simulator</h1>
<div class="gs">
  <aside class="gs__side" aria-label="Banners">
    ${groups.map(g => `<p class="gs__g">${esc(g)}</p>${BANNERS.filter(x => x.group === g).map(x => `<button class="gs__b${x.id === cur ? " on" : ""}" data-gs-b="${x.id}">
      ${x.group === "Live now" ? '<span class="gs__live">LIVE</span>' : ""}<b>${esc(x.feat || x.name)}</b><small>${esc(x.feat ? x.name.replace(/^What if: /, "") : "")}${x.feat ? " · " : ""}${esc(x.note)}</small></button>`).join("")}`).join("")}
  </aside>
  <div class="gs__main">
    <div class="gs__hero${fromPull && s.last.length ? " is-flash gs__hero--r" + Math.max(...s.last.map(r => r.rar)) : ""}" style="--pc:${o && o.e ? EL[o.e] : "#8a8d90"}">
      <b class="gs__ghost" aria-hidden="true">${esc((b.feat || "BASIC").toUpperCase())}</b>
      <p class="gs__tag">${b.feat ? (b.group === "Standard" ? "STANDARD" : "CHARTERED HEADHUNTING") : "BASIC HEADHUNTING"}</p>
      <h2>${esc(b.feat || "Basic Headhunting")}</h2>
      <p class="gs__sub">${esc(b.feat ? b.name.replace(/^What if: /, "") : "Permanent banner with the standard 6★ operators")}${o && o.e ? " · " + esc(o.e) + " · " + esc(o.c) : ""}</p>
    </div>
    <div class="gs__stats">
      <p><span>Total pulls</span><b>${s.total}</b></p>
      <p><span>Pulls since last 6★</span><b>${s.pity}</b></p>
      <p><span>Next pull 6★ rate</span><b>${rate6.toFixed(1)}%</b></p>
      ${b.feat ? `<p><span>Featured guarantee</span><b>${s.gotFeat ? "Got it" : Math.max(0, 120 - s.total) + " left"}</b></p>` : `<p><span>5★ guarantee</span><b>${Math.max(0, 10 - s.since5)} left</b></p>`}
      <p><span>Oroberyl spent</span><b>${s.spent.toLocaleString("en-US")}</b></p>
      ${b.feat ? `<p><span>Copy tokens</span><b>${Math.floor(s.total / 240)}</b></p>` : ""}
    </div>
    <div class="gs__bar">
      <p class="gs__r6"><span>6★ (0.8%)</span><b>${s.n6}</b></p>
      <p class="gs__r5"><span>5★ (8%)</span><b>${s.n5}</b></p>
      <p class="gs__r4"><span>4★ (91.2%)</span><b>${s.n4}</b></p>
      <div class="gs__btns">
        <button class="gs__reset" data-gs="reset">Reset</button>
      </div>
    </div>
    <div class="gs__console">
      <div class="gs__mode" role="radiogroup" aria-label="Pulls per lever">
        <button role="radio" aria-checked="${mode === 1}" data-gs-mode="1"><b>×1</b><small>500 Oroberyl</small></button>
        <button role="radio" aria-checked="${mode === 10}" data-gs-mode="10"><b>×10</b><small>5,000 Oroberyl</small></button>
      </div>
      <p class="gs__hint"><b>Drag the lever down</b> to start headhunting<small>or tap it · Enter / ↓ on a keyboard</small></p>
      <div class="gs__lever" id="gsLever">
        <span class="gs__slot" aria-hidden="true"></span>
        <span class="gs__arrow" aria-hidden="true"></span>
        <button class="gs__handle" id="gsHandle" aria-label="Pull the lever: headhunt ×${mode}"><i></i></button>
        <span class="gs__caution" aria-hidden="true">CAUTION · ONE TIME ONLY</span>
      </div>
    </div>
    ${b.feat ? `<div class="gs__bonus${s.bonus === "ready" ? " is-ready" : ""}">${s.bonus === "ready" ? `<span>Free ten-pull unlocked at 30 pulls. It doesn't count towards pity.</span><button data-gs="bonus">Use free ×10</button>` : s.bonus === "used" ? "<span>Free ten-pull used.</span>" : `<span>Free ten-pull unlocks at 30 pulls (${Math.max(0, 30 - s.total)} to go).</span>`}</div>` : ""}
    <label class="gs__start">Starting pity <small>(pulls since your last 6★, carried over)</small><input type="number" min="0" max="79" data-gs-start value="${startPity}"></label>
    <p class="gs__h">LATEST PULL</p>
    <div class="gs__last${fromPull ? " is-new" : ""}">${s.last.length ? s.last.map(card).join("") : '<p class="gs__empty">No pulls yet.</p>'}</div>
    <div class="gs__two">
      <section><p class="gs__h">${b.feat ? "6★ RATES ON THIS BANNER" : "6★ POOL"}</p>
        <ul class="gs__rates">${rates(b).map(([n, p]) => `<li${n === b.feat ? ' class="is-feat"' : ""}><span>${esc(n)}</span><b>${p.toFixed(2)}%</b></li>`).join("")}</ul>
        <p class="gs__note">Share of each 6★ you pull.${b.feat && !b.off.length ? " This banner's off-rate operators aren't published, so the standard five are used." : ""}</p></section>
      <section><details class="gs__hist"><summary>Pull history <small>(${s.hist.length})</small></summary>
        <ol>${s.hist.filter(h => h.rar >= 5).slice(0, 60).map(h => `<li class="gs__h${h.rar}"><span>${h.n === "bonus" ? "Bonus" : "#" + h.n}</span>${esc(h.who)} ${"★".repeat(h.rar)}${h.feat ? " · featured" : ""}${h.guaranteed ? " (120 guarantee)" : ""}</li>`).join("") || "<li>No 5★ or 6★ yet.</li>"}</ol>
        <p class="gs__note">Shows 5★ and 6★ pulls.</p></details>
        <details class="gs__how"><summary>How does this work?</summary>
        <p>Rates follow the published rules: 6★ 0.8%, 5★ 8%, 4★ 91.2%. After 65 pulls without a 6★ the rate climbs 5% a pull, and the 80th pull is always a 6★. On Chartered banners a 6★ is the featured operator half the time, and the featured operator is guaranteed by your 120th pull on that banner (once). Every 10 pulls include at least one 5★. Pity carries between banners; the 120 counter doesn't.</p>
        <p>It's a simulation for fun: nothing is spent and nothing is saved.</p></details></section>
    </div>
  </div>
</div>`;
  }

  host.addEventListener("click", e => {
    const bb = e.target.closest("[data-gs-b]");
    if (bb) { cur = bb.dataset.gsB; render(); return; }
    const m = e.target.closest("[data-gs-mode]");
    if (m) { mode = +m.dataset.gsMode; render(); return; }
    if (e.target.closest("#gsHandle")) { if (!leverDragged) autoPull(); leverDragged = false; return; }
    const a = e.target.closest("[data-gs]");
    if (!a) return;
    const v = a.dataset.gs;
    if (v === "reset") { state[cur] = Object.assign(fresh(), { pity: startPity }); render(); }
    else if (v === "bonus") { if (S().bonus === "ready") pull(10, true); }
    else pull(+v);
  });

  /* ---------- the lever ----------
     Drag the handle down past ~75% of the track and let go to pull (it springs back either way).
     A tap, Enter, Space or ↓ plays the pull on its own. */
  let leverDragged = false, ld = null;
  const setP = p => { const l = host.querySelector("#gsLever"); if (l) l.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3)); };
  function fire() {
    if (busy) return; busy = true;
    const l = host.querySelector("#gsLever");
    if (l) { l.classList.add("is-fired"); setP(1); }
    if (navigator.vibrate) try { navigator.vibrate(20); } catch (_) { /* ignore */ }
    setTimeout(() => { busy = false; pull(mode); }, 260);   // render() rebuilds the lever at rest
  }
  function autoPull() {
    if (busy) return;
    const l = host.querySelector("#gsLever"); if (!l) return;
    l.classList.add("is-auto"); setP(1);
    setTimeout(fire, 320);
  }
  host.addEventListener("pointerdown", e => {
    const h = e.target.closest("#gsHandle"); if (!h || busy || e.button > 0) return;
    const track = host.querySelector("#gsLever").getBoundingClientRect();
    ld = { y: e.clientY, travel: track.height - h.offsetHeight, moved: false };
    h.setPointerCapture(e.pointerId);
    host.querySelector("#gsLever").classList.add("is-drag");
  });
  host.addEventListener("pointermove", e => {
    if (!ld) return;
    const dy = e.clientY - ld.y;
    if (Math.abs(dy) > 4) ld.moved = true;
    setP(dy / ld.travel);
  });
  const leverUp = () => {
    if (!ld) return;
    const l = host.querySelector("#gsLever"), p = l ? +getComputedStyle(l).getPropertyValue("--p") || 0 : 0;
    leverDragged = ld.moved; ld = null;
    if (l) l.classList.remove("is-drag");
    if (p >= 0.75) fire(); else setP(0);
  };
  host.addEventListener("pointerup", leverUp);
  host.addEventListener("pointercancel", leverUp);
  host.addEventListener("keydown", e => {
    if (!e.target.closest("#gsHandle")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); autoPull(); }
  });
  host.addEventListener("change", e => {
    if (!e.target.hasAttribute("data-gs-start")) return;
    startPity = Math.max(0, Math.min(79, Math.floor(+e.target.value) || 0));
    const s = S(); if (!s.total) s.pity = startPity;
    render();
  });
  render();
})();
