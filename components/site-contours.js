/* Talos Terminal: faint terrain lines on the top two left cards, replacing the upstream site-contours.js (which was
   traced from the game). Each card gets a family of gently wavy lines generated here, in the format left-cards.js
   reads: [strokeWidth, strokeOpacity, x0, y0, x1, y1, ...] in card-local px (440 x 172). GPL-3.0-or-later. */
(function () {
  "use strict";
  window.EF = window.EF || {};
  function family(seed, x0, count, gap) {
    const lines = [];
    for (let k = 0; k < count; k++) {
      const line = [1.4 + 0.2 * Math.sin(k * 1.7 + seed), 0.03 + 0.012 * ((k + seed) % 3 === 0)];
      const amp = 10 + 5 * Math.sin(k * 0.21 + seed);
      for (let y = 0; y <= 172; y += 6) {
        const x = x0 + k * gap + amp * Math.sin(y / 27 + seed + k * 0.04) + 4 * Math.sin(y / 11 + seed * 2);
        line.push(+x.toFixed(1), y);
      }
      lines.push(line);
    }
    return lines;
  }
  EF.CARD_CONTOURS = [family(0.6, 96, 38, 8.2), family(2.3, 90, 39, 8.2)];
})();
