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
const isDelegated = (p) => p.responsibility === "shared" || p.responsibility === "ai";

export function evidenceChip(id) {
  const r = store.anyRecord(id);
  let status = "";
  if (r?.verification) status = statusBadge(r.verification.decision);
  else if (r?.status && /^FD/.test(id)) status = statusBadge(r.status);
  else if (r?.locator === null) status = statusBadge("missing", "Page not recorded");
  const href = /^M/.test(id) ? `#/repository/materials/${id}` : /^X/.test(id) ? `#/repository/materials/${store.excerpt(id).materialId}` : /^FD/.test(id) ? `#/e/${store.finding(id).procedureIds[0]}` : "#/repository";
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
  anchors: ({ route }) => [route.sub || "P2", ...store.get().findings.filter((f) => f.procedureIds.includes(route.sub || "P2")).map((f) => f.id)],
  drawerActions: (ctx) => {
    const key = `E:${ctx.route.sub || "P2"}`;
    return [
      { id: "e1", label: "E1 Object analysis", run: () => dlg.say(key, "ai", S().E.open, "tutor") },
      { id: "e2", label: "E2 Contexts", run: () => dlg.say(key, "ai", S().E.E2, "tutor") },
      { id: "e3", label: "E3 Relate object and context", run: () => dlg.say(key, "ai", S().E.E3, "reviewer") },
      { id: "feedback", label: "Feedback on my findings", run: () => dlg.say(key, "ai", S().E.feedback, "reviewer") },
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
          <p class="hint">For ${p.questionIds.map((q) => `<span title="${esc(store.current(store.question(q)).text)}">${q}</span>`).join(", ")}: ${esc(store.current(store.question(p.questionIds[0])).text)}</p>
          <dl class="facts">
            <div><dt>Procedure</dt><dd>${esc(p.description)}</dd></div>
            <div><dt>Responsibility</dt><dd>${isDelegated(p) ? `${actorBadge("student")} ${esc(p.split?.student || "")}<br>${actorBadge("ai", "research-assistant")} ${esc(p.split?.ai || "")}` : actorBadge("student") + " Student independently"}</dd></div>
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
          ${methodSlot("Stage E")}
        </div>
      </div>`;
  },
  actions: {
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
      m.verification = { decision: data.decision, by: "student", at: store.now(), accuracy: data.accuracy, relevance: data.relevance, adequacy: data.adequacy };
      dlg.say(key, "system", `${m.id} recorded as ${DECISIONS.find((x) => x[0] === data.decision)[1].toLowerCase()} by the student.`);
      if (data.decision !== "verified") dlg.say(key, "ai", S().E.sufficiency, "tutor");
      store.persist(); ctx.rerender();
    },
    "add-finding": (data, form, ctx) => {
      const s = ctx.s; const p = store.procedure(form.dataset.pid);
      const ev = [...form.querySelectorAll('input[name="ev"]:checked')].map((x) => x.value);
      const err = form.querySelector(".form-error");
      if (!data.text.trim()) { err.textContent = "Write the finding in your own words."; return; }
      let status = data.status;
      const weak = ev.filter((id) => { const r = store.anyRecord(id); return r?.verification && r.verification.decision !== "verified"; });
      if (status === "established" && weak.length) {
        status = "hypothesis";
        dlg.say(`E:${p.id}`, "system", `Saved as a hypothesis: ${weak.join(", ")} ${weak.length > 1 ? "are" : "is"} not verified, so the finding cannot be established on ${weak.length > 1 ? "them" : "it"}.`);
      }
      const id = `FD${s.findings.length + 1}`;
      s.findings.push({ id, procedureIds: [p.id], questionIds: p.questionIds, status, text: data.text.trim(), evidence: ev, limits: data.limits || null });
      store.persist(); ctx.rerender();
    },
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
  </li>`;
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
          dlg.say(key, "ai", S().F.feedback, "reviewer");
          s.reviewNotes = s.reviewNotes || [];
          const id = `RN-${ctx.route.item || "C1"}`;
          if (!s.reviewNotes.some((n) => n.id === id)) s.reviewNotes.push({ id, target: ctx.route.item || "C1", text: "Missing inferential step: the evidence establishes a discrepancy between norm and practice, but not its role in producing comedy. Which formal features connect them?", status: "open" });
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
    "delete-group": (el, ctx) => { ctx.s.groups = ctx.s.groups.filter((x) => x.id !== el.dataset.g); store.persist(); ctx.rerender(); },
    "approve-claim": (el, ctx) => { const c = store.claim(el.dataset.id); c.status = "approved"; dlg.say(`F:${c.id}`, "system", `${c.id} approved by the student (v${store.current(c).v}). Source verification status is unchanged.`); ctx.rerender(); },
    "reopen-claim": (el, ctx) => { const c = store.claim(el.dataset.id); c.status = "under-review"; store.persist(); ctx.rerender(); },
    "new-claim": (el, ctx) => {
      const id = `C${ctx.s.claims.length + 1}`;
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
    "memo": (data, form, ctx) => { ctx.s.groups.find((x) => x.id === form.dataset.g).memo = data.memo; store.persist(); ctx.rerender(); },
    "new-group": (data, form, ctx) => {
      if (!data.name.trim()) return;
      ctx.s.groups.push({ id: `G${ctx.s.groups.length + 1}`, name: data.name.trim(), memberIds: [], memo: "" });
      store.persist(); ctx.rerender();
    },
    "revise-claim": (data, form, ctx) => {
      const c = store.claim(form.dataset.id);
      const ev = [...form.querySelectorAll('input[name="ev"]:checked')].map((x) => x.value);
      const counter = [...form.querySelectorAll('input[name="counter"]:checked')].map((x) => x.value);
      const cur = store.current(c);
      if (data.text.trim() !== cur.text || data.reasoning.trim() !== cur.reasoning) {
        store.addVersion(c, { text: data.text.trim(), reasoning: data.reasoning.trim() });
        store.flagDownstream(c.id, `${c.id} revised.`);
      }
      c.evidence = ev; c.counter = counter; c.significance = data.significance || "";
      if (c.status === "draft") c.status = "under-review";
      const note = (ctx.s.reviewNotes || []).find((n) => n.target === c.id && n.status === "open");
      if (note && ev.some((x) => /^X/.test(x))) { note.status = "accepted"; dlg.say(`F:${c.id}`, "ai", S().F.respond, "reviewer"); }
      store.persist(); ctx.rerender();
    },
  },
};

function poolIds(s) {
  return [...s.findings.map((x) => x.id), ...s.excerpts.map((x) => x.id), ...s.materials.filter((m) => m.role !== "ai-candidate" || m.verification?.decision === "verified").map((m) => m.id), ...s.claims.map((c) => c.id)];
}

function synthesisView({ s }) {
  const memberOf = (id) => s.groups.filter((g) => g.memberIds.includes(id)).map((g) => g.id);
  return `${stageHead("F", "Research synthesis", "Reconsider and reorganize your records around emerging problems. Groups hold references to original records, not copies. One item can belong to several groups.")}
    <h1>Synthesis</h1>
    <section aria-labelledby="cal-h">
      <h2 id="cal-h">Findings to calibrate</h2>
      <p class="hint">Scope, strength and relevance in words; no numerical certainty scores.</p>
      <ul class="cal-list">${s.findings.map((x) => `<li><span class="q-id">${x.id}</span> ${statusBadge(x.status)} <span class="prose-sm">${esc(x.text)}</span>${x.limits ? ` <span class="hint">Limits: ${esc(x.limits)}</span>` : ""}</li>`).join("")}</ul>
    </section>
    <section aria-labelledby="grp-h">
      <h2 id="grp-h">Groups</h2>
      <div class="groups">${s.groups.map((g) => `
        <article class="group" id="grp-${g.id}" aria-labelledby="gh-${g.id}">
          <header><h3 id="gh-${g.id}">${esc(g.name)}</h3><span class="hint">${g.memberIds.length} references</span></header>
          <ul class="members">${g.memberIds.map((m) => `<li>${evidenceChip(m).replace(/^<li class="ev">|<\/li>$/g, "")}
            ${memberOf(m).length > 1 ? `<span class="badge b-open">${icon("link")}Also in ${memberOf(m).filter((x) => x !== g.id).join(", ")}</span>` : ""}
            <button class="btn btn-quiet sm" data-action="remove-member" data-g="${g.id}" data-m="${m}">Remove<span class="visually-hidden"> ${m} from ${esc(g.name)}</span></button></li>`).join("")}</ul>
          <form class="inline-form" data-action="add-member" data-g="${g.id}">
            <div class="field"><label for="am-${g.id}">Add a record</label><select id="am-${g.id}" name="member">${poolIds(s).filter((id) => !g.memberIds.includes(id)).map((id) => `<option value="${id}">${esc(store.recordLabel(id)).slice(0, 80)}</option>`).join("")}</select></div>
            <button class="btn" type="submit">Add</button>
          </form>
          <form data-action="memo" data-g="${g.id}" class="memo"><label for="memo-${g.id}">Memo (optional)</label><textarea id="memo-${g.id}" name="memo" rows="2">${esc(g.memo)}</textarea><button class="btn btn-quiet" type="submit">Save memo</button></form>
          <button class="btn btn-quiet" data-action="delete-group" data-g="${g.id}">Discard group<span class="visually-hidden"> ${esc(g.name)}</span></button>
        </article>`).join("")}</div>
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
    ${notes.map((n) => `<aside class="review-note" aria-label="Reviewer note"><div class="msg-meta">${actorBadge("ai", "reviewer")} ${statusBadge(n.status === "open" ? "open" : "accepted", n.status === "open" ? "Unsupported inference" : "Addressed by your revision")}</div><p>${esc(n.text)}</p></aside>`).join("")}
    <div class="claim-grid">
      <section aria-labelledby="ws-h" class="claim-set"><h2 id="ws-h">Working set</h2>
        <h3>Supporting</h3><ul class="ev-list">${c.evidence.map(evidenceChip).join("") || "<li class='hint'>None selected</li>"}</ul>
        <h3>Conflicting</h3><ul class="ev-list">${c.counter.map(evidenceChip).join("") || "<li class='hint'>None recorded</li>"}</ul>
      </section>
      <section aria-labelledby="cs-h" class="claim-text"><h2 id="cs-h">Claim and reasoning</h2>
        ${approved ? `<p class="prose artifact-text">${esc(cur.text)}</p><p class="prose-sm"><strong>Reasoning:</strong> ${esc(cur.reasoning)}</p>${c.significance ? `<p class="prose-sm"><strong>Significance:</strong> ${esc(c.significance)}</p>` : ""}
            <div class="btn-row"><button class="btn" data-action="reopen-claim" data-id="${c.id}">Reopen</button><a class="btn btn-primary" href="#/g">Use in outline</a></div>`
        : `<form data-action="revise-claim" data-id="${c.id}">
          <div class="field"><label for="cl-t">Your claim</label><textarea id="cl-t" name="text" class="prose-input" rows="3">${esc(cur.text)}</textarea></div>
          <div class="field"><label for="cl-r">Reasoning that connects it to the evidence</label><textarea id="cl-r" name="reasoning" rows="3">${esc(cur.reasoning)}</textarea></div>
          <fieldset class="checks scroll"><legend>Supporting evidence</legend>${pool.map((id) => `<label><input type="checkbox" name="ev" value="${id}" ${c.evidence.includes(id) ? "checked" : ""}> ${esc(store.recordLabel(id)).slice(0, 90)}</label>`).join("")}</fieldset>
          <fieldset class="checks scroll"><legend>Conflicting evidence</legend>${pool.map((id) => `<label><input type="checkbox" name="counter" value="${id}" ${c.counter.includes(id) ? "checked" : ""}> ${esc(store.recordLabel(id)).slice(0, 90)}</label>`).join("")}</fieldset>
          <div class="field"><label for="cl-s">Broader significance (optional)</label><textarea id="cl-s" name="significance" rows="2">${esc(c.significance)}</textarea></div>
          <div class="btn-row"><button class="btn" type="submit">Save as new version</button><button class="btn btn-primary" type="button" data-action="approve-claim" data-id="${c.id}">Approve claim</button></div>
          <p class="hint">Approval and AI review are separate from source verification.</p>
        </form>`}
        ${c.versions.length > 1 ? `<details class="versions"><summary>Version history (${c.versions.length})</summary><ol>${c.versions.map((v) => `<li><span class="v">v${v.v}</span> <time datetime="${v.at}">${fmtDate(v.at)}</time><p class="prose">${esc(v.text)}</p></li>`).join("")}</ol></details>` : ""}
      </section>
    </div>`;
}

export const VIEWS = { e, f };
