/* Talos Terminal: Tier list maker (the TIER LIST tile).
   Presets: operators, weapons, story, updates, and a custom list for your own pictures and text.
   Everything is saved in this browser (localStorage "tt-tier:<preset>"); custom pictures are shrunk and kept as data URLs,
   so nothing is uploaded anywhere.
   Mouse/pen: drag tiles between rows and the pool. Touch/keyboard: tap a tile to pick it up, then tap a row to drop it.
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const { esc } = window.TT;
  const host = document.getElementById("ttTier");
  if (!host) return;
  const OPS = window.TT.ops || [], EL = window.TT.EL || {}, BUILDS = window.TT.builds || {}, VERSIONS = window.TT.versions || [];
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const initials = n => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();

  /* ---------- presets ---------- */
  const weapons = (() => {
    const set = new Map();
    Object.values(BUILDS).forEach(b => (b.w || []).forEach(([n]) => { const name = String(n).replace(/\s+R\d+$/, ""); if (!set.has(name)) set.set(name, true); }));
    return [...set.keys()].sort((a, b) => a.localeCompare(b));
  })();
  const PRESETS = {
    operators: { name: "Operators", items: () => OPS.slice().sort((a, b) => (b.r - a.r) || a.n.localeCompare(b.n)).map(o => ({ id: "op:" + o.n, label: o.n, op: o })) },
    weapons: { name: "Weapons", items: () => weapons.map(w => ({ id: "w:" + w, label: w })) },
    story: { name: "Story", items: () => [
      ["Prologue", "Prologue"], ["Ch. I · Process I", "Chapter I, Process I"], ["Ch. I · Process II", "Chapter I, Process II"],
      ["Ch. I · Process III", "Chapter I, Process III"], ["Ch. I · Process IV", "Chapter I, Process IV"], ["Ch. II · Wuling", "Chapter II (Wuling)"]
    ].map(([short, full]) => ({ id: "s:" + full, label: short, title: full }))
      .concat(VERSIONS.filter(v => v[2].length > 4 && v[0] !== "1.0").map(([v, n]) => ({ id: "s:" + v, label: n, sub: "Ver " + v + " story", title: v + " · " + n }))) },
    updates: { name: "Updates", items: () => VERSIONS.filter(v => v[2].length > 4).map(([v, n]) => ({ id: "v:" + v, label: n, big: v, title: "Version " + v + " · " + n })) },
    custom: { name: "Custom", items: () => [] }
  };
  const ORDER = ["operators", "weapons", "story", "updates", "custom"];
  // Accent colours in the site's own palette (the label stays dark; the stripe takes the colour).
  const COLORS = ["#ffde00", "#ff9a3c", "#6cc46a", "#4fb6e8", "#b98cff", "#ff6a6a", "#a6a6a0", "#f2f1ec"];
  const DEFAULT_ROWS = () => ["S", "A", "B", "C", "D"].map((l, i) => ({ id: "r" + i, label: l, color: COLORS[i], items: [] }));

  /* ---------- state ---------- */
  let preset = "operators";
  try { const p = localStorage.getItem("tt-tier-last"); if (PRESETS[p]) preset = p; } catch (_) { /* ignore */ }
  let B = null;          // current board: { rows: [{id,label,color,items:[]}], pool: [], extra: [{id,label,img}] }
  let sel = null;        // picked-up item id (tap mode)
  const KEY = p => "tt-tier:" + p;

  function itemsOf(board) {
    const map = new Map();
    PRESETS[preset].items().forEach(i => map.set(i.id, i));
    (board.extra || []).forEach(x => map.set(x.id, { id: x.id, label: x.label, img: x.img, extra: true }));
    return map;
  }
  function load() {
    let b = null;
    try { b = JSON.parse(localStorage.getItem(KEY(preset)) || "null"); } catch (_) { b = null; }
    if (!b || !Array.isArray(b.rows)) b = { rows: DEFAULT_ROWS(), pool: [], extra: [] };
    b.rows = b.rows.slice(0, 12).map((r, i) => ({
      id: typeof r.id === "string" ? r.id : "r" + i, label: String(r.label || "?").slice(0, 24),
      color: COLORS.includes(r.color) ? r.color : COLORS[i % COLORS.length], items: Array.isArray(r.items) ? r.items.filter(x => typeof x === "string") : []
    }));
    b.extra = Array.isArray(b.extra) ? b.extra.filter(x => x && typeof x.id === "string" && x.id.startsWith("x:")).map(x => ({
      id: x.id, label: String(x.label || "").slice(0, 60), img: typeof x.img === "string" && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(x.img) ? x.img : ""
    })) : [];
    const all = itemsOf(b), seen = new Set();
    b.rows.forEach(r => { r.items = r.items.filter(id => all.has(id) && !seen.has(id) && seen.add(id)); });
    b.pool = (Array.isArray(b.pool) ? b.pool : []).filter(id => all.has(id) && !seen.has(id) && seen.add(id));
    all.forEach((_, id) => { if (!seen.has(id)) b.pool.push(id); });   // anything new goes to the pool
    B = b;
  }
  function save() {
    try { localStorage.setItem(KEY(preset), JSON.stringify(B)); localStorage.setItem("tt-tier-last", preset); return true; }
    catch (_) { say("Your browser's storage is full: remove some custom pictures and try again."); return false; }
  }

  /* ---------- markup ---------- */
  host.innerHTML = `<p class="tt__kicker">// RANK ANYTHING</p><h1>Tier list maker</h1>
<p class="tt__lede">Drag tiles into rows (or tap a tile, then tap a row). Rename rows by clicking their label. Lists save in this browser only.</p>
<div class="tl__bar">
  <div class="tl__tabs" role="tablist" aria-label="Tier list">${ORDER.map(p => `<button role="tab" data-tl-p="${p}">${PRESETS[p].name}</button>`).join("")}</div>
  <div class="tl__acts">
    <button class="tl__btn" data-tl-addrow>+ Row</button>
    <button class="tl__btn" data-tl-reset>Reset</button>
  </div>
</div>
<p class="tl__msg" id="tlMsg" aria-live="polite"></p>
<div class="tl-wrap">
<div class="tl-board" id="tlBoard"></div>
<div class="tl__poolwrap">
  <div class="tl__poolhead"><b>UNRANKED</b> <small id="tlCount"></small>
    <input class="tl__q" id="tlQ" type="search" placeholder="Filter" aria-label="Filter unranked tiles">
    <span class="tl__add" id="tlAdd">
      <input class="tl__text" id="tlText" type="text" maxlength="60" placeholder="Add a text tile" aria-label="New text tile">
      <button class="tl__btn" data-tl-addtext>Add</button>
      <label class="tl__btn tl__file" id="tlFileL">Add pictures<input id="tlFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden></label>
    </span>
  </div>
  <div class="tl__pool tl__drop" id="tlPool" data-row="pool"></div>
</div>
</div>`;
  const $ = s => host.querySelector(s);
  let poolQ = "";

  function tileHTML(it) {
    if (!it) return "";
    const cls = ["tl__tile"];
    let face = "", style = "";
    if (it.op) {
      style = `--pc:${EL[it.op.e] || "#6b6e72"}`;
      face = `<span class="tl__por" data-por="art/portraits/${slug(it.op.n)}"><b>${esc(initials(it.op.n))}</b></span>`;
    } else if (it.img) {
      face = `<span class="tl__por has-img" style="background-image:url('${it.img}')"></span>`;
    } else if (it.big) {
      cls.push("tl__tile--ver"); face = `<span class="tl__big">${esc(it.big)}</span>`;
    } else cls.push("tl__tile--text");
    if (sel === it.id) cls.push("is-sel");
    return `<button class="${cls.join(" ")}" data-id="${esc(it.id)}" style="${style}" title="${esc(it.title || it.label)}">${face}<span class="tl__lbl">${esc(it.label)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}${it.extra ? `<i class="tl__x" data-tl-del="${esc(it.id)}" title="Delete this tile" aria-label="Delete">×</i>` : ""}</button>`;
  }
  function draw() {
    const all = itemsOf(B);
    host.querySelectorAll("[data-tl-p]").forEach(b => b.setAttribute("aria-selected", b.dataset.tlP === preset));
    $("#tlBoard").innerHTML = B.rows.map((r, i) => `<div class="tl__row">
  <div class="tl__label" style="--rc:${r.color}"><span class="tl__name" data-tl-name="${i}" title="Click to rename">${esc(r.label)}</span>
    <span class="tl__rowbtns"><button data-tl-color="${i}" title="Change colour" aria-label="Change colour">●</button><button data-tl-up="${i}" aria-label="Move row up">▲</button><button data-tl-down="${i}" aria-label="Move row down">▼</button><button data-tl-delrow="${i}" aria-label="Delete row">✕</button></span></div>
  <div class="tl__items tl__drop" data-row="${i}">${r.items.map(id => tileHTML(all.get(id))).join("")}</div>
</div>`).join("");
    const pool = B.pool.filter(id => { const it = all.get(id); return it && (!poolQ || (it.label + " " + (it.title || "")).toLowerCase().includes(poolQ)); });
    $("#tlPool").innerHTML = pool.map(id => tileHTML(all.get(id))).join("") ||
      `<p class="tl__empty">${preset === "custom" && !B.extra.length ? "Add pictures or text tiles to start your own list." : B.pool.length ? "No unranked tiles match." : "Everything is ranked."}</p>`;
    $("#tlCount").textContent = `${B.pool.length} of ${all.size}`;
    $("#tlFileL").hidden = preset !== "custom";
    host.querySelectorAll("[data-por]").forEach(node => window.TT.findArt(node.dataset.por).then(u => {
      if (u && node.isConnected) { node.style.backgroundImage = `url("${new URL(u, document.baseURI).href}")`; node.classList.add("has-img"); }
    }));
    host.classList.toggle("tl-has-sel", !!sel);
  }
  let msgT = 0;
  function say(t) { const m = $("#tlMsg"); m.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { m.textContent = ""; }, 4000); }

  /* ---------- moving tiles ---------- */
  function remove(id) {
    B.rows.forEach(r => { const i = r.items.indexOf(id); if (i >= 0) r.items.splice(i, 1); });
    const i = B.pool.indexOf(id); if (i >= 0) B.pool.splice(i, 1);
  }
  function move(id, row, before) {
    remove(id);
    const list = row === "pool" ? B.pool : B.rows[+row].items;
    const at = before ? list.indexOf(before) : -1;
    if (at >= 0) list.splice(at, 0, id); else list.push(id);
    sel = null; $("#tlMsg").textContent = ""; save(); draw();
  }
  /** Where a drop at (x, y) lands: the row under the pointer and the tile it goes in front of. */
  function dropAt(x, y) {
    const zone = document.elementFromPoint(x, y);
    const drop = zone && zone.closest(".tl__drop, .tl__row");
    if (!drop || !host.contains(drop)) return null;
    const z = drop.classList.contains("tl__row") ? drop.querySelector(".tl__drop") : drop;
    let before = null;
    for (const t of z.querySelectorAll(".tl__tile:not(.is-lifted)")) {
      const r = t.getBoundingClientRect();
      if (y < r.top - 4) { before = t.dataset.id; break; }
      if (y <= r.bottom + 4 && x < r.left + r.width / 2) { before = t.dataset.id; break; }
    }
    return { row: z.dataset.row, before, el: z };
  }

  /* ---------- clicks ---------- */
  host.addEventListener("click", e => {
    if (justDragged) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const t = e.target;
    const p = t.closest("[data-tl-p]");
    if (p) { preset = p.dataset.tlP; sel = null; poolQ = ""; $("#tlQ").value = ""; load(); save(); draw(); return; }
    const del = t.closest("[data-tl-del]");
    if (del) { const id = del.dataset.tlDel; remove(id); B.extra = B.extra.filter(x => x.id !== id); save(); draw(); return; }
    const tile = t.closest(".tl__tile");
    if (tile) { sel = sel === tile.dataset.id ? null : tile.dataset.id; draw(); if (sel) say("Now tap a row (or Unranked) to put it there. Esc cancels."); return; }
    if (t.closest("[data-tl-name]")) { renameRow(+t.closest("[data-tl-name]").dataset.tlName); return; }
    const col = t.closest("[data-tl-color]");
    if (col) { const r = B.rows[+col.dataset.tlColor]; r.color = COLORS[(COLORS.indexOf(r.color) + 1) % COLORS.length]; save(); draw(); return; }
    const up = t.closest("[data-tl-up]"), down = t.closest("[data-tl-down]");
    if (up || down) {
      const i = +(up || down).dataset[up ? "tlUp" : "tlDown"], j = i + (up ? -1 : 1);
      if (j >= 0 && j < B.rows.length) { [B.rows[i], B.rows[j]] = [B.rows[j], B.rows[i]]; save(); draw(); }
      return;
    }
    const dr = t.closest("[data-tl-delrow]");
    if (dr) { const r = B.rows.splice(+dr.dataset.tlDelrow, 1)[0]; B.pool.unshift(...r.items); save(); draw(); return; }
    if (t.closest("[data-tl-addrow]")) {
      if (B.rows.length >= 12) { say("That's the most rows a list can have."); return; }
      B.rows.push({ id: "r" + Date.now(), label: "New", color: COLORS[B.rows.length % COLORS.length], items: [] }); save(); draw(); return;
    }
    if (t.closest("[data-tl-reset]")) {
      const b = t.closest("[data-tl-reset]");
      if (!b.classList.contains("is-confirm")) { b.classList.add("is-confirm"); b.textContent = "Tap again to reset"; setTimeout(() => { if (b.isConnected) { b.classList.remove("is-confirm"); b.textContent = "Reset"; } }, 2500); return; }
      b.classList.remove("is-confirm"); b.textContent = "Reset";
      B = { rows: DEFAULT_ROWS(), pool: [], extra: preset === "custom" ? B.extra : B.extra };   // keep custom tiles, unrank them
      const all = itemsOf(B); B.pool = [...all.keys()]; sel = null; save(); draw(); return;
    }
    if (t.closest("[data-tl-addtext]")) { addText(); return; }
    // tap mode: drop the picked-up tile on the row that was tapped
    if (sel) { const z = t.closest(".tl__row, .tl__drop"); if (z && host.contains(z)) { const d = z.classList.contains("tl__row") ? z.querySelector(".tl__drop") : z; move(sel, d.dataset.row, null); } }
  });
  host.addEventListener("input", e => { if (e.target.id === "tlQ") { poolQ = e.target.value.toLowerCase().trim(); draw(); } });
  host.addEventListener("keydown", e => {
    if (e.key === "Escape" && sel) { sel = null; draw(); }
    if (e.key === "Enter" && e.target.id === "tlText") { e.preventDefault(); addText(); }
  });

  function renameRow(i) {
    const n = host.querySelectorAll("[data-tl-name]")[i]; if (!n || n.isContentEditable) return;
    n.contentEditable = "plaintext-only"; if (n.contentEditable !== "plaintext-only") n.contentEditable = "true";
    n.classList.add("is-editing"); n.focus();
    const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    const done = keep => {
      n.removeEventListener("keydown", key); n.removeEventListener("blur", blur);
      const v = n.textContent.replace(/\s+/g, " ").trim().slice(0, 24);
      if (keep && v) { B.rows[i].label = v; save(); }
      draw();
    };
    const key = e => { if (e.key === "Enter") { e.preventDefault(); done(true); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(false); } };
    const blur = () => done(true);
    n.addEventListener("keydown", key); n.addEventListener("blur", blur);
  }
  function addText() {
    const inp = $("#tlText"), v = inp.value.replace(/\s+/g, " ").trim().slice(0, 60);
    if (!v) { inp.focus(); return; }
    const id = "x:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    B.extra.push({ id, label: v, img: "" }); B.pool.push(id);
    if (save()) { inp.value = ""; draw(); } else { B.extra.pop(); B.pool.pop(); }
  }
  /* Custom pictures: read locally, shrink to 160px and keep as a small data URL. Nothing leaves the browser. */
  $("#tlFile").addEventListener("change", async e => {
    const files = [...e.target.files].slice(0, 40); e.target.value = "";
    let added = 0;
    for (const f of files) {
      if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type) || f.size > 15e6) continue;
      try {
        const url = await shrink(f);
        const id = "x:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        B.extra.push({ id, label: f.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 60), img: url }); B.pool.push(id);
        if (!save()) { B.extra.pop(); B.pool.pop(); break; }
        added++;
      } catch (_) { /* skip unreadable files */ }
    }
    draw(); if (added) say(`Added ${added} picture${added > 1 ? "s" : ""}. They're kept in this browser only.`);
  });
  function shrink(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const S = 160, c = document.createElement("canvas"); c.width = S; c.height = S;
          const k = Math.max(S / img.width, S / img.height), w = img.width * k, h = img.height * k;
          const g = c.getContext("2d"); g.fillStyle = "#2a2c2e"; g.fillRect(0, 0, S, S);
          g.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
          let out = c.toDataURL("image/webp", 0.8);
          if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", 0.82);
          res(out);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- drag and drop (mouse and pen; touch uses tap-to-move so the page can scroll) ---------- */
  let drag = null, justDragged = false;
  host.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const tile = e.target.closest(".tl__tile"); if (!tile || e.target.closest("[data-tl-del]")) return;
    drag = { id: tile.dataset.id, tile, x: e.clientX, y: e.clientY, on: false, ghost: null, at: null };
  });
  function begin() {
    drag.on = true;
    const g = drag.tile.cloneNode(true); g.classList.add("tl__ghost"); g.removeAttribute("data-id");
    document.body.appendChild(g); drag.ghost = g;
    drag.tile.classList.add("is-lifted"); host.classList.add("is-dragging");
  }
  function update(x, y) {
    drag.ghost.style.transform = `translate(${x}px, ${y}px)`;
    drag.cx = x; drag.cy = y; autoScroll();
    const at = dropAt(x, y);
    host.querySelectorAll(".tl__drop.is-over").forEach(z => z.classList.remove("is-over"));
    if (at) at.el.classList.add("is-over");
    drag.at = at;
  }
  addEventListener("pointermove", e => {
    if (!drag || drag.touch) return;
    if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; begin(); }
    update(e.clientX, e.clientY);
  });
  /* Phones: press and hold a tile (about a third of a second) to pick it up, then drag. A quick swipe still scrolls,
     and a quick tap still uses tap-to-move. */
  let hold = null;
  host.addEventListener("touchstart", e => {
    const tile = e.target.closest(".tl__tile");
    if (!tile || e.touches.length > 1 || e.target.closest("[data-tl-del]")) return;
    const t = e.touches[0];
    hold = { tile, x: t.clientX, y: t.clientY, timer: setTimeout(() => {
      if (!hold) return;
      drag = { id: tile.dataset.id, tile, x: hold.x, y: hold.y, on: false, ghost: null, at: null, touch: true };
      begin(); update(hold.x, hold.y);
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) { /* ignore */ }
    }, 320) };
  }, { passive: true });
  host.addEventListener("touchmove", e => {
    const t = e.touches[0];
    if (drag && drag.touch && drag.on) { e.preventDefault(); update(t.clientX, t.clientY); return; }
    if (hold && Math.hypot(t.clientX - hold.x, t.clientY - hold.y) > 8) { clearTimeout(hold.timer); hold = null; }   // scrolling
  }, { passive: false });
  const touchEnd = commit => () => {
    if (hold) { clearTimeout(hold.timer); hold = null; }
    if (drag && drag.touch) end(commit);
  };
  host.addEventListener("touchend", touchEnd(true));
  host.addEventListener("touchcancel", touchEnd(false));
  // While dragging near the top or bottom of the page, scroll it so far-away rows can be reached.
  let scrollRaf = 0;
  function autoScroll() {
    if (scrollRaf || !drag || !drag.on) return;
    const sc = host.closest(".tt__scroll") || document.scrollingElement;
    const step = () => {
      scrollRaf = 0;
      if (!drag || !drag.on) return;
      const r = sc.getBoundingClientRect(), edge = 70, y = drag.cy;
      let v = 0;
      if (y < r.top + edge) v = -Math.ceil((r.top + edge - y) / 4);
      else if (y > r.bottom - edge) v = Math.ceil((y - (r.bottom - edge)) / 4);
      if (!v) return;
      sc.scrollTop += v;
      const at = dropAt(drag.cx, drag.cy);
      host.querySelectorAll(".tl__drop.is-over").forEach(z => z.classList.remove("is-over"));
      if (at) at.el.classList.add("is-over");
      drag.at = at;
      scrollRaf = requestAnimationFrame(step);
    };
    scrollRaf = requestAnimationFrame(step);
  }
  const end = commit => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    d.ghost.remove(); d.tile.classList.remove("is-lifted"); host.classList.remove("is-dragging");
    host.querySelectorAll(".tl__drop.is-over").forEach(z => z.classList.remove("is-over"));
    if (commit && d.at) move(d.id, d.at.row, d.at.before === d.id ? null : d.at.before);
  };
  addEventListener("pointerup", () => { if (drag && !drag.touch) end(true); });
  addEventListener("pointercancel", () => { if (drag && !drag.touch) end(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && drag && drag.on) end(false); });

  load(); draw();
})();
