# Nia's Game Jam: Unit 8 practice games

Practice games for Grade 8 math, Unit 8: Probability (Ontario: D2.1, D2.2).
Nia and her team build a video game over a weekend game jam: they sort playtesters, build characters, test dice and spinner mechanics, balance random power-ups and draft cards. There is one game for each of the 5 lessons, plus a mid-unit boss and a unit review boss.
It is built the same way as the Unit 6 game (gdrutz-blip/unit6game).

- Plain HTML, CSS and JavaScript. No frameworks, no build step, no backend.
- No logins and no student data. Stars are saved in `localStorage` on the device only.
  The Content-Security-Policy (`connect-src 'none'`) stops the pages from sending anything anywhere.
- Calculators are allowed in this unit: every game has a 🧮 Calculator and a 📐 Toolkit with the unit's probability rules.
- Probabilities can be typed as a fraction (3/10, or unreduced like 6/20), a decimal (0.3) or a percent (30% or 30 %).
  Repeating decimals need at least 2 digits that count (0.17, 0.167 or 16.7% for 1/6); decimals that end (3/8 = 0.375) must be exact. Counts are whole numbers.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home screen: the game jam board, one tile per game. A tile gets a star once that game is completed. |
| `player-sort/` | Lesson 1: Player Sort. Venn diagrams: “only”, “both”, “neither”, P(A and B), P(A or B), P(not A), one 3-circle diagram. |
| `character-builder/` | Lesson 2: Character Builder. Counting principle, tree diagrams, sample spaces, the 36 outcomes for two dice. |
| `playtest-lab/` | Lesson 3: Playtest Lab. Theoretical vs experimental probability, expected counts, a Run 10 / 100 / 1000 trial simulator. |
| `halfway-build/` | Mid-unit · Boss: Halfway Build. Mixed review of Lessons 1 to 3, with a “Which tool?” question. |
| `power-ups/` | Lesson 4: Power-Ups. Independent events, P(at least one) = 1 − P(none), expected counts, a two-round tree. |
| `card-draft/` | Lesson 5: Card Draft. Dependent events: without replacement, with vs without, a tree with changing branches. |
| `launch-day/` | Unit review · Boss: Launch Day. Two questions from each lesson in the order of the test, plus “Which tool?”. |
| `teacher/` | Teacher page: how to use the site, games by lesson and expectation, privacy notes. |
| `assets/js/common.js` | Shared code: name list, answer checking (numbers, probabilities in any equivalent form, choices), fraction helpers, saved stars, and the round engine (hint after one wrong try, worked solution after two). |
| `assets/js/figures.js` | The diagrams, drawn as SVG with text descriptions: 2- and 3-circle Venn diagrams, tree diagrams, spinners, bags of tiles or marbles, a row of cards, the 6 × 6 dice grid. |
| `assets/js/calculator.js` | The 🧮 Calculator panel (closed by default). Set `ENABLED = false` to turn it off for the whole site. |
| `assets/js/toolkit.js` | The 📐 Toolkit panel: probability basics, Venn diagrams, counting, theoretical vs experimental, two events, fraction/decimal/percent, “Which tool?”. |
| `assets/js/lessons/l1.js` to `l5.js` | Each lesson's question generators, hints and worked solutions. |
| `assets/js/lessons/boss.js` | The two boss rounds, built from the lesson questions plus “Which tool?” questions. |
| `assets/js/play.js` | Starts the round for the game named on the page. |
| `assets/css/style.css` | All styles. |
| `tests/check-questions.js` | Builds thousands of random questions and checks every answer, in every equivalent form, passes its own checker. |

## Put it online with GitHub Pages

1. In the repo, open **Settings → Pages**. Under **Build and deployment**, pick **Deploy from a branch**, then branch `main` and folder `/ (root)`, and press **Save**.
2. After a few minutes the site is at https://gdrutz-blip.github.io/unit8game/.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Check the questions

```bash
node tests/check-questions.js        # 2000 random questions per question type
node tests/check-questions.js 5000   # more
```

For every question it checks that the right answer passes, that each probability also passes as an unreduced fraction, a decimal and a percent, that a nearby wrong answer is rejected, and that no text has NaN, a Unicode fraction character (like the one-half sign) or a comma in a big number. It also scans every file in the site for Unicode fraction characters.

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Adding or changing a question

Each lesson file registers `U8.BANK.lN = make(index, nextName)`, which returns question `index` (0 to 5) of the round.
Most questions are a `new U.Q({ ... })` with a prompt, an optional diagram from `U.fig`, the answer fields, common mistakes with their feedback, a hint and a worked solution.
A probability field is `{ kind: 'prob', answer: [3, 10] }`: store the answer as a fraction `[top, bottom]` (it doesn't need to be in lowest terms). Mistakes are fractions too.
A count field is `{ kind: 'num', answer: 24 }`. A multiple-choice field is `{ kind: 'choice', options: [...], answer: index }`.
Use `U.ptxt([6, 36])` in worked solutions: it shows `6/36 = 1/6 ≈ 16.7%`.
A question can wire up its own buttons with `onRender(container)` (the Playtest Lab simulator does this).
Run the test after any change.
