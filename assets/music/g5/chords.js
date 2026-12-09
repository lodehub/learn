/* Grade 5: chords I, II, IV, V with inversions a/b/c, and cadences (perfect, imperfect, plagal). */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  var RN = { 1: "I", 2: "II", 4: "IV", 5: "V" };
  function keyScale(k, mode) { // two octaves of scale from tonic in octave 3
    var t = M.keyTonic(k, mode) + "3", type = mode === "minor" ? "harmonic" : "major";
    var a = M.scale(t, type), b = M.scale(M.code(M.P(a[0].l, a[0].a, a[0].o + 1)), type);
    return a.slice(0, 7).concat(b.slice(0, 7)).concat([M.P(a[0].l, a[0].a, a[0].o + 2)]);
  }
  function triad(k, mode, d) { var s = keyScale(k, mode); return [s[d - 1], s[d + 1], s[d + 3]]; }
  function chordName(k, mode, d) {
    var t = triad(k, mode, d), q = M.interval(t[0], t[1]).q, f = M.interval(t[0], t[2]).q;
    var kind = q === "M" ? "major" : f === "d" ? "diminished" : "minor";
    return M.name(t[0]) + " " + kind;
  }
  function octIn(p, lo, hi) { var q = M.P(p.l, p.a, p.o); while (M.dn(q) < lo) q.o++; while (M.dn(q) > hi) q.o--; return q; }
  // voicing: bass note (inversion) in bass clef, three upper notes in treble
  function voice(k, mode, d, inv) {
    var t = triad(k, mode, d), bass = octIn(t[inv], 18, 25); // C2..A3 roughly: dn 18 = E2? (2*7+4), 25 = E3
    var start = octIn(t[P.rnd(0, 2)], 29, 33), up = [start];
    var order = [t[0], t[1], t[2]], i0 = order.findIndex(function (x) { return x.l === start.l && x.a === start.a; });
    for (var j = 1; j < 3; j++) { var n = order[(i0 + j) % 3], q = M.P(n.l, n.a, start.o); while (M.dn(q) <= M.dn(up[j - 1])) q.o++; up.push(q); }
    return { bass: bass, up: up };
  }
  function keyPick() { return P.pick(M.keys(6)); }

  function nameChord() {
    var k = keyPick(), mode = P.pick(["major", "major", "minor"]), d = P.pick([1, 2, 4, 5]), inv = P.pick([0, 0, 1, 1, 2]);
    var v = voice(k, mode, d, inv), ans = RN[d] + "abc"[inv];
    var c = []; [1, 2, 4, 5].forEach(function (x) { [0, 1, 2].forEach(function (y) { var s = RN[x] + "abc"[y]; if (s !== ans) c.push(s); }); });
    // most tempting wrong answers: same notes other inversion, chord whose root is the bass note
    var tempting = [RN[d] + "abc"[(inv + 1) % 3]];
    [1, 2, 4, 5].forEach(function (x) { var t = triad(k, mode, x); if (t[0].l === v.bass.l && x !== d) tempting.push(RN[x] + "a"); });
    var opts = P.opts(ans, tempting.concat(P.shuffle(c).slice(0, 3)));
    var svg = M.grand({ key: k, treble: [{ p: v.up.map(M.code), d: "w" }], bass: [{ p: M.code(v.bass), d: "w" }], minWidth: 180 });
    var t = triad(k, mode, d);
    return { id: "ch" + k.t + k.n + mode + d + inv, html: '<p class="q">Key: <b>' + M.keyLabel(k, mode) + '</b>. Name this chord.</p>' + svg,
      opts: opts, ans: ans, play: function () { M.chord([M.code(v.bass)].concat(v.up.map(M.code)), 2.5); },
      why: "The notes are " + t.map(function (p) { return M.name(p); }).join(", ") + ": chord <b>" + RN[d] + "</b> (" + chordName(k, mode, d) + "). The lowest note is " + M.name(v.bass) + ", the " + ["root", "3rd", "5th"][inv] + ", so it's <b>" + "abc"[inv] + "</b> (" + ["root position", "first inversion", "second inversion"][inv] + ").",
      hint: "Write out chords I, II, IV and V of the key (three notes each, a 3rd apart). Match the notes, then look at the lowest note: root = a, 3rd = b, 5th = c." };
  }
  function chordNotes() {
    var k = keyPick(), mode = P.pick(["major", "minor"]), d = P.pick([1, 2, 4, 5]), t = triad(k, mode, d);
    var fmt = function (ps) { return ps.map(function (p) { return M.name(p); }).join(" – "); };
    var ans = fmt(t), c = [];
    [1, 2, 4, 5].forEach(function (x) { if (x !== d) c.push(fmt(triad(k, mode, x))); });
    if (mode === "minor" && d === 5) { var w = t.slice(); w[1] = M.P(w[1].l, w[1].a - 1, w[1].o); c.unshift(fmt(w)); }
    return { id: "cn" + k.t + k.n + mode + d, html: '<p class="q">Which notes make chord <b>' + RN[d] + '</b> in <b>' + M.keyLabel(k, mode) + '</b>?</p>',
      opts: P.opts(ans, c), ans: ans, one: true,
      why: "Chord " + RN[d] + " starts on note " + d + " of the scale and adds the notes a 3rd and a 5th above: <b>" + ans + "</b>." + (mode === "minor" ? " In minor keys use the harmonic minor, so chord V has the raised 7th and chord II is diminished." : ""),
      hint: "Count up the scale to note " + d + ", then skip a note, take one, skip one, take one." };
  }

  /* ---------- cadences ---------- */
  var CAD = { perfect: [[5, 1]], plagal: [[4, 1]], imperfect: [[1, 5], [2, 5], [4, 5]] };
  function nameCadence() {
    var k = P.pick(M.keys(5)), type = P.pick(["perfect", "perfect", "plagal", "imperfect", "imperfect"]), pr = P.pick(CAD[type]);
    var a = voice(k, "major", pr[0], 0), b = voice(k, "major", pr[1], 0);
    var svg = M.grand({ key: k, treble: [{ p: a.up.map(M.code), d: "h" }, { p: b.up.map(M.code), d: "h" }, { bar: "end" }], bass: [{ p: M.code(a.bass), d: "h" }, { p: M.code(b.bass), d: "h" }, { bar: "end" }], minWidth: 220 });
    return { id: "nc" + k.t + k.n + pr.join(""), html: '<p class="q">Key: <b>' + M.keyLabel(k, "major") + '</b>. Name this cadence.</p>' + svg,
      opts: ["perfect", "imperfect", "plagal"], ans: type, play: function () { M.play([{ p: [M.code(a.bass)].concat(a.up.map(M.code)), d: 2 }, { p: [M.code(b.bass)].concat(b.up.map(M.code)), d: 3 }], { bpm: 80 }); },
      why: "The bass notes are " + M.name(a.bass) + " and " + M.name(b.bass) + ": notes " + pr[0] + " and " + pr[1] + " of the scale, so " + RN[pr[0]] + " – " + RN[pr[1]] + ": a <b>" + type + " cadence</b>.",
      hint: "Just look at the two bass notes. Which scale notes are they? V–I perfect, IV–I plagal, anything–V imperfect." };
  }
  function chordsWith(k, p) { return [1, 2, 4, 5].filter(function (d) { return triad(k, "major", d).some(function (q) { return q.l === p.l; }); }); }
  var VALID = ["5-1", "4-1", "1-5", "2-5", "4-5"];
  function cadenceTypeOf(a, b) { return a + "-" + b === "5-1" ? "perfect" : a + "-" + b === "4-1" ? "plagal" : "imperfect"; }
  function chooseChords() {
    for (var t = 0; t < 60; t++) {
      var k = P.pick(M.keys(4)), pr = P.pick([[5, 1], [4, 1], [1, 5], [2, 5], [4, 5]]);
      var n1 = P.pick(triad(k, "major", pr[0])), n2 = P.pick(triad(k, "major", pr[1]));
      var c1 = chordsWith(k, n1), c2 = chordsWith(k, n2), sols = [];
      c1.forEach(function (x) { c2.forEach(function (y) { if (VALID.indexOf(x + "-" + y) >= 0) sols.push([x, y]); }); });
      if (sols.length !== 1) continue;
      var q1 = octIn(n1, 31, 37), q2 = octIn(n2, 31, 37);
      var lead = U.melody(k, "treble", 3).map(function (p) { return { p: M.code(octIn(p, 30, 37)), d: "q" }; });
      var items = lead.concat([{ p: M.code(q1), d: "q", above: "A" }, { bar: true }, { p: M.code(q2), d: "w", above: "B" }, { bar: "end" }]);
      var ans = RN[pr[0]] + " – " + RN[pr[1]], c = [];
      VALID.forEach(function (v) { var x = v.split("-"); var s = RN[x[0]] + " – " + RN[x[1]]; if (s !== ans) c.push(s); });
      return { id: "cc" + k.t + k.n + pr.join("") + M.code(q1) + M.code(q2),
        html: '<p class="q">Key: <b>' + M.keyLabel(k, "major") + '</b>. Which chords fit at <b>A</b> and <b>B</b> to make a cadence?</p>' + M.staff({ clef: "treble", key: k, time: "4/4", items: items }),
        opts: P.opts(ans, c), ans: ans, play: function () { M.play(items.filter(function (i) { return i.p; }).map(function (i) { return { p: i.p, d: i.d === "w" ? 3 : 1 }; })); },
        why: "Start with <b>B</b>: a cadence ends on I or V, and " + M.name(n2) + " is in chord " + c2.map(function (x) { return RN[x]; }).join(" or ") + ". Then <b>A</b>: " + M.name(n1) + " is in " + c1.map(function (x) { return RN[x]; }).join(" or ") + ". Only <b>" + ans + "</b> is a real cadence (" + cadenceTypeOf(pr[0], pr[1]) + ").",
        hint: "Work backwards. The last chord must be I or V. Which chords contain each melody note? Avoid II – I, V – IV and V – II." };
    }
    return nameCadence();
  }
  var RULES = [
    ["Which cadence is V – I?", "perfect", ["plagal", "imperfect", "interrupted"]],
    ["Which cadence is IV – I?", "plagal", ["perfect", "imperfect", "interrupted"]],
    ["An imperfect cadence ends on chord…", "V", ["I", "IV", "II"]],
    ["Which progression should be avoided?", "II – I", ["IV – I", "II – V", "I – IV"]],
    ["Which progression should be avoided?", "V – IV", ["IV – V", "I – V", "V – I"]],
    ["Which progression should be avoided?", "V – II", ["II – V", "IV – I", "I – II"]],
    ["Which chord is NOT usually used just before a perfect cadence (… – V – I)?", "IV after V (V – IV – I)", ["I (I – V – I)", "II (II – V – I)", "IV (IV – V – I)"]],
    ["Which of these is a good imperfect cadence?", "II – V", ["V – I", "V – II", "II – I"]],
    ["In a major key, chord II is…", "a minor chord", ["a major chord", "a diminished chord", "an augmented chord"]],
    ["In a minor key, chord II is…", "a diminished chord", ["a minor chord", "a major chord", "an augmented chord"]],
    ["In a minor key, chord V uses…", "the raised 7th (so it's a major chord)", ["the plain 7th from the key signature", "a flattened 5th", "the 6th of the scale"]],
    ["A chord with the 3rd in the bass is…", "first inversion (b)", ["root position (a)", "second inversion (c)", "a cadence"]],
    ["Ic (the tonic chord in second inversion) often comes just before…", "V", ["IV", "II", "another Ic"]],
    ["An off-beat melody note that moves by step and doesn't belong to the chord is…", "a passing (decoration) note: ignore it", ["a mistake", "always the root", "the bass note"]]
  ];
  function rule() {
    var r = P.pick(RULES);
    return { id: "ru" + r[0] + r[1], html: '<p class="q">' + r[0] + '</p>', opts: P.opts(r[1], r[2]), ans: r[1], one: true,
      why: "<b>" + r[1] + "</b>. Cadences: perfect V–I, plagal IV–I, imperfect anything–V. V goes to I; II never goes straight to I.", hint: "Perfect = V–I, plagal = IV–I, imperfect ends on V." };
  }

  G5.chords = {
    triad: triad, voice: voice, RN: RN,
    modes: [
      { id: "name", label: "Name the chord", gens: [nameChord] },
      { id: "notes", label: "Chord notes", gens: [chordNotes] },
      { id: "mix", label: "Mix", gens: [nameChord, nameChord, chordNotes] }
    ],
    exam: [nameChord, nameChord, chordNotes]
  };
  G5.cadences = {
    modes: [
      { id: "name", label: "Name the cadence", gens: [nameCadence] },
      { id: "choose", label: "Choose the chords", gens: [chooseChords] },
      { id: "rules", label: "Rules", gens: [rule] },
      { id: "mix", label: "Mix", gens: [nameCadence, chooseChords, chooseChords, rule] }
    ],
    exam: [nameCadence, chooseChords, rule]
  };
})();
