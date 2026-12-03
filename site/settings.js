/* Talos Terminal: Settings (the gear button): server region and interface language. GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc } = window.TT;
  const host = document.getElementById("ttSettings");
  if (!host) return;
  function draw() {
    const S = window.TT.servers || {}, cur = window.TT.getServer ? window.TT.getServer() : "";
    const langs = window.TT.langs || [["en", "English"]], lang = window.TT.getLang ? window.TT.getLang() : "en";
    host.innerHTML = `<p class="tt__kicker">// SETTINGS</p><h1>Settings</h1>
<p class="tt__lede">Saved in this browser.</p>
<section class="st__box">
  <h2 class="st__h">Region</h2>
  <p class="st__p">Which game server's clock to use for event times, banner countdowns and the daily reset.</p>
  <div class="st__seg" role="radiogroup" aria-label="Server region">${Object.keys(S).map(k => `<button role="radio" aria-checked="${k === cur}" data-st-srv="${k}">
    <b>${esc(S[k].label)}</b><small>UTC${S[k].off >= 0 ? "+" : "−"}${Math.abs(S[k].off)}</small></button>`).join("")}</div>
</section>
<section class="st__box">
  <h2 class="st__h">Language</h2>
  <p class="st__p">Changes the menu, page titles and buttons. Guides, builds and other page text are still in English.</p>
  <div class="st__seg st__seg--lang" role="radiogroup" aria-label="Language">${langs.map(([c, n]) => `<button role="radio" aria-checked="${c === lang}" data-st-lang="${c}" lang="${c}" data-no-i18n><b>${esc(n)}</b></button>`).join("")}</div>
  <p class="st__note">Translations are fan-made. Spotted a mistake? Let us know through Contact.</p>
</section>`;
  }
  host.addEventListener("click", e => {
    const s = e.target.closest("[data-st-srv]");
    if (s) { window.TT.setServer(s.dataset.stSrv); draw(); return; }
    const l = e.target.closest("[data-st-lang]");
    if (l && window.TT.setLang) { window.TT.setLang(l.dataset.stLang); draw(); }
  });
  draw();
  addEventListener("hashchange", () => { if (location.hash === "#settings") draw(); });
})();
