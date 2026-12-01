// Plan finished: a small celebration (approved 12/1, board "Plan finished: a small celebration").
// Plain DOM on document.body, so it keeps playing while the Plan tab hands over to Home.
// onHome runs as the overlay starts to fade (2.6s; 1.44s with Reduce Motion) or on a tap,
// which skips straight to Home. No sound.
import "./celebrate.css";

// The app icon (C3, matches public/apple-touch-icon.png) on its 512 grid: fork, plate, check.
const ICON = `<svg width="132" height="132" viewBox="0 0 512 512" aria-hidden="true">
<g class="cel-fork"><g transform="translate(118 0)"><rect x="-31" y="148" width="16" height="66" rx="8"/><rect x="-8" y="148" width="16" height="66" rx="8"/><rect x="15" y="148" width="16" height="66" rx="8"/><path d="M-31 200 H31 V222 Q31 250 11 258 V372 Q11 388 0 388 Q-11 388 -11 372 V258 Q-31 250 -31 222 Z"/></g></g>
<g class="cel-plate"><circle cx="310" cy="265" r="118"/><path class="cel-chk" d="M262 268 L296 302 L360 228"/></g></svg>`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function celebratePlan({ title, sub, onHome }) {
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.className = "cel";
  el.setAttribute("role", "status");
  el.setAttribute("aria-label", `${title}. ${sub}`);
  const dots = Array.from({ length: 10 }, (_, i) => `<span class="cel-dot d${i} ${i % 2 ? "is-small" : "is-big"}"></span>`).join("");
  el.innerHTML = `<div class="cel-scrim"></div>
    <div class="cel-icon"><div class="cel-tile">${ICON}</div><div class="cel-dots">${dots}</div></div>
    <div class="cel-cap"><div class="cel-title">${esc(title)}</div><div class="cel-sub">${esc(sub)}</div></div>`;
  document.body.appendChild(el);

  let home = false, done = false;
  const goHome = () => { if (!home) { home = true; onHome?.(); } };
  const finish = () => { if (done) return; done = true; clearTimeout(t1); clearTimeout(t2); goHome(); el.remove(); };
  const t1 = setTimeout(goHome, still ? 1440 : 2600);
  const t2 = setTimeout(finish, still ? 2050 : 3100);
  el.addEventListener("click", finish);
}
