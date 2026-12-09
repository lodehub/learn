/* Grade 5: instruments of the orchestra and voices. */
(function () {
  "use strict";
  var P = Page;
  // name, family, clef(s), transposing, notes
  var I = [
    { n: "violin", f: "strings", c: "treble", t: "no", rank: 1 },
    { n: "viola", f: "strings", c: "alto", t: "no", rank: 2 },
    { n: "cello", f: "strings", c: "bass (and tenor for high notes)", t: "no", rank: 3 },
    { n: "double bass", f: "strings", c: "bass", t: "sounds an octave lower", rank: 4 },
    { n: "flute", f: "woodwind", c: "treble", t: "no", rank: 1 },
    { n: "oboe", f: "woodwind", c: "treble", t: "no", rank: 2, reed: "double" },
    { n: "clarinet", f: "woodwind", c: "treble", t: "in B♭ or A", rank: 3, reed: "single" },
    { n: "bassoon", f: "woodwind", c: "bass (and tenor for high notes)", t: "no", rank: 4, reed: "double" },
    { n: "trumpet", f: "brass", c: "treble", t: "in B♭", rank: 1 },
    { n: "French horn", f: "brass", c: "treble", t: "in F", rank: 2 },
    { n: "trombone", f: "brass", c: "bass (and tenor)", t: "no", rank: 3 },
    { n: "tuba", f: "brass", c: "bass", t: "no", rank: 4 }
  ];
  var PITCHED = ["timpani", "xylophone", "glockenspiel"], UNPITCHED = ["triangle", "cymbals", "snare drum", "bass drum", "gong", "castanets", "tambourine"];
  var VOICES = ["soprano", "mezzo-soprano", "alto", "tenor", "baritone", "bass"];
  var SAME = [
    { g: ["flute", "oboe", "violin"], d: "treble clef, not transposing" },
    { g: ["bassoon", "cello", "trombone", "tuba"], d: "bass clef, not transposing" },
    { g: ["clarinet in B♭", "trumpet"], d: "treble clef, in B♭" },
    { g: ["French horn", "cor anglais"], d: "treble clef, in F" }
  ];
  var FAM = ["strings", "woodwind", "brass", "percussion"];
  function byName(n) { return I.filter(function (x) { return x.n === n; })[0]; }
  function fam(f) { return I.filter(function (x) { return x.f === f; }).sort(function (a, b) { return a.rank - b.rank; }); }

  var GENS = [
    function family() {
      var all = I.map(function (x) { return [x.n, x.f]; }).concat(PITCHED.concat(UNPITCHED).map(function (n) { return [n, "percussion"]; })).concat([["cor anglais", "woodwind"], ["piccolo", "woodwind"], ["harp", "strings"]]);
      var x = P.pick(all);
      return { id: "fa" + x[0], html: '<p class="q">Which family does the <b>' + x[0] + '</b> belong to?</p>', opts: FAM.slice(), ans: x[1],
        why: "The " + x[0] + " is <b>" + x[1] + "</b>.", hint: "Strings use strings, brass is metal with a cup-shaped mouthpiece, woodwind are the other wind instruments (even metal flutes), percussion is hit or shaken." };
    },
    function clef() {
      var x = P.pick(I), ans = x.c, cands = ["treble", "alto", "bass", "bass (and tenor for high notes)", "tenor only"];
      return { id: "cl" + x.n, html: '<p class="q">Which clef does the <b>' + x.n + '</b> normally use?</p>', opts: P.opts(ans, cands.filter(function (c) { return c !== ans; })), ans: ans, one: true,
        why: "The " + x.n + " reads <b>" + x.c + "</b>.", hint: "The viola is the one alto-clef instrument. Low instruments read bass clef; cello, bassoon and trombone use tenor clef for high passages." };
    },
    function samePitch() {
      var g = P.pick(SAME), a = P.pick(g.g), b = P.pick(g.g.filter(function (x) { return x !== a; }));
      var others = []; SAME.forEach(function (s) { if (s !== g) others = others.concat(s.g); });
      others = others.concat(["timpani", "viola", "double bass"]).filter(function (x) { return x !== a && x !== b; });
      return { id: "sp" + a + b, html: '<p class="q">Which instrument could play <b>' + a + '</b> music so that it sounds at <b>the same pitch</b>?</p>', opts: P.opts(b, others), ans: b,
        why: a + " and " + b + " are both <b>" + g.d + "</b>, so the same written notes give the same sounds. (Timpani never: they can only play a few notes.)",
        hint: "Match the clef AND whether it transposes (and by how much)." };
    },
    function highLow() {
      var f = P.pick(["strings", "woodwind", "brass"]), list = fam(f), hi = Math.random() < 0.5;
      var ans = hi ? list[0].n : list[list.length - 1].n;
      return { id: "hl" + f + hi, html: '<p class="q">Which is the <b>' + (hi ? "highest" : "lowest") + '</b>-sounding standard member of the <b>' + f + '</b> family?</p>',
        opts: P.shuffle(list.map(function (x) { return x.n; })), ans: ans,
        why: f + ", highest to lowest: " + list.map(function (x) { return x.n; }).join(", ") + ".", hint: "Smaller instrument = higher sound." };
    },
    function nextUp() {
      var f = P.pick(["strings", "woodwind", "brass"]), list = fam(f), i = P.rnd(1, 3), x = list[i], ans = list[i - 1].n;
      return { id: "nu" + x.n, html: '<p class="q">Which member of the ' + f + ' family is next in pitch <b>above</b> the <b>' + x.n + '</b>?</p>',
        opts: P.shuffle(list.filter(function (y) { return y !== x; }).map(function (y) { return y.n; })), ans: ans,
        why: f + ", highest to lowest: " + list.map(function (y) { return y.n; }).join(", ") + ".", hint: "Put the family in order of size." };
    },
    function order() {
      var f = P.pick(["strings", "woodwind", "brass"]), list = fam(f).map(function (x) { return x.n; }), lowHigh = list.slice().reverse();
      var ans = lowHigh.join(" → "), c = [];
      for (var k = 0; k < 5; k++) { var s = P.shuffle(lowHigh).join(" → "); if (s !== ans) c.push(s); }
      c.push(list.join(" → "));
      return { id: "or" + f, html: '<p class="q">Put the <b>' + f + '</b> in order from <b>lowest</b> to <b>highest</b>.</p>', opts: P.opts(ans, c), ans: ans, one: true,
        why: "Lowest to highest: <b>" + ans + "</b>.", hint: "Biggest is lowest." };
    },
    function voices() {
      var ans = VOICES.join(" → "), c = [];
      var a = VOICES.slice(); a[1] = VOICES[2]; a[2] = VOICES[1]; c.push(a.join(" → "));
      var b = VOICES.slice(); b[4] = VOICES[5]; b[5] = VOICES[4]; c.push(b.join(" → "));
      var d = VOICES.slice(); d[2] = VOICES[3]; d[3] = VOICES[2]; c.push(d.join(" → "));
      return { id: "vo", html: '<p class="q">Which list of voices goes from <b>highest</b> to <b>lowest</b>?</p>', opts: P.opts(ans, c), ans: ans, one: true,
        why: "Soprano, mezzo-soprano, alto (high voices), then tenor, baritone, bass (low voices).", hint: "Mezzo means 'half': between soprano and alto. Baritone is between tenor and bass." };
    },
    function reeds() {
      var q = P.pick([
        ["Which of these is a <b>double-reed</b> instrument?", "oboe", ["clarinet", "flute", "trumpet"]],
        ["Which of these is a <b>double-reed</b> instrument?", "bassoon", ["clarinet", "saxophone", "flute"]],
        ["Which of these uses a <b>single reed</b>?", "clarinet", ["oboe", "bassoon", "flute"]],
        ["Which of these has <b>no reed</b>?", "flute", ["oboe", "clarinet", "bassoon"]],
        ["Which of these is <b>not</b> a standard orchestral instrument?", "saxophone", ["oboe", "viola", "tuba"]],
        ["Which of these is <b>not</b> a standard orchestral instrument?", "guitar", ["bassoon", "cello", "trombone"]],
        ["Which instrument is a larger, lower relative of the oboe, pitched in F?", "cor anglais", ["piccolo", "bassoon", "French horn"]],
        ["Which instrument is a small flute, sounding an octave higher?", "piccolo", ["cor anglais", "oboe", "recorder"]]
      ]);
      return { id: "re" + q[1] + q[0], html: '<p class="q">' + q[0] + '</p>', opts: P.opts(q[1], q[2]), ans: q[1], why: "<b>" + q[1] + "</b>.", hint: "Oboe and bassoon: double reed. Clarinet: single reed. Flute: no reed." };
    },
    function pitch() {
      var yes = Math.random() < 0.5, ans = P.pick(yes ? PITCHED : UNPITCHED), others = P.shuffle(yes ? UNPITCHED : PITCHED).slice(0, 3);
      return { id: "pi" + ans, html: '<p class="q">Which of these percussion instruments ' + (yes ? "plays notes of <b>definite pitch</b>" : "is of <b>indefinite pitch</b> (no definite notes)") + '?</p>', opts: P.opts(ans, others), ans: ans,
        why: "Definite pitch (can play written notes): timpani, xylophone, glockenspiel. Indefinite pitch: triangle, cymbals, drums, gong, castanets, tambourine.", hint: "Can you play a tune on it?" };
    },
    function transposing() {
      var x = P.pick(I), ans = x.t, c = ["no", "in B♭", "in F", "in B♭ or A", "sounds an octave lower"];
      return { id: "tr" + x.n, html: '<p class="q">Is the <b>' + x.n + '</b> a transposing instrument?</p>', opts: P.opts(ans, c.filter(function (y) { return y !== ans; })), ans: ans,
        why: "The " + x.n + ": <b>" + (x.t === "no" ? "not transposing" : x.t) + "</b>.", hint: "Transposing: clarinet (B♭ or A), trumpet (B♭), French horn (F), cor anglais (F), double bass (octave lower)." };
    }
  ];
  G5.instruments = { I: I, modes: [{ id: "mix", label: "Mixed questions", gens: GENS }], exam: GENS };
})();
