// Scripted dialogue engine. No model is called: responses come from
// data/dialogues.json (spec wording). Boundary detection runs on student text.
import * as store from "./store.js";

let scripts = null;
export async function loadScripts() {
  scripts = await store.fetchJSON("data/dialogues.json");
  return scripts;
}
export const S = () => scripts;

export function fill(text, vars = {}) {
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

export function say(key, actor, text, mode, extra = {}) {
  store.thread(key).push({ actor, mode, text, at: store.now(), ...extra });
  store.persist();
}

// Classify a free-text student message into a boundary case, if any.
export function boundary(text) {
  const t = text.toLowerCase();
  if (/(double[- ]?check|confirm (it|this|that)|verify (it|this) (for me|yourself)|is (it|this) (correct|real)\?)/.test(t)) return "selfVerify";
  // Requests addressed to the tutor ("can you write…", "write my…"), not mentions such as "review my draft".
  if (/(^|\b(can|could|would|will) you |please |just )(write|draft|compose|generate|finish|rewrite)\b.*\b(for me|paragraph|section|essay|conclusion|introduction|text|it)\b/.test(t)) return "write";
  if (/(cut|shorten|trim)\b.*\b(for me|it down|the essay|my essay)/.test(t)) return "cut";
  if (/(interpret (the|this|it)|what does (the story|the ending|the narrator|zoshchenko|the bathhouse|this passage|this scene|it) mean|tell me the meaning|is it (a )?parody)/.test(t)) return "interpret";
  return null;
}

// Respond to a free-text student turn on a given stage script.
export function respond(key, stageKey, text, defaultMode) {
  say(key, "student", text);
  const b = boundary(text);
  const st = scripts[stageKey] || {};
  if (b === "write") return say(key, "ai", st.refuseWrite || scripts.refusals.write, "tutor", { boundary: "write" });
  if (b === "cut") return say(key, "ai", scripts.I.refuseCut, "editor", { boundary: "cut" });
  if (b === "selfVerify") return say(key, "ai", scripts.refusals.selfVerify, "tutor", { boundary: "selfVerify" });
  if (b === "interpret") return say(key, "ai", scripts.refusals.interpret, "tutor", { boundary: "interpret" });
  return say(key, "ai", st.respond || "Noted.", defaultMode || "tutor");
}
