# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Product

OV Board Game is an offline-capable static PWA holding several pass-and-play board games on one phone or tablet. Requirements, scope and milestones (in Vietnamese): @docs/prd.md

- Out of scope: online play, accounts or any backend, games with hidden hands, commercial board game names or art.
- UI text and code comments are written in Vietnamese.
- Minimise taps: the app does anything that needs no player decision, except moving a piece, which the player taps so it feels like a real board.

## Commands

```bash
npm run dev                                   # http://localhost:3000 (no service worker)
npm test                                      # rules + boardgame.io tests
npx tsx --test lib/ca-ngua/rules.test.ts      # one file
npx tsx --test --test-name-pattern="<name>" lib/ca-ngua/*.test.ts   # one test
npx tsc --noEmit                              # type check (no linter is configured)
npm run build                                 # static export to out/, then generates out/sw.js
npm start                                     # serve out/
```

The `test` script only globs `lib/ca-ngua/*.test.ts`; widen it when adding a game, or its tests are silently skipped.

## Architecture

Three layers per game, each depending only on the one before it:

1. `lib/<game>/rules.ts`: pure functions over a plain `State`, no React or boardgame.io. All rule changes go here. Illegal actions return the same object, which callers detect by identity.
2. `lib/<game>/game.ts`: boardgame.io `Game` wrapping the rules. It adds randomness and turn/end handling, and maps `G` + `ctx` back to `State` with `toState`.
3. `app/<game>/`: React UI, which auto-skips when there is no legal move; the player taps a horse even when only one can move, unless the auto-move setting is on.

`lib/use-local-match.ts` is the shared single-device host: it runs a boardgame.io client with the `Local` multiplayer and `localStorage` persistence, and switches `playerID` to whoever's turn it is. Its storage key is versioned (`ovbg.ca-ngua.v3`); bump it when the shape of `G` changes so old saved matches are not loaded.

In cờ cá ngựa, `State.turn` is the seat index (`ctx.currentPlayer`), not the colour: the colour is `players[turn]` (two players sit at colours 0 and 2). `rules.ts` decides whether the turn passes (a 1 or 6 keeps it), and `game.ts` calls `events.endTurn()` only when `turn` changed.

To add a game: the three layers above, then register it in `GAMES` in `app/page.tsx`. It should not require changes to the shared code.

## Constraints

- `output: 'export'`: no server features; routes such as `manifest.ts` need `force-static`.
- `scripts/make-sw.mjs` precaches every file in `out/` and serves cache-first. It runs only through `npm run build`, and offline play needs HTTPS.
- Current game rules as agreed are listed in `README.md`, and again in `Rules` in `app/ca-ngua/settings.tsx`; change both together with `rules.ts`. Rule options are `Options` in `rules.ts`, fixed per match through `setupData`.
