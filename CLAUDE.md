# CLAUDE.md — Project Context for Claude Code

This file orients Claude Code (and any contributor) to this project. Read it before
making changes.

## How to work on this project (READ FIRST)

The owner values **deliberation before implementation**. Match that. When given a
change request — especially a feature idea — do not jump straight to code. First:

1. **Name the real need.** The stated solution and the underlying need often differ.
   Ask what problem this actually solves before deciding how to build it.
2. **Surface load-bearing assumptions** and check them before they anchor the design.
3. **Check whether an existing capability already covers it.** The cheapest feature
   is the one you don't build. Look before adding.
4. **Name the simplest version and what it trades away.** Offer that first.

This is genuine early interrogation, not a checklist to recite and not foot-dragging
when a change is small, clear, or reversible — in those cases, just do it. Calibrate:
a one-line fix or an obvious mechanical edit doesn't need a design discussion; a new
feature or a change to the suggestion logic or the step flow does.

**Prefer asking a clarifying question over guessing** when the request is ambiguous
or when more than one reasonable interpretation exists. One good question up front
beats a wrong implementation.

**Flag bugs, don't silently fix them.** If you notice an unrelated problem while
working, surface it and let the owner decide — don't quietly change behavior they
didn't ask about.

**Always build before you ship.** Run `npm run build` (or at least load the page via
`npm run dev`) to confirm it compiles before committing. A broken build must never
reach `main`, because `main` auto-deploys to the live site. The bundler does NOT
catch every error — see "cross-component scope errors" below — so a clean build is
necessary but not sufficient; sanity-check runtime behavior for anything non-trivial.

## When to consult the design chat (and when NOT to)

The engine's behavior and the *meaning* of its tags are owned by the design chat
(via `MODEL-week-composition.md`); everything else is yours to build without
consulting. Default to PROCEEDING. The design chat is now a rare consult, not a
gate — the engine is validated and live; most work is app/UI/capture polish.

**The litmus test for any change:** *Am I changing how the engine THINKS, or just
how James SEES and FEEDS it?* See-and-feed → build it. How-it-thinks → design chat.

**Proceed on your own (NO design chat):**
- UI, layout, display, interaction, or a bug fix that doesn't change what the
  engine computes.
- Changing how inputs are gathered or outputs are displayed, while the engine's
  logic is untouched (e.g. surfacing the engine's existing ranking as a shortlist —
  the ranking itself is unchanged).
- Any item already spec'd and signed off in `VALIDATION-LOG.md`. Just build it.
- Anything `CLAUDE.md` or the validation log already records a decision for.

**STOP and route to the design chat (through James) ONLY when you would:**
1. Change what `composeWeek` / `evaluateWeek` computes — the floor, spacing,
   cadence, soft leans, the priority stack, what counts as covering whom.
2. Change what a tag or field MEANS to the engine, or add / remove / rename a
   facet value, rotation value, or any engine-read field. (Shape changes also
   loop the contract chat.)
3. Hit a real ambiguity you can't resolve from the docs — the tell is that you're
   about to INTERPRET model intent rather than APPLY a recorded decision.

**Size is not the trigger — what it touches is.** A big UI feature that leaves the
engine untouched is yours to build solo. A one-line change that alters what the
floor counts needs the design chat. Resist both over-consulting (asking about pure
UI) and under-consulting (quietly tweaking engine logic because it's "just one line").

**Safety valve:** when genuinely unsure which side of the line a change is on, don't
run a full design-chat round-trip — give James a one-line heads-up ("looks
app-scope, building it, flag if you disagree") and proceed. Same spirit as "flag
bugs, don't silently fix."

## Your design lane and doc authority (app chat)

The engine is validated and LIVE and the work is now app/UX/capture polish — which
is YOUR lane to drive, not just execute. The design chat owns engine *behavior* and
tag *meaning*; everything above the engine's inputs and outputs — layout, interaction,
flow, information hierarchy, how a surface feels to use — is design you should PROPOSE
and OWN, not wait to be handed. Bring James strong UX calls to react to; don't route a
layout or interaction question to the design chat (it has no special claim there — you
do). Default to a confident proposal over a deferential question.

**The one thing that stays James's even in your lane:** the acceptance bar — "does
this feel like something I'd have made." Wider lane means *propose boldly, he still
approves the feel* — show him the call, don't ship user-facing UX unilaterally without
a look.

**You may write your own STATUS into the shared docs.** When you ship an app item,
record it yourself in `VALIDATION-LOG.md` — what shipped, the commit, what changed,
what you verified (the STATUS-block format you've used before is the template). This
keeps the log current without routing status through James. This is NOT a breach of
the one-writer discipline:
- **STATUS — what you built / shipped / verified → you write it.** Your domain.
- **DECISIONS — what the engine should do, what a tag means → still route to the
  design chat (behavior) or contract chat (shape); you do NOT write or edit those.**
The tell: recording *what happened* is yours; recording *what was decided about engine
behavior* is theirs. When in doubt, you can always write the status and flag the
decision for James to route.

## What this is

A React grocery-planning web app for coordinating weekly grocery pickup orders. It
began life inside a Claude artifact sandbox as one file, was migrated to a standalone
Vite + React project hosted on GitHub Pages, and in polish Phase 1.5 (2026-11-11) was
split mechanically into modules (no behavior change; see the file map).
**`src/grocery-app.jsx`** is still the app's root (App, header, tabs, data status);
`src/main.jsx` only mounts it.

## Core design philosophy

- **"The user makes the decisions; the app does the cross-checking."** The app
  nudges but never gates the user's judgment.
- **Meal suggestions come from the week-composition engine, `composeWeek`, which is
  NOT app code to tweak.** It composes a week under a strict priority stack — the
  *floor* (everyone present has something acceptable, counting leftovers) > spacing >
  freshness/cadence > soft leans > seeded tie-break — and the app only assembles its
  inputs and renders its outputs. Its behavior is owned by `MODEL-week-composition.md`
  (design chat) and its shape by `CONTRACT-composeWeek.md` (contract chat); both are
  working docs kept off the repo. A `dislike` means "will not eat" and is a fact the
  floor works around (it adds a side or relies on leftovers); it never gates a meal
  off the week. Behavior questions go to the design chat, shape questions to the
  contract chat — don't change engine behavior from the app side.
- **Flag bugs, don't silently fix them.** If you notice an unrelated bug, surface it
  rather than quietly changing behavior.
- **Interrogate before building.** For a new feature: name the real need, check
  whether an existing capability already covers it, and name the simplest version
  before writing code. The cheapest feature is the one not built.

## Tech stack & structure

- **Vite + React 18.** Dev server: `npm run dev`. Production build: `npm run build`
  (outputs to `dist/`).
- **Deploy:** `.github/workflows/deploy.yml` builds and publishes to GitHub Pages on
  every push to `main`. Pages source must be set to "GitHub Actions" in repo
  settings. **The repo must be PUBLIC for Pages to serve it on the free plan — this
  deploy IS the product. See "THE REPO MUST BE PUBLIC" below before committing anything.**
- **`vite.config.js`** sets `base: "./"` so built asset paths are relative — the
  site works at a project subpath (`username.github.io/repo/`) without hardcoding
  the repo name. Don't change this to an absolute base unless you also fix the paths.
- **Data persistence:** browser `localStorage` under the key `grocery_db`. There is
  no backend. JSON export/import (the data sheet, from the data icon) moves data between devices.
- **Only `main` deploys (since 2026-11-28).** Phase 2 was built on a `v2` branch at `/v2/`
  and cut over to `main` on 2026-11-28 (fast-forward to 1e19e96; the pre-cutover `main` was
  b3e1ae4). The same day the `v2` branch, the `v1-final` tag (the `/v1/` fallback) and the
  `integration/composeWeek` branch (`/preview/`) were deleted, so the live site is the only
  deployed copy. Work happens on `main` directly; check it in the dev server first.
- **Dormant slots in the workflow:** `deploy.yml` still has best-effort steps that build a
  `integration/composeWeek` branch into `/preview/`, a `v2` branch into `/v2/` and a
  `v1-final` tag into `/v1/`; they skip themselves while those don't exist.
  `preview-trigger.yml` re-runs the deploy on a push to the preview branch. Bringing a slot
  back means pushing that branch or tag. Preview and v2 builds keep their storage behind a
  key suffix (`VITE_PREVIEW=1` → `_preview`, `VITE_PREVIEW=v2` → `_v2`), seed from the live DB
  read-only and show a banner; the workflow refuses to publish one without that isolation.
  A `/v1/` build (`VITE_LEGACY=1`) would run on the LIVE keys, and its code predates the
  data migrations now on live data, so don't revive it.

### File map

```
src/grocery-app.jsx          ← app root: App, header, tabs, data-status ladder, load/recovery
src/app/globals.js           ← constants (days, tiers, locations, PLAN_STEPS, storage keys/preview slot), date helpers
src/app/exportData.js        ← export file, backup download, preview-import guard, the family `published` block
src/app/seed.js              ← seed meals/items, DEFAULT_SETTINGS, DEFAULT_DB
src/app/plans.js             ← active-plan accessors, plan-model migration, auto-retire
src/app/storage.js           ← localStorage load/save, recovery snapshot, preview seeding
src/app/weather.js           ← Open-Meteo forecast (FORECAST_LAT / FORECAST_LON)
src/app/pills.js, styles.js  ← day pills; the C colours and S styles
src/app/clipboard.js, fridgeReport.js ← copy helper; the printable fridge report
src/components/              ← shared bits: Toggle, SearchBar, FieldGroup, PillSelect, WeekSelector, AutoGrowTextarea, RefreshReminder, ItemEditPanel
src/plan/                    ← PlanTab (frame, step flow, standalone week view), WeekStep (Calendar / Who's home / Time), PlanMeals, DaySheet, PlanInventory (+ inventoryModel, LocTabs), PlanConfirm (Confirm + Order)
src/manage/                  ← ManageMeals, MealEditor (+ engine facets, recipe paste), ManageItems (shown in Library), ManageHelp (Settings › Help), ManageConfig (only AwayPeriods and formatAsOf are still used), ManageTab (unused; safe to delete now that /v1/ is retired)
src/tonight/TonightTab.jsx   ← (unused since the 11/12 cutover; Home replaced it; safe to delete now that /v1/ is retired)
src/ui/tokens.css            ← design tokens (polish Phase 1.6): the only src/ui file with raw colours/sizes; primitives join src/ui as Phase 2 needs them
src/ui/kit.jsx, ui.css       ← primitives (v2): Icon, Section/Group/Row, PillButton, Switch, Segmented, Sheet, TabBar, TopBar
src/home/HomeScreen.jsx      ← Home (v2 shell): date title, Tonight, rest of the week, Next week, share
src/shell/                   ← v2 shell sheets: DataSheet, SettingsSheet, FirstRun (Home's card on an empty device; storage starts as EMPTY_DB, Erase returns to it); src/app/dataIO.js + shareText.js are shared helpers
src/rate/                    ← rating (brief §2): rating.js (who to prompt: Just tried / Incomplete), RateSheet, rate.css
src/engine/composeWeek.js    ← the engine: composeWeek + evaluateWeek (validated offline; see below)
src/engine/assembleInputs.js ← app state → engine inputs, plates, week check, hardened call
src/ingredientMatch.js       ← the one text→ingredient matcher (recipe paste); not engine
src/mealRename.js            ← renames a meal everywhere plans and history name it; not engine
src/main.jsx                 ← mounts <App/> to #root
src/index.css                ← base styles
index.html                   ← Vite entry (icons + Home Screen title "Planner" in its head)
public/                      ← copied to the site root as is: apple-touch-icon.png (180), icon-512.png
vite.config.js               ← React plugin + relative base
.github/workflows/deploy.yml ← Pages CI (production at /; dormant /preview/, /v2/, /v1/ steps, see above)
.github/workflows/preview-trigger.yml ← a push to the (now deleted) preview branch re-runs the main deploy
```

The engine's offline validation harness lives in the untracked `engine/` workspace
(`node engine/harness/run.js`, 51 assertions in 7 modes) and runs against
`src/engine/composeWeek.js`. It is a working file: never commit it.

## The app's workflow

**Shell (phase 1 live 2026-11-12; phase 2 live 2026-11-28):** bottom tabs **Home · Plan ·
Library** and a round **+** (Grab: quick capture of a meal or item). The header capsule holds the
data icon (amber dot when the last backup is over 7 days old and something changed since) and the
gear. The data sheet: Import | Back up, Calendar sync (① Send to AI › ② Re-import), Paste data,
Erase this device. Settings: Usual shopping day, Grill season, Family (read-only), Away dates,
Instructions for AI, Help. **Home** shows today's date, a "Meals to rate" banner when any (src/rate),
the Tonight card, then one card per week for every planned day from tonight on, then the next
unplanned week's card; its taps open the week view (This / Next / Last week) with "‹ Home". An empty
device shows the first-run card (src/shell/FirstRun.jsx). **Library** is Meals | Items with meal and
item pages; every schema field is editable there. The Plan tab is the flow below.

Five-step weekly flow, tracked by the `PLAN_STEPS` constant and a `step` index:

```
Week → Meals → Inventory → Confirm → Order
```

(Receipt reconcile is no longer a step; it was folded out in step-flow v4.)

- **Week** (`src/plan/WeekStep.jsx`) — three sub-steps: Calendar (Calendar sync, each day's note and
  labels) › Who's home (a chip per person per night; away dates show dashed) › Time (Little / Some /
  Lots per day, and Try something new). The span row reads "Thu 3 – Tue 8 · 6 days" with the Pickup pill.
- **Meals** (the week view, `src/plan/PlanMeals.jsx`; the same module is the standalone week view
  from Home, with This / Next / Last week tabs) — each day is a grey day bar (day, clocks for
  Little / Some / Lots time, forecast, who's out, labels, note; tap = the day details sheet) over its
  plate. Detailed: one row per dish (main bold, sides regular, the meal's notes under its name),
  quiet ↻ Replace and × Remove on each row. Compact: one line per day, a drag handle that swaps whole
  nights, and swipe left to reveal Clear. An open day has Open (pick) and Suggest (the engine's pick).
  Week check (a pill → sheet of the engine's observations, today onward) and the toolbar (Suggest all,
  share, detailed/compact) sit at the top of the list and scroll away; only the title, dates and
  pickup row and step bar stay pinned. Tapping a dish opens the day's meals (plate) sheet: each dish
  with the engine's reasons (a Reasons switch shows all), ↻ / ×, + Add main / + Add side, Move to
  another day (Swap / Add), Clear this day, and Rate on past dishes. Sides on a plate are "covers"
  (floor-fill for someone who won't eat the main) or "goes with" (accompaniment), or hand-placed;
  the engine adds them only when one of those applies. The Replace sheet shows the next 3 mains in
  the engine's ranking ("More options" continues; showing them marks them seen); the manual pick
  list sorts by last-served / planned date (`mealRecency`) and search matches facets, type and
  notes (`mealMatches`). Try something new (`adventurousWeek`) is on the Week step's Time screen.
  Past days are read-only and carry no amber; a past day whose main needs rating shows Rate.
- **Inventory** — walk storage locations; checked = buying (see "Checked = buying"
  below). Sections: Always buy · Weekly staples · For this week's meals · Slow staples
  (collapsed to one line of names). Multi-meal ingredients get a badge.
- **Confirm** — the order as a whole: By meal | A–Z, per-item amounts, a "Keep as usual"
  card for changed amounts, and the collapsed "Skipped in Inventory" group.
- **Order** (formerly Sparky) — Intro + batch rows to copy to the external cart-building
  assistant (copied rows dim), and the shared items with × (drop from the cart check,
  Undo) and "Copy cart check".

Screen design decisions live on the look & feel canvas's dated DECISIONS note (see
`SPEC-polish-v2-and-phase1.md` §6); one standing rule: no instructional copy.

### Plan model, draft & step migration

**Plan state is a two-slot model:** db.plans = { current, next }, with db.activePlan ("current" | "next") naming which slot every week-scoped surface shows. Each plan carries its own meals, dayNotes, mealPlan, and a step index. db.activePlan is the source of truth for which week is displayed; the date only sets the default. The canonical week boundary is weekStartDate — a week runs from its weekStartDate until the next week's start date (weeks can be shorter or longer than 7 days; the later-starting week wins an overlap day). The old weekOf field was eliminated as a redundant shadow of weekStartDate — do not reintroduce it.

Pre-migration DBs carry two older single-slot concepts (db.planDraft live-editing + a baked current week); migration on load remaps them into plans.current / plans.next and is stamped by _planModelVer. The step flow has also been renumbered across versions, so there is separate step-migration logic. If you change PLAN_STEPS, update the step-migration mapping and bump the version stamp together, or in-progress plans land on the wrong screen. This has caused real bugs — treat both the plan model and step renumbering with care.

**Per-plan engine inputs and plates** (all persisted on the plan, so they survive every step transition):
- `mealPlan` — day abbr → meal NAMES. Still the day's content: Inventory, Confirm, Tonight, the fridge report, the export and the family Shortcut all read it. Don't change its shape.
- `plates` — annotates `mealPlan` per day: each dish's meal id, role, `source` (engine / floor-fill / accompaniment / manual), the engine's reasons (`why`), and a **leftovers (`carries`) snapshot taken when the dish was placed**. Never edit it directly: `reconcilePlates` rebuilds it from every `mealPlan` change (unchanged days keep their plate; a day untouched since before plates existed stays unplated). `autoRetirePlans` keeps `plates` in `planTail`, because history reads leftovers ONLY from these snapshots — an unplated past day counts for recency but carries no leftovers.
- `timeLevels` — day abbr → none/some/much. `presence` — per-night overrides only, `{day: {name: bool}}`; the rest comes from `settings.awayRanges` (date-range away periods, open ends allowed, edited in Settings › Away dates), else present. `presentOn` resolves it.
- `adventurousWeek` — per-plan switch.
- Plan length (RULING 15, stage 4d) — 5–9 days, stored once as `endDate`; `extraDaysOf` reads
  it as -2..2 (negative drops the week's last weekdays). New plans run to the day before the
  next usual shopping day (`planEndFor`, capped at 9); Remove/Add a day goes 5–9.
- `extraDays` (older records) — 0–2 EXTRA days after the week's seven (shopping a day or two later than
  usual). Stored under keys `X1`/`X2`, never a weekday name, so an 8th day can't overwrite
  the first one with the same name; each is dated `weekStartDate + 6 + n`. Every surface
  walks a plan's days through `planDays(plan)` (app) and `weekDates(start, extraDays)` /
  `dayKeyForDate` (assembleInputs), so extra days appear wherever normal ones do, and the
  engine composes them on the same timeline. **Only the LATEST week can add or remove
  them** (the plan is "next", or no next week exists), so a week boundary never moves
  once a following week exists; a new next week starts after the extra days.
  `autoRetirePlans` keeps `extraDays` in `planTail` so history dates them.
- `keptIds` — As needed (specialty) items added from Confirm's search that no planned meal
  needs; `addedIds` — the Library items in Confirm's "Added" group (display only).
- `buyThisWeek` — re-filing an item's Buy type ("⋯ edit" on Inventory/Confirm → PlanTab's
  `updateItem`) saves the new type on the item but never moves its row this week: the plan
  records the earlier type (id → `BUY_OPTIONS` value) and PlanTab hands the plan screens
  `planIngs`, the items with this week's type (plus `nextBuy` for the subline "· <type> from
  next week"). The next plan, built without it, uses the new type. Item and plan are written
  in one save. `usualPromptDismissed` records the set of amount changes the Confirm "keep as
  usual?" card was dismissed for.
- The plan-inputs migration (easy pills → timeLevels, the Partner away map and the away-member toggle → presence / an open-ended away period) is stamped by `_planInputsVer`.
- **Checked = buying** (polish Phase 1b). Each item has ONE buy-or-not decision for the
  week, read and written by both Inventory and Confirm through `src/plan/ordering.js`
  (`isOrdering`, `isExplicitNo`, `orderingPatch`) and PlanTab's `setOrdering`, which
  saves `checkedIds` and `stapleFlags` together. The fields keep their old meanings
  (always/meal item: in `checkedIds` = not buying; staple: `stapleFlags[id] === true` =
  buying, `false` = an explicit no, absent = untouched). Every row uses the one `Check`
  control (components/common.jsx). Confirm fixes its rows on arrival: unchecked rows stay
  in place, dimmed; the "Skipped in Inventory" group holds the explicit no's (untouched
  staples are not skips). Items typed in on Confirm that are then unchecked go in
  `addedOff`. The old Confirm drop list `removedIds` is retired; the `_planOrderVer`
  migration folds any left on a plan into the decision.

**Archiving a finished week (`autoRetirePlans`)** runs in `tidyForToday` (grocery-app.jsx): on load, when
the app comes back to the screen on a new day (a Home Screen app resumes rather than restarts; never
with a sheet open, it waits until none is), and before Plan starts a week, so Plan never does nothing
because a finished week still holds its slot.

**Rating (brief §2).** `meal.ratedAt` (ISO date, app-side only, never passed to the engine) is set
only by a finished rate sheet. `preferences` may hold `"fine"` as well as likes/dislikes; no entry =
never asked. The engine reads only likes/dislikes. `planTail` entries now also keep `presence`
and `dayNotes` (who was out each night; Last week's day sheets); history's engine reader ignores them.

Settings added for the engine: `grillOpen` (grill season, Settings › Cooking), `awayRanges`, `learnMode`. `awayMemberHome` (who got family texts) lost its last consumer when polish Phase 1 cut the Tonight text queue; old DBs may carry it, and only the plan-inputs migration reads it.

## Key subsystems

- **The engine — `src/engine/composeWeek.js`.** Two pure exports sharing one floor
  implementation:
  - `composeWeek(meals, history, schedule, sessionState, config)` →
    `{ week, sessionState, observations, rationale }` — composes plates for the
    schedule's days around whatever is already placed.
  - `evaluateWeek(meals, history, schedule, plan, config)` → `{ observations, rationale }`
    — cross-checks a week AS BUILT, composing nothing (drives the Week check).
  It was built and validated offline and ships as that validated artifact. **Don't
  edit it to change behavior.** A change needs a design-chat ruling (behavior) or a
  contract version (shape), then: the harness stays green, an old-vs-new comparison
  on the real corpus is recorded, and the change is noted in the commit. `CONSTANTS`
  are fixed values, not tunable weights.
- **`src/engine/assembleInputs.js`** — everything between the app and the engine, pure
  and node-testable: `assembleComposeInputs` (app DB + plan → the five contract inputs;
  emits `timeLevel`, never the deprecated `time`; complete name-keyed presence per day;
  missing forecast → NaN weather, which the engine reads as neutral and non-grillable),
  `runComposeWeek` (never throws; input problems and engine errors come back as
  observations), `reconcilePlates` / `platesFromCompose` (plates), `checkWeek` (the
  week check, via `evaluateWeek` over all seven days), and the shared `presentOn`,
  `seedTimeLevel`, date helpers. The app imports these rather than keeping copies.
- **Meals-step calls (`PlanMeals`).** "Fill empty days" composes the whole week and
  takes only empty days. The per-day actions compose ONE target day: other planned
  days are fixed context, empty days are left out (so the engine doesn't fill them
  first). `composeWeek` only suggests sides for a day with none, so actions wanting
  its sides pass the day with its main alone. `seenThisSession` is deliberately
  component-local — the model resets it per planning sitting — the one piece of
  Meals-step state that must NOT be lifted into the plan.
- **Grill** is not a pill any more: grillability is the engine's (forecast AND
  `grillOpen`); the day card's "grill ok" tag uses the engine's own constants.
  `special` and custom pills are visual labels only.
- **`multiMealCounts(mealPlan, meals)`** — returns `{ingredientId: count}` for
  ingredients used by 2+ planned meals. Meal→ingredient links are **presence-only
  (no quantities)**, so this flags overlap but can't compute whether one package
  suffices — that judgment stays with the user. The "shared across meals" checklist
  deliberately includes in-stock and in-cart items, because "I already have it" is
  exactly when people under-buy a multi-meal ingredient.
- **Live weather** — `fetchLiveForecast(dates)` calls the free Open-Meteo API (no key,
  CORS-enabled) for the DATES OF THE PLAN being shown, keyed by ISO date. `PlanMeals`
  refetches when the plan's dates change, so a next-week plan gets its own weather.
  The API covers today + 15 days (and recent past days); dates outside that window get
  no forecast, which every consumer treats as neutral, as it does the `{}` returned on
  any failure. Cached 6h in localStorage, one entry per date range. The day-card
  header, the "grill ok" tag and the engine inputs all read it by date. Configure
  location via `FORECAST_LAT` / `FORECAST_LON` at the top of `src/app/weather.js`.

## Conventions & gotchas

- **Validated before shipping: `npm run check`.** It runs ESLint (undefined names,
  JSX components not in scope or not imported, a same-scope name used before it is declared) and
  the production build, plus — when the untracked `engine/` workspace is on disk —
  the engine hash, the harness and the golden export test. Then load the affected
  screen. Since the module split, a name used in a module must be imported there;
  lint catches a missing import, the build does not.
- **Cross-component scope errors don't show at build time.** A variable defined in
  one component and referenced in a sibling that only receives it via props will
  pass the bundler but throw `ReferenceError` at runtime. This exact bug happened
  with `initMaxStep`. When moving code between components, recompute from available
  props rather than assuming a name is in scope.
- **Temporal-dead-zone (use-before-declaration) errors are a RECURRING bug here and
  the bundler does NOT catch them.** These are large components with many
  hooks; it's easy to reference a `const`/`let` (e.g. a `useState` pair, a computed
  value) *above* the line that declares it. `const`/`let` do not hoist, so this
  throws `Cannot access 'X' before initialization` at runtime — and in minified prod
  builds `X` is a renamed token like `de`, so the message is opaque. It has bitten
  this project at least twice (`initMaxStep`, and the `forecast`/`forecastLoaded`
  state feeding the pill-derivation effect). **When editing a component — especially
  when reordering hooks, moving `useState`/`useEffect` blocks, or porting code —
  verify that every variable a hook or effect reads is DECLARED ABOVE the point of
  use.** A clean `npm run build` does not prove this is correct; it only proves the
  syntax is valid. Sanity-check by actually loading the affected screen.
- **Controlled inputs need stable refs.** An inline `ref={el => ...}` callback gets a
  new identity each render, making React detach/re-attach the node and steal focus
  on every keystroke. Module-level components with a stable `useRef` avoid this (see
  `AutoGrowTextarea`).
- **Legacy sandbox constraints, now mostly moot on a real host but still in code:**
  clipboard uses a hidden-textarea + `execCommand("copy")` pattern (the modern
  Clipboard API was unreliable in the iOS webview); `sms:` / `shortcuts://` links
  were blocked. On GitHub Pages these limits are gone, but the copy pattern is
  harmless and can stay.
- **Some identifiers carry historical names** (e.g. `memberOk`, `awayMemberHome`) from a
  refactor that genericized personal data. They're just variable names. (`awayHome` and
  `awayMemberHome` now survive only inside the plan-inputs migration that converts them.)
  **Ephemeral component-local state dies across a re-rendered-instance transition, and the bundler does NOT catch it.** PlanConfirm is rendered as TWO instances — mode="confirm" (step 3) and mode="sparky" (step 4). Any state held in a local useState inside that component is discarded when the flow moves between the two instances, because they're different mounts. This has bitten the project at least twice: the removed set (confirm-step removals) and then the added set both vanished on the Confirm→Sparky transition. Any state that must survive that transition has to be lifted to the persisted plan object (as the buy decision, added items and `addedOff` are), not kept component-local. (The one deliberate exception: Confirm's arrival snapshot of which rows are listed or skipped is meant to reset on every visit.) When adding state to PlanConfirm, ask: does this need to survive the confirm↔sparky switch? If yes, lift it.

## THE REPO MUST BE PUBLIC — and what that forces (READ BEFORE ANY COMMIT)

**This repo is public, and it has to stay public.** That is not a preference or an
accident of history. The whole point of this project is that James uses the planner as a
real web app on his phone and laptop instead of a Claude artifact, and it is served by
**GitHub Pages from `main`**. On GitHub's free plan **Pages only serves a public repo** —
so making the repo private takes the app offline. (Confirmed the hard way on 2026-09-27:
the repo went private and `jamesgulick.github.io/grocery-planner-app/` immediately went
to 404.) "Just make it private" is therefore never the answer to a privacy problem here.

Because it cannot be made private, the repo's contents are the only control there is:

### RULE: only files the running app requires may be committed.

Before any `git add`, commit, or push, ask of every file: **does the running app need
this to build and serve?** If no, it does not go in the repo — add it to `.gitignore`
instead and leave it on disk as a working file.

**Belongs in the repo:** `src/`, `index.html`, `public/` (the Home Screen and tab icons), `package.json`, `package-lock.json`,
`vite.config.js`, `.github/workflows/` (deploy + preview trigger), `.gitignore`,
`.gitattributes`, `LICENSE`, `README.md`, this file. The engine ships as
`src/engine/composeWeek.js` and `src/engine/assembleInputs.js`; its harness, adapter
and merge scripts stay in the untracked `engine/` workspace.

**The one exception — public docs (approved 2026-11-28):** `README.md`, `CONTRIBUTING.md`,
`docs/*.md` and `docs/images/*` may be committed although the app doesn't need them. They are
built from the example data only ("Start with example data", placeholder names), never from a real
export, and the blocking real-name check runs on every commit that touches them, as on any other.
Nothing else rides on this exception: design docs, briefs and audits stay untracked.

**Never, whatever a past instruction said:** the tagged corpus (`meal-tags.json`),
scenario fixtures (`scenarios.json`), the validation harness, design and model docs
(`MODEL-*.md`, `CONTRACT-*.md`, `HANDOFF.md`, `SPEC-*.md`, `*-BRIEF-*.md`), exported
DBs, or anything else that exists to support design, tagging or validation rather than to
run the app. These carry real family names and real per-person food preferences. They are
working files. **They live on disk, untracked.**

### Check CONTENTS, not just the diff.

A clean, purely-additive merge can still publish personal data. On 2026-09-27 an engine
branch was merged and pushed after verifying the build passed and that no file under
`src/` had changed — which put `meal-tags.json` (52 meals of likes/dislikes for five
real people) onto the public default branch. Additive is not the same as safe. Open the
data files.

### Git history is public too.

Deleting a file in a later commit does NOT remove it — it stays readable in history for
as long as the repo is public. Un-publishing something already pushed means rewriting
history (`git filter-repo` + force-push on every ref) and asking GitHub Support to
garbage-collect the unreferenced objects. Far cheaper never to commit it.

## Privacy / sanitization

- Do NOT add real personal data (names, numbers, home address, private notes) to the
  source or seed data. Use generic placeholders. The sanitized roster constants in
  `src/` are the pattern — `SPEC-family-names.md` maps them to `Partner / Kid 1 /
  Kid 2 / Kid 3 / Me`. Real names belong only in James's `localStorage` DB, which is
  never in the repo.
- `FORECAST_LAT` / `FORECAST_LON` are a neutral placeholder. If setting a real
  location, prefer a nearby town-center coordinate over an exact home address — the
  weather is identical and it's public.
- The deployed site's JS is publicly readable (static host), so treat anything in
  the code as public. There is no future repo-visibility change to fall back on — see
  above.
- **Placeholders everywhere, including comments, examples inside comments, and commit
  messages** — all of it is public, and history keeps it. Before committing, run a
  real-name check over the staged diff AND the commit message, and make it BLOCK the
  commit (not merely print), e.g.
  `! git diff --cached | grep -iE "<real names>" && git commit ...`. On 2026-09-29 a
  printed-but-not-blocking check let a name through in a comment and a commit message,
  and the branch had to be rewritten and force-pushed.

## Typical tasks

- **A suggestion looks wrong:** usually a meal's TAGS are wrong, not the engine — check
  its reasons with "Show reasoning" and fix the meal's data in the meal editor's
  collapsible **Engine** section (`EngineFacetsCard`). If the engine's behavior itself
  seems wrong, write it up for the design chat; don't patch `composeWeek`.
- **Engine-section gotchas.** Facet pick lists are `FACET_VOCABULARY` values copied into
  `FACET_VOCAB`; add a value to the vocabulary doc first, then the constant. A main's
  sides are stored on the SIDES (`pairsWith` holds main ids), so saving a main can rewrite
  several side records: `ManageMeals.saveMeal(form, sides)` does it in ONE `persistDB`, and
  deleting a meal strips its id from every `pairsWith`. Optional engine fields are removed,
  not stored as defaults, when set to off/none, so an unchanged save leaves the record as
  it was. The legacy `leftovers` field (card badge, fridge report) is kept in step with
  `carries` at save.
- **Recipe paste / text matching.** Every place that turns pasted text into ingredient
  items uses `src/ingredientMatch.js` (pure, node-testable): it matches on WORDS (case,
  punctuation, plurals, word order, quantities, units and prep words normalised; an
  exact name always wins), calls a match "partial" below two-thirds coverage, and skips
  terms on `settings.pantryIgnore` (seeded from `DEFAULT_PANTRY_IGNORE`, edited from the
  review's row menu). Don't add a second matcher. The meal editor's "Paste a recipe" is
  built on `PasteReview` (paste → Review → one "Add N ingredients" button), the shape the
  other paste boxes should adopt; it has no variant options yet by design.
- **Meal names are keys.** Plans and history store meals by NAME (`mealPlan`, plate dish
  names, `planTail`, `mealHistory`), so every rename goes through `renameMeal` in
  `src/mealRename.js`, which rewrites all of them in one save, and `mealNameProblem` blocks
  a blank name or one another meal has (trimmed, case-blind). A NEW field that stores meal
  names must be added to `renameMeal`; the untracked `engine/merge/meal-rename-test.mjs`
  (run it on an exported DB) renames every meal and fails if the engine inputs, recency
  or planned meals change. Sent texts and the published family list keep the old name.
- **Change what the engine is given** (a new input from app state): edit
  `assembleInputs.js`; the contract says what each input may contain.
- **Change the Meals-step display or actions:** `PlanMeals` in `src/plan/PlanMeals.jsx`; keep
  `mealPlan` names as the day's content and let `reconcilePlates` maintain `plates`.
- **Change the step flow:** edit `PLAN_STEPS` AND the draft-migration mapping + version
  stamp together.
- **Change weather location:** edit `FORECAST_LAT` / `FORECAST_LON`.
- **Ship a change:** `npm run build` to confirm it compiles, commit, push to `main`;
  the workflow redeploys Pages automatically (1–3 min).
