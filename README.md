# Talos Terminal — an Arknights: Endfield fan hub

Unofficial fan site, not affiliated with GRYPHLINE or Hypergryph. The home menu is a modified version of
[Endfield Menu](https://github.com/ccdr4gon/endfield_menu) by ccdr4gon, distributed under GPL-3.0-or-later (see LICENSE).

**Changes from upstream (Nov 30, 2026):**
- Removed the three upstream files derived from the game's imagery (`button-art.js`, `backdrop-field.js`,
  `card-contours.js`). Replaced them with original work: `components/site-art.js` (icons drawn from simple shapes),
  `components/site-field.js` (generated background) and `components/site-contours.js` (generated card lines).
- Relabelled the cards, tiles, disc buttons, readouts and news carousel in English with this site's content.
- `components/shared-scene.js`: the shadows' camera lean is written once when the camera settles instead of on every
  step of the sway (each update repainted about 8 Mpx and made the sway stutter).
- `components/dial-rings.js`: the five rim flags lie flat instead of standing upright, which fixes Chrome drawing the
  disc's rim band over the stamina pill and the level pill.
- `components/right-tiles.js`: a tap on a tile now opens it (the column's pointer capture sent the click to the column).
- `components/shared-scene.js`: tilt-to-sway from the device's motion sensor on phones and tablets (https only; iOS
  asks for permission through a button).
- Added `site/event-center.js`: the Events section as an Event Center with generated art and live countdowns, and
  live countdowns on Banners (server picker: Asia / Americas / Europe).
- Added `site/streams.js`: Dev livestreams section (times in the viewer's zone and a zone table, countdown to the next
  announced program, past programs), with a STREAMS tile in the menu.
- Performance: `components/dial-rings.js` runs the flags' endless sway only on desktops, and pauses it while a page is open or the menu is closed; site.js
  pauses the 3D menu while a panel covers it or a phone shows the portrait home; a lighter mode on touch and low-end
  devices skips the background blur and glow filters; news slides get their own layer.
- Added `site/title.js`: a title screen in the style of the game's, shown when the menu is closed (original wordmark
  and art, no official logo or character).
- Image slots: events and banners load `art/events/<slug>` and `art/banners/<operator>` pictures when present (see
  `art/README.md`).
- Security: `site/safe.js` escapes and checks everything written into HTML; `_headers` adds security headers on
  Cloudflare Pages / Netlify; see `SECURITY.md`.
- Added `site/teams.js`: a Teams screen laid out like the game's Team screen, with placeholder figures instead of 3D
  models (`art/team/<slug>` pictures replace them), showing datafield.cc's recommended teams by element. The Factory
  tile opens KyoStinV's Endfield playlist on YouTube.
- Added a Lore page (in progress) and a LORE tile in the right column: Arknights lore for players who only play
  Endfield.
- Added `site/free.js`: the FREE OP tile opens a showcase of the current free operator (Mimino) with how to get them
  and a live countdown; a picture at `art/free/<slug>` replaces the placeholder.
- Added `site/planner.js` and a PLANNER tile: a pull planner in the style of arkpedia.net's. Every banner (live,
  upcoming, Version 2.0 teasers, possible reruns) can be added from a list; savings, income, pulls available by each
  banner's end and what's left are worked out (saved only in the browser).
- Added `site/gacha.js` and a GACHA tile (replacing VER 2.0): a headhunting simulator in the style of arkpedia.net's,
  following Endfield's published rates, soft pity, 80/120 guarantees, 10-pull 5★ guarantee and the free ten-pull.
- Added `site/sitepages.js`: the mail button opens a Contact page (contact details are set in `CONTACT` at the top of
  the file) and the notice button opens Site updates, a changelog of this website; its dot clears once seen.
- About page: a notice that this is a fan-made collection, with a contact link for credit or removal requests.
- Panel pages switched from the dark theme to a light one modelled on the game's menus: grey gradient with a dot
  grid, white cards, dark text, yellow for fills and active states and dark gold (`--yt`) for accent text.
- Hosting and the live Community feeds (Reddit top posts, Twitch streams): see `hosting/README.md`.
- Added `site/profile.js`: a customizable profile (badge click) styled like the game's profile screen, with a portrait
  picker; saved only in the visitor's browser, all input validated and escaped.
- Banners section restyled like the in-game Headhunting screen (event-center.js).
- Added `site/operators.js`: an Operators screen with a roster grid (original class icons, element badge, rarity strip)
  and a build panel with ranked weapons, gear sets, skill priority, teammates and teams from datafield.cc.
- Added `site/site.js` and `site/site.css`: the wiki panel (operators, banners, events, community,
  update history, about) that the menu's buttons open.

## Publishing on GitHub Pages

1. Push the repo to GitHub (branch `main`).
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Every push runs `.github/workflows/pages.yml`, which rebuilds the art list and publishes only the site's files
   (the 28 MB `docs/demo.mp4` stays out). The site appears at `https://<user>.github.io/<repo>/`.

**Adding art:** pictures only show if they're in `art/manifest.js`. The workflow rebuilds it on every deploy; to see new
art locally, run `python3 tools/art-manifest.py`.

## Turning Free Op on and off

There isn't always a free operator. In `site/config.js`, set `freeOp: true` to show the FREE OP tile and page (the
operator's details are in `site/free.js`), or `freeOp: false` to hide the tile and the page completely.

## Factory guide videos

The FACTORY tile opens a stage-by-stage AIC guide (`site/factory.js`). To add videos, fill the `VIDEOS` object at the top of that file, one list per stage (`start`, `early`, `mid`, `late`, `prep`, `wuling`, `endgame`):

```js
mid: [{ t: "Ferrium setup for beginners", by: "KyoStinV", u: "https://www.youtube.com/watch?v=..." }],
```

Stages with no videos show a "Videos coming soon" slot. Videos open on YouTube in a new tab (the site's security policy blocks embedded players). Recheck the stage text when a new region or Authority Level cap arrives.

## Data to keep up to date

Everything the site shows is typed into the scripts by hand; nothing is fetched while the site runs. The list below covers each piece of data: where it lives, where it came from, and how often it goes stale. If you automate any of this, ask the source site first (see the notes at the end), and never use datamined game files.

### Every version (about every 6 weeks)

| What | File → constant | Source | Notes |
| --- | --- | --- | --- |
| Version start and daily reset | `site/event-center.js` → `VERSION_START`, `RESET` | Official update announcement | All server times are calculated from these. |
| Events (name, type, dates, rewards, region, IRL) | `site/event-center.js` → `EVENTS` | Official announcements and in-game Event Center; Game8 / community trackers | Dates in server time. Set `region` / `irl` for Japan-only and real-world events. Still missing: Contingency Contract: Indigo, Weekly Routine, Combat Drills dates. |
| Event list on the Events page | `site/site.js` → `EVENTS` | Same as above | Keep in step with `event-center.js`. |
| Headhunting banners (operator and weapon) | `site/event-center.js` → `BANNERS` | Official banner announcements | Start/end in server time, rarity, role, off-rate operators, paired weapon. **Also feeds the Pull Planner and the gacha simulator.** |
| Version history and "Ver x.x" text | `site/site.js` → `VERSIONS`; `components/level-pill.js` (PATCH number); `components/hud.js` (version tag) | Official patch notes | |
| News carousel slides | `components/news-panel.js` → `SLIDES` | Official news | Text only. |
| Free operator showcase | `site/free.js` → `FREE` | Endfield Talos Wiki operator page; official event page | Name, element, class, weapon, faction, tags, event name and dates, rewards. Art: `art/free/<slug>.webp`. |
| Days to anniversary readout | `site/site.js` → the `#ttAnnivN` line (date `2027-01-09`) | Official announcement | |

### Pull Planner (`site/planner.js`)

| What | Constant | Source | Notes |
| --- | --- | --- | --- |
| Live and upcoming banners | Read from `BANNERS` in `event-center.js` | Official | Update `BANNERS` and the planner follows. |
| Pull / skip advice per banner | `ADVICE`, `ADVICE_SRC` | Community banner guides (currently LDPlayer's 1.7 guide) | Rewrite each version in your own words and credit the guide. |
| Version 2.0 teased characters | `TEASED` | Nov 21 special program coverage (Gematsu, Dot Esports) | Only Warfarin and M3 are named; replace descriptions with names and dates once announced. |
| Possible reruns | `PAST` | Past limited operators | Add each new limited operator after its banner ends. |
| Income per day / week / Monthly Pass | `INCOME` | Community pull-count guides (Game8, EnjoyGM, TopUpLive) | Daily missions 200, weekly 500, Monthly Pass 200 a day + 12 Origeometry. Check after big economy changes. |
| Pull cost and Origeometry rate | `ORO`, `GEO` | Prydwen gacha guide | 500 Oroberyl a pull; 1 Origeometry = 75 Oroberyl. |
| Pity milestones | `GOALS` | Prydwen, Icy Veins, Destructoid | 80 guaranteed 6★, 120 guaranteed featured, 240 copy token. |

### Gacha simulator (`site/gacha.js`)

| What | Constant | Source | Notes |
| --- | --- | --- | --- |
| Banner list and off-rate operators | `BANNERS` | Official banner details | Off-rate 6★ are only known for Kay's banner (Argent Flow, Si); others use the standard five. |
| Standard 6★ pool | `STANDARD6` | Community gacha guides | Ardelia, Pogranichnik, Last Rite, Ember, Lifeng. |
| Limited operators for "what if" banners | `LIMITED` | Past banners | Add each new limited operator. |
| Rates and pity rules | Top comment and `roll()` | Prydwen / Icy Veins / Mobalytics gacha guides | 0.8% / 8% / 91.2%; +5% a pull from pull 66; 80 hard pity; 120 featured; 10-pull 5★; free ten-pull at 30. |

### Operators, builds and teams

| What | File → constant | Source | Notes |
| --- | --- | --- | --- |
| Operator list (name, rarity, element, class, version) | `site/site.js` → `OPS` | Official operator reveals; Endfield Talos Wiki | Add each new operator. Missing versions: Camille, Liino, Mi Fu. Ardelia's element should be double-checked. |
| Builds: ranked weapons, gear sets, skill priority, teammates, teams | `site/operators.js` → `BUILDS` | **datafield.cc** (one page per operator: `datafield.cc/characters/<slug>`) | Copied Dec 1, 2026; update `CHECKED`. Mimino and Catcher have no calculations yet. Pogranichnik's gear is from Icy Veins. |
| Weapon type and one-line role (first 8 operators) | `BUILDS[...].wt`, `.role` | Icy Veins / Mobalytics guides | Other operators have none yet. |
| Recommended teams on the Teams screen | Built from `BUILDS[...].teams` | datafield.cc | Updates automatically with `BUILDS`. |
| Portraits and team figures | `art/portraits/<slug>`, `art/team/<slug>` | Your own screenshots | Placeholders until added. |

### Other pages

| What | File → constant | Source | Notes |
| --- | --- | --- | --- |
| Dev livestreams | `site/streams.js` → `STREAMS`, `ANNIVERSARY` | Official announcements (X, YouTube) | Missing: 1.2–1.4 stream dates. |
| Community links | `site/site.js` → `COMMUNITY` | — | Check links still work. |
| Lore sections | `site/site.js` → `LORE` | In-game story; your own writing | In progress. |
| Factory tile link | `site/site.js` → `EXTERNAL.factory` | KyoStinV's YouTube | Currently his "Exploration Missions" playlist. |
| Site changelog | `site/sitepages.js` → `LOG` | You | Add an entry for every site update; the notice dot comes back for everyone. |
| Contact details | `site/sitepages.js` → `CONTACT` | You | Empty rows are hidden. |
| Credits on the About page | `site/site.js` → the `credits` view | — | Credit every source used above. |

### Live data that needs a server

Reddit top posts and Twitch live channels can't be typed in; they need a small server-side function with API keys. See `hosting/README.md`.

### If you automate collecting data

- **Ask first.** Most of these sources are hobby projects or company sites. Many sites, such as wiki.gg wikis, block automated readers, and datafield.cc has no public API. Ask them for an export or permission, and credit them on the About page.
- **No datamining.** Use official announcements and published community guides only, never data extracted from game files.
- **Keep it reviewable.** Have any script write a data file (for example `data/builds.json`) and check the changes before publishing.

---

## Original README

# Endfield Menu

A fan-made recreation of the *Arknights: Endfield* main menu, written in plain HTML, CSS and JavaScript — no build step, no dependencies.

![Preview](docs/preview.jpg)

> **Unofficial fan work.** This project is not affiliated with, endorsed by or connected to Hypergryph, Gryphline or the *Arknights: Endfield* team. *Arknights: Endfield* is a trademark of its respective owners. The icons on the menu buttons, the counter badges of the top bar, the permission-tier emblem of the player badge and the radar on the level pill are redrawn as SVG from a screenshot of the game: they are Hypergryph's artwork, live in `components/button-art.js` and are **not** covered by this project's license. The background's colour field (`components/backdrop-field.js`) and the contour lines on the top two cards (`components/card-contours.js`) are taken from the same screenshot and are excluded too. Every other icon, texture and shape is drawn from scratch in SVG/CSS. The map in the middle of the disc is intentionally left blank, and the player name and UID are placeholders (`xxxxx`).

## Features

- **Real 3D scene.** One perspective camera looks down at a tilted plane. UI groups float at different heights, and the dial rings stack like a cylinder. The camera sways with the mouse through a small spring.
- **Background matched to the game.** The blurred game world behind the menu is a smooth colour field sampled from a screenshot. Thin circles, a straight line, a small yellow ring and nine "+" marks float in the 3D scene at coordinates measured from the screenshot, so they shift with the camera like the rest of the menu.
- **View-dependent shadows.** Every card, tile and button has a "back plate" copy that leans with the camera angle. The shadow values are quantized, so a resting camera triggers no style work.
- **Opening and closing transitions** timed frame by frame from captures of the game's menu. On open, the backdrop cuts to the dimmed world and the disc grows in flat, then tilts up to face the camera over a transition skeleton (a dotted disc, a cyan reticle and a sweeping dark ring). The map is revealed from the top of the disc, the cards and tiles slide in from the disc's side, and the readouts blink on. On close, the cards jump out and implode, the tiles clear from the bottom up and slide away, the disc tips back and shrinks, and the backdrop cuts back. The entrance replays every time the menu reopens.
- **Hover and carousel as in the game:** cards and tiles lift and brighten under the pointer and sink when pressed, and the news slides push each other sideways.
- **Scrollable right column** with all 18 of the game's tiles. Supports wheel easing, drag with rubber-band overscroll, flick inertia and spring-back.
- **Breaking-news carousel**, notification markers, a level pill, an energy readout, currencies and stamina.
- Respects `prefers-reduced-motion`: the entrance, exit and idle animations are skipped and the camera stays still.

## Run it

Open `index.html` in a browser. That's it.

You can also serve the folder with any static file server:

```bash
npx serve .
```

The fonts (Rajdhani, Noto Sans SC, Inter, JetBrains Mono) load from Google Fonts. Offline, the page falls back to system fonts.

Developed and tested in Chromium-based browsers (Chrome, Edge). The page relies on `@property`, `transform-style: preserve-3d` and the individual `scale` property.

**Controls**

| Input | Action |
| --- | --- |
| Mouse move | Sway the camera |
| Mouse wheel / drag over the right column | Scroll the tiles |
| `Esc`, the ✕ button or the red power button | Close the menu |
| `Esc` again, or click the hint at the bottom | Reopen the menu (the entrance plays again) |

## Project structure

```
index.html                  page skeleton, design tokens, the backdrop's open/close cuts and shared keyframes
components/
  shared-defs.js            SVG icon sprite + EF.addStyle() and EF.labelSVG() helpers
  button-art.js             button icons, counter badges, the badge's tier emblem and the level pill's radar redrawn as SVG from the game (© Hypergryph, not covered by the license)
  shared-geometry.js        disc geometry (centre, bezel radius, column radius) + arc helper
  shared-scene.js           3D camera, layers, depth compensation, shadow lean
  backdrop-field.js         background colour field sampled from the game (not covered by the license)
  backdrop.js               paints the background and places the floating 3D decorations
  card-contours.js          contour lines on the top two cards, traced from the game (not covered by the license)
  hud.js                    system buttons, power button, close button, ping/UID line
  top-bar.js                currencies and stamina pill
  news-panel.js             "Breaking News" carousel
  player-badge.js           player card
  left-cards.js             the four left cards and their cables
  right-tiles.js            the scrollable two-column tile grid
  disc.js                   the central well with its empty map (put your own content here) and the disc's open/close pose
  transition-skeleton.js    dotted disc, reticle and dark ring shown only while the menu opens or closes
  dial-rings.js             ring planes around the disc and the swaying flags
  level-pill.js             exploration level pill
  energy-pill.js            energy readout
  disc-buttons.js           the two yellow buttons under the disc
  app.js                    mounts everything, fits the 1920×1080 stage, open/close and entrance
```

Each component injects its own stylesheet, declares its markup, and exposes a `mount(...)` function on the shared `EF` namespace. `app.js` decides which scene layer each one goes into.

## Customizing

- **Labels and icons** live in small data arrays at the top of each component: `CARDS` in `left-cards.js`, `TILES` in `right-tiles.js`, `SLIDES` in `news-panel.js` and `BUTTONS` in `disc-buttons.js`. Each button names its icon (`art`, an id in `button-art.js`, or `icon`, a symbol in `shared-defs.js` as the last two tiles do) and lays its label out with `text`: the font size, each character's position and an optional lean matrix, measured from the game.
- **Handling clicks:** buttons report their `data-action` through a DOM event:

  ```js
  document.addEventListener("ef-action", (e) => console.log(e.detail.action));
  ```

- **The centre of the disc** (`.ef-core__map`, inside the round well `.ef-core__win` in `disc.js`) is an empty map that sits inside the 3D cylinder. Drop your own map, chart or artwork in there: on open it is revealed from the top of the disc like the game's map, and on close it blinks out.
- **Timing:** each component writes its entrance and exit times as absolute delays in its `body.ef-in` / `body.ef-out` rules. The whole entrance must end within 900 ms and the exit within 500 ms (`ENTRANCE_MS` / `EXIT_MS` in `app.js`). `index.html` keeps the backdrop's cuts (`--ef-in-cut`, `--ef-out-cut`) and the stage's fade (`--ef-out-fade`); read them only in rules that select through `body.ef-in` / `body.ef-out`, and let those rules name their subjects by class, so the two classes restyle only the animated parts.

## License

[GNU General Public License v3.0 or later](LICENSE) (GPL-3.0-or-later). You may use, study, modify and share this project, commercially or not; anything you distribute that is based on it must be released under the same license, with its source code.

The license does not cover `components/button-art.js`, `components/backdrop-field.js` and `components/card-contours.js`: the icons are *Arknights: Endfield* artwork © Hypergryph, redrawn for this fan recreation, the background colours are sampled from a screenshot of the game, and the card contour lines are traced from it. Replace them with your own artwork if you need everything under one license.

---

### 中文说明

《明日方舟：终末地》主菜单的同人复刻，纯 HTML / CSS / JS，无需构建，直接用浏览器打开 `index.html` 即可。

本项目为非官方同人作品，与鹰角网络（Hypergryph）、Gryphline 及《明日方舟：终末地》官方无关，也未获其认可。菜单按钮上的图标、顶栏计数器的徽标、玩家徽章的权限等阶徽记与探索等级的雷达图标根据游戏截图重绘为 SVG，属于鹰角网络的美术作品，位于 `components/button-art.js`；背景色场采样自同一张截图，位于 `components/backdrop-field.js`；顶部两张卡上的等高线也由该截图逐线描摹，位于 `components/card-contours.js`。这三个文件不在本项目许可范围内；其余图标与图形均为自绘，背景中漂浮的线条与十字标记按截图测得的三维坐标摆放。圆盘中央的地图有意留空，玩家名与 UID 均以 `xxxxx` 占位。许可证为 GNU GPL v3.0 或更高版本（GPL-3.0-or-later）：可自由使用、修改和分发（包括商用），但分发本项目或其衍生作品时须采用同一许可证并提供源代码。
