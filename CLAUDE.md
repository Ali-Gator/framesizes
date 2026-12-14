# Frame Sizes — Development Rules

Governing spec: `openspec/specs/constitution/spec.md` (where truth lives, how it is cited, how it is proven). How specs map to code and how changes run: `openspec/specs/spec-workflow/spec.md`. Research and site map (hubs, pages, keywords): https://claude.ai/artifact/3mBdEjuPsrJZsootpaHH18. On-page SEO guide (URL, title, h1, description, keywords, tags per page): https://claude.ai/artifact/KbaLF8WnJ2jRWc55r5yfcx. Tracker: see "Workflow config" below.

## Layout

pnpm workspace, Node 22.18+. `apps/web` is the Next.js app (Vercel Root Directory), statically rendered. Shared pure-TypeScript code (the size engine) goes under `packages/<name>` when the first change needs it.

## Workflow: Spec -> Tests -> Code

Work is an OpenSpec change under `openspec/changes/t<N>-<slug>/` (`T<N>` = its Tracker row). Drive it with `/opsx:propose`, `/opsx:apply`, `/opsx:archive`. A batch of backlog fixes is `backlog-<n>` instead, with no Tracker row: plan it with `/backlog-batch`, ship it with `/backlog-fix backlog-<n>`.

1. **Spec first** — the delta at `openspec/changes/<change>/specs/<capability>/spec.md`.
2. **Tests second** — cite the scenario at its permanent path: `{@link openspec/specs/<capability>/spec.md#<scenario-anchor>}`.
3. **Code last.**

- A capability touched for the first time uses `## ADDED Requirements`, never `MODIFIED`.
- Archiving a brand-new capability keeps only its Purpose and Requirements. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/<capability>/spec.md` after archive.
- Add the capability's row to `openspec/specs/README.md` at archive, not before: until the permanent spec exists, the row blocks every edit to its paths. Leave exempt files (below) out of rows; the hook never gates them.
- **After every `/opsx:archive` of a `t<N>` change, update the Tracker** (the Tracker doc in "Workflow config", with the docs tools): set row `T<N>`'s Status (`Done` when the change completes the task, otherwise `In progress`) and add one line at the top of the Log table: today's date, `Claude Code`, what the change shipped. A `backlog-<n>` change skips this. No docs tools: print the status and log line for the user to paste. This step lives here, not in the generated OpenSpec skills, so `openspec update` never drops it.
- A change touching only exempt paths (below) sets `skip_specs: true` in its `.openspec.yaml` instead of inventing a requirement.
- `openspec validate --changes` runs in CI, not in the pre-commit hook: a half-planned change stays committable.

### A page with no approved design yet

The design is always its own step, done outside the code. `/opsx:propose t<N>` for a page with no design link under "Design source" runs by default in two phases (T4 ran this way; T7 and T11 split the same way):

1. **Phase 1 change and designer prompt, in one turn.** Propose `t<N>-<slug>-engine`: the pure math in `packages/<name>`, no UI and no page. Its proposal records the page's SEO-guide rows and the questions the canvas must settle. In the same turn, give the user a self-contained prompt for an AI designer. It names:
   - the design system and the closest approved sibling canvas;
   - the page's head values from the SEO guide, verbatim;
   - the widget's steps and the engine's rules, with real numbers;
   - every state to draw: each result, custom or empty, bad input, back;
   - desktop 1280 and phone 390 boards, and the page sections;
   - the open product questions, recommendation first;
   - plain copy: short sentences, no marketing tone, every fact and keyword kept, since it is humanized later (step 4).

   A page with no engine work skips the change: the prompt only.

2. **Design.** The user brings back the canvas. Check it against the phase 1 change and ask for approval of the canvas and its answers to the open questions. Then record its link under "Design source".
3. **Phase 1 implementation.** Fold what the canvas changed in the engine into the phase 1 change (`/opsx:update`), then `/opsx:apply` it. Phase 1 usually has no visitor-facing text; if it adds some (labels, names), the humanizer rule under "Conventions" applies to it too.
4. **Phase 2 change and implementation.** Propose `t<N>-<slug>` (the UI, copy, SEO and the page going live), then apply it. The proposal takes the copy from the canvas, and its tasks include a humanizer step. During `/opsx:apply`, Claude runs `humanizer:humanizer` over all of the page's visitor-facing text before the commit that adds it: the canvas copy, the FAQ, labels and alt text ("Conventions"). The title, `h1` and description come verbatim from the SEO guide and are not reworded. A rewording that changes what the approved canvas says goes to the user first.

### Exempt from the spec hook

Tests (`__tests__`, `*.test.*`, `*.spec.*`), docs and markdown, config files (`*.config.*`, `tsconfig*.json`, `package.json`), `apps/*/src/components/ui/**`, `apps/*/src/app/globals.css`, `scripts/**`, `apps/*/public/**`, any `*.json` / `*.yaml` / `*.yml` / `*.css`, `.claude/**`, `.env*`, `.gitignore`.

## Review and gates

- Each phase runs on its own branch. Commit freely; review once per phase with the `phase-review` skill (`/code-review high` in a fresh subagent).
- After `/opsx:apply` finishes, without being asked: phase review in a fresh `general-purpose` subagent (never inline), fix its findings, log what stays unfixed in `docs/backlog.md`, `/opsx:archive`, push, open a PR to `main`, and turn on its auto-merge with a merge commit (never squash).
- The user approves: a design before its UI proposal, any edit to an existing test, and every paid run.
- Decide technical choices yourself and report them in plain words. Ask the user only product, money or approval questions, one plain sentence each, with your recommendation first.
- `pnpm fix` then `pnpm test` is the manual phase gate. CI runs `ci.yml` (format, lint, typecheck, unit + citation gate), `openspec.yml` and `e2e.yml` on every push; `main` requires the `check`, `e2e` and `validate` checks.

## Backlog (`docs/backlog.md`)

Do these without being asked, in every phase:

- **Add.** Before archive, log every review finding you did not fix, and every defect or gap found along the way that is worth fixing later, as a `BL-nn` item (shape, ids and status rules are at the top of the file). Say in the PR which ids you added.
- **Route.** Work a Tracker row already owns stays in the Tracker. The backlog holds what no change owns.
- **Fold in.** When proposing a change, read the backlog and take the items in its area into its tasks. Delete an item when its fix ships, in the same PR.

## Hooks (`.claude/settings.json`)

1. **check-spec-exists** — blocks `Edit`, `Write` and visible `Bash` writes to a mapped path whose spec is missing. It guards against forgetting, not evasion: a path no README row matches is never blocked, and the Bash shapes it cannot read are pinned in `scripts/__tests__/hook-bash-write-targets.test.ts`.
2. **pre-commit-tests** — runs `format:check`, `lint`, `typecheck`, `test:unit` before any agent `git commit` — {@link openspec/specs/spec-workflow/spec.md#requirement-every-agent-commit-passes-the-fast-gates}.

## Conventions

- pnpm only. Everything written to the repo is English; chat replies are English unless asked otherwise.
- Every page targets one search intent and carries its own widget variant (research artifact, Plan tab). SEO basics per page: unique title, description, canonical, one `h1`, static HTML for the content.
- A change that adds or edits a page takes its URL, title, `h1`, description, keywords, alts, Open Graph and JSON-LD from the On-page SEO guide (a Claude Doc split into tabs that each read whole: read the doc to list its tabs, then read only the tab you need with the docs tools; copy the page's rows from the "Per-page map" tab into the proposal; the rules live in three "Rules: …" tabs and the checklist in "Start here") and passes the guide's pre-publish checklist before archive. If the guide and the research disagree on a keyword, the research wins and the guide gets fixed.
- A change that adds or edits visitor-facing text (page copy, headings, FAQ answers, labels, title and description, alt and `aria-label` text) runs the `humanizer:humanizer` skill over the new or changed text before commit. It keeps every fact, size and SEO-guide keyword as it was.

## Workflow config

Read by the global `backlog-batch`, `backlog-fix` and `phase-review` skills (`~/.claude/skills/`).

- **Tracker:** https://claude.ai/artifact/StxPSLNos2SZYKWXUK4ueP (Claude Doc: Tracker table + Log; edit with the docs tools)
- **Gate commands:** `pnpm fix`, then `pnpm test`. Pre-push checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `openspec validate --all --no-interactive`.
- **Paid scripts (never run without the user's yes):** none yet. Anything that calls a paid API (AI, email, image generation) goes here when added.
- **Design source:** Lane-C designs are drawn as a canvas artifact the user approves; record each link here.
  - Home page (F1, `/`): https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD, approved 2026-11-10.
  - Phone 375 picker and six common sizes (BL-11, BL-12, BL-19): same canvas, boards a–f, "Phone 375 — six common sizes" and "Phone 375×548 — short phone", approved 2026-11-13.
  - F2 Frames on your wall (`/frame-sizes-on-wall`, T7): https://claude.ai/artifact/AzNYiLnMFAN8rg8eeMaXZX, approved 2026-11-15.
  - G1 Gallery wall planner (`/gallery-wall-planner`, T11): https://claude.ai/artifact/HGW1ti5mv6Mc8BqPRepXGd, approved 2026-11-16.
  - G1 v3 balanced layout and letter chips (BL-71, BL-72): same canvas, boards n–u (row "v3 (backlog-5)"), version 13, approved 2026-11-20.
  - T23 Chrome extension + T24 extension section and page (`/extensions/gallery-wall-layout-generator`): https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv, approved 2026-11-17 (also holds the v2 sample room and the G1 "change sizes" board).
  - T23 Chrome Web Store graphics (small promo tile, 128 store icon, three screenshots; 1x PNGs in `apps/extension/store/`): https://claude.ai/artifact/QwSKJm2AYhdU2mEUejMMkF, approved 2026-11-18.
  - T25 language picker (X1 header trigger, dialog, phone sheet, RTL): https://claude.ai/artifact/DkYgEZL6NprbwHUPYdoL5G, approved 2026-11-20 (phone: option A, globe-only button).
  - BL-76 mirrored pin picture for Arabic Chrome (board "m-rtl", variant of T23 board m; 375 and 1280 previews): https://claude.ai/artifact/XHTeX8iuNAKsHAZY7XqzoZ, approved 2026-11-21.
  - F3 How big is 8x10 (`/how-big-is-8x10`, T3): https://claude.ai/artifact/274YEEAkh69NAuaRf4vk6C, version 18, approved 2026-11-21 (sheet of paper offered only where it fits across the box).
  - F4 Measure a picture frame (`/measure-picture-frame`, T4): https://claude.ai/artifact/SqK52EoyyoLLXzRPPKSUkB, approved 2026-11-22 (all four measurements; a custom size names the nearest sizes below and above; metric frames A4, A3, 30x40, 40x50 and 50x70 cm, the closer size wins; a rounded moulding is measured flat from the front).
  - F5 Frame and mat calculator (`/frame-mat-calculator`, T5): https://claude.ai/artifact/PjZ5GizsgyTKMvx6nAfdRp, approved 2026-11-23 (Q1–Q8 option A: exact size, pre-cut frames with their borders, next size up, square frames; reverse names the print below and the frame's own mat; 2 in default border; metric kept).
  - F6 Poster frame sizes (`/poster-frame-sizes`, T6): https://claude.ai/artifact/43JSmmnTJHtj55WBpR84qT, approved 2026-11-23 (Q1–Q10 option A: ten poster sizes with A3, A2, A1; custom size field; pre-cut frames plus any frame with a 1–4 in border; 27x40 gets the 2 in custom frame; no 24x30 or 30x40; "A2 frame" by name; painting section in copy; portrait/landscape switch; opens on 24x36 without a mat; one three-column table).
  - F7 Frame mockup (`/frame-mockup`, T8): https://claude.ai/artifact/8YexFJ28z3TrXTGLJteFSf, approved 2026-11-24 (Q1–Q10 option A: 19 US sizes plus A3, A2, A1 turned to the artwork, each chip with its cut; an original sample artwork on 24x36, no mat, above the sofa; fill and drag; black, white, light oak, walnut at 1 in; sofa wall and plain wall, own photo on F2; v2 room colour; whole wall and close-up; free 2,400 px PNG, no watermark; No mat / Mat switch; frame-shape table linking Art print sizes).
  - T27 store-aware X1 and G1/F2 extension section (Chrome, Edge, Opera; `?store=edge|opera`): https://claude.ai/artifact/ME5xpbNULkbax27e4vRqqp, version 1795872373-3de2, approved 2026-11-28; Edge boards d2/d4 redrawn the same day to Edge 158’s real flyout, click 2 is a pin as in Chrome (Q1 A: `?store=` first, then the browser's brands, then Chrome; Q2 A: Edge and Opera labels stay English in all 28 languages; Q3 B: browser-neutral X1 title and description, SEO guide changed first; Q4 A: Opera boards built only after T28 confirms its side panel).
  - T28 Opera boards d3, d5 (Arabic, new) and e3 on the T27 canvas (https://claude.ai/artifact/ME5xpbNULkbax27e4vRqqp), version 1795893366-bcdb (Version 33), approved 2026-11-28 (Version 34, 1795894406-0159, only widens the drawn tab so its title clears the ×), redrawn from the owner's Opera 141 macOS screenshots taken on X1 at framesizes.app: the cube (1), a menu with "Extensions" and ×, "Access requested", the row's pin (2) and ⋮, "Manage Extensions"; right-click "Copy Image", "Try on my wall", "Inspect Element", each in its own group; d5 mirrors d3 like d4, English labels.
  - T27 Edge store graphics (300 logo and 1400 × 560 large promotional tile, `apps/extension/store/edge/`, rendered by `scripts/render-store-graphics.ts`): approved as PNGs 2026-11-28 (headline "Plan your gallery wall at true size").
  - T28 Opera store screenshots (three 612 × 408 PNGs in `apps/extension/store/opera/`, rendered by `scripts/render-store-graphics.ts` from the 1280 × 800 set, nothing cropped): approved as PNGs 2026-11-28.
  - Comparison block, F5 and F3 (BL-150, BL-151): https://claude.ai/artifact/LtjPJ5cJBUhX4YQcdA9Tg8, version 1795960964-a0d7, approved 2026-11-29 (F5: the 11x14 and 16x20 cases get a pre-cut vs 2 in cut-to-order table, the diploma case unchanged; F3: an 8x10 / Letter / A4 table replaces the Letter and A4 cards, the credit card becomes one sentence; F6 skipped, its chart already compares with and without a mat). Badges, faded sections and the BL-148 label on the boards are review markers, not design.
  - P1 Poster sizes (`/poster-sizes`, T9): https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC, version 1796141608-f1f8, approved 2026-11-30 (version confirmed by the owner 2026-12-01; Q1 C: 16 sizes, 8.5x11 to 36x48 with 24x30 and 30x40, then A4 to A0; Q2–Q10 option A: one wall at true scale beside a sofa, a person or a door, every pick on one centre line; one to three picks, a fourth takes off the oldest, the last stays; opens on 18x24 and 24x36, portrait, above the sofa; pixels at 300 DPI plus a 150 DPI sentence; no custom size; one table; portrait/landscape switch; one comparison line per pick; the draft use lines; cm drop a trailing .0).
  - P2 Poster board sizes (`/poster-board-sizes`, T10): https://claude.ai/artifact/CHwzjrBeyr26dA71DUvomz, version 1796233473-ba76, approved 2026-12-02 (version 1796147465-8a33, Version 14, approved 2026-12-01; drawn from the change's `designer-prompt.md` in a design subsession; Q1 C: eight boards, poster board 22x28 and 14x22, foam board 16x20, 20x30, 24x36 and 30x40, tri-fold 48x36 and 40x28; Q3 B: tri-folds named width first everywhere, one sentence that stores list 36 x 48 and some call it 24 x 36; Q2, Q4–Q11 option A: one board at a time with panels, folds, a 4 in title strip and Letter pages ½ in apart and from every edge and fold; no scale reference beyond the pages; Letter only; a "Print layout" button for one Letter page at 1:n with a scale bar in the page margin; pixels in one sentence; opens on 22x28; one table; flat boards upright only).
  - G2 Gallery wall ideas by room (`/gallery-wall-ideas`, T12): https://claude.ai/artifact/E3H9bkv5aFoW4hvWrTQrJQ, version 1796382632-2445, approved 2026-12-04 (drawn from the change's `designer-prompt.md`; no engine rule changes; Q1–Q11 option A: four rooms in the widget, dining room, hallway and kitchen as copy h3s; three sizes per room; widget right after the answer; "Open in the planner" link `?room=living&size=sofa&layout=row3`, flagged: G1 needs bed, TV and stair scenes, Grid of six and the climbing templates to open every idea; headboard fixed at 48 in; one room at true scale with idea cards; a template that does not fit is hidden with one line saying why; family photo and mirror in copy; opens on the living room, three-seat sofa, row of three 16x20; drawn v2 room; fit line "60 in wide, about 71% of the sofa").
  - G3 How high to hang pictures (`/how-high-to-hang-pictures`, T13): https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6, approved 2026-12-05 (drawn from the change's `designer-prompt.md`; Q1–Q10 option A: 8, 9 and 10 ft ceiling chips that move only the drawing and the tight line; 57 in fixed, copy says some galleries go up to 60 in; 8 in fixed above furniture, copy says 8 to 10 in; furniture height typed with Sofa 34 in and Headboard 48 in chips; the furniture rule always wins; typed outside height and width, width optional with one hook; One hook or wire / Two D-rings switch; true-scale v2 room drawing with a measuring line to the nail; opens on an open wall, 22 in frame, drop empty; mirrors and groups in copy only; phone tabs Where, Frame, Hanger, Ceiling).
  - G3 phone labels (BL-180, BL-182): https://claude.ai/artifact/XkUr1EeBPcV1xNPwvcCVss, version 1796759390-977d, approved 2026-12-08 (drawn from `docs/design-prompts/bl-180-g3-phone-pills.md`; Q1–Q5 option A: below 48 rem the measuring pill while it says Centre, Top and Bottom wrap to two lines, word over length, nail and 8 in pills stay one line, desktop one line; the measuring pill sits left of its line, else right of it over the frame unless a nail is under it, else the wall widens; when Top and Bottom cannot fit right of the frame the drawing shows just enough more wall at true scale, stage size kept, room on the floor line, lamp and plant at the new edges on desktop, which includes the 76 in near-ceiling frame on a phone (113 in of wall); phones drop the "57 in centre line" label, desktop keeps it; a pill never leaves the stage and Top and Bottom push apart when they touch).
  - G3 "N in apart" pill (BL-188): same canvas, row "BL-188 'N in apart' pill", version 1796920629-2cfe, approved 2026-12-10 (option A: the pill hangs 4 px under the D-rings' line, moves down just past any of the frame's pills it meets, then stays inside the stage; no other pill moves; phone 390 boards 11x14, 8x10 and 6x4 above the sofa in in and cm, desktop 1280 8x10; board "today" shows the overlap before the fix).
  - G4 How to make a gallery wall (`/guides/how-to-make-a-gallery-wall`, T14): https://claude.ai/artifact/MagTN2H9kteofhanzEgySR, version 1796992708-8b79, approved 2026-12-11 (drawn from `docs/design-prompts/t14-g4-gallery-wall-guide.md`; no engine rule changes; Q1–Q9 option A: the mini planner inside step 3 "Plan the layout"; it gives size, bottom, top and share of the 84 in sofa, no nails; "Open in the planner" is a plain link to the planner's start (T29 later); a layout under half the sofa stays on with one plain line; one drawn picture per step, alt text says what the hands do; "By Frame Sizes · Updated" line linking /about; opens on One big, two on each side above the sofa, 3 in gap, with the readout's "Two-thirds of this sofa is 56 in" note; drawn v2 room; no steps-at-a-glance list. The picks live in the page's query, written with `replaceState`, so back returns to them).
  - PH1 Standard photo print sizes (`/photo-print-sizes`, T15): https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2, version 1797177590-264f, approved 2026-12-13 (drawn from the change's `designer-prompt.md`; Q1–Q10 option A: the 15 sizes, wallet to 20x30 plus 4x4, 5x5, 8x8, 12x12; four tiles (wallet, 4x6, 5x7, 8x10; 2 × 2 on a phone) each with its whole-percent cut, a chip row of all 15 with "N% cut", one size large; an original drawn 4:3 sample photo, 4032 × 3024 px, before any upload; the whole photo with the cut strips shaded and the print outlined, readout "4x6 cuts 11% of this photo, from the top and bottom" plus the pixels kept; drag or arrow keys (5%, Shift 25%, Home/End) move the crop for that size only and its tile follows; no quality verdict in the widget, pixels at 300 DPI as a fact, DPI checker linked in copy once live; one chart table with group rows, inches and cm both shown; the draft use lines except 4x4 "Small square prints of square photos"; F1's SizeCompare of all 15 under the table; prints turn to the photo, no switch, names stay 4x6. F7's upload box, notes and errors; the phone shows a "Choose a photo" button above the tiles so the first crop is above the fold).
  - Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5
- **Chrome Web Store listing (T23):** https://docs.google.com/document/d/1TMWz0VdN7widrUj8JASdWACttfJeCHBb8QQ2QbOwbL0/edit?tab=t.0 (Google Doc: name, short and long description, keyword tables with Times used). The only copy; the Tracker's "Chrome extension and wall tool" section links to it.
- **Microsoft Edge Add-ons listing kit (T27):** https://claude.ai/artifact/M9vqUC7riwoQ46wpsfYkSY (Claude Doc: package, long description with keyword table, search terms, Properties and Privacy answers, certification notes, graphics, publishing guide). Written for package 0.1.1.
- **Opera add-ons listing kit (T28):** https://claude.ai/artifact/EAYjQy8dDf7Yi9eMLGaXUj (Claude Doc: package, summary and long description with keyword table, links, graphics, source note for reviewers, publishing guide). Written for package 0.1.1.
- **Importance order (backlog-batch pass 1):** a wrong size or broken widget a visitor sees; then SEO defects on a live page (indexing, titles, canonical, Core Web Vitals); then ads/affiliate revenue leaks; then anything the next hub launch needs; then internal correctness and test gaps; polish last.
- **Required checks on `main`:** `check`, `e2e`, `validate`.
