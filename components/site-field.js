/* Talos Terminal: background colour field for the wallpaper, replacing the upstream site-field.js (which was
   sampled from the game). A dusky teal-green haze built from a few soft radial gradients, as an SVG data URI covering
   the 1920 x 1080 stage plus 320 px on every side. GPL-3.0-or-later with the rest of this project. */
(function () {
  "use strict";
  const EF = (window.EF = window.EF || {});
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1720" viewBox="0 0 2560 1720">' +
    '<defs>' +
    '<radialGradient id="a" cx="0.3" cy="0.35" r="0.55"><stop offset="0" stop-color="#33403a"/><stop offset="1" stop-color="#33403a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="b" cx="0.78" cy="0.28" r="0.5"><stop offset="0" stop-color="#3f453b"/><stop offset="1" stop-color="#3f453b" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="c" cx="0.55" cy="0.85" r="0.6"><stop offset="0" stop-color="#1f2a28"/><stop offset="1" stop-color="#1f2a28" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="d" cx="0.12" cy="0.9" r="0.45"><stop offset="0" stop-color="#2a2a20"/><stop offset="1" stop-color="#2a2a20" stop-opacity="0"/></radialGradient>' +
    '</defs><rect width="2560" height="1720" fill="#151b1a"/>' +
    '<rect width="2560" height="1720" fill="url(#c)"/><rect width="2560" height="1720" fill="url(#a)"/>' +
    '<rect width="2560" height="1720" fill="url(#b)"/><rect width="2560" height="1720" fill="url(#d)"/></svg>';
  EF.BACKDROP_FIELD = { width: 2560, height: 1720, edge: "#151b1a", src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/\(/g, "%28").replace(/\)/g, "%29") };
})();
