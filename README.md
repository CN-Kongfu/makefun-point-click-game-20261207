# Borrowed Dawn · 借来的黎明

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/CN-Kongfu/makefun-point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/CN-Kongfu/makefun-point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete original point and click adventure. You are Mara, a night-shift lamplighter returning to Greywake Island. A silent tide engine, a clouded prism and one borrowed ember stand between the last ferry and a safe journey home.

## Play offline

Open **game/index.html** directly in desktop Chrome. The address may start with `file://`; no server, install, build, account or internet connection is needed. The game also works from an ordinary static server. Sound begins only if you turn it on.

Click the named places in the painting to explore or talk. Select an inventory object, then click a place to use it. To combine objects, select one and click the other. Inspect gives a description of the selected item. Hints progress from a nudge to an explicit next step without a penalty.

Every control is a real keyboard-focusable button. Use **Tab / Shift+Tab** to move focus and **Enter / Space** to activate it. **1–6** select inventory objects, **I** inspects, **H** gives a hint and **Escape** cancels an object selection or closes a puzzle. Progress saves automatically where localStorage is available. If the browser denies storage, the game remains playable in memory. Start again asks before clearing a journey.

## The complete journey

Three painted scenes connect the sleeping quay, the keeper's workshop and the lantern room. Speak with the ferry keeper, free a rusted boathouse, restore the tide engine, clean and fit the prism, carry an ember upstairs and turn the great lens. The final beam and ferry windows change in the actual scene. An ending closes the story, and you can stay to watch the light or restart.

<details><summary>Walkthrough / 解谜步骤</summary>

1. Select Lamp oil and use it on Open the boathouse to get the brass crank.
2. Speak at the tide bell. Promise to bring the light home to receive the tower key.
3. Select Tower key and enter the lighthouse.
4. Search the workbench. Select Blue cloth, then Clouded prism to polish the glass.
5. Use Brass crank on the tide engine. Press Tide, Hearth, Sunrise, in that order.
6. Open the ember stove and take its borrowed ember. Climb to the lantern.
7. Fit Clear prism in the glass cradle. Use Borrowed ember on the burner.
8. Open the great lens. From position 0, turn clockwise three times to position 3, then Send the light home.

</details>

## Produce the make.fun output

Requires Node.js 22.18 or later. The root entrypoint uses erasable TypeScript and only Node standard-library modules plus the official helper.

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'out'
node main.ts
```

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Without MAKEFUN_OUTPUT_DIR, the program writes to `/output`, as required by the grader. It validates regular files, screenshot count and image sizes, replaces only its own output subtrees, copies game/ and screenshots/, and writes the official deterministic dossier. It makes no network calls. Two repeated final runs produced identical hashes for all 11 output files. vendor/makefun-game.ts is copied byte for byte from the latest official competition kit.

## Originality and provenance

All story, names, game logic, artwork, object drawings and sound synthesis were authored from scratch in the current OpenCode session. game/art.js paints the three scenes and character with original Canvas contours and seeded brush marks. game/sound.js synthesizes its sea texture, bell, machinery notes and ending chord using Web Audio. No stock assets, external fonts, game engine, model-generated images or old game files were used. Only the repository's existing Git ancestry was retained; this version was implemented on a new branch without reading its former game's source or assets.

The four JPEGs under screenshots/ are unedited 1280×800 captures of this game running offline in desktop Chrome, captured during an actual start-to-finish playthrough through real pointer and keyboard events. Each is below 256 KiB. Their capture provenance is documented below; screenshots/ contains only the four images.

| File | Actual game state |
| --- | --- |
| 01-quay.jpg | Opening quay, Mara, three named places, dialogue, blue cloth and lamp oil |
| 02-workshop.jpg | Repaired tide engine, clean prism and borrowed ember |
| 03-lantern.jpg | Fitted prism and lit burner before lens alignment |
| 04-dawn.jpg | Real ending, projected beam and illuminated ferry |

See VALIDATION.md for the browser, determinism and official checker results. This project is MIT licensed. The official dossier helper is make.fun's supplied code; it is not claimed as original game code.

Competition: Make the best point and click game, `best-point-and-click-game-20261206-2000`.

Payout wallet: `J3kb6N2KUnyckXcKpam2SCexfNEy5TGmXiEcLE2Wzmxf`.
