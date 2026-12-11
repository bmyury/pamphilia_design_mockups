// Instructor interface (§18): dashboard, assignment setup, full process view,
// anchored comments. Read-only access to student work: no edit controls render.
import * as store from "./store.js";
import { esc, icon, actorBadge, statusBadge, fmtDate, STAGES, MODE_LABEL } from "./ui.js";

const root = document.getElementById("ins");
const params = new URLSearchParams(location.search);
const EMBED = params.get("embed") === "1";
let tab = location.hash.replace("#", "") || "dashboard";
let filter = { kind: "all", value: "" };
let commenting = null;

const ROSTER = [
  { label: "Student A (fictional)", project: "pr-bathhouse", live: true },
  { label: "Student B (fictional)", stage: "D", verif: 0, comments: 0 },
  { label: "Student C (fictional)", stage: "B", verif: 0, comments: 1 },
];

function header(s) {
  return `<header class="site-header ins-header">
    <div><a class="wordmark" href="index.html" ${EMBED ? 'target="_top"' : ""}>Pamphilia</a>
      <nav aria-label="Breadcrumb" class="crumbs"><ol><li>${esc(s.course.title)}</li><li>${esc(s.assignment.title)}</li><li>Instructor</li></ol></nav></div>
    <nav class="site-nav" aria-label="Instructor"><ul>
      ${[["dashboard", "Dashboard"], ["setup", "Assignment setup"], ["process", "Student A: process"]].map(([k, l]) => `<li><a href="#${k}" ${tab === k ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}
      <li><a href="${EMBED ? "lms.html" : "home.html"}" ${EMBED ? 'target="_top"' : ""}>${EMBED ? "Return to course" : "Home"}</a></li>
    </ul></nav>
  </header>`;
}

function dashboard(s) {
  const openVerif = s.materials.filter((m) => m.verification && ["pending", "unverified", "partly"].includes(m.verification.decision)).length;
  const openComments = s.comments.filter((c) => c.status !== "resolved").length;
  const stageName = (k) => STAGES.find((x) => x.key === k)?.name || k;
  const curStage = Object.entries(s.project.stageStatus).filter(([, v]) => v !== "finalized" && v !== "not-started")[0]?.[0] || "I";
  return `<h1>${esc(s.assignment.title)}</h1>
    <p class="hint">Progress signals describe workflow state, not the quality of a student’s thinking. No grades, AI-detection scores or participation metrics are computed.</p>
    <div class="table-wrap" tabindex="0"><table class="roster"><caption>Students in this assignment</caption>
      <thead><tr><th scope="col">Student</th><th scope="col">Current stage</th><th scope="col">Open verification issues</th><th scope="col">Open comment threads</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr></thead>
      <tbody>${ROSTER.map((r) => r.live
        ? `<tr><th scope="row">${esc(r.label)}</th><td>${curStage}: ${stageName(curStage)}</td><td>${openVerif}</td><td>${openComments}</td><td><a class="btn" href="#process">Open project</a></td></tr>`
        : `<tr><th scope="row">${esc(r.label)}</th><td>${r.stage}: ${stageName(r.stage)}</td><td>${r.verif}</td><td>${r.comments}</td><td><span class="hint">Demo row</span></td></tr>`).join("")}</tbody></table></div>
    <section class="panel"><h2>Invite students</h2>
      <p>Invitation link (demo): <code>pamphilia.example/join/W3-DEMO</code>. Students see the visibility notice before joining.</p>
      <p class="hint">In a course launched from the LMS, students arrive through the assignment link instead.</p></section>`;
}

function setup(s) {
  const a = s.assignment;
  const stages = STAGES.filter((x) => x.key !== "setup");
  return `<h1>Assignment setup</h1>
    <form id="setup-form" class="setup-form">
      <fieldset><legend>Research question</legend>
        <label><input type="radio" name="questionMode" value="student" ${a.questionMode === "student" ? "checked" : ""}> Student-generated</label>
        <label><input type="radio" name="questionMode" value="fixed" ${a.questionMode === "fixed" ? "checked" : ""}> Fixed by instructor</label>
        <div class="field"><label for="fq">Fixed question</label><textarea id="fq" name="fixedQuestion" rows="2">${esc(a.fixedQuestion)}</textarea></div>
      </fieldset>
      <fieldset><legend>Stages</legend>
        <div class="stage-grid">${stages.map((st) => `<label class="stage-opt"><span>${st.key}: ${st.name}</span>
          <select name="stage-${st.key}" aria-label="${st.key} ${st.name}"><option value="required" ${a.requiredStages.includes(st.key) ? "selected" : ""}>Required</option><option value="optional" ${a.optionalStages.includes(st.key) ? "selected" : ""}>Optional</option></select></label>`).join("")}</div>
      </fieldset>
      <fieldset><legend>AI use</legend>
        <div class="field"><label for="pa">Permitted uses (one per line)</label><textarea id="pa" name="permittedAI" rows="5">${esc(a.permittedAI.join("\n"))}</textarea></div>
        <div class="field"><label for="pr">Prohibited uses (one per line)</label><textarea id="pr" name="prohibitedAI" rows="4">${esc(a.prohibitedAI.join("\n"))}</textarea></div>
        <fieldset class="checks"><legend>Non-delegable procedures in Student A’s plan</legend>
          ${s.procedures.map((p) => `<label><input type="checkbox" name="protect" value="${p.id}" ${p.protected ? "checked" : ""}> ${p.id} ${esc(p.title)}</label>`).join("")}
          <p class="hint">Students can still use AI review on these; they cannot share or delegate them.</p></fieldset>
      </fieldset>
      <fieldset><legend>Requirements</legend>
        <div class="grid-2">
          <div class="field"><label for="wl">Essay length (max words)</label><input id="wl" name="wordLimit" type="text" inputmode="numeric" value="${a.wordLimit}"></div>
          <div class="field"><label for="cs">Citation style</label><input id="cs" name="citationStyle" type="text" value="${esc(a.citationStyle)}"></div>
          <div class="field"><label for="dl">Deadline</label><input id="dl" name="deadline" type="text" value="${esc(a.deadline)}"></div>
          <div class="field"><label for="gl">Guidance level</label><select id="gl" name="guidanceLevel">${["light", "standard", "extended"].map((x) => `<option ${a.guidanceLevel === x ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label for="sr">Source requirements</label><input id="sr" name="sourceRequirements" type="text" value="${esc(a.sourceRequirements)}"></div>
        <div class="field"><label for="sub">Submission and export</label><input id="sub" name="submission" type="text" value="${esc(a.submission)}"></div>
      </fieldset>
      <fieldset><legend>Supervision</legend>
        ${[["retrospective", "Retrospective review after submission"], ["formative", "Formative feedback during work"], ["checkpoints", "Stage checkpoints requiring my review"]].map(([k, l]) => `<label><input type="radio" name="supervision" value="${k}" ${a.supervision === k ? "checked" : ""}> ${l}</label>`).join("")}
        <p class="hint">Default: students proceed without waiting for approval. Full access does not oblige you to monitor every step.</p>
      </fieldset>
      <div class="btn-row"><button class="btn btn-primary" type="submit">Save assignment</button><span id="setup-status" role="status" class="hint"></span></div>
    </form>`;
}

// ---- Process view ------------------------------------------------------------
function events(s) {
  const ev = [];
  Object.entries(s.dialogue).forEach(([key, msgs]) => msgs.forEach((m, i) => ev.push({ at: m.at, kind: "dialogue", stage: key.split(":")[0].replace(/^D\d$/, "D").replace(/^I$/, "I")[0], ref: key.split(":")[1] || key, actor: m.actor, mode: m.mode, text: m.text, anchor: { type: "dialogue", id: `${key}#${i}`, version: 1, quote: m.text.slice(0, 90) } })));
  s.questions.forEach((q) => q.versions.forEach((v) => ev.push({ at: v.at, kind: "version", stage: q.id === "PQ" ? "A" : "B", ref: q.id, actor: v.author, text: `${q.id} v${v.v}: ${v.text}`, anchor: { type: "question", id: q.id, version: v.v, quote: v.text.slice(0, 90) } })));
  s.claims.forEach((c) => c.versions.forEach((v) => ev.push({ at: v.at, kind: "version", stage: "F", ref: c.id, actor: v.author, text: `${c.id} v${v.v}: ${v.text}`, anchor: { type: "claim", id: c.id, version: v.v, quote: v.text.slice(0, 90) } })));
  s.drafts.forEach((d) => d.versions.forEach((v) => ev.push({ at: v.at, kind: "version", stage: "H", ref: d.id, actor: v.author, text: `${d.id} v${v.v}${v.note ? ` (${v.note})` : ""}: ${v.text}`, anchor: { type: "draft", id: d.id, version: v.v, quote: v.text.split(". ")[0] } })));
  s.materials.filter((m) => m.verification?.at).forEach((m) => ev.push({ at: m.verification.at, kind: "verification", stage: "E", ref: m.id, actor: "student", text: `${m.id} recorded as ${m.verification.decision}. ${m.verification.accuracy || ""}`, anchor: { type: "verification", id: m.id, version: 1, quote: `${m.id}: ${m.verification.decision}` } }));
  s.aiOperations.forEach((o) => ev.push({ at: o.at, kind: "delegated", stage: "E", ref: o.procedureId, actor: "ai", mode: o.mode, text: `Delegated task ${o.id}: ${o.instruction}`, anchor: { type: "procedure", id: o.procedureId, version: 1, quote: o.instruction.slice(0, 90) } }));
  // Records edited in place keep earlier values in history[]: one event per stored state,
  // so the instructor sees original and revised outputs (§18).
  const states = (obj, fields, seedAt) => {
    const hist = obj.history || [];
    const out = [];
    let snap = { ...obj };
    for (let i = hist.length - 1; i >= 0; i--) {
      out.unshift({ at: hist[i].at, v: i + 2, rec: snap });
      snap = { ...snap, ...hist[i].before };
    }
    out.unshift({ at: seedAt, v: 1, rec: snap });
    return out.map((x) => ({ ...x, changed: x.v > 1 ? Object.keys(hist[x.v - 2].before).filter((k) => fields.includes(k)) : [] }));
  };
  const rev = (x, n) => (n > 1 ? ` (revision ${x.v} of ${n}${x.changed.length ? `; changed: ${x.changed.join(", ")}` : ""})` : "");
  s.findings.forEach((f) => { const st = states(f, ["text", "status", "limits"], "2027-01-30T12:00:00Z"); st.forEach((x) => ev.push({ at: x.at, kind: "finding", stage: "E", ref: f.id, actor: "student", text: `${f.id} (${x.rec.status}): ${x.rec.text}${rev(x, st.length)}`, anchor: { type: "finding", id: f.id, version: x.v, quote: x.rec.text.slice(0, 90) } })); });
  s.foundations.activities.forEach((a) => { const st = states(a, ["text"], "2027-01-21T12:00:00Z"); st.forEach((x) => ev.push({ at: x.at, kind: "output", stage: "C", ref: "C", actor: "student", text: `Foundation note, ${a.title}: ${x.rec.text}${rev(x, st.length)}`, anchor: { type: "foundation", id: "C", version: x.v, quote: (x.rec.text || "").slice(0, 90) } })); });
  s.procedures.forEach((p) => { const st = states(p, ["title", "description", "responsibility", "split", "verification", "questionIds", "dependsOn", "existing", "gap"], "2027-01-22T12:00:00Z"); st.forEach((x) => ev.push({ at: x.at, kind: "output", stage: "D", ref: p.id, actor: "student", text: `Plan ${p.id} (${x.rec.responsibility}${p.protected ? ", protected" : ""}): ${x.rec.title}. ${x.rec.description}${rev(x, st.length)}`, anchor: { type: "procedure", id: p.id, version: x.v, quote: x.rec.title } })); });
  { const st = states(s.outline, ["thesis", "sections"], "2027-01-31T12:00:00Z"); st.forEach((x) => ev.push({ at: x.at, kind: "output", stage: "G", ref: "G", actor: "student", text: `Outline: ${x.rec.thesis} Sections: ${x.rec.sections.map((y) => `${y.id} ${y.title}`).join("; ")}${rev(x, st.length)}`, anchor: { type: "outline", id: "G", version: x.v, quote: x.rec.thesis.slice(0, 90) } })); }
  s.groups.forEach((g) => ev.push({ at: g.history?.at(-1)?.at || "2027-01-29T12:00:00Z", kind: "output", stage: "F", ref: g.id, actor: "student", text: `Group ${g.name}${g.discarded ? " (discarded)" : ""}: ${g.memberIds.join(", ")}${g.memo ? `. Memo: ${g.memo}` : ""}`, anchor: { type: "group", id: g.id, version: (g.history?.length || 0) + 1, quote: g.name } }));
  s.materials.forEach((m) => (m.history || []).forEach((h) => { if (h.before.verification) ev.push({ at: h.at, kind: "verification", stage: "E", ref: m.id, actor: "student", text: `${m.id} decision changed from ${h.before.verification.decision}.`, anchor: { type: "verification", id: m.id, version: 1, quote: `${m.id}: ${h.before.verification.decision}` } }); }));
  s.editSuggestions.filter((e) => ["accepted", "modified", "rejected"].includes(e.status)).forEach((e) => {
    const d = store.draft(e.sectionId);
    const v = e.version || store.current(d).v;
    ev.push({ at: e.at || store.current(d).at, kind: "edit", stage: "I", ref: e.sectionId, actor: "student", text: `Editor suggestion ${e.id} ${e.status}.${e.result ? ` Result: “${e.result}”` : ""}`, anchor: { type: "draft", id: e.sectionId, version: v, quote: e.status === "rejected" ? e.original : e.result } });
  });
  ev.forEach((e) => { e.key = `${e.kind}|${e.anchor.type}|${e.anchor.id}|${e.anchor.version}|${e.at}|${e.text.length}`; });
  return ev.sort((a, b) => a.at.localeCompare(b.at));
}

function process(s) {
  const all = events(s);
  const list = all.filter((e) => filter.kind === "all" || (filter.kind === "stage" && e.stage === filter.value) || (filter.kind === "ref" && e.ref === filter.value) || (filter.kind === "type" && e.kind === filter.value));
  const refs = [...new Set(all.map((e) => e.ref))].sort();
  return `<h1>Student A: full process</h1>
    <p class="hint">Assignment-related history only: inputs, requests, AI responses, delegated tasks, verification decisions, versions and editorial decisions. You can read and comment; you cannot edit the student’s work. Personal projects are not visible.</p>
    <form id="filter-form" class="inline-form" aria-label="Filter the process">
      <div class="field"><label for="fk">Show</label><select id="fk" name="kind">
        <option value="all" ${filter.kind === "all" ? "selected" : ""}>Everything, chronologically</option>
        <option value="stage" ${filter.kind === "stage" ? "selected" : ""}>By stage</option>
        <option value="ref" ${filter.kind === "ref" ? "selected" : ""}>By question, procedure, source or section</option>
        <option value="type" ${filter.kind === "type" ? "selected" : ""}>By event type</option></select></div>
      <div class="field"><label for="fv">Value</label><select id="fv" name="value">${(filter.kind === "stage" ? STAGES.filter((x) => x.key !== "setup").map((x) => x.key) : filter.kind === "ref" ? refs : filter.kind === "type" ? ["dialogue", "version", "output", "finding", "verification", "delegated", "edit"] : [""]).map((v) => `<option ${filter.value === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></div>
      <button class="btn" type="submit">Apply</button>
    </form>
    <p>${list.length} of ${all.length} events.</p>
    <ol class="timeline">${list.map((e, i) => `<li class="ev-row ev-${e.kind}">
      <div class="msg-meta"><time datetime="${e.at}">${fmtDate(e.at)}</time> ${actorBadge(e.actor === "system" ? "system" : e.actor, e.mode)} <span class="badge b-open">${esc(e.kind)}</span> <span class="q-id">${esc(e.ref)}</span></div>
      <p class="ev-text">${esc(e.text)}</p>
      <button class="btn btn-quiet sm" data-comment="${esc(e.key)}" data-idx="${i}">Comment on this<span class="visually-hidden"> event</span></button>
      ${commenting === e.key ? commentForm(i, e) : ""}
    </li>`).join("")}</ol>
    <section aria-labelledby="cmh"><h2 id="cmh">Comment threads</h2>${s.comments.map(commentView).join("")}</section>
    <section aria-labelledby="dr-h"><h2 id="dr-h">Current draft (read-only)</h2>
      <div class="readonly" data-readonly="true">${s.outline.sections.map((x) => `<h3>${x.id} ${esc(x.title)}</h3><p class="prose">${esc(store.current(store.draft(x.id)).text)}</p>`).join("")}</div>
    </section>`;
}

function commentForm(i, ev) {
  return `<form class="comment-form" data-key="${esc(ev.key)}">
    ${ev?.anchor.type === "draft" ? `<label for="cq-${i}">Passage to anchor (copy the exact words)</label><textarea id="cq-${i}" name="quote" rows="2">${esc(ev.anchor.quote)}</textarea><p class="form-error" role="alert"></p>` : ""}
    <label for="cf-${i}">Your comment</label><textarea id="cf-${i}" name="text" rows="2"></textarea><div class="btn-row"><button class="btn btn-primary" type="submit">Post comment</button></div></form>`;
}

function commentView(c) {
  let note = "";
  if (c.anchor.type === "draft") { const cur = store.current(store.draft(c.anchor.id)).v; if (cur !== c.anchor.version) note = `<p class="anchor-note">${icon("link")}Anchored to v${c.anchor.version}; the student is now at v${cur}. Original passage kept.</p>`; }
  return `<article class="comment" id="comment-${c.id}">
    <div class="msg-meta">${actorBadge("instructor")} <time datetime="${c.at}">${fmtDate(c.at)}</time> ${statusBadge(c.status === "resolved" ? "resolved" : "open", c.status === "pending-review" ? "Student marked resolved: confirm?" : null)}</div>
    <blockquote class="anchor-quote">${esc(c.anchor.quote)}<cite>${esc(c.anchor.type)} ${esc(c.anchor.id)}, v${c.anchor.version}</cite></blockquote>${note}
    <p class="comment-text">${esc(c.text)}</p>
    ${c.replies.map((r) => `<div class="reply">${actorBadge(r.author)} <p>${esc(r.text)}</p></div>`).join("")}
    ${c.status === "pending-review" ? `<button class="btn" data-confirm="${c.id}">Confirm resolved</button>` : ""}
  </article>`;
}

function render() {
  const s = store.get();
  root.innerHTML = `<a class="skip-link" href="#main">Skip to content</a>${header(s)}
    <main id="main" class="page" tabindex="-1">${tab === "setup" ? setup(s) : tab === "process" ? process(s) : dashboard(s)}</main>`;
  document.title = `Instructor: ${tab}: Pamphilia (demo)`;
}

root.addEventListener("click", (e) => {
  const c = e.target.closest("[data-comment]");
  if (c) { commenting = c.dataset.comment; render(); document.getElementById(`cf-${c.dataset.idx}`)?.focus(); return; }
  const k = e.target.closest("[data-confirm]");
  if (k) { store.get().comments.find((x) => x.id === k.dataset.confirm).status = "resolved"; store.persist(); render(); }
});

root.addEventListener("change", (e) => {
  if (e.target.id === "fk") { filter = { kind: e.target.value, value: "" }; render(); document.getElementById("fk").focus(); }
});

root.addEventListener("submit", (e) => {
  e.preventDefault();
  const s = store.get();
  if (e.target.id === "filter-form") { const d = new FormData(e.target); filter = { kind: d.get("kind"), value: d.get("value") }; render(); return; }
  if (e.target.id === "setup-form") {
    const d = new FormData(e.target); const a = s.assignment;
    a.questionMode = d.get("questionMode"); a.fixedQuestion = d.get("fixedQuestion");
    a.requiredStages = STAGES.filter((x) => x.key !== "setup" && d.get(`stage-${x.key}`) === "required").map((x) => x.key);
    a.optionalStages = STAGES.filter((x) => x.key !== "setup" && d.get(`stage-${x.key}`) === "optional").map((x) => x.key);
    a.permittedAI = d.get("permittedAI").split("\n").map((x) => x.trim()).filter(Boolean);
    a.prohibitedAI = d.get("prohibitedAI").split("\n").map((x) => x.trim()).filter(Boolean);
    a.wordLimit = Number(d.get("wordLimit")) || a.wordLimit; a.citationStyle = d.get("citationStyle"); a.deadline = d.get("deadline");
    const prot = d.getAll("protect");
    s.procedures.forEach((p) => {
      const was = p.protected; p.protected = prot.includes(p.id);
      if (p.protected && !p.protectedReason) p.protectedReason = "Set by instructor";
      if (p.protected && !was && ["shared", "ai"].includes(p.responsibility) && !s.flags.some((f) => f.target === p.id && f.source === "policy" && !f.cleared)) {
        s.flags.push({ id: store.nextId(s.flags, "FL"), target: p.id, source: "policy", cause: `Instructor made ${p.id} non-delegable; its current allocation (${p.responsibility}) must change.`, at: store.now(), cleared: false });
        // A finalized plan that now breaks policy is reopened, not left finalized.
        if (s.project.stageStatus.D === "finalized") s.project.stageStatus.D = "reopened";
      }
    });
    a.guidanceLevel = d.get("guidanceLevel"); a.sourceRequirements = d.get("sourceRequirements"); a.submission = d.get("submission"); a.supervision = d.get("supervision");
    store.persist(); render(); document.getElementById("setup-status").textContent = "Saved. Students see the new settings on their next action.";
    return;
  }
  if (e.target.classList.contains("comment-form")) {
    const text = new FormData(e.target).get("text").trim(); if (!text) return;
    const ev = events(s).find((x) => x.key === e.target.dataset.key);
    if (!ev) return;
    const anchor = { ...ev.anchor };
    const quote = new FormData(e.target).get("quote");
    if (quote != null) {
      const v = store.draft(anchor.id).versions.find((x) => x.v === anchor.version);
      if (!v.text.includes(quote.trim())) { e.target.querySelector(".form-error").textContent = "That passage is not in this version. Copy the exact words."; return; }
      anchor.quote = quote.trim();
    }
    s.comments.push({ id: store.nextId(s.comments, "CM"), author: "instructor", at: store.now(), anchor, text, status: "open", replies: [] });
    commenting = null; store.persist(); render();
  }
});

window.addEventListener("hashchange", () => { tab = location.hash.replace("#", "") || "dashboard"; render(); document.getElementById("main").focus(); });
store.onChange(() => {});
// Another tab changed the student's work: re-render without losing a comment being typed.
window.addEventListener("storage", () => {
  const form = document.querySelector(".comment-form");
  const kept = form ? Object.fromEntries([...form.querySelectorAll("textarea")].map((t) => [t.name, t.value])) : null;
  render();
  const again = document.querySelector(".comment-form");
  if (kept && again) again.querySelectorAll("textarea").forEach((t) => { if (kept[t.name] != null) t.value = kept[t.name]; });
});
(async () => { await store.load(); render(); })();
