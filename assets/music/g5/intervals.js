/* Grade 5: intervals, including augmented, diminished and compound. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  var LOWS = ["C", "D", "E", "F", "G", "A", "B", "Bb", "Eb", "F#", "C#", "Ab", "G#", "Db"];
  var Q4 = { 1: ["P", "A"], 2: ["m", "M", "A"], 3: ["m", "M", "d", "A"], 4: ["P", "A", "d"], 5: ["P", "d", "A"], 6: ["m", "M", "A"], 7: ["m", "M", "d"], 8: ["P", "d"] };

  function make(compound) {
    for (var t = 0; t < 50; t++) {
      var simple = P.rnd(2, 8), q = P.pick(Q4[simple]), num = compound ? simple + 7 : simple;
      if (compound && simple === 8) continue;
      var clef = P.pick(["treble", "treble", "bass", "bass", "alto", "tenor"]);
      var low = M.parse(P.pick(LOWS) + "4"), top = U.TOPL[clef];
      var lowSteps = compound ? P.rnd(9, 12) : P.rnd(5, 11), d = top - lowSteps;
      low = M.P(low.l, low.a, Math.floor((d - low.l) / 7)); if (top - M.dn(low) > 12) low.o++; if (top - M.dn(low) < 3) low.o--;
      var hi = M.transpose(low, num, q, 1);
      if (Math.abs(hi.a) > 1 && Math.random() < 0.85) continue;
      if (Math.abs(hi.a) > 2) continue;
      return { low: low, hi: hi, num: num, q: q, clef: clef, iv: M.interval(low, hi) };
    }
  }
  function nm(q, num) { return M.intervalName(q, num); }
  function full(iv) { return iv.compound ? iv.name + " (" + iv.compound + ")" : iv.name; }
  function why(x) {
    var s = M.scale(M.code(M.P(x.low.l, x.low.a, 4)), "major"), deg = s[(x.iv.simple - 1) % 7];
    var line = "Count the letters: " + M.name(x.low) + " up to " + M.name(x.hi) + " is a <b>" + (M.ORD[x.num] || x.num + "th") + "</b>. ";
    if (Math.abs(x.low.a) <= 1 && !(x.low.a === 1 && "EB".indexOf(M.LET[x.low.l]) >= 0)) {
      line += "In " + M.name(x.low) + " major the " + M.ORD[x.iv.simple] + " note is " + M.name(deg) + ", which would make a " + ([1, 4, 5, 8].indexOf(x.iv.simple) >= 0 ? "perfect" : "major") + " interval. " + M.name(x.hi) + " is " + diffWord(x.iv.q) + ".";
    } else line += "Tricky bottom note: move both notes by the same amount (keep the letters) to make it easier, then compare with the major scale.";
    return line;
  }
  function diffWord(q) { return { P: "exactly that: perfect", M: "exactly that: major", m: "a semitone smaller: minor", A: "a semitone bigger: augmented", d: "a semitone smaller than " + "minor/perfect: diminished" }[q] || q; }

  function nameIt(compound, harmonic) {
    return function () {
      var x = make(compound), ans = full(x.iv), cands = [];
      ["P", "M", "m", "A", "d"].forEach(function (q) { if (q !== x.q) { try { var hi = M.transpose(x.low, x.num, q, 1); var iv = M.interval(x.low, hi); if (iv.q === q) cands.push(full(iv)); } catch (e) { } } });
      [x.num - 1, x.num + 1].forEach(function (n) { if (n >= 2 && n <= 15) { var q = [1, 4, 5].indexOf(((n - 1) % 7) + 1) >= 0 || n === 8 ? "P" : x.q === "P" ? "M" : x.q; if (q === "P" && [2, 3, 6, 7].indexOf(((n - 1) % 7) + 1) >= 0) q = "M"; cands.push(nm(q, n) + (n > 8 ? " (compound " + M.QNAME[q] + " " + M.ORD[((n - 1) % 7) + 1] + ")" : "")); } });
      var harm = harmonic != null ? harmonic : Math.random() < 0.5;
      var items = harm ? [{ p: [M.code(x.low), M.code(x.hi)], d: "w", showAcc: true }] : [{ p: M.code(x.low), d: "w" }, { p: M.code(x.hi), d: "w" }];
      return { id: "iv" + M.code(x.low) + M.code(x.hi), html: '<p class="q">Name this interval <small>(' + x.clef + ' clef)</small></p>' + M.staff({ clef: x.clef, items: items, minWidth: 200 }),
        opts: P.opts(ans, cands.filter(function (c) { return c !== ans; })), ans: ans, one: compound,
        play: function () { M.play(harm ? [[M.code(x.low), M.code(x.hi)]] : [M.code(x.low), M.code(x.hi)], { d: 1.5 }); },
        why: "<b>" + ans + "</b>. " + why(x), hint: "First the number: count letter names from the bottom note (it counts as 1). Then the quality: is the top note in the major scale of the bottom note?" };
    };
  }
  function buildIt() {
    var x = make(Math.random() < 0.2), ans = M.name(x.hi);
    var c = [];
    [-1, 1].forEach(function (s) { var p = M.P(x.hi.l, x.hi.a + s, 4); if (Math.abs(p.a) <= 2) c.push(M.name(p)); });
    var enh = M.fromDn(M.dn(x.hi) + (x.hi.a >= 0 ? 1 : -1), 0); enh.a = M.midi(x.hi) - M.midi(enh); if (Math.abs(enh.a) <= 2) c.push(M.name(enh));
    var enh2 = M.fromDn(M.dn(x.hi) - (x.hi.a >= 0 ? 1 : -1), 0); enh2.a = M.midi(x.hi) - M.midi(enh2); if (Math.abs(enh2.a) <= 2) c.push(M.name(enh2));
    return { id: "bi" + M.code(x.low) + x.q + x.num, html: '<p class="q">Which note is a <b>' + M.intervalName(x.q, x.num) + '</b> above <b>' + M.name(x.low) + '</b>?</p>',
      opts: P.opts(ans, c.filter(function (y) { return y !== ans; })), ans: ans,
      why: "Count " + x.num + " letters up from " + M.LET[x.low.l] + " to get the letter <b>" + M.LET[x.hi.l] + "</b>, then pick the sharp or flat that makes it " + M.QNAME[x.q] + ": <b>" + ans + "</b>. Notes that sound the same but use another letter are a different interval.",
      hint: "The letter comes from the number. The sharp or flat comes from the quality." };
  }

  G5.intervals = {
    modes: [
      { id: "simple", label: "Up to an octave", gens: [nameIt(false)] },
      { id: "comp", label: "Compound", gens: [nameIt(true)] },
      { id: "build", label: "Find the top note", gens: [buildIt] },
      { id: "mix", label: "Mix", gens: [nameIt(false), nameIt(false), nameIt(true), buildIt] }
    ],
    exam: [nameIt(false), nameIt(false), nameIt(true), buildIt]
  };
})();
