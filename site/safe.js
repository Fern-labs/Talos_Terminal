/* Talos Terminal: small safety helpers shared by every site script. Anything that ends up inside HTML built from a
   string goes through these, so a stray "<", a quote or a hostile value in the data can never become markup, script or
   a dangerous link. GPL-3.0-or-later, like the rest of this project. */
(function () {
  "use strict";
  const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
  /** Text for element content or a quoted attribute. */
  const esc = v => String(v == null ? "" : v).replace(/[&<>"'`]/g, c => MAP[c]);
  /** A colour for a style attribute: #hex or var(--name) only; anything else falls back. */
  const color = (v, fallback) => /^(#[0-9a-f]{3,8}|var\(--[a-z0-9-]+\))$/i.test(String(v)) ? String(v) : (fallback || "#4a4c52");
  /** A link target: https only (or a plain #section), escaped for an attribute; anything else becomes "#". */
  function url(v) {
    const s = String(v || "").trim();
    if (/^#[a-z0-9-]*$/i.test(s)) return s;
    try { const u = new URL(s); if (u.protocol === "https:") return esc(u.href); } catch (e) { /* not a URL */ }
    return "#";
  }
  /** Attributes for links that leave the site: no access back to this page, no referrer details. */
  const EXT = 'rel="noopener noreferrer"';

  /* Art lookup: art/manifest.js (made by tools/art-manifest.py) lists the pictures that exist, so the site never
     requests file names that aren't there. Without the manifest it falls back to trying .webp, .jpg, .png. */
  const ART = Array.isArray(window.TT_ART) ? new Set(window.TT_ART.filter(x => typeof x === "string")) : null;
  const artCache = new Map();
  function findArt(path) {
    if (!artCache.has(path)) artCache.set(path, ART
      ? Promise.resolve(["webp", "jpg", "png"].map(e => `${path}.${e}`).find(f => ART.has(f)) || null)
      : ["webp", "jpg", "png"].reduce((p, ext) => p.then(hit => hit || new Promise(res => {
          const img = new Image(); img.onload = () => res(`${path}.${ext}`); img.onerror = () => res(null); img.src = `${path}.${ext}`;
        })), Promise.resolve(null)));
    return artCache.get(path);
  }
  window.TT = Object.assign(window.TT || {}, { esc, color, url, EXT, findArt });
})();
