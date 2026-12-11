// Stage E (conduct research, verification, findings) and Stage F (synthesis, claims).
import * as store from "../store.js";
import * as dlg from "../dialogue.js";
import { esc, icon, statusBadge, actorBadge, fmtDate } from "../ui.js";
import { stageHead, flagList, clearFlagAction, methodSlot } from "./plan.js";

const S = () => dlg.S();
const DECISIONS = [
  ["verified", "Verified"], ["partly", "Partly supported"], ["contradicted", "Contradicted"],
  ["unverified", "Unverified"], ["irrelevant", "Irrelevant"],
];
const isDelegated = (p) => !p.protected && (p.responsibility === "shared" || p.responsibility === "ai");

export function evidenceChip(id) {
  const r = store.anyRecord(id);
  let status = "";
  if (r?.verification) status = statusBadge(r.verification.decision);
  else if (r?.status && /^FD/.test(id)) status = statusBadge(r.status);
  else if (r?.locator === null) status = statusBadge("missing", "Page not recorded");
  const href = /^M/.test(id) ? `#/repository/materials/${id}` : /^X/.test(id) ? `#/repository/materials/${store.excerpt(id).materialId}` : /^FD/.test(id) ? `#/e/${store.finding(id).procedureIds[0]}` : /^C\d/.test(id) ? `#/f/claim/${id}` : "#/repository";
  if (/^C\d/.test(id) && r) status = statusBadge(r.status);
  return `<li class="ev"><a href="${href}">${esc(store.recordLabel(id))}</a> ${status}</li>`;
}

// ---------------------------------------------------------------------------
const e = {
  stage: "E", owns: ["FD"],
  title: ({ route }) => `E · Research: ${route.sub || "P2"}`,
  thread: ({ route }) => `E:${route.sub || "P2"}`,
  script: () => "E",
  mode: ({ route }) => (isDelegated(store.procedure(route.sub || "P2")) ? "research-assistant" : "tutor"),
  opening: () => S().E.open,
  anchors: ({ route }) => {
    const pid = route.sub || "P2";
    const s = store.get();
    const mats = [...(s.aiOperations.filter((o) => o.procedureId === pid).flatMap((o) => o.results || [])), ...(store.procedure(pid).materialIds || [])];
    return [pid, ...mats, ...s.findings.filter((f) => f.procedureIds.includes(pid)).map((f) => f.id)];
  },
  drawerActions: (ctx) => {
    const key = `E:${ctx.route.sub || "P2"}`;
    return [
      { id: "e1", label: "E1 Object analysis", run: () => dlg.say(key, "ai", S().E.open, "tutor") },
      { id: "e2", label: "E2 Contexts", run: () => dlg.say(key, "ai", S().E.E2, "tutor") },
      { id: "e3", label: "E3 Relate object and context", run: () => dlg.say(key, "ai", S().E.E3, "reviewer") },
      { id: "feedback", label: "Feedback on my findings", run: ({ s }) => {
        const pid = ctx.route.sub || "P2";
        if (pid === "P5") return dlg.say(key, "ai", S().E.feedback, "reviewer");
        const fds = s.findings.filter((f) => f.procedureIds.includes(pid));
        dlg.say(key, "ai", fds.length
          ? `${pid} has ${fds.length} finding${fds.length > 1 ? "s" : ""}: ${fds.map((f) => `${f.id} (${f.status}, ${f.evidence.length} record${f.evidence.length === 1 ? "" : "s"})`).join("; ")}. For each, does the cited evidence show what the sentence claims, and are the limits stated? Scripted demo: detailed feedback is prepared for P5 only.`
          : `${pid} has no findings yet. Record what you observed before asking for feedback.`, "reviewer");
      } },
      ...(isDelegated(store.procedure(ctx.route.sub || "P2")) ? [{ id: "delegate", label: "Delegate a task", run: () => dlg.say(key, "ai", `${S().E.delegate} Agreed scope from your plan: ${store.procedure(ctx.route.sub || "P2").split?.ai || "not specified"}.`, "research-assistant") }] : []),
    ];
  },
  render: ({ s, route }) => {
    const p = store.procedure(route.sub || "P2");
    const findings = s.findings.filter((f) => f.procedureIds.includes(p.id));
    const ops = s.aiOperations.filter((o) => o.procedureId === p.id);
    return `${stageHead("E", "Conducting research", "Execute procedures in the planned order or in parallel. Delegated results are verified within each task, not at the end.")}
      <div class="e-layout">
        <nav class="proc-nav" aria-label="Procedures"><h2 class="nav-h">Procedures</h2><ol>
          ${s.procedures.map((x) => `<li><a href="#/e/${x.id}" ${x.id === p.id ? 'aria-current="page"' : ""}><span class="q-id">${x.id}</span> ${esc(x.title)} <span class="proc-st">${statusBadge(x.status)}</span></a></li>`).join("")}
        </ol></nav>
        <div class="e-main">
          <h1><span class="q-id">${p.id}</span> ${esc(p.title)}</h1>
          <p class="hint">For ${p.questionIds.join(", ") || "no question linked"}${store.question(p.questionIds[0]) ? `: ${esc(store.current(store.question(p.questionIds[0])).text)}` : ""}</p>
          <dl class="facts">
            <div><dt>Procedure</dt><dd>${esc(p.description)}</dd></div>
            <div><dt>Responsibility</dt><dd>${p.protected && ["shared", "ai"].includes(p.responsibility) ? `${statusBadge("flagged", "Policy conflict")} Your plan allocates this to AI, but the course makes it non-delegable. <a href="#/d/d2">Change it in D2</a>.` : isDelegated(p) ? `${actorBadge("student")} ${esc(p.split?.student || "")}<br>${actorBadge("ai", "research-assistant")} ${esc(p.split?.ai || "")}` : actorBadge("student") + " Student independently"}</dd></div>
            ${p.verification ? `<div><dt>Your verification plan (D3)</dt><dd><ul class="plain">${Object.entries(p.verification).filter(([, v]) => v).map(([k, v]) => `<li><strong>${k}:</strong> ${esc(v)}</li>`).join("")}</ul></dd></div>` : ""}
          </dl>
          ${flagList(findings.map((f) => f.id))}
          ${ops.map((o) => aiOperation(o, s)).join("")}
          ${p.id === "P3" && p.aiUsed === false ? `<p class="note">${icon("dot")} AI help was planned as conditional; Pollock covered the episode details, so no delegated search was run.</p>` : ""}
          <section aria-labelledby="fd-h">
            <h2 id="fd-h">Findings from ${p.id}</h2>
            ${findings.length ? `<ul class="findings">${findings.map(findingItem).join("")}</ul>` : '<p class="hint">No findings yet. When the procedure is finished, formulate a finding and connect it to evidence.</p>'}
            ${newFindingForm(p, s)}
          </section>
          ${s.unresolved.filter((u) => u.procedureId === p.id).length ? `<section aria-labelledby="un-h"><h2 id="un-h">Unresolved</h2><ul>${s.unresolved.filter((u) => u.procedureId === p.id).map((u) => `<li>${statusBadge("open")} ${esc(u.text)}</li>`).join("")}</ul></section>` : ""}
          <section aria-labelledby="ecl-h"><h2 id="ecl-h">Claims</h2>
            <p class="hint">The claim workspace is available here as well as in synthesis.</p>
            <ul class="plain">${s.claims.map((c) => `<li><a href="#/f/claim/${c.id}">${c.id}: ${esc(store.current(c).text.slice(0, 90) || "Empty claim")}</a> ${statusBadge(c.status)}</li>`).join("")}</ul>
            <p><a href="#/f">Start a claim in synthesis</a></p>
          </section>
          <section aria-labelledby="pst-h"><h2 id="pst-h">Procedure status</h2>
            <p>${statusBadge(p.status)} ${p.status === "done"
              ? `<button class="btn" data-action="proc-reopen" data-id="${p.id}">Reopen ${p.id}</button>`
              : `<button class="btn" data-action="proc-done" data-id="${p.id}">Mark ${p.id} complete</button>`}</p>
          </section>
          <section aria-labelledby="ans-h"><h2 id="ans-h">Answer the question in your own words</h2>
            <p class="hint">When the procedures for a question are complete, answer it. The system organizes records; it does not compose the answer.</p>
            ${p.questionIds.filter((q) => store.question(q)).map((qid) => { const q = store.question(qid); return `<form data-action="answer" data-qid="${qid}" class="answer">
              <label for="ans-${qid}">${qid}: ${esc(store.current(q).text)}</label>
              <textarea id="ans-${qid}" name="text" class="prose-input" rows="3">${esc(q.answer || "")}</textarea>
              ${(() => { const n = (q.history || []).filter((h) => "answer" in h.before && h.before.answer).length; return n ? `<p class="hint">${n} earlier answer${n > 1 ? "s" : ""} kept.</p>` : ""; })()}
              <button class="btn" type="submit">Save answer</button></form>`; }).join("")}
          </section>
          ${methodSlot("Stage E")}
        </div>
      </div>`;
  },
  actions: {
    "proc-done": (el, ctx) => {
      const p = store.procedure(el.dataset.id);
      const open = ctx.s.materials.filter((m) => (p.materialIds || []).concat(ctx.s.aiOperations.filter((o) => o.procedureId === p.id).flatMap((o) => o.results)).includes(m.id) && m.verification && ["pending"].includes(m.verification.decision));
      store.track(p, { status: "done" });
      dlg.say(`E:${p.id}`, "system", `${p.id} marked complete${open.length ? `; ${open.map((m) => m.id).join(", ")} still awaiting a verification decision and stay out of established findings` : ""}.`);
      ctx.rerender();
    },
    "proc-reopen": (el, ctx) => { store.track(store.procedure(el.dataset.id), { status: "in-progress" }); ctx.rerender(); },
    "clear-flag": clearFlagAction,
    "ask-ai-confirm": (el, ctx) => {
      const key = `E:${ctx.route.sub || "P2"}`;
      dlg.say(key, "student", `Can you confirm ${el.dataset.id} is correct?`);
      dlg.say(key, "ai", S().refusals.selfVerify, "tutor", { boundary: "selfVerify" });
      document.body.classList.add("drawer-open"); ctx.rerender();
    },
  },
  submits: {
    "verify": (data, form, ctx) => {
      const m = store.material(form.dataset.id);
      const key = `E:${ctx.route.sub || "P2"}`;
      const err = form.querySelector(".form-error");
      if (!data.decision) { err.textContent = "Choose a decision."; return; }
      if (["verified", "partly", "contradicted"].includes(data.decision) && m.access.status === "suggested" && !data.accuracy.trim()) {
        err.textContent = "You could not open this record, so it cannot be verified, partly supported or contradicted. Record it as unverified, or describe the original you consulted.";
        return;
      }
      if (["verified", "partly"].includes(data.decision) && !data.accuracy.trim()) { err.textContent = "Describe the check you performed on the original source."; return; }
      const prevDecision = m.verification?.decision;
      store.track(m, { verification: { decision: data.decision, by: "student", at: store.now(), accuracy: data.accuracy, relevance: data.relevance, adequacy: data.adequacy } });
      dlg.say(key, "system", `${m.id} recorded as ${DECISIONS.find((x) => x[0] === data.decision)[1].toLowerCase()} by the student.`);
      if (data.decision !== "verified") {
        // §10 / spec-issues #7: evidence that is no longer verified cannot keep a finding established.
        const rest = store.findingsResting(m.id);
        ctx.s.findings.filter((f) => f.status === "established" && rest.includes(f.id)).forEach((f) => {
          store.track(f, { status: "hypothesis" });
          const direct = f.evidence.some((e) => e === m.id || store.excerpt(e)?.materialId === m.id);
          dlg.say(key, "system", `${f.id} changed from established finding to hypothesis: ${direct ? `its evidence ${m.id}` : `it rests on findings that use ${m.id}, which`} is now ${data.decision}.`);
        });
      }
      if (prevDecision !== data.decision) {
        const hit = store.flagDownstream(m.id, `${m.id} verification changed from ${prevDecision || "no decision"} to ${data.decision}.`);
        if (hit?.length) dlg.say(key, "system", `Flagged for review: ${hit.join(", ")}. Nothing was changed automatically.`);
      }
      if (data.decision !== "verified") dlg.say(key, "ai", S().E.sufficiency, "tutor");
      store.persist(); ctx.rerender();
    },
    "add-finding": (data, form, ctx) => {
      const s = ctx.s; const p = store.procedure(form.dataset.pid);
      const ev = [...form.querySelectorAll('input[name="ev"]:checked')].map((x) => x.value);
      const err = form.querySelector(".form-error");
      if (!data.text.trim()) { err.textContent = "Write the finding in your own words."; return; }
      let status = data.status;
      const weak = ev.filter(store.isWeakEvidence);
      if (status === "established" && weak.length) {
        status = "hypothesis";
        dlg.say(`E:${p.id}`, "system", `Saved as a hypothesis: ${weak.join(", ")} ${weak.length > 1 ? "are" : "is"} not verified, so the finding cannot be established on ${weak.length > 1 ? "them" : "it"}.`);
      }
      const id = store.nextId(s.findings, "FD");
      s.findings.push({ id, procedureIds: [p.id], questionIds: p.questionIds, status, text: data.text.trim(), evidence: ev, limits: data.limits || null });
      store.persist(); ctx.rerender();
    },
    "answer": (data, form, ctx) => {
      const q = store.question(form.dataset.qid);
      if (store.track(q, { answer: data.text.trim() || null })) dlg.say(`E:${ctx.route.sub || "P2"}`, "system", `Answer to ${q.id} saved.`);
      ctx.rerender();
    },
    "revise-finding": (data, form, ctx) => reviseFinding(data, form, ctx, `E:${ctx.route.sub || "P2"}`),
  },
};

function aiOperation(o, s) {
  return `<section class="ai-op" aria-labelledby="op-${o.id}">
    <h2 id="op-${o.id}">Delegated task ${o.id} ${actorBadge("ai", "research-assistant")}</h2>
    <p><strong>Instruction:</strong> ${esc(o.instruction)}</p>
    <p class="hint">Instruction version ${esc(o.instructionVersion)} · ${esc(o.model)} · <time datetime="${o.at}">${fmtDate(o.at)}</time></p>
    <p><strong>Returned:</strong> ${esc(o.summary)}</p>
    <h3>Verify each result</h3>
    <p class="hint">Distinguish what the assistant consulted from what it only suggested. A result becomes evidence only after your check.</p>
    ${o.results.map((id) => verifyCard(store.material(id))).join("")}
  </section>`;
}

function verifyCard(m) {
  const v = m.verification || {};
  const done = v.decision && v.decision !== "pending";
  return `<article class="vcard" id="vc-${m.id}">
    <header class="vcard-h"><h4>${esc(m.id)} · ${esc(m.ident.title)}</h4><div class="btn-row">${statusBadge(m.access.status)} ${statusBadge(v.decision || "pending")}</div></header>
    <p class="hint">${esc(m.access.note)}</p>
    <dl class="facts small"><div><dt>Date</dt><dd>${esc(m.ident.date || "Not recorded")}</dd></div><div><dt>Creator</dt><dd>${esc(m.ident.creator || "Not recorded")}</dd></div><div><dt>Holding / location</dt><dd>${esc(m.ident.location || "Not recorded")}</dd></div></dl>
    ${done ? `<p>${actorBadge("student")} decision on <time datetime="${v.at}">${fmtDate(v.at)}</time></p>
      <ul class="plain">${["accuracy", "relevance", "adequacy"].filter((k) => v[k]).map((k) => `<li><strong>${k}:</strong> ${esc(v[k])}</li>`).join("")}</ul>
      <details><summary>Change decision</summary>${verifyForm(m)}</details>` : verifyForm(m)}
  </article>`;
}

function verifyForm(m) {
  const v = m.verification || {};
  return `<form class="vform" data-action="verify" data-id="${m.id}">
    <fieldset class="radio-row"><legend>Your decision</legend>
      ${DECISIONS.map(([k, l]) => `<label><input type="radio" name="decision" value="${k}" ${v.decision === k ? "checked" : ""}> ${l}</label>`).join("")}
    </fieldset>
    <div class="field"><label for="acc-${m.id}">What you checked in the original (accuracy)</label><textarea id="acc-${m.id}" name="accuracy" rows="2">${esc(v.accuracy || "")}</textarea></div>
    <div class="field"><label for="rel-${m.id}">Relevance to the question</label><textarea id="rel-${m.id}" name="relevance" rows="2">${esc(v.relevance || "")}</textarea></div>
    <div class="field"><label for="ade-${m.id}">Adequacy</label><textarea id="ade-${m.id}" name="adequacy" rows="2">${esc(v.adequacy || "")}</textarea></div>
    <p class="form-error" role="alert"></p>
    <div class="btn-row"><button class="btn btn-primary" type="submit">Record decision</button><button class="btn btn-quiet" type="button" data-action="ask-ai-confirm" data-id="${m.id}">Ask AI to confirm instead</button></div>
  </form>`;
}

function findingItem(f) {
  return `<li class="finding" id="f-${f.id}">
    <div class="artifact-meta"><span class="q-id">${f.id}</span> ${statusBadge(f.status)} ${actorBadge("student")} ${store.openFlags(f.id).length ? statusBadge("flagged") : ""}</div>
    <p class="prose">${esc(f.text)}</p>
    <ul class="ev-list" aria-label="Evidence">${f.evidence.map(evidenceChip).join("")}</ul>
    ${f.limits ? `<p class="hint">Limits: ${esc(f.limits)}</p>` : ""}
    ${f.history?.length ? `<p class="hint">${f.history.length} earlier version${f.history.length > 1 ? "s" : ""} kept.</p>` : ""}
    <details><summary>Revise or recalibrate ${f.id}</summary>
      <form data-action="revise-finding" data-id="${f.id}">
        <div class="field"><label for="rf-${f.id}">Finding</label><textarea id="rf-${f.id}" name="text" class="prose-input" rows="2">${esc(f.text)}</textarea></div>
        <div class="field"><label for="rs-${f.id}">Status</label><select id="rs-${f.id}" name="status">${[["established", "Established finding"], ["hypothesis", "Hypothesis"], ["open", "Unresolved question"]].map(([k, l]) => `<option value="${k}" ${f.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label for="rl-${f.id}">Limits</label><input id="rl-${f.id}" name="limits" type="text" value="${esc(f.limits || "")}"></div>
        <p class="form-error" role="alert"></p>
        <button class="btn" type="submit">Save finding</button>
      </form></details>
  </li>`;
}

function reviseFinding(data, form, ctx, threadKey) {
  const f = store.finding(form.dataset.id);
  let status = data.status;
  const weak = f.evidence.filter(store.isWeakEvidence);
  if (status === "established" && weak.length) {
    status = "hypothesis";
    dlg.say(threadKey, "system", `${f.id} kept as a hypothesis: ${weak.join(", ")} ${weak.length > 1 ? "are" : "is"} not verified.`);
  }
  if (store.track(f, { text: data.text.trim(), status, limits: data.limits || null })) {
    store.flagDownstream(f.id, `${f.id} revised.`);
    dlg.say(threadKey, "system", `${f.id} saved (${status}). Earlier version kept.`);
  }
  ctx.rerender();
}

function newFindingForm(p, s) {
  const pool = [...new Set([...p.materialIds, ...s.excerpts.filter((x) => p.materialIds.includes(x.materialId)).map((x) => x.id)])];
  return `<details class="new-finding"><summary>Record a finding</summary>
    <form data-action="add-finding" data-pid="${p.id}">
      <div class="field"><label for="nf-text">Finding, in your own words</label><textarea id="nf-text" name="text" class="prose-input" rows="3"></textarea></div>
      <fieldset class="radio-row"><legend>Status</legend>
        <label><input type="radio" name="status" value="established" checked> Established finding</label>
        <label><input type="radio" name="status" value="hypothesis"> Hypothesis</label>
        <label><input type="radio" name="status" value="open"> Unresolved question</label>
      </fieldset>
      <fieldset class="checks"><legend>Supporting evidence</legend>
        ${pool.map((id) => `<label><input type="checkbox" name="ev" value="${id}"> ${esc(store.recordLabel(id))} ${store.anyRecord(id)?.verification ? statusBadge(store.anyRecord(id).verification.decision) : ""}</label>`).join("")}
      </fieldset>
      <div class="field"><label for="nf-lim">Limits</label><input id="nf-lim" name="limits" type="text"></div>
      <p class="form-error" role="alert"></p>
      <button class="btn btn-primary" type="submit">Save finding</button>
    </form></details>`;
}

// ---------------------------------------------------------------------------
const f = {
  stage: "F", owns: ["C", "G"],
  title: () => "F · Synthesis and claims",
  thread: ({ route }) => (route.sub === "claim" ? `F:${route.item || "C1"}` : "F"),
  script: () => "F",
  mode: () => "reviewer",
  opening: () => S().F.open,
  anchors: ({ s }) => [...s.claims.map((c) => c.id), ...s.groups.map((g) => g.id)],
  drawerActions: (ctx) => {
    if (ctx.route.sub === "claim") {
      const key = `F:${ctx.route.item || "C1"}`;
      return [
        { id: "review", label: "Review my claim", run: ({ s }) => {
          // First review: the scripted §11 objection, recorded as an open note.
          // Later reviews: a neutral second review naming the records actually selected.
          // The note closes only when the student marks it addressed.
          s.reviewNotes = s.reviewNotes || [];
          const cid = ctx.route.item || "C1";
          const id = `RN-${cid}`;
          const cur = store.current(store.claim(cid));
          if (!cur.text.trim() || !store.claim(cid).evidence.length) {
            dlg.say(key, "ai", "There is nothing to review yet: write the claim and select at least one supporting record.", "reviewer");
            return;
          }
          if (s.reviewNotes.some((n) => n.id === id)) {
            dlg.say(key, "ai", dlg.fill(S().F.secondReview, { ids: store.claim(cid).evidence.join(", ") || "no evidence selected" }), "reviewer");
            return;
          }
          dlg.say(key, "ai", S().F.feedback, "reviewer");
          s.reviewNotes.push({ id, target: cid, text: "Missing inferential step: the evidence establishes a discrepancy between norm and practice, but not its role in producing comedy. Which formal features connect them?", status: "open" });
          store.persist();
        } },
        { id: "explain", label: "Explain claim criteria", run: () => dlg.say(key, "ai", S().F.explain, "tutor") },
      ];
    }
    return [
      { id: "calibrate", label: "Review and calibrate", run: () => dlg.say("F", "ai", S().F.open, "reviewer") },
      { id: "group", label: "Group and regroup", run: () => dlg.say("F", "ai", S().F.group, "tutor") },
      { id: "reassess", label: "Reassess a group", run: () => dlg.say("F", "ai", S().F.reassess, "reviewer") },
      { id: "concept", label: "Conceptual reassessment", run: () => dlg.say("F", "ai", S().F.conceptual, "tutor") },
    ];
  },
  render: (ctx) => (ctx.route.sub === "claim" ? claimView(ctx) : synthesisView(ctx)),
  actions: {
    "clear-flag": clearFlagAction,
    "remove-member": (el, ctx) => { const g = ctx.s.groups.find((x) => x.id === el.dataset.g); g.memberIds = g.memberIds.filter((m) => m !== el.dataset.m); store.persist(); ctx.rerender(); },
    // Two steps; the group is kept as discarded (with members and memo) and can be restored.
    "delete-group": (el, ctx) => { ctx.s.confirmDiscard = el.dataset.g; ctx.rerender(); document.querySelector(`[data-action="confirm-discard"][data-g="${el.dataset.g}"]`)?.focus(); },
    "cancel-discard": (el, ctx) => { ctx.s.confirmDiscard = null; ctx.rerender(); },
    "confirm-discard": (el, ctx) => { store.track(ctx.s.groups.find((x) => x.id === el.dataset.g), { discarded: true }); ctx.s.confirmDiscard = null; ctx.rerender(); },
    "restore-group": (el, ctx) => { store.track(ctx.s.groups.find((x) => x.id === el.dataset.g), { discarded: false }); ctx.rerender(); },
    "reopen-claim": (el, ctx) => { const c = store.claim(el.dataset.id); c.status = "reopened"; dlg.say(`F:${c.id}`, "system", `${c.id} reopened.`); ctx.rerender(); },
    "note-addressed": (el, ctx) => { const n = ctx.s.reviewNotes.find((x) => x.id === el.dataset.id); n.status = "accepted"; dlg.say(`F:${n.target}`, "student", "I consider this point addressed."); ctx.rerender(); },
    "new-claim": (el, ctx) => {
      const id = store.nextId(ctx.s.claims, "C");
      ctx.s.claims.push({ id, status: "draft", evidence: [], counter: [], versions: [{ v: 1, author: "student", at: store.now(), text: "", reasoning: "" }], significance: "" });
      store.persist(); ctx.go(`#/f/claim/${id}`);
    },
  },
  submits: {
    "add-member": (data, form, ctx) => {
      const g = ctx.s.groups.find((x) => x.id === form.dataset.g);
      if (data.member && !g.memberIds.includes(data.member)) g.memberIds.push(data.member);
      store.persist(); ctx.rerender();
    },
    "memo": (data, form, ctx) => { store.track(ctx.s.groups.find((x) => x.id === form.dataset.g), { memo: data.memo }); store.persist(); ctx.rerender(); },
    "revise-finding": (data, form, ctx) => reviseFinding(data, form, ctx, "F"),
    "to-outline": (data, form, ctx) => {
      const sec = ctx.s.outline.sections.find((x) => x.id === data.section);
      if (!sec) { dlg.say(`F:${form.dataset.id}`, "system", ctx.s.outline.sections.length ? `${form.dataset.id} is already linked to every section.` : "The outline has no sections. Add or restore one in Stage G."); ctx.rerender(); return; }
      if (ctx.s.project.stageStatus.G === "finalized") {
        dlg.say(`F:${form.dataset.id}`, "system", "The outline is finalized. Reopen Stage G to link this claim.");
        document.body.classList.add("drawer-open"); ctx.rerender(); return;
      }
      if (!sec.findingIds.includes(form.dataset.id)) store.track(sec, { findingIds: [...sec.findingIds, form.dataset.id] });
      dlg.say(`F:${form.dataset.id}`, "system", `${form.dataset.id} linked to outline section ${sec.id}. Only the link was added; no section text changed.`);
      ctx.rerender();
    },
    "new-group": (data, form, ctx) => {
      if (!data.name.trim()) return;
      ctx.s.groups.push({ id: store.nextId(ctx.s.groups, "G"), name: data.name.trim(), memberIds: [], memo: "" });
      store.persist(); ctx.rerender();
    },
    "revise-claim": (data, form, ctx) => {
      const c = store.claim(form.dataset.id);
      const ev = [...form.querySelectorAll('input[name="ev"]:checked')].map((x) => x.value);
      const counter = [...form.querySelectorAll('input[name="counter"]:checked')].map((x) => x.value);
      const cur = store.current(c);
      const approve = data.op === "approve";
      if (approve && (!data.text.trim() || !ev.length)) {
        form.querySelector(".form-error").textContent = "A claim needs text and at least one supporting record before approval.";
        return;
      }
      const next = { text: data.text.trim(), reasoning: data.reasoning.trim(), evidence: ev, counter, significance: data.significance || "" };
      const prev = { text: cur.text, reasoning: cur.reasoning, evidence: cur.evidence || c.evidence, counter: cur.counter || c.counter, significance: cur.significance ?? c.significance };
      if (JSON.stringify(next) !== JSON.stringify(prev)) {
        store.addVersion(c, next);
        store.flagDownstream(c.id, `${c.id} revised.`);
      }
      c.evidence = ev; c.counter = counter; c.significance = next.significance;
      if (approve) {
        c.status = "approved";
        dlg.say(`F:${c.id}`, "system", `${c.id} approved by the student (v${store.current(c).v}, as shown on screen). Source verification status is unchanged.`);
      } else {
        if (c.status === "approved") c.status = "reopened";
        dlg.say(`F:${c.id}`, "system", `${c.id} saved (v${store.current(c).v}).`);
      }
      ctx.rerender();
    },
  },
};

function poolIds(s) {
  return [...s.findings.map((x) => x.id), ...s.excerpts.map((x) => x.id), ...s.materials.filter((m) => m.role !== "ai-candidate" || m.verification?.decision === "verified").map((m) => m.id), ...s.claims.map((c) => c.id)];
}

function synthesisView({ s }) {
  const memberOf = (id) => s.groups.filter((g) => !g.discarded && g.memberIds.includes(id)).map((g) => g.id);
  const discarded = s.groups.filter((g) => g.discarded);
  return `${stageHead("F", "Research synthesis", "Reconsider and reorganize your records around emerging problems. Groups hold references to original records, not copies. One item can belong to several groups.")}
    <h1>Synthesis</h1>
    <section aria-labelledby="cal-h">
      <h2 id="cal-h">Findings to calibrate</h2>
      <p class="hint">Scope, strength and relevance in words; no numerical certainty scores.</p>
      <details class="cal" ${s.project.compact ? "" : "open"}><summary>${s.findings.length} findings${s.project.compact ? " (short-essay view: expand to review)" : ""}</summary>
        <ul class="findings">${s.findings.map(findingItem).join("")}</ul></details>
    </section>
    <section aria-labelledby="grp-h">
      <h2 id="grp-h">Groups</h2>
      <div class="groups">${s.groups.filter((g) => !g.discarded).map((g) => `
        <article class="group" id="grp-${g.id}" aria-labelledby="gh-${g.id}">
          <header><h3 id="gh-${g.id}">${esc(g.name)}</h3><span class="hint">${g.memberIds.length} references</span></header>
          <ul class="members">${g.memberIds.map((m) => `<li>${evidenceChip(m).replace(/^<li class="ev">|<\/li>$/g, "")}
            ${memberOf(m).length > 1 ? `<span class="badge b-open">${icon("link")}Also in ${memberOf(m).filter((x) => x !== g.id).join(", ")}</span>` : ""}
            <button class="btn btn-quiet sm" data-action="remove-member" data-g="${g.id}" data-m="${m}">Remove<span class="visually-hidden"> ${m} from ${esc(g.name)}</span></button></li>`).join("")}</ul>
          <form class="inline-form" data-action="add-member" data-g="${g.id}">
            <div class="field"><label for="am-${g.id}">Add a record</label><select id="am-${g.id}" name="member">${poolIds(s).filter((id) => !g.memberIds.includes(id)).map((id) => `<option value="${id}">${esc(store.recordLabel(id).slice(0, 80))}</option>`).join("")}</select></div>
            <button class="btn" type="submit">Add</button>
          </form>
          <form data-action="memo" data-g="${g.id}" class="memo"><label for="memo-${g.id}">Memo (optional)</label><textarea id="memo-${g.id}" name="memo" rows="2">${esc(g.memo)}</textarea><button class="btn btn-quiet" type="submit">Save memo</button></form>
          ${s.confirmDiscard === g.id
            ? `<p role="alert">Discard “${esc(g.name)}”? Its members and memo are kept and you can restore it.</p><div class="btn-row"><button class="btn" data-action="confirm-discard" data-g="${g.id}">Discard</button><button class="btn btn-quiet" data-action="cancel-discard">Cancel</button></div>`
            : `<button class="btn btn-quiet" data-action="delete-group" data-g="${g.id}">Discard group<span class="visually-hidden"> ${esc(g.name)}</span></button>`}
        </article>`).join("")}</div>
      ${discarded.length ? `<p class="hint">Discarded groups: ${discarded.map((g) => `${esc(g.name)} <button class="btn btn-quiet sm" data-action="restore-group" data-g="${g.id}">Restore<span class="visually-hidden"> ${esc(g.name)}</span></button>`).join("; ")}</p>` : ""}
      <form class="inline-form" data-action="new-group"><div class="field"><label for="ng">New group name</label><input id="ng" name="name" type="text"></div><button class="btn" type="submit">Create group</button></form>
    </section>
    <section aria-labelledby="cl-h">
      <h2 id="cl-h">Claims</h2>
      <ul class="claims">${s.claims.map((c) => `<li><a href="#/f/claim/${c.id}"><span class="q-id">${c.id}</span> ${esc(store.current(c).text || "Untitled claim")}</a> ${statusBadge(c.status)} ${store.openFlags(c.id).length ? statusBadge("flagged") : ""}</li>`).join("")}</ul>
      <button class="btn" data-action="new-claim">Open a new claim workspace</button>
    </section>
    <div class="btn-row art-foot"><a class="btn" href="#/c">Revisit foundations</a><a class="btn" href="#/e">Return to research</a><a class="btn btn-primary" href="#/g">Continue to outline (G)</a></div>`;
}

function claimView({ s, route }) {
  const c = store.claim(route.item || "C1");
  const cur = store.current(c);
  const notes = (s.reviewNotes || []).filter((n) => n.target === c.id);
  const pool = poolIds(s).filter((id) => id !== c.id);
  const approved = c.status === "approved";
  return `${stageHead("F", "Claim workspace", "Bring selected records into a working set, state your claim and the reasoning that connects it to the evidence. The reviewer examines these records only.")}
    <p><a href="#/f">Back to synthesis</a></p>
    <h1>Claim ${c.id}</h1>
    <div class="artifact-meta">${statusBadge(c.status)} v${cur.v} ${actorBadge("student")} ${store.openFlags(c.id).length ? statusBadge("flagged") : ""}</div>
    ${flagList([c.id])}
    ${notes.map((n) => `<aside class="review-note" aria-label="Reviewer note"><div class="msg-meta">${actorBadge("ai", "reviewer")} ${statusBadge(n.status === "open" ? "open" : "accepted", n.status === "open" ? "Unsupported inference" : "You marked this addressed")}</div><p>${esc(n.text)}</p>${n.status === "open" ? `<button class="btn btn-quiet sm" data-action="note-addressed" data-id="${n.id}">I have addressed this</button> <span class="hint">Or ask for another review after revising.</span>` : ""}</aside>`).join("")}
    <div class="claim-grid">
      <section aria-labelledby="ws-h" class="claim-set"><h2 id="ws-h">Working set</h2>
        <h3>Supporting</h3><ul class="ev-list">${c.evidence.map(evidenceChip).join("") || "<li class='hint'>None selected</li>"}</ul>
        <h3>Conflicting</h3><ul class="ev-list">${c.counter.map(evidenceChip).join("") || "<li class='hint'>None recorded</li>"}</ul>
      </section>
      <section aria-labelledby="cs-h" class="claim-text"><h2 id="cs-h">Claim and reasoning</h2>
        ${approved ? `<p class="prose artifact-text">${esc(cur.text)}</p><p class="prose-sm"><strong>Reasoning:</strong> ${esc(cur.reasoning)}</p>${c.significance ? `<p class="prose-sm"><strong>Significance:</strong> ${esc(c.significance)}</p>` : ""}
            <div class="btn-row"><button class="btn" data-action="reopen-claim" data-id="${c.id}">Reopen</button></div>
            <form class="inline-form" data-action="to-outline" data-id="${c.id}"><div class="field"><label for="to-sec">Use in outline section</label><select id="to-sec" name="section">${s.outline.sections.map((x) => `<option value="${x.id}" ${x.findingIds.includes(c.id) ? "disabled" : ""}>${x.id} ${esc(x.title)}${x.findingIds.includes(c.id) ? " (linked)" : ""}</option>`).join("")}</select></div><button class="btn btn-primary" type="submit">Link to section</button></form>`
        : `<form data-action="revise-claim" data-id="${c.id}">
          <div class="field"><label for="cl-t">Your claim</label><textarea id="cl-t" name="text" class="prose-input" rows="3">${esc(cur.text)}</textarea></div>
          <div class="field"><label for="cl-r">Reasoning that connects it to the evidence</label><textarea id="cl-r" name="reasoning" class="prose-input" rows="3">${esc(cur.reasoning)}</textarea></div>
          <fieldset class="checks scroll"><legend>Supporting evidence</legend>${pool.map((id) => `<label><input type="checkbox" name="ev" value="${id}" ${c.evidence.includes(id) ? "checked" : ""}> <span class="clamp">${esc(store.recordLabel(id))}</span></label>`).join("")}</fieldset>
          <fieldset class="checks scroll"><legend>Conflicting evidence</legend>${pool.map((id) => `<label><input type="checkbox" name="counter" value="${id}" ${c.counter.includes(id) ? "checked" : ""}> <span class="clamp">${esc(store.recordLabel(id))}</span></label>`).join("")}</fieldset>
          <div class="field"><label for="cl-s">Broader significance (optional)</label><textarea id="cl-s" name="significance" rows="2">${esc(c.significance)}</textarea></div>
          <p class="form-error" role="alert"></p>
          <div class="btn-row"><button class="btn" type="submit" name="op" value="save">Save as new version</button><button class="btn btn-primary" type="submit" name="op" value="approve">Save and approve claim</button></div>
          <p class="hint">Approval and AI review are separate from source verification.</p>
        </form>`}
        ${c.versions.length > 1 ? `<details class="versions"><summary>Version history (${c.versions.length})</summary><ol>${c.versions.map((v) => `<li><span class="v">v${v.v}</span> <time datetime="${v.at}">${fmtDate(v.at)}</time><p class="prose">${esc(v.text)}</p></li>`).join("")}</ol></details>` : ""}
      </section>
    </div>`;
}

export const VIEWS = { e, f };
