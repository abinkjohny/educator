# Navigation & Workspace

educator is split into two seamless areas sharing the same appearance mode (`Light` / `Dark` / `System`) and explanation depth (`Everyday` / `Exam / Interview`) preferences:

## Public Homepage (`/`)

- Sticky responsive header with brand mark, section links, Docs/GitHub links, theme switcher, and **Open Lab** CTA.
- Live **Binary Search Preview** driven by real trace execution — click **Next Step** / **Previous** / **Reset**, pick a target (including missing value `31`), and switch between **Everyday** and **Exam** narration.
- Overview sections covering tracks, dual-level learning, laboratory state conventions, Pen & Paper / Exam Prep, and Apache-2.0 open-source contribution links.

## Learning Application Shell

All 11 workspace routes share a collapsible desktop sidebar, responsive tablet/mobile drawer, skip-to-content link, and consistent top-bar controls:

| Route | Purpose |
|---|---|
| `/dashboard` | Hub linking every track, prep tool, and settings |
| `/dsa` | Sorting algorithms & Binary Search (`/dsa/[algorithm]`) |
| `/daa` | Complexity, Greedy, DP, Backtracking & Master Theorem (`/daa/[topic]`) |
| `/smps` | Path search (9 algorithms), TSP & Local Search (`/smps/optimization/**`), and Minimax, Alpha-Beta, AO*, Blocks World & CSP (`/smps/advanced/**`) |
| `/shell` | Safe virtual Linux terminal simulator (composer, tree viewer, 6 guided missions) |
| `/pen-and-paper` | Hand-solved trace tables & reveal-next-step practice |
| `/practice` | Quizzes, 33-algorithm revision matrix & read-only Python templates |
| `/flashcards` | Active-recall flashcards & missed-card queue |
| `/glossary` | Paired formal & beginner CS definitions |
| `/progress` | Coming soon: your completed labs, quiz results, and flashcards |
| `/settings` | Appearance mode and explanation depth, with a live preview |

### Sidebar and Menu

- **On wide screens** (1024 px and up), the sidebar stays in view while you scroll. If the window is short, its list scrolls by itself.
- **Collapse sidebar** shrinks it to icons. Your browser remembers the choice.
- **On smaller screens**, the menu button in the top bar opens the same list. Close it with `Escape`, the close button, or a tap beside it.
- While the menu is open, `Tab` stays inside it and the page behind it doesn't scroll. When you close it, focus returns to the menu button.

### Breadcrumbs

Inside a track, the top bar shows where you are, for example **AI: SMPS / Optimization / TSP / Nearest Neighbor**.

- Select a level to go up to it. Levels without a page of their own, such as **TSP**, are plain text.
- When the top bar is short of room, the first levels move into the **…** menu.

## Keyboard Shortcuts & Controls

- **Appearance Mode** (`Light` / `Dark` / `System`) and **Explanation Depth** (`Everyday` / `Exam / Interview`) radio groups support **Arrow**, **Home**, and **End** keys.
- Menus close with **Escape**.
- **Playback** in every lab: `←` and `→` step, `Home` and `End` jump to the first and last step, and `Space` plays or pauses.
- **Flashcards**: `Space` reveals the answer, and `←` and `→` change card.
- A focused button, link, field, or switch always keeps its own keys, so `Space` on **Next** presses **Next**.
