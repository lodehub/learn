/* Grade 5: clefs (alto and tenor), same pitch in different clefs, rewriting into tenor clef. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  function noteSvg(clef, p, extra) { return M.staff(Object.assign({ clef: clef, items: [{ p: M.code(p), d: "w" }], minWidth: 150 }, extra || {})); }

  function nameNote(clefs) {
    return function () {
      var clef = P.pick(clefs), p = U.pitchOnClef(clef, -3, 11), ans = M.LET[p.l];
      var mc = p.l === 0 && p.o === 4;
      var wrong = [M.LET[(p.l + 1) % 7], M.LET[(p.l + 6) % 7], M.LET[(p.l + 2) % 7], M.LET[(p.l + 5) % 7]];
      return { id: "n" + clef + M.code(p), html: '<p class="q">Name this note <small>(' + clef + ' clef)</small></p>' + noteSvg(clef, p),
        opts: P.opts(ans, wrong), ans: ans, play: function () { M.play([M.code(p)], { d: 2 }); },
        why: "It's <b>" + M.name(p) + (mc ? " (middle C)" : "") + "</b>. " + hintFor(clef, p),
        hint: hintFor(clef, p) };
    };
  }
  function hintFor(clef, p) {
    if (clef === "alto") return "Alto clef: the middle line is middle C. Count up or down from there.";
    if (clef === "tenor") return "Tenor clef: the 2nd line from the top is middle C. Count from there.";
    if (clef === "treble") return "Treble clef: the 2nd line from the bottom is G.";
    return "Bass clef: the 2nd line from the top is F.";
  }

  function findMiddleC() {
    var clef = P.pick(["alto", "tenor", "treble", "bass", "tenor", "alto"]), items = [], ids = [], ans;
    var c4 = M.parse("C4"), pos = P.rnd(0, 4), used = {};
    for (var i = 0; i < 5; i++) {
      var p;
      if (i === pos) p = c4;
      else { do { p = U.pitchOnClef(clef, -2, 10); } while ((p.l === 0 && p.o === 4) || used[M.dn(p)]); }
      used[M.dn(p)] = 1;
      items.push({ p: M.code(p), d: "w", id: "i" + i });
    }
    ans = "i" + pos;
    return { id: "mc" + clef + pos, html: '<p class="q">Tap <b>middle C</b> <small>(' + clef + ' clef)</small></p>' + M.staff({ clef: clef, items: items }),
      tap: { ans: [ans] }, why: hintFor(clef, c4), hint: hintFor(clef, c4) };
  }

  function samePitch() {
    var c1 = P.pick(U.CLEFS), c2; do { c2 = P.pick(U.CLEFS); } while (c2 === c1);
    var a = U.pitchOnClef(c1, 0, 8), rel = P.pick([0, 7, -7]), b = M.fromDn(M.dn(a) + rel, 0);
    // keep b readable on c2
    var st = U.stepOn(c2, b);
    if (st < -4 || st > 12) { rel = 0; b = a; }
    var ans = rel === 0 ? "the same pitch" : rel > 0 ? "an octave higher" : "an octave lower";
    return { id: "sp" + c1 + c2 + M.code(a) + rel,
      html: '<p class="q">Note B is ___ than note A.</p>' + U.svgRow([U.lab("A (" + c1 + ")") + noteSvg(c1, a), U.lab("B (" + c2 + ")") + noteSvg(c2, b)]),
      opts: ["the same pitch", "an octave higher", "an octave lower"], ans: ans === "the same pitch" ? "the same pitch" : ans, one: true,
      play: function () { M.play([M.code(a), M.code(b)], { d: 1.5 }); },
      why: "A is <b>" + M.name(a, true) + "</b> and B is <b>" + M.name(b, true) + "</b> (middle C is C4). " + (rel === 0 ? "Same letter, same octave." : "Same letter, " + (rel > 0 ? "one octave up." : "one octave down.")),
      hint: "Name each note and work out how far it is from middle C." };
  }

  function rewriteTenor() {
    var from = P.pick(["treble", "bass"]), to = "tenor";
    var key = P.pick(M.keys(3)), mel = U.melody(key, "tenor", 5);
    // keep notes readable on the source clef as well
    var items = function (ps, cls) { return ps.map(function (p) { return { p: M.code(p), d: "q" }; }); };
    var src = M.staff({ clef: from, key: key, items: items(mel), time: null });
    var right = M.staff({ clef: to, key: key, items: items(mel) });
    var oct = M.staff({ clef: to, key: key, items: items(mel.map(function (p) { return M.fromDn(M.dn(p) + (from === "treble" ? -7 : 7), p.a); })) });
    // classic mistake: same line/space positions as the original clef
    var shift = U.TOPL[to] - U.TOPL[from], samePos = mel.map(function (p) { var q = M.fromDn(M.dn(p) + shift, 0); return U.inKey(q, key); });
    var copy = M.staff({ clef: to, key: key, items: items(samePos) });
    var opts = [right, oct, copy];
    return { id: "rw" + from + mel.map(M.code).join(""), html: '<p class="q">Which is the same melody <b>at the same pitch</b> in the tenor clef?</p>' + U.lab("Original (" + from + " clef)") + src,
      opts: P.shuffle(opts), ans: right, one: true,
      play: function () { M.play(mel.map(M.code)); },
      why: "Find the first note's pitch compared with middle C (" + M.name(mel[0], true) + "), then write that same pitch in the tenor clef. The wrong answers are an octave out, or copy the same lines and spaces (which changes every note).",
      hint: "Name the first note and how far it is from middle C. Find that exact note in the tenor clef." };
  }

  G5.clefs = {
    modes: [
      { id: "alto", label: "Alto clef notes", gens: [nameNote(["alto"])] },
      { id: "tenor", label: "Tenor clef notes", gens: [nameNote(["tenor"])] },
      { id: "c", label: "Find middle C", gens: [findMiddleC] },
      { id: "same", label: "Same pitch?", gens: [samePitch] },
      { id: "rw", label: "Into tenor clef", gens: [rewriteTenor] },
      { id: "mix", label: "Mix", gens: [nameNote(["alto", "tenor"]), nameNote(["alto", "tenor", "treble", "bass"]), findMiddleC, samePitch, rewriteTenor] }
    ],
    exam: [nameNote(["alto", "tenor"]), samePitch, rewriteTenor]
  };
})();
