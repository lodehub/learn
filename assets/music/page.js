/* Shared runtime for the music theory pages: rooms, predict-first, notebook, sound buttons,
   declarative staves (data-staff / data-grand JSON), and the Drill (practice rounds). */
(function () {
  "use strict";
  var KEY = "";
  function load(k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } }
  var $ = function (id) { return document.getElementById(id); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  // answer + distractors -> up to n unique options, shuffled
  function opts(ans, cands, n) {
    var out = [ans]; shuffle(cands).forEach(function (c) { if (out.length < (n || 4) && out.indexOf(c) < 0) out.push(c); });
    return shuffle(out);
  }

  function renderStaves(root) {
    [].forEach.call((root || document).querySelectorAll("[data-staff]"), function (el) {
      try { el.innerHTML = Music.staff(JSON.parse(el.getAttribute("data-staff"))); } catch (e) { el.textContent = "(" + e.message + ")"; }
    });
    [].forEach.call((root || document).querySelectorAll("[data-grand]"), function (el) {
      try { el.innerHTML = Music.grand(JSON.parse(el.getAttribute("data-grand"))); } catch (e) { el.textContent = "(" + e.message + ")"; }
    });
  }

  function init(key) {
    KEY = key;
    renderStaves();
    /* rooms */
    var rooms = [].slice.call(document.querySelectorAll("section.room")), nav = $("rooms"), cur = 0, done = load("done", {});
    rooms.forEach(function (r, i) {
      var k = r.querySelector(".kick"); if (k && !k.textContent) k.textContent = "Room " + (i + 1) + " of " + rooms.length;
      var b = document.createElement("button"); b.type = "button"; b.textContent = i + 1;
      b.setAttribute("aria-label", "Room " + (i + 1) + ": " + r.getAttribute("data-title"));
      b.onclick = function () { go(i); }; nav.appendChild(b);
    });
    function paint() { [].forEach.call(nav.children, function (b, i) { b.setAttribute("aria-current", i === cur ? "true" : "false"); b.classList.toggle("done", !!done[i]); }); }
    function go(i) {
      cur = Math.max(0, Math.min(rooms.length - 1, i));
      rooms.forEach(function (r, k) { r.classList.toggle("on", k === cur); });
      $("prev").style.visibility = cur === 0 ? "hidden" : "visible";
      $("next").textContent = cur === rooms.length - 1 ? "Finished ✓" : "Next room →";
      save("room", cur); paint();
      nav.children[cur].scrollIntoView({ block: "nearest", inline: "center" });
      window.scrollTo(0, 0);
      rooms[cur].dispatchEvent(new Event("enter"));
    }
    $("prev").onclick = function () { go(cur - 1); };
    $("next").onclick = function () { done[cur] = true; save("done", done); if (cur < rooms.length - 1) go(cur + 1); else paint(); };
    /* predict first */
    [].forEach.call(document.querySelectorAll(".opts[data-answer]"), function (o) {
      var ans = +o.getAttribute("data-answer"), why = o.nextElementSibling;
      [].forEach.call(o.children, function (b, i) {
        b.onclick = function () {
          [].forEach.call(o.children, function (x, k) { x.disabled = true; if (k === ans) x.classList.add("right"); });
          if (i !== ans) b.classList.add("wrong");
          why.innerHTML = (i === ans ? "<b class='g'>Yes!</b> " : "<b class='r'>Good guess, but no.</b> ") + o.getAttribute("data-why");
          why.classList.add("show");
        };
      });
    });
    /* notebook */
    [].forEach.call(document.querySelectorAll("textarea[data-note]"), function (t) {
      var k = "note:" + t.getAttribute("data-note"), s = t.parentNode.querySelector(".saved"), timer;
      t.value = load(k, "");
      t.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { save(k, t.value); s.textContent = "Saved on this device"; }, 400); });
    });
    /* sound */
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-play],[data-chord],[data-chords]"); if (!b) return;
      if (b.hasAttribute("data-play")) Music.play(b.getAttribute("data-play").split(/\s+/).map(function (x) { var m = x.split(":"); return m[1] ? { p: m[0] === "r" ? null : m[0].split("+"), d: +m[1] } : m[0].split("+"); }), { bpm: +(b.getAttribute("data-bpm") || 100) });
      else if (b.hasAttribute("data-chord")) Music.chord(b.getAttribute("data-chord").split(/\s+/));
      else Music.play(b.getAttribute("data-chords").split("|").map(function (c) { return { p: c.trim().split(/\s+/), d: 2 }; }), { bpm: 80 });
    });
    go(load("room", 0));
    return { go: go, load: load, save: save };
  }

  /* ---------- Drill ----------
     drill(el, {id, modes:[{id,label,gens:[fn]}]})  each gen() returns
     {id, html, opts:[html], ans:html | tap:{ans:[id...]} , why:html, play:fn?, one:true (one column)} */
  function drill(el, cfg) {
    var sk = "drill:" + (cfg.id || "d") + ":";
    var stat = load(sk + "stat", { recent: [] }), mode = load(sk + "mode", cfg.modes[0].id), queue = [], n = 0, cur = null, first = true;
    el.classList.add("drill");
    el.innerHTML = (cfg.modes.length > 1 ? '<div class="modes"></div>' : "") +
      '<div class="body"></div><div class="opts2"></div><div class="msg"></div>' +
      '<div class="btns"><button class="btn ghost hear" type="button" style="display:none">▶ Hear it</button><button class="btn next" type="button">Next question →</button></div>' +
      '<div class="stats"></div><div class="bar"><i></i></div>';
    var modesEl = el.querySelector(".modes"), body = el.querySelector(".body"), ob = el.querySelector(".opts2"), msg = el.querySelector(".msg"), hear = el.querySelector(".hear");
    if (modesEl) {
      cfg.modes.forEach(function (m) {
        var b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.textContent = m.label;
        b.onclick = function () { mode = m.id; save(sk + "mode", mode); queue = []; mark(); ask(); };
        b.setAttribute("data-m", m.id); modesEl.appendChild(b);
      });
    }
    function mark() { if (modesEl) [].forEach.call(modesEl.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === mode ? "true" : "false"); }); }
    function gens() { var m = cfg.modes.filter(function (x) { return x.id === mode; })[0] || cfg.modes[0]; return m.gens; }
    function stats() {
      var r = stat.recent, ok = r.filter(Boolean).length;
      el.querySelector(".stats").textContent = r.length ? "Right first time: " + ok + " of your last " + r.length + " questions" : "Answer a few to see how you're doing";
      el.querySelector(".bar i").style.width = r.length ? (100 * ok / r.length) + "%" : "0";
    }
    function record(ok) { stat.recent.push(ok ? 1 : 0); if (stat.recent.length > 20) stat.recent.shift(); save(sk + "stat", stat); stats(); }
    function ask() {
      n++;
      var q = null;
      for (var i = 0; i < queue.length; i++) if (queue[i].at <= n) { q = queue.splice(i, 1)[0].q; break; }
      if (!q) { var tries = 0; do { q = pick(gens())(); tries++; } while (cur && q.id && q.id === cur.id && tries < 5); }
      cur = q; first = true; msg.innerHTML = "";
      body.innerHTML = q.html;
      if (cfg.after) cfg.after(body);
      hear.style.display = q.play ? "" : "none";
      ob.className = "opts2" + (q.one ? " one" : "");
      ob.innerHTML = "";
      if (q.tap) {
        var found = [];
        [].forEach.call(body.querySelectorAll(".mx-tap"), function (t) {
          t.addEventListener("click", function () {
            var id = t.getAttribute("data-id");
            if (q.tap.ans.indexOf(id) >= 0) {
              if (found.indexOf(id) < 0) found.push(id);
              t.classList.add("found");
              if (found.length === q.tap.ans.length) done(true);
              else msg.innerHTML = "<b class='g'>Yes, that's one.</b> " + (q.tap.ans.length - found.length) + " more to find.";
            } else { t.classList.add("picked"); wrong(); }
          });
        });
        if (q.tap.none) {
          var b0 = document.createElement("button"); b0.type = "button"; b0.className = "opt"; b0.innerHTML = q.tap.none;
          b0.onclick = function () { if (!q.tap.ans.length) { b0.classList.add("right"); done(true); } else { b0.classList.add("wrong"); b0.disabled = true; wrong(); } };
          ob.className = "opts2 one"; ob.appendChild(b0);
        }
      } else {
        q.opts.forEach(function (t) {
          var b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.innerHTML = t;
          b.onclick = function () {
            if (t === q.ans) { b.classList.add("right"); done(true); }
            else { b.classList.add("wrong"); b.disabled = true; wrong(); }
          };
          ob.appendChild(b);
        });
      }
    }
    function wrong() {
      if (first) { first = false; record(false); queue.push({ q: cur, at: n + 3 }); }
      msg.innerHTML = "<b class='r'>Not quite.</b> " + (cur.hint || cur.why || "");
    }
    function done() {
      [].forEach.call(ob.children, function (x) { x.disabled = true; });
      body.querySelectorAll(".mx-tap").forEach(function (t) { t.style.pointerEvents = "none"; });
      if (cur.tap) cur.tap.ans.forEach(function (id) { var t = body.querySelector('.mx-tap[data-id="' + id + '"]'); if (t) t.classList.add("found"); });
      if (first) record(true);
      msg.innerHTML = (first ? "<b class='g'>Yes!</b> " : "<b class='g'>That's it.</b> ") + (cur.why || "");
    }
    hear.onclick = function () { if (cur && cur.play) cur.play(); };
    el.querySelector(".next").onclick = ask;
    mark(); stats(); ask();
    return { ask: ask };
  }

  window.Page = { init: init, drill: drill, shuffle: shuffle, pick: pick, rnd: rnd, opts: opts, renderStaves: renderStaves, load: function (k, d) { return load(k, d); }, save: function (k, v) { save(k, v); } };
})();
