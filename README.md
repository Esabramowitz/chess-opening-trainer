# OpeningLab — chess opening trainer

OpeningLab is a fully static, free-to-host opening practice website. It has no account service, backend, API key, framework, or build step.

## Run locally

You need Python 3 for the simple development web server (or use any static HTTP server).

```powershell
cd chess-opening-trainer
python -m http.server 8000
```

Open **http://localhost:8000/**. Do not open index.html directly: browsers may block local JavaScript module imports.

## Publish using GitHub Pages

1. Commit and push to your chosen branch, usually main.
2. On GitHub, open **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**, select main and /(root), then Save.
4. After deployment, open https://esabramowitz.github.io/chess-opening-trainer/

All links and scripts use relative paths; the site is compatible with repository-based GitHub Pages URLs. The included .nojekyll file tells GitHub Pages to serve the files directly.

## Practice

- Choose one of 16 openings. The first version includes 53 curated representative lines, not all known opening theory.
- Play White, Black, or both sides. The computer plays legal variations in the selected repertoire — it is not a general chess engine.
- Adaptive mode begins with short recognition sessions and unlocks deeper levels after **two consecutive error-free, unassisted adaptive sessions** for that opening and side. Main-line, randomized common variations and weaker-position options change computer choices. Manual depths do not change level progression.
- Playable moves outside the selected repertoire are rejected (the board is unchanged). If a move is in another included opening, you'll see that opening's name. Other legal moves are not rated as good or bad; there is no Stockfish integration in this release.
- Use Hint for a visual arrow and explanation or Show move to play the first theoretical move. Both are considered assistance. Always-on hints are for learning, so use on-request or no-hints to qualify for level advancement.
- Full included theory ends at the last move of a curated line. Adaptive depth ends at its training checkpoint, or earlier if the selected line is shorter.
- Click to move or use desktop drag-and-drop. Mobile supports tap-to-move. Right-click marks squares, or drag with the right mouse button to draw arrows. History is read-only until you return to the live position.
- The optional Lichess Masters explorer button requests live game statistics for the current position. It needs internet access and may fail if the service rate-limits or blocks the request; the trainer works without it. Randomized practice uses the curated lines, not statistical frequency weights.

## Progress

Progress is recorded independently for each opening and side using browser localStorage. The site's Progress page shows unassisted accuracy, attempts, levels, and completed sessions. Mistakes count as attempts; assisted correct moves do not count toward unassisted accuracy. A user can export a JSON backup, import it, or reset their progress. There is no server-side data storage or user account. Clearing browser data can remove progress.

## Project structure

- `index.html`: main interface and sections
- `styles.css`: responsive layout and dark/light themes
- `src/chess.js`: dependency-free legal move generator, FEN, SAN, castling, en passant, promotion, check and move history
- `src/openings.js`: opening definitions, prefix tree, and move explanations
- `src/pieces.js`: original vector chess piece artwork
- `src/progress.js`: adaptive progression, backup validation and localStorage
- `src/app.js`: practice session, board rendering, variation selection, feedback, library and progress UI
- `tests/chess.test.js`: rules, standard perft benchmarks, data validation and progression tests; `tests/session.test.js` simulates UI session flows

## Add an opening

Edit `src/openings.js`. Each item is defined with:

```js
opening(
  'unique-id',
  'Opening Name',
  'w', // suggested learning side: 'w' or 'b'
  'C00', // ECO classification
  'Short description.',
  'Strategic goals.',
  3, // recognition ply: 1 ply is one player's move
  [
    line('Variation name', 'e2e4 e7e5 g1f3'),
    line('Another variation', 'e2e4 e7e5 f1c4')
  ]
)
```

Move sequences are UCI coordinates, including promotion suffixes as needed. All lines in an opening become a prefix tree. Every known continuation at the current node is accepted; computer choices are bounded to the selected repertoire. For a new explanation, edit the `positionNotes` map. Generic notes are used when a move-specific explanation is not provided. Transpositions are not automatically merged within a repertoire tree, so add those move orders explicitly.

Run the test suite after changing the data (requires Node.js 20+ but no npm install):

```powershell
npm test
```

## Scope and future work

This version intentionally uses curated, finite opening lines rather than a comprehensive theory book or an engine. Potential extensions include Stockfish (with proper upstream license compliance), larger opening datasets, spaced-repetition scheduling, recognition quizzes, position-specific explanations and transposition-aware training. Optional move popularity data is sourced live from the Lichess Opening Explorer; the core site generates no network requests for gameplay.

