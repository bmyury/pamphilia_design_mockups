// Setup, Stage A (question), B (decomposition), C (foundations), D1–D3 (plan).
import * as store from "../store.js";
import * as dlg from "../dialogue.js";
import { esc, icon, statusBadge, actorBadge, fmtDate } from "../ui.js";

const S = () => dlg.S();

export function stageHead(letter, name, intro, extra = "") {
  return `<header class="art-head">
    <p class="art-stage"><span class="stage-chip">${letter}</span>${esc(name)}</p>
    ${extra}
    ${intro ? `<p class="art-intro">${intro}</p>` : ""}
  </header>`;
}

export function flagList(targets) {
  const flags = store.openFlags().filter((f) => targets.includes(f.target));
  if (!flags.length) return "";
  return `<section class="flag-box" aria-labelledby="flags-h">
    <h3 id="flags-h">${icon("alert")} ${flags.length} item${flags.length > 1 ? "s" : ""} flagged by an upstream change</h3>
    <p class="hint">Nothing was rewritten. Review each item and keep or revise it.</p>
    <ul>${flags.map((f) => `<li><strong>${esc(f.target)}</strong>: ${esc(f.cause)} <button class="btn btn-quiet" data-action="clear-flag" data-id="${f.id}">Mark reviewed<span class="visually-hidden"> ${esc(f.target)}</span></button></li>`).join("")}</ul>
  </section>`;
}

export const clearFlagAction = (el, ctx) => { store.clearFlag(el.dataset.id); store.persist(); ctx.rerender(); };

function versionHistory(item, label) {
  if (item.versions.length < 2) return "";
  return `<details class="versions"><summary>Version history (${item.versions.length})</summary><ol>
    ${item.versions.map((v) => `<li><span class="v">v${v.v}</span> ${actorBadge(v.author === "student" ? "student" : v.author)} <time datetime="${v.at}">${fmtDate(v.at)}</time><p class="prose">${esc(v.text)}</p></li>`).join("")}
  </ol></details>`;
}

const feedbackAct = (stage, key, mode = "reviewer") => ({ id: "feedback", label: "Ask for feedback", run: () => dlg.say(key, "ai", S()[stage].feedback, mode) });
const explainAct = (stage, key) => ({ id: "explain", label: "Explain this step", run: () => dlg.say(key, "ai", S()[stage].explain, "tutor") });
const exampleAct = (stage, key) => ({ id: "example", label: "Example on other material", run: () => dlg.say(key, "ai", S()[stage].example, "tutor") });

// ---------------------------------------------------------------------------
const setup = {
  stage: "setup", owns: [],
  title: () => "Project setup",
  thread: () => "setup", script: () => "setup", mode: () => "tutor",
  opening: () => S().setup.open,
  anchors: () => [],
  drawerActions: () => [explainAct("setup", "setup"), feedbackAct("setup", "setup", "tutor")],
  render: ({ s }) => `
    ${stageHead("·", "Project setup", "Only what is needed to start. Add details when they become relevant.")}
    <h1>${esc(s.assignment.title)}</h1>
    <dl class="facts">
      <div><dt>Course</dt><dd>${esc(s.course.title)}</dd></div>
      <div><dt>Session</dt><dd>${esc(s.course.session)}</dd></div>
      <div><dt>Object of analysis</dt><dd>Zoshchenko, “The Bathhouse” (1925)</dd></div>
      <div><dt>Research question</dt><dd>${s.assignment.questionMode === "fixed" ? `Supplied and fixed by instructor ${statusBadge("protected", "Fixed")}` : "Student-generated"}</dd></div>
      <div><dt>Length</dt><dd>${s.assignment.wordLimit} words maximum</dd></div>
      <div><dt>Citation style</dt><dd>${esc(s.assignment.citationStyle)}</dd></div>
      <div><dt>Deadline</dt><dd>${esc(s.assignment.deadline)}</dd></div>
      <div><dt>AI use</dt><dd>Set by the course policy. <a href="#/d/d2">See protected tasks</a></dd></div>
    </dl>
    <section aria-labelledby="files-h">
      <h2 id="files-h">Materials in this project</h2>
      <p class="hint">The tutor can read uploaded files only. Materials you name are recorded but not read.</p>
      <ul class="file-list">${s.files.map((f) => `<li>${statusBadge(f.status)} <strong>${esc(f.name)}</strong> <span class="hint">${esc(f.note)}</span></li>`).join("")}</ul>
      <p class="hint">Each material is also a card in the <a href="#/repository">research repository</a>.</p>
      <form class="inline-form" data-action="add-file">
        <div class="field"><label for="file-name">Add a material</label><input id="file-name" name="name" type="text" placeholder="File name or citation"></div>
        <fieldset class="radio-row"><legend>How</legend>
          <label><input type="radio" name="how" value="uploaded" checked> Upload (demo)</label>
          <label><input type="radio" name="how" value="named"> Name only</label>
        </fieldset>
        <button class="btn" type="submit">Add material</button>
      </form>
    </section>
    <div class="btn-row art-foot"><a class="btn btn-primary" href="#/a">Continue to Stage A</a></div>`,
  submits: {
    "add-file": (d, form, ctx) => {
      if (!d.name.trim()) return;
      const up = d.how === "uploaded";
      const note = up ? "Demo: no file attached. In the product the text would be extracted and readable by the tutor." : "Named by the student. No file uploaded; the tutor has not read it.";
      ctx.s.files.push({ id: store.nextId(ctx.s.files, "fl"), name: d.name.trim(), status: d.how, readable: up, note });
      const mid = store.nextId(ctx.s.materials, "M");
      ctx.s.materials.push({ id: mid, kind: "Added at setup", role: "student-added", ident: { title: d.name.trim(), creator: null, date: null, language: null, edition: null, identifier: null, location: null },
        access: { status: up ? "uploaded" : "named", url: null, upload: up ? d.name.trim() : null, note }, excerptIds: [], work: { done: null, remaining: null, unresolved: null, needed: null, connections: null }, annotations: [], versions: 1 });
      dlg.say("setup", "system", `Added ${mid} to the repository (${up ? "upload" : "named only"}).`);
      ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const a = {
  stage: "A", owns: ["PQ"],
  title: () => "A · Research question",
  thread: () => "A", script: () => "A", mode: () => "tutor",
  opening: ({ s }) => (s.assignment.questionMode === "fixed" ? S().A.fixedOpen : S().A.open),
  anchors: () => ["PQ"],
  drawerActions: () => [feedbackAct("A", "A"), explainAct("A", "A"), exampleAct("A", "A")],
  render: ({ s }) => {
    if (s.assignment.questionMode === "fixed") {
      return `${stageHead("A", "Research question", "")}
        <h1>Principal question</h1>
        <p class="q-fixed prose">${esc(s.assignment.fixedQuestion)}</p>
        <p>${statusBadge("protected", "Fixed by instructor")} Supplied by the assignment. No reformulation is needed.</p>
        <div class="btn-row art-foot"><a class="btn btn-primary" href="#/b">Begin Stage B: decomposition</a></div>`;
    }
    const pq = store.question("PQ");
    const cur = store.current(pq);
    const editing = pq.status !== "finalized";
    return `${stageHead("A", "Research question", "Identify the object, articulate a research problem rather than a topic, and formulate a question your essay will answer.")}
      <h1>Principal question</h1>
      <div class="artifact" data-status="${pq.status}">
        <div class="artifact-meta">${statusBadge(pq.status)} <span>v${cur.v}</span> ${actorBadge("student")} <span class="hint">Revisable (not fixed by the assignment)</span></div>
        ${editing
          ? `<form data-action="save-pq"><label for="pq-text" class="visually-hidden">Principal question</label>
              <textarea id="pq-text" name="text" class="prose-input" rows="3">${esc(cur.text)}</textarea>
              <div class="btn-row"><button class="btn btn-primary" type="submit">Finalize question</button></div></form>`
          : `<p class="prose artifact-text">${esc(cur.text)}</p>
             <div class="btn-row"><button class="btn" data-action="reopen-pq">Reopen to revise</button><a class="btn btn-primary" href="#/b">Continue to Stage B</a></div>`}
      </div>
      ${versionHistory(pq)}
      <p class="hint">Linked to: ${esc(s.course.session)}; object: “The Bathhouse”. Revising the question flags affected intermediate questions and essay sections; it never rewrites them.</p>`;
  },
  actions: {
    "reopen-pq": (el, ctx) => { store.question("PQ").status = "reopened"; ctx.s.project.stageStatus.A = "reopened"; store.persist(); ctx.rerender(); },
  },
  submits: {
    "save-pq": (d, form, ctx) => {
      const pq = store.question("PQ");
      const text = d.text.trim();
      if (text && text !== store.current(pq).text) {
        store.addVersion(pq, { text });
        const t = store.flagDownstream("PQ", `Principal question revised to v${store.current(pq).v}.`);
        dlg.say("A", "system", `Principal question saved as v${store.current(pq).v}. ${t.length} linked items flagged for review; none rewritten.`);
      } else {
        dlg.say("A", "system", `Principal question finalized without changes (v${store.current(pq).v}).`);
      }
      if (!store.current(pq).text.trim()) { dlg.say("A", "system", "Write the principal question before finalizing."); ctx.rerender(); return; }
      pq.status = "finalized"; ctx.s.project.stageStatus.A = "finalized";
      dlg.say("A", "ai", S().A.finalize, "tutor");
      store.persist(); ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const b = {
  stage: "B", owns: ["Q"],
  title: () => "B · Decomposition",
  thread: () => "B", script: () => "B", mode: () => "reviewer",
  opening: () => S().B.open,
  anchors: ({ s }) => s.questions.map((q) => q.id),
  drawerActions: () => [
    { id: "feedback", label: "Ask for feedback", run: ({ s }) => {
      dlg.say("B", "ai", S().B.feedback, "reviewer");
      s.reviewNotes = s.reviewNotes || [];
      if (!s.reviewNotes.some((n) => n.id === "RN-B1")) s.reviewNotes.push({ id: "RN-B1", target: "B", after: "Q3", text: "Possible missing intermediate question between Q3 (discrepancies) and Q5 (comic effect): which formal features carry the comedy?", status: "open" });
      store.persist();
    } },
    explainAct("B", "B"), exampleAct("B", "B"),
  ],
  render: ({ s }) => {
    const qs = s.questions.filter((q) => q.kind === "intermediate");
    const editing = s.project.stageStatus.B !== "finalized";
    const notes = (s.reviewNotes || []).filter((n) => n.target === "B");
    return `${stageHead("B", "Research question decomposition", "A logical sequence of questions whose answers together provide a basis for answering the principal question. Order reflects dependencies; some can run in parallel.")}
      <h1>Intermediate questions</h1>
      <p class="pq-ref"><span class="hint">Principal question${s.assignment.questionMode === "fixed" ? " (fixed by instructor)" : ` (v${store.current(store.question("PQ")).v})`}:</span> <span class="prose">${esc(store.pqText())}</span></p>
      ${flagList(qs.map((q) => q.id))}
      ${notes.map((n) => `<aside class="review-note" aria-label="Reviewer note">
        <div class="msg-meta">${actorBadge("ai", "reviewer")} ${statusBadge(n.status === "open" ? "open" : n.status === "accepted" ? "accepted" : "rejected", n.status === "open" ? "Open" : n.status === "accepted" ? "You added a question" : "You kept your sequence")}</div>
        <p>${esc(n.text)}</p>
        ${n.status === "open" ? `<div class="btn-row"><button class="btn" data-action="note-add-q" data-id="${n.id}">Add a question myself</button><button class="btn btn-quiet" data-action="note-keep" data-id="${n.id}">Keep my sequence</button></div><p class="hint">The reviewer does not edit your questions.</p>` : ""}
      </aside>`).join("")}
      <ol class="q-list">${qs.map((q, i) => {
        const cur = store.current(q);
        const flagged = store.openFlags(q.id).length;
        return `<li class="q-item ${flagged ? "is-flagged" : ""}" id="q-${q.id}">
          <span class="q-id">${q.id}</span>
          <div class="q-body">
            ${editing
              ? `<label class="visually-hidden" for="t-${q.id}">${q.id} text</label><textarea id="t-${q.id}" class="prose-input" rows="2" data-qid="${q.id}">${esc(cur.text)}</textarea>`
              : `<p class="prose">${esc(cur.text) || '<em class="hint">Empty: write your question</em>'}</p>`}
            ${editing ? `<div class="q-edit"><label for="dep-${q.id}">Depends on</label><input id="dep-${q.id}" type="text" class="narrow" data-dep="${q.id}" value="${esc((q.dependsOn || []).join(", "))}">
              <button class="btn btn-quiet sm" data-action="move-q" data-id="${q.id}" data-dir="-1" ${i === 0 ? "disabled" : ""}>Up<span class="visually-hidden"> ${q.id}</span></button><button class="btn btn-quiet sm" data-action="move-q" data-id="${q.id}" data-dir="1" ${i === qs.length - 1 ? "disabled" : ""}>Down<span class="visually-hidden"> ${q.id}</span></button>${q.versions.length === 1 && !cur.text && !s.procedures.some((p) => p.questionIds.includes(q.id)) ? `<button class="btn btn-quiet sm" data-action="remove-q" data-id="${q.id}">Remove<span class="visually-hidden"> empty question ${q.id}</span></button>` : ""}</div>` : ""}
            <p class="q-meta">${editing ? "" : `${q.dependsOn?.length ? `Depends on ${q.dependsOn.map((d) => `<a href="#q-${d}">${d}</a>`).join(", ")}` : "No dependencies"} · `}v${cur.v} ${cur.note ? `<span class="badge b-open">${icon("pencil")}${esc(cur.note)}</span>` : ""}
              ${flagged ? statusBadge("flagged") : ""}</p>
          </div></li>`;
      }).join("")}</ol>
      <div class="btn-row art-foot">
        ${editing
          ? `<button class="btn" data-action="add-q">Add a question</button><button class="btn btn-primary" data-action="save-b">Finalize sequence</button>`
          : `<button class="btn" data-action="reopen-b">Reopen to revise</button><a class="btn btn-primary" href="#/c">Continue to Stage C</a>`}
      </div>`;
  },
  actions: {
    "clear-flag": clearFlagAction,
    "add-q": (el, ctx) => {
      const id = store.nextId(ctx.s.questions.filter((q) => q.kind === "intermediate"), "Q");
      ctx.s.questions.push({ id, kind: "intermediate", dependsOn: [], status: "draft", answer: null, versions: [{ v: 1, author: "student", at: store.now(), text: "" }] });
      ctx.s.project.stageStatus.B = "reopened"; ctx.rerender(); document.getElementById(`t-${id}`)?.focus();
    },
    // Only a never-written question with no linked procedures can be removed; anything else is versioned.
    "remove-q": (el, ctx) => {
      const ta = document.getElementById(`t-${el.dataset.id}`);
      if (ta && ta.value.trim()) { dlg.say("B", "system", `${el.dataset.id} has unsaved text. Clear it first if you want to remove the question.`); document.body.classList.add("drawer-open"); ctx.rerender(); return; }
      ctx.s.questions = ctx.s.questions.filter((q) => q.id !== el.dataset.id);
      ctx.s.questions.forEach((q) => { if (q.dependsOn?.includes(el.dataset.id)) q.dependsOn = q.dependsOn.filter((x) => x !== el.dataset.id); });
      dlg.say("B", "system", `Empty question ${el.dataset.id} removed.`); ctx.rerender();
    },
    "move-q": (el, ctx) => {
      const list = ctx.s.questions; const i = list.findIndex((q) => q.id === el.dataset.id);
      let j = i + Number(el.dataset.dir);
      if (j < 0 || j >= list.length || list[j].kind !== "intermediate") return;
      [list[i], list[j]] = [list[j], list[i]]; dlg.say("B", "system", `${el.dataset.id} moved.`); ctx.rerender();
    },
    "reopen-b": (el, ctx) => { ctx.s.project.stageStatus.B = "reopened"; store.persist(); ctx.rerender(); },
    "note-keep": (el, ctx) => { ctx.s.reviewNotes.find((n) => n.id === el.dataset.id).status = "declined"; dlg.say("B", "system", "Student kept the question sequence."); dlg.say("B", "ai", S().B.kept, "reviewer"); ctx.rerender(); },
    "note-add-q": (el, ctx) => {
      const s = ctx.s; const n = s.reviewNotes.find((x) => x.id === el.dataset.id); n.status = "accepted";
      const qs = s.questions; const idx = qs.findIndex((q) => q.id === "Q4");
      const id = store.nextId(qs.filter((q) => q.kind === "intermediate"), "Q");
      qs.splice(idx, 0, { id, kind: "intermediate", dependsOn: ["Q3"], status: "draft", versions: [{ v: 1, author: "student", at: store.now(), text: "", note: "Added after AI review" }] });
      s.project.stageStatus.B = "reopened"; store.persist(); ctx.rerender();
      document.getElementById(`t-${id}`)?.focus();
    },
    "save-b": (el, ctx) => {
      const empty = [...document.querySelectorAll("textarea[data-qid]")].filter((ta) => !ta.value.trim()).map((ta) => ta.dataset.qid);
      if (empty.length) { dlg.say("B", "system", `Not finalized: ${empty.join(", ")} ${empty.length > 1 ? "are" : "is"} empty. Write ${empty.length > 1 ? "them" : "it"} or ask to remove ${empty.length > 1 ? "them" : "it"}.`); document.body.classList.add("drawer-open"); ctx.rerender(); return; }
      const known = new Set(ctx.s.questions.map((q) => q.id));
      document.querySelectorAll("input[data-dep]").forEach((inp) => {
        const q = store.question(inp.dataset.dep);
        const deps = inp.value.split(/[,\s]+/).filter((x) => x && known.has(x) && x !== q.id);
        if (store.track(q, { dependsOn: deps })) store.flagDownstream(q.id, `${q.id} dependencies changed.`);
      });
      document.querySelectorAll("textarea[data-qid]").forEach((ta) => {
        const q = store.question(ta.dataset.qid); const t = ta.value.trim();
        if (t !== store.current(q).text) { store.addVersion(q, { text: t, note: store.current(q).note }); store.flagDownstream(q.id, `${q.id} revised.`); }
        q.status = "finalized";
      });
      ctx.s.project.stageStatus.B = "finalized"; dlg.say("B", "system", "Sequence finalized. Unchanged questions keep their original versions.");
      store.persist(); ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const SCENARIOS = {
  activity: ["Historical activity, event or process", "What are you studying? Who was involved? What did they do? What products did the activity generate? What direct and indirect evidence could it leave, and who produced it? Where might it be found?"],
  work: ["A selected work", "Which aspects matter to the research question? What can analysis of the work itself establish? What additional knowledge is needed? What contextual or comparative materials could supply it? What is already familiar? What remains to find, and where?"],
  process: ["Contemporary social or cultural process", "Which aspects need investigation? Through what practices, interactions or manifestations can they be studied? What evidence exists? What cannot be established from existing evidence? What further material would be needed, and how could it be obtained or generated?"],
  corpus: ["A corpus of cultural materials", "What phenomenon is to be studied across works? In what kinds of works? Which boundaries and relevant variations? What selection principles will capture them? Where can materials be located?"],
};

export function methodSlot(where) {
  return `<aside class="method-slot" aria-label="Method package slot">
    <p>${icon("dot")} <strong>Method package:</strong> none loaded. In Phase II a validated package can plug in here (${esc(where)}) and return results to the same records. <a href="phase2.html#manifest">See the package interface</a></p>
  </aside>`;
}

// Finalize / reopen control shared by C, D and G (§3: finalize without feedback; reopen any time).
export function stageControls(s, key, saveAction, nextHref, nextLabel) {
  const final = s.project.stageStatus[key] === "finalized";
  return final
    ? `<p class="final-note">${statusBadge("finalized")} Fields are locked. Reopen to revise; earlier values stay in the history.</p>
       <div class="btn-row art-foot"><button class="btn" data-action="reopen-stage" data-stage="${key}">Reopen to revise</button><a class="btn btn-primary" href="${nextHref}">${nextLabel}</a></div>`
    : `<div class="btn-row art-foot"><button class="btn" data-action="${saveAction}">Save</button><button class="btn btn-primary" data-action="${saveAction}" data-final="1">Save and finalize</button></div>`;
}
export const reopenStage = (el, ctx) => { ctx.s.project.stageStatus[el.dataset.stage] = "reopened"; dlg.say(el.dataset.stage === "D" ? "D1" : el.dataset.stage, "system", `Stage ${el.dataset.stage} reopened.`); ctx.rerender(); };
const locked = (s, key) => (s.project.stageStatus[key] === "finalized" ? "readonly" : "");
function historyList(obj) {
  if (!obj.history?.length) return "";
  return `<details class="versions"><summary>History (${obj.history.length} earlier value${obj.history.length > 1 ? "s" : ""})</summary><ol>${obj.history.map((h) => `<li><time datetime="${h.at}">${fmtDate(h.at)}</time> ${actorBadge(h.author)}<ul class="plain">${Object.entries(h.before).map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(typeof v === "object" ? JSON.stringify(v) : v ?? "empty")}</li>`).join("")}</ul></li>`).join("")}</ol></details>`;
}

const c = {
  stage: "C", owns: [],
  title: () => "C · Foundations",
  thread: () => "C", script: () => "C", mode: () => "reviewer",
  opening: () => S().C.open,
  anchors: () => ["C"],
  drawerActions: () => [feedbackAct("C", "C"), explainAct("C", "C"),
    { id: "scenario", label: "Help me identify materials", run: ({ s }) => dlg.say("C", "ai", `Starting point: ${SCENARIOS[s.foundations.scenario][0]}. ${SCENARIOS[s.foundations.scenario][1].split("? ")[0]}?`, "tutor") }],
  render: ({ s }) => {
    const compact = s.project.compact;
    const f = s.foundations;
    const ro = locked(s, "C");
    return `${stageHead("C", "Research foundations", "Why can these materials and methods answer the question? Four connected activities, each a short conversation or a longer note. None is compulsory.")}
      <h1>Foundation note</h1>
      <p class="hint">${compact ? "Short-essay view: a brief check of assigned readings, concepts, methods and material is enough." : "Extended view: each activity is a working note."}</p>
      <div class="foundations ${compact ? "is-compact" : ""}">
        ${f.activities.map((act) => `
          <details class="fnd" ${compact ? "" : "open"}>
            <summary><span class="fnd-title">${esc(act.title)}</span> ${statusBadge(s.project.stageStatus.C === "finalized" ? "finalized" : "draft")}</summary>
            <label class="visually-hidden" for="fnd-${act.id}">${esc(act.title)} note</label>
            <textarea id="fnd-${act.id}" class="prose-input" rows="${compact ? 3 : 6}" data-fid="${act.id}" ${ro}>${esc(act.text)}</textarea>
            ${historyList(act)}
          </details>`).join("")}
      </div>
      <section class="scenarios" aria-labelledby="scn-h">
        <h2 id="scn-h">Identifying materials: starting point</h2>
        <p class="hint">The tutor adapts follow-up questions to your answers; it does not ask them all in sequence.</p>
        <fieldset class="radio-col"><legend class="visually-hidden">Starting point</legend>
          ${Object.entries(SCENARIOS).map(([k, [label, qs]]) => `<label class="scn"><input type="radio" name="scenario" value="${k}" data-action="set-scenario" ${f.scenario === k ? "checked" : ""}> <span><strong>${label}</strong>${!compact || f.scenario === k ? `<span class="scn-q">${esc(qs)}</span>` : ""}</span></label>`).join("")}
        </fieldset>
        <p class="hint">Potential sources stay distinct from confirmed, accessible sources. Collecting sensitive participant data is out of scope in this pilot.</p>
      </section>
      ${methodSlot("Stage C")}
      <p><a href="#/b">Revise a question before planning</a></p>
      ${stageControls(s, "C", "save-c", "#/d", "Continue to Stage D")}`;
  },
  changes: { "set-scenario": (el, ctx) => { ctx.s.foundations.scenario = el.value; store.persist(); ctx.rerender(); } },
  actions: {
    "reopen-stage": reopenStage,
    "save-c": (el, ctx) => {
      let n = 0;
      document.querySelectorAll("textarea[data-fid]").forEach((ta) => { if (store.track(ctx.s.foundations.activities.find((x) => x.id === ta.dataset.fid), { text: ta.value })) n++; });
      const final = !!el.dataset.final;
      ctx.s.project.stageStatus.C = final ? "finalized" : "in-progress";
      dlg.say("C", "system", `Foundation note saved${n ? ` (${n} activit${n > 1 ? "ies" : "y"} changed; earlier text kept in history)` : ""}${final ? " and finalized" : ""}.`);
      if (final) dlg.say("C", "ai", S().C.finalize, "tutor");
      ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const RESP = {
  student: "Student independently",
  review: "Student with AI review",
  shared: "Student + AI (specify operations)",
  ai: "AI performs a defined procedure",
};
const delegated = (p) => p.responsibility === "shared" || p.responsibility === "ai";
const AI_SELF_CHECK = /(ask|get|have)\s+(the\s+)?ai\b.*\b(check|confirm|verify)|ai\s+(double[- ]?)?check|double[- ]?check with ai/i;

const d = {
  stage: "D", owns: ["P"],
  title: ({ route }) => `D · Operational plan (${(route.sub || "d1").toUpperCase()})`,
  thread: ({ route }) => (route.sub || "d1").toUpperCase(),
  script: ({ route }) => (route.sub || "d1").toUpperCase(),
  mode: () => "reviewer",
  opening: ({ route }) => S()[(route.sub || "d1").toUpperCase()].open,
  anchors: ({ s }) => s.procedures.map((p) => p.id),
  drawerActions: (ctx) => {
    const k = (ctx.route.sub || "d1").toUpperCase();
    const acts = [{ id: "feedback", label: "Ask for feedback", run: () => dlg.say(k, "ai", S()[k].feedback, "reviewer") }];
    if (k === "D1") acts.push(explainAct("D1", "D1"));
    return acts;
  },
  render: ({ s, route }) => {
    const tab = route.sub || "d1";
    const tabs = [["d1", "D1 Procedures"], ["d2", "D2 Division of labor"], ["d3", "D3 Verification"]];
    return `${stageHead("D", "Operational research planning", "One plan: questions → procedures → responsibilities → verification. Each tab shows the same procedure list; nothing is entered twice.")}
      <h1>Operational plan</h1>
      <nav class="subtabs" aria-label="Planning steps"><ul>${tabs.map(([k, l]) => `<li><a href="#/d/${k}" ${tab === k ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}</ul></nav>
      ${flagList(s.procedures.map((p) => p.id))}
      ${tab === "d1" ? d1(s) : tab === "d2" ? d2(s) : d3(s)}
      ${methodSlot("Stage D")}
      ${stageControls(s, "D", "save-d", tab === "d1" ? "#/d/d2" : tab === "d2" ? "#/d/d3" : "#/e", tab === "d1" ? "Allocate responsibilities" : tab === "d2" ? "Plan verification" : "Start research (Stage E)")}`;
  },
  actions: {
    "clear-flag": clearFlagAction,
    "reopen-stage": reopenStage,
    "delegate-question": (el, ctx) => {
      const q = document.getElementById("whole-q").value;
      dlg.say("D2", "student", `Can AI do all of ${q}?`);
      dlg.say("D2", "ai", S().D2.wholeQuestion, "tutor", { boundary: "whole-question" });
      document.body.classList.add("drawer-open"); ctx.rerender();
    },
    "move-proc": (el, ctx) => {
      const list = ctx.s.procedures; const i = list.findIndex((p) => p.id === el.dataset.id); const j = i + Number(el.dataset.dir);
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]]; dlg.say("D1", "system", `${el.dataset.id} moved.`); ctx.rerender();
    },
    "save-d": (el, ctx) => {
      const s = ctx.s; const tab = ctx.route.sub || "d1"; const key = tab.toUpperCase();
      const blank = (v) => (v.trim() === "" ? null : v);
      if (tab === "d1") {
        document.querySelectorAll("[data-pf]").forEach((inp) => {
          const [pid, field] = inp.dataset.pf.split(":"); const p = store.procedure(pid);
          const v = field === "questionIds" || field === "dependsOn" ? inp.value.split(/[,\s]+/).filter(Boolean) : ["existing", "gap"].includes(field) ? blank(inp.value) : inp.value;
          if (store.track(p, { [field]: v })) store.flagDownstream(pid, `${pid} ${field} revised.`);
        });
      }
      if (tab === "d2") {
        document.querySelectorAll("[data-split]").forEach((ta) => {
          const [pid, who] = ta.dataset.split.split(":"); const p = store.procedure(pid);
          store.track(p, { split: { ...p.split, [who]: ta.value } });
        });
      }
      if (tab === "d3") {
        document.querySelectorAll("[data-vp]").forEach((ta) => {
          const [pid, dim] = ta.dataset.vp.split(":"); const p = store.procedure(pid);
          store.track(p, { verification: { ...(p.verification || {}), [dim]: ta.value } });
        });
      }
      // Verification checks run on the whole plan, whichever tab saves (§8 D3).
      const dims = ["accuracy", "relevance", "adequacy"];
      const weak = []; const missing = [];
      s.procedures.filter(delegated).forEach((p) => dims.forEach((dim) => {
        const v = p.verification?.[dim] || "";
        if (!v.trim()) missing.push(`${p.id} ${dim}`);
        else if (AI_SELF_CHECK.test(v)) weak.push(`${p.id} ${dim}`);
      }));
      s.verificationWarnings = weak;
      const blocked = s.procedures.filter((p) => p.protected && delegated(p)).map((p) => p.id);
      const wantFinal = !!el.dataset.final;
      const final = wantFinal && !weak.length && !missing.length && !blocked.length;
      if (wantFinal && blocked.length) dlg.say(key, "system", `Not finalized: ${blocked.join(", ")} ${blocked.length > 1 ? "are" : "is"} non-delegable under course policy but still allocated to AI. Change the responsibility in D2.`);
      s.project.stageStatus.D = final ? "finalized" : "in-progress";
      if (weak.length) dlg.say("D3", "ai", S().D3.aiDoubleCheck, "reviewer", { boundary: "self-verify" });
      if (wantFinal && missing.length) dlg.say(key, "system", `Not finalized: verification plan missing for ${missing.join(", ")}. Complete D3 first.`);
      if (final) dlg.say(key, "ai", S().D3.finalize, "tutor");
      else if (!weak.length && !wantFinal) dlg.say(key, "ai", S()[key].finalize, "tutor");
      ctx.rerender();
    },
  },
  submits: {
    "add-proc": (data, form, ctx) => {
      if (!data.title.trim()) return;
      const id = store.nextId(ctx.s.procedures, "P");
      ctx.s.procedures.push({ id, questionIds: data.questions.split(/[,\s]+/).filter(Boolean), title: data.title.trim(), description: data.description.trim(), responsibility: "student", split: null, existing: null, gap: null, dependsOn: [], status: "not-started", verification: null, materialIds: [], protected: false });
      ctx.s.project.stageStatus.D = "in-progress";
      dlg.say("D1", "system", `${id} added.`); ctx.rerender();
    },
  },
  changes: {
    "set-resp": (el, ctx) => {
      const p = store.procedure(el.dataset.pid);
      if ((el.value === "ai" || el.value === "shared") && p.protected) {
        dlg.say("D2", "ai", `${S().D2.protected} (${p.protectedReason}.) “Student with AI review” is available.`, "tutor", { boundary: "protected" });
        document.body.classList.add("drawer-open");
        ctx.rerender(); return; // value not stored
      }
      store.track(p, { responsibility: el.value });
      if (delegated(p) && !p.split) p.split = { student: "", ai: "" };
      ctx.s.project.stageStatus.D = "in-progress";
      store.persist(); ctx.rerender();
    },
  },
};

function d1(s) {
  const ro = locked(s, "D");
  if (ro) return d1ReadOnly(s);
  const qids = s.questions.filter((q) => q.kind === "intermediate").map((q) => q.id).join(", ");
  return `<div class="table-wrap" tabindex="0"><table class="proc-table">
    <caption>Procedures in the order you will carry them out</caption>
    <thead><tr><th scope="col">ID</th><th scope="col">Questions</th><th scope="col">Procedure</th><th scope="col">Depends on</th><th scope="col">What you already have / what is missing</th><th scope="col">Status</th></tr></thead>
    <tbody>${s.procedures.map((p, i) => `<tr id="row-${p.id}">
      <th scope="row">${p.id}${ro ? "" : `<span class="move"><button class="btn btn-quiet sm" data-action="move-proc" data-id="${p.id}" data-dir="-1" ${i === 0 ? "disabled" : ""}>Up<span class="visually-hidden"> ${p.id}</span></button><button class="btn btn-quiet sm" data-action="move-proc" data-id="${p.id}" data-dir="1" ${i === s.procedures.length - 1 ? "disabled" : ""}>Down<span class="visually-hidden"> ${p.id}</span></button></span>`}</th>
      <td><label class="visually-hidden" for="pq-${p.id}">Questions for ${p.id}</label><input id="pq-${p.id}" type="text" class="narrow" data-pf="${p.id}:questionIds" value="${esc(p.questionIds.join(", "))}" ${ro}></td>
      <td class="proc-cell"><label class="visually-hidden" for="pt-${p.id}">Title of ${p.id}</label><input id="pt-${p.id}" type="text" data-pf="${p.id}:title" value="${esc(p.title)}" ${ro}>
        <label class="visually-hidden" for="pd-${p.id}">Description of ${p.id}</label><textarea id="pd-${p.id}" rows="4" class="prose-sm" data-pf="${p.id}:description" ${ro}>${esc(p.description)}</textarea>${historyList(p)}</td>
      <td><label class="visually-hidden" for="pdep-${p.id}">${p.id} depends on</label><input id="pdep-${p.id}" type="text" class="narrow" data-pf="${p.id}:dependsOn" value="${esc(p.dependsOn.join(", "))}" ${ro}></td>
      <td><label class="anno-k" for="ph-${p.id}">Have</label><textarea id="ph-${p.id}" rows="3" data-pf="${p.id}:existing" ${ro}>${esc(p.existing || "")}</textarea>
        <label class="anno-k" for="pg-${p.id}">Missing</label><textarea id="pg-${p.id}" rows="3" data-pf="${p.id}:gap" ${ro}>${esc(p.gap || "")}</textarea></td>
      <td>${statusBadge(p.status)}</td></tr>`).join("")}</tbody>
  </table></div>
  ${ro ? "" : `<details class="new-finding"><summary>Add a procedure</summary><form class="inline-form" data-action="add-proc">
    <div class="field"><label for="np-t">Procedure</label><input id="np-t" name="title" type="text"></div>
    <div class="field"><label for="np-d">What you will do</label><input id="np-d" name="description" type="text"></div>
    <div class="field"><label for="np-q">For questions (${esc(qids)})</label><input id="np-q" name="questions" type="text"></div>
    <button class="btn" type="submit">Add procedure</button></form></details>`}
  <p class="hint">Selecting relevant passages in assigned or previously studied materials is your work; the tutor can guide the method but does not select them. <a href="#/b">A question is missing: return to B</a></p>`;
}

function d1ReadOnly(s) {
  return `<div class="table-wrap" tabindex="0"><table class="proc-table proc-ro">
    <caption>Procedures in the order you will carry them out</caption>
    <thead><tr><th scope="col">ID</th><th scope="col">Questions</th><th scope="col">Procedure</th><th scope="col">Depends on</th><th scope="col">What you already have / what is missing</th><th scope="col">Status</th></tr></thead>
    <tbody>${s.procedures.map((p) => `<tr id="row-${p.id}">
      <th scope="row">${p.id}</th><td>${esc(p.questionIds.join(", "))}</td>
      <td class="proc-cell"><strong>${esc(p.title)}</strong><span class="prose-sm">${esc(p.description)}</span>${historyList(p)}</td>
      <td>${esc(p.dependsOn.join(", ")) || "None"}</td>
      <td>${p.existing ? `<p class="anno"><span class="anno-k">Have:</span> ${esc(p.existing)}</p>` : ""}${p.gap ? `<p class="anno"><span class="anno-k">Missing:</span> ${esc(p.gap)}</p>` : ""}${!p.existing && !p.gap ? "None recorded" : ""}</td>
      <td>${statusBadge(p.status)}</td></tr>`).join("")}</tbody>
  </table></div>
  <p class="hint">Selecting relevant passages in assigned or previously studied materials is your work; the tutor can guide the method but does not select them.</p>`;
}

function d2(s) {
  const qs = s.questions.filter((q) => q.kind === "intermediate");
  const ro = locked(s, "D");
  return `<div class="table-wrap" tabindex="0"><table class="proc-table">
    <caption>Who does what, on the same procedure list</caption>
    <thead><tr><th scope="col">ID</th><th scope="col">Procedure</th><th scope="col">Responsibility</th></tr></thead>
    <tbody>${s.procedures.map((p) => `<tr>
      <th scope="row">${p.id}</th><td>${esc(p.title)} ${p.protected ? `${statusBadge("protected", "Protected task")}<br><span class="hint">${esc(p.protectedReason || "")}</span>` : ""}</td>
      <td><label class="visually-hidden" for="resp-${p.id}">Responsibility for ${p.id}</label>
        ${p.protected && delegated(p) ? `<p class="form-error">${icon("alert")} Non-delegable under course policy: choose “Student independently” or “Student with AI review”.</p>` : ""}
        <select id="resp-${p.id}" data-action="set-resp" data-pid="${p.id}" ${ro ? "disabled" : ""}>${Object.entries(RESP).map(([k, l]) => `<option value="${k}" ${p.responsibility === k ? "selected" : ""}>${l}</option>`).join("")}</select>
        ${delegated(p) ? `<div class="split">
          <div class="field"><label for="sp-s-${p.id}">${actorBadge("student")} You will</label><textarea id="sp-s-${p.id}" rows="2" data-split="${p.id}:student" ${ro}>${esc(p.split?.student)}</textarea></div>
          <div class="field"><label for="sp-a-${p.id}">${actorBadge("ai", "research-assistant")} will</label><textarea id="sp-a-${p.id}" rows="2" data-split="${p.id}:ai" ${ro}>${esc(p.split?.ai)}</textarea></div></div>` : ""}
      </td></tr>`).join("")}</tbody>
  </table></div>
  <p class="hint">No minimum share of AI use is required. Protected procedures are set by your instructor’s course policy.</p>
  <div class="inline-form">
    <div class="field"><label for="whole-q">Delegate a whole question?</label>
      <select id="whole-q">${qs.map((q) => `<option>${q.id}</option>`).join("")}</select></div>
    <button class="btn" data-action="delegate-question">Ask AI to answer this question</button>
  </div>`;
}

function d3(s) {
  const rows = s.procedures.filter(delegated);
  const fb = s.procedures.filter((p) => p.responsibility === "review");
  const warn = s.verificationWarnings || [];
  const ro = locked(s, "D");
  return `<p>Only fully or partly delegated procedures appear here (${rows.length} of ${s.procedures.length}).${fb.length ? ` ${fb.map((p) => p.id).join(", ")} use AI review only: feedback needs no verification.` : ""}</p>
    ${warn.length ? `<div class="flag-box" role="alert"><h3>${icon("alert")} Not independent verification: ${esc(warn.join(", "))}</h3><p>AI confirming its own result does not verify it. Name a check you will perform on the original source.</p></div>` : ""}
    ${rows.map((p) => `<fieldset class="vplan" id="vplan-${p.id}"><legend><span class="q-id">${p.id}</span> ${esc(p.title)} <span class="hint">AI: ${esc(p.split?.ai || "defined procedure")}</span></legend>
      ${[["accuracy", "Factual accuracy"], ["relevance", "Analytical relevance"], ["adequacy", "Adequacy / sufficiency"]].map(([k, l]) => `
        <div class="field"><label for="vp-${p.id}-${k}">${l}</label><textarea id="vp-${p.id}-${k}" rows="2" data-vp="${p.id}:${k}" ${ro}>${esc(p.verification?.[k] || "")}</textarea></div>`).join("")}
    </fieldset>`).join("")}`;
}

export const VIEWS = { setup, a, b, c, d };
