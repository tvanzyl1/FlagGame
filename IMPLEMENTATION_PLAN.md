# Flag Game — Implementation Plan

## Goal

Build a small, mobile-first flag flashcard game that runs as a static website on GitHub Pages. A player chooses a game type and round length, plays without an account, and sees a clear score at the end.

## Product decisions for the first version

- Support the three requested modes:
  1. **Casual guess:** show a flag, let the player think of the country, then flip/reveal the name. After revealing, the player taps **Got it** or **Missed it** so this mode can be scored.
  2. **Pick the country:** show one flag and four country-name choices.
  3. **Pick the flag:** show a country name and four flag choices.
- Offer round lengths of **10, 20, 50, or all available countries**. Disable lengths larger than the current question pool.
- Draw questions without repeats within a round. Shuffle answer order and use three distinct distractors.
- Lock an answer after selection, show whether it was correct, then offer **Next**. Do not score unanswered questions.
- End with correct, incorrect, total, and percentage correct; offer **Review missed flags** and **Play again**.
- Keep the first release to countries in the chosen dataset. Treat territories and dependencies as a later data expansion rather than mixing them into the initial score pool.

## Flag and country data

The Worldometer page is a useful reference for country names and lists 195 countries: [Flags of the World — Worldometer](https://www.worldometers.info/geography/flags-of-the-world/). Use it to cross-check the displayed names and coverage.

Do not assume that images being viewable or downloadable from a page makes them free to redistribute. The usage terms for Worldometer’s flag images could not be verified during planning. For bundled assets, prefer the [lipis/flag-icons SVG collection](https://github.com/lipis/flag-icons), which identifies its license as MIT. Before copying assets into this project, pin a specific upstream release/commit, inspect its included license, preserve the required copyright/license notice, and verify that every selected SVG and country mapping is present. If Worldometer images are chosen instead, verify their redistribution terms first and record the permission or license in the project.

Proposed data layout:

- `public/assets/flags/{iso2}.svg` — locally hosted flag SVGs, named with lower-case ISO 3166-1 alpha-2 codes (for example, `au.svg`).
- `src/data/countries.json` — records with `code`, `name`, and `flagPath`; optional `region` can support future filters.
- `THIRD_PARTY_NOTICES.md` — upstream project, version/commit, license text or link, and attribution notes.

Keep data separate from UI code. Validate that country codes are unique, every record has a name and matching SVG, and the pool has at least four countries for multiple-choice modes. Use the ISO code as the stable key; do not build logic around display-name spelling.

## Suggested implementation

Use plain HTML, CSS, and modern JavaScript modules (or TypeScript if desired) with no server or account requirement. A lightweight static build is sufficient; avoid runtime API calls so a deployed game works offline after its files load and does not depend on a third-party flag host.

Suggested project structure:

```text
/
  index.html
  src/
    main.js
    game.js
    data/countries.json
    styles.css
  public/
    assets/flags/
  THIRD_PARTY_NOTICES.md
  README.md
  .github/workflows/deploy.yml
```

Core game state should include selected mode, round size, a shuffled question queue, current question index, correct/incorrect counts, and current answer/reveal state. Keep question generation, scoring, and presentation as separate functions so all three modes share the same round and summary logic.

## Mobile experience and accessibility

- Design for a narrow phone viewport first; keep the active question and main action visible without scrolling where practical.
- Use large tap targets (at least 44 by 44 CSS pixels), responsive flag sizing, and clear progress such as “Question 3 of 10”.
- Give flag images useful alternative text when the answer is revealed; when hidden in quiz modes, avoid exposing the answer in the image alt text.
- Make every action keyboard-operable, use semantic buttons and visible focus, announce answer feedback/progress accessibly, and do not rely on color alone to communicate correctness.
- Respect reduced-motion preferences for the card flip and provide a non-animated reveal behavior.

## Delivery milestones

1. **Data and assets:** choose/pin the SVG source, add the license notice, create the country dictionary, and check country-to-asset coverage.
2. **Round setup:** build the mobile start screen with mode and round-length selection and sensible disabled states.
3. **Question loop:** implement randomized no-repeat rounds, all three question layouts, answer/reveal handling, feedback, and progress.
4. **Scoring and review:** implement round summary, accuracy calculation, missed-question review, and replay.
5. **Polish and publish:** add responsive/accessibility details, project instructions, and GitHub Pages deployment configuration.

## GitHub Pages deployment

Publish the built static output from the repository’s default branch using GitHub Actions and GitHub Pages’ artifact deployment workflow. Store the site in the repository (not a server). Configure the build for the Pages base path so asset links work when hosted at `https://<owner>.github.io/<repository>/`. Document the one-time repository Pages setup and how to run a local preview in `README.md`.

## Acceptance criteria

- A player can start each of the three modes and choose a supported round length.
- A round has exactly the requested number of distinct questions when that many countries are available.
- Each multiple-choice question has four distinct choices and exactly one correct choice.
- Casual mode reveals the answer and lets the player self-report correct or missed.
- Each completed question contributes once to the score; the final summary reports correct, incorrect, total, and percentage accurately.
- The game is usable on a phone, does not require a login or backend, and can be deployed from the repository to GitHub Pages.
- All bundled flag assets have a recorded source/license, and country records resolve to local assets.

## Open decisions to settle during implementation

- Whether to add a **pass / skip** action and count it separately from incorrect answers.
- Whether **all** means the whole initial country list or includes territories once that dataset is added.
- Whether to persist best scores locally; the initial plan keeps only the current round in memory.

