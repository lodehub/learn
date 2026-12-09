/* Grade 5: keys. Key signatures in four clefs (major and minor, up to 6), relative keys, finding the key of a melody. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  function k6() { return P.pick(M.keys(6)); }
  function both(k) { return M.keyLabel(k, "major") + " / " + M.keyLabel(k, "minor"); }

  function fromSig() {
    var k = k6(), clef = P.pick(["treble", "bass", "alto", "tenor", "treble", "bass"]), mode = P.pick(["major", "minor"]);
    var ans = M.keyLabel(k, mode), cands = [M.keyLabel(k, mode === "major" ? "minor" : "major")];
    M.keys(6).forEach(function (x) { if (x.t === k.t && Math.abs(x.n - k.n) === 1) cands.push(M.keyLabel(x, mode)); });
    if (k.n) cands.push(M.keyLabel({ t: k.t === "sharp" ? "flat" : "sharp", n: k.n }, mode));
    return { id: "fs" + k.t + k.n + clef + mode, html: '<p class="q">Which <b>' + mode + '</b> key has this key signature? <small>(' + clef + ' clef)</small></p>' + M.staff({ clef: clef, key: k, items: [], minWidth: 200 }),
      opts: P.opts(ans, cands), ans: ans,
      why: "<b>" + M.sigText(k) + "</b>: " + both(k) + ". " + trick(k), hint: trick(k) + " The minor key is 3 semitones below the major." };
  }
  function trick(k) {
    if (k.n === 0) return "No sharps or flats: C major or A minor.";
    if (k.t === "sharp") return "Last sharp is " + M.pretty(M.LET[M.SH[k.n - 1]] + "#") + "; up a semitone = " + M.pretty(M.MAJ_SH[k.n]) + " major.";
    if (k.n === 1) return "One flat: F major.";
    return "Second-to-last flat = " + M.pretty(M.MAJ_FL[k.n]) + " major.";
  }
  function toSig() {
    var k = k6(), mode = P.pick(["major", "minor", "minor"]), ans = M.sigText(k);
    var c = []; [[k.t, k.n + 1], [k.t, k.n - 1], [k.t === "sharp" ? "flat" : "sharp", k.n], [k.t, k.n + 3], [k.t, k.n - 3]].forEach(function (x) { if (x[1] >= 0 && x[1] <= 7) c.push(M.sigText({ t: x[0], n: x[1] })); });
    return { id: "ts" + k.t + k.n + mode, html: '<p class="q">How many sharps or flats in <b>' + M.keyLabel(k, mode) + '</b>?</p>', opts: P.opts(ans, c.filter(function (x) { return x !== ans; })), ans: ans,
      why: M.keyLabel(k, mode) + " has <b>" + ans + "</b>" + (k.n ? " (" + order(k) + ")" : "") + ". " + (mode === "minor" ? "Its relative major is " + M.keyLabel(k, "major") + "." : ""),
      hint: mode === "minor" ? "Find the relative major first: go up 3 semitones (a minor 3rd)." : "Walk round the circle of fifths from C." };
  }
  function order(k) { var L = k.t === "sharp" ? M.SH : M.FL, s = k.t === "sharp" ? "#" : "b"; var o = []; for (var i = 0; i < k.n; i++) o.push(M.pretty(M.LET[L[i]] + s)); return o.join(" "); }
  function relative() {
    var k = k6(), from = P.pick(["major", "minor"]), to = from === "major" ? "minor" : "major";
    var ans = M.keyLabel(k, to), wrong = [];
    // classic slips: up instead of down, a tone instead of a minor 3rd, parallel key
    var t = M.parse(M.keyTonic(k, from) + "4");
    [M.transpose(t, 3, "m", from === "major" ? 1 : -1), M.transpose(t, 2, "M", from === "major" ? -1 : 1), t, M.transpose(t, 3, "M", from === "major" ? -1 : 1)].forEach(function (p) { if (Math.abs(p.a) < 2) wrong.push(M.name(p) + " " + to); });
    return { id: "rl" + k.t + k.n + from, html: '<p class="q">What is the relative ' + to + ' of <b>' + M.keyLabel(k, from) + '</b>?</p>', opts: P.opts(ans, wrong.filter(function (w) { return w !== ans; })), ans: ans,
      why: "Relative keys share a key signature (" + M.sigText(k) + "). " + (from === "major" ? "Go <b>down</b> a minor 3rd (3 semitones, 3 letters)" : "Go <b>up</b> a minor 3rd (3 semitones, 3 letters)") + ": " + ans + ".",
      hint: from === "major" ? "Count down three letter names (the major key is number 1), then check it's 3 semitones." : "Count up three letter names, then check it's 3 semitones." };
  }

  // find the key of a melody with no key signature
  function scaleSet(k, mode) {
    var t = M.keyTonic(k, mode) + "4";
    if (mode === "major") return { notes: M.scale(t, "major").map(M.name), must: [] };
    var h = M.scale(t, "harmonic"), mel = M.scale(t, "melodic"), nat = M.scale(t, "natural");
    var all = {}; [h, mel, nat].forEach(function (s) { s.forEach(function (p) { all[M.name(p)] = 1; }); });
    return { notes: Object.keys(all), must: [M.name(h[6]), M.name(h[2])] };
  }
  function matches(names, k, mode) {
    var s = scaleSet(k, mode);
    if (!names.every(function (n) { return s.notes.indexOf(n) >= 0; })) return false;
    return s.must.every(function (n) { return names.indexOf(n) >= 0; });
  }
  function findKey() {
    for (var tries = 0; tries < 80; tries++) {
      var k = k6(), mode = P.pick(["major", "minor"]), t = M.keyTonic(k, mode) + "4";
      var sc = mode === "major" ? M.scale(t, "major") : M.scale(t, "harmonic");
      var clef = P.pick(["treble", "treble", "bass"]), base = U.TOPL[clef] - 8;
      // degrees to use: make sure the telling notes appear
      var degs = mode === "major" ? [1, 3, 5, 4, 7, 6, 2, 1] : [1, 3, 2, 7, 1, 5, 6, 5];
      degs = degs.slice(0, 1).concat(P.shuffle(degs.slice(1, -1))).concat([1]);
      if (mode === "minor") { var i7 = degs.indexOf(7); if (i7 > 0 && i7 < degs.length - 1) { degs.splice(i7, 1); degs.splice(degs.length - 1, 0, 7); } }
      var tn = sc[0], oct = tn.o; while (U.TOPL[clef] - (oct * 7 + tn.l) > 7) oct++; while (U.TOPL[clef] - (oct * 7 + tn.l) < 2) oct--;
      var ps = degs.map(function (d) { var p = sc[d - 1]; var q = M.P(p.l, p.a, p.o - tn.o + oct); if (d === 7 && mode === "minor") q.o = (M.dn(q) > oct * 7 + tn.l) ? q.o - 1 : q.o; return q; });
      var names = ps.map(function (p) { return M.name(p); });
      if (!matches(names, k, mode)) continue;
      // other options: related keys that don't match
      var cand = [];
      M.keys(6).forEach(function (x) { ["major", "minor"].forEach(function (md) { if (Math.abs(x.n * (x.t === "sharp" ? 1 : -1) - k.n * (k.t === "sharp" ? 1 : -1)) <= 2 && !(x.n === k.n && x.t === k.t && md === mode)) cand.push({ k: x, m: md }); }); });
      cand = P.shuffle(cand).filter(function (c) { return !matches(names, c.k, c.m); }).slice(0, 3);
      if (cand.length < 3) continue;
      var ans = M.keyLabel(k, mode);
      var DUR = ["q", "q", "q", "q", "e", "e", "q", "h"], LEN = [1, 1, 1, 1, 0.5, 0.5, 1, 2];
      var items = []; ps.forEach(function (p, i) { if (i === 4) items.push({ bar: true }); items.push({ p: M.code(p), d: DUR[i], b: i === 4 || i === 5 ? "g" : null }); });
      return { id: "fk" + ans + names.join(""), html: '<p class="q">This melody has no key signature. What key is it in?</p>' + M.staff({ clef: clef, time: "4/4", items: items.concat([{ bar: "end" }]) }),
        opts: P.shuffle([ans].concat(cand.map(function (c) { return M.keyLabel(c.k, c.m); }))), ans: ans, play: function () { M.play(ps.map(function (p, i) { return { p: M.code(p), d: LEN[i] }; })); },
        why: "<b>" + ans + "</b>. " + (mode === "major" ? "Its key signature is " + M.sigText(k) + (k.n ? " (" + order(k) + ")" : "") + ", and every note fits." : "Look for the minor key's 3rd (" + M.name(sc[2]) + ") and its raised 7th (" + M.name(sc[6]) + "): both are here."),
        hint: "For each major option, list its sharps or flats. For each minor option, find its 3rd and its raised 7th (one semitone below the tonic). Which option has every note?" };
    }
    return fromSig();
  }

  G5.keys = {
    modes: [
      { id: "sig", label: "Name the key", gens: [fromSig] },
      { id: "count", label: "How many?", gens: [toSig] },
      { id: "rel", label: "Relative keys", gens: [relative] },
      { id: "find", label: "Key of a melody", gens: [findKey] },
      { id: "mix", label: "Mix", gens: [fromSig, toSig, relative, findKey, findKey] }
    ],
    exam: [fromSig, findKey, relative, toSig]
  };
})();
