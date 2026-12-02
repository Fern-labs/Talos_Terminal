/* Talos Terminal: Dev livestreams. Official special programs with their times in the viewer's own zone and in a
   table of common zones (Intl handles daylight saving), a live countdown for the next announced one, and past
   programs with replay links and codes where known. To add a stream, add one line to STREAMS.
   GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const { esc, url, EXT } = window.TT;   // site/safe.js
  const box = document.getElementById("ttStreams");
  if (!box) return;

  // t: ISO time with offset (official times are UTC+8); timeKnown false = only the date was confirmed
  const STREAMS = [
    { v: "2.0", title: "Version 2.0 Special Program", t: null, note: "Version 2.0 arrives in 2027; programs usually air one to two weeks before an update." },
    { v: "1.7", title: "New Version & 2.0 Reveal Special Program", t: "2026-11-21T19:30:00+08:00", replay: "https://youtube.com/live/7YZ4VIUwn5c",
      note: "Revealed Version 1.7 (Kay, free Mimino, the Old Dam) and a first look at 2.0 and Rhodes Island." },
    { v: "1.6", title: "Sanctuary of Ink Special Program", t: "2026-10-06T19:30:00+08:00", timeKnown: false,
      note: "Revealed Si, Argent Flow, the Steam launch and Contingency Contract Season 2, with a Rhodes Island tease." },
    { v: "1.5", title: "Dreamscape of Wind and Snow Preview Program", t: "2026-08-21T19:30:00+08:00",
      note: "Revealed Typhoeus and the free operator Purrchena." },
    { v: "1.1", title: "Version 1.1 Dev Log", t: "2026-03-01T19:30:00+08:00", note: "Game improvements and the first post-launch update." },
    { v: "1.0", title: "Official Release Special Program", t: "2026-01-16T19:30:00+08:00", codes: ["RETURNOFALL", "ALLFIELD"],
      note: "Launch details ahead of the January 22 release. Its codes expired on January 29, 2026." },
  ];
  const ANNIVERSARY = { title: "1st Anniversary Festival", dates: "Jan 9–10, 2027", note: "Announced during the 1.6 program. Online broadcast details not announced yet." };
  const USUAL_SLOT = "19:30 (UTC+8)";

  const ZONES = [["Pacific (LA)", "America/Los_Angeles"], ["Eastern (NY)", "America/New_York"], ["São Paulo", "America/Sao_Paulo"],
    ["London", "Europe/London"], ["Central Europe", "Europe/Berlin"], ["India", "Asia/Kolkata"], ["UTC+8 (official)", "Asia/Shanghai"], ["Japan / Korea", "Asia/Tokyo"]];
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const fmt = (ms, tz, opts) => new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: tz }, opts)).format(new Date(ms));
  const dayTime = (ms, tz) => fmt(ms, tz, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const dateOnly = (ms, tz) => fmt(ms, tz, { month: "short", day: "numeric", year: "numeric" });
  const zoneName = tz => (fmt(Date.now(), tz, { timeZoneName: "short" }).split(" ").pop());
  const pad = n => String(n).padStart(2, "0");
  function cd(ms) {
    if (ms < 0) ms = 0;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    return (d ? d + "d " : "") + pad(Math.floor(s % 86400 / 3600)) + "h " + pad(Math.floor(s % 3600 / 60)) + "m " + pad(s % 60) + "s";
  }

  /** The usual 19:30 UTC+8 slot on an arbitrary day, to show what it means locally while nothing is announced. */
  function slotExample() { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 11, 30); }

  function zoneTable(ms) {
    return `<table class="ls__zones"><thead><tr><th>Zone</th><th>Local time</th></tr></thead><tbody>
<tr class="ls__mine"><td>Your time <small>${esc(zoneName(mine))}</small></td><td>${esc(dayTime(ms, mine))}</td></tr>
${ZONES.map(([n, tz]) => `<tr><td>${esc(n)} <small>${esc(zoneName(tz))}</small></td><td>${esc(dayTime(ms, tz))}</td></tr>`).join("")}</tbody></table>`;
  }

  function render() {
    const now = Date.now();
    const timed = STREAMS.filter(s => s.t).map(s => Object.assign({ ms: Date.parse(s.t) }, s));
    const next = timed.filter(s => s.ms > now - 3 * 3600e3).sort((a, b) => a.ms - b.ms)[0];   // live for ~3 h after start
    const past = timed.filter(s => s !== next && s.ms <= now).sort((a, b) => b.ms - a.ms);
    const tba = STREAMS.find(s => !s.t);
    let hero;
    if (next) {
      const liveNow = next.ms <= now;
      hero = `<article class="ls__hero">
  <p class="ls__tag">${liveNow ? '<i class="ls__dot"></i>Live now' : "Next special program"} · v${esc(next.v)}</p>
  <h2>${esc(next.title)}</h2>
  <p class="ls__big">${esc(dayTime(next.ms, mine))} <small>your time</small></p>
  ${liveNow ? "" : `<p class="ls__cd"><span data-cd="${next.ms}" data-cd-pre="Starts in ">Starts in ${cd(next.ms - now)}</span></p>`}
  ${zoneTable(next.ms)}
</article>`;
    } else {
      const ex = slotExample();
      hero = `<article class="ls__hero">
  <p class="ls__tag">Next special program · v${esc(tba.v)}</p>
  <h2>Not announced yet</h2>
  <p class="ls__lead">${esc(tba.note)}</p>
  <p class="ls__lead">Programs have aired at <b>${USUAL_SLOT}</b>. For you that's <b>${esc(fmt(ex, mine, { hour: "numeric", minute: "2-digit" }))}</b> (${esc(zoneName(mine))}), on the same date or the day before depending on where you live.</p>
  <p class="ls__lead">Announcements come from the official X account, <a href="https://x.com/AKEndfield" ${EXT}>@AKEndfield</a>, a few days ahead.</p>
  <details class="ls__more"><summary>The usual slot in other zones</summary>${zoneTable(ex).replace(/Mon, |Tue, |Wed, |Thu, |Fri, |Sat, |Sun, /g, "")}</details>
</article>`;
    }
    box.innerHTML = hero + `
<h2>Coming up</h2>
<div class="ls__row"><div class="ls__when"><b>${esc(ANNIVERSARY.dates)}</b></div><div><h3>${esc(ANNIVERSARY.title)}</h3><p>${esc(ANNIVERSARY.note)}</p></div></div>
<h2>Past programs</h2>
${past.map(s => `<div class="ls__row"><div class="ls__when"><b>${s.timeKnown === false ? esc(dateOnly(s.ms, "Asia/Shanghai")) : esc(dayTime(s.ms, mine))}</b><small>${s.timeKnown === false ? "time not confirmed" : "your time"}</small></div>
<div><h3><span class="ls__v">v${esc(s.v)}</span>${esc(s.title)}</h3><p>${esc(s.note)}</p>
${s.codes ? `<p class="ls__codes">${s.codes.map(c => `<code>${esc(c)}</code>`).join(" ")} <small>expired</small></p>` : ""}</div>
${s.replay ? `<a class="ls__replay" href="${url(s.replay)}" ${EXT}>Replay</a>` : "<span></span>"}</div>`).join("")}
<p class="tt__note">Programs for Versions 1.2–1.4 aren't listed yet. Dates come from official announcements as reported by Game8 and other trackers.</p>`;
  }
  render();
})();
