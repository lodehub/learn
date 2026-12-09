/* Grade 5: rhythm. A tiny rhythm language, a checker for "does this bar fit this time signature",
   and generators: time signature types, which time signature fits, tuplets, rests, simple <-> compound.
   Rhythm language: q e s h w = notes, add "." for dotted, "r" before for a rest, "~" after to tie,
   "( ... )" beams a group, "3( )" triplet, "2( )" duplet, "5:4( )" five in the time of four, "|" barline. */
(function () {
  "use strict";
  var M = Music, P = Page, U = G5.u;
  var D = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };

  function parse(str) {
    var re = /(\d+(?::\d+)?)?\(|\)|\|\|?|r?[whqes]\.?~?/g, m, ev = [], beam = null, tup = null, bid = 0, tid = 0;
    while ((m = re.exec(str))) {
      var t = m[0];
      if (t.slice(-1) === "(") {
        beam = "b" + (bid++);
        if (m[1]) { var r = m[1].split(":"), n = +r[0], of = r[1] ? +r[1] : n === 3 ? 2 : n === 2 ? 3 : n === 6 ? 4 : n - 1; tup = { n: n, of: of, id: "t" + (tid++) }; }
        continue;
      }
      if (t === ")") { beam = null; tup = null; continue; }
      if (t[0] === "|") { ev.push({ bar: t === "||" ? "end" : true }); continue; }
      var rest = t[0] === "r", c = rest ? t[1] : t[0], dot = t.indexOf(".") >= 0, tie = t.indexOf("~") >= 0;
      var len = D[c] * (dot ? 1.5 : 1) * (tup ? tup.of / tup.n : 1);
      ev.push({ d: c, dot: dot, rest: rest, tie: tie, b: rest ? null : beam, tup: tup, len: len, inBeam: !!beam });
    }
    // single-note beam groups are not beams
    var cnt = {}; ev.forEach(function (e) { if (e.b) cnt[e.b] = (cnt[e.b] || 0) + 1; });
    ev.forEach(function (e) { if (e.b && cnt[e.b] < 2) e.b = null; });
    return ev;
  }
  function items(ev, pitches) {
    var k = 0;
    return ev.map(function (e) {
      if (e.bar) return { bar: e.bar };
      var it = { d: e.d, dot: e.dot, rest: e.rest, tie: e.tie, b: e.b, tup: e.tup ? { n: e.tup.n, id: e.tup.id } : null };
      if (!e.rest) it.p = pitches ? pitches[k++ % pitches.length] : "B4";
      return it;
    });
  }
  function svg(str, time, o) {
    o = o || {};
    return M.staff({ clef: o.clef || "perc", time: time, items: items(parse(str), o.pitches), minWidth: o.minWidth || 200, cls: o.cls });
  }
  function seq(str, bpm) { return parse(str).filter(function (e) { return !e.bar; }).map(function (e) { return { p: e.rest ? null : "B4", d: e.len }; }); }

  /* ---------- meters ---------- */
  var MET = {
    "2/4": { beat: 1, n: 2, kind: "simple duple" }, "3/4": { beat: 1, n: 3, kind: "simple triple" }, "4/4": { beat: 1, n: 4, kind: "simple quadruple" },
    "2/2": { beat: 2, n: 2, kind: "simple duple" }, "3/2": { beat: 2, n: 3, kind: "simple triple" }, "4/2": { beat: 2, n: 4, kind: "simple quadruple" },
    "3/8": { beat: 0.5, n: 3, kind: "simple triple" },
    "6/8": { beat: 1.5, n: 2, kind: "compound duple", comp: 1 }, "9/8": { beat: 1.5, n: 3, kind: "compound triple", comp: 1 }, "12/8": { beat: 1.5, n: 4, kind: "compound quadruple", comp: 1 },
    "6/4": { beat: 3, n: 2, kind: "compound duple", comp: 1 }, "9/4": { beat: 3, n: 3, kind: "compound triple", comp: 1 },
    "6/16": { beat: 0.75, n: 2, kind: "compound duple", comp: 1 }, "12/16": { beat: 0.75, n: 4, kind: "compound quadruple", comp: 1 },
    "5/8": { irr: [[1, 1.5], [1.5, 1]], kind: "irregular" }, "7/8": { irr: [[1, 1, 1.5], [1, 1.5, 1], [1.5, 1, 1]], kind: "irregular" },
    "5/4": { beat: 1, n: 5, kind: "irregular" }, "7/4": { beat: 1, n: 7, kind: "irregular" }
  };
  function total(ts) { var a = ts.split("/"); return +a[0] * 4 / +a[1]; }
  function boundsOf(ts) {
    var m = MET[ts];
    if (m.irr) return m.irr.map(function (g) { var b = [0], x = 0; g.forEach(function (v) { x += v; b.push(x); }); return b; });
    var b = []; for (var i = 0; i <= m.n; i++) b.push(i * m.beat); return [b];
  }
  // does this rhythm fit the time signature, beamed and grouped correctly?
  function fits(ev, ts) {
    var m = MET[ts], x = 0, notes = [];
    ev.forEach(function (e) { if (e.bar) return; notes.push({ s: x, e: x + e.len, ev: e }); x += e.len; });
    if (Math.abs(x - total(ts)) > 1e-6) return false;
    if (ev.some(function (e) { return e.tup && ((e.tup.n === 3 && m.comp) || (e.tup.n === 2 && !m.comp)); })) return false;
    if (m.comp && ev.some(function (e) { return !e.dot && !e.tup && D[e.d] > m.beat + 1e-9; })) return false;
    return boundsOf(ts).some(function (B) {
      function inside(s, e) { for (var i = 0; i < B.length - 1; i++) if (s >= B[i] - 1e-9 && e <= B[i + 1] + 1e-9) return true; return false; }
      function onB(v) { return B.some(function (b) { return Math.abs(b - v) < 1e-9; }); }
      var groups = {};
      notes.forEach(function (n) { if (n.ev.b) { var g = groups[n.ev.b] = groups[n.ev.b] || { s: n.s, e: n.e }; g.e = n.e; } });
      for (var k in groups) if (!inside(groups[k].s, groups[k].e)) return false;
      // beams must not stop part-way through a beat when they could continue (no two beam groups in one beat... allowed); skip
      for (var i = 0; i < notes.length; i++) {
        var n = notes[i];
        if (!inside(n.s, n.e) && !(onB(n.s) && onB(n.e))) return false;
        // a long note starting off the beat
        if (!n.ev.b && !inside(n.s, n.e)) continue;
      }
      // simple quadruple: nothing across the middle of the bar unless it starts on beat 1
      if (m.n === 4 && !m.comp) { var mid = 2 * m.beat; if (notes.some(function (n) { return n.s < mid - 1e-9 && n.e > mid + 1e-9 && n.s > 1e-9; })) return false; }
      // eighth beats in compound time are beamed in threes, so a beat of unbeamed eighths is wrong
      if (m.comp && m.beat === 1.5) {
        var b = boundsOf(ts)[0];
        for (var j = 0; j < b.length - 1; j++) {
          var inBeat = notes.filter(function (n) { return n.s >= b[j] - 1e-9 && n.e <= b[j + 1] + 1e-9 && !n.ev.rest; });
          if (inBeat.filter(function (n) { return n.ev.d === "e" || n.ev.d === "s"; }).length >= 2 && inBeat.some(function (n) { return (n.ev.d === "e" || n.ev.d === "s") && !n.ev.b; })) return false;
        }
      }
      return true;
    });
  }

  var BEATS = {
    1: ["q", "q", "(e e)", "(e e)", "(e. s)", "(s s s s)", "(e s s)", "(s s e)", "3(e e e)"],
    2: ["h", "q q", "(e e e e)", "q. e", "(e e) q", "q (e e)"],
    1.5: ["q.", "q.", "q e", "(e e e)", "(e e e)", "(e. s e)", "(s s s s s s)", "(e s s e)", "2(e e)"],
    3: ["h.", "h q", "q q q", "q h", "q. e q"]
  };
  function barFor(ts) {
    var m = MET[ts];
    if (m.irr) {
      var g = P.pick(m.irr);
      return g.map(function (v) { return v === 1 ? P.pick(["(e e)", "(e e)", "q", "(s s e)"]) : P.pick(["(e e e)", "(e e e)", "q.", "(e e e)", "(q e)"]); }).join(" ");
    }
    var out = [];
    for (var i = 0; i < m.n; i++) {
      // whole-bar or two-beat long notes now and then
      if (!m.comp && m.beat === 1 && i === 0 && m.n >= 2 && Math.random() < 0.15) { out.push("h"); i++; continue; }
      if (m.comp && m.beat === 1.5 && i < m.n - 1 && Math.random() < 0.1) { out.push("h."); i++; continue; }
      out.push(P.pick(BEATS[m.beat]));
    }
    return out.join(" ");
  }

  function whichTime() {
    var pool = ["2/4", "3/4", "4/4", "3/2", "2/2", "6/8", "9/8", "12/8", "6/4", "5/8", "7/8", "9/4", "4/2"];
    for (var tries = 0; tries < 40; tries++) {
      var ts = P.pick(pool), str = barFor(ts), ev = parse(str);
      if (!fits(ev, ts)) continue;
      var same = Object.keys(MET).filter(function (k) { return k !== ts && Math.abs(total(k) - total(ts)) < 1e-9; });
      if (same.some(function (k) { return fits(ev, k); })) continue;
      var diff = Object.keys(MET).filter(function (k) { return Math.abs(total(k) - total(ts)) > 1e-9 && !MET[k].irr === !MET[ts].irr; });
      var opts = [ts].concat(P.shuffle(same).slice(0, 2)); P.shuffle(diff).forEach(function (k) { if (opts.length < 4) opts.push(k); });
      var m = MET[ts];
      return { id: "wt" + ts + str, html: '<p class="q">Which time signature fits this bar?</p>' + svg(str, null) ,
        opts: P.shuffle(opts).map(fr), ans: fr(ts), play: function () { M.play(seq(str), { bpm: 90 }); },
        why: "<b>" + ts + "</b> (" + m.kind + "). Add up the notes first: this bar is " + words(total(ts)) + ". Then look at the beaming: " + groupingTip(ts),
        hint: "First add up the notes (count in crotchets/quarter notes). If two answers still fit, look at how the notes are beamed: a new beamed group means a new beat." };
    }
    return whichTime();
  }
  function fr(ts) { var a = ts.split("/"); return '<span style="display:inline-block;line-height:1;font:700 20px Georgia,serif;vertical-align:middle">' + a[0] + '<br>' + a[1] + '</span>'; }
  function words(q) { return q === 1 ? "1 crotchet" : (Math.round(q * 2) % 2 ? (q * 2) + " quavers" : q + " crotchets") + " long"; }
  function groupingTip(ts) {
    var m = MET[ts];
    if (m.irr) return "the groups of 2 and 3 quavers show an irregular time.";
    if (m.comp) return "the beats are dotted (" + (m.beat === 1.5 ? "dotted crotchets: quavers beamed in threes" : "dotted minims") + "), so it's compound time.";
    return "the beats are undotted (" + (m.beat === 1 ? "crotchets" : m.beat === 2 ? "minims" : "quavers") + "), so it's simple time.";
  }

  function classify() {
    var ts = P.pick(Object.keys(MET).filter(function (k) { return k !== "6/16" && k !== "12/16"; })), m = MET[ts];
    var all = ["simple duple", "simple triple", "simple quadruple", "compound duple", "compound triple", "compound quadruple", "irregular"];
    return { id: "cl" + ts, html: '<p class="q">Describe this time signature</p><div class="center" style="font:700 44px/1 Georgia,serif;margin:8px 0">' + ts.replace("/", "<br>") + "</div>",
      opts: P.opts(m.kind, all.filter(function (x) { return x !== m.kind; })), ans: m.kind,
      why: explainTs(ts), hint: "Top number 2, 3 or 4 = simple. 6, 9 or 12 = compound (divide by 3 for the beats). Anything else (5, 7…) = irregular." };
  }
  function explainTs(ts) {
    var m = MET[ts], a = ts.split("/");
    if (m.kind === "irregular") return "<b>" + ts + "</b>: " + a[0] + " isn't 2, 3, 4, 6, 9 or 12, so it's <b>irregular</b>: just count " + a[0] + " " + unit(a[1]) + "s.";
    if (m.comp) return "<b>" + ts + "</b>: top number " + a[0] + " ÷ 3 = " + (a[0] / 3) + " dotted beats, so <b>" + m.kind + "</b>.";
    return "<b>" + ts + "</b>: " + a[0] + " " + unit(a[1]) + " beats, so <b>" + m.kind + "</b>.";
  }
  function unit(b) { return { 2: "minim", 4: "crotchet", 8: "quaver", 16: "semiquaver" }[b]; }

  function tuplet() {
    var c = P.pick([
      { str: "5:4(s s s s s)", ts: "2/4", n: 5, of: 4, v: "semiquavers", sp: "a crotchet beat", rest: "q" },
      { str: "6:4(s s s s s s)", ts: "2/4", n: 6, of: 4, v: "semiquavers", sp: "a crotchet beat", rest: "q" },
      { str: "3(e e e)", ts: "2/4", n: 3, of: 2, v: "quavers", sp: "a crotchet beat", rest: "q" },
      { str: "2(e e)", ts: "6/8", n: 2, of: 3, v: "quavers", sp: "a dotted crotchet beat", rest: "q." },
      { str: "4:3(e e e e)", ts: "6/8", n: 4, of: 3, v: "quavers", sp: "a dotted crotchet beat", rest: "q." },
      { str: "7:4(s s s s s s s)", ts: "2/4", n: 7, of: 4, v: "semiquavers", sp: "a crotchet beat", rest: "q" },
      { str: "5:4(e e e e e)", ts: "2/4", n: 5, of: 4, v: "quavers", sp: "the whole bar (a minim)", rest: null },
      { str: "3(q q q)", ts: "2/4", n: 3, of: 2, v: "crotchets", sp: "a minim", rest: null }
    ]);
    var str = c.fix || c.str, full = c.rest ? str + " " + c.rest : str;
    var opts = P.opts(String(c.of), [String(c.n - 1), String(c.n + 1), String(c.of + 1), String(c.of - 1), String(c.of * 2)].filter(function (x) { return +x > 0 && x !== String(c.of); }));
    return { id: "tu" + str, html: '<p class="q">The ' + c.n + ' ' + c.v + ' marked "' + c.n + '" fill ' + c.sp + '. They are ' + c.n + ' notes in the time of how many?</p>' + svg(full, c.ts),
      opts: opts, ans: String(c.of), play: function () { M.play(seq(full), { bpm: 70 }); },
      why: "Ask: how many ordinary " + c.v + " fit in " + c.sp + "? <b>" + c.of + "</b>. So it's " + c.n + " in the time of " + c.of + ".",
      hint: "Work out how many normal " + c.v + " would fill that space." };
  }

  var RESTS = [
    ["4/4", "q re h", 0, "the bar is only 3½ beats: the rest should be a crotchet."],
    ["4/4", "q rh q", 0, "a minim rest mustn't start on beat 2: it hides the middle of the bar. Use two crotchet rests."],
    ["4/4", "h rq rq", 1, "each rest fills one whole beat."],
    ["4/4", "q rq h", 1, "one rest for one beat."],
    ["4/4", "h rh", 1, "a minim rest on beat 3 (a strong beat) is fine."],
    ["4/4", "rw", 1, "a whole bar's rest is always a semibreve rest, in any time signature."],
    ["3/4", "rw", 1, "a whole bar's rest is a semibreve rest, even in 3/4."],
    ["3/4", "rh.", 0, "a whole bar's rest is always the semibreve rest, not a dotted minim rest."],
    ["3/4", "q rq. e", 0, "dotted rests aren't used for a beat or more in simple time. Write a crotchet rest then a quaver rest."],
    ["3/4", "q rq re e", 1, "crotchet rest for beat 2, then the quaver rest starts beat 3."],
    ["2/4", "s rs re q", 1, "inside a beat, build the rests up from small to large: semiquaver rest, then quaver rest."],
    ["2/4", "s re rs q", 0, "inside a beat the rests go from small to large: semiquaver rest first, then quaver rest."],
    ["6/8", "q. rq.", 1, "a dotted crotchet rest fills one whole beat in compound time."],
    ["6/8", "e rq rq e", 0, "the second crotchet rest crosses into beat 2. Write it as a quaver rest, then a quaver rest to start beat 2."],
    ["6/8", "e rq re (e e)", 1, "beat 1 is a quaver + crotchet rest, beat 2 starts with a quaver rest."],
    ["6/8", "q e rq.", 1, "a dotted crotchet rest fills beat 2."],
    ["6/8", "rq e q.", 1, "a crotchet rest then a quaver fill beat 1 neatly."],
    ["9/8", "q. rh. ", 0, "a dotted minim rest crosses two beats starting on a weak beat; use two dotted crotchet rests."],
    ["9/8", "q. rq. rq.", 1, "one dotted crotchet rest per beat."],
    ["2/4", "e re rq", 1, "the quaver rest finishes beat 1, then a crotchet rest for beat 2."],
    ["2/4", "e rq. ", 0, "in simple time, don't use a dotted rest that crosses a beat: write a quaver rest then a crotchet rest."]
  ];
  function rests() {
    var r = P.pick(RESTS), ok = r[2] === 1;
    return { id: "re" + r[0] + r[1], html: '<p class="q">Are the rests in this bar written correctly?</p>' + svg(r[1], r[0]),
      opts: ["Correct", "Not correct"], ans: ok ? "Correct" : "Not correct",
      why: (ok ? "Correct: " : "Not correct: ") + r[3], hint: "Check the bar adds up, then check each rest fits inside its beat, small to large, and that a whole-bar rest is a semibreve rest." };
  }

  // simple -> compound and back
  function convert() {
    var simple = P.pick(["2/4", "3/4", "4/4"]), m = MET[simple], beatsS = [], beatsC = [], wrongA = [], wrongB = [];
    var map = [["q", "q.", "q"], ["(e e)", "2(e e)", "(e e)"], ["3(e e e)", "(e e e)", "3(e e e)"], ["(e e)", "2(e e)", "(e e e)"]];
    for (var i = 0; i < m.n; i++) { var x = P.pick(map); beatsS.push(x[0]); beatsC.push(x[1]); wrongA.push(x[2] === "(e e e)" ? "(e e)" : x[2]); }
    if (beatsS.every(function (b) { return b === "q"; })) { beatsS[1] = "(e e)"; beatsC[1] = "2(e e)"; wrongA[1] = "(e e)"; }
    var comp = { "2/4": "6/8", "3/4": "9/8", "4/4": "12/8" }[simple], wrongTs = { "2/4": "3/8", "3/4": "6/8", "4/4": "6/8" }[simple];
    var dir = Math.random() < 0.5;
    var S = beatsS.join(" "), C = beatsC.join(" ");
    var right = dir ? svg(C, comp) : svg(S, simple);
    var w1 = dir ? svg(wrongA.join(" "), comp) : svg(beatsS.map(function (b) { return b === "3(e e e)" ? "(e e e)" : b; }).join(" "), simple);
    var w2 = dir ? svg(C, wrongTs) : svg(S, comp);
    if (w1 === right) w1 = dir ? svg(beatsC.map(function (b) { return b === "q." ? "q" : b; }).join(" "), comp) : svg(C, simple);
    return { id: "cv" + S + dir, html: '<p class="q">Which bar is this rhythm rewritten in <b>' + (dir ? "compound" : "simple") + ' time</b>, sounding exactly the same?</p>' + (dir ? svg(S, simple) : svg(C, comp)),
      opts: P.shuffle([right, w1, w2]), ans: right, one: true, play: function () { M.play(seq(S), { bpm: 80 }); },
      why: (dir ? "Each crotchet beat becomes a dotted crotchet beat, so " + simple + " → <b>" + comp + "</b>. Beats split in two need a <b>duplet</b> (2); triplets lose their 3." :
        "Each dotted crotchet beat becomes a crotchet beat, so " + comp + " → <b>" + simple + "</b>. Duplets lose their 2; beats split in three need a <b>triplet</b> (3)."),
      hint: dir ? "Same number of beats, but each beat becomes dotted. What happens to a beat split in two?" : "Same number of beats, each beat loses its dot. What happens to a beat split in three?" };
  }

  // grouping: which bar is beamed correctly?
  var GROUP = [
    ["4/4", "(e e e e) (e e e e)", ["(e e e e e e e e)", "(e e) (e e e e) (e e)"]],
    ["4/4", "q (e e) (e e) q", ["q (e e e e) q", "q e (e e) e q"]],
    ["4/4", "q q~ q q", ["q h q"]],
    ["3/4", "(e e) (e e) (e e)", ["(e e e) (e e e)", "(e e e e) (e e)"]],
    ["6/8", "(e e e) (e e e)", ["(e e) (e e) (e e)", "(e e e e e e)"]],
    ["9/8", "q. (e e e) q e", ["q. (e e) (e q e)", "q. e (e e q) e"]],
    ["2/4", "(e. s) (s s s s)", ["(e. s s s s s)", "e. (s s s s s)"]],
    ["12/8", "q. q e (e e e) q.", ["q. q (e e e e) q.", "q. q e e e e q."]],
    ["3/2", "h q (e e) (e e e e)", ["h q (e e e e e e)", "h q (e e e) (e e e)"]],
    ["2/2", "q q~ q q", ["q h q"]]
  ];
  function grouping() {
    var g = P.pick(GROUP), opts = [g[1]].concat(g[2]).map(function (s) { return svg(s, g[0]); });
    var right = opts[0];
    return { id: "gr" + g[1], html: '<p class="q">Which bar is grouped correctly in <b>' + g[0] + '</b>?</p>', opts: P.shuffle(opts), ans: right, one: true,
      why: "The correct bar makes every beat easy to see: a new beamed group starts each beat, long notes start on the beat, and ties show where a new beat begins. In " + g[0] + ", " + groupingTip(g[0]),
      hint: "Mark where each beat starts. Then look for a beam or a long note that hides one of those places." };
  }

  G5.rhythm = {
    parse: parse, svg: svg, fits: fits, seq: seq,
    modes: [
      { id: "ts", label: "Describe time signatures", gens: [classify] },
      { id: "fit", label: "Which time signature?", gens: [whichTime] },
      { id: "tup", label: "Tuplets", gens: [tuplet] },
      { id: "grp", label: "Grouping", gens: [grouping] },
      { id: "rest", label: "Rests", gens: [rests] },
      { id: "cv", label: "Simple ↔ compound", gens: [convert] },
      { id: "mix", label: "Mix", gens: [classify, whichTime, whichTime, tuplet, grouping, rests, convert] }
    ],
    exam: [whichTime, whichTime, grouping, rests, convert, tuplet]
  };
})();
