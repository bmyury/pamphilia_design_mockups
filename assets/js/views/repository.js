// Research repository: material cards, person cards, person groups, classifications (§16).
import * as store from "../store.js";
import * as dlg from "../dialogue.js";
import { esc, icon, statusBadge, actorBadge } from "../ui.js";
import { evidenceChip } from "./research.js";

const TABS = [["materials", "Materials"], ["persons", "Persons"], ["groups", "Person groups"], ["classifications", "Classifications"]];
const IDENT = [["title", "Title / name"], ["creator", "Creator"], ["date", "Date or range"], ["language", "Language"], ["edition", "Edition"], ["identifier", "Identifier"], ["location", "Location / provenance"]];

function linksTo(s, id) {
  const ex = s.excerpts.filter((x) => x.materialId === id).map((x) => x.id);
  const ids = [id, ...ex];
  return {
    findings: s.findings.filter((f) => f.evidence.some((e) => ids.includes(e))).map((f) => f.id),
    groups: s.groups.filter((g) => g.memberIds.some((m) => ids.includes(m))).map((g) => g.id),
    claims: s.claims.filter((c) => [...c.evidence, ...c.counter].some((e) => ids.includes(e))).map((c) => c.id),
    procedures: s.procedures.filter((p) => p.materialIds.includes(id)).map((p) => p.id),
  };
}

const repository = {
  stage: null, owns: [],
  title: ({ route }) => `Repository: ${route.sub || "materials"}`,
  thread: () => "repository", script: () => "E", mode: () => "reviewer",
  opening: () => "Ask for feedback on a classification, or for help extracting and organizing records you define.",
  anchors: ({ route }) => (route.item ? [route.item] : []),
  drawerActions: () => [
    { id: "cls", label: "Review my categories", run: () => dlg.say("repository", "ai", "CS2 is labeled provisional, which fits its purpose. “Procedural absurdity” and “Norm–practice discrepancy” may overlap for X3; is the distinction one of cause (a rule) or of content (a norm)? I won’t change any assignment.", "reviewer") },
  ],
  render: (ctx) => {
    const tab = ctx.route.sub || "materials";
    const body = { materials, persons, groups, classifications }[tab](ctx);
    return `<header class="art-head"><p class="art-stage"><span class="stage-chip">R</span>Research repository</p></header>
      <h1>Research repository</h1>
      <nav class="subtabs" aria-label="Repository sections"><ul>${TABS.map(([k, l]) => `<li><a href="#/repository/${k}" ${tab === k ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}</ul></nav>
      ${body}`;
  },
  actions: {
    "edit-card": (el, ctx) => { ctx.s.editing = el.dataset.id; ctx.rerender(); },
    "cancel-edit": (el, ctx) => { ctx.s.editing = null; ctx.rerender(); },
    "confirm-assign": (el, ctx) => {
      const a = ctx.s.assignments.find((x) => x.id === el.dataset.id);
      const cat = findCat(ctx.s, a.categoryId); a.atRev = cat.rev; store.persist(); ctx.rerender();
    },
    "remove-assign": (el, ctx) => { ctx.s.assignments = ctx.s.assignments.filter((x) => x.id !== el.dataset.id); store.persist(); ctx.rerender(); },
  },
  changes: {
    "filter-cat": (el, ctx) => { ctx.s.repoFilter = el.value; store.persist(); ctx.rerender(); },
    "gview": (el, ctx) => { gview[el.dataset.g] = { ...(gview[el.dataset.g] || {}), [el.dataset.k]: el.value }; ctx.rerender(); },
  },
  submits: {
    "save-card": (data, form, ctx) => {
      const m = store.material(form.dataset.id);
      const ident = { ...m.ident }; IDENT.forEach(([k]) => { ident[k] = data[k]?.trim() || null; });
      if (store.track(m, { ident })) m.versions = (m.versions || 1) + 1;
      ctx.s.editing = null;
      store.persist(); ctx.rerender();
    },
    "add-note": (data, form, ctx) => { if (data.note.trim()) { store.material(form.dataset.id).annotations.push(data.note.trim()); store.persist(); ctx.rerender(); } },
    "new-pgroup": (data, form, ctx) => {
      if (!data.name.trim()) return;
      const members = [...form.querySelectorAll('input[name="member"]:checked')].map((x) => x.value);
      const id = store.nextId(ctx.s.personGroups, "GR");
      ctx.s.personGroups.push({ id, name: data.name.trim(), memberIds: members, fields: data.fields.split(",").map((x) => x.trim()).filter(Boolean), methodNote: data.note || "" });
      members.forEach((m) => store.person(m).groups.push(id));
      store.persist(); ctx.rerender();
    },
    "set-locator": (data, form, ctx) => {
      const x = store.excerpt(form.dataset.id);
      if (store.track(x, { locator: data.locator.trim() || null })) dlg.say("repository", "system", `${x.id} locator saved.`);
      ctx.rerender();
    },
    "add-relation": (data, form, ctx) => {
      if (!data.other || !data.kind.trim()) return;
      const p = store.person(form.dataset.id);
      p.relations.push({ with: data.other, kind: data.kind.trim(), evidence: null, status: "unverified" });
      store.persist(); ctx.rerender();
    },
    "add-field": (data, form, ctx) => {
      const p = store.person(form.dataset.id);
      if (!data.name.trim()) return;
      const name = data.name.trim();
      const val = { value: data.value.trim() || null, kind: data.value.trim() ? "documented" : "missing", type: data.type, evidence: null, note: "" };
      const existed = name in p.fields;
      store.track(p, { fields: { ...p.fields, [name]: val } });
      if (existed) dlg.say("repository", "system", `${p.id} “${name}” replaced; the earlier value and its evidence are kept in the card history.`);
      ctx.rerender();
    },
    "edit-category": (data, form, ctx) => {
      const cat = findCat(ctx.s, form.dataset.id);
      if (data.label.trim() === cat.label && data.definition.trim() === cat.definition) return;
      cat.label = data.label.trim(); cat.definition = data.definition.trim(); cat.rev += 1;
      const n = ctx.s.assignments.filter((a) => a.categoryId === cat.id).length;
      dlg.say("repository", "system", `Category revised (rev ${cat.rev}). ${n} assignment${n === 1 ? "" : "s"} flagged for your review; none recoded.`);
      ctx.rerender();
    },
    "new-system": (data, form, ctx) => {
      if (!data.name.trim()) return;
      const cats = data.categories.split(/\n|;/).map((x) => x.trim()).filter(Boolean);
      const n = ctx.s.classifications.length + 1;
      ctx.s.classifications.push({ id: `CS${n}`, name: data.name.trim(), appliesTo: data.appliesTo, rule: data.rule, categories: cats.map((label, i) => ({ id: `c${n}${i}`, label, definition: "", rev: 1 })) });
      store.persist(); ctx.rerender();
    },
    "assign": (data, form, ctx) => {
      if (!data.target || !data.category) return;
      const sys = ctx.s.classifications.find((cs) => cs.categories.some((c) => c.id === data.category));
      const isExcerpt = /^X/.test(data.target);
      if ((sys.appliesTo === "excerpt") !== isExcerpt) {
        dlg.say("repository", "system", `${sys.name} applies to ${sys.appliesTo === "excerpt" ? "fragments (excerpts)" : "whole records"}; ${data.target} is not one. Not assigned.`);
        ctx.rerender(); return;
      }
      ctx.s.assignments.push({ id: store.nextId(ctx.s.assignments, "AS"), target: data.target, categoryId: data.category, author: "student", atRev: findCat(ctx.s, data.category).rev });
      store.persist(); ctx.rerender();
    },
  },
};

function findCat(s, id) { for (const cs of s.classifications) { const c = cs.categories.find((x) => x.id === id); if (c) return c; } return null; }
function catsFor(s, target) {
  return s.assignments.filter((a) => a.target === target).map((a) => {
    const c = findCat(s, a.categoryId); const sys = s.classifications.find((cs) => cs.categories.includes(c));
    return { a, c, sys, stale: a.atRev < c.rev };
  });
}

// ---------------------------------------------------------------------------
function materials({ s, route }) {
  const filter = s.repoFilter || "";
  const list = s.materials.filter((m) => {
    if (!filter) return true;
    const ids = [m.id, ...s.excerpts.filter((x) => x.materialId === m.id).map((x) => x.id)];
    return s.assignments.some((a) => a.categoryId === filter && ids.includes(a.target));
  });
  const sel = store.material(route.item || "M1");
  return `<div class="repo-grid">
    <div class="repo-list">
      <label for="flt">Filter by category</label>
      <select id="flt" data-action="filter-cat"><option value="">All materials</option>${s.classifications.map((cs) => `<optgroup label="${esc(cs.name)}">${cs.categories.map((c) => `<option value="${c.id}" ${filter === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</optgroup>`).join("")}</select>
      <ul class="rec-list">${list.map((m) => `<li><a href="#/repository/materials/${m.id}" ${m.id === sel.id ? 'aria-current="page"' : ""}><span class="q-id">${m.id}</span> ${esc(m.ident.title)}<span class="rec-kind">${esc(m.kind)}</span></a></li>`).join("")}</ul>
    </div>
    ${materialCard(s, sel)}
  </div>`;
}

function materialCard(s, m) {
  const L = linksTo(s, m.id);
  const editing = s.editing === m.id;
  const exs = s.excerpts.filter((x) => x.materialId === m.id);
  const v = m.verification;
  return `<article class="card" aria-labelledby="card-h">
    <header class="card-h"><h2 id="card-h"><span class="q-id">${m.id}</span> ${esc(m.ident.title)}</h2>
      <div class="btn-row">${statusBadge(m.access.status)} ${v ? statusBadge(v.decision) : ""} <span class="hint">v${m.versions || 1}</span></div></header>
    <section class="card-area"><h3>Identification</h3>
      ${editing ? `<form data-action="save-card" data-id="${m.id}" class="ident-form">${IDENT.map(([k, l]) => `<div class="field"><label for="id-${k}">${l}</label><input id="id-${k}" name="${k}" type="text" value="${esc(m.ident[k] || "")}"></div>`).join("")}
        <div class="btn-row"><button class="btn btn-primary" type="submit">Save card</button><button class="btn" type="button" data-action="cancel-edit">Cancel</button></div></form>`
      : `<dl class="facts small">${IDENT.map(([k, l]) => `<div><dt>${l}</dt><dd>${m.ident[k] ? esc(m.ident[k]) : '<span class="hint">Not recorded</span>'}</dd></div>`).join("")}<div><dt>Kind</dt><dd>${esc(m.kind)}</dd></div></dl>
        <button class="btn" data-action="edit-card" data-id="${m.id}">Edit identification</button>
        ${m.history?.length ? `<details class="versions"><summary>Earlier identification (${m.history.length})</summary><ol>${m.history.map((h) => `<li><time datetime="${h.at}">${h.at.slice(0, 10)}</time> ${esc(Object.values(h.before.ident || h.before.verification || {}).filter(Boolean).join("; "))}</li>`).join("")}</ol></details>` : ""}`}
    </section>
    <section class="card-area"><h3>Material</h3>
      <p>${statusBadge(m.access.status)} ${esc(m.access.note)}</p>
      ${m.access.url ? `<p><a href="${esc(m.access.url)}" rel="noopener">${esc(m.access.url)}</a> <span class="hint">(link recorded; not read by the tutor)</span></p>` : ""}
      ${m.access.upload ? `<p>Upload: ${esc(m.access.upload)}</p>` : ""}
      <h4>Excerpts</h4>
      ${exs.length ? `<ul class="plain">${exs.map((x) => `<li><span class="q-id">${x.id}</span> ${x.locator ? esc(x.locator) : statusBadge("missing", "Page not recorded")} ${actorBadge("student")} <span class="prose-sm">${esc(x.note)}</span>
        <form class="inline-form" data-action="set-locator" data-id="${x.id}"><div class="field"><label for="loc-${x.id}">Page or locator for ${x.id}</label><input id="loc-${x.id}" name="locator" type="text" value="${esc(x.locator || "")}"></div><button class="btn btn-quiet sm" type="submit">Save locator</button></form></li>`).join("")}</ul>` : '<p class="hint">No excerpts.</p>'}
    </section>
    <section class="card-area"><h3>Classifications</h3>
      ${[m.id, ...exs.map((x) => x.id)].map((t) => { const cs = catsFor(s, t); return cs.length ? `<p><span class="q-id">${t}</span> ${cs.map(({ c, sys, stale }) => `<span class="badge ${stale ? "b-warn" : "b-open"}">${icon(stale ? "alert" : "dot")}${esc(sys.name)}: ${esc(c.label)}${stale ? " (review)" : ""}</span>`).join(" ")}</p>` : ""; }).join("") || '<p class="hint">Not classified.</p>'}
    </section>
    <section class="card-area"><h3>Annotations and findings</h3>
      ${m.annotations.length ? `<ul>${m.annotations.map((a) => `<li>${actorBadge("student")} ${esc(a)}</li>`).join("")}</ul>` : ""}
      ${v ? `<p>Verification: ${statusBadge(v.decision)} ${v.accuracy ? esc(v.accuracy) : ""}</p>` : ""}
      ${m.aiOperation ? `<p>${actorBadge("ai", "research-assistant")} Returned by delegated task ${esc(m.aiOperation)}; marked as AI output.</p>` : ""}
      <p><strong>Linked:</strong> findings ${L.findings.join(", ") || "none"}; groups ${L.groups.join(", ") || "none"}; claims ${L.claims.join(", ") || "none"}; procedures ${L.procedures.join(", ") || "none"}.</p>
      <p class="hint">Links point to this record by ID, so they survive edits to the card.</p>
      <form class="inline-form" data-action="add-note" data-id="${m.id}"><div class="field"><label for="note-${m.id}">Add annotation</label><input id="note-${m.id}" name="note" type="text"></div><button class="btn" type="submit">Add</button></form>
    </section>
    <section class="card-area"><h3>Work on this material</h3>
      <dl class="facts small">${[["done", "Done"], ["remaining", "Remains to do"], ["unresolved", "Unresolved"], ["needed", "Material needed"], ["connections", "Possible connections"]].map(([k, l]) => `<div><dt>${l}</dt><dd>${m.work[k] ? esc(m.work[k]) : '<span class="hint">—</span>'}</dd></div>`).join("")}</dl>
    </section>
  </article>`;
}

// ---------------------------------------------------------------------------
function persons({ s, route }) {
  const p = store.person(route.item || "PE1");
  const byField = {};
  p.assertions.forEach((a) => { (byField[a.field] = byField[a.field] || []).push(a); });
  return `<div class="repo-grid">
    <div class="repo-list"><ul class="rec-list">${s.persons.map((x) => `<li><a href="#/repository/persons/${x.id}" ${x.id === p.id ? 'aria-current="page"' : ""}><span class="q-id">${x.id}</span> ${esc(x.label)}</a></li>`).join("")}</ul>
      <p class="hint">Similar names are never merged automatically.</p></div>
    <article class="card" aria-labelledby="pc-h">
      <header class="card-h"><h2 id="pc-h"><span class="q-id">${p.id}</span> ${esc(p.label)}</h2></header>
      <section class="card-area"><h3>Name variants</h3><p>${p.variants.map(esc).join("; ") || '<span class="hint">None recorded</span>'}</p></section>
      <section class="card-area"><h3>Assertions</h3>
        <p class="hint">Each biographical assertion has its own evidence and status. Conflicting values coexist.</p>
        <div class="table-wrap" tabindex="0"><table><thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Evidence</th><th scope="col">Status</th></tr></thead>
        <tbody>${Object.entries(byField).map(([field, as]) => as.map((a, i) => `<tr><th scope="row">${esc(field)}${as.length > 1 && i === 0 ? ` <span class="badge b-warn">${icon("alert")}${as.length} conflicting values kept</span>` : ""}</th><td>${esc(a.value)}</td><td>${a.evidence ? `<a href="#/repository/materials/${a.evidence}">${a.evidence}</a>` : statusBadge("missing", "No evidence linked")}</td><td>${statusBadge(a.status)} <span class="hint">${esc(a.note)}</span></td></tr>`).join("")).join("")}</tbody></table></div>
      </section>
      <section class="card-area"><h3>Researcher-defined fields</h3>
        <dl class="facts small">${Object.entries(p.fields).map(([k, f]) => `<div><dt>${esc(k)}</dt><dd>${fieldValue(f)}</dd></div>`).join("")}</dl>
        <form class="inline-form" data-action="add-field" data-id="${p.id}">
          <div class="field"><label for="nf-name">Field</label><input id="nf-name" name="name" type="text"></div>
          <div class="field"><label for="nf-type">Type</label><select id="nf-type" name="type"><option>text</option><option>date/range</option><option>category</option><option>number</option><option>links</option></select></div>
          <div class="field"><label for="nf-val">Value (leave empty if unknown)</label><input id="nf-val" name="value" type="text"></div>
          <button class="btn" type="submit">Add field</button>
        </form>
      </section>
      <section class="card-area"><h3>Relations to people and institutions</h3>
        ${(p.relations || []).length ? `<ul class="plain">${p.relations.map((r) => `<li>${esc(r.kind)}: <a href="#/repository/persons/${r.with}">${esc(store.person(r.with)?.label || r.with)}</a> ${statusBadge(r.status)} ${r.evidence ? "" : statusBadge("missing", "No evidence linked")}</li>`).join("")}</ul>` : '<p class="hint">None recorded.</p>'}
        <form class="inline-form" data-action="add-relation" data-id="${p.id}">
          <div class="field"><label for="rel-o">Person</label><select id="rel-o" name="other">${s.persons.filter((x) => x.id !== p.id).map((x) => `<option value="${x.id}">${esc(x.label)}</option>`).join("")}</select></div>
          <div class="field"><label for="rel-k">Relation</label><input id="rel-k" name="kind" type="text"></div>
          <button class="btn" type="submit">Add relation</button></form>
      </section>
      <section class="card-area"><h3>Linked materials and groups</h3>
        <ul class="ev-list">${p.materialIds.map(evidenceChip).join("")}</ul>
        <p>Groups: ${p.groups.map((g) => `<a href="#/repository/groups">${esc(s.personGroups.find((x) => x.id === g).name)}</a>`).join(", ")}</p>
      </section>
      <p class="hint">Person cards are for historical or publicly documented persons, not identifiable interview participants.</p>
    </article></div>`;
}

function fieldValue(f) {
  if (!f || f.kind === "missing" || f.value == null) return statusBadge("missing", "Not recorded");
  const ev = f.evidence ? ` <a href="#/repository/materials/${f.evidence}">${f.evidence}</a>` : ` ${statusBadge("unverified", "Evidence to link")}`;
  return `<strong>${esc(f.value)}</strong>${ev}`;
}

const gview = {};
function groups({ s }) {
  return `<p class="hint">One person can belong to several groups, each with its own analytical fields. Groups use the same person records, not copies.</p>` + s.personGroups.map((g) => {
    const members = g.memberIds.map((id) => store.person(id));
    // Sort and filter change the display only; counts below always cover the whole group.
    const v = gview[g.id] || { sort: "", show: "" };
    const valOf = (p, f) => { const x = p.fields[f]; return x && x.kind !== "missing" && x.value != null ? String(x.value) : null; };
    let rows = members;
    if (v.show) { const [f, val] = v.show.split("\u0001"); rows = rows.filter((p) => (val === "" ? valOf(p, f) === null : valOf(p, f) === val)); }
    if (v.sort) rows = [...rows].sort((a, b) => (v.sort === "person" ? a.label.localeCompare(b.label) : (valOf(a, v.sort) ?? "\uffff").localeCompare(valOf(b, v.sort) ?? "\uffff")));
    const opts = g.fields.flatMap((f) => [...new Set(members.map((p) => valOf(p, f)))].map((val) => [`${f}\u0001${val ?? ""}`, `${f}: ${val ?? "not recorded"}`]));
    return `<section class="pgroup" aria-labelledby="pg-${g.id}">
      <h2 id="pg-${g.id}">${esc(g.name)}</h2>
      <p class="method-note"><strong>Method note.</strong> ${esc(g.methodNote)}</p>
      <div class="inline-form">
        <div class="field"><label for="gs-${g.id}">Sort by</label><select id="gs-${g.id}" data-action="gview" data-g="${g.id}" data-k="sort"><option value="">Group order</option><option value="person" ${v.sort === "person" ? "selected" : ""}>Person</option>${g.fields.map((f) => `<option value="${esc(f)}" ${v.sort === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
        <div class="field"><label for="gf-${g.id}">Show</label><select id="gf-${g.id}" data-action="gview" data-g="${g.id}" data-k="show"><option value="">All members</option>${opts.map(([k, l]) => `<option value="${esc(k)}" ${v.show === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
      </div>
      <div class="table-wrap" tabindex="0"><table><caption>Comparative table (${rows.length === members.length ? `${members.length} people` : `${rows.length} of ${members.length} people shown`}; same records, not copies)</caption>
        <thead><tr><th scope="col">Person</th>${g.fields.map((f) => `<th scope="col">${esc(f)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((p) => `<tr><th scope="row"><a href="#/repository/persons/${p.id}">${esc(p.label)}</a></th>${g.fields.map((f) => `<td>${fieldValue(p.fields[f])}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      ${g.fields.map((f) => {
        const vals = members.map((p) => p.fields[f]);
        const recorded = vals.filter((v) => v && v.kind !== "missing" && v.value != null).map((v) => v.value);
        const values = [...new Set(recorded)].sort();
        const missing = vals.length - recorded.length;
        return `<table class="counts"><caption>Counts: ${esc(f)}</caption><thead><tr>${values.map((v) => `<th scope="col">${esc(v)}</th>`).join("")}<th scope="col">Not recorded</th><th scope="col">Total</th></tr></thead>
          <tbody><tr>${values.map((v) => `<td>${recorded.filter((x) => x === v).length}</td>`).join("")}<td>${missing}</td><td>${members.length}</td></tr></tbody></table>
          <p class="hint">“Not recorded” is counted separately from a documented “No”.</p>`;
      }).join("")}
    </section>`;
  }).join("") + `<section class="cls"><h2>New person group</h2>
    <form data-action="new-pgroup">
      <div class="field"><label for="pg-n">Name</label><input id="pg-n" name="name" type="text"></div>
      <fieldset class="checks"><legend>Members</legend>${s.persons.map((p) => `<label><input type="checkbox" name="member" value="${p.id}"> ${esc(p.label)}</label>`).join("")}</fieldset>
      <div class="field"><label for="pg-f">Group fields (comma-separated)</label><input id="pg-f" name="fields" type="text"></div>
      <div class="field"><label for="pg-m">Method note: population, comparable evidence, missing information</label><input id="pg-m" name="note" type="text"></div>
      <button class="btn" type="submit">Create group</button></form></section>`;
}

function classifications({ s }) {
  const targets = [...s.excerpts.map((x) => x.id), ...s.materials.map((m) => m.id)];
  return `<p>Researcher-defined systems. No predefined types. Changing a category flags its assignments for review; nothing is recoded silently.</p>
    ${s.classifications.map((cs) => `<section class="cls" aria-labelledby="cs-${cs.id}">
      <h2 id="cs-${cs.id}">${esc(cs.name)} <span class="hint">applies to ${esc(cs.appliesTo)}s</span></h2>
      <p class="hint">Rule: ${esc(cs.rule)}</p>
      <ul class="cats">${cs.categories.map((c) => {
        const as = s.assignments.filter((a) => a.categoryId === c.id);
        const stale = as.filter((a) => a.atRev < c.rev);
        return `<li class="cat">
          <details><summary><strong>${esc(c.label)}</strong> <span class="hint">rev ${c.rev} · ${as.length} assigned</span> ${stale.length ? statusBadge("flagged", `${stale.length} to review`) : ""}</summary>
            <form data-action="edit-category" data-id="${c.id}" class="inline-form">
              <div class="field"><label for="cl-${c.id}">Label</label><input id="cl-${c.id}" name="label" type="text" value="${esc(c.label)}"></div>
              <div class="field"><label for="cd-${c.id}">Definition</label><input id="cd-${c.id}" name="definition" type="text" value="${esc(c.definition)}"></div>
              <button class="btn" type="submit">Revise category</button></form>
          </details>
          ${stale.length ? `<ul class="stale">${stale.map((a) => `<li>${statusBadge("flagged")} ${esc(store.recordLabel(a.target))} <button class="btn btn-quiet sm" data-action="confirm-assign" data-id="${a.id}">Keep assignment<span class="visually-hidden"> ${a.target}</span></button><button class="btn btn-quiet sm" data-action="remove-assign" data-id="${a.id}">Remove<span class="visually-hidden"> ${a.target}</span></button></li>`).join("")}</ul>` : ""}
        </li>`;
      }).join("")}</ul>
    </section>`).join("")}
    <section class="cls"><h2>Assign a category</h2>
      <form data-action="assign" class="inline-form">
        <div class="field"><label for="as-t">Record or fragment</label><select id="as-t" name="target">${targets.map((t) => `<option value="${t}">${esc(store.recordLabel(t).slice(0, 70))}</option>`).join("")}</select></div>
        <div class="field"><label for="as-c">Category</label><select id="as-c" name="category">${s.classifications.map((cs) => `<optgroup label="${esc(cs.name)}">${cs.categories.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</optgroup>`).join("")}</select></div>
        <button class="btn" type="submit">Assign</button></form>
    </section>
    <section class="cls"><h2>New classification system</h2>
      <form data-action="new-system">
        <div class="field"><label for="ns-n">Name</label><input id="ns-n" name="name" type="text"></div>
        <div class="field"><label for="ns-a">Applies to</label><select id="ns-a" name="appliesTo"><option value="excerpt">Fragments (excerpts)</option><option value="material">Whole records</option></select></div>
        <div class="field"><label for="ns-r">Rule</label><input id="ns-r" name="rule" type="text"></div>
        <div class="field"><label for="ns-c">Categories (one per line)</label><textarea id="ns-c" name="categories" rows="3"></textarea></div>
        <button class="btn" type="submit">Create system</button></form>
    </section>`;
}

export const VIEWS = { repository };
