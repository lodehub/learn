# Learn hub: the blueprint

One file for everything: the rules (Part 1) and what has been built so far (Part 2).
Update Part 2 whenever something is added, archived or planned.

# Part 1: Rules and conventions

Static site on GitHub Pages (no build step, no framework), served from the repo root on main.
Owner account: lodehub (anonymous by design).

## Children (slugs are folder names; labels can change freely)
| slug  | label | colour | icon        |
|-------|-------|--------|-------------|
| ember | Ember | orange | flame       |
| ninja | Ninja | purple | swords      |
| bingo | Bingo | blue   | paw         |
| heeler | Heeler | green | star        |

## Structure
- `/index.html`: "Who's learning?" child picker, reads `/children.json`
- `/assets/`: shared style.css and ui.js used by every page
- `/assets/lab/`: the Language Lab engine (French Lab, Mandarin Lab), shared by every child. Content lives in its JSON files; each child has a thin wrapper page. See assets/lab/README.md.
- `/assets/send.js`: LearnSend. Sends a child's answers to the parent's **private** Google Sheet (an Apps Script web app that can only add rows). Only children with an entry in its `ENDPOINTS` send anything (currently ember). The Practice engine loads it automatically; standalone pages include it and call `LearnSend.init/put/flush/button`. Answers are never stored in this repo.
- `/assets/practice/`: the Practice engine (real exam questions, instant feedback, self-marking against the mark scheme, and a `?print` paper from the same content file). Each tool is a thin wrapper plus `content.json`. See assets/practice/README.md.
- `/assets/reading/`: the Reading shelf engine (articles made easy to read: full text for openly licensed articles, our own reading guide + link for copyrighted ones). Content in one JSON per shelf. See assets/reading/README.md.
- `/assets/spelling/`: the Spelling test engine (device reads the word and a sentence, child types it, wrong letters highlighted, pattern tip, Look-cover-write, tricky words saved on the device). Words live in each page. See assets/spelling/README.md.
- `/bible/`: Bible Lab, a family Bible study (one book, one passage a week, verse memory per person). Engine in `/assets/bible/`, content in `bible/<book>/season.json`. See assets/bible/README.md.
- `/<slug>/index.html`: subject picker, reads that child's `manifest.json`
- `/<slug>/<subject>/<tool>/`: HTML tools to practise on screen
- `/<slug>/<subject>/pdfs/`: that subject's PDF shelf (printables). A worksheet that belongs to one tool can stay in the tool's folder instead.

## Privacy rules (important)
- Never use real names, initials, schools, dates of birth or any personal data anywhere: slugs and labels only.
- Git identity for this repo must be `lodehub <107417864+lodehub@users.noreply.github.com>` (set in the repo-local git config). Check `git config user.email` before every commit.
- Do not commit anything that links to any other personal account or website.
- Children's answers never go in the repo. They leave the device only through `assets/send.js` to the parent's private sheet. The endpoint URL in send.js is write-only, so it may be public; the read key must never be committed.

## Rules
- ALL links relative, so the site works at lodehub.github.io/learn/ and later at a custom domain.
- Each tool stores its own progress in localStorage under a key prefixed `<slug>:<subject>:<tool>:`. No shared save file.
- Adding material = put files in the subject folder + add one entry to that child's manifest.json. Never hand-edit picker HTML.
- manifest entry: { title, path, type: "html"|"pdf", year, status: "current"|"archived", strand?, topic?, term?, print?, printTitle? }.
- `"strand": "explore"` marks a first-principles journey (learning a topic for its own sake, not exam prep). It lives in the normal subject folder but shows in its own "Explore" box above Practise. Name the folder `explore-<topic>/`. Style: rooms the child moves through at their own pace, a "predict first" question before each reveal, an interactive to try, a "Big idea" box, and a notebook prompt saved on the device. No scores, no marks. Optional `topic` groups items under a heading within the subject (e.g. "Times tables"); leave it out while a subject is small.
- "This week" box: a child's manifest can set top-level `"currentWeek": N`; every non-archived item with `"week": N` then appears in one box at the top of that child's page, across subjects, with a tick each (saved on the device under `<slug>:home:this-week:wN`). New week = bump `currentWeek`, tag the new items, archive last week's. Optional top-level `"checkin": "<path>"` adds a link to the half-term check-in in that box.
- Each subject page shows up to three sections: **Explore** (only if it has explore items), **Practise** (type "html") and **Print** (type "pdf", plus any `print` worksheet attached to an HTML tool). Each child page also has an "All printables" shelf listing every PDF by subject.
- A standalone PDF = file in `<subject>/pdfs/` + an entry with type "pdf". A PDF that goes with one HTML tool = add `"print": "<path to pdf>"` (and optionally `"printTitle"`) to that tool's entry, so it gets a print button and appears on the Print shelf.
- Every HTML tool includes `<script src="../../../assets/back.js"></script>` before `</body>` so it has a back button when installed as an app.
- Archiving finished work = set `"status": "archived"` (optionally add `"term": "Autumn"`). Never move or rename the files: the URL, saved progress and printouts keep working. Archived items appear behind the "Archive" toggle, styled exactly like current work, grouped by year (newest first) then topic.
- Deleting old material = remove the folder and its manifest entry.
- Renaming a child's slug means renaming the folder and updating every link: do it in one commit.
- Mobile-first, big tap targets, works on iPad Safari. Add a web manifest and service worker per child folder so each can be installed as a PWA (scoped to that folder).
- Before pushing: open each page locally, check for broken links, then commit with a clear message.

# Part 2: What exists (state as of 2 Jan 2027)

## What it is

A static family learning site: plain HTML/CSS/JS, no build step, no framework, served by GitHub Pages from the repo root on `main`.
All links are relative, so it works at `/learn/` on GitHub Pages and later on a custom domain.

- Home page `index.html`: "Who's learning?" picker (reads `children.json`), plus links to the **Languages** hub and **Bible Lab**.
- One folder per child, each with a subject picker driven by `manifest.json`, plus its own web manifest, icons and service worker so it installs as an app (PWA) on iPad.
- Progress is saved on the device in `localStorage`, one key per tool, prefixed `<slug>:<subject>:<tool>:`.

## Learners

| slug | colour / icon | Subjects |
|------|---------------|----------|
| ember | orange / flame | English, Maths, Science, History, Geography, French, Weekly packs, Mandarin |
| ninja | purple / swords | English, Maths, French, Mandarin, Music |
| bingo | blue / paw | English, Maths, French, Mandarin, Music |
| heeler | green / star | Echo, French, Mandarin (was "Bandit", renamed) |

Privacy: slugs and labels only, never real names, schools or personal data. Commit as lodehub with its no-reply email.

## Site features (shared engine: `assets/style.css`, `assets/ui.js`, `assets/back.js`)

- **Subject pages** show up to three sections: **Explore** (first-principles journeys, `"strand": "explore"`), **Practise** (HTML tools) and **Print** (PDFs and worksheets attached to a tool via `"print"`).
- **All printables** shelf on each child's page, grouped by subject.
- **Archive** toggle: `"status": "archived"` hides finished work without moving files (URLs and saved progress keep working). Grouped by year, then `topic`. Older items were archived to keep the latest two per subject for ember, ninja and bingo.
- **This week** box: manifest top-level `"currentWeek": N`; items tagged `"week": N` show at the top with a tick each. Optional `"checkin"` path adds the half-term check-in link. Currently only ember uses it (`currentWeek: 10`).
- **Print all this week** (`assets/print-week/?child=<slug>`): when two or more This-week items have a worksheet, the box shows a "Print all N worksheets" row. The page joins every current-week PDF (`print` or type "pdf") into one PDF in the browser (pdf-lib 1.17.1, MIT, vendored), in subject order, with ticks to leave sheets out and an optional blank page so each subject starts on a fresh sheet when printing double-sided. Reads the manifest, so nothing to update week to week.
- **Back button** on every tool via `back.js` (needed when installed as an app).
- **Offline and slow wifi** (`<slug>/sw.js`, one identical copy per child, cache `learn-v2`): pages and data wait at most 3 s for the network, then use the saved copy. After install, every current tool in the manifest (page, scripts, styles and the JSON its engine loads) is saved in the background, so it opens offline without being visited first. When changing it, edit one copy and copy it to the other three; bump `CACHE` only if old caches must be thrown away.
- **Fonts are self-hosted** in `assets/fonts/` (latin + latin-ext woff2 and one CSS per font set). Never link fonts.googleapis.com: it slows the first paint, fails offline and leaks visits to Google. To add a font, download it the same way and link `assets/fonts/<name>.css`.
- **Explore strand** style: rooms at the child's own pace, "predict first" before each reveal, an interactive, a "Big idea" box, a notebook prompt saved on the device. No scores.

## Content by learner

### Ember (secondary, weekly homework rhythm, currently Week 10 = first week of spring term)
- Maths Challenge page (`ember/maths/jmc/`, home-page link "JMC"): countdown to the UKMT Junior Mathematical Challenge, links to UKMT's own paper PDFs (links only; papers, answers and solutions are never copied into the repo), and a hand-in form: 25 answers with a sure / not sure / guessed tag each, timed or not, sent through `send.js` (tool `jmc`). No answer key on the page. Feedback sheets for it may go in `ember/maths/jmc/feedback/`.
Current (Week 10, first week of spring term, w/c 4 Jan 2027): the Week 9 holiday review tools carried forward, barely used over the holiday and no spring topics known yet. Re-tagged week 10, wording changed from "optional holiday review" to "first week back", PDFs reprinted; folders keep their week9-* names so URLs and saved progress keep working. Topic "Autumn review" for Maths and Science. All on the Practice engine with a `?print` written paper:
- Maths holiday mix: midpoint (add, then halve), the sign of the gradient, x-axis crossings (y = 0), reflecting in x = a / y = b, discrete vs continuous, ≤ class boundaries, pie charts. AQA 8300/1H Nov 2021 Q9 (octagon, lines of symmetry) and 2H June 2023 Q16 on screen; 3H June 2023 Q9 (pie chart) on paper (`maths/week9-holiday-mix/`)
- Science holiday chains: the Group 7 arrow, observations, the term's Because Chains (breathing, diver, spanner, hydraulic jack with the word "pressure"). AQA 8462/1H June 2019 Q01.5 and June 2018 Q07.1 on screen; June 2022 Q05.1 on paper (`science/week9-holiday-chains/`)
- English holiday review: Fezziwig's party, joy and happiness, Quote, effect, So What (AQA 8702/1N Nov 2021 Q02, *A Christmas Carol* Chapter 2 extract; extract-only version) (`english/week9-fezziwig/`)
- History holiday review: why did the Spanish win? So What? (facts A4–A8, B2–B7 in one place; one full paragraph on screen; three-paragraph answer + claim check on paper) (`history/week9-holiday-why-cortes/`)
- French Week 8: ça va être + adjective and the near future (`french/week8-ca-va-etre/`) stays current (week 8 tag, outside the This-week box): no new French topic.
- Geography Week 5 (`geography/week5-curitiba/`) stays current (week 5 tag, outside the This-week box) until a new topic arrives.
- **History reading shelf** (`history/reading/`, always current, also a "Read" row in her home links): Reading shelf engine. Peasants' Revolt (World History Encyclopedia, full text, CC BY-NC-SA, credited) plus reading guides with links for three History Today Black Death articles (Ziegler Parts I and II, Benedictow).

Archived at the start of Week 9 (Autumn):
- English Week 8: the deathbed; Maths Week 8: types of data; Science Week 8: group trends; History Week 8: why Cortés won (all + PDFs)
- Maths autumn assessment revision (test was Tue 15 Dec): `maths/test-graphs-data/` (+ PDF), under "Autumn assessment"

Archived at the start of Week 8 (Autumn):
- English Week 7: the Cratchits; Maths Week 7: x on both sides; Science Week 7: periodic table; History Week 7: the Aztecs (all + PDFs)
- French Week 5: les films (+ PDF)

Archived at the start of Week 7 (Autumn; Week 6 ran two weeks, 23 Nov–4 Dec):
- English Week 6: Belle; Maths Week 6: gradient; Science Week 6: liquid pressure; History Week 6: Peasants' Revolt (all + PDFs)
- Science: filling the test gaps (`science/test-gaps/`, + PDF), under "Autumn assessment"

Archived at the start of Week 6 (Autumn):
- English Week 5: the lonely school; Maths Week 5: straight lines; Science Week 5: volume and pressure; History Week 5: Black Death money and work (all + PDFs)
- Science autumn assessment revision (test was Wed 18 Nov): `science/test-pressure/`, `test-digestion/`, `test-contact-forces/`, `test-breathing/`, `test-mock/` (+ mock PDF), `test-equations/` (+ PDF)

Archived at the start of Week 5 (Autumn):
- English Week 4: the empty town; Maths Week 4: dividing fractions; Science Week 4: moments and the lever chain; History Week 4: the Black Death and History "Black Death: what changed?" (all + PDFs)
- Geography Week 3 and Week 3 plus (megacities); French Week 2 (verbs and extending a sentence)

Archived earlier, at the start of Week 4 (Autumn):
- English Week 3: symbolism in *Tsunami Girl* (+ PDF)
- Maths Week 3: multiplying fractions, with working and a check (+ PDF)
- Science Week 3: forces and the Because Chain (+ PDF)
- History Week 3: the Black Death (So What?) (+ PDF)
- Geography Week 3: megacities, evidence and a judgement (+ PDF)
- Week 3 homework pack, full, with parent answers (PDF, `weekly/pdfs/`)
- Week 3 plus for English, Maths, Science and History (see below)

Always current (not tied to a week):
- Half-term check-in: how is each subject going? (`weekly/check-in/`)
- **What I learned today** (`weekly/today/`): daily recall, subject + 3–5 key words + one explaining sentence, sent to the parent's sheet. A separate optional "Want to know more?" box below lets the child ask for more explanation or practice on any topic; it is sent as a Daily row with Key words `(wants more: <choice>)` and does not count as that day's recall.
- **Feedback** (`feedback/feedback.json` + `feedback/index.html`): feedback written *to her* on marked work. Each entry `{id, date, subject, title, tool: "<subject>/<tool>/", mark?, summary, next, items[{block, q, mark, good, fix, model}]}`. Practice tools show the latest entry for their tool at the top and each item under its question (matched by block id); the Feedback page lists everything, with a "New" badge. Public, so codename only: no real name, school, teachers, level estimates or parent notes.
- **Daily card**: manifest top-level `daily: {path, key}` puts a "What did you learn today?" card at the very top of the child's page: Write it / Nothing today buttons, a Mon–Fri strip (filled = written, dashed = nothing new), calm wording when done or at weekends. It reads `<key>days` written by the daily page. ember uses it.
- **Home links**: manifest top-level `links: [{badge, title, path, feed?}]` add permanent rows to the This-week box (ember: My feedback with an "N new" count from `feed`).
- **Answer sending** (LearnSend): Practice tools, Explore: Forces from scratch, Explore: Moments from scratch and the daily page send her answers, first wrong tries, predictions, notebook entries and self-marks to the parent's private sheet. **Feedback reads** are sent too: the Feedback page sends one row each time it is opened plus one per entry once that card has sat in the middle of the screen for 3 s (subject `feedback`, type `seen`); Practice tools send one `feedback-read` row per tool saying whether the top feedback box and how many question feedback boxes were on screen for 3 s.
- **Week 3 plus** (optional extra, tagged week 3; archived at Week 4 except Geography): English, Maths, Science, History and Geography rebuilt on real AQA past-paper questions with the Practice engine, each with a `?print` written paper (`<subject>/week3plus-*/`).

Also current: French Lab, French Role-play, Mandarin Lab, Mandarin Role-play, and **Explore: "Why triangles know things", trigonometry from scratch** with **printable trigonometry sheets** (`maths/trig-sheets/`: 4 A4 pages, 20 questions, 87 marks, building on the Explore rooms from side ratios to exact values, ending with two real AQA Higher questions; HTML source prints to `trigonometry-4-pages.pdf`, `?answers` adds the answer pages, also saved as `trigonometry-answers.pdf`), and **Explore: "Forces from scratch"** (`science/explore-forces/`): ten rooms from what a force is to terminal velocity (naming forces, mass and weight, resultant force, zero resultant, acceleration, air resistance, a live skydive with free-body diagrams), ending with the AQA June 2025 skydiver question and its mark scheme. **Explore: "Moments from scratch"** (`science/explore-moments/`): seven rooms (turning forces and the pivot, M = F d in N m with the cm trap, perpendicular distance, clockwise and anticlockwise, the principle of moments on a see-saw, the lever chain, look back), with AQA 8463/2H June 2023 Q03.1, June 2024 Q02.5–Q02.7 and June 2019 Q10.1 (self-marked).

Archived: English Weeks 1–2 (language analysis); Maths Algebra Quest, Sign Squad, Forming and solving equations, Weeks 1–2; Science B4 Organisms (lungs and gas exchange, breathing, drugs/alcohol/smoking, nutrients and food tests, Weeks 1–2); History Rome 14-day revision road, Roman life and equality, So What? coaching, writing task 2 (Roman childhood), Tie it back to the question, Week 2 PDF; Geography megacities Weeks 1–2.

### Ninja (upper primary, Year 5/6)
- Maths: Mean, median, mode and area; Cancelling: percentages and ratios. Archived: Football stats (+ quiz), Shape Up: area formulas.
- Explore: "Letters that stand for numbers", algebra from scratch; "Detective and Machine", logic and pattern puzzles; "How much space?", volume from scratch (builds on perimeter and area: counting cubes, area of the floor × height, cm³ and litres, same volume vs surface area, the doubling trap, prisms).
- English: **Reading Detective** (`english/reading-moves/`, KS2 reading moves: question words decoder, impressions = trait + proof with a be-the-marker step, "give two ways" sorting, tap-the-sentence find-it-first; all passages original; `?print` 2-page paper with answers PDF); Answer it the way the question asks; Grammar Workshop (Year 5 and 6); **Spelling test: the tricky ones** (`english/spelling-test/`, 26 Year 5/6 statutory words in three patterns: double letters, hidden vowels, rule-breakers).
- Music: **Explore: "Key signatures from scratch"** (`music/explore-key-signatures/`, subject icon `music` in ui.js): ten rooms, why key signatures exist, order of sharps (the family sentence *Flies Cannot Go Down An Empty Bottle*), last sharp + up one, order of flats (same sentence backwards), second-to-last flat and one flat = F, the circle of fifths (clockwise, +1 sharp, the sentence lit up on the circle) and fourths (anticlockwise, +1 flat), enharmonic keys at the bottom, a Key spotter (treble/bass, read the staff or how many, missed keys return 3 questions later, gold after 3 clean rights), look back. Staves drawn in SVG, scales played with Web Audio.
- Music: **Grade 5 theory** (topic "Grade 5 theory", ABRSM-style syllabus, 10 pages + mock, all wording and exercises original): `music/g5-clefs/` (alto and tenor clefs), `g5-rhythm/` (simple, compound and irregular time, tuplets, rests, grouping, converting simple and compound), `g5-scales/` (major, harmonic, melodic and natural minor, degrees), `g5-keys/` (up to 6 sharps/flats in 4 clefs, relatives, finding the key of a melody), `g5-intervals/` (incl. compound), `g5-transposition/` (B♭/A clarinet, B♭ trumpet, F horn, cor anglais; key signatures; spot the mistakes), `g5-chords/` (I, II, IV, V with a/b/c), `g5-cadences/` (perfect, plagal, imperfect; choosing chords for a melody), `g5-instruments/`, `g5-terms/` (Italian, French, German terms and drawn signs), `g5-mock/` (about 50 fresh questions in 8 sections from every topic's `exam` generators plus an original piano piece "in context"; answers only at the end, per-section score, history saved). Each topic page has rooms with predict-first questions and a drill (mode chips, missed questions return 3 later, "right first time of last 20").
- French Lab, French Role-play, Mandarin Lab, Mandarin Role-play.

### Bingo (lower primary, Year 3)
- Maths: **Take away across 10** (`maths/back-to-ten/`: the 36 teen take-aways that cross 10 (11 − 2 … 18 − 9), learnt **by rote**, not worked out (parent's choice, Dec 2026: no strategy, no counting). Built on the adding facts she already knows (15 − 8 ↔ 8 + 7 = 15). "Say them" tab: chant a set (−9, −8 … −2) as pairs, "8 + 7 = 15, 15 − 8 = 7", with the device voice, then hide some / hide all take-away answers and peek. Play has three steps: 1 Adding (8 + 7), 2 Add, then take away (the adding fact, then its one or two take-aways with the adding fact shown above, working through all families, favouring unseen or missed ones), 3 All mixed (30% adding, a few new facts at a time arriving as their family, nothing shown). Each question has a 4 s bar (5 s for adding); within it = ⚡ quick; if she stops to think, the answer is shown and spoken, she types it, and it returns 2 and 5 questions later; a wrong key shows and says the answer. A take-away turns gold after 4 quick answers in step 3 (one per round). Saved under `rote`). **Take away across any ten** (`maths/back-to-tens/`, the follow-on: two-digit minus one digit crossing a ten, e.g. 27 − 8, 45 − 7, same "back to the ten, then the rest" strategy. Learn tab: a "ten more" ladder (15 − 8 = 7, 25 − 8 = 17, 35 − 8 = 27…) then 27 − 8, 45 − 7, 33 − 5, 52 − 6, 81 − 4 on tens rods and ones cubes with a number line. Play has six steps: warm up (teen facts), ten more (the teen fact shown as a helper), back to the ten (27 − 7, 40 − 3), split it (guided), blocks (tap to cross out), on my own; same clue timing and come-back rules. My facts tracks the 36 patterns (…5 − 8), gold after 3 clean rights in steps 5–6 in any ten). Times tables 2s and 5s; Times tables 1 to 10; **Times tables mix** (`maths/tables-mix/`: 3s, 4s, 6s, 7s, 8s, 9s mixed, no timer, rounds of 12; a clue button fades in after 9 s of quiet and the first clue opens itself at 22 s; clues are rhymes (6 × 6, 8 × 8, 6 × 8, 5-6-7-8, 1-2-3-4), the 9s finger trick, flip, double-double(-double), count in 3s, 5 × n + n, 5 + 2 split; missed facts come back 3 questions later; My facts grid turns gold after 3 clean rights). Archived: Times Table Blast Off 3s and 4s, Match & Blast, Say it then flip it, Climb the threes/fours, Threes Bakery.
- Explore: "Secret Number and Pattern Train", thinking puzzles.
- English: **Story Detective** (`english/story-detective/`, KS1 reading moves: read to the end (first-match traps), what does it tell us (inference), always tick a box (find the box that means the same), day detective (go back to each day); `?print` 1-page story with answers PDF; all passages original); Grammar and Writing Pack; English Quest; **Spelling test: my tricky words** (`english/spelling-test/`, 23 Year 3/4 statutory words in three patterns: say every sound, the quiet middle, odd bits).
- French Lab, French Role-play, Mandarin Lab, Mandarin Role-play.
- Music: **Piano notes by heart** (`music/note-reader/`, uses `assets/music/notation.js`): reading notes on the staff learnt **by rote**, like number facts (she passed Trinity Initial but keeps forgetting notes). Four sets in the Initial/Grade 1 range: Right hand C–G (Middle C position), Left hand C–F (bass), Treble high (A4–G5), Bass low (G2–E3), plus All mixed. "Say them" tab: the whole piano G2–A5 with the bass and treble staffs drawn as **one big staff** above it (11 lines, Middle C the dotted line between), every note straight above its key, the set in blue and the rest faded; "Pull them apart" shows the real grand staff (Middle C on a ledger under the treble or over the bass, same key); "Play and say them", "Walk up every note" (G2 to A5), hide names and tap a key to peek; clefs stay pinned when the strip scrolls on a phone; one landmark tip per set. Play: the note is shown on a grand staff (both clefs); "Name it" (a labelled C–B keyboard, any octave) or "Find it on the piano" (the whole G2–A5 keyboard, exact key; orange dot = Middle C). 15 notes a round, 5 s bar; slow or wrong = answer shown, played and said, she taps it, it returns 2 and 5 questions later. Gold after 4 quick answers in different rounds. Saved under `bingo:music:note-reader:`.

### Heeler (adult / fluent speaker)
- **Echo coach** (`echo/exam-coach/`): phone-first revision for the BSE and EACVI adult TTE theory exams, 21 topics on a 13-week path. Opens straight into today's round (5 to 7 min): a plain-English idea, recall a few cards later, then exam wording (jargon, true/false, single best answer). Saves after every tap; missed cards are re-explained and return; right answers return after 1, 3, 7, 16, 35, 70 days. Also Lessons, a numbers sheet, timed mocks and a progress code to move devices. Has its own web manifest so it installs as its own app; offline through `heeler/sw.js`. Content in `content-1.js` to `content-3.js` (week order at the end of `content-3.js`), drawings in `pics.js`. **Saved progress uses each item's position: add at the end, never reorder or delete.** All wording and drawings original; books cited by page only, never copied. The `src` line of a topic says which guidelines could not be opened and still need checking.
- French **Phrase Lab**: 12 weeks of everyday structures, rebuilt around real situations in Madagascar (audio removed).
- French **Verb Dials** (Language Lab level 4).
- French **Role-play: work in Madagascar** (`french-roleplay-madagascar.json`, 31 scenes): arriving and daily life (airport, taxi, guesthouse, market and pharmacy, SIM and mobile money, a meal with colleagues, falling ill), teaching nurse anaesthetists (skills, debriefs, theatre supervision, a quiet trainee, pre-op, spinal, WHO checklist, anaphylaxis and PPH drills, paediatric laryngospasm and doses, recovery handover, feedback), meetings and conferences (planning, director, curriculum, donated equipment, video call, conference talk, panel Q&A, networking, farewell speech).
- **Mainland Mandarin**: for a fluent Malaysian Chinese speaker; habits to swap, conversation moves, themes.

## Language Lab (`assets/lab/`, see its README.md)
One engine for any language: a language-neutral `blueprint.json` (10 stages, ~110 words, sentence frames with slots) plus one file per language (`french.json`, `mandarin.json`). Each child has a thin wrapper page with `data-lang="..."`.
- `lab.js` / `lab.css`: French Lab and Mandarin Lab (levels 1–3).
- `dials.js` + `french-dials.json`: Verb Dials (37 verbs, six tenses, transform / pick the form / 60-second speed round).
- `mainland.js` + `mainland.json`: Mainland Mandarin.
- `phrase-lab/`: Phrase Lab engine and content (`units.json`, `structures.json`).
- `roleplay.js` + `french-roleplay.json` / `mandarin-roleplay.json`: **Role-play**, speaking practice with a partner. 34 scenes per language over levels 1–3 (shops, café or noodle bar, market, train or taxi, party, zoo, doctor, family, town, routine, weather, festivals, directions, school, hotel, holidays, healthy living, technology, environment, future plans...): an English prompt, say it aloud, reveal the answer (Mandarin as characters with pinyin), self-mark. Printable scripts at `#/print`. On ember, ninja and bingo's French and Mandarin pages and the Languages hub. A wrapper can pick its own scenes file with `data-content` (Heeler's work-in-Madagascar set).

**Languages hub** at `/languages/` (driven by `languages/languages.json`): every language tool in level order, pick a person, same saved progress as their own page.

## Music engine (`assets/music/`)
- `notation.js` (`window.Music`): pitches (`parse("F#4")`, `name`, `midi`), keys (`sigMap`, `keyTonic`, `keyLabel`, `keys(n)`), `scale`, `interval`, `transpose`; pure-SVG drawing `staff({clef: treble|bass|alto|tenor|perc, key, time, items})` and `grand({key, time, treble, bass, labels, above})` (columns aligned by item index); items take `p, d (w h q e s), dot, rest, b (beam id), tie, tup, bar, cls, id (tappable), txt, above`. Web Audio `play(seq)` and `chord(ps)`.
- `page.js` (`window.Page`): rooms nav, predict-first `.opts[data-answer]`, notebook `textarea[data-note]`, `data-play`/`data-chord`/`data-chords` buttons, `[data-staff]`/`[data-grand]` JSON, and `drill(el, {id, modes})` where each generator returns `{id, html, opts, ans | tap:{ans}, why, hint, play?, one?}`.
- `music.css`, plus `g5/` (one generator file per Grade 5 topic; `chords.js` holds chords and cadences). Each exposes `G5.<topic>.modes` and `.exam`.

## Practice engine (`assets/practice/`, see its README.md)
Real exam questions (exact wording, source label, cropped figures) with instant marking, step-by-step methods, tap-in-order chains and level ladders, and on-screen writing the learner marks against the real mark scheme. One `content.json` per tool drives both the page and the printable paper (open with `?print`, print to A4 PDF). First used for Ember's Week 3 plus.

## Bible Lab (`/bible/`, engine in `assets/bible/`, see its README.md)
Family Bible study: one book a month, about a chapter a week, five ~10-minute sessions per week (Read, Dig, Principle, Live it, Check-in), plus per-person verse memory with spaced review.
- Written: **Philippians** (Nov 2026), **Ruth** (Dec 2026), **James** (Jan 2027), each `bible/<book>/season.json`.
- Planned in `bible/bible.json`, not yet written: Jonah (Feb 2027), 1 Peter, Colossians, Ephesians, 1 John, Habakkuk, Titus, Galatians, 1 Thessalonians (Oct 2027).
- NIV (Anglicised) copyright limit: only memory verses and cross-references are embedded; passages are read from the family's Bibles. Running total: **53 NIV verses** used (limit 500). Keep this count updated when adding books.

## How to add things (quick reference)
- **New tool**: create `<slug>/<subject>/<tool>/index.html` (include `../../../assets/back.js`), then add one entry to `<slug>/manifest.json`:
  `{ title, path, type: "html"|"pdf", year, status: "current", topic?, strand?, week?, print?, printTitle? }`. Never hand-edit picker HTML.
- **New week for Ember**: bump `currentWeek`, tag new items with `"week": N`, archive last week's.
- **New Bible book**: write `bible/<id>/season.json` like `philippians/season.json`, add to `seasons`, point the month's `plan` entry at it. Next due: **Jonah for Feb 2027**.
- **New language**: copy `french.json`, translate, add a wrapper page.

## Git history in brief
PRs #1–#30 all merged to `main`. Rough order: initial hub and conventions → first maths/science/English tools → Practise/Print split, printables shelf and archive (#2) → Ember Weeks 1–3 and history coaching (#3–#14) → Ninja/Bingo maths and English (#9–#16) → archive tidy-up (#17) → site restore after an accidental merge of an old local commit (#18) → Heeler added and language tools (#19–#23) → Languages hub (#24) → Bible Lab (#25) → Explore strand (#26–#28) → This-week box and half-term check-in (#29) → French and Mandarin Role-play (#30) → Heeler's work-in-Madagascar role-play (#31) → Ninja's volume Explore journey → Ember's forces Explore → Role-play expanded (34 French, 34 Mandarin, 31 Madagascar scenes) → fonts self-hosted, service worker with 3 s timeout and offline warm-up.

## Working locally
```bash
git clone https://github.com/lodehub/learn.git && cd learn
```
```bash
git config user.email   # must be 107417864+lodehub@users.noreply.github.com
```
```bash
python3 -m http.server 8000   # then open http://localhost:8000/
```
- Pull before starting (`git pull origin main`): the last local-commit accident (#18) came from merging stale local history.
- Check pages locally for broken links before pushing.
