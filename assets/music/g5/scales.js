/* Grade 5: scales (major, harmonic and melodic minor, up to 6 sharps/flats), in all four clefs. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  var MAJ = ["C", "G", "D", "A", "E", "B", "F#", "F", "Bb", "Eb", "Ab", "Db", "Gb"];
  var MIN = ["A", "E", "B", "F#", "C#", "G#", "D#", "D", "G", "C", "F", "Bb", "Eb"];
  var TYPES = { major: "major", harmonic: "harmonic minor", melodic: "melodic minor" };
  function startOct(tonic, clef) { // put the tonic low on the stave
    var t = M.parse(tonic + "4"), top = U.TOPL[clef];
    var d = M.dn(t), target = top - 9; // around the bottom line area
    while (d - 7 >= target - 3) d -= 7; while (d < target - 3) d += 7;
    return M.P(t.l, t.a, Math.floor(d / 7));
  }
  function build(tonic, type, clef, desc) {
    var s = M.scale(M.code(startOct(tonic, clef)), type);
    if (type === "melodic" && desc) { s = M.scale(M.code(startOct(tonic, clef)), "natural"); }
    return desc ? s.slice().reverse() : s;
  }
  function label(tonic, type, desc) { return M.pretty(tonic) + " " + TYPES[type] + (type === "melodic" ? (desc ? " descending" : " ascending") : ""); }
  function scaleSvg(ps, clef, o) {
    o = o || {};
    return M.staff({ clef: clef, hideClef: o.hideClef, items: ps.map(function (p, i) { return { p: M.code(p), d: "w", showAcc: p.a !== 0 && !o.noAcc, hideAcc: p.a === 0 && !o.nat, id: o.tap ? "n" + i : null, cls: o.cls && o.cls[i] }; }), spacing: 0.75 });
  }
  function randomScale() {
    var type = P.pick(["major", "harmonic", "melodic", "harmonic", "melodic"]), tonic = P.pick(type === "major" ? MAJ : MIN);
    return { type: type, tonic: tonic, desc: Math.random() < 0.4 };
  }

  function spotMistake() {
    var sc = randomScale(), clef = P.pick(["treble", "bass", "treble", "bass", "alto", "tenor"]);
    var ps = build(sc.tonic, sc.type, clef, sc.desc), bad = P.rnd(1, 6), q = ps.map(function (p) { return M.P(p.l, p.a, p.o); });
    var orig = q[bad];
    q[bad] = M.P(orig.l, orig.a + P.pick([-1, 1]), orig.o);
    if (Math.abs(q[bad].a) > 2) q[bad].a = orig.a - (q[bad].a - orig.a);
    // shown with explicit accidentals (naturals shown where needed)
    var items = q.map(function (p, i) { return { p: M.code(p) + (p.a === 0 && i === bad ? "" : ""), d: "w", id: "n" + i }; });
    // show a natural sign if the wrong note is natural where it should be sharp/flat
    var svg = M.staff({ clef: clef, items: q.map(function (p, i) { return { p: p.a === 0 && orig.a !== 0 && i === bad ? M.LET[p.l] + "n" + p.o : M.code(p), d: "w", id: "n" + i }; }), spacing: 0.75 });
    var deg = sc.desc ? 8 - bad : bad + 1;
    return { id: "sm" + sc.tonic + sc.type + sc.desc + bad, html: '<p class="q">This should be <b>' + label(sc.tonic, sc.type, sc.desc) + '</b> (' + clef + ' clef). Tap the wrong note.</p>' + svg,
      tap: { ans: ["n" + bad] }, play: function () { M.play(q.map(M.code), { bpm: 140 }); },
      why: "Note " + deg + " should be <b>" + M.name(orig) + "</b>, not " + M.name(q[bad]) + ". " + ruleFor(sc.type, sc.desc),
      hint: "Write out the key's sharps or flats first. " + ruleFor(sc.type, sc.desc) };
  }
  function ruleFor(type, desc) {
    if (type === "major") return "Major: tones and semitones T T S T T T S, the same notes as the key signature.";
    if (type === "harmonic") return "Harmonic minor: the key signature plus a raised 7th, both up and down.";
    return desc ? "Melodic minor descending: just the key signature (the 6th and 7th go back down)." : "Melodic minor ascending: the key signature plus raised 6th and 7th.";
  }

  function nameScale() {
    var sc = randomScale(), clef = P.pick(U.CLEFS), ps = build(sc.tonic, sc.type, clef, sc.desc);
    var ans = label(sc.tonic, sc.type, sc.desc), cands = [];
    ["major", "harmonic", "melodic"].forEach(function (t) { cands.push(label(sc.tonic, t, sc.desc)); });
    var rel = sc.type === "major" ? null : sc.tonic;
    cands.push(label(sc.tonic, sc.type, !sc.desc));
    return { id: "ns" + ans + clef, html: '<p class="q">Name this scale <small>(' + clef + ' clef)</small></p>' + scaleSvg(ps, clef),
      opts: P.opts(ans, cands.filter(function (c) { return c !== ans && !(sc.type !== "melodic" && /descending|ascending/.test(c) && c.indexOf("melodic") < 0); })), ans: ans, one: true,
      play: function () { M.play(ps.map(M.code), { bpm: 140 }); },
      why: "It's <b>" + ans + "</b>. " + ruleFor(sc.type, sc.desc), hint: "Check the 3rd above the tonic (major or minor?), then the 6th and 7th." };
  }

  function readOn(ps, from, to) { // same staff positions and accidentals in another clef
    var shift = U.TOPL[to] - U.TOPL[from];
    return ps.map(function (p) { var q = M.fromDn(M.dn(p) + shift, 0); q.a = p.a; return q; });
  }
  function isScale(ps, type, desc) {
    var t = desc ? ps[ps.length - 1] : ps[0], tn = M.name(t);
    var ok = (type === "major" ? MAJ : MIN).some(function (x) { return M.pretty(x) === tn; });
    if (!ok) return false;
    var ref = M.scale(M.code(t), desc && type === "melodic" ? "natural" : type);
    var seq = desc ? ps.slice().reverse() : ps;
    return ref.every(function (r, i) { return r.l === seq[i].l && r.a === seq[i].a; });
  }
  function whichClef() {
    for (var tries = 0; tries < 60; tries++) {
      var sc = randomScale(), clef = P.pick(U.CLEFS), ps = build(sc.tonic, sc.type, clef, sc.desc);
      var good = U.CLEFS.filter(function (c) { return isScale(readOn(ps, clef, c), sc.type, sc.desc); });
      if (good.length !== 1) continue;
      var kind = sc.type === "major" ? "a major scale" : "a " + TYPES[sc.type] + " scale" + (sc.type === "melodic" ? (sc.desc ? " (descending)" : " (ascending)") : "");
      return { id: "wc" + sc.tonic + sc.type + clef, html: '<p class="q">Which clef makes this <b>' + kind + '</b>?</p>' + M.staff({ clef: clef, hideClef: true, items: ps.map(function (p) { return { p: M.code(p), d: "w", showAcc: p.a !== 0 }; }), spacing: 0.75 }),
        opts: ["treble", "bass", "alto", "tenor"], ans: clef, play: null,
        why: "In the <b>" + clef + " clef</b> it's " + label(sc.tonic, sc.type, sc.desc) + ". Try each clef: name the " + (sc.desc ? "last (lowest)" : "first") + " note as the tonic, then check the 3rd, 4th and 5th above it.",
        hint: "For each clef, name the tonic. Is it a real key? Then check: a minor scale has a minor 3rd; every scale has a perfect 4th and 5th above the tonic." };
    }
    return nameScale();
  }

  function degree() {
    var type = P.pick(["major", "harmonic", "melodic"]), tonic = P.pick(type === "major" ? ["F#", "Gb", "B", "Db", "E", "Ab", "A", "Eb"] : ["D#", "Eb", "G#", "C#", "F#", "Bb", "F", "C", "B"]);
    var s = M.scale(tonic + "4", type), k = type === "major" ? P.pick([3, 4, 6, 7]) : P.pick([3, 6, 7, 7]);
    var p = s[k - 1], ans = M.name(p);
    var alts = [M.P(p.l, p.a - 1, 4), M.P(p.l, p.a + 1, 4), M.fromDn(M.dn(p) + 1, 0), M.fromDn(M.dn(p) - 1, 0)].filter(function (x) { return Math.abs(x.a) <= 2; }).map(function (x) { return M.name(x); });
    // enharmonic look-alike
    var enh = M.fromDn(M.dn(p) + (p.a > 0 ? 1 : -1), 0); enh.a = M.midi(p) - M.midi(enh); if (Math.abs(enh.a) <= 2) alts.unshift(M.name(enh));
    var nth = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th"][k];
    return { id: "dg" + tonic + type + k, html: '<p class="q">What is the <b>' + nth + ' note</b> of <b>' + M.pretty(tonic) + " " + TYPES[type] + (type === "melodic" ? " (ascending)" : "") + "</b>?</p>",
      opts: P.opts(ans, alts.filter(function (x) { return x !== ans; })), ans: ans,
      why: M.pretty(tonic) + " " + TYPES[type] + ": " + s.map(function (q) { return M.name(q); }).join(" ") + ". Each letter is used once, so the " + nth + " note must be some kind of <b>" + M.LET[p.l] + "</b>.",
      hint: "Count up the letter names first (one letter each), then add the sharps or flats the scale needs." };
  }

  G5.scales = {
    MAJ: MAJ, MIN: MIN, build: build, label: label,
    modes: [
      { id: "spot", label: "Spot the mistake", gens: [spotMistake] },
      { id: "name", label: "Name the scale", gens: [nameScale] },
      { id: "clef", label: "Which clef?", gens: [whichClef] },
      { id: "deg", label: "Spell the note", gens: [degree] },
      { id: "mix", label: "Mix", gens: [spotMistake, nameScale, whichClef, degree] }
    ],
    exam: [spotMistake, whichClef, nameScale, degree]
  };
})();
