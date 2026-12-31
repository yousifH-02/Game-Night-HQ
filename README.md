# Game Night HQ

**A reusable, browser-based party-game hub for three teams.**

[Play the live app](https://yousifh-02.github.io/game-night-hq/) · [Portfolio](https://yousifh-02.github.io/)

Built to make family game nights easier to host. The app brings category trivia, survey guessing, progressive multiple-choice rounds, a festive auction with virtual budgets, flag identification, and matching games into one customizable interface.

## Highlights

- Three customizable teams, per-game scores, and an overall leaderboard.
- Host-friendly controls, focused full-screen game sessions, and turn-based gameplay.
- Editable games and question banks in the Game Studio.
- Seasonal themes for Christmas, Halloween, Thanksgiving, birthdays, and classic play.
- Local browser persistence for scores, settings, games, and session progress, with import/export backups.
- Responsive HTML/CSS and JavaScript; no account or backend is required.

## Source map

| File | Responsibility |
| --- | --- |
| [app.js](app.js) | Application state, scoring, navigation, game studio, and game rendering |
| [hotseat.js](hotseat.js) | Progressive quiz state machine, answer locking, lifelines, and feedback |
| [data.js](data.js) | Starter question banks, game configurations, and flag metadata |
| [styles.css](styles.css) | Responsive layout, themes, and game mode |
| [photos/credits.txt](photos/credits.txt) | Attribution for bundled historical photos |

## Run locally

From this repository's root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/` and choose a game. No build step is required. Save or export a backup before resetting browser data.

This standalone repository contains the app previously published in the [portfolio repository](https://github.com/yousifH-02/yousifH-02.github.io/tree/main/public/game-night-hq). The live deployment remains there.
