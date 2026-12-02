// Split verbatim from grocery-app.jsx in polish Phase 1.5; see CLAUDE.md's file map.
import { extraDaysOf, pickupDateOf, weekDates } from "../engine/assembleInputs.js";
import { addDaysISO, todayLocalISO } from "./globals.js";

// ── Fridge report ────────────────────────────────────────────────────────────
// Ported from the standalone build-plan-page.js generator (title/footer sanitized
// for the public repo). Since 12/1 it prints every day from today on, running from
// the current plan straight into the next one, rather than one plan's week. Built
// as a plain string from data the app already holds.

function fridgeReportEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]));
}

const fridgeReportDate = (iso, opts) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, opts);

// "Dec 1 – 9", or "Nov 28 – Dec 4" across a month.
function fridgeReportRange(from, to) {
  const a = fridgeReportDate(from, { month:"short", day:"numeric" });
  if (from === to) return a;
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return a + " – " + fridgeReportDate(to, sameMonth ? { day:"numeric" } : { month:"short", day:"numeric" });
}

// Every date any plan covers (archived weeks, current, next) → { plan, key, iso, names, note }.
// A date in two weeks belongs to the later-starting one, as in resolvePlanForDate.
function fridgeReportDayIndex(db) {
  const weeks = [...(db.planTail || []), db.plans?.current, db.plans?.next]
    .filter(w => w?.weekStartDate)
    .sort((a, b) => (a.weekStartDate < b.weekStartDate ? -1 : a.weekStartDate > b.weekStartDate ? 1 : 0));
  const byIso = {};
  for (const plan of weeks) {
    const mp = plan.mealPlan || plan.meals || {};
    for (const [key, iso] of Object.entries(weekDates(plan.weekStartDate, extraDaysOf(plan)))) {
      byIso[iso] = {
        plan, key, iso,
        names: (mp[key] || []).map(s => String(s).trim()).filter(Boolean),
        // Calendar sync starts a note with its date ("12/1: …"); the heading already shows it.
        note: String(plan.dayNotes?.[key] || "").trim().replace(/^\d{1,2}\/\d{1,2}\s*:\s*/, ""),
      };
    }
  }
  return byIso;
}

// "Nov 16" for a day heading; "11/16" for a leftovers row.
function fridgeReportMonthDay(iso) {
  const d = new Date(iso + "T00:00:00");
  return isNaN(d) ? "" : d.toLocaleDateString(undefined, { month:"short", day:"numeric" });
}
function fridgeReportNumDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return isNaN(d) ? "" : (d.getMonth() + 1) + "/" + d.getDate();
}

function fridgeReportMealIndex(meals) {
  const ix = {};
  (meals || []).forEach(m => { if (m && m.name) ix[m.name.trim().toLowerCase()] = m; });
  return ix;
}

function fridgeReportBuildDay(iso, names, dayNote, ix, isPickup) {
  const defs = names.map(n => ix[String(n).trim().toLowerCase()]);

  const title = !names.length
    ? '<span class="meal-tbd">Not planned yet</span>'
    : names.map(fridgeReportEsc).join('<span class="sep">/</span>');

  let rows = "";
  defs.forEach(m => {
    if (!m) return;
    if (m.cascadesInto) {
      rows += '<div class="row cascade"><span class="ic">&rarr;</span><span>Becomes ' + fridgeReportEsc(m.cascadesInto) + '</span></div>';
    }
    const note = (m.notes || "").trim();
    if (note) {
      const who = names.length > 1 ? fridgeReportEsc(m.name) + ': ' : '';
      rows += '<div class="row pnote"><span class="ic">&#9998;</span><span>' + who + fridgeReportEsc(note) + '</span></div>';
    }
  });

  const date = '<span class="dowdate"> &middot; ' + fridgeReportEsc(fridgeReportMonthDay(iso)) + '</span>';
  const pickup = isPickup ? '<span class="pickup">Pickup</span>' : '';
  const here = dayNote ? '<div class="here">' + fridgeReportEsc(dayNote) + '</div>' : '';

  return '' +
    '<section class="day">' +
      '<div class="dayhead"><span class="dow">' + fridgeReportEsc(fridgeReportDate(iso, { weekday:"long" })) + date + '</span>' + pickup + here + '</div>' +
      '<div class="meals">' + title + '</div>' +
      (rows ? '<div class="meta">' + rows + '</div>' : '') +
    '</section>';
}

// ── Leftovers lists ──────────────────────────────────────────────────────────
// Two pen-and-paper lists at the end of the report: the 7 days before today, and
// today on (the report's own days), one row per planned day in date order, each with
// a checkbox, the main in bold, its sides, and a line to write on. Nothing here is
// tracked: it's checked off and crossed out by hand on the printout.

// "Sides: rice, slaw" in a meal's notes. The list ends at a line break, ";" or ".".
function fridgeReportNoteSides(meal) {
  const m = /\bsides\s*:\s*([^\r\n;.]*)/i.exec(meal?.notes || "");
  return m ? m[1].split(",").map(s => s.trim()).filter(Boolean) : [];
}

// The day's main (the plate's main if it has one, else the first dish that isn't a
// side, else the first dish), then the other dishes and the sides named in the main's note.
function fridgeReportMainAndSides(plan, key, names, ix) {
  const dishes = plan?.plates?.[key]?.dishes || [];
  let mainIdx = dishes.findIndex(d => d?.role === "main");
  if (mainIdx < 0 || mainIdx >= names.length) mainIdx = names.findIndex(n => ix[n.toLowerCase()]?.type !== "side");
  if (mainIdx < 0) mainIdx = 0;
  const main = names[mainIdx];
  const sides = [...names.filter((_, i) => i !== mainIdx), ...fridgeReportNoteSides(ix[main.toLowerCase()])];
  return { main, sides };
}

// A checkbox marks a dish as available in the fridge: today on, they're ticked by hand
// as they're cooked; the days before today are cooked already, so they print ticked.
// Returns one cell's HTML per planned day.
function fridgeReportLeftoverCells(days, ix, checked) {
  const rows = days.filter(d => d.names.length).map(({ plan, key, iso, names }) => {
    const { main, sides } = fridgeReportMainAndSides(plan, key, names, ix);
    const dow = new Date(iso + "T00:00:00").toLocaleDateString(undefined, { weekday:"short" });
    return '' +
      '<div class="lo-day">' +
        '<span class="box' + (checked ? ' checked' : '') + '"></span>' +
        '<span class="lo-date"><span>' + fridgeReportEsc(dow) + '</span><span>' + fridgeReportEsc(fridgeReportNumDate(iso)) + '</span></span>' +
        '<div class="lo-body"><span class="lo-main">' + fridgeReportEsc(main) + '</span>' +
          (sides.length ? '<span class="lo-sides"> &ndash; ' + fridgeReportEsc(sides.join(", ")) + '</span>' : '') +
        '</div>' +
        '<div class="lo-line"></div>' +
      '</div>';
  });
  return rows.length ? rows : ['<div class="lo-none">Nothing planned</div>'];
}

// The two lists side by side as one table, a row per pair of entries: Safari splits a
// table between rows across printed pages, where it clips a grid or a block it can't fit.
function fridgeReportLeftoversHTML(before, ahead, ix) {
  const left = fridgeReportLeftoverCells(before, ix, true);
  const right = fridgeReportLeftoverCells(ahead, ix);
  let body = "";
  for (let i = 0; i < Math.max(left.length, right.length); i++)
    body += '<tr><td>' + (left[i] || '') + '</td><td>' + (right[i] || '') + '</td></tr>';
  return '' +
    '<table class="leftovers">' +
      '<thead><tr><th class="lo-title">Last week&rsquo;s leftovers</th><th class="lo-title">This week&rsquo;s leftovers</th></tr></thead>' +
      '<tbody>' + body + '</tbody>' +
    '</table>';
}

// Every day from today (dinner tonight first) through the last planned day of the
// current and next plans, in date order. Days between planned ones print as "Not
// planned yet"; trailing unplanned days are left off.
function buildFridgeReportHTML(db) {
  const ix = fridgeReportMealIndex(db.meals);
  const today = todayLocalISO();
  const byIso = fridgeReportDayIndex(db);

  const lastPlanned = Object.values(byIso)
    .filter(d => d.iso >= today && d.names.length)
    .reduce((m, d) => (d.iso > m ? d.iso : m), "");
  const ahead = [];
  for (let iso = today; lastPlanned && iso <= lastPlanned; iso = addDaysISO(iso, 1)) {
    ahead.push(byIso[iso] || { plan: null, key: null, iso, names: [], note: "" });
  }
  const before = [];
  for (let n = 7; n >= 1; n--) { const iso = addDaysISO(today, -n); if (byIso[iso]) before.push(byIso[iso]); }

  // The pickup reads from each plan's pickupDate (RULING 15), absent = its first day.
  const pickups = new Set([db.plans?.current, db.plans?.next].filter(p => p?.weekStartDate).map(pickupDateOf).filter(Boolean));

  const daysHTML = ahead.length
    ? ahead.map(d => fridgeReportBuildDay(d.iso, d.names, d.note, ix, pickups.has(d.iso))).join("")
    : '<section class="day"><div class="meals"><span class="meal-tbd">Nothing planned from today</span></div></section>';

  const leftoversHTML = fridgeReportLeftoversHTML(before, ahead, ix);

  const rangeHTML = ahead.length ? fridgeReportRange(today, ahead[ahead.length - 1].iso) : "";

  const stamp = "Updated " + new Date().toLocaleDateString(undefined, { month:"short", day:"numeric" });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meal Plan</title>
<style>
  :root{
    --paper:#fbf7f0; --card:#ffffff; --ink:#211d17; --soft:#4a4339;
    --faint:#7d7264; --line:#d9cfbe; --thread:#4f6327; --thread-ink:#3a4a1d;
    --note:#8a5618; --rule:#c9bda6;
  }
  *{box-sizing:border-box;}
  html,body{margin:0;padding:0;background:var(--paper);color:var(--ink);
    font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;
    -webkit-text-size-adjust:100%;}

  .wrap{max-width:680px;margin:0 auto;padding:30px 22px 64px;}

  header{text-align:center;padding-bottom:18px;
    border-bottom:2px solid var(--ink);margin-bottom:6px;}
  .eyebrow{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:11.5px;letter-spacing:3px;text-transform:uppercase;
    color:var(--note);font-weight:800;margin-bottom:8px;}
  h1{margin:0;font-size:33px;line-height:1.04;font-weight:800;letter-spacing:-.4px;}
  .weekof{margin-top:9px;font-size:14.5px;color:var(--soft);font-style:italic;font-weight:600;}

  .day{padding:20px 2px 18px;border-bottom:1.5px solid var(--line);}
  .day:last-child{border-bottom:none;}
  .dayhead{display:flex;align-items:baseline;gap:10px;margin-bottom:5px;}
  .dow{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:12.5px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;
    color:var(--note);}
  .dow{white-space:nowrap;flex:0 0 auto;}
  .dowdate{letter-spacing:1px;}
  .pickup{flex:0 0 auto;font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:10.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase;
    color:var(--thread-ink);border:1.5px solid var(--thread);border-radius:3px;padding:1px 5px;}
  .here{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:12px;color:var(--soft);font-style:normal;font-weight:600;
    margin-left:auto;text-align:right;}
  .meals{font-size:22px;font-weight:700;line-height:1.28;}
  .meals .sep{color:var(--faint);font-weight:400;padding:0 4px;}
  .meal-tbd{color:var(--faint);font-style:italic;font-weight:500;font-size:19px;}

  .meta{margin-top:7px;display:flex;flex-direction:column;gap:5px;}
  .row{display:flex;align-items:flex-start;gap:8px;
    font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;font-size:13.5px;
    font-weight:600;line-height:1.45;}
  .row .ic{flex:0 0 auto;font-size:12px;line-height:1.5;}
  .cascade{color:var(--thread-ink);font-weight:700;}
  .cascade .ic{color:var(--thread);}
  .pnote{color:var(--note);}
  .pnote .ic{color:var(--note);}

  .leftovers{width:100%;margin-top:28px;border-top:2px solid var(--ink);
    border-collapse:collapse;table-layout:fixed;}
  .leftovers th, .leftovers td{width:50%;vertical-align:top;padding:0 12px 0 0;text-align:left;}
  .leftovers th + th, .leftovers td + td{padding:0 0 0 12px;}
  .leftovers tr{break-inside:avoid;page-break-inside:avoid;}
  .lo-title{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:12.5px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;
    color:var(--note);padding-top:20px !important;padding-bottom:4px !important;}
  .lo-day{display:grid;grid-template-columns:14px 40px 1fr;column-gap:8px;
    align-items:start;padding-top:9px;break-inside:avoid;}
  .box{align-self:start;margin-top:3px;width:14px;height:14px;border:1.5px solid var(--ink);
    border-radius:2px;display:flex;align-items:center;justify-content:center;
    font-family:"Segoe UI Symbol","Apple Symbols",system-ui,sans-serif;font-size:12px;
    font-weight:800;line-height:1;color:var(--ink);}
  .box.checked::after{content:"\\2713";}
  .lo-date{display:flex;flex-direction:column;padding-top:2px;
    font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;white-space:nowrap;
    font-size:11px;font-weight:800;letter-spacing:.8px;line-height:1.25;
    text-transform:uppercase;color:var(--soft);}
  .lo-date span + span{font-weight:600;letter-spacing:.3px;}
  .lo-body{line-height:1.3;padding-left:6px;}
  .lo-main{font-size:15.5px;font-weight:700;}
  .lo-sides{font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:12.5px;font-weight:600;color:var(--soft);}
  .lo-line{grid-column:2 / -1;height:16px;border-bottom:1px solid var(--rule);}
  .lo-none{padding-top:10px;color:var(--faint);font-style:italic;font-size:15px;}

  footer{margin-top:34px;text-align:center;
    font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;
    font-size:11.5px;letter-spacing:1px;color:var(--soft);font-weight:600;}

  /* Print is compact so the report fits two pages (printed two to a sheet): Safari
     doesn't give a third page to content that runs past the end, it cuts it off. */
  @media print{
    @page{margin:0;}
    html,body{background:#fff;}
    .wrap{max-width:100%;padding:4mm 5mm;}
    header{padding-bottom:9px;margin-bottom:0;}
    .eyebrow{font-size:10.5px;margin-bottom:3px;}
    h1{font-size:26px;}
    .day{break-inside:avoid;padding:9px 2px 8px;}
    .dayhead{margin-bottom:2px;}
    .dow{font-size:12px;}
    .pickup{font-size:10px;padding:0 4px;}
    .here{font-size:11.5px;line-height:1.3;}
    .meals{font-size:19px;line-height:1.2;}
    .meal-tbd{font-size:17px;}
    .meta{margin-top:3px;gap:2px;}
    .row{font-size:12.5px;line-height:1.3;gap:7px;}
    .row .ic{font-size:11px;line-height:1.3;}
    .leftovers{margin-top:0;break-before:page;page-break-before:always;}
    .lo-title{font-size:12px;padding-top:12px !important;padding-bottom:2px !important;}
    .lo-day{grid-template-columns:14px 38px 1fr;column-gap:7px;padding-top:7px;}
    .box{width:14px;height:14px;margin-top:2px;font-size:12px;}
    .lo-date{font-size:10.5px;padding-top:1px;}
    .lo-body{line-height:1.25;padding-left:5px;}
    .lo-main{font-size:15px;}
    .lo-sides{font-size:12.5px;}
    .lo-line{height:13px;}
    footer{margin-top:12px;font-size:10px;}
  }
  @media (prefers-reduced-motion:no-preference){
    .day{animation:rise .5s ease both;}
    .day:nth-child(2){animation-delay:.04s} .day:nth-child(3){animation-delay:.08s}
    .day:nth-child(4){animation-delay:.12s} .day:nth-child(5){animation-delay:.16s}
    .day:nth-child(6){animation-delay:.20s} .day:nth-child(7){animation-delay:.24s}
    @keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="eyebrow">Dinner Plan</div>
      <h1>${rangeHTML || "Meal Plan"}</h1>
    </header>
    <main>${daysHTML}</main>
    ${leftoversHTML}
    <footer>
      <span>${stamp}</span>
    </footer>
  </div>
</body>
</html>`;
}

export { buildFridgeReportHTML };
