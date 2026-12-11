// Researcher application shell: access check, header, stage rail, center view,
// dialogue drawer. Views live in ./views/*.js and register via the VIEWS map.
import * as store from "./store.js";
import * as dlg from "./dialogue.js";
import { esc, icon, actorBadge, statusBadge, fmtDate, STAGES, MODE_LABEL } from "./ui.js";
import { VIEWS as V1 } from "./views/plan.js";
import { VIEWS as V2 } from "./views/research.js";
import { VIEWS as V3 } from "./views/writing.js";
import { VIEWS as V4 } from "./views/repository.js";

const VIEWS = { ...V1, ...V2, ...V3, ...V4 };
const params = new URLSearchParams(location.search);
const EMBED = params.get("embed") === "1";
const FROM_COURSE = EMBED || params.get("ctx") === "course";

const app = document.getElementById("app");
let drawerTab = "ai";

// ---- Access control (simulated LTI / tenancy outcomes, §19) ----------------
function accessDenied() {
  const launch = params.get("launch");
  const membership = params.get("membership");
  const project = params.get("project");
  if (launch === "invalid") return ["Launch could not be verified", "The course launch failed signature validation, so no project was opened. Open the assignment again from your course. If this repeats, contact your instructor."];
  if (membership === "revoked") return ["You are no longer a member of this course", "Your course membership was removed, so this course project cannot be opened. Your personal projects are unaffected."];
  if (project && project !== "pr-bathhouse") return ["You don’t have access to this project", "This project belongs to another course or institution. Projects are only visible to their members."];
  return null;
}

// ---- Routing ---------------------------------------------------------------
function parseRoute() {
  const parts = (location.hash.replace(/^#\/?/, "") || "a").split("/");
  return normalize({ view: parts[0], sub: parts[1] || null, item: parts[2] || null });
}

// Unknown ids fall back to the view's default item instead of breaking the view.
function normalize(r) {
  const s = store.get();
  if (!s) return r;
  const ok = {
    d: () => !r.sub || ["d1", "d2", "d3"].includes(r.sub),
    e: () => !r.sub || !!store.procedure(r.sub),
    f: () => !r.sub || (r.sub === "claim" && (!r.item || !!store.claim(r.item))),
    h: () => !!r.sub && s.outline.sections.some((x) => x.id === r.sub),
    i: () => !r.sub || ["i1", "i2", "i3", "i4"].includes(r.sub),
    repository: () => !r.sub || (["materials", "persons", "groups", "classifications"].includes(r.sub) && (!r.item || !!store.anyRecord(r.item))),
  }[r.view];
  // Fill default sub-routes so one page has one key (unsaved input is kept per key).
  const defaults = { d: "d1", e: s.procedures.some((p) => p.id === "P2") ? "P2" : s.procedures[0]?.id, i: "i1" };
  if (ok && ok() && !r.sub && defaults[r.view]) return { ...r, sub: defaults[r.view] };
  if (ok && !ok()) {
    // H always opens a section that is in the outline (S3 when present).
    if (r.view === "h") return { view: "h", sub: s.outline.sections.some((x) => x.id === "S3") ? "S3" : s.outline.sections[0]?.id || null, item: null };
    return { view: r.view, sub: defaults[r.view] || null, item: null };
  }
  return r;
}

export function go(hash) { location.hash = hash; }

function viewFor(route) {
  return VIEWS[route.view] || VIEWS.a;
}

// ---- Header ----------------------------------------------------------------
function header(s) {
  const course = s.project.mode === "course";
  const returnLink = FROM_COURSE ? `<a class="btn btn-quiet btn-return" href="lms.html" ${EMBED ? 'target="_top"' : ""}>Return to course</a>` : `<a class="btn btn-quiet btn-return" href="home.html">My projects</a>`;
  const newTab = EMBED ? `<a class="btn" href="app.html?ctx=course${location.hash}" target="_blank" rel="noopener">Open in new tab<span class="visually-hidden"> (opens a new window)</span></a>` : "";
  return `
  <header class="app-header" role="banner">
    <div class="hdr-left">
      <button class="btn btn-quiet nav-toggle" data-action="toggle-nav" aria-controls="stage-nav" aria-expanded="false">${icon("dot")}Stages</button>
      <a class="wordmark" href="index.html" ${EMBED ? 'target="_top"' : ""}>Pamphilia</a>
      <div class="hdr-context">
        ${FROM_COURSE || course ? `<nav aria-label="Breadcrumb" class="crumbs"><ol><li>${esc(s.course.title)}</li><li>${esc(s.assignment.title)}</li></ol></nav>` : ""}
        <p class="hdr-title">${esc(s.project.title)}</p>
      </div>
    </div>
    <div class="hdr-right">
      <span class="save-state" role="status" aria-live="polite" id="save-state">${icon("check")}Saved</span>
      ${course ? `<button class="badge b-instructor vis-btn" data-action="show-visibility" aria-label="Instructor can view this project: details">${icon("eye")}Instructor can view</button>` : ""}
      <button class="btn" data-action="export">Export (demo)</button>
      <button class="btn btn-quiet" data-action="show-help">Help</button>
      ${newTab}
      ${returnLink}
      <button class="btn btn-quiet drawer-toggle" data-action="toggle-drawer" aria-controls="dialogue" aria-expanded="false">${icon("ai")}Dialogue</button>
    </div>
  </header>`;
}

// ---- Stage rail (§2 flowchart as navigation) --------------------------------
const ROW = 44;
function rail(s, route) {
  const cur = viewFor(route).stage;
  const items = STAGES.map((st, i) => {
    const status = s.project.stageStatus[st.key] || "not-started";
    const flags = store.openFlags().filter((f) => (VIEWS[st.key.toLowerCase()]?.owns || []).some((p) => f.target.startsWith(p))).length;
    const optional = s.assignment.optionalStages.includes(st.key);
    return `<li style="--st: var(--st-${st.key})">
      <a href="#/${st.key.toLowerCase()}" ${cur === st.key ? 'aria-current="step"' : ""}>
        <span class="rail-dot" aria-hidden="true">${st.letter}</span>
        <span class="rail-name">${st.name}${optional ? '<span class="rail-opt"> (optional)</span>' : ""}</span>
        <span class="rail-status">${statusIcon(status)}${flags ? `<span class="rail-flag">${icon("alert")}<span class="visually-hidden">${flags} flagged</span></span>` : ""}</span>
      </a></li>`;
  }).join("");
  const y = (i) => i * ROW + ROW / 2;
  const back = [[3, 2], [5, 4], [6, 5]].map(([from, to]) =>
    `<path d="M13 ${y(from)} C 1 ${y(from) - 10}, 1 ${y(to) + 10}, 13 ${y(to)}" class="rail-return"/>`).join("");
  return `
  <nav id="stage-nav" class="stage-nav" aria-label="Project stages">
    <button class="btn btn-quiet panel-close" data-action="toggle-nav">Close stages</button>
    <div class="rail">
      <svg class="rail-svg" width="40" height="${STAGES.length * ROW}" aria-hidden="true" focusable="false">
        <line x1="24" y1="${y(0)}" x2="24" y2="${y(STAGES.length - 1)}" class="rail-line"/>${back}
      </svg>
      <ol class="rail-list">${items}</ol>
    </div>
    <p class="rail-legend">Dashed paths: return to an earlier stage when evidence demands it.</p>
    <h2 class="nav-h">Workspaces</h2>
    <ul class="quick">
      <li><a href="#/repository" ${route.view === "repository" ? 'aria-current="page"' : ""}>Research repository</a></li>
      <li><a href="#/f" ${route.view === "f" ? 'aria-current="page"' : ""}>Synthesis</a></li>
      <li><a href="#/h" ${route.view === "h" ? 'aria-current="page"' : ""}>Writing</a></li>
    </ul>
    <div class="nav-foot">
      <label class="compact-toggle"><input type="checkbox" data-action="toggle-compact" ${s.project.compact ? "checked" : ""}> Short-essay view</label>
      <button class="btn btn-quiet" data-action="reset-demo">Reset demo data</button>
    </div>
  </nav>`;
}

function statusIcon(status) {
  const map = { finalized: ["check", "Finalized"], "in-progress": ["pencil", "In progress"], "not-started": ["dot", "Not started"], reopened: ["pencil", "Reopened"] };
  const [ic, label] = map[status] || ["dot", status];
  return `<span class="rail-st rail-${status}">${icon(ic)}<span class="visually-hidden">${label}</span></span>`;
}

// ---- Drawer ------------------------------------------------------------------
function drawer(s, view, ctx) {
  const key = view.thread(ctx);
  const msgs = store.thread(key);
  const anchorIds = view.anchors ? view.anchors(ctx) : [];
  const comments = s.comments.filter((c) => anchorIds.includes(c.anchor.id) || (c.anchor.type === "dialogue" && c.anchor.id.split("#")[0] === key));
  const acts = (view.drawerActions ? view.drawerActions(ctx) : []).map((a) =>
    `<button class="btn" data-action="drawer-act" data-id="${a.id}">${esc(a.label)}</button>`).join("");
  const mode = view.mode ? view.mode(ctx) : "tutor";
  return `
  <aside id="dialogue" class="drawer" aria-label="Contextual dialogue">
    <button class="btn btn-quiet panel-close" data-action="toggle-drawer">Close dialogue</button>
    <div class="drawer-tabs" role="tablist" aria-label="Dialogue">
      <button role="tab" id="tab-ai" aria-controls="panel-ai" aria-selected="${drawerTab === "ai"}" tabindex="${drawerTab === "ai" ? 0 : -1}" data-action="drawer-tab" data-tab="ai">AI dialogue</button>
      <button role="tab" id="tab-ins" aria-controls="panel-ins" aria-selected="${drawerTab === "ins"}" tabindex="${drawerTab === "ins" ? 0 : -1}" data-action="drawer-tab" data-tab="ins">Instructor comments <span class="count">${comments.filter((c) => c.status === "open").length}</span></button>
    </div>
    <div role="tabpanel" id="panel-ai" aria-labelledby="tab-ai" ${drawerTab === "ai" ? "" : "hidden"} class="drawer-panel">
      <p class="mode-line">Current mode: ${actorBadge("ai", mode)}</p>
      <ol class="thread" aria-live="polite" aria-label="Messages">${msgs.map(msg).join("") || `<li class="thread-empty">${esc(view.opening ? view.opening(ctx) : "")}</li>`}</ol>
      <div class="drawer-acts btn-row">${acts}</div>
      <form class="composer" data-action="send">
        <label for="composer-text">Reply, ask, or give an instruction</label>
        <textarea id="composer-text" name="text" rows="3" placeholder="Write to the tutor"></textarea>
        <div class="btn-row"><button class="btn btn-primary" type="submit">Send</button></div>
      </form>
      <p class="hint">Scripted demo: replies come from the specification, no AI is called.</p>
    </div>
    <div role="tabpanel" id="panel-ins" aria-labelledby="tab-ins" ${drawerTab === "ins" ? "" : "hidden"} class="drawer-panel">
      ${comments.length ? comments.map(commentBlock).join("") : '<p class="hint">No instructor comments on this item.</p>'}
      <p class="hint">Instructor comments stay as written. You can reply and mark a thread resolved; the AI never edits or resolves them.</p>
    </div>
  </aside>`;
}

function msg(m) {
  return `<li class="msg msg-${m.actor}${m.boundary ? " msg-boundary" : ""}">
    <div class="msg-meta">${actorBadge(m.actor, m.mode)}<time datetime="${m.at}">${fmtDate(m.at)}</time>${m.boundary ? `<span class="badge b-open">${icon("lock")}Boundary</span>` : ""}</div>
    <p>${esc(m.text)}</p></li>`;
}

export function commentBlock(c) {
  const s = store.get();
  let versionNote = "";
  if (c.anchor.type === "draft") {
    const d = store.draft(c.anchor.id);
    const cur = store.current(d).v;
    versionNote = cur !== c.anchor.version ? `<p class="anchor-note">${icon("link")}Anchored to v${c.anchor.version}; the section is now at v${cur}. The original passage is kept.</p>` : "";
  }
  return `<article class="comment" id="comment-${c.id}">
    <div class="msg-meta">${actorBadge("instructor")}<time datetime="${c.at}">${fmtDate(c.at)}</time>${statusBadge(c.status === "resolved" ? "resolved" : c.status === "pending-review" ? "pending" : "open", c.status === "pending-review" ? "Resolution awaiting instructor" : null)}</div>
    <blockquote class="anchor-quote"><span class="visually-hidden">Anchored to ${esc(c.anchor.type)} ${esc(c.anchor.id)}: </span>${esc(c.anchor.quote)}<cite>${esc(c.anchor.id)}, v${c.anchor.version}</cite></blockquote>
    ${versionNote}
    <p class="comment-text">${esc(c.text)}</p>
    ${c.replies.map((r) => `<div class="reply">${actorBadge(r.author)} <p>${esc(r.text)}</p></div>`).join("")}
    ${c.status === "open" && !window.__INSTRUCTOR__ ? `
      <form class="reply-form" data-action="reply-comment" data-id="${c.id}">
        <label for="reply-${c.id}">Your reply</label>
        <textarea id="reply-${c.id}" name="text" rows="2"></textarea>
        <div class="btn-row"><button class="btn" type="submit">Reply</button>
        <button class="btn btn-quiet" type="button" data-action="resolve-comment" data-id="${c.id}">Mark resolved</button></div>
      </form>` : ""}
  </article>`;
}

// ---- Render ----------------------------------------------------------------
let lastView = null;
// Unsaved field values survive re-renders (feedback requests, messages, other tabs).
function captureDirty() {
  const out = {};
  app.querySelectorAll("textarea[id], input[type=text][id]").forEach((el) => {
    if (el.value !== el.defaultValue) out[el.id] = { value: el.value, base: el.defaultValue };
  });
  return out;
}
function restoreDirty(dirty) {
  let n = 0;
  Object.entries(dirty).forEach(([id, d]) => {
    const el = document.getElementById(id);
    if (el && el.defaultValue === d.base) { el.value = d.value; n++; }
  });
  return n;
}
// Unsaved values typed in another view are kept per route until the student returns (§3: nothing is silently overwritten).
const pending = {};
const isWork = (id) => id !== "composer-text" && !id.startsWith("reply-");
export function markDirtyState() {
  const st = document.getElementById("save-state");
  if (!st) return;
  const here = Object.keys(captureDirty()).filter(isWork).length;
  const elsewhere = Object.entries(pending).filter(([k, v]) => k !== lastView && Object.keys(v).some(isWork)).map(([k]) => k);
  const label = here ? "Unsaved changes" : elsewhere.length ? `Unsaved changes in ${elsewhere.length} other view${elsewhere.length > 1 ? "s" : ""}` : "Saved";
  st.innerHTML = `${icon(here || elsewhere.length ? "pencil" : "check")}${label}`;
  st.title = elsewhere.length ? `Return to: ${elsewhere.map((k) => k.replace(/\/null/g, "")).join(", ")}` : "";
  st.classList.toggle("is-dirty", !!(here || elsewhere.length));
}

function render() {
  const s = store.get();
  store.deriveStatus();
  const prevKey = lastView;
  const dirty = captureDirty();
  const route = parseRoute();
  const view = viewFor(route);
  const ctx = { s, route, go, rerender: render, embed: EMBED };
  const stageCls = view.stage ? `stage-${view.stage}` : "";
  const navOpen = document.body.classList.contains("nav-open");
  const drawerOpen = document.body.classList.contains("drawer-open");
  app.innerHTML = `
    <a class="skip-link" href="#main">Skip to current artifact</a>
    <a class="skip-link" href="#composer-text">Skip to dialogue</a>
    ${header(s)}
    <div class="shell">
      ${rail(s, route)}
      <main id="main" class="center ${stageCls}" tabindex="-1">
        <div class="demo-banner">Demo with fictional data. ${esc(s.demoNotice.split(". ").slice(1, 2).join(""))}.</div>
        ${view.render(ctx)}
      </main>
      ${drawer(s, view, ctx)}
    </div>
    ${dialogs(s)}`;
  document.title = `${view.title(ctx)}: Pamphilia (demo)`;
  if (navOpen) document.body.classList.add("nav-open");
  if (drawerOpen) document.body.classList.add("drawer-open");
  syncToggles();
  const key = `${route.view}/${route.sub}/${route.item}`;
  // Move focus to the new artifact on route change (not on first load, so Tab starts at the skip links).
  if (lastView !== null && lastView !== key) document.getElementById("main").focus({ preventScroll: false });
  lastView = key;
  if (prevKey === key) restoreDirty(dirty);
  else {
    if (prevKey && Object.keys(dirty).some(isWork)) pending[prevKey] = dirty;
    if (pending[key]) { restoreDirty(pending[key]); delete pending[key]; }
  }
  markDirtyState();
  const thread = app.querySelector(".thread");
  if (thread) thread.scrollTop = thread.scrollHeight;
}

function dialogs(s) {
  return `
  <dialog id="dlg-visibility" aria-labelledby="dlg-vis-h">
    <h2 id="dlg-vis-h">Who can see this project</h2>
    <p>${esc(s.assignment.visibilityNotice)}</p>
    <p>Supervision mode: ${esc(s.assignment.supervision)}. Your instructor is not required to read every interaction, and no automatic grade, AI-detection score or participation metric is produced.</p>
    <form method="dialog"><button class="btn btn-primary">Close</button></form>
  </dialog>
  <dialog id="dlg-help" aria-labelledby="dlg-help-h">
    <h2 id="dlg-help-h">How the tutor works</h2>
    <ul>
      <li>${actorBadge("ai", "tutor")} explains methods and gives examples on other material.</li>
      <li>${actorBadge("ai", "reviewer")} reviews your contribution when you ask; it does not complete it.</li>
      <li>${actorBadge("ai", "research-assistant")} runs procedures you delegate; you verify its results.</li>
      <li>${actorBadge("ai", "editor")} reviews your prose and offers local suggestions you accept or reject.</li>
    </ul>
    <p>You may finalize any step without asking for feedback. Nothing you write is overwritten; every change is a new version.</p>
    <form method="dialog"><button class="btn btn-primary">Close</button></form>
  </dialog>`;
}

function syncToggles() {
  const nav = app.querySelector('[data-action="toggle-nav"]');
  const dr = app.querySelector('[data-action="toggle-drawer"]');
  if (nav) nav.setAttribute("aria-expanded", document.body.classList.contains("nav-open"));
  if (dr) dr.setAttribute("aria-expanded", document.body.classList.contains("drawer-open"));
}

// ---- Global actions ----------------------------------------------------------
const GLOBAL = {
  "toggle-nav": () => { document.body.classList.toggle("nav-open"); document.body.classList.remove("drawer-open"); syncToggles(); },
  "toggle-drawer": () => { document.body.classList.toggle("drawer-open"); document.body.classList.remove("nav-open"); syncToggles(); if (document.body.classList.contains("drawer-open")) app.querySelector("#composer-text")?.focus(); },
  "show-visibility": () => document.getElementById("dlg-visibility").showModal(),
  "show-help": () => document.getElementById("dlg-help").showModal(),
  "reset-demo": async () => { await store.reset(); render(); },
  "toggle-compact": (el) => { store.get().project.compact = el.checked; store.persist(); render(); },
  "drawer-tab": (el) => { drawerTab = el.dataset.tab; render(); app.querySelector(`#tab-${drawerTab}`)?.focus(); },
  "drawer-act": (el) => {
    const route = parseRoute(); const view = viewFor(route);
    const ctx = { s: store.get(), route, go, rerender: render };
    const a = view.drawerActions(ctx).find((x) => x.id === el.dataset.id);
    a.run(ctx); render();
    document.body.classList.add("drawer-open"); syncToggles();
  },
  "resolve-comment": (el) => {
    const c = store.get().comments.find((x) => x.id === el.dataset.id);
    c.status = "pending-review"; c.replies.push({ author: "student", at: store.now(), text: "Marked resolved." });
    store.persist(); render();
  },
  export: () => exportDoc(),
};

function exportDoc() {
  const s = store.get();
  s.project.exported = true; store.persist();
  const words = s.outline.sections.reduce((n, x) => n + store.wordCount(store.current(store.draft(x.id)).text), 0);
  const warnings = [
    ...s.materials.filter((m) => m.verification && ["pending", "unverified", "partly"].includes(m.verification.decision)).map((m) => `${m.id} ${m.ident.title}: ${m.verification.decision}`),
    ...s.findings.filter((f) => f.status !== "established").map((f) => `${f.id}: ${f.status}`),
    ...s.bibliography.map(store.bibEntry).flatMap((b) => b.issues.map((i) => `${b.id}: ${i}`)),
  ];
  const body = s.outline.sections.map((sec) => {
    const d = store.draft(sec.id);
    return `<h2>${esc(sec.title)}</h2><p>${esc(store.current(d).text)}</p>`;
  }).join("");
  const bib = s.bibliography.map(store.bibEntry).filter((b) => b.cited).map((b) => `<p>${esc(Object.values(b.fields).filter(Boolean).join(", "))}${b.issues.length ? " [CHECK: " + esc(b.issues.join(" ")) + "]" : ""}</p>`).join("");
  const html = `<html><head><meta charset="utf-8"><title>${esc(s.project.title)}</title></head><body><h1>${esc(s.project.title)}</h1>${body}<h2>Bibliography</h2>${bib}<p>Word count: ${words} (limit ${s.assignment.wordLimit}).</p><h2>Unresolved verification and citation warnings</h2><ul>${warnings.map((w) => `<li>${esc(w)}</li>`).join("")}</ul><p><em>Demo export: HTML saved with a .doc extension, not DOCX. Exported from Pamphilia demo. No grade was sent to the course; submit this file through your course assignment.</em></p></body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "bathhouse-essay.doc"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  const st = document.getElementById("save-state"); if (st) st.innerHTML = `${icon("check")}Exported (no grade sync)`;
}

app.addEventListener("click", async (e) => {
  // In-page anchors (skip links, #q-Q1) must not change the hash route.
  const a = e.target.closest('a[href^="#"]:not([href^="#/"])');
  if (a) {
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (target) {
      e.preventDefault();
      if (!target.matches("a, button, input, textarea, select, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus(); target.scrollIntoView({ block: "nearest" });
    }
    return;
  }
  const el = e.target.closest("[data-action]");
  if (!el || el.tagName === "FORM") return;
  if (el.type === "checkbox") return; // handled on change
  const name = el.dataset.action;
  const route = parseRoute(); const view = viewFor(route);
  const ctx = { s: store.get(), route, go, rerender: render };
  if (GLOBAL[name]) { e.preventDefault(); await GLOBAL[name](el, ctx); return; }
  if (view.actions?.[name]) { e.preventDefault(); view.actions[name](el, ctx); store.persist(); }
});

app.addEventListener("input", () => markDirtyState());

app.addEventListener("change", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const name = el.dataset.action;
  const route = parseRoute(); const view = viewFor(route);
  const ctx = { s: store.get(), route, go, rerender: render };
  if (GLOBAL[name] && el.type === "checkbox") { GLOBAL[name](el, ctx); return; }
  if (view.changes?.[name]) { view.changes[name](el, ctx); store.persist(); }
});

app.addEventListener("submit", (e) => {
  const form = e.target.closest("form[data-action]");
  if (!form) return;
  e.preventDefault();
  const name = form.dataset.action;
  const data = Object.fromEntries(new FormData(form, e.submitter || undefined).entries());
  const route = parseRoute(); const view = viewFor(route);
  const ctx = { s: store.get(), route, go, rerender: render };
  if (name === "send") {
    const text = (data.text || "").trim(); if (!text) return;
    dlg.respond(view.thread(ctx), view.script(ctx), text, view.mode ? view.mode(ctx) : "tutor");
    render(); app.querySelector("#composer-text")?.focus(); return;
  }
  if (name === "reply-comment") {
    const c = store.get().comments.find((x) => x.id === form.dataset.id);
    if (data.text.trim()) { c.replies.push({ author: "student", at: store.now(), text: data.text.trim() }); store.persist(); render(); }
    return;
  }
  if (view.submits?.[name]) { view.submits[name](data, form, ctx); store.persist(); }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (document.body.classList.contains("nav-open") || document.body.classList.contains("drawer-open"))) {
    document.body.classList.remove("nav-open", "drawer-open"); syncToggles();
  }
  // Arrow-key navigation inside tablists (ARIA tabs pattern)
  const tab = e.target.closest?.('[role="tab"]');
  if (tab && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
    const tabs = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const i = tabs.indexOf(tab);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus(); next.click();
  }
});

store.onChange(() => markDirtyState());

// ---- Boot --------------------------------------------------------------------
(async function boot() {
  if (EMBED) document.body.classList.add("embedded");
  const denied = accessDenied();
  if (denied) {
    app.innerHTML = `<main id="main" class="denied" tabindex="-1"><h1>${esc(denied[0])}</h1><p>${esc(denied[1])}</p><p class="hint">Simulated outcome. No project data was loaded.</p>${FROM_COURSE ? `<a class="btn btn-primary" href="lms.html" ${EMBED ? 'target="_top"' : ""}>Return to course</a>` : '<a class="btn btn-primary" href="home.html">My projects</a>'}</main>`;
    document.title = "Access denied: Pamphilia (demo)";
    return;
  }
  await store.load();
  await dlg.loadScripts();
  window.addEventListener("hashchange", render);
  store.onChange(() => {});
  window.addEventListener("storage", () => render());
  render();
})();

export { render };
