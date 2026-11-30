// Settings › Help (Help v2, approved 11/30; content from the architect chat's
// HELP-v2-draft-2026-11-30, topics 3–5 checked by the design chat against composeWeek's
// CONSTANTS). A card of expanding rows, one topic open at a time. Topic 3 carries the
// planner sieve and topic 8 the per-job _meta examples (board "Help visuals", A and B).
// Numbers in topics 3–4 are the engine's CONSTANTS: if one changes, its line changes too.
import { useState } from "react";
import { RowChevron } from "../ui/kit.jsx";
import "../shell/help.css";

const README_URL = "https://github.com/jamesgulick/grocery-planner-app#readme";

// **bold** (words you'd see on screen), *italic*, `code`.
const md = text => text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/).map((part, i) =>
  part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong>
    : part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code>
    : part.startsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em>
    : part);

const Lines = ({ lines }) => lines.map((l, i) => <p key={i}>{md(l)}</p>);
const Num = ({ n, children }) => <p className="help-num"><span>{n}.</span><span>{children}</span></p>;
const Sub = ({ lines }) => <div className="help-sub">{lines.map((l, i) => <p key={i}><span>{md(l)}</span></p>)}</div>;

// ── Topic 3: the planner sieve (board A). Plays once each time the topic opens; ↺ Replay
// restarts it; under Reduce Motion only the last scene shows (help.css). No numbers in it.
function Sieve() {
  const [run, setRun] = useState(0);
  return (
    <div className="help-sieve-wrap">
      <div key={run} className="sv go" role="img" aria-label="Meals drop through four rules in order: everyone eats, spacing, freshness, small leans. Three drop out with their reason; of the last two, the one with better leans lands on Thursday.">
        {[["1 · Everyone eats", 70], ["2 · Spacing", 140], ["3 · Freshness", 210], ["4 · Small leans", 280]].map(([t, y]) => (
          <span key={t}><span className="sv-ly" style={{ top: y }} /><span className="sv-lyl" style={{ top: y - 16 }}>{t}</span></span>
        ))}
        <span className="sv-slot" /><span className="sv-day">Thu</span>
        {[["q1", 194, 62], ["q2", 194, 62], ["q3", 194, 132], ["q4", 144, 62], ["q5", 144, 132], ["q6", 144, 202], ["q7", 258, 62], ["q8", 258, 132], ["q9", 258, 202], ["qa", 150, 272]].map(([c, x, y]) => (
          <span key={c} className={`sv-ck ${c}`} style={{ left: x, top: y }}>✓</span>
        ))}
        <span className="sv-cd sv-k1" style={{ left: 111, top: 36 }}>Fish tacos</span>
        <span className="sv-tg sv-g1" style={{ left: 170, top: 84 }}>Kid 2 won't eat it, and nothing covers them</span>
        <span className="sv-cd sv-k2" style={{ left: 150, top: 106 }}>Baked ziti</span>
        <span className="sv-tg sv-g2" style={{ left: 10, top: 154 }}>Too close to Tuesday's lasagna</span>
        <span className="sv-cd sv-k3" style={{ left: 150, top: 176 }}>Meatloaf</span>
        <span className="sv-tg sv-g3" style={{ left: 170, top: 224 }}>Had it 4 days ago</span>
        <span className="sv-cd sv-k4" style={{ left: 100, top: 246 }}>Beef stew</span>
        <span className="sv-cd sv-k5" style={{ left: 214, top: 246 }}>Pot roast</span>
        <span className="sv-ar sv-up sv-u1" style={{ left: 84, top: 288 }}>↑ cool evening · ↑ liked</span>
        <span className="sv-ar sv-down sv-u2" style={{ left: 150, top: 288 }}>↓ more work than tonight allows</span>
      </div>
      <div className="help-sieve-foot">
        <span>Randomness picks among close calls.</span>
        <button type="button" className="ui-link" onClick={() => setRun(r => r + 1)}>↺ Replay</button>
      </div>
    </div>
  );
}

// ── Topic 8: what the app writes into _meta, per job (board B). One open at a time.
const META_JOBS = [
  { t: "Calendar sync", code:
`"_meta": {
  "app": "GroceryDB",
  "exportedAt": "2026-11-30T13:40:00Z",
  "request": {
    "purpose": "calendar",
    "instructions": "your note for Calendar sync"
  },
  "vocab": { … }
}`, note: "The chat reads each plan's dates (`weekStartDate` to `endDate`) from the file itself and writes `dayNotes`." },
  { t: "Add with AI (a recipe)", code:
`"_meta": {
  "app": "GroceryDB",
  "exportedAt": "2026-11-30T13:40:00Z",
  "request": {
    "purpose": "recipe",
    "instructions": "your note for Add a recipe",
    "name": "Chicken curry",
    "link": "https://example.com/curry",
    "text": "",
    "role": "main"
  },
  "vocab": { "form": […], "plate": […], … }
}`, note: "`role` is `main` or `side`; `text` holds a pasted recipe when there's no link." },
  { t: "Fill in with AI (meals)", code:
`"_meta": {
  "app": "GroceryDB",
  "exportedAt": "2026-11-30T13:40:00Z",
  "request": {
    "purpose": "enrich",
    "instructions": "your note for Fill in meals",
    "meals": ["m1786…", "m1791…"]
  },
  "vocab": { "form": […], "plate": […], … }
}`, note: "`meals` lists the meals to fill in: one from a meal's page, every To finish meal from the Library." },
];

function MetaJobs() {
  const [open, setOpen] = useState(null);
  return (
    <div className="help-jobs">
      {META_JOBS.map((j, i) => (
        <div key={j.t} className={open === i ? "help-job is-open" : "help-job"}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span>{j.t}</span><RowChevron />
          </button>
          {open === i && (
            <div className="help-job-body">
              <pre className="help-code">{j.code}</pre>
              <p className="help-job-note">{md(j.note)}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const TOPICS = [
  { t: "What is this app?", body: () => <>
    <Lines lines={[
      "A weekly dinner planner that turns the week into a grocery pickup order.",
      "**The planner checks that everyone home has something they'll eat** each night, counting leftovers, then you check the cupboards and send the order.",
      "**You decide; it cross-checks.** It suggests and flags. It never blocks or silently changes what you put on a day.",
      "**Your data stays on this device**, in this browser. No account, no server.",
    ]} />
    <a className="ui-link help-link" href={README_URL} target="_blank" rel="noopener noreferrer">About this app on GitHub ›</a>
  </> },
  { t: "How does a week work?", body: () => <Lines lines={[
    "**Five steps:** **Week** (notes, who's home, time to cook) → **Meals** → **Inventory** (walk each storage place) → **Confirm** (the whole order) → **Order** (batches to share into whatever builds your cart).",
    "**A plan runs 5 to 9 days** and ends the day before your **Usual shopping day** (Settings › Planning), so the next plan starts on pickup day. **Remove** or **+ Add** a day at the end of Meals.",
    "**Two weeks at a time:** this week and next, so you can plan ahead. A third waits until the oldest week has ended; Home shows the day it can start (\"Plan from Thu 26\").",
    "**Pickup:** the cart on Home marks your shopping day. Tap it to move the pickup to another day.",
  ]} /> },
  { t: "How does the planner choose meals?", body: () => <>
    <Sieve />
    <p>In this order, each one before the next:</p>
    <Num n={1}>{md("**Everyone eats.** Each person home that night has something they'll eat, counting leftovers. If the main doesn't work for someone, it adds a side that can be their dinner, or relies on leftovers. If it can't, **Week check** says so. New meals don't count as anyone's dinner until they're rated.")}</Num>
    <Num n={2}>{md("**Spacing.** The planner avoids placing two dishes of the same kind within 3 days of each other, and nights not cooked at home (takeout, eating out, choose-your-own) aren't bunched.")}</Num>
    <Num n={3}>{md("**Wanted soon** meals go ahead of everything below, and so does one **New** meal when **Try something new** is on (Plan › Week).")}</Num>
    <Num n={4}>{md("**Freshness.** Each meal comes back on its **How often**:")}</Num>
    <Sub lines={[
      "**Weekly:** due again after 7 days, and not before 5.",
      "**Every 2 weeks:** due again after 14 days, and not before 10.",
      "**Occasional / Not set:** never pulled back, and not within 14 days.",
      "If nothing else fits a night, a meal can come back sooner.",
    ]} />
    <Num n={5}>{md("**Small leans.** Big cooking meals on nights set to **Lots**; easy meals on nights with **Little** time; meals that are due by **How often** (more the longer they're overdue); not two big cooking nights in a row; comfort food on cooler evenings and light food on warmer ones; meals people like; bought meals (takeout, eating out) spread out, though the first one in a week is never held back.")}</Num>
    <p>{md("**Randomness picks among close calls.** **Suggest** again on a day to see a different pick; ↻ shows the next few in the planner's order.")}</p>
  </> },
  { t: "Why isn't a meal showing up?", body: () => <Lines lines={[
    "It's **New** or **Hand-picked**: the planner only offers **In rotation** meals by itself. Turn on **Wanted soon** to have it offered anyway.",
    "You had it **recently** for its **How often**, usually (see \"How does the planner choose meals?\").",
    "It's **too much work for the night**: big cooking meals (**Lots** of time) only go on nights set to **Lots**.",
    "It's **grillable**, and the day isn't grill weather: grill meals need **Grill season** on (Settings), a high of 70° or more and a 35% or lower chance of rain.",
    "Someone home **won't eat it**, nothing covers them that night, and another meal leaves fewer people out.",
    "It clashes with a similar dish within 3 days.",
    "It's **already in this plan**.",
    "You **skipped it with ↻** while planning. It's back next time you plan, or once everything else has been shown.",
    "It's a **side**: sides only come with a main.",
    "It just **lost a close call**: ↻ shows the next few.",
    "You can always put any meal on any day yourself. **Week check** tells you what it noticed.",
  ]} /> },
  { t: "Leftovers and “won't eat”", body: () => <Lines lines={[
    "**Won't eat** means the planner never counts that meal as that person's dinner. It covers them another way, or tells you it couldn't. It never removes the meal from the week.",
    "**Can be someone's dinner** (on a side) lets the planner add that side for a person who won't eat the main. Sides without it are only ever extras.",
    "**Leftovers** (on a meal): how many days they last and who eats them. Those people count as fed on later nights, so a leftovers meal tends to go earlier in the week, ahead of a night someone won't eat the main.",
    "Leftovers count only on nights the person is home and they still last.",
    "Set leftovers only if they'd really eat them.",
  ]} /> },
  { t: "Rating meals", body: () => <Lines lines={[
    "**Meals to rate** on Home lists meals you cooked in the last two weeks that are **Just tried** (the first time you've made them) or **missing something** you only learn at the table: **How often**, **Time needed**, or an answer for someone who was home.",
    "Tonight's meal joins the list from 7pm.",
    "**Add to rotation** lets the planner choose it. **Keep as new** leaves it for you to place. **Move to hand-picked** keeps it only for when you pick it.",
    "**×** hides the list until you next open the app. You can rate any past dish from its day: **Rate**.",
  ]} /> },
  { t: "Backing up and moving your data", body: () => <Lines lines={[
    "**Back up** (the data icon › **Back up**) saves everything as one file, `grocery_db.json`. On iPhone it downloads to **Files › Downloads** (tap **Download** if asked); the name never changes, so a newer backup replaces the old one. The dot on the data icon means it's been more than a week and something has changed.",
    "**Import** (the data icon › **Import**) opens the file picker. Choose `grocery_db.json` (from Downloads, iCloud Drive or wherever you keep it). **Load this file?** then shows every change, meal by meal and item by item; nothing changes until you tap **Load**.",
    "**Paste data** (the data icon) is for when you have the file's *text* rather than the file, for example copied from a message or a note. Copy the whole text, tap **Paste data**: the app reads the clipboard (allow it if your phone asks) or gives you a box to paste into. Then the same **Load this file?** check.",
    "**Phone and laptop:** **Back up** on one, put the file somewhere both can reach (iCloud Drive, a shared folder, AirDrop), then **Import** on the other.",
    "**Erase this device** (data icon, at the bottom) removes everything here. Back up first.",
  ]} /> },
  { t: "Using an AI chat (optional)", body: () => <>
    <p>Three jobs can be handed to an AI chat that can read a file and send one back:</p>
    <Sub lines={[
      "**Calendar sync** (the data icon, or Plan › Week): fills each day's note from your calendar.",
      "**Add with AI** (the + › Meal, after a link or recipe text): turns a recipe into a new meal with its details and ingredients.",
      "**Fill in with AI** (a meal's page, or Library › To finish): fills in a meal's empty details.",
    ]} />
    <p className="help-head">What happens when you tap ① Send to AI</p>
    <Num n={1}>{md("The app writes the job into the file's `_meta` section, at the top of `grocery_db.json`:")}</Num>
    <MetaJobs />
    <p>{md("`vocab` lists every value the app accepts, so the chat can't invent new ones.")}</p>
    <Num n={2}>{md("It copies a short prompt: *\"Follow the request in the _meta node of the attached grocery planner file and send back the whole file.\"* The bar says **Prompt copied**.")}</Num>
    <Num n={3}>{md("Your phone's **share sheet** opens with the file (and the prompt) attached. Choose your AI chat app. If the chat shows the file but no message, **paste** the prompt into the message box (it's on your clipboard), then send. Where sharing a file isn't possible, the app downloads the file instead: attach it in your chat yourself and paste the prompt.")}</Num>
    <p>{md("**Instructions for AI** (Settings) are one short note per job (**Calendar sync**, **Add a recipe**, **Fill in meals**), and the app copies the matching one into `request.instructions` each time. The prompt says *what* to do (follow the request); your note says *how*: which calendar to read, how to write a day's note, or which saved instructions your AI tool should use. Leave one empty and the chat gets only the request.")}</p>
    <p className="help-head">Bringing it back: ② Re-import</p>
    <Num n={1}>{md("When the chat sends the file back, **save it**: tap the file in the chat, then **Share › Save to Files** (or download it). Keep the name `grocery_db.json`.")}</Num>
    <Num n={2}>{md("In the app, tap **② Re-import** (the step lights up after you send) and pick that file.")}</Num>
    <Num n={3}>{md("**Load this file?** shows exactly what the chat changed, and flags anything outside the job. If something on this device changed after you sent the file, it lists what loading would drop and **Load** becomes **Load anyway**. Nothing changes until you tap it.")}</Num>
    <p>{md("If the app reloads while you're away in the chat, Home shows a slim bar with **Re-import**, so you can pick up where you left off.")}</p>
  </> },
];

function ManageHelp() {
  const [open, setOpen] = useState(null);
  return (
    <div className="help">
      {TOPICS.map((tp, i) => {
        const isOpen = open === i;
        return (
          <div key={tp.t} className={isOpen ? "help-topic is-open" : "help-topic"}>
            <button type="button" className="ui-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
              <span className="ui-row-main">{tp.t}</span><RowChevron />
            </button>
            {isOpen && <div className="help-body">{tp.body()}</div>}
          </div>
        );
      })}
    </div>
  );
}

export { ManageHelp };
