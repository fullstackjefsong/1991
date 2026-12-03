# 一九九一 · 1991

A quiet, bilingual narrative adventure set in Shenyang, December 1991. An unnamed man wakes in an unfamiliar room with no memory of his name. The objects around him are foreign yet painfully familiar. By following ordinary conversations and small traces of everyday life, he discovers when he is, remembers himself, and finds the courage to approach someone who may be waiting for him.

**Play:** https://fullstackjefsong.github.io/1991/
**Walkthrough / 攻略:** https://fullstackjefsong.github.io/1991/walkthrough.html

## The game

This is an exploration piece, not an action platformer: no combat, jumping, reflex challenges or fail timers. Its winter is made from shared stairwells, coal smoke, stored cabbages, mesh shopping bags, handwritten notices, a cassette recorder and the warmth of strangers. Flat-polygon artwork, procedural music and fragments of inner thought carry the mood rather than exposition.

The connected neighborhood includes:

- An apartment bedroom and shared stairwell.
- Daxi Road, the covered Daxi Market / 大西菜行, and the playground inspired by 大西四小学.
- The TV Tower / 彩电塔 and the canal beside Youth Park / 青年公园, with a lift to the observation hall.

The map compresses real distances into a walkable neighborhood; it is not a surveyed reconstruction. Period research informs the setting, while characters, prices and puzzle details are fictionalized.

### Progression and poetry

There are six quests. **The bedroom and tower are mandatory, together with any two of four other leads:** borrowing a phone, trying to send a letter, asking after familiar neighbors, or checking the school register. After these four requirements and the concluding reflection, the final conversation becomes available. The notebook keeps completed steps and follow-up hints.

Optional **拾遗** passages are collected separately from quest progress. Five are timestamped moments; others come from examining the world. Reaching the tower's observation hall adds another passage automatically, without completing the tower quest itself.

Short inner thoughts also fade in and out at the bottom of the screen while walking. They do not open a dialogue, stop movement, or require dismissal. Chinese text is simplified throughout; press **L** for English.

## Play locally

Open [index.html](index.html) directly in a modern browser, or use the hosted game above. There is **no build step, package installation, backend or account**. Artwork is drawn in Canvas; music and sound effects are synthesized in the browser. The title emblem and walkthrough screenshots are local image assets. The game does not fetch its poetry or other content at runtime.

### Controls

- **Click / tap:** walk to an object or person and interact; click the ground to walk.
- **Left / right arrows or A / D:** walk. **E / Enter / Space:** examine or advance dialogue.
- **N:** open or close the notebook; left / right arrows turn its pages.
- **L:** switch Chinese / English. **M / S:** toggle music / sound effects independently.
- **Title screen:** continue is the default when a save exists; **New game / R** restarts. A dark book icon opens the illustrated walkthrough.

### Saves

Progress is automatically stored in `localStorage` when browser storage is available. It belongs to that browser/profile and origin, not to an online account; the hosted game and a local copy do not share saves. Local-file storage behavior can vary between browsers. Clearing site data removes progress.

The save contains the current scene and position, quest/puzzle flags, notebook clues, collected verses and language. Completed thoughts are remembered; interrupted ones can appear again on a later visit. Audio preferences are stored separately. Older saves are migrated without discarding completed quests, recovered identity or endings; unfinished older games still require the added tower journey.

## Technical overview

### Runtime and modules

The project is plain JavaScript with HTML5 Canvas 2D and Web Audio. Scripts are loaded in order by [index.html](index.html), wrapped in immediately invoked functions, and share three small browser globals:

- **`G`**: engine, state, scene registry, story helpers and quest/poetry systems.
- **`A`**: drawing primitives, figures and visual effects.
- **`AU`**: audio synthesis, music scheduling, moods and preferences.

The main files are:

- [js/engine.js](js/engine.js): input, horizontal walking, hotspot hit testing, fades, dialogue queues, cards, notebook pagination, saves and the animation loop.
- [js/art.js](js/art.js): polygon/shape helpers, character drawing, winter scenery, snow, grain, vignette and ambient captions.
- [js/audio.js](js/audio.js): original synthesized music and short interaction sounds, with separate music/SFX buses and winter/alone/meeting moods.
- [js/verses.js](js/verses.js): bilingual verse entries, idempotent collection, timestamped moments and the non-blocking thought scheduler.
- [js/world.js](js/world.js): quest definitions, prerequisites, progress hints, randomized phone placement, memory restoration, save migration and ending text.
- [js/scenes/](js/scenes/): bedroom, stairwell, street, market, school and tower modules. The tower module registers both the ground-level area and observation hall.
- [walkthrough.html](walkthrough.html): a standalone bilingual guide with local screenshots; it is not part of game-state logic.

### Scene and rendering model

Each scene registers an object in `G.scenes` with its drawing function, floor height, horizontal bounds and hotspots. Hotspots define a hit rectangle, an approach position and an interaction callback; visibility can depend on story flags. Edge exits and explicit doors connect scenes, placing the player inside the destination bounds. Optional entry/update/front-layer hooks handle introductions, ambient details and cinematics.

The engine uses `requestAnimationFrame` with delta time capped at 50 ms. It draws a **960 × 540 logical canvas**, scales the backing resolution for device pixel ratio up to 2, and fits the display to the viewport. A frame draws the scene and player, scene overlays and post-processing, then UI and story overlays. Movement is deliberately limited to walking along a single floor line.

### Narrative and state model

`G.L(zh, en)` holds a localized text pair; `G.t` selects the active language. `G.say` queues blocking dialogue and callbacks, while cards handle short reveals and timestamped moments. Quest flags are committed at the appropriate completed conversation, so quitting mid-reflection cannot permanently lock progression.

Thoughts use a separate lightweight timer, not the dialogue queue. Scene, walking time, position and story conditions choose an excerpt. Captions pause and hide during dialogue, cards, notebook use, fades and cinematics. They yield no quest credit and never enter the movement-blocking condition. A fully displayed thought records a save flag; changing scenes discards an unfinished caption. A shared caption slot prevents simultaneous ambient and inner-thought text from overlapping.

Quests, clues and verses use stable IDs and idempotent completion. The tower's three-place search, cash exchange, reusable ticket and viewing reflection persist as separate steps. Shared progression checks require the bedroom, tower and two original leads before the school meeting; simply accumulating optional observations cannot bypass them.

The main storage key is `yijiujiuyi-save-v1`; audio uses `yijiujiuyi-audio`. Save migration lives in `world.js`, with scene-specific compatibility updates where needed. No server, database, external game framework or bundler is involved.

## Tests and development

Run the built-in Node test runner (Node 18+, no test dependencies):

```
node --test tests\bedroom.test.js tests\title.test.js tests\world.test.js tests\walkthrough.test.js
```

The tests execute the actual story modules in isolated VM contexts. They cover bedroom deductions, title/resume behavior, quest combinations and gates, puzzle interruption/re-entry, older saves, optional poetry and walkthrough assets/navigation. Browser checks complement these tests for actual input, text wrapping, audio/visual presentation and the ending.

To extend the game, follow an existing scene's contract, register its script before `G.boot()`, and keep bilingual text and directly related tests in sync. Put shared quest rules in `world.js`, rather than duplicating them in scene interactions. Keep optional thoughts and collectibles separate from mandatory quest completion.

GitHub Pages serves the repository root on `main`; `.nojekyll` keeps deployment static. See [DESIGN.md](DESIGN.md) for detailed story, scene, audio and historical-research notes.

© SONG Labs
