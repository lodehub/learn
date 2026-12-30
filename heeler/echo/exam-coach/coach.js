/* Echo exam coach. Opens straight into today's cards; saves after every tap; spaced review.
   Saved on this device under KEY. Item ids: i idea read, r recall, w word, t one true/false statement, s single best answer. */
(function () {
  'use strict';
  var KEY = 'heeler:echo:exam-coach:state', GAP = [1, 3, 7, 16, 35, 70];
  var E = window.ECHO, PLAN = window.ECHO_PLAN, PICS = window.ECHO_PICS, T = {}, ORDER = [], WEEK = {};
  E.forEach(function (t) { T[t.id] = t; });
  PLAN.forEach(function (w, n) { w.t.forEach(function (id) { ORDER.push(id); WEEK[id] = n + 1; }); });
  var app = document.getElementById('app'), top = document.getElementById('top'), clock = null;

  function $(s) { return app.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day() { var d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /* ---------- saved state ---------- */
  function fresh() { return { v: 1, start: day(), seen: {}, it: {}, run: null, test: null, mock: null, log: {}, best: {} }; }
  function valid(s) { return s && s.v === 1 && s.seen && s.it && s.log; }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!valid(S)) S = fresh();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- items ---------- */
  function parse(id) { var a = id.slice(2).split('.'); return { k: id[0], t: T[a[0]], a: +a[1], b: +a[2] }; }
  function read(tid) { return T[tid].ideas.filter(function (x, n) { return S.seen[tid + '.' + n]; }).length; }
  function done(tid) { return read(tid) === T[tid].ideas.length; }
  function wordsOf(t) { return t.words.map(function (x, n) { return 'w:' + t.id + '.' + n; }); }
  function questionsOf(t) {
    var out = [];
    t.tf.forEach(function (q, b) { q.i.forEach(function (x, n) { out.push('t:' + t.id + '.' + b + '.' + n); }); });
    t.sba.forEach(function (q, n) { out.splice(3 + n * 4, 0, 's:' + t.id + '.' + n); });
    return out;
  }
  function nextIdeas(n) {
    var out = [];
    ORDER.forEach(function (tid) { T[tid].ideas.forEach(function (x, i) { if (out.length < n && !S.seen[tid + '.' + i]) out.push(tid + '.' + i); }); });
    return out;
  }
  function due() { return Object.keys(S.it).filter(function (id) { return S.it[id][1] <= day(); }).sort(function (a, b) { return S.it[a][1] - S.it[b][1]; }); }
  function unseen(f, n) {
    var out = [];
    ORDER.forEach(function (tid) { if (done(tid)) f(T[tid]).forEach(function (id) { if (out.length < n && !S.it[id]) out.push(id); }); });
    return out;
  }
  // One round, about 5 to 7 minutes: a few due cards, two new ideas each recalled soon after, then exam wording.
  function makeRun() {
    var d = due().slice(0, 6), ideas = nextIdeas(2), more = ideas.length ? 2 : 5, cards = d.splice(0, 2);
    ideas.forEach(function (x) { cards.push('i:' + x); if (d.length) cards.push(d.shift()); cards.push('r:' + x); });
    cards = cards.concat(unseen(wordsOf, more), unseen(questionsOf, more + 1), d);
    return { c: cards, i: 0, ok: 0, n: 0, d: day(), miss: {} };
  }
  function mark(run, id, ok) {
    var was = S.it[id] || [-1, 0], late = run.miss[id];
    run.n++; if (ok) run.ok++;
    if (!ok) { run.miss[id] = 1; S.it[id] = [0, day() + 1]; if (run.c.length < 60) run.c.splice(Math.min(run.i + 4, run.c.length), 0, id); }
    else { var b = late ? 0 : Math.min(was[0] + 1, GAP.length - 1); S.it[id] = [b, day() + GAP[b]]; }
    S.log[day()] = (S.log[day()] || 0) + 1;
    save();
  }

  /* ---------- help with jargon ---------- */
  var ABBR = [['LVOT', 'left ventricular outflow tract: the exit just below the aortic valve'], ['RVOT', 'right ventricular outflow tract: the exit below the pulmonary valve'], ['LVEF', 'left ventricular ejection fraction'], ['EF', 'ejection fraction: share of blood pumped out'], ['PW', 'pulsed wave Doppler: speed at one spot'], ['CW', 'continuous wave Doppler: fastest speed along the line'], ['AS', 'aortic stenosis'], ['AR', 'aortic regurgitation'], ['MR', 'mitral regurgitation'], ['TR', 'tricuspid regurgitation'], ['PR', 'pulmonary regurgitation'], ['PASP', 'pulmonary artery systolic pressure'], ['RA', 'right atrium'], ['LA', 'left atrium'], ['RV', 'right ventricle'], ['LV', 'left ventricle'], ['IVC', 'inferior vena cava: the large vein from the lower body'], ['TTE', 'transthoracic echo: probe on the chest'], ['TOE', 'transoesophageal echo: probe in the gullet'], ['ASD', 'atrial septal defect: hole between the atria'], ['VSD', 'ventricular septal defect: hole between the ventricles'], ['DVI', 'dimensionless index: LVOT speed divided by valve speed'], ['PHT', 'pressure half-time'], ['HCM', 'hypertrophic cardiomyopathy'], ['LVESD', 'LV diameter at end-systole'], ['LVEDD', 'LV diameter at end-diastole'], ['SVi', 'stroke volume divided by body surface area'], ['PRF', 'pulse repetition frequency']];
  var WORDS = ABBR.slice(); E.forEach(function (t) { t.words.forEach(function (w) { if (!WORDS.some(function (x) { return x[0] === w[0]; })) WORDS.push(w); }); });
  function jargon(text) {
    var hit = WORDS.filter(function (w) {
      var caps = /[A-Z]{2}/.test(w[0]);
      return new RegExp('(^|[^A-Za-z])' + w[0].replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '(?![A-Za-z])', caps ? '' : 'i').test(text);
    }).slice(0, 9);
    return hit.length ? '<details><summary>What do these words mean?</summary><dl>' + hit.map(function (w) { return '<dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd>'; }).join('') + '</dl></details>' : '';
  }

  /* ---------- pieces ---------- */
  function ideaHTML(x) { return (x.pic ? PICS[x.pic] : '') + x.p; }
  function reread(t) { return '<details><summary>Explain it again: ' + esc(t.t) + '</summary>' + t.ideas.map(function (x) { return '<h3>' + esc(x.h) + '</h3>' + ideaHTML(x); }).join('') + '</details>'; }
  function act(html) { return '<div class="act"><div>' + html + '</div></div>'; }
  function head() {
    var next = nextIdeas(1)[0], wk = next ? WEEK[next.split('.')[0]] : 13, total = 0, got = 0;
    ORDER.forEach(function (id) { total += T[id].ideas.length; got += read(id); });
    var should = Math.min(13, Math.floor((day() - S.start) / 7) + 1);
    top.innerHTML = '<div><p><strong>' + (next ? 'Week ' + wk + ' of 13' : 'All lessons read') + '</strong> · ' + got + ' of ' + total + ' ideas' + (next && should > wk ? ' · try two rounds today' : '') + '</p><div class="path" aria-hidden="true">' +
      PLAN.map(function (w) { var a = 0, b = 0; w.t.forEach(function (id) { a += read(id); b += T[id].ideas.length; }); return '<i><b style="width:' + (100 * a / b) + '%"></b></i>'; }).join('') + '</div></div>';
  }
  function paint(html) { stopTalk(); app.innerHTML = html; window.scrollTo(0, 0); head(); var h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function on(sel, fn) { Array.prototype.forEach.call(app.querySelectorAll(sel), function (b) { b.addEventListener('click', function () { fn(b); }); }); }

  function stopTalk() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  function talkButton() { return 'speechSynthesis' in window ? '<p><button class="small" data-talk>Listen</button></p>' : ''; }
  function bindTalk(x) {
    on('[data-talk]', function (b) {
      if (speechSynthesis.speaking) { stopTalk(); b.textContent = 'Listen'; return; }
      var d = document.createElement('div'); d.innerHTML = x.p.replace(/<\/(p|li)>/g, '. ');
      var u = new SpeechSynthesisUtterance(x.h + '. ' + d.textContent.replace(/\.\s*\.( |$)/g, '. ').replace(/e′/g, 'e prime').replace(/S′/g, 'S prime'));
      u.lang = 'en-GB'; u.rate = 0.95; u.onend = function () { b.textContent = 'Listen'; };
      b.textContent = 'Stop'; speechSynthesis.speak(u);
    });
  }

  /* ---------- the card runner (today and topic tests) ---------- */
  function runner(slot) {
    var run = S[slot];
    if (run.i >= run.c.length) return slot === 'run' ? finished(run) : testDone(run);
    var id = run.c[run.i], q = parse(id), t = q.t;
    var kind = '<p class="kind">' + (run.i + 1) + ' of ' + run.c.length + ' · ' + esc(t.t) + (run.miss[id] ? ' · once more' : '') + '</p>';
    function next() { run.i++; save(); runner(slot); }
    function after(ok, html) {
      mark(run, id, ok);
      var box = document.createElement('div');
      box.innerHTML = '<div class="ans ' + (ok ? 'right' : 'wrong') + '" role="status"><p><b>' + (ok ? 'Right.' : 'Not this time. It will come back.') + '</b> ' + html + '</p></div>' + (ok ? '' : reread(t)) + act('<button class="go" data-n>Next</button>');
      app.appendChild(box); on('[data-n]', next);
      box.firstChild.scrollIntoView({ block: 'nearest' });
    }
    if (q.k === 'i') {
      var x = t.ideas[q.a];
      paint(kind + '<h1>' + esc(x.h) + '</h1>' + ideaHTML(x) + talkButton() + act('<button class="go" data-n>Got it, next</button>'));
      bindTalk(x);
      on('[data-n]', function () { S.seen[t.id + '.' + q.a] = 1; next(); });
    } else if (q.k === 'r') {
      var r = t.ideas[q.a];
      paint(kind + '<h1>' + esc(r.q) + '</h1><p>Say the answer aloud first.</p>' + act('<button class="go" data-show>Show the answer</button>'));
      on('[data-show]', function () {
        app.querySelector('.act').remove(); app.lastElementChild.remove();
        app.insertAdjacentHTML('beforeend', '<div class="ans" role="status"><p>' + esc(r.a) + '</p></div>' + act('<button data-f>Forgot</button><button class="go" data-g>I knew it</button>'));
        on('[data-g]', function () { mark(run, id, true); next(); });
        on('[data-f]', function () {
          mark(run, id, false);
          paint(kind + '<h1>' + esc(r.h) + '</h1><p>Here is the idea again. The question will come back in a few cards.</p>' + ideaHTML(r) + talkButton() + act('<button class="go" data-n>Next</button>'));
          bindTalk(r); on('[data-n]', next);
        });
      });
    } else if (q.k === 'w') {
      var w = t.words[q.a], bad = shuffle(t.words.filter(function (y) { return y !== w; })).slice(0, 2), o = shuffle([w].concat(bad));
      paint(kind + '<h1>' + esc(w[0]) + '</h1><p>What does this mean in plain words?</p><div class="opts">' + o.map(function (y, n) { return '<button data-o="' + n + '">' + esc(y[1]) + '</button>'; }).join('') + '</div>');
      choose(o.indexOf(w), function (ok) { after(ok, '<b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '.'); });
    } else if (q.k === 't') {
      var b = t.tf[q.a], it = b.i[q.b];
      paint(kind + '<p>' + esc(b.s) + '</p><p class="say">' + esc(it[0]) + '</p><div class="opts two"><button data-o="0">True</button><button data-o="1">False</button></div>' + jargon(b.s + ' ' + it[0]));
      choose(it[1] ? 0 : 1, function (ok) { after(ok, 'It is <b>' + (it[1] ? 'true' : 'false') + '</b>. ' + esc(it[2])); });
    } else {
      var s = t.sba[q.a], ord = optionOrder(s);
      paint(kind + '<p class="say" style="font-size:21px">' + esc(s.s) + '</p><div class="opts">' + ord.map(function (n, k) { return '<button data-o="' + k + '">' + esc(s.o[n]) + '</button>'; }).join('') + '</div>' + jargon(s.s + ' ' + s.o.join(' ')));
      choose(ord.indexOf(s.c), function (ok) { after(ok, esc(s.why)); });
    }
  }
  function optionOrder(s) { return /^\D{0,5}\d/.test(s.o[0]) ? range(5) : shuffle(range(5)); }
  function choose(right, cb) {
    var busy = false;
    on('[data-o]', function (b) {
      if (busy) return; busy = true;
      Array.prototype.forEach.call(app.querySelectorAll('[data-o]'), function (x) { x.setAttribute('aria-disabled', 'true'); if (+x.dataset.o === right) x.classList.add('right'); });
      if (+b.dataset.o !== right) b.classList.add('wrong');
      cb(+b.dataset.o === right);
    });
  }
  function finished(run) {
    var n = S.log[day()] || 0, left = due().length, days = Object.keys(S.log).length, solid = Object.keys(S.it).filter(function (id) { return S.it[id][0] >= 2; }).length;
    paint('<h1>Round done</h1><p class="say">' + (run.n ? run.ok + ' of ' + run.n + ' answers right.' : '') + '</p><p>' + n + ' answers today. ' + days + (days === 1 ? ' day' : ' days') + ' studied so far.' + (solid ? ' ' + solid + ' facts are now sticking.' : '') + '</p><p>' + (left ? left + ' more cards are due now.' : 'Anything you missed comes back tomorrow. The rest returns when you are about to forget it.') + '</p>' + act('<button class="go" data-more>Another round</button>'));
    on('[data-more]', function () { S.run = makeRun(); save(); today(); });
  }
  function today() {
    if (!S.run || (S.run.d !== day() && (S.run.i >= S.run.c.length || S.run.i === 0)) || !S.run.c.length) { S.run = makeRun(); save(); }
    if (!S.run.c.length) { S.run = null; paint('<h1>Nothing due today</h1><p>You have seen every card. Try a mock, or come back tomorrow.</p>' + act('<a class="btn go" href="#mock">Open mocks</a>')); return; }
    runner('run');
  }

  /* ---------- lessons ---------- */
  function lessons() {
    paint('<h1>Lessons</h1>' + PLAN.map(function (w, n) {
      return '<p class="wk">Week ' + (n + 1) + '</p>' + w.t.map(function (id) {
        var t = T[id]; return '<a class="row" href="#t-' + id + '"><div><b>' + esc(t.t) + '</b><span>' + esc(t.sub) + '</span></div><em>' + (done(id) ? 'read' : read(id) + ' of ' + t.ideas.length) + '</em></a>';
      }).join('');
    }).join('') + '<h2>All numbers in one place</h2><p><a href="#numbers">Open the numbers sheet</a></p>');
  }
  function numsHTML(t) { return '<dl class="nums">' + t.nums.map(function (n) { return '<dt>' + esc(n[0]) + '</dt><dd>' + esc(n[1]) + '</dd>'; }).join('') + '</dl>'; }
  function numbers() { paint('<h1>Numbers to know</h1>' + ORDER.map(function (id) { return '<h2>' + esc(T[id].t) + '</h2>' + numsHTML(T[id]); }).join('')); }
  function topic(t) {
    paint('<p class="kind">Week ' + WEEK[t.id] + '</p><h1>' + esc(t.t) + '</h1>' + t.ideas.map(function (x) { return '<h2>' + esc(x.h) + '</h2>' + ideaHTML(x); }).join('') +
      '<h2>Exam words in plain English</h2><dl>' + t.words.map(function (w) { return '<dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd>'; }).join('') + '</dl>' +
      '<h2>Numbers</h2>' + numsHTML(t) + '<h2>Traps</h2><ul>' + t.traps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h2>Read more</h2><p>' + esc(t.read) + ' (EACVI books, printed page numbers).</p><p>Checked against: ' + esc(t.src) + '.</p>' +
      act('<button class="go" data-test>Test me on this</button>'));
    on('[data-test]', function () {
      t.ideas.forEach(function (x, n) { S.seen[t.id + '.' + n] = 1; });
      S.test = { t: t.id, c: shuffle(t.ideas.map(function (x, n) { return 'r:' + t.id + '.' + n; }).concat(questionsOf(t))), i: 0, ok: 0, n: 0, d: day(), miss: {} };
      save(); location.hash = 'test';
    });
  }
  function testDone(run) {
    paint('<h1>' + esc(T[run.t].t) + '</h1><p class="say">' + run.ok + ' of ' + run.n + ' answers right.</p><p>Missed cards will come back in your daily rounds.</p>' + act('<a class="btn" href="#t-' + run.t + '">Read it again</a><a class="btn go" href="#today">Today</a>'));
  }

  /* ---------- timed mock ---------- */
  var MOCKS = { bs: ['BSE style, short', 't', 5, 12], bl: ['BSE style, full length', 't', 25, 60], es: ['EACVI style, short', 's', 8, 12], el: ['EACVI style, long', 's', 40, 59] };
  function mockHome() {
    if (S.mock && !S.mock.done) return mockRun();
    paint('<h1>Timed mock</h1><p>No help and no answers until the end. Answers are saved if you leave, but the clock keeps going.</p><div class="stack">' + Object.keys(MOCKS).map(function (k) {
      var m = MOCKS[k]; return '<button data-m="' + k + '">' + m[0] + '<br><span style="font-weight:400">' + m[2] + ' questions, ' + m[3] + ' minutes' + (S.best[k] != null ? ', best ' + S.best[k] + '%' : '') + '</span></button>';
    }).join('') + '</div><p>BSE theory is 25 questions with five true or false parts in 60 minutes, and the pass mark is about 70%. EACVI theory is 75 single best answers in 110 minutes, so the long version here is about half of one.</p><p>Both real exams also have a 90-minute image paper with 50 questions. This coach has no scan images yet, so practise real cases as well.</p>');
    on('[data-m]', function (b) {
      var m = MOCKS[b.dataset.m], pool = [];
      ORDER.forEach(function (id) { (m[1] === 't' ? T[id].tf : T[id].sba).forEach(function (x, n) { pool.push(id + '.' + n); }); });
      S.mock = { k: b.dataset.m, q: shuffle(pool).slice(0, m[2]), a: {}, i: 0, end: Date.now() + m[3] * 60000 }; save(); mockRun();
    });
  }
  function mockRun() {
    var M = S.mock, m = MOCKS[M.k], p = M.q[M.i].split('.'), t = T[p[0]], tf = m[1] === 't', q = (tf ? t.tf : t.sba)[+p[1]], a = M.a[M.i];
    if (Date.now() >= M.end) return mockEnd();
    var body = tf ? '<p class="say" style="font-size:21px">' + esc(q.s) + '</p>' + q.i.map(function (x, n) {
      return '<div class="tf"><p>' + esc(x[0]) + '</p><div>' + ['True', 'False'].map(function (l, v) { return '<button data-n="' + n + '" data-v="' + (1 - v) + '"' + (a && a[n] === 1 - v ? ' class="picked" aria-pressed="true"' : ' aria-pressed="false"') + '>' + l + '</button>'; }).join('') + '</div></div>';
    }).join('') : '<p class="say" style="font-size:21px">' + esc(q.s) + '</p><div class="opts">' + q.o.map(function (x, n) { return '<button data-n="0" data-v="' + n + '"' + (a && a[0] === n ? ' class="picked" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(x) + '</button>'; }).join('') + '</div>';
    var last = M.i === M.q.length - 1;
    paint('<p class="kind">Question ' + (M.i + 1) + ' of ' + M.q.length + ' · <span id="clk"></span></p>' + body + '<p><button class="small" data-end>Finish and mark it</button></p>' + act('<button data-go="-1"' + (M.i ? '' : ' disabled') + '>Back</button><button class="go" data-go="1">' + (last ? 'Finish' : 'Next') + '</button>'));
    tick();
    on('[data-n]', function (b) {
      M.a[M.i] = M.a[M.i] || {}; M.a[M.i][b.dataset.n] = +b.dataset.v; save();
      Array.prototype.forEach.call(app.querySelectorAll('[data-n="' + b.dataset.n + '"]'), function (x) { x.classList.toggle('picked', x === b); x.setAttribute('aria-pressed', x === b); });
    });
    on('[data-go]', function (b) { if (+b.dataset.go > 0 && last) return confirmEnd(); M.i += +b.dataset.go; save(); mockRun(); });
    on('[data-end]', confirmEnd);
  }
  function confirmEnd() {
    var M = S.mock, tf = MOCKS[M.k][1] === 't', blank = 0;
    M.q.forEach(function (x, n) { blank += (tf ? 5 : 1) - Object.keys(M.a[n] || {}).length; });
    paint('<h1>Finish now?</h1><p>' + (blank ? blank + ' answers are blank. There is no negative marking, so a guess costs nothing.' : 'Every question is answered.') + '</p>' + act('<button data-b>Go back</button><button class="go" data-y>Mark it</button>'));
    on('[data-b]', mockRun); on('[data-y]', mockEnd);
  }
  function tick() {
    clearInterval(clock);
    function f() { var e = document.getElementById('clk'); if (!e || !S.mock) return clearInterval(clock); var s = Math.max(0, Math.round((S.mock.end - Date.now()) / 1000)); e.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' left'; if (!s) { clearInterval(clock); mockEnd(); } }
    f(); clock = setInterval(f, 1000);
  }
  function mockEnd() {
    clearInterval(clock);
    var M = S.mock, m = MOCKS[M.k], tf = m[1] === 't', ok = 0, all = 0, by = {}, wrong = [];
    M.q.forEach(function (x, n) {
      var p = x.split('.'), t = T[p[0]], q = (tf ? t.tf : t.sba)[+p[1]], a = M.a[n] || {}; by[t.id] = by[t.id] || [0, 0];
      function one(good, id, html) { all++; by[t.id][1]++; if (good) { ok++; by[t.id][0]++; } else { wrong.push(html); S.it[id] = [0, day()]; } }
      if (tf) q.i.forEach(function (y, k) { one(a[k] === y[1], 't:' + x + '.' + k, '<p>' + esc(y[0]) + '</p><p><b>' + (y[1] ? 'True' : 'False') + '.</b> ' + esc(y[2]) + '</p>'); });
      else one(a[0] === q.c, 's:' + x, '<p>' + esc(q.s) + '</p><p><b>' + esc(q.o[q.c]) + '.</b> ' + esc(q.why) + '</p>');
    });
    var pc = Math.round(100 * ok / all); if (!M.done) { M.done = 1; S.best[M.k] = Math.max(S.best[M.k] || 0, pc); } save();
    var weak = Object.keys(by).filter(function (k) { return by[k][0] < by[k][1]; }).sort(function (a, b) { return by[a][0] / by[a][1] - by[b][0] / by[b][1]; }).slice(0, 4);
    paint('<h1>' + pc + '%</h1><p class="say">' + ok + ' of ' + all + ' marks.' + (tf ? ' The BSE pass mark is about 70%.' : '') + '</p>' + (weak.length ? '<h2>Work on these first</h2>' + weak.map(function (k) { return '<a class="row" href="#t-' + k + '"><b>' + esc(T[k].t) + '</b><em>' + by[k][0] + ' of ' + by[k][1] + '</em></a>'; }).join('') : '') +
      (wrong.length ? '<h2>What you missed</h2><p>These are now in your daily rounds.</p>' + wrong.map(function (h) { return '<div class="ans">' + h + '</div>'; }).join('') : '') + act('<a class="btn go" href="#today">Back to today</a>'));
  }

  /* ---------- more ---------- */
  function more() {
    paint('<h1>More</h1><h2>Put it on your home screen</h2><p><b>iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen. <b>Android:</b> open it in Chrome, tap the three dots, then Add to Home screen. It then opens straight into today’s cards.</p><p>Do this before you start. On iPhone the home screen version keeps its own progress.</p>' +
      '<h2>Move your progress</h2><p>Progress stays on this device. To move it, copy this code and paste it into the coach on the other device.</p><div class="stack"><button data-copy>Copy my progress code</button></div><label for="code">Paste a code here</label><textarea id="code" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="stack" style="margin-top:10px"><button data-load>Load this code</button></div><p id="msg" role="status"></p>' +
      '<h2>How it works</h2><p>Each round takes about five to seven minutes. You read an idea in plain words, recall it a few cards later, then meet it in exam wording. If you miss a card, it is explained again and comes back. If you get it right, it returns after 1, 3, 7, 16, 35 and 70 days.</p>' +
      '<h2>About the content</h2><p>All explanations, drawings and questions are original. They are written for BSE and EACVI adult TTE theory and are not official or past questions. Guidelines change, so check the current BSE and ESC documents before the exam. Not for use in patient care.</p>');
    on('[data-copy]', function () {
      var c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))), box = $('#code'), msg = $('#msg');
      function manual() { box.value = c; box.select(); msg.textContent = 'Copy the code from the box.'; }
      if (navigator.clipboard) navigator.clipboard.writeText(c).then(function () { msg.textContent = 'Copied.'; }, manual); else manual();
    });
    on('[data-load]', function () {
      var n; try { n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); } catch (e) {}
      if (!valid(n)) { $('#msg').textContent = 'That code does not work. Nothing was changed.'; return; }
      S = n; save(); head(); $('#msg').textContent = 'Loaded.';
    });
  }

  /* ---------- routing ---------- */
  function route() {
    clearInterval(clock);
    var h = location.hash.slice(1) || 'today', tab = h === 'mock' || h === 'more' ? h : h === 'today' ? 'today' : 'lessons';
    Array.prototype.forEach.call(document.querySelectorAll('#nav a'), function (a) { if (a.getAttribute('href') === '#' + tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (h.slice(0, 2) === 't-' && T[h.slice(2)]) topic(T[h.slice(2)]);
    else if (h === 'lessons') lessons(); else if (h === 'numbers') numbers(); else if (h === 'mock') mockHome(); else if (h === 'more') more();
    else if (h === 'test' && S.test) runner('test'); else today();
  }
  window.addEventListener('hashchange', route);
  // Tapping the tab you are already on goes back to its start.
  document.getElementById('nav').addEventListener('click', function (e) { if (e.target.getAttribute('href') === location.hash) route(); });
  // Left open overnight: start the new day's cards on return.
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.run && S.run.d !== day() && S.run.i >= S.run.c.length && (location.hash || '#today') === '#today') today(); });
  route();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('../../sw.js', { scope: '../../' }).catch(function () {});
})();
