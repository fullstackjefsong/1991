# 一九九一 (1991) — Design Sheet

## Pitch
An unnamed person wakes up in an unfamiliar room. By exploring a stylized early-1990s Shenyang, they realize it is **December 1991** and their familiar life does not exist yet. In a school playground, a meeting restores their name and suggests a connection across time. Moody, nostalgic, no action.

## Pillars
- **Nostalgia through objects** — every interactable is a period-accurate detail people who lived through it will recognize.
- **Gradual realization** — clues escalate from "odd but timeless" → "clearly the era" → exact date.
- **Minimal physics** — walk left/right on a single floor line, examine, talk. No jumping/combat.
- **Look** — Another World-style flat polygons, warm faded palette, film grain + vignette.
- **Title** — the SONG Labs emblem appears above the game title as a small circular seal.
- **Continue / new game** — starting resumes saved progress in the same browser when the intro is complete. A separate New game button (or R) starts fresh; opening the page itself stays on the title screen.
- **Walkthrough access** — a near-background-dark book icon in the title screen's lower-right corner opens the guide; its keyboard focus indicator remains visible.

## Controls
- Mouse/touch: click floor to walk, click object to walk there and examine.
- Keyboard: ←/→ (A/D) walk, E/Space/Enter examine/advance, N notebook, L 中/EN toggle, M music, S sound effects, R (title/end) restart.
- Notebook: left/right arrows or click the page-number row to turn pages; N or click elsewhere to close.

## Connected neighborhood
Walk to screen edges to cross between adjacent areas. Doors and the school gate also work by clicking or pressing E. All routes can be retraced; there are no location menus or one-way chapter endings.

`Bedroom <-> Stairwell <-> Daxi Road <-> Daxi Market <-> TV Tower / Youth Park <-> Observation hall`; the school gate on Daxi Road leads into the playground and back.

The map is a stylized, compact neighborhood, not a surveyed reconstruction of actual distances or 1991 street layouts. The school is an informed reconstruction awaiting personal reference material.

1. **陌生的房间 Bedroom** — winter in a Shenyang apartment.
   - Opening: an automatic ~18-second waking sequence: an epigraph in darkness, a heavily blurred glimpse, darkness again with the stamped 2:01 AM verse, then a clearer view that slowly settles into focus. Walking and notebook access wait until it ends; audio/language controls stay available. Reduced-motion mode uses fixed focus steps. Interrupted introductions replay; completed saves skip the sequence.
   - Puzzle chain: pull light switch → can see sewing-machine drawer → key and five yuan → door. Cash and key are taken together, once. The light toggles both ways; its warm glow gently dips and recovers. Reduced-motion mode keeps the light steady.
   - TV: repeatedly examine to tune 新闻联播 → 正大综艺 → 雪山飞狐 → repeat. Each has original abstract visuals and tuning static. All three must be seen for the "nothing contemporary" clue.
   - Mandatory first quest: poster (Asian Games 1990, yellowing) + all three TV channels (including the 1991 《雪山飞狐》) + calendar (December, lunar 辛未年) suggest December 1991. The date card is explicitly a hypothesis. He cannot accept it, cannot remember his name, and leaves looking for evidence against it. Finish the post-card disbelief dialogue to record `quest_bedroom`. Finding the key and completing this deduction opens the door onto the stairwell; returning remains possible.
   - Isolation: search pockets and the hanging coat for the missing cellphone; examine the bed and drawers for more hints. The only computer is an unusable 中华学习机 beneath the bed, missing its power adapter. These are optional discoveries, not extra door locks.
   - Keepsakes (optional): a remote still in its factory film (the family still turns the dial), a glass candy jar holding orange peel and sunflower seeds, a bundle of rolled old calendars (a second look finds a pencilled note), the flask lid used as a cup, and a homemade cover on the well-used sewing machine.
   - Old saves retain their progress and revealed state; date-related notes update to December. The former one-station TV clue must be earned again by tuning all three stations.
2. **楼道 Stairwell** — a shared Northeast apartment entrance: green oil-paint dado, coal dust and briquettes, bicycles in the hall, exposed lagged heating pipes, handwritten utility notices, cabbages under a chalked surname, potatoes under the stairs, and a neighbor's faded upside-down 福. First entry evokes coal smoke, cabbage and damp concrete.
3. **大西路 Daxi Road** — apartment entrance, balconies with cabbage under old quilts, a child's sled, the 中国人民邮政 kiosk with 国内长途 · 国际长途 signage, a wall-mounted postbox and canvas mail sack (all postal labels read 中国人民邮政, never 中国邮政), a glass-cased hand-painted district map with pasted corrections, newspaper seller, a 永久 bicycle with a registration plate, a Jiefang cabbage truck, coal smoke, and the school entrance. Idle moments surface ambient captions (carpet beating; later a steaming window smelling of cabbage and pork).
4. **大西菜行 Daxi Market** — enclosed market hall inspired by the 1986 roofed market, mesh shopping bags, grain stall, steaming tofu, winter cabbage, a grandmother hauling a winter's cabbage, a regular shopper, and vendors.
5. **大西四小学 Daxi Fourth School playground** — reconstructed brick school, red scarves, caretaker, register on a bench, brass hand bell, horn loudspeakers on the flagpole (occasional march fragment until courage), chalk blackboard (讲卫生 爱劳动), basketball hoop, bare trees, and a waiting girl about the protagonist's age.
6. **彩电塔 · 青年公园 TV Tower / Youth Park** — reached by the market's right edge or sign. Several real streets are compressed into this transition, not represented as an adjacent historical block. The new tower's saucer hangs above low industrial roofs, a frozen canal, bare park trees, stored boats, an empty bench, a green bus, and a sweet-potato drum stove. The protagonist cannot date or identify a shared walk, but automatically leaves half a step beside himself.
7. **彩电塔观光厅 Observation hall** — a five-second lift interlude, then a playable, returnable upper viewing hall. Low roofs, factory sheds, chimneys, coal haze, a father and child looking for home, and empty chairs outside the revolving restaurant. The ascent reaches the public observation level (about 196 metres), not the inaccessible 305.5-metre antenna.

## Side quests and progression
There are **six available quests; four are required: the bedroom investigation, the tower journey, and any two of the four original outdoor leads**. The bedroom is always first on a new playthrough. The tower can precede or follow the other leads, but does not replace one of the required two. Ambient observations never substitute for a quest. N lists all six quests and caps progress at 4/4. Quest completion is idempotent.

- **房间指向的冬天 (mandatory):** the room's date evidence suggests December 1991, but familiar sensory/procedural memories survive while his identity does not. This completes a deduction, not belief in time travel.
- **塔下没有等到的人 (mandatory):** examine the tower foot, empty bench and canal in any order. All three are needed; repeats do not count. The first ticket-window conversation includes the habitual mobile-payment question and recollection of drawer cash. A handwritten two-yuan fare/no-change notice prompts exchanging the five-yuan note at the sweet-potato stall, without buying anything. Return to pay two yuan for a reusable stamped paper ticket; three yuan remains. Getting change early is supported. The lift requires both the search and ticket. Arrival alone is not quest credit: finish the viewing-window conversation. Interrupted searches, purchases and observation dialogue remain recoverable.
- **借一通电话:** a helpful businessman with a 大哥大 appears in exactly one location, randomized between street and market once per playthrough and saved. The newspaper seller points to him. The protagonist attempts his remembered eleven-digit cellphone number, then his home number; neither connects. The owner questions the length: local Shenyang numbers still have six digits; some other cities use seven. He offers a dog-eared paper telephone book. No real numbers are requested, shown, stored, or called. The failure announcement is dramatized, not a reconstruction of a particular 1991 exchange.
- **一封寄不到的信:** ask the postal clerk, inspect the glass-cased district map on the wall, return to her. The home address belongs to an apartment complex not yet built.
- **熟悉的人去了哪里:** ask the market regular, question the tofu seller, return to the regular. Everyone is kind, but nobody recognizes the people from the protagonist's life.
- **登记簿里没有我:** talk to the caretaker and inspect the playground register (either order). The remembered years have not happened; there is no entry belonging to him.

After the bedroom, tower and second other lead, a reflection turns disbelief into acceptance of December 1991. Then autobiographical fragments reconnect and **his name returns before the meeting**. `identityRemembered` and courage are committed only when the reflection finishes. The tower changes the search from identifying a place to daring to address a person. The failed routes home function as an emotional curriculum: each returns a piece of himself, preparing him to reach her rather than transporting him away. If interrupted by quitting, the reflection resumes on re-entry. Later optional phone/register conversations acknowledge his recovered identity rather than making him forget it again.

Existing saves preserve completed quests, keys, phone placement and endings. A completed room deduction or a legitimate saved scene outside the bedroom backfills the bedroom quest and its door deduction flag. Old key holders receive the cash they would have taken from the same drawer; `cashTaken` never resets, even after purchase. Older courage saves keep their recovered identity but unfinished games must complete the tower before approaching her; their notebook points there. Completed meetings/endings stay completed. Once all four required quests are done, interrupted reflection resumes on re-entry. Quitting during the date card or its disbelief dialogue replays the unfinished deduction on bedroom entry, without collecting the evidence again.

Cabbage sightings (stairwell, balconies, truck, market grandmother) are ambient: any three distinct ones add a notebook note that everyone is preparing for a longer winter. They never count toward courage.

## Playground finale
The girl is visible from the first school visit. Early attempts to talk produce shy, hesitant observations; repeat attempts alone cannot bypass the quest threshold. Even after courage unlocks, the player must choose to approach her.

The meeting begins with a pause and warm light spilling from a doorway behind her. The music resolves into a C-major voicing. He already knows his name and can finally offer it. She says she also woke here not knowing why, yet felt he would come; a pause suggests a lost word returning to her. Their parallel journeys and her recovering identity are implied, not explained as time-travel exposition:

> 我叫木于丁，你叫什么名字？
>
> 我叫于欠。

After her answer, names are never spoken again. Over about 16 seconds the world slowly whites out from where she stands, swallowing the scene, grain and UI. Nine short lines surface one at a time inside the light. They turn "the way home" into the realization that what he sought was never a place, but decades of a slow-burning, nameless longing, ending on 「我找到了。」. The music dissolves into a final held chord (`AU.dissolve`), and the game arrives directly at a light ending card with no fade to black. The card also avoids names. Saving before the exchange allows retrying it; saving after the completed exchange resumes at the ending.

## 拾遗 · gathered verses (`js/verses.js`)
Nineteen passages are woven into optional discoveries (mirror, glass of water, album, snowfall, dance hall, cabbage queue, fish, old record, statues game, untouched snow, snow fort, register, hesitation, reflection, final walk, and tower arrival). `G.addVerse` keeps each one once in `state.verses`, which is listed on the notebook's final 拾遗 page. Five entries carry a timestamp (五个一瞬间) and play through `G.moment` as a card. Verses never gate progress, and no poet or collection credit is shown in the game or walkthrough. A few afterglow and end-card lines are drawn from the poems too; they must stay name-free.

Short simplified-Chinese excerpts with English translations also appear as non-blocking inner thoughts. `G.thoughts` waits for walking and a quiet interval, chooses a scene/position/story-appropriate line, and records `thought_*` only after a full reading. The bottom caption fades automatically, hides and pauses during dialogue/cards/notebook/fades/cinematics, and is not included in the engine's movement lock. Scene changes clear unfinished captions so they can be read on a later visit. Existing ambient captions yield the same visual slot while a thought is active.

Finishing the tower lift immediately collects `skyline` and displays its city-silhouette excerpt as a thought, replacing the former blocking arrival speech. The observation-window interaction still completes the mandatory tower quest separately. Older saves already at the top receive the new collectible when they re-enter; a fully read caption does not replay, and collection is always idempotent.

The optional Red Star dance hall is a modest neighborhood ballroom, not a modern nightclub: padded entrance curtain, paper ticket, painted wall dado, wooden chairs with wool coats, radiator-side tea cups, twin-cassette player and wired speakers, dim colored bulbs, and slow partner dancing. It is a period-informed interpretation, not a documented reconstruction of a specific Shenyang venue. An adult feels inexplicably like a child trespassing in an adult world. That unease leads him to notice a similarly displaced man across the room. Their synchronized movement reveals a mirror before the original 8:35 PM poem and his sense of being out of time. Seated/standing poses follow dialogue cues; reduced-motion mode holds the dancers and lighting steady. This encounter remains optional and does not award quest progress.

The playground route bar labels only the actual exit back to Daxi Road; the far side is not another scene.

## Period checklist (verify before adding)
December 1991 references: Panpan/亚运会 posters, 新闻联播, 正大综艺, the 1991 《雪山飞狐》, 中华学习机, 粮票 (abolished 1993), 4th-series RMB, 双卡录音机, 中国人民邮政 branding, bicycle registration plates, hand bells, horn loudspeakers, 牡丹 TV, 蝴蝶 sewing machine, 暖壶, 搪瓷缸, cast-iron radiators, 冬储大白菜, 二八自行车, 拉线开关, painted 墙围.
The TV uses period-inspired programming, not a verified simultaneous Shenyang broadcast schedule. Program names and original abstract graphics only; no clips, scripts, or theme songs are reproduced.
Avoid: smartphones, payment QR codes, VCD, 5th-series RMB, post-1991 songs/shows. An expensive analog 大哥大 is an intentional period exception, not a modern cellphone.

### Research behind the memory update
- **Telephone numbering:** the indexed abstract of [《1993年城市电话号码升位有多少？》, 家庭电子, 1994(1), CNKI JTDZ.0.1994-01-052](https://xueshu.baidu.com/usercenter/paper/show?paperid=8675827fd16aca12a941b949d24d9c54) dates Shenyang's six-to-seven-digit change to 1993-08-01. The abstract is searchable; direct access is restricted. Do not have a 1991 Shenyang resident call seven digits the local norm. [A contemporary 1999-01-27 report, 华声报 via Sina](https://news.sina.com.cn/richtalk/news/china/9901/012709.html), announces the 1999-07-22 GSM change from ten to eleven digits. This supports the future-number mismatch, not a claim that a 1991 analog mobile used the later GSM scheme.
- **Six-box envelopes:** [中国邮政报, 2025-06-27, 国家邮政局发展研究中心 author](http://www.chinapostnews.com.cn/zgyzb/html/2025/20250627/20250627_004/20250627_004_01_9727.html) describes the six-digit postal system, Liaoning's 1978 pilot and nationwide reintroduction in 1986. The clerk's blank envelope has six boxes and no real personal address.
- **Pencil and cassette:** [东方网·纵相新闻, 2021-03-12, republished by Tencent](https://news.qq.com/rain/a/20210312A0BCL100) recalls using a pencil to recover loose/jammed tape. A pencil beside the bedroom recorder prompts an automatic hand-memory; it is not another puzzle.
- **Calendar-paper book covers:** [新京报评论, 2023-09-02, via 人民日报客户端](https://www.peopleapp.com/column/30035441732-500000493517) documents old calendars, newspapers and kraft paper reused as schoolbook covers. A small optional textbook beside the register extends the bedroom's saved-calendar detail.

The last three are longstanding everyday practices, not unique proof of the year or documentary evidence of a particular school/apartment. The dialogue and artwork are original interpretations; the sources are not quoted at length or reproduced.

### Tower and Youth Park research
- [Liaoning Broadcast and TV Tower overview](https://zh.wikipedia.org/zh-cn/辽宁广播电视塔) records September 1989 opening, 305.5-metre total height, a revolving restaurant and a 196-metre viewing level. [话沈阳's 2025 retrospective](https://news.qq.com/rain/a/20251126A002BB00) independently describes the 1989 tower, saucer-shaped public floors and generations of visitors looking for their homes below. These support the new-tower/old-city contrast. Unqualified claims of being China's first 300-metre building or Asia's tallest are not used.
- [Youth Park overview](https://zh.wikipedia.org/zh-cn/青年公园_(沈阳市)) places the park opposite the tower beside the South Canal, established in 1952 and completed in 1958, and recalls winter skating. The game stays outside its gate; thin-ice signage and stored skates evoke winter without asserting safe ice or a specific December skating date.
- The two-yuan tower fare, five-yuan drawer note, temporary lack of change, reusable ticket, vendor, stored boats, window family and dialogue are **fictional puzzle/narrative details**, not verified 1991 prices, ticket rules, people or a surveyed view. No modern redevelopment, later tower advertising, digital payment facilities, copied photographs or licensed music appear. The request to pay by phone is the displaced protagonist's anachronism, not a local service.

## Audio (`js/audio.js`, Web Audio, no asset files)
- **Music:** original, minimal loop in C at 64 BPM using the Fmaj7–G6–Em7–Am7 chord turn common in '90s Mandopop ballads. It combines a soft electric piano with echo, warm pads, tape wobble and faint hiss. The first loop is pads only, then full and sparse melody alternate so it doesn't become repetitive.
- **Moods:** `AU.setMood('winter' | 'alone' | 'meeting')` lowers the score during the isolation passage and resolves it with an original warm piano phrase during the meeting. Music and effects retain independent mute buses.
- **SFX:** hotspots set `sfx: 'name'`, `sfx: g => name`, or `sfx: null`; the default is `'examine'`. Events in dialogue call `AU.play('name')`. Sounds: examine, paper, click, tv, tape, drawer, key, locked, door, glass, metal, cloth, ceramic, clue, reveal, talk, dial, unavailable, meeting, bell, speaker (original march fragment), thump (carpet beating).
- **Toggles:** on-screen ♪ Music / Sound buttons on every screen, or M / S. Preferences are saved.

## Tech
- Plain HTML5 Canvas + vanilla JS, no build. `index.html` → `js/art.js` (drawing helpers), `js/engine.js` (loop/input/dialogue/notebook/save), `js/scenes/*.js` (one data+draw file per scene).
- `walkthrough.html` is a bilingual illustrated guide, linked from the title screen. Its local screenshots are in `assets/walkthrough/`.
- All text bilingual `{zh, en}` via `G.L(zh, en)`.
- Shared story/quest state: `js/world.js`. Scene files own their artwork, residents, interactions, and edge exits.
- Save: localStorage, including scene/position, one-time randomized NPC placement, partial quests, courage, and ending state. Earlier bedroom saves can continue into the neighborhood.

## Adding a scene
Copy `js/scenes/bedroom.js`, register `G.scenes.<id>`, add a `<script>` tag, connect with `G.goto('<id>', x)`.

## Validation
Run focused tests with `node --test tests\bedroom.test.js tests\world.test.js tests\walkthrough.test.js tests\title.test.js`.
