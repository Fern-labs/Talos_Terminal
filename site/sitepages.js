/* Talos Terminal: Contact page (the mail button) and Site updates (the notice button, a changelog of this website).
   The notice button's orange dot shows until a visitor has opened the latest site update (localStorage "tt-seen-log").
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc, url, EXT } = window.TT;

  /* ---------- contact details: fill these in (leave "" to hide a row) ---------- */
  const CONTACT = [
    ["Email", "", "mailto"],          // e.g. "you@example.com"
    ["Discord", "", "text"],          // e.g. "username" or an invite link
    ["Reddit", "", "link"],           // e.g. "https://www.reddit.com/user/..."
    ["X / Twitter", "", "link"]       // e.g. "https://x.com/..."
  ];
  const TOPICS = ["Mistake or wrong data", "Bug on the site", "Suggestion", "Something else"];

  /* ---------- site changelog, newest first ---------- */
  const LOG = [
    { d: "2026-12-01", v: "Build 2026.12.01", items: [
      "New: Settings (gear button) for your server region and the interface language: English, 日本語, 한국어, 简体中文, 繁體中文, Deutsch, Français or Español. About moved into Credits.",
      "New: The Headhunting simulator now has a pull lever like the game. Pick ×1 or ×10, then drag the lever down (or tap it).",
      "New: Tier list maker (TIER LIST tile) for operators, weapons, story, updates, or your own pictures. The Updates timeline now opens from the PATCH button.",
      "New: Build your own teams on the Teams screen (My teams). Drag operators onto the stage or tap to add them; teams save in your browser.",
      "New: Factory guide (FACTORY tile). Pick your stage, or enter your Authority Level, to see where the story needs the factory, what unlocks, what to build and videos that help.",
      "New: Every page now uses a light theme in the style of the game's menus (grey gradient, dot grid, white cards).",
      "New: Headhunting simulator (GACHA tile) with Endfield's rates, pity and guarantees.",
      "New: Pull planner (PLANNER tile). Add any banner, including Version 2.0 teasers and possible reruns, and check it against your savings and income.",
      "New: Free Operator showcase for Mimino (FREE OP tile), with a live countdown.",
      "New: Teams screen in the style of the game's, with datafield.cc's recommended teams.",
      "New: Lore page (in progress) and a Community page with fan tools, Reddit and Twitch links.",
      "New: Contact page (mail button) and this Site updates page (notice button).",
      "About: a note that this is a fan-made collection, with a contact link for credit or removal requests.",
      "Operators: builds for every operator from datafield.cc, plus Camille, Liino and Mi Fu.",
      "Menu: swipe the Breaking News panel; the rim flags sway again on desktop; the top readouts are centred on the disc.",
      "Removed: tier list, Guides page and the top tab bar."] },
    { d: "2026-11-30", v: "Build 2026.11.30", items: [
      "Launch: game-style 3D menu home, with a portrait layout on phones.",
      "Event Center with live countdowns and server times, Banners in the style of Headhunting, and dev livestreams in your time zone.",
      "Title screen on the power button, customisable profile, and server time in the top bar.",
      "Basic security headers and safe handling of everything the site displays."] }
  ];
  const LATEST = LOG[0].d;
  const fmt = d => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

  /* ---------- Contact ---------- */
  const contactHost = document.getElementById("ttContact");
  if (contactHost) {
    const rows = CONTACT.filter(c => c[1]);
    const email = (CONTACT.find(c => c[2] === "mailto" && c[1]) || [])[1] || "";
    const val = ([label, v, kind]) => kind === "link" ? `<a href="${esc(url(v))}" target="_blank" ${EXT}>${esc(v.replace(/^https?:\/\/(www\.)?/, ""))}</a>`
      : kind === "mailto" ? `<span class="ct__copy">${esc(v)}</span>` : esc(v);
    contactHost.innerHTML = `<p class="tt__kicker">CONTACT</p><h1>Contact me</h1>
<p class="tt__lede">Found a mistake, something broken, or have an idea for the site? Get in touch.</p>
<div class="ct">
  <section class="ct__box">
    <p class="ct__h">WHERE TO REACH ME</p>
    ${rows.length ? `<ul class="ct__list">${rows.map(r => `<li><span>${esc(r[0])}</span>${val(r)}</li>`).join("")}</ul>` : `<p class="ct__soon">Contact details are coming soon.</p>`}
    <p class="ct__note">This is an unofficial fan site. For account or payment problems in the game, contact GRYPHLINE's support instead.</p>
  </section>
  <section class="ct__box">
    <p class="ct__h">WRITE A MESSAGE</p>
    <form class="ct__form" novalidate>
      <label>Topic<select id="ctTopic">${TOPICS.map(t => `<option>${esc(t)}</option>`).join("")}</select></label>
      <label>Page or operator <small>(optional)</small><input id="ctWhere" maxlength="80" placeholder="e.g. Operators: Rossi"></label>
      <label>Message<textarea id="ctMsg" rows="6" maxlength="2000" placeholder="What did you notice?"></textarea></label>
      <div class="ct__acts">
        <button type="submit" class="ct__btn">Copy message</button>
        ${email ? `<a class="ct__btn ct__btn--alt" id="ctMail" href="#">Open in email</a>` : ""}
        <span class="ct__ok" role="status"></span>
      </div>
      <p class="ct__note">The site can't send messages itself. Copy your message and paste it ${rows.length ? "into one of the places above" : "wherever you reach me"}.${email ? " Or open it in your email app; if that doesn't work, use the address above." : ""}</p>
    </form>
  </section>
</div>`;
    const text = () => `[Talos Terminal] ${contactHost.querySelector("#ctTopic").value}${contactHost.querySelector("#ctWhere").value ? " — " + contactHost.querySelector("#ctWhere").value : ""}\n\n${contactHost.querySelector("#ctMsg").value}`;
    const ok = msg => { const o = contactHost.querySelector(".ct__ok"); o.textContent = msg; setTimeout(() => { o.textContent = ""; }, 2500); };
    contactHost.querySelector("form").addEventListener("submit", async e => {
      e.preventDefault();
      if (!contactHost.querySelector("#ctMsg").value.trim()) { ok("Write a message first."); return; }
      try { await navigator.clipboard.writeText(text()); ok("Copied. Paste it where you reach me."); } catch (_) { ok("Couldn't copy: select the message and copy it yourself."); }
    });
    const mail = contactHost.querySelector("#ctMail");
    if (mail) mail.addEventListener("click", e => {
      e.preventDefault();
      const t = text().split("\n\n");
      mail.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(t[0])}&body=${encodeURIComponent(t.slice(1).join("\n\n"))}`;
      window.location.href = mail.href;
    });
  }

  /* ---------- Site updates ---------- */
  const logHost = document.getElementById("ttSiteLog");
  if (logHost) {
    logHost.innerHTML = `<p class="tt__kicker">NOTICE</p><h1>Site updates</h1>
<p class="tt__lede">What's changed on this website. For game updates, see the Updates page.</p>
<div class="sl">${LOG.map((e, i) => `<article class="sl__entry">
  <p class="sl__date">${fmt(e.d)}${i === 0 ? ' <span class="sl__new">LATEST</span>' : ""}</p>
  <h2>${esc(e.v)}</h2>
  <ul>${e.items.map(t => { const m = t.match(/^(New|Removed|Launch|Operators|Menu):\s*/); return `<li>${m ? `<b class="sl__tag sl__tag--${m[1].toLowerCase()}">${esc(m[1])}</b>` : ""}${esc(m ? t.slice(m[0].length).replace(/^./, c => c.toUpperCase()) : t)}</li>`; }).join("")}</ul>
</article>`).join("")}</div>`;
  }

  // Orange dot on the notice button until the latest site update has been seen.
  function seen() { try { return localStorage.getItem("tt-seen-log") === LATEST; } catch (e) { return false; } }
  function syncDot() { document.querySelectorAll('[data-action="siteupdates"] .ef-dot').forEach(d => { d.style.display = seen() ? "none" : ""; }); }
  function onHash() {
    if (location.hash === "#siteupdates") { try { localStorage.setItem("tt-seen-log", LATEST); } catch (e) { /* storage may be blocked */ } syncDot(); }
  }
  window.addEventListener("hashchange", onHash);
  onHash(); syncDot();
  setTimeout(syncDot, 1500);
})();
