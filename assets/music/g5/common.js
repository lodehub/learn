/* Shared helpers for the Grade 5 question generators. Each topic file adds G5.<topic> = {modes:[...]}. */
window.G5 = window.G5 || {};
(function () {
  "use strict";
  var M = Music, pick = Page.pick, rnd = Page.rnd;
  var CLEFS = ["treble", "bass", "alto", "tenor"];
  var TOPL = { treble: 38, bass: 26, alto: 32, tenor: 30 };
  // random pitch on a clef between steps lo..hi (from top line, down = +)
  function pitchOnClef(clef, lo, hi) { return M.fromDn(TOPL[clef] - rnd(lo == null ? -2 : lo, hi == null ? 10 : hi), 0); }
  function stepOn(clef, p) { return TOPL[clef] - M.dn(p); }
  // pitch respecting a key signature
  function inKey(p, key) { var m = M.sigMap(key); return M.P(p.l, m[p.l], p.o); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function svgRow(list) { return '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">' + list.map(function (x) { return '<div style="flex:1 1 150px;min-width:140px;max-width:300px">' + x + '</div>'; }).join("") + "</div>"; }
  function lab(t) { return '<div class="small center" style="font-weight:700">' + t + '</div>'; }
  // a short diatonic melody in key (steps mostly by step), returned as pitch codes
  function melody(key, clef, len, mode) {
    var top = TOPL[clef], d = top - rnd(2, 7), out = [], sig = M.sigMap(key);
    for (var i = 0; i < len; i++) {
      out.push(M.P(((d % 7) + 7) % 7, sig[((d % 7) + 7) % 7], Math.floor(d / 7)));
      var mv = pick([-2, -1, -1, 1, 1, 2, 3, -3, 0]);
      d += mv; d = Math.max(top - 9, Math.min(top + 1, d));
    }
    return out;
  }
  G5.u = { CLEFS: CLEFS, TOPL: TOPL, pitchOnClef: pitchOnClef, stepOn: stepOn, inKey: inKey, cap: cap, svgRow: svgRow, lab: lab, melody: melody };
})();
