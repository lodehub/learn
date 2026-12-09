/* Grade 5: transposition and transposing instruments. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  var INST = [
    { n: "clarinet in B♭", num: 2, q: "M", iv: "a major 2nd" },
    { n: "trumpet in B♭", num: 2, q: "M", iv: "a major 2nd" },
    { n: "clarinet in A", num: 3, q: "m", iv: "a minor 3rd" },
    { n: "horn in F", num: 5, q: "P", iv: "a perfect 5th" },
    { n: "cor anglais", num: 5, q: "P", iv: "a perfect 5th" }
  ];
  function variants(p) { // nearby wrong spellings and wrong intervals
    var out = [];
    [-1, 1].forEach(function (s) { var q = M.P(p.l, p.a + s, p.o); if (Math.abs(q.a) <= 2) out.push(q); });
    [-1, 1].forEach(function (s) { var q = M.fromDn(M.dn(p) + s, 0); q.a = M.midi(p) - M.midi(q); if (Math.abs(q.a) <= 2) out.push(q); });
    return out;
  }
  function sounding() {
    var ins = P.pick(INST), toConcert = Math.random() < 0.6, written, concert;
    for (var t = 0; t < 30; t++) {
      written = M.fromDn(U.TOPL.treble - P.rnd(1, 9), 0); written.a = P.pick([0, 0, 0, 1, -1]);
      concert = M.transpose(written, ins.num, ins.q, -1);
      if (Math.abs(concert.a) <= 1 && Math.abs(written.a) <= 1) break;
    }
    var given = toConcert ? written : concert, ans = toConcert ? concert : written;
    var wrongIv = M.transpose(given, ins.num, ins.q, toConcert ? 1 : -1);
    var cands = variants(ans).concat([wrongIv]).map(function (p) { return M.name(p); });
    return { id: "sn" + ins.n + M.code(given) + toConcert,
      html: '<p class="q">' + (toConcert ? "The " + ins.n + " plays this written note. Which note <b>sounds</b>?" : "This note must <b>sound</b>. What does the " + ins.n + " player read?") + '</p>' + M.staff({ clef: "treble", items: [{ p: M.code(given), d: "w" }], minWidth: 180 }),
      opts: P.opts(M.name(ans), cands.filter(function (c) { return c !== M.name(ans); })), ans: M.name(ans),
      why: "The " + ins.n + " sounds <b>" + ins.iv + " lower</b> than written. " + (toConcert ? "So go down " + ins.iv : "So the written note is " + ins.iv + " higher") + ": <b>" + M.name(ans) + "</b>. Count letters first, then check the semitones.",
      hint: "Clarinet/trumpet in B♭: sounds a major 2nd lower. Clarinet in A: a minor 3rd lower. Horn in F and cor anglais: a perfect 5th lower." };
  }
  function keySig() {
    var ins = P.pick(INST), k = P.pick(M.keys(4)), up = Math.random() < 0.5;
    var tonic = M.parse(M.keyTonic(k, "major") + "4"), nt = M.transpose(tonic, ins.num, ins.q, up ? 1 : -1);
    var nk = M.keyOf(M.name(nt).replace("♯", "#").replace("♭", "b"), "major");
    if (!nk || nk.n > 6) return sounding();
    var ans = M.sigText(nk), c = [];
    [[nk.t, nk.n + 1], [nk.t, nk.n - 1], [nk.t === "sharp" ? "flat" : "sharp", nk.n], [nk.t === "sharp" ? "flat" : "sharp", Math.max(0, 6 - nk.n)]].forEach(function (x) { if (x[1] >= 0 && x[1] <= 7) c.push(M.sigText({ t: x[0], n: x[1] })); });
    return { id: "ks" + ins.n + k.t + k.n + up,
      html: '<p class="q">This key signature is transposed <b>' + (up ? "up" : "down") + " " + ins.iv + '</b>. What is the new key signature?</p>' + M.staff({ clef: "treble", key: k, items: [], minWidth: 180 }),
      opts: P.opts(ans, c.filter(function (x) { return x !== ans; })), ans: ans,
      why: "Treat it as a major key: " + M.keyLabel(k, "major") + ". " + (up ? "Up " : "Down ") + ins.iv + " from " + M.name(tonic) + " is <b>" + M.name(nt) + "</b>, and " + M.keyLabel(nk, "major") + " has <b>" + ans + "</b>.",
      hint: "Find the major key of the signature, transpose its keynote, then write that key's signature." };
  }
  function spotErrors() {
    var ins = P.pick(INST), up = Math.random() < 0.5, k = P.pick(M.keys(3));
    var mel = U.melody(k, "treble", 5).map(function (p) { return M.P(p.l, p.a, p.o); });
    mel.forEach(function (p) { if (M.dn(p) > U.TOPL.treble - 1) p.o--; if (M.dn(p) < U.TOPL.treble - 9) p.o++; });
    var tr = mel.map(function (p) { return M.transpose(p, ins.num, ins.q, up ? 1 : -1); });
    if (tr.some(function (p) { return Math.abs(p.a) > 1; })) return spotErrors();
    var shown = tr.map(function (p) { return M.P(p.l, p.a, p.o); }), nbad = P.pick([1, 1, 2]), bad = P.shuffle([0, 1, 2, 3, 4]).slice(0, nbad);
    bad.forEach(function (i) { var v = variants(tr[i]); shown[i] = P.pick(v.filter(function (q) { return Math.abs(q.a) <= 1; }).concat([M.P(tr[i].l, tr[i].a + (tr[i].a >= 0 ? -1 : 1), tr[i].o)])); });
    var orig = M.staff({ clef: "treble", items: mel.map(function (p) { return { p: M.code(p), d: "q" }; }), minWidth: 200 });
    var res = M.staff({ clef: "treble", items: shown.map(function (p, i) { return { p: M.code(p), d: "q", id: "n" + i }; }), minWidth: 200 });
    return { id: "se" + mel.map(M.code).join("") + up + ins.n,
      html: '<p class="q">The first bar is transposed <b>' + (up ? "up" : "down") + " " + ins.iv + '</b> in the second bar. Tap every wrong note (' + nbad + ').</p>' + U.lab("Original") + orig + U.lab("Transposed") + res,
      tap: { ans: bad.map(function (i) { return "n" + i; }) },
      why: "Correct answer: " + tr.map(function (p) { return M.name(p); }).join(" ") + ".",
      hint: "Transpose each note yourself: first the letter (count " + ins.num + " letters), then the sharp or flat." };
  }

  G5.transposition = {
    INST: INST,
    modes: [
      { id: "inst", label: "What sounds?", gens: [sounding] },
      { id: "key", label: "Key signatures", gens: [keySig] },
      { id: "spot", label: "Spot the mistakes", gens: [spotErrors] },
      { id: "mix", label: "Mix", gens: [sounding, keySig, spotErrors] }
    ],
    exam: [sounding, spotErrors, keySig]
  };
})();
