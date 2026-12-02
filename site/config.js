/* Talos Terminal: site switches. Loaded before everything else.
   freeOp: true  = show the FREE OP tile and page (details in site/free.js).
           false = hide the tile and the page completely, for when there's no free operator. */
window.TT_CONFIG = {
  freeOp: true
};

/* Size the menu to the window straight away (app.js keeps it updated), so it isn't drawn at 1920×1080 first and then
   resized, which would make the page jump while loading. */
(function () {
  var st = document.querySelector(".ef-stage"), wp = document.querySelector(".ef-wallpaper");
  if (!st) return;
  var s = Math.min(innerWidth / 1920, innerHeight / 1080).toFixed(4);
  st.style.setProperty("--ef-stage-scale", s);
  if (wp) wp.style.setProperty("--ef-stage-scale", s);
})();
