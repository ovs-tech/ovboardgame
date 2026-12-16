# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Product

OV Board Game is an offline-capable static PWA holding several pass-and-play board games on one phone or tablet. Requirements, scope and milestones (in Vietnamese): @docs/prd.md

- Out of scope: play over the internet (rooms are only for people sitting together), accounts or any backend, betting with money, commercial board game names or art.
- UI text and code comments are written in Vietnamese. The whole app (frame and the text inside each game: rules, log, cards, guide) is translated to en, zh and ja (`lib/i18n/`); box covers (`app/covers.tsx`) and art stay untranslated on purpose, the shelf shows a tooltip with the box name instead.
- It should feel like playing a real board game: players shake and throw the dice, drag their own pieces, squeeze their cards, and each sits at their own side of the screen with their own controls (no shared action button). The app still does bookkeeping (scores, rent, skipping turns).

## Commands

```bash
pnpm run dev                                  # http://localhost:3000 (no service worker)
pnpm test                                     # every lib/*/*.test.ts
pnpm exec tsx --test lib/ca-ngua/rules.test.ts      # one file
pnpm exec tsx --test --test-name-pattern="<name>" lib/ca-ngua/*.test.ts   # one test
pnpm exec tsc --noEmit                        # type check (no linter is configured)
pnpm run build                                # static export to out/, then generates out/sw.js
pnpm start                                    # serve out/
```

The `test` script globs `lib/*/*.test.ts`.

## Architecture

Three layers per game, each depending only on the one before it:

1. `lib/<game>/rules.ts`: pure functions over a plain `State`, no React or boardgame.io. All rule changes go here. Illegal actions return the same object, which callers detect by identity.
2. `lib/<game>/game.ts`: boardgame.io `Game` wrapping the rules. It adds randomness and turn/end handling, and maps `G` + `ctx` back to `State` with `toState`.
3. `app/<game>/`: React UI, which auto-skips when there is no legal move; the player drags a horse (or taps it, then the target) even when only one can move, unless the auto-move setting is on.

`lib/use-local-match.ts` is the shared single-device host: it runs a boardgame.io client with the `Local` multiplayer and `localStorage` persistence, and switches `playerID` to whoever's turn it is. Its storage key is versioned (`ovbg.ca-ngua.v3`); bump it when the shape of `G` changes so old saved matches are not loaded.

In cờ cá ngựa, `State.turn` is the seat index (`ctx.currentPlayer`), not the colour: the colour is `players[turn]` (two players sit at colours 0 and 2). `rules.ts` decides whether the turn passes (a 1 or 6 keeps it), and `game.ts` calls `events.endTurn()` only when `turn` changed.

Games other than cờ cá ngựa keep `turn` and `over` in their `State` and share the plumbing: `turnGame` in `lib/turn-game.ts` builds the boardgame.io `Game` from pure actions, and `app/shell.tsx` with `app/box.tsx` provides the setup screen and in-game frame. UI design reference: `docs/design/`. Their storage keys come from `saveKey` in `app/games.ts`: `ovbg.<name>.v1`, or `.v2` for games marked `outOfTurn` there (those with `seated`, `anyone`, `actor` or `also`); the shelf reads the same key to offer an unfinished match.

`turnGame`'s fourth argument (`Seats`) says who may act out of turn (`seated`, `anyone`, `actor`) and what each seat may see (`view`, ignored on a shared device). The acting seat comes from `playerID`, never from a move argument; `seatMoves` in `lib/use-local-match.ts` switches it, so UI and bots call `moves.<name>(seat, ...)` for `seated` moves. A button or move usable by a player whose turn it is not must be declared there, or it will be rejected once each player has their own device. A game with hidden information needs a `view` before it can be played across devices.

Multi-device rooms (every game): the host phone runs the master in its browser and others join over WebRTC (`@boardgame.io/p2p`, public PeerJS broker, so joining needs internet). A game whose guests are simply the players passes `rooms` to `Shell` and `me={seat}` to `Table`, which puts this device's seat at the bottom; its `view` must mask hidden cards with negative placeholders (`hide` in `lib/cards.ts`). `app/net.tsx` connects and provides `useRoom` and `RoomScreen`, which uses the same `Frame` and menu as single-device play; the host invites, renames and removes players in `app/room-menu.tsx`, and names and kicks travel beside the game on the same connection (`lib/room-side.ts`). Show a player with `who(seat)` from `lib/names.ts`, never a hard-coded `Người N`. On one device every seat (bots included) can be renamed from the pause menu (`app/names-menu.tsx`, `lib/use-seat-names.ts`). The shelf's `Quét mã vào phòng` (`app/scan.tsx`) follows only invite links of this same site (`lib/share/invite.ts`); keep it in step with the link built in `app/net.tsx`. The menu item `Gỡ lỗi` shows the connection log (`app/debug.tsx`); `netGame` in `lib/net-match.ts` wraps the game. boardgame.io sends the unfiltered initial state, random seed included, to every client, so a room opens on a redacted board and the host's `redeal` move deals the real match with `Math.random`. Never put secrets in the state `setup` returns for a room. Moves that several players press at once (lô tô `mark`) are listed in `seats.stale`, otherwise the master drops a move made on a board one update old. The match lives in the host's memory: reloading the host starts a new one. Shared interaction pieces: `app/table.tsx` (per-player seats rotated towards each side), `app/dice.tsx` (3D dice), `app/drag.ts` (drag pieces on an SVG board), `app/cards.tsx` (squeeze cards). Hidden hands stay face down until their owner squeezes or picks them up. `roomMoves` drops moves the device may not make (same rule as `turnGame`), so UI timers need no seat checks, and strips trailing `undefined` arguments, which would arrive as `null`. Open-board games declare `view: openView` (or mask only the hidden bag order); their UI receives the device's seat and hides controls on other turns. Inside a room a device's own seat opens `Peek` without a tap. Two games do not use the shared `turnGame` game in rooms: cờ cá ngựa uses `CaNguaRoom` (no `endIf`, so `redeal` can start a new match) and ma sói uses `MaSoiRoom` in `lib/ma-soi/room.ts` with its own UI in `app/ma-soi/room.tsx` (host narrates and confirms village decisions; each seat acts for its own role). `lib/seats-test/` and `lib/ma-soi/room.test.ts` play every room with each device seeing only its view.

Computer players in rooms (games that pass `rooms` to `Shell`): the host picks `Máy chơi thay` on the box back, the room gets `bots` extra seats after the human ones (`Room.bots`, `&bot=n` in invite links, `numPlayers = devices + bots`), and the host device plays for them. The host's client only sees seat 0's view, so `netGame(game, setupData, onTruth)` captures the master's real state when it filters for seat 0, and `useNetMatch` hands the UI `mergeViews(truth, [seat 0 view, bot seats' views])`: the host sees what its own seat and the bot seats see, never a guest's hand. `roomMoves(client, seats, bots)` lets the host send a move as a bot seat (`bots.play` writes that seat into the action; the room master does no authentication). The UI gets a real `isBot` only on the host; bot seats get automatic names (`botName` in `lib/names.ts`, seeded by the room id) that the host can change in the room menu, and guests see them with `(máy)` appended. Cờ cá ngựa gets the same through `Room.bots` in `Play` (`net.bots`; only the host drives `useBot`). Mật danh opens its own room with `open(2, 1)` (table, red spymaster, and one bot seat that is the blue spymaster; the bot plays the whole blue team) and ma sói with `open(n - bots, bots)`; both pass `roomBots` to `Shell`. A game that keeps secrets for the bot in `State` (ma sói's seer notes, `memory`) must give each seat only its own entry in `view`, so `mergeViews` can bring back the bot seats' entries for the host. `lib/seats-test/bot-rooms.test.ts` plays rooms with a bot seat.

Computer players: `lib/<game>/bot.ts` exports `brain` (`Brain<S>` in `lib/bot.ts`): given the state and `isBot(seat)` it returns the move of the bot seat that must act now (seat first for `seated` moves) or `null`. One-device play, rooms and tests all call that same function: the game screen runs it with `useBrain` from `app/bot.tsx` (`hold` waits for an animation, `run` plays a move in the game's own way, `secret` is for hidden moves such as ma sói nights: a 4–8 s wait and no "thinking" banner); in a room only the host has a real `isBot`, and `lib/seats-test/bot-rooms.test.ts` calls `brain` on the host's merged view. Most games build it with `turnBrain(bot)` (acts on `state.turn`). The bot seats are the last ones and are stored in the match's `setupData.bots`. Mật danh has no seat per bot: the bot is the blue team (spymaster and guessers); the spymaster reads the key, the guessers use only the clue (`lib/mat-danh/topics.ts` maps every word of every language to a shared English concept). Ma sói's bots do the night work of their roles and shoot as hunters; they do not speak, so the village screen lists whom each bot points at (`pointing`) for the moderator to count with the humans. Night actions of bots are `secret`, and a step with a human actor waits for the human.

The guide (`app/guide.tsx`) is a flip book that paginates its content by measuring it (`lib/share/paginate.ts`). Cards with a function declare `CardDoc`s (`app/card-info.tsx`): wrap the game in `CardDocs.Provider` for the guide's per-card tab and pass `info` to `Face` for the `?` button; keep the text in step with `rules.ts`.

Language: `lib/i18n/dict.ts` holds the frame strings (`vi` is the source; the other languages must have identical keys and `{vars}`, checked by a type and `lib/i18n/i18n.test.ts`), `lib/i18n/games.ts` the name and blurb of each box (add a row when adding a game, the test fails otherwise). Components use `useT()` / `useLang()` from `lib/i18n/react.ts`; code outside React uses `t()` (e.g. `who`). The first render is always Vietnamese so the static HTML matches, then switches to the saved or browser language (changing language reloads the page so module-level strings stay consistent).

Text inside games uses `tr('Câu tiếng Việt {0}', arg)` from `lib/i18n`: the Vietnamese sentence is the key into `CATALOG` (`lib/i18n/cat/<game>.ts`, each entry `[en, zh, ja]`, registered in `lib/i18n/cat/index.ts`), and it falls back to the key in `vi`. Write new UI text as `tr(...)` and add an entry in the game's catalog file; `lib/i18n/cover.test.ts` scans every `tr('...')` and fails on a missing entry or mismatched `{n}`. Rule: never compare or look up by a `tr()` result, and put diacritic-free Vietnamese in the catalog by hand (the codemod missed those: `cat/ascii.ts`). Strings baked into the match log (`rules.ts`) use the host's language at the time. `OVBG_LANG=en pnpm test` runs tests in another language (tests that assert Vietnamese text will fail there by design). Mật danh word lists are per language (`lib/mat-danh/words.ts`). The shelf's "Tối nay chơi gì" heading, blurb and picks come from `lib/tonight/tonight.ts` (time of day, weekend, Tết / Trung thu / Noel / New Year up to 2030, seats, play history); tag new games in its lists.

Box covers are hand-drawn SVG in `app/covers.tsx` (one entry per slug, no images or emoji); shelf and unboxing animations are in `app/box-fx.tsx`. Card faces use the hand-drawn glyphs in `app/card-art.tsx`, not emoji.

Skins (`lib/skin/skin.ts`, picked in `app/settings.tsx` from the shelf's `Cài đặt`) restyle only the surroundings: background, window borders, shelf, board surface; never card faces or backs. Each is `app/skins/<id>.css` scoped to `[data-skin='<id>']` with hand-drawn SVGs beside it; give a board's background rect `className="board-base"` so a skin can replace it. Append new skins at the end of `SKINS`: the last one is applied to everyone once, over their earlier choice.

To add a game: the three layers above, then register it in `GAMES` in `app/games.ts`. It should not require changes to the shared code.

## Constraints

- Firebase Analytics (`lib/firebase.ts`, started by `instrumentation-client.ts`) runs only in production builds and only when the `NEXT_PUBLIC_FIREBASE_*` variables are set (`.env.local`, or GitHub Actions variables for the deploy). Page addresses are sent without query or hash (room codes, house rules), and page views on in-app navigation are sent by `trackPage`.
- `output: 'export'`: no server features; routes such as `manifest.ts` need `force-static`.
- `scripts/make-sw.mjs` precaches every file in `out/` and serves cache-first; `app/offline-ready.tsx` checks for a new worker and reloads when one takes over, so a release reaches open apps. It runs only through `pnpm run build`, and offline play needs HTTPS.
- Current game rules as agreed are listed in `README.md`, and again in `rulesText` in `app/ca-ngua/settings.tsx`; change both together with `rules.ts`. Rule options are `Options` in `rules.ts`, fixed per match through `setupData`.
