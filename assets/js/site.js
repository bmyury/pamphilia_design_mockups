// Shared header for static pages, and the landing-page stage map.
const PAGES = [
  ["index.html", "Overview"],
  ["app.html", "Researcher"],
  ["instructor.html", "Instructor"],
  ["home.html", "Standalone home"],
  ["lms.html", "Course launch"],
  ["phase2.html", "Phase II"],
  ["traceability.html", "Traceability"],
  ["design-system.html", "Design system"],
];

export function siteHeader() {
  const here = location.pathname.split("/").pop() || "index.html";
  const el = document.getElementById("site-header");
  if (!el) return;
  el.innerHTML = `<a class="wordmark" href="index.html">Pamphilia</a>
    <nav class="site-nav" aria-label="Mockup pages"><ul>${PAGES.map(([href, label]) => `<li><a href="${href}" ${href === here ? 'aria-current="page"' : ""}>${label}</a></li>`).join("")}</ul></nav>`;
}

const STAGES = [
  ["A", "Question"], ["B", "Decomposition"], ["C", "Foundations"], ["D", "Plan"], ["E", "Research"],
  ["F", "Synthesis"], ["G", "Outline"], ["H", "Writing"], ["I", "Editing"],
];

export function stageMap() {
  const el = document.getElementById("stage-map");
  if (!el) return;
  const W = 960, step = W / 9, cy = 70, x = (i) => step * i + step / 2;
  const back = [[2, 1], [4, 3], [5, 4]].map(([f, t]) => `<path class="tm-back" d="M${x(f)} ${cy + 26} C ${x(f)} ${cy + 78}, ${x(t)} ${cy + 78}, ${x(t)} ${cy + 26}"/>`).join("");
  el.innerHTML = `<svg viewBox="0 0 ${W} 150" role="group" aria-label="The nine stages A to I; dashed paths return to earlier stages">
    <line class="tm-line" x1="${x(0)}" y1="${cy}" x2="${x(8)}" y2="${cy}"/>${back}
    ${STAGES.map(([k, n], i) => `<a href="app.html#/${k.toLowerCase()}" aria-label="Stage ${k}: ${n}">
      <circle cx="${x(i)}" cy="${cy}" r="24" fill="var(--st-${k})" stroke="var(--ink-3)" stroke-width="1.5"/>
      <text class="tm-letter" x="${x(i)}" y="${cy + 6}" text-anchor="middle">${k}</text>
      <text class="tm-name" x="${x(i)}" y="${cy - 34}" text-anchor="middle">${n}</text></a>`).join("")}
  </svg>`;
}

siteHeader();
stageMap();
