/* Music notation + theory engine for the learn hub (no libraries).
   Music.parse("F#4") -> pitch {l,a,o}; Music.staff({...}) -> SVG markup; Music.grand({...});
   theory helpers: scale, interval, transpose, key signatures; sound: Music.play / Music.chord.
   Pitch: l = letter 0..6 (C D E F G A B), a = accidental -2..2, o = octave (middle C = C4). */
(function () {
  "use strict";
  var LET = "CDEFGAB", NAT = [0, 2, 4, 5, 7, 9, 11];
  var SYM = { "-2": "𝄫", "-1": "♭", "0": "", "1": "♯", "2": "𝄪" };

  function parse(s) {
    if (typeof s !== "string") return s;
    var m = /^([A-G])(##|bb|#|b|x|n)?(-?\d)?$/.exec(s.trim());
    if (!m) throw new Error("bad pitch " + s);
    var a = { "##": 2, x: 2, "#": 1, b: -1, bb: -2, n: 0 }[m[2] || "n"];
    return { l: LET.indexOf(m[1]), a: a, o: m[3] == null ? 4 : +m[3], n: m[2] === "n" };
  }
  function P(l, a, o) { return { l: l, a: a, o: o }; }
  function dn(p) { return p.o * 7 + p.l; }
  function fromDn(d, a) { return P(((d % 7) + 7) % 7, a || 0, Math.floor(d / 7)); }
  function midi(p) { return 12 * (p.o + 1) + NAT[p.l] + p.a; }
  function name(p, withOct) { return LET[p.l] + SYM[p.a] + (withOct ? p.o : ""); }
  function code(p) { return LET[p.l] + ({ "-2": "bb", "-1": "b", "0": "", "1": "#", "2": "##" })[p.a] + p.o; }
  function same(p, q) { return p.l === q.l && p.a === q.a && p.o === q.o; }
  function pretty(s) { return String(s).replace(/##/g, "𝄪").replace(/bb/g, "𝄫").replace(/#/g, "♯").replace(/([A-G])b/g, "$1♭"); }

  /* ---------- keys ---------- */
  var SH = [3, 0, 4, 1, 5, 2, 6], FL = [6, 2, 5, 1, 4, 0, 3]; // letter order F C G D A E B / B E A D G C F
  var MAJ_SH = ["C", "G", "D", "A", "E", "B", "F#", "C#"], MAJ_FL = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
  var MIN_SH = ["A", "E", "B", "F#", "C#", "G#", "D#", "A#"], MIN_FL = ["A", "D", "G", "C", "F", "Bb", "Eb", "Ab"];
  // key: {t:"sharp"|"flat", n:0..7}
  function sigMap(k) {
    var m = [0, 0, 0, 0, 0, 0, 0]; if (!k) return m;
    for (var i = 0; i < k.n; i++) { if (k.t === "sharp") m[SH[i]] = 1; else m[FL[i]] = -1; }
    return m;
  }
  function keyOf(nameStr, mode) { // "Eb","minor" -> {t,n}
    var L = mode === "minor" ? [MIN_SH, MIN_FL] : [MAJ_SH, MAJ_FL];
    var i = L[0].indexOf(nameStr); if (i >= 0 && !(i === 0 && false)) return { t: "sharp", n: i };
    i = L[1].indexOf(nameStr); if (i >= 0) return { t: "flat", n: i };
    return null;
  }
  function keyTonic(k, mode) { var L = mode === "minor" ? (k.t === "sharp" ? MIN_SH : MIN_FL) : (k.t === "sharp" ? MAJ_SH : MAJ_FL); return L[k.n]; }
  function keyLabel(k, mode) { return pretty(keyTonic(k, mode)) + (mode === "minor" ? " minor" : " major"); }
  function sigText(k) { if (!k || k.n === 0) return "no sharps or flats"; return k.n + " " + (k.t === "sharp" ? "sharp" : "flat") + (k.n > 1 ? "s" : ""); }
  var SIGPOS = {
    sharp: { treble: ["F5", "C5", "G5", "D5", "A4", "E5", "B4"], bass: ["F3", "C3", "G3", "D3", "A2", "E3", "B2"],
      alto: ["F4", "C4", "G4", "D4", "A3", "E4", "B3"], tenor: ["F3", "C4", "G3", "D4", "A3", "E4", "B3"] },
    flat: { treble: ["B4", "E5", "A4", "D5", "G4", "C5", "F4"], bass: ["B2", "E3", "A2", "D3", "G2", "C3", "F2"],
      alto: ["B3", "E4", "A3", "D4", "G3", "C4", "F3"], tenor: ["B3", "E4", "A3", "D4", "G3", "C4", "F3"] }
  };
  // all keys up to n accidentals
  function keys(maxN, withSeven) {
    var out = [{ t: "sharp", n: 0 }];
    for (var i = 1; i <= Math.min(maxN, withSeven ? 7 : 6); i++) { out.push({ t: "sharp", n: i }); out.push({ t: "flat", n: i }); }
    return out;
  }

  /* ---------- scales, intervals, transposition ---------- */
  var PAT = { major: [0, 2, 4, 5, 7, 9, 11, 12], harmonic: [0, 2, 3, 5, 7, 8, 11, 12], melodic: [0, 2, 3, 5, 7, 9, 11, 12],
    natural: [0, 2, 3, 5, 7, 8, 10, 12] };
  function scale(tonic, type) { // returns 8 pitches ascending (melodic = ascending form)
    var t = parse(tonic), base = midi(t), d0 = dn(t), pat = PAT[type || "major"], out = [];
    for (var i = 0; i < 8; i++) { var q = fromDn(d0 + i, 0); q.a = base + pat[i] - midi(q); out.push(q); }
    return out;
  }
  var QNAME = { P: "perfect", M: "major", m: "minor", A: "augmented", d: "diminished" };
  var ORD = ["", "unison", "2nd", "3rd", "4th", "5th", "6th", "7th", "octave", "9th", "10th", "11th", "12th", "13th", "14th", "15th"];
  function interval(lo, hi) { // lo below hi
    lo = parse(lo); hi = parse(hi);
    var num = dn(hi) - dn(lo) + 1, simple = ((num - 1) % 7) + 1, oct = Math.floor((num - 1) / 7);
    var semis = midi(hi) - midi(lo) - 12 * oct, perfectType = simple === 1 || simple === 4 || simple === 5;
    var ref = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 }[simple], diff = semis - ref, q;
    if (perfectType) q = diff === 0 ? "P" : diff === 1 ? "A" : diff === -1 ? "d" : diff === 2 ? "AA" : "dd";
    else q = diff === 0 ? "M" : diff === -1 ? "m" : diff === 1 ? "A" : diff === -2 ? "d" : "?";
    if (num === 8 && q === "P") q = "P";
    return { num: num, simple: simple, q: q, name: intervalName(q, num), compound: num > 8 ? "compound " + QNAME[q] + " " + ORD[simple] : null };
  }
  function intervalName(q, num) { return (QNAME[q] || q) + " " + (ORD[num] || num + "th"); }
  function transpose(p, num, q, dir) { // num 1..15, q "P","M","m","A","d", dir +1/-1
    p = parse(p);
    var simple = ((num - 1) % 7) + 1, oct = Math.floor((num - 1) / 7);
    var ref = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 }[simple] + 12 * oct;
    var perfectType = simple === 1 || simple === 4 || simple === 5;
    var adj = { P: 0, M: 0, m: -1, A: 1, d: perfectType ? -1 : -2 }[q];
    var semis = ref + adj, d = dn(p) + dir * (num - 1), r = fromDn(d, 0);
    r.a = midi(p) + dir * semis - midi(r);
    return r;
  }

  /* ---------- drawing ---------- */
  var SP = 12;                         // space between staff lines
  var TOPL = { treble: 38, bass: 26, alto: 32, tenor: 30 }; // dn of top line
  function sharpG(x, y, c) {
    return '<g class="mx-acc ' + (c || "") + '"><path d="M' + (x - 2.6) + ' ' + (y - 12) + 'V' + (y + 13) + 'M' + (x + 2.6) + ' ' + (y - 14) + 'V' + (y + 11) + '" stroke-width="1.5" fill="none"/>' +
      '<path d="M' + (x - 6) + ' ' + (y - 2.2) + 'L' + (x + 6) + ' ' + (y - 5.8) + 'L' + (x + 6) + ' ' + (y - 2.6) + 'L' + (x - 6) + ' ' + (y + 1) + 'Z M' + (x - 6) + ' ' + (y + 5.2) + 'L' + (x + 6) + ' ' + (y + 1.6) + 'L' + (x + 6) + ' ' + (y + 4.8) + 'L' + (x - 6) + ' ' + (y + 8.4) + 'Z" stroke="none"/></g>';
  }
  function flatG(x, y, c) {
    return '<g class="mx-acc ' + (c || "") + '"><path d="M' + (x - 4) + ' ' + (y - 17) + 'V' + (y + 6) + '" stroke-width="1.6" fill="none"/>' +
      '<path d="M' + (x - 4) + ' ' + (y + 6) + 'C' + (x + 3) + ' ' + (y + 2) + ' ' + (x + 8) + ' ' + (y - 2) + ' ' + (x + 5) + ' ' + (y - 5) + 'C' + (x + 3) + ' ' + (y - 7) + ' ' + (x - 1) + ' ' + (y - 5) + ' ' + (x - 4) + ' ' + (y - 2) + 'L' + (x - 4) + ' ' + y + 'C' + (x - 1) + ' ' + (y - 3) + ' ' + (x + 2) + ' ' + (y - 4.5) + ' ' + (x + 3) + ' ' + (y - 3) + 'C' + (x + 4) + ' ' + (y - 1) + ' ' + (x + 1) + ' ' + (y + 2) + ' ' + (x - 4) + ' ' + (y + 4) + 'Z" stroke-width=".6"/></g>';
  }
  function naturalG(x, y, c) {
    return '<g class="mx-acc ' + (c || "") + '"><path d="M' + (x - 3) + ' ' + (y - 13) + 'V' + (y + 4) + 'M' + (x + 3) + ' ' + (y - 4) + 'V' + (y + 13) + '" stroke-width="1.4" fill="none"/>' +
      '<path d="M' + (x - 3) + ' ' + (y - 2) + 'L' + (x + 3) + ' ' + (y - 5) + 'V' + (y - 2) + 'L' + (x - 3) + ' ' + (y + 1) + 'Z M' + (x - 3) + ' ' + (y + 5) + 'L' + (x + 3) + ' ' + (y + 2) + 'V' + (y + 5) + 'L' + (x - 3) + ' ' + (y + 8) + 'Z" stroke="none"/></g>';
  }
  function dsharpG(x, y, c) {
    return '<g class="mx-acc ' + (c || "") + '"><path d="M' + (x - 5) + ' ' + (y - 5) + 'L' + (x + 5) + ' ' + (y + 5) + 'M' + (x + 5) + ' ' + (y - 5) + 'L' + (x - 5) + ' ' + (y + 5) + '" stroke-width="2.2" fill="none"/></g>';
  }
  function accG(a, x, y, c) {
    if (a === 1) return sharpG(x, y, c); if (a === -1) return flatG(x, y, c); if (a === 0) return naturalG(x, y, c);
    if (a === 2) return dsharpG(x, y, c); if (a === -2) return flatG(x - 5, y, c) + flatG(x + 4, y, c); return "";
  }
  function accW(a) { return a === -2 ? 20 : a === 2 ? 13 : 13; }
  function clefG(clef, x, sy) {
    if (clef === "treble") return '<text class="mx-clef" x="' + x + '" y="' + (sy(6) + 4) + '" font-size="88">𝄞</text>';
    if (clef === "bass") return '<text class="mx-clef" x="' + (x + 2) + '" y="' + (sy(6) + 3) + '" font-size="60">𝄢</text>';
    if (clef === "alto" || clef === "tenor") { var c = clef === "alto" ? 4 : 2; return '<text class="mx-clef" x="' + (x + 2) + '" y="' + (sy(c) + 21) + '" font-size="60">𝄡</text>'; }
    return "";
  }
  function restG(d, x, y) { // y = middle line
    if (d === "w") return '<rect x="' + (x - 7) + '" y="' + (y - SP) + '" width="14" height="6"/>';
    if (d === "h") return '<rect x="' + (x - 7) + '" y="' + (y - 6) + '" width="14" height="6"/>';
    if (d === "q") return '<path d="M' + (x - 3) + ' ' + (y - 15) + 'L' + (x + 4) + ' ' + (y - 6) + 'L' + (x - 2) + ' ' + (y + 1) + 'L' + (x + 4) + ' ' + (y + 8) + 'C' + (x - 3) + ' ' + (y + 5) + ' ' + (x - 5) + ' ' + (y + 11) + ' ' + (x) + ' ' + (y + 15) + '" fill="none" stroke-width="2.6" stroke-linejoin="bevel" class="mx-stroke"/>';
    var s = '<circle cx="' + (x - 3) + '" cy="' + (y - 5) + '" r="2.8"/><path d="M' + (x - 3) + ' ' + (y - 3) + 'Q' + (x + 1) + ' ' + (y - 2) + ' ' + (x + 5) + ' ' + (y - 7) + 'L' + (x) + ' ' + (y + 10) + '" fill="none" stroke-width="1.6" class="mx-stroke"/>';
    if (d === "s") s += '<circle cx="' + (x - 4.5) + '" cy="' + (y + 1) + '" r="2.8"/><path d="M' + (x - 4.5) + ' ' + (y + 3) + 'Q' + (x - 1) + ' ' + (y + 4) + ' ' + (x + 3) + ' ' + (y - 1) + '" fill="none" stroke-width="1.6" class="mx-stroke"/>';
    return s;
  }
  var DUR = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };
  var LEVEL = { e: 1, s: 2 };

  /* staff({clef, key, time, items, hideClef, width, minWidth, label})
     item: {p:"C4"|["C4","E4"], d:"q", dot:1, rest:true, b:groupId, tie:true, tup:{n:3,id}, bar:true|"double"|"end",
            cls:"", id:..., showAcc:true (force), hideAcc:true, txt:"label under", above:"text above"} */
  function layout(o) {
    var clef = o.clef || "treble", perc = clef === "perc", top = perc ? 0 : TOPL[clef];
    var X = 12, items = o.items || [];
    var TOP = o.top || 34;
    function sy(step) { return TOP + step * SP / 2; }
    function stepOf(p) { return perc ? 4 : top - dn(p); }
    var parts = { lines: "", body: "", over: "" }, x = X;
    if (!o.hideClef && !perc) { parts.body += clefG(clef, x + 2, sy); x += 46; }
    else if (perc) x += 10; else x += 6;
    var sig = sigMap(o.key);
    if (o.key && o.key.n && !perc) {
      var L = SIGPOS[o.key.t][clef];
      for (var i = 0; i < o.key.n; i++) parts.body += accG(o.key.t === "sharp" ? 1 : -1, x + 8 + i * 14, sy(stepOf(parse(L[i]))), o.keyCls && o.keyCls(i));
      x += o.key.n * 14 + 8;
    }
    if (o.time) {
      var ts = String(o.time).split("/");
      if (ts[0] === "C") parts.body += '<text class="mx-time" x="' + (x + 12) + '" y="' + (sy(4) + 9) + '" text-anchor="middle" font-size="28">C</text>';
      else parts.body += '<text class="mx-time" x="' + (x + 12) + '" y="' + (sy(2) + 9) + '" text-anchor="middle">' + ts[0] + '</text><text class="mx-time" x="' + (x + 12) + '" y="' + (sy(6) + 9) + '" text-anchor="middle">' + ts[1] + '</text>';
      x += 30;
    }
    x += 8;
    var heads = [];   // per item computed
    var barAcc = {};  // accidentals within bar for display logic
    var pos = [];
    items.forEach(function (it, idx) {
      var fx = o.force && o.force[idx] != null ? o.force[idx] : null;
      if (it.bar) {
        x += 4; if (fx != null) x = Math.max(x, fx); pos[idx] = x;
        if (it.bar === "end") parts.body += '<line class="mx-ln" x1="' + (x) + '" x2="' + (x) + '" y1="' + sy(0) + '" y2="' + sy(8) + '"/><rect x="' + (x + 4) + '" y="' + sy(0) + '" width="4" height="' + (SP * 4) + '"/>';
        else if (it.bar === "double") parts.body += '<line class="mx-ln" x1="' + x + '" x2="' + x + '" y1="' + sy(0) + '" y2="' + sy(8) + '"/><line class="mx-ln" x1="' + (x + 4) + '" x2="' + (x + 4) + '" y1="' + sy(0) + '" y2="' + sy(8) + '"/>';
        else if (perc) parts.body += '<line class="mx-ln" x1="' + x + '" x2="' + x + '" y1="' + sy(2) + '" y2="' + sy(6) + '"/>';
        else parts.body += '<line class="mx-ln" x1="' + x + '" x2="' + x + '" y1="' + sy(0) + '" y2="' + sy(8) + '"/>';
        x += 14; barAcc = {}; heads.push(null); return;
      }
      if (it.gap) { pos[idx] = x; x += it.gap; heads.push(null); return; }
      var ps = it.p == null ? [] : [].concat(it.p).map(parse);
      var d = it.d || "w", dur = DUR[d] * (it.dot ? 1.5 : 1);
      // accidentals
      var accs = [];
      ps.forEach(function (p) {
        var expected = barAcc[dn(p)] != null ? barAcc[dn(p)] : sig[p.l];
        var show = it.showAcc || p.n || (!it.hideAcc && p.a !== expected);
        if (show) accs.push(p);
        barAcc[dn(p)] = p.a;
      });
      var accRoom = 0; accs.forEach(function (p, k) { accRoom = Math.max(accRoom, accW(p.a) + (d === "w" ? 4 : 1) + (accs.length > 1 ? k * 6 : 0)); });
      if (fx != null) x = Math.max(x, fx - 6 - accRoom);
      x += accRoom;
      var hx = x + 6; pos[idx] = hx;
      var h = { idx: idx, x: hx, it: it, ps: ps, d: d, steps: ps.map(stepOf), dur: dur };
      heads.push(h);
      accs.forEach(function (p, k) { parts.body += accG(p.a, hx - (d === "w" ? 17 : 14) - (accs.length > 1 ? (k % 2) * 9 : 0), sy(stepOf(p)), it.cls ? "c-" + it.cls : ""); });
      x += (o.spacing || 1) * (22 + 26 * Math.sqrt(dur)) + (it.dot ? 8 : 0) + (it.extra || 0);
    });
    var width = Math.max(o.minWidth || 0, x + 8);
    return { parts: parts, heads: heads, sy: sy, width: width, perc: perc, TOP: TOP, X: X, pos: pos };
  }

  function drawHeads(L, o) {
    var s = "", sy = L.sy, perc = L.perc, heads = L.heads;
    // stem directions: per beam group or per note
    var groups = {};
    heads.forEach(function (h) { if (h && h.it.b != null && !h.it.rest) (groups[h.it.b] = groups[h.it.b] || []).push(h); });
    heads.forEach(function (h) {
      if (!h || h.it.rest) return;
      if (perc) { h.up = true; return; }
      var g = h.it.b != null ? groups[h.it.b] : [h], far = 0;
      g.forEach(function (q) { q.steps.forEach(function (st) { if (Math.abs(st - 4) > Math.abs(far)) far = st - 4; }); });
      h.up = h.it.up != null ? h.it.up : far > 0;
    });
    heads.forEach(function (h) {
      if (!h) return;
      var it = h.it, cls = "mx-note" + (it.cls ? " c-" + it.cls : "") + (it.id != null ? " mx-tap" : "");
      var g = '<g class="' + cls + '"' + (it.id != null ? ' data-id="' + it.id + '"' : "") + '>';
      if (it.id != null) g += '<rect x="' + (h.x - 16) + '" y="' + sy(-6) + '" width="32" height="' + (sy(14) - sy(-6)) + '" fill="transparent" stroke="none"/>';
      if (it.rest) {
        var ry = perc ? sy(4) : sy(it.rs != null ? it.rs : 4);
        g += restG(h.d, h.x, ry);
        if (it.dot) g += '<circle cx="' + (h.x + 10) + '" cy="' + (ry - 4) + '" r="2"/>';
        s += g + "</g>"; return;
      }
      var steps = h.steps, minS = Math.min.apply(null, steps), maxS = Math.max.apply(null, steps);
      // ledger lines
      if (!perc) {
        for (var k = -2; k >= minS; k -= 2) g += '<line class="mx-ln" x1="' + (h.x - 11) + '" x2="' + (h.x + 11) + '" y1="' + sy(k) + '" y2="' + sy(k) + '"/>';
        for (k = 10; k <= maxS; k += 2) g += '<line class="mx-ln" x1="' + (h.x - 11) + '" x2="' + (h.x + 11) + '" y1="' + sy(k) + '" y2="' + sy(k) + '"/>';
      }
      var sorted = steps.slice().sort(function (a, b) { return b - a; });
      sorted.forEach(function (st, k) {
        var off = 0; // seconds in chords: shift
        if (k > 0 && sorted[k - 1] - st === 1 && !sorted._sh) { off = h.up ? 13 : -13; sorted._sh = 1; } else sorted._sh = 0;
        var y = sy(st), hx = h.x + off, hollow = h.d === "w" || h.d === "h";
        g += '<ellipse cx="' + hx + '" cy="' + y + '" rx="' + (h.d === "w" ? 8.2 : 6.8) + '" ry="5" transform="rotate(-20 ' + hx + ' ' + y + ')" class="' + (hollow ? "mx-hollow" : "mx-fill") + '"/>';
        if (it.dot) g += '<circle cx="' + (h.x + 13) + '" cy="' + (st % 2 === 0 ? y - SP / 2 : y) + '" r="2.1"/>';
      });
      if (h.d !== "w") {
        var sx = h.up ? h.x + 6 : h.x - 6;
        h.sx = sx;
        h.y0 = h.up ? sy(maxS) : sy(minS);
        h.yEnd = h.up ? sy(minS) - 34 : sy(maxS) + 34;
        if (!perc && h.up && minS > 10) h.yEnd = Math.min(h.yEnd, sy(4));
        if (!perc && !h.up && maxS < -2) h.yEnd = Math.max(h.yEnd, sy(4));
      }
      h.g = g; h.close = "</g>";
    });
    // beams
    Object.keys(groups).forEach(function (gid) {
      var g = groups[gid]; if (g.length < 2) return;
      var up = g[0].up, ext = up ? Math.min.apply(null, g.map(function (h) { return h.yEnd; })) : Math.max.apply(null, g.map(function (h) { return h.yEnd; }));
      g.forEach(function (h) { h.yEnd = ext; h.beamed = true; });
      var first = g[0], last = g[g.length - 1], th = 5, dirY = up ? 1 : -1;
      s += '<path class="mx-beam" d="M' + first.sx + ' ' + ext + 'L' + last.sx + ' ' + ext + 'L' + last.sx + ' ' + (ext + dirY * th) + 'L' + first.sx + ' ' + (ext + dirY * th) + 'Z"/>';
      // second level
      var y2 = ext + dirY * 9;
      for (var i = 0; i < g.length; i++) {
        var lv = LEVEL[g[i].d] || 0; if (lv < 2) continue;
        var nx = g[i + 1] && (LEVEL[g[i + 1].d] || 0) >= 2, pv = g[i - 1] && (LEVEL[g[i - 1].d] || 0) >= 2;
        if (nx) s += '<path class="mx-beam" d="M' + g[i].sx + ' ' + y2 + 'L' + g[i + 1].sx + ' ' + y2 + 'v' + (dirY * th) + 'L' + g[i].sx + ' ' + (y2 + dirY * th) + 'Z"/>';
        else if (!pv) { var bx = i === g.length - 1 ? g[i].sx - 10 : g[i].sx + 10, a = Math.min(bx, g[i].sx), b = Math.max(bx, g[i].sx); s += '<path class="mx-beam" d="M' + a + ' ' + y2 + 'L' + b + ' ' + y2 + 'v' + (dirY * th) + 'L' + a + ' ' + (y2 + dirY * th) + 'Z"/>'; }
      }
    });
    // stems + flags, close groups
    heads.forEach(function (h) {
      if (!h || h.it.rest || !h.g) return;
      var g = h.g;
      if (h.d !== "w") {
        g += '<line class="mx-stem" x1="' + h.sx + '" x2="' + h.sx + '" y1="' + h.y0 + '" y2="' + h.yEnd + '"/>';
        var lv = LEVEL[h.d] || 0;
        if (lv && !h.beamed) for (var f = 0; f < lv; f++) {
          var fy = h.yEnd + (h.up ? f * 9 : -f * 9);
          g += h.up ? '<path class="mx-flag" d="M' + h.sx + ' ' + fy + 'c2 9 13 12 9 25c3-11-4-15-9-17z"/>' : '<path class="mx-flag" d="M' + h.sx + ' ' + fy + 'c2-9 13-12 9-25c3 11-4 15-9 17z"/>';
        }
      }
      if (h.it.txt) g += '<text class="mx-txt" x="' + h.x + '" y="' + (L.sy(8) + 34 + (h.it.txtDy || 0)) + '" text-anchor="middle">' + h.it.txt + '</text>';
      if (h.it.above) g += '<text class="mx-txt" x="' + h.x + '" y="' + (L.sy(-4) - 4) + '" text-anchor="middle">' + h.it.above + '</text>';
      s += g + h.close;
    });
    heads.forEach(function (h) { if (h && h.it.rest && h.it.txt) s += '<text class="mx-txt" x="' + h.x + '" y="' + (L.sy(8) + 34) + '" text-anchor="middle">' + h.it.txt + '</text>'; });
    // ties
    heads.forEach(function (h, i) {
      if (!h || !h.it.tie) return;
      var n = null; for (var j = i + 1; j < heads.length; j++) if (heads[j]) { n = heads[j]; break; }
      if (!n) return;
      h.steps.forEach(function (st) {
        var y = sy(st) + (h.up ? 9 : -9), c = h.up ? 9 : -9;
        s += '<path class="mx-tie" d="M' + (h.x + 6) + ' ' + y + 'Q' + ((h.x + n.x) / 2) + ' ' + (y + c) + ' ' + (n.x - 6) + ' ' + y + '"/>';
      });
    });
    // tuplets
    var tups = {};
    heads.forEach(function (h) { if (h && h.it.tup) (tups[h.it.tup.id] = tups[h.it.tup.id] || { n: h.it.tup.n, hs: [] }).hs.push(h); });
    Object.keys(tups).forEach(function (id) {
      var t = tups[id], a = t.hs[0], b = t.hs[t.hs.length - 1], up = a.up !== false;
      var y = up ? Math.min.apply(null, t.hs.map(function (h) { return h.yEnd != null ? h.yEnd : sy(Math.min.apply(null, h.steps)); })) - 10 : Math.max.apply(null, t.hs.map(function (h) { return h.yEnd != null ? h.yEnd : sy(8); })) + 20;
      if (!perc && up) y = Math.min(y, sy(-2));
      s += '<text class="mx-tup" x="' + ((a.x + b.x) / 2 + 3) + '" y="' + y + '" text-anchor="middle">' + t.n + '</text>';
      if (!t.hs.every(function (h) { return h.beamed; })) s += '<path class="mx-tie" d="M' + (a.x - 4) + ' ' + (y + 4) + 'v-6h' + ((b.x - a.x) / 2 - 6) + 'M' + ((a.x + b.x) / 2 + 14) + ' ' + (y - 2) + 'H' + (b.x + 10) + 'v6"/>';
    });
    return s;
  }

  function lines(L, x1, x2) {
    if (L.perc) return '<line class="mx-ln" x1="' + x1 + '" x2="' + x2 + '" y1="' + L.sy(4) + '" y2="' + L.sy(4) + '"/>';
    var s = ""; for (var i = 0; i < 5; i++) s += '<line class="mx-ln" x1="' + x1 + '" x2="' + x2 + '" y1="' + L.sy(i * 2) + '" y2="' + L.sy(i * 2) + '"/>'; return s;
  }

  function staff(o) {
    var L = layout(o), body = L.parts.body + drawHeads(L, o);
    var w = L.width, h = o.height || (L.TOP + SP * 4 + (o.low || 34) + 4);
    if (o.items && o.items.some(function (it) { return it.txt; })) h = Math.max(h, L.sy(8) + 44);
    var y0 = o.y0 != null ? o.y0 : 0;
    if (L.perc) { y0 = L.sy(4) - 52; h = L.sy(4) + 34; }
    var lineEnd = o.noEndLine ? w - 4 : w - 4;
    var svg = lines(L, L.X, lineEnd) + (o.noEndLine || L.perc ? "" : '<line class="mx-ln" x1="' + lineEnd + '" x2="' + lineEnd + '" y1="' + L.sy(0) + '" y2="' + L.sy(8) + '"/>') + body;
    return { svg: svg, w: w, h: h, y0: y0, heads: L.heads };
  }
  function wrap(r, label, cls) {
    return '<svg class="mx ' + (cls || "") + '" viewBox="0 ' + r.y0 + ' ' + r.w + ' ' + (r.h - r.y0) + '" style="max-width:' + Math.round(Math.max(r.w * 1.3, Math.min(r.w * 1.9, 330))) + 'px" role="img" aria-label="' + (label || "music") + '">' + r.svg + '</svg>';
  }
  function staffSVG(o) { return wrap(staff(o), o.label, o.cls); }

  /* grand staff: treble items and bass items aligned item by item (same length arrays). */
  function grand(o) {
    var t = o.treble, b = o.bass, n = Math.max(t.length, b.length), force = null, a, c;
    var T2 = 34 + SP * 4 + 52;
    for (var k = 0; k < 4; k++) {
      a = layout({ clef: "treble", key: o.key, time: o.time, items: t, top: 34, spacing: o.spacing, force: force });
      c = layout({ clef: "bass", key: o.key, time: o.time, items: b, top: T2, spacing: o.spacing, force: force });
      var nf = [], diff = false;
      for (var i = 0; i < n; i++) { var p = a.pos[i], q = c.pos[i]; nf[i] = Math.max(p || 0, q || 0); if (p != null && q != null && Math.abs(p - q) > 0.5) diff = true; }
      force = nf; if (!diff) break;
    }
    var w = Math.max(a.width, c.width, o.minWidth || 0);
    var body = lines(a, a.X, w - 4) + lines(c, c.X, w - 4) + a.parts.body + c.parts.body + drawHeads(a, o) + drawHeads(c, o);
    body += '<line class="mx-ln" x1="' + a.X + '" x2="' + a.X + '" y1="' + a.sy(0) + '" y2="' + c.sy(8) + '"/><line class="mx-ln" x1="' + (w - 4) + '" x2="' + (w - 4) + '" y1="' + a.sy(0) + '" y2="' + c.sy(8) + '"/>';
    var h = c.sy(8) + 44;
    if (o.labels) o.labels.forEach(function (l) { if (l && a.pos[l.i] != null) body += '<text class="mx-txt" x="' + a.pos[l.i] + '" y="' + (c.sy(8) + 36) + '" text-anchor="middle">' + l.t + '</text>'; });
    if (o.above) o.above.forEach(function (l) { if (l && a.pos[l.i] != null) body += '<text class="mx-txt" x="' + a.pos[l.i] + '" y="' + 16 + '" text-anchor="middle">' + l.t + '</text>'; });
    return '<svg class="mx ' + (o.cls || "") + '" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + Math.round(w * 1.25) + 'px" role="img" aria-label="' + (o.label || "piano music") + '">' + body + '</svg>';
  }

  /* ---------- sound ---------- */
  var AC = null;
  function ctx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } return AC; }
  function tone(m, t, len, vol) {
    var c = ctx(); if (!c) return;
    var f = 440 * Math.pow(2, (m - 69) / 12), o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o1.type = "triangle"; o2.type = "sine"; o1.frequency.value = f; o2.frequency.value = f * 2;
    var g2 = c.createGain(); g2.gain.value = 0.15;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.22, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(c.destination);
    o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
  }
  // play([pitch | [chord] | {p, d(beats)}], {bpm})
  function play(seq, opt) {
    var c = ctx(); if (!c) return; opt = opt || {};
    var beat = 60 / (opt.bpm || 100), t = c.currentTime + 0.06;
    seq.forEach(function (x) {
      var ev = x && x.p !== undefined ? x : { p: x, d: opt.d || 1 };
      var dur = (ev.d || 1) * beat;
      if (ev.p != null && !ev.rest) [].concat(ev.p).forEach(function (p) { tone(midi(parse(p)), t, Math.max(0.25, dur * 1.1), 0.22 / Math.sqrt([].concat(ev.p).length)); });
      t += dur;
    });
  }
  function chord(ps, len) { play([{ p: ps, d: len || 2 }]); }

  window.Music = {
    parse: parse, P: P, dn: dn, fromDn: fromDn, midi: midi, name: name, code: code, same: same, pretty: pretty, LET: LET,
    sigMap: sigMap, keyOf: keyOf, keyTonic: keyTonic, keyLabel: keyLabel, sigText: sigText, keys: keys,
    MAJ_SH: MAJ_SH, MAJ_FL: MAJ_FL, MIN_SH: MIN_SH, MIN_FL: MIN_FL, SH: SH, FL: FL,
    scale: scale, interval: interval, intervalName: intervalName, transpose: transpose, QNAME: QNAME, ORD: ORD,
    staff: staffSVG, staffRaw: staff, grand: grand, accG: accG, play: play, chord: chord, DUR: DUR
  };
})();
