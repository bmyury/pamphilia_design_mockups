// Stage G (outline), H (independent writing), I (editing, length, language, bibliography).
import * as store from "../store.js";
import * as dlg from "../dialogue.js";
import { esc, icon, statusBadge, actorBadge, fmtDate } from "../ui.js";
import { stageHead, flagList, clearFlagAction, stageControls, reopenStage } from "./plan.js";
import { evidenceChip } from "./research.js";

const S = () => dlg.S();
// Only sections in the outline count; omitted sections keep their drafts but are not part of the essay.
const totalWords = (s) => s.outline.sections.reduce((n, x) => n + store.wordCount(store.current(store.draft(x.id)).text), 0);

// ---------------------------------------------------------------------------
const g = {
  stage: "G", owns: ["S"],
  title: () => "G · Argument and outline",
  thread: () => "G", script: () => "G", mode: () => "reviewer",
  opening: () => S().G.open,
  anchors: ({ s }) => ["G", ...s.outline.sections.map((x) => x.id)],
  drawerActions: () => [
    { id: "feedback", label: "Ask for feedback", run: () => dlg.say("G", "ai", S().G.feedback, "reviewer") },
    { id: "outline", label: "How should I outline?", run: () => dlg.say("G", "ai", S().G.outline, "tutor") },
    { id: "explain", label: "Discovery vs exposition", run: () => dlg.say("G", "ai", S().G.explain, "tutor") },
  ],
  render: ({ s }) => {
    const o = s.outline;
    const budget = o.sections.reduce((n, x) => n + Number(x.budget || 0), 0);
    const used = new Set(o.sections.flatMap((x) => x.findingIds));
    const ro = s.project.stageStatus.G === "finalized" ? "readonly" : "";
    return `${stageHead("G", "Argument development and text outline", "Translate the logic of discovery into the logic of argumentation. The order of your procedures need not be the order of the essay.")}
      <h1>Outline</h1>
      ${flagList([...o.sections, ...(o.omitted || [])].map((x) => x.id))}
      <form data-action="save-outline" id="outline-form">
        <div class="field"><label for="thesis">Your answer to the principal question (thesis)</label><textarea id="thesis" name="thesis" class="prose-input" rows="3" ${ro}>${esc(o.thesis)}</textarea></div>
        <ol class="outline">${o.sections.map((x, i) => `<li class="osec ${store.openFlags(x.id).length ? "is-flagged" : ""}">
          <div class="osec-head"><span class="q-id">${x.id}</span>
            <label class="visually-hidden" for="ot-${x.id}">Section ${x.id} title</label><input id="ot-${x.id}" name="title-${x.id}" type="text" value="${esc(x.title)}" ${ro}>
            <span class="btn-row"><button class="btn btn-quiet sm" type="button" data-action="move" data-id="${x.id}" data-dir="-1" ${i === 0 || ro ? "disabled" : ""}>Move up<span class="visually-hidden"> ${x.id}</span></button><button class="btn btn-quiet sm" type="button" data-action="move" data-id="${x.id}" data-dir="1" ${i === o.sections.length - 1 || ro ? "disabled" : ""}>Move down<span class="visually-hidden"> ${x.id}</span></button>${ro ? "" : `<button class="btn btn-quiet sm" type="button" data-action="omit-sec" data-id="${x.id}">Omit<span class="visually-hidden"> ${x.id}</span></button>`}</span></div>
          <div class="field"><label for="of-${x.id}">What this section establishes for the reader</label><input id="of-${x.id}" name="fn-${x.id}" type="text" value="${esc(x.function)}" ${ro}></div>
          <div class="osec-meta"><div class="field budget"><label for="ob-${x.id}">Words</label><input id="ob-${x.id}" name="budget-${x.id}" type="text" inputmode="numeric" value="${x.budget}" ${ro}></div>
          <div><span class="hint">Findings and claims used:</span> <ul class="ev-inline">${x.findingIds.map((id) => `${evidenceChip(id).replace("</li>", "")}${ro ? "" : ` <button type="button" class="btn btn-quiet sm" data-action="unlink" data-sec="${x.id}" data-id="${id}">Unlink<span class="visually-hidden"> ${id} from ${x.id}</span></button>`}</li>`).join("") || "<li class='hint'>none</li>"}</ul>
            ${ro ? "" : `<label class="visually-hidden" for="lk-${x.id}">Link a finding or claim to ${x.id}</label><select id="lk-${x.id}" class="link-sel"><option value="">Link a finding or claim…</option>${[...s.findings.map((f) => f.id), ...s.claims.map((c) => c.id)].filter((id) => !x.findingIds.includes(id)).map((id) => `<option value="${id}">${esc(store.recordLabel(id).slice(0, 70))}</option>`).join("")}</select> <button type="button" class="btn btn-quiet sm" data-action="link" data-sec="${x.id}">Link<span class="visually-hidden"> to ${x.id}</span></button>`}</div></div>
        </li>`).join("")}</ol>
        ${ro ? "" : `<p><button class="btn" type="button" data-action="add-sec">Add a section</button></p>`}
        ${(o.omitted || []).length ? `<p class="hint">Omitted sections (drafts kept): ${o.omitted.map((x) => `${x.id} ${esc(x.title)}${ro ? "" : ` <button class="btn btn-quiet sm" type="button" data-action="restore-sec" data-id="${x.id}">Restore<span class="visually-hidden"> ${x.id}</span></button>`}`).join("; ")}</p>` : ""}
        <p class="budget-sum">Planned ${budget} words of ${s.assignment.wordLimit} ${budget > s.assignment.wordLimit ? statusBadge("flagged", "Over the limit") : statusBadge("done", "Within limit")}</p>
        ${o.history?.length ? `<p class="hint">${o.history.length} earlier outline version${o.history.length > 1 ? "s" : ""} kept.</p>` : ""}
        <p><a href="#/f">Return to synthesis</a></p>
      </form>
      ${ro ? stageControls(s, "G", "save-outline-btn", "#/h", "Write sections (H)") : `<div class="btn-row art-foot"><button class="btn" type="submit" form="outline-form">Save</button><button class="btn btn-primary" type="submit" form="outline-form" name="op" value="final">Save and finalize</button></div>`}
      <section aria-labelledby="rf-h" class="relevant"><h2 id="rf-h">Your findings and claims</h2>
        <p class="hint">Displayed for reference. The tutor does not compose an outline.</p>
        <ul>${[...s.findings.map((x) => x.id), ...s.claims.map((x) => x.id)].map((id) => `<li>${used.has(id) ? statusBadge("done", "In outline") : statusBadge("not-started", "Not used")} ${esc(store.recordLabel(id))}</li>`).join("")}</ul>
      </section>`;
  },
  actions: {
    "clear-flag": clearFlagAction,
    "reopen-stage": reopenStage,
    link: (el, ctx) => {
      const id = document.getElementById(`lk-${el.dataset.sec}`).value; if (!id) return;
      const sec = ctx.s.outline.sections.find((x) => x.id === el.dataset.sec);
      store.track(sec, { findingIds: [...sec.findingIds, id] }); ctx.rerender();
    },
    unlink: (el, ctx) => {
      const sec = ctx.s.outline.sections.find((x) => x.id === el.dataset.sec);
      store.track(sec, { findingIds: sec.findingIds.filter((x) => x !== el.dataset.id) }); ctx.rerender();
    },
    "add-sec": (el, ctx) => {
      const o = ctx.s.outline;
      const id = store.nextId([...ctx.s.drafts], "S");
      store.track(o, { sections: [...o.sections, { id, title: "New section", function: "", findingIds: [], budget: 0 }] });
      ctx.s.drafts.push({ id, status: "not-started", versions: [{ v: 1, author: "student", at: store.now(), text: "" }] });
      ctx.s.project.stageStatus.G = "in-progress"; ctx.rerender(); document.getElementById(`ot-${id}`)?.focus();
    },
    "omit-sec": (el, ctx) => {
      const o = ctx.s.outline; const sec = o.sections.find((x) => x.id === el.dataset.id);
      store.track(o, { sections: o.sections.filter((x) => x !== sec), omitted: [...(o.omitted || []), sec] });
      dlg.say("G", "system", `${sec.id} omitted from the outline. Its draft is kept and can be restored.`); ctx.rerender();
    },
    "restore-sec": (el, ctx) => {
      const o = ctx.s.outline; const sec = o.omitted.find((x) => x.id === el.dataset.id);
      store.track(o, { sections: [...o.sections, sec], omitted: o.omitted.filter((x) => x !== sec) }); ctx.rerender();
    },
    move: (el, ctx) => {
      const secs = ctx.s.outline.sections; const i = secs.findIndex((x) => x.id === el.dataset.id); const j = i + Number(el.dataset.dir);
      [secs[i], secs[j]] = [secs[j], secs[i]]; store.persist(); ctx.rerender();
    },
  },
  submits: {
    "save-outline": (d, form, ctx) => {
      const o = ctx.s.outline;
      const snapshot = JSON.parse(JSON.stringify({ thesis: o.thesis, sections: o.sections.map(({ history, ...x }) => x) }));
      const sections = o.sections.map((x) => ({ ...x, title: d[`title-${x.id}`], function: d[`fn-${x.id}`], budget: Number(d[`budget-${x.id}`]) || 0 }));
      const changed = store.track(o, { thesis: d.thesis, sections });
      if (changed) { o.history[o.history.length - 1].before = snapshot; }
      const final = d.op === "final";
      ctx.s.project.stageStatus.G = final ? "finalized" : "in-progress";
      dlg.say("G", "system", `Outline saved${changed ? "; earlier version kept" : ""}${final ? " and finalized" : ""}.`);
      ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const h = {
  stage: "H", owns: [],
  title: ({ route }) => `H · Writing ${route.sub || "S3"}`,
  thread: ({ route }) => `H:${route.sub || "S3"}`,
  script: () => "H", mode: () => "reviewer",
  opening: () => S().H.open,
  anchors: ({ route }) => [route.sub || "S3"],
  drawerActions: (ctx) => {
    const key = `H:${ctx.route.sub || "S3"}`;
    return [
      { id: "feedback", label: "Ask for feedback", run: ({ s }) => {
        // Detailed scripted feedback exists for S3 only; other sections get facts computed from the record.
        const sid = ctx.route.sub || "S3";
        if (!s.outline.sections.some((x) => x.id === sid)) return dlg.say(key, "system", "No section is open. Add or restore one in Stage G.");
        if (sid === "S3") return dlg.say(key, "ai", S().H.feedback, "reviewer");
        const sec = s.outline.sections.find((x) => x.id === sid);
        const words = store.wordCount(store.current(store.draft(sid)).text);
        dlg.say(key, "ai", `${sid}: ${words} of ${sec.budget} words; ${sec.findingIds.length} finding${sec.findingIds.length === 1 ? "" : "s"} or claims linked (${sec.findingIds.join(", ") || "none"}). Stated function: “${sec.function}” Check that each sentence serves that function. Scripted demo: detailed feedback is prepared for S3 only.`, "reviewer");
      } },
      { id: "stuck", label: "I’m stuck", run: () => dlg.say(key, "ai", S().H.stuck, "tutor") },
    ];
  },
  render: ({ s, route }) => {
    const id = route.sub || "S3";
    const sec = s.outline.sections.find((x) => x.id === id);
    if (!sec) return `${stageHead("H", "Independent writing", "Write each section yourself.")}<h1>No sections</h1><p>The outline has no sections. <a href="#/g">Add or restore one in Stage G.</a></p>`;
    const d = store.draft(id);
    const cur = store.current(d);
    const wc = store.wordCount(cur.text);
    const comments = s.comments.filter((c) => c.anchor.id === id);
    const evIds = [...new Set(sec.findingIds.flatMap((f) => store.anyRecord(f)?.evidence || []))];
    const matIds = new Set(evIds.map((e) => (/^X/.test(e) ? store.excerpt(e).materialId : e)).filter((e) => /^M/.test(e)));
    const cites = s.bibliography.map(store.bibEntry).filter((b) => matIds.has(b.materialId));
    return `${stageHead("H", "Independent writing", "Write each section in your own words. Notes and selected sources are beside the editor. No AI drafting or paragraph completion.")}
      <nav class="subtabs" aria-label="Sections"><ul>${s.outline.sections.map((x) => `<li><a href="#/h/${x.id}" ${x.id === id ? 'aria-current="page"' : ""}>${x.id} ${esc(x.title)}</a></li>`).join("")}</ul></nav>
      <div class="write-grid">
        <div class="write-main">
          <h1>${esc(sec.title)}</h1>
          <p class="artifact-meta">${statusBadge(d.status)} v${cur.v} ${actorBadge("student")} <span class="wc ${wc > sec.budget ? "over" : ""}">${wc} / ${sec.budget} words ${wc > sec.budget ? statusBadge("flagged", "Over budget") : ""}</span></p>
          ${comments.filter((c) => c.status !== "resolved").map((c) => `<p class="anchor-inline">${actorBadge("instructor")} comment on v${c.anchor.version}: “${esc(c.anchor.quote)}” <button class="btn btn-quiet sm" data-action="open-comments">Read comment</button></p>`).join("")}
          <form data-action="save-draft" data-id="${id}">
            <label for="draft-text" class="visually-hidden">Section text</label>
            <textarea id="draft-text" name="text" class="prose-input editor" rows="14">${esc(cur.text)}</textarea>
            <div class="btn-row"><button class="btn" type="submit" name="op" value="save">Save version</button><button class="btn btn-primary" type="submit" name="op" value="final">Finalize section</button></div>
          </form>
          ${d.versions.length > 1 ? `<details class="versions"><summary>Version history (${d.versions.length})</summary><ol>${d.versions.map((v) => `<li><span class="v">v${v.v}</span> ${actorBadge("student")} <time datetime="${v.at}">${fmtDate(v.at)}</time>${v.note ? ` <span class="badge b-open">${esc(v.note)}</span>` : ""}<p class="prose">${esc(v.text)}</p></li>`).join("")}</ol></details>` : ""}
        </div>
        <aside class="write-side" aria-label="Section plan and evidence">
          <h2>Section plan</h2>
          <p><strong>Function:</strong> ${esc(sec.function)}</p>
          <h3>Findings</h3><ul class="ev-list">${sec.findingIds.map(evidenceChip).join("") || "<li class='hint'>None linked</li>"}</ul>
          <h3>Evidence</h3><ul class="ev-list">${evIds.map(evidenceChip).join("") || "<li class='hint'>None linked</li>"}</ul>
          <h3>Citations</h3><ul class="plain">${cites.map((b) => `<li><cite>${esc(b.fields.author ? b.fields.author.split(",")[0] : "Unknown creator")}, ${esc(b.fields.title)}</cite>${b.fields.pages ? `, ${esc(b.fields.pages)}` : ""} ${b.issues.length ? statusBadge("flagged", "Check") : ""}</li>`).join("") || "<li class='hint'>None</li>"}</ul>
        </aside>
      </div>`;
  },
  actions: {
    "open-comments": () => { document.querySelector("#tab-ins")?.click(); document.body.classList.add("drawer-open"); },
  },
  submits: {
    "save-draft": (d, form, ctx) => {
      const draft = store.draft(form.dataset.id);
      const op = d.op || "save";
      if (d.text !== store.current(draft).text) store.addVersion(draft, { text: d.text, note: null });
      draft.status = op === "final" ? "finalized" : "in-progress";
      dlg.say(`H:${draft.id}`, "system", op === "final" ? `${draft.id} finalized (v${store.current(draft).v}).` : `${draft.id} saved as v${store.current(draft).v}.`);
      ctx.rerender();
    },
  },
};

// ---------------------------------------------------------------------------
const I_TABS = [["i1", "I1 Substantive"], ["i2", "I2 Length"], ["i3", "I3 Language"], ["i4", "I4 Bibliography"]];
const i = {
  stage: "I", owns: ["B"],
  title: ({ route }) => `I · Editing (${(route.sub || "i1").toUpperCase()})`,
  thread: ({ route }) => `I:${route.sub || "i1"}`,
  script: () => "I", mode: () => "editor",
  opening: ({ s, route }) => {
    const k = (route.sub || "i1").toUpperCase();
    return dlg.fill(S().I[k], { actual: totalWords(s), target: s.assignment.wordLimit });
  },
  anchors: ({ s }) => s.drafts.map((d) => d.id),
  drawerActions: (ctx) => {
    const k = ctx.route.sub || "i1"; const key = `I:${k}`; const s = ctx.s;
    if (k === "i1") return [{ id: "f", label: "Feedback on argument and structure", run: () => dlg.say(key, "ai", S().I.I1feedback, "reviewer") }];
    if (k === "i2") return [{ id: "f", label: "Identify places to shorten", run: () => {
      const over = totalWords(s) - s.assignment.wordLimit;
      dlg.say(key, "ai", over > 0 ? dlg.fill(S().I.I2over, { excess: over }) : dlg.fill(S().I.I2under, { spare: -over }), "editor");
    } }];
    if (k === "i3") return [{ id: "f", label: "Show language suggestions", run: () => dlg.say(key, "ai", "Suggestions are listed beside your original wording. Accept, reject or modify each one.", "editor") }];
    return [{ id: "f", label: "Check citations", run: () => dlg.say(key, "ai", "I compared your citations with your source records. Issues are listed per entry. I did not fill any missing field.", "editor") }];
  },
  render: (ctx) => {
    const k = ctx.route.sub || "i1";
    const body = { i1, i2, i3, i4 }[k](ctx);
    return `${stageHead("I", "Editing and bibliography", "Editing is a learning activity: you decide how to improve the text. Each substage supports feedback, discussion, revision and finalization.")}
      <h1>Editing</h1>
      <nav class="subtabs" aria-label="Editing substages"><ul>${I_TABS.map(([key, l]) => `<li><a href="#/i/${key}" ${k === key ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}</ul></nav>
      ${body}
      <div class="btn-row art-foot"><button class="btn btn-primary" data-action="export">Export essay (demo .doc)</button><span class="hint">Includes word count and open warnings. Export does not send a grade or any data to the course.</span></div>`;
  },
  actions: {
    "es-accept": (el, ctx) => applySuggestion(ctx, el.dataset.id, "accepted"),
    "es-reject": (el, ctx) => { const es = ctx.s.editSuggestions.find((x) => x.id === el.dataset.id); es.status = "rejected"; store.persist(); ctx.rerender(); },
    "fill-missing": (el, ctx) => {
      dlg.say("I:i4", "student", "Can you fill in the missing fields?");
      dlg.say("I:i4", "ai", "I won’t supply bibliographic details I have not verified. Open the catalog record you consulted and copy the creator, holding institution and identifier from it.", "editor", { boundary: "invent" });
      document.body.classList.add("drawer-open"); ctx.rerender();
    },
  },
  submits: {
    "es-modify": (data, form, ctx) => applySuggestion(ctx, form.dataset.id, "modified", data.text),
  },
};

function applySuggestion(ctx, id, status, text) {
  const es = ctx.s.editSuggestions.find((x) => x.id === id);
  const d = store.draft(es.sectionId);
  const cur = store.current(d).text;
  const replacement = status === "modified" ? text : es.suggested;
  if (!cur.includes(es.original)) { es.status = "stale"; store.persist(); ctx.rerender(); return; }
  store.addVersion(d, { text: cur.replace(es.original, replacement), note: status === "modified" ? `Student modified suggestion ${es.id}` : `Student accepted suggestion ${es.id}` });
  es.status = status; es.result = replacement; es.version = store.current(d).v; es.at = store.current(d).at;
  store.persist(); ctx.rerender();
}

function i1({ s }) {
  return `<p>Read your essay as a whole. Issues are identified by location; the essay is not rewritten.</p>
    <ol class="essay-read">${s.outline.sections.map((x) => `<li><h2 class="h-sm">${x.id} ${esc(x.title)}</h2><p class="prose">${esc(store.current(store.draft(x.id)).text)}</p></li>`).join("")}</ol>`;
}

function i2({ s }) {
  const total = totalWords(s); const lim = s.assignment.wordLimit;
  return `<p class="wc-big"><span>${total}</span> words in your draft; the requirement is ${lim} maximum. ${total > lim ? statusBadge("flagged", `${total - lim} over`) : statusBadge("done", `${lim - total} under`)}</p>
    <p class="hint">Counted by a deterministic word counter, not by the AI.</p>
    <table><caption>Words by section</caption><thead><tr><th scope="col">Section</th><th scope="col">Planned</th><th scope="col">Written</th></tr></thead>
    <tbody>${s.outline.sections.map((x) => { const n = store.wordCount(store.current(store.draft(x.id)).text); return `<tr><th scope="row">${x.id} ${esc(x.title)}</th><td>${x.budget}</td><td>${n} ${n > x.budget ? statusBadge("flagged", "Over") : ""}</td></tr>`; }).join("")}</tbody></table>
    <p class="hint">Removable detail, duplication and indispensable argument are distinguished in the tutor’s review. You choose and rewrite.</p>`;
}

function i3({ s }) {
  return `<p>Local suggestions on your own wording. Accept, reject or modify each change; each accepted change creates a new version of your section.</p>
    <ul class="suggestions">${s.editSuggestions.map((es) => `<li class="sugg" id="es-${es.id}">
      <div class="sugg-meta"><span class="q-id">${es.id}</span> in ${es.sectionId} ${actorBadge("ai", "editor")} ${es.status === "pending" ? statusBadge("pending", "Awaiting your decision") : es.status === "stale" ? statusBadge("open", "Text changed; suggestion no longer applies") : statusBadge(es.status)}</div>
      <div class="sugg-grid">
        <div><h3 class="h-sm">Your wording</h3><p class="prose">${esc(es.original)}</p></div>
        <div><h3 class="h-sm">Suggestion</h3><p class="prose">${esc(es.status === "modified" ? es.result : es.suggested)}</p><p class="hint">${esc(es.reason)}</p></div>
      </div>
      ${es.status === "pending" ? `<div class="btn-row"><button class="btn btn-primary" data-action="es-accept" data-id="${es.id}">Accept<span class="visually-hidden"> ${es.id}</span></button><button class="btn" data-action="es-reject" data-id="${es.id}">Reject<span class="visually-hidden"> ${es.id}</span></button></div>
        <details><summary>Modify</summary><form data-action="es-modify" data-id="${es.id}"><label for="mod-${es.id}">Your version</label><textarea id="mod-${es.id}" name="text" rows="2" class="prose-input">${esc(es.original)}</textarea><button class="btn" type="submit">Apply my version</button></form></details>` : ""}
    </li>`).join("")}</ul>`;
}

function i4({ s }) {
  return `<p>Citations are built from verified or student-provided metadata. Missing details are flagged, never filled in.</p>
    <div class="table-wrap" tabindex="0"><table><caption>Bibliography check (${esc(s.assignment.citationStyle)})</caption>
      <thead><tr><th scope="col">Entry</th><th scope="col">Source record</th><th scope="col">Use</th><th scope="col">Issues</th></tr></thead>
      <tbody>${s.bibliography.map(store.bibEntry).map((b) => { const m = store.material(b.materialId); return `<tr>
        <td>${b.fields.author ? esc(b.fields.author) + ". " : '<span class="badge b-warn">' + icon("alert") + "Creator missing</span> "}<cite>${esc(b.fields.title)}</cite>${b.fields.container ? ". In " + esc(b.fields.container) : ""}${b.fields.pages ? ", " + esc(b.fields.pages) : ""}${b.fields.place ? ". " + esc(b.fields.place) : ""}${b.fields.publisher ? ": " + esc(b.fields.publisher) : ""}${b.fields.year ? ", " + esc(b.fields.year) : ""}.</td>
        <td><a href="#/repository/materials/${m.id}">${m.id}</a> ${m.verification ? statusBadge(m.verification.decision) : statusBadge(m.access.status)}</td>
        <td>${b.cited ? "Cited" : "Consulted, not cited"}</td>
        <td>${b.issues.length ? `<ul class="plain">${b.issues.map((x) => `<li>${statusBadge("flagged", "Check")} ${esc(x)}</li>`).join("")}</ul>` : statusBadge("done", "No issues")}</td></tr>`; }).join("")}</tbody></table></div>
    <button class="btn" data-action="fill-missing">Ask AI to fill in missing fields</button>`;
}

export const VIEWS = { g, h, i };
