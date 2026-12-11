// Demo state: seeded from data/project.json, persisted in localStorage.
// Shared by app.html, instructor.html and home.html (same origin), so an
// instructor comment written in one tab appears in the student's view.

const KEY = "pamphilia.demo.v2";
const base = new URL("../../", import.meta.url);

let state = null;
const listeners = new Set();

export async function load() {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    try { state = JSON.parse(saved); return state; } catch { /* fall through to seed */ }
  }
  state = await fetchSeed();
  persist();
  return state;
}

export async function fetchSeed() {
  const res = await fetch(new URL("data/project.json", base));
  return res.json();
}

export async function fetchJSON(path) {
  const res = await fetch(new URL(path, base));
  return res.json();
}

export function get() { return state; }

export function persist() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn(state));
}

export function onChange(fn) { listeners.add(fn); }

export async function reset() {
  localStorage.removeItem(KEY);
  state = await fetchSeed();
  persist();
}

// Reload state written by another tab (instructor view).
window.addEventListener("storage", (e) => {
  if (e.key === KEY && e.newValue) {
    state = JSON.parse(e.newValue);
    listeners.forEach((fn) => fn(state));
  }
});

export const now = () => new Date().toISOString();

// ---- Lookups --------------------------------------------------------------
export const byId = (list, id) => list.find((x) => x.id === id);
export const current = (item) => item.versions[item.versions.length - 1];
export const question = (id) => byId(state.questions, id);
export const procedure = (id) => byId(state.procedures, id);
export const material = (id) => byId(state.materials, id);
export const excerpt = (id) => byId(state.excerpts, id);
export const finding = (id) => byId(state.findings, id);
export const claim = (id) => byId(state.claims, id);
export const draft = (id) => byId(state.drafts, id);
export const person = (id) => byId(state.persons, id);

export function anyRecord(id) {
  return byId(state.materials, id) || byId(state.excerpts, id) || byId(state.findings, id) ||
    byId(state.claims, id) || byId(state.persons, id) || byId(state.questions, id);
}

export function recordLabel(id) {
  const r = anyRecord(id);
  if (!r) return id;
  if (r.ident) return `${id} · ${r.ident.title}`;
  if (r.locator !== undefined) return `${id} · ${material(r.materialId).ident.title}, ${r.locator || "page not recorded"}`;
  if (r.label) return `${id} · ${r.label}`;
  if (r.versions) return `${id} · ${current(r).text}`;
  if (r.text) return `${id} · ${r.text}`;
  return id;
}

// ---- Versioned edits -------------------------------------------------------
// Never overwrite: every change appends a version authored by the student.
export function addVersion(item, fields) {
  const prev = current(item);
  item.versions.push({ ...prev, ...fields, v: prev.v + 1, author: fields.author || "student", at: now() });
}

// ---- Downstream flags (§2: changes flag affected outputs, never rewrite) ---
export function downstreamOf(id) {
  const s = state;
  const out = new Set();
  if (id === "PQ") {
    s.questions.filter((q) => q.kind === "intermediate").forEach((q) => out.add(q.id));
    s.outline.sections.forEach((x) => out.add(x.id));
  }
  if (/^Q\d/.test(id)) {
    s.questions.filter((q) => (q.dependsOn || []).includes(id)).forEach((q) => out.add(q.id));
    s.procedures.filter((p) => p.questionIds.includes(id)).forEach((p) => out.add(p.id));
    s.findings.filter((f) => f.questionIds.includes(id)).forEach((f) => out.add(f.id));
  }
  if (/^P\d/.test(id)) s.findings.filter((f) => f.procedureIds.includes(id)).forEach((f) => out.add(f.id));
  if (/^FD/.test(id)) {
    s.claims.filter((c) => c.evidence.includes(id)).forEach((c) => out.add(c.id));
    s.outline.sections.filter((x) => x.findingIds.includes(id)).forEach((x) => out.add(x.id));
  }
  return [...out];
}

export function flagDownstream(id, cause) {
  const targets = downstreamOf(id);
  targets.forEach((t) => {
    if (!state.flags.some((f) => f.target === t && f.source === id && !f.cleared)) {
      state.flags.push({ id: `FL${state.flags.length + 1}`, target: t, source: id, cause, at: now(), cleared: false });
    }
  });
  return targets;
}

export const openFlags = (target) => state.flags.filter((f) => !f.cleared && (!target || f.target === target));

export function clearFlag(flagId) {
  const f = state.flags.find((x) => x.id === flagId);
  if (f) { f.cleared = true; f.clearedAt = now(); }
}

// ---- Dialogue --------------------------------------------------------------
export function thread(key) {
  state.dialogue[key] = state.dialogue[key] || [];
  return state.dialogue[key];
}

export function wordCount(text) {
  return (text.trim().match(/\S+/g) || []).length;
}

// Unique IDs after deletions: max existing number + 1.
export function nextId(list, prefix) {
  const n = list.map((x) => Number(String(x.id).replace(prefix, ""))).filter((x) => !isNaN(x));
  return `${prefix}${(n.length ? Math.max(...n) : 0) + 1}`;
}

// History for records edited in place (fields without a versions[] array).
// Keeps the previous values so nothing is silently overwritten.
export function track(obj, changes, author = "student") {
  const before = {};
  let changed = false;
  Object.entries(changes).forEach(([k, v]) => {
    if (JSON.stringify(obj[k]) !== JSON.stringify(v)) { before[k] = obj[k]; changed = true; }
  });
  if (!changed) return false;
  obj.history = obj.history || [];
  obj.history.push({ at: now(), author, before });
  Object.assign(obj, changes);
  return true;
}

// The principal question text in force: the instructor's fixed question when set.
export function pqText() {
  if (state.assignment.questionMode === "fixed") return state.assignment.fixedQuestion;
  return current(question("PQ")).text;
}
