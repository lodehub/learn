/* Grade 5: foreign terms (Grades 1–5, Italian, French, German) and signs (articulation, ornaments, other). */
(function () {
  "use strict";
  var P = Page, M = Music;
  // [term, meaning, group]  groups: tempo, dyn (dynamics), expr (expression/character), art (how to play), other (little words), struct
  var IT = [
    ["accelerando (accel.)", "gradually getting quicker", "tempo"], ["adagio", "slow", "tempo"], ["adagietto", "rather slow (a little faster than adagio)", "tempo"],
    ["allargando", "broadening, getting a little slower and fuller", "tempo"], ["allegretto", "fairly quick (but not as quick as allegro)", "tempo"], ["allegro", "quick, lively", "tempo"],
    ["andante", "at a walking pace", "tempo"], ["andantino", "a little faster (or slower) than andante: a gentle walking pace", "tempo"], ["a tempo", "back to the original speed", "tempo"],
    ["calando", "getting softer and slower", "tempo"], ["grave", "very slow, solemn", "tempo"], ["larghetto", "rather slow (not as slow as largo)", "tempo"],
    ["largo", "slow and stately", "tempo"], ["lento", "slow", "tempo"], ["moderato", "at a moderate speed", "tempo"], ["presto", "fast", "tempo"], ["prestissimo", "as fast as possible", "tempo"],
    ["rallentando (rall.)", "gradually getting slower", "tempo"], ["ritardando (rit.)", "gradually getting slower", "tempo"], ["ritenuto (riten.)", "held back (slower at once)", "tempo"],
    ["rubato", "with some freedom of time", "tempo"], ["slentando", "gradually getting slower", "tempo"], ["stringendo", "gradually getting quicker (pressing on)", "tempo"],
    ["tempo comodo", "at a comfortable speed", "tempo"], ["l'istesso tempo", "at the same speed", "tempo"], ["vivace", "lively and quick", "tempo"], ["vivo", "lively and quick", "tempo"],
    ["affrettando", "hurrying", "tempo"], ["mosso", "movement", "tempo"], ["moto", "movement", "tempo"], ["con moto", "with movement", "tempo"], ["tempo primo (tempo I)", "at the first speed", "tempo"],
    ["crescendo (cresc.)", "gradually getting louder", "dyn"], ["decrescendo (decresc.)", "gradually getting softer", "dyn"], ["diminuendo (dim.)", "gradually getting softer", "dyn"],
    ["forte (f)", "loud", "dyn"], ["fortissimo (ff)", "very loud", "dyn"], ["fortepiano (fp)", "loud, then at once soft", "dyn"], ["mezzo forte (mf)", "moderately loud", "dyn"],
    ["mezzo piano (mp)", "moderately soft", "dyn"], ["piano (p)", "soft", "dyn"], ["pianissimo (pp)", "very soft", "dyn"], ["sforzando (sf, sfz)", "forced, with a sudden accent", "dyn"],
    ["rinforzando (rf, rfz)", "reinforcing (a sudden accent)", "dyn"], ["morendo", "dying away", "dyn"], ["perdendosi", "dying away", "dyn"], ["smorzando (smorz.)", "dying away in tone and speed", "dyn"],
    ["niente", "nothing (silence)", "dyn"], ["sonoro", "resonant, with rich tone", "dyn"],
    ["affettuoso", "tenderly", "expr"], ["agitato", "agitated", "expr"], ["amabile", "amiable, pleasant", "expr"], ["amoroso", "loving", "expr"], ["animato", "animated, lively", "expr"],
    ["appassionato", "with passion", "expr"], ["brillante", "brilliant, sparkling", "expr"], ["con brio", "with vigour", "expr"], ["cantabile", "in a singing style", "expr"], ["cantando", "singing", "expr"],
    ["deciso", "with determination", "expr"], ["delicato", "delicate", "expr"], ["dolce", "sweet, soft", "expr"], ["dolente", "sad, mournful", "expr"], ["doloroso", "sad, sorrowful", "expr"],
    ["energico", "energetic", "expr"], ["espressivo (espress.)", "expressive", "expr"], ["furioso", "furious", "expr"], ["giocoso", "playful, merry", "expr"], ["grazioso", "graceful", "expr"],
    ["lacrimoso", "sad (tearful)", "expr"], ["maestoso", "majestic", "expr"], ["marziale", "in a military style", "expr"], ["mesto", "sad", "expr"], ["misterioso", "mysterious", "expr"],
    ["nobilmente", "nobly", "expr"], ["pesante", "heavy", "expr"], ["piacevole", "pleasant", "expr"], ["piangevole", "plaintive, like a lament", "expr"], ["risoluto", "bold, strong", "expr"],
    ["scherzando", "playful, joking", "expr"], ["semplice", "simple, plain", "expr"], ["spiritoso", "spirited", "expr"], ["teneramente", "tenderly", "expr"], ["tranquillo", "calm", "expr"],
    ["alla marcia", "in the style of a march", "expr"], ["sostenuto", "sustained", "expr"], ["sotto voce", "in an undertone (very quietly)", "expr"], ["leggiero", "light", "expr"], ["largamente", "broadly", "expr"],
    ["legato", "smoothly", "art"], ["staccato (stacc.)", "detached", "art"], ["tenuto", "held", "art"], ["marcato (marc.)", "emphatic, accented", "art"], ["sciolto", "freely", "art"],
    ["pizzicato (pizz.)", "plucked (strings)", "art"], ["arco", "with the bow (strings)", "art"], ["una corda", "one string (press the left, soft pedal)", "art"], ["tre corde", "three strings (release the soft pedal)", "art"],
    ["con pedale (con ped.)", "with pedal", "art"], ["senza pedale", "without pedal", "art"], ["simile (sim.)", "in the same way", "art"], ["segue", "go straight on", "art"], ["attacca", "go straight on to the next movement", "art"],
    ["volti subito (v.s.)", "turn the page quickly", "art"], ["ad libitum (ad lib.)", "at choice, freely", "art"], ["ossia", "or (an alternative)", "art"], ["prima / primo", "first", "art"], ["seconda / secondo", "second", "art"],
    ["da capo (D.C.)", "from the beginning", "art"], ["dal segno (D.S.)", "from the sign", "art"], ["fine", "the end", "art"], ["alla breve", "with a minim beat (2/2)", "art"],
    ["assai", "very", "other"], ["ben", "well", "other"], ["con / col", "with", "other"], ["e, ed", "and", "other"], ["forza", "force", "other"], ["ma", "but", "other"], ["meno", "less", "other"],
    ["mezzo", "half", "other"], ["molto", "very, much", "other"], ["non", "not", "other"], ["non troppo", "not too much", "other"], ["più", "more", "other"], ["poco", "a little", "other"],
    ["poco a poco", "little by little", "other"], ["quasi", "as if, like", "other"], ["sempre", "always", "other"], ["senza", "without", "other"], ["sopra", "above", "other"], ["subito", "suddenly", "other"],
    ["tanto", "so much", "other"], ["troppo", "too much", "other"], ["sostenuto e legato", "sustained and smooth", "other"]
  ];
  var FR = [
    ["animé", "lively", "tempo"], ["cédez", "yield, hold the speed back", "tempo"], ["en dehors", "prominent (bring out the melody)", "expr"], ["lent", "slow", "tempo"], ["modéré", "at a moderate speed", "tempo"],
    ["mouvement", "speed, tempo", "tempo"], ["au mouvement", "back to the original speed", "tempo"], ["presser", "hurry", "tempo"], ["en pressant", "hurrying on", "tempo"], ["ralentir", "slow down", "tempo"],
    ["retenu", "held back", "tempo"], ["en retenant", "holding back", "tempo"], ["vif", "lively", "tempo"], ["vite", "quick", "tempo"], ["doux", "sweet, soft", "expr"], ["légèrement", "lightly", "expr"],
    ["assez", "enough, fairly", "other"], ["avec", "with", "other"], ["et", "and", "other"], ["mais", "but", "other"], ["moins", "less", "other"], ["peu", "little", "other"], ["un peu", "a little", "other"],
    ["plus", "more", "other"], ["sans", "without", "other"], ["très", "very", "other"]
  ];
  var DE = [
    ["bewegt", "with movement, agitated", "tempo"], ["breit", "broad, broadly", "tempo"], ["langsam", "slow", "tempo"], ["lebhaft", "lively", "tempo"], ["mässig", "at a moderate speed", "tempo"],
    ["schnell", "fast", "tempo"], ["ruhig", "peaceful", "expr"], ["süss", "sweet", "expr"], ["traurig", "sad", "expr"], ["fröhlich", "cheerful, happy", "expr"], ["zart", "tender, delicate", "expr"],
    ["einfach", "simple", "expr"], ["feierlich", "solemn", "expr"], ["kräftig", "strong, powerful", "expr"], ["Ausdruck", "expression", "expr"],
    ["immer", "always", "other"], ["mit", "with", "other"], ["nicht", "not", "other"], ["ohne", "without", "other"], ["sehr", "very", "other"], ["und", "and", "other"], ["wenig", "little", "other"],
    ["zu", "too", "other"], ["etwas", "somewhat, rather", "other"], ["voll", "full", "other"]
  ];

  /* ---------- signs ---------- */
  function signSvg(kind) {
    var L = "", x = 70, y0 = 30, sp = 10, head = function (hx, hy) { return '<ellipse cx="' + hx + '" cy="' + hy + '" rx="6.5" ry="4.6" transform="rotate(-20 ' + hx + ' ' + hy + ')" class="mx-fill"/>'; };
    for (var i = 0; i < 5; i++) L += '<line class="mx-ln" x1="10" x2="150" y1="' + (y0 + i * sp) + '" y2="' + (y0 + i * sp) + '"/>';
    var ny = y0 + 3 * sp, note = head(x, ny) + '<line class="mx-stem" x1="' + (x + 6) + '" x2="' + (x + 6) + '" y1="' + ny + '" y2="' + (ny - 32) + '"/>';
    var above = y0 - 10, s = "";
    switch (kind) {
      case "staccato": s = note + '<circle cx="' + x + '" cy="' + (ny + 12) + '" r="2.4"/>'; break;
      case "staccatissimo": s = note + '<path d="M' + (x - 3) + ' ' + (ny + 9) + 'L' + (x + 3) + ' ' + (ny + 9) + 'L' + x + ' ' + (ny + 19) + 'Z"/>'; break;
      case "tenuto": s = note + '<line class="mx-stem" x1="' + (x - 7) + '" x2="' + (x + 7) + '" y1="' + (ny + 11) + '" y2="' + (ny + 11) + '" style="stroke-width:2.2"/>'; break;
      case "accent": s = note + '<path class="mx-tie" d="M' + (x - 8) + ' ' + (ny + 8) + 'L' + (x + 8) + ' ' + (ny + 13) + 'L' + (x - 8) + ' ' + (ny + 18) + '" style="stroke-width:1.8"/>'; break;
      case "marcato": s = note + '<path class="mx-tie" d="M' + (x - 6) + ' ' + (above + 6) + 'L' + x + ' ' + (above - 6) + 'L' + (x + 6) + ' ' + (above + 6) + '" style="stroke-width:2.4"/>'; break;
      case "fermata": s = note + '<path class="mx-tie" d="M' + (x - 11) + ' ' + above + 'Q' + x + ' ' + (above - 18) + ' ' + (x + 11) + ' ' + above + '" style="stroke-width:2.2"/><circle cx="' + x + '" cy="' + (above - 2) + '" r="2.2"/>'; break;
      case "trill": s = note + '<text x="' + x + '" y="' + (above + 2) + '" text-anchor="middle" style="font:italic 700 17px Georgia,serif">tr</text>'; break;
      case "upper mordent": s = note + '<path class="mx-tie" d="M' + (x - 12) + ' ' + above + 'l6 -6 l6 6 l6 -6 l6 6" style="stroke-width:2.4"/>'; break;
      case "lower mordent": s = note + '<path class="mx-tie" d="M' + (x - 12) + ' ' + above + 'l6 -6 l6 6 l6 -6 l6 6 M' + x + ' ' + (above - 10) + 'v14" style="stroke-width:2.4"/>'; break;
      case "turn": s = note + '<path class="mx-tie" d="M' + (x - 12) + ' ' + (above - 2) + 'c0 -8 8 -8 12 0 s12 8 12 0 M' + (x - 12) + ' ' + (above - 2) + 'c0 5 5 6 7 3 M' + (x + 12) + ' ' + (above - 2) + 'c0 -5 -5 -6 -7 -3" style="stroke-width:2.2"/>'; break;
      case "acciaccatura": case "appoggiatura":
        var gx = x - 26, gy = y0 + 2 * sp;
        s = '<ellipse cx="' + gx + '" cy="' + gy + '" rx="4.5" ry="3.2" transform="rotate(-20 ' + gx + ' ' + gy + ')" class="mx-fill"/><line class="mx-stem" x1="' + (gx + 4) + '" x2="' + (gx + 4) + '" y1="' + gy + '" y2="' + (gy - 22) + '"/><path class="mx-flag" d="M' + (gx + 4) + ' ' + (gy - 22) + 'c1 6 9 8 6 16c2-7-3-10-6-11z"/>' +
          (kind === "acciaccatura" ? '<line class="mx-stem" x1="' + (gx - 4) + '" x2="' + (gx + 12) + '" y1="' + (gy - 6) + '" y2="' + (gy - 18) + '"/>' : "") + note; break;
      case "pause on a rest": s = '<rect x="' + (x - 7) + '" y="' + (y0 + 2 * sp - 5) + '" width="14" height="5"/><path class="mx-tie" d="M' + (x - 11) + ' ' + above + 'Q' + x + ' ' + (above - 18) + ' ' + (x + 11) + ' ' + above + '" style="stroke-width:2.2"/><circle cx="' + x + '" cy="' + (above - 2) + '" r="2.2"/>'; break;
      case "8va": s = note + '<text x="' + (x - 18) + '" y="' + (above - 4) + '" style="font:italic 700 15px Georgia,serif">8va- - - -</text>'; break;
      case "pedal": s = note + '<text x="' + (x - 22) + '" y="' + (y0 + 4 * sp + 22) + '" style="font:italic 700 15px Georgia,serif">Ped.</text><text x="' + (x + 30) + '" y="' + (y0 + 4 * sp + 22) + '" style="font:700 16px Georgia,serif">*</text>'; break;
      case "arpeggio": s = '<path class="mx-tie" d="M' + (x - 14) + ' ' + (y0 - 2) + 'q4 4 0 8 q-4 4 0 8 q4 4 0 8 q-4 4 0 8 q4 4 0 8" style="stroke-width:1.8"/>' + head(x, y0 + 4 * sp) + head(x, y0 + 2 * sp) + head(x, y0) + '<line class="mx-stem" x1="' + (x + 6) + '" x2="' + (x + 6) + '" y1="' + (y0 + 4 * sp) + '" y2="' + (y0 - 26) + '"/>'; break;
      case "sforzando": s = note + '<text x="' + x + '" y="' + (y0 + 4 * sp + 24) + '" text-anchor="middle" style="font:italic 700 18px Georgia,serif">sfz</text>'; break;
      case "mezzo staccato": s = note + '<circle cx="' + x + '" cy="' + (ny + 11) + '" r="2.2"/><path class="mx-tie" d="M' + (x - 9) + ' ' + (ny + 7) + 'Q' + x + ' ' + (ny + 20) + ' ' + (x + 9) + ' ' + (ny + 7) + '" style="stroke-width:1.6"/>'; break;
      case "da capo": s = '<text x="80" y="' + (y0 + 4 * sp + 24) + '" text-anchor="middle" style="font:italic 700 16px Georgia,serif">D.C. al Fine</text>'; break;
      case "repeat": s = '<line class="mx-ln" x1="96" x2="96" y1="' + y0 + '" y2="' + (y0 + 4 * sp) + '"/><rect x="100" y="' + y0 + '" width="4" height="' + (4 * sp) + '"/><circle cx="88" cy="' + (y0 + 1.5 * sp) + '" r="2.4"/><circle cx="88" cy="' + (y0 + 2.5 * sp) + '" r="2.4"/>' + note; break;
    }
    return '<svg class="mx" viewBox="0 -4 160 110" style="max-width:240px" role="img" aria-label="music sign">' + L + s + '</svg>';
  }
  var SIGNS = [
    ["staccato", "staccato: short and detached"], ["staccatissimo", "staccatissimo: very short and detached"], ["tenuto", "tenuto: held, give it its full length"],
    ["accent", "accent: play the note with emphasis"], ["marcato", "marcato: strongly accented"], ["fermata", "pause: hold the note longer"],
    ["trill", "trill: alternate quickly with the note above"], ["upper mordent", "upper mordent: note, note above, note (quickly)"], ["lower mordent", "lower mordent: note, note below, note (quickly)"],
    ["turn", "turn: note above, the note, note below, the note"], ["acciaccatura", "acciaccatura: a crushed note, as quick as possible"], ["appoggiatura", "appoggiatura: a leaning note that takes part of the main note's time"],
    ["8va", "8va: play an octave higher than written"], ["pedal", "pedal: press the sustaining pedal, then release at *"], ["arpeggio", "spread the chord from the bottom up"],
    ["sforzando", "sforzando: a sudden strong accent"], ["mezzo staccato", "mezzo staccato: slightly detached"], ["repeat", "repeat: go back and play the section again"],
    ["da capo", "go back to the beginning and finish at Fine"], ["pause on a rest", "pause: hold the silence longer"]
  ];

  function pool(list, lang) { return list.map(function (x) { return { t: x[0], m: x[1], g: x[2], lang: lang }; }); }
  var ALLIT = pool(IT, "Italian"), ALLFR = pool(FR, "French"), ALLDE = pool(DE, "German");
  function termQ(list) {
    return function () {
      var x = P.pick(list), rev = Math.random() < 0.3;
      var same = list.filter(function (y) { return y.g === x.g && y.m !== x.m && y.t !== x.t; });
      var other = ALLIT.concat(ALLFR, ALLDE).filter(function (y) { return y.g === x.g && y.m !== x.m; });
      if (!rev) {
        var c = P.shuffle(same).concat(P.shuffle(other)).map(function (y) { return y.m; }).filter(function (m, i, a) { return a.indexOf(m) === i && m !== x.m; });
        return { id: "tm" + x.t, html: '<p class="q"><small>' + x.lang + '</small><i style="font-size:26px">' + x.t + '</i></p>', opts: P.opts(x.m, c.slice(0, 6)), ans: x.m, one: true,
          why: "<i>" + x.t + "</i> means <b>" + x.m + "</b>.", hint: hintFor(x) };
      }
      var c2 = P.shuffle(same).map(function (y) { return y.t; });
      return { id: "mt" + x.t, html: '<p class="q"><small>' + x.lang + ': which term means…</small>' + x.m + '</p>', opts: P.opts(x.t, c2.slice(0, 6)), ans: x.t,
        why: "<b>" + x.t + "</b> means " + x.m + ".", hint: hintFor(x) };
    };
  }
  function hintFor(x) {
    if (/endo$|ando$|ando \(/.test(x.t)) return "Words ending -ando or -endo mean a gradual change ('-ing').";
    if (/issimo/.test(x.t)) return "-issimo means 'very'.";
    if (/(ino|etto|etta)( |$)/.test(x.t)) return "-ino and -etto mean 'a little' (andantino, allegretto, larghetto).";
    return "Try to picture the word: does it sound like an English word you know?";
  }
  function signQ() {
    var s = P.pick(SIGNS), c = SIGNS.filter(function (y) { return y !== s; }).map(function (y) { return y[1]; });
    return { id: "sg" + s[0], html: '<p class="q">What does this sign mean?</p>' + signSvg(s[0]), opts: P.opts(s[1], c), ans: s[1], one: true,
      why: "<b>" + s[1] + "</b>.", hint: "Look at where the sign is: above or below the note, or around it." };
  }

  G5.terms = {
    IT: IT, FR: FR, DE: DE, SIGNS: SIGNS, signSvg: signSvg,
    modes: [
      { id: "it", label: "Italian", gens: [termQ(ALLIT)] },
      { id: "frde", label: "French and German", gens: [termQ(ALLFR), termQ(ALLDE)] },
      { id: "sign", label: "Signs", gens: [signQ] },
      { id: "mix", label: "Mix", gens: [termQ(ALLIT), termQ(ALLIT), termQ(ALLFR), termQ(ALLDE), signQ, signQ] }
    ],
    exam: [termQ(ALLIT), termQ(ALLIT), termQ(ALLFR), termQ(ALLDE), signQ]
  };
})();
