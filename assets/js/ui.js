// Small rendering helpers. Every status and actor badge carries an icon and text.

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const paths = {
  student: '<circle cx="8" cy="5" r="3"/><path d="M2 15c0-3.3 2.7-5 6-5s6 1.7 6 5"/>',
  ai: '<rect x="2.5" y="4" width="11" height="9" rx="2"/><path d="M8 1v3M5.5 8h.01M10.5 8h.01"/>',
  instructor: '<path d="M1 6l7-4 7 4-7 4z"/><path d="M4 8v4c2 1.5 6 1.5 8 0V8"/>',
  check: '<path d="M3 8.5l3 3 7-7"/>',
  pencil: '<path d="M11 2l3 3-8 8H3v-3z"/>',
  alert: '<path d="M8 2l7 12H1z"/><path d="M8 7v3M8 12h.01"/>',
  question: '<circle cx="8" cy="8" r="6.5"/><path d="M6 6.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9V10M8 12h.01"/>',
  cross: '<path d="M4 4l8 8M12 4l-8 8"/>',
  dot: '<circle cx="8" cy="8" r="3"/>',
  clock: '<circle cx="8" cy="8" r="6.5"/><path d="M8 4.5V8l2.5 1.5"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>',
  link: '<path d="M7 9a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2L8.5 3.3M9 7a3 3 0 0 0-4.2 0L2.5 9.3a3 3 0 0 0 4.2 4.2l.8-.8"/>',
  eye: '<path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z"/><circle cx="8" cy="8" r="2"/>',
  minus: '<path d="M3 8h10"/>',
};

export function icon(name, label = "") {
  const aria = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${aria} focusable="false">${paths[name] || paths.dot}</svg>`;
}

export const MODE_LABEL = { tutor: "AI tutor", reviewer: "AI reviewer", "research-assistant": "AI research assistant", editor: "AI editor" };

export function actorBadge(actor, mode) {
  if (actor === "student") return `<span class="badge b-student">${icon("student")}Student</span>`;
  if (actor === "instructor") return `<span class="badge b-instructor">${icon("instructor")}Instructor</span>`;
  if (actor === "ai") return `<span class="badge b-ai">${icon("ai")}${esc(MODE_LABEL[mode] || "AI")}</span>`;
  return `<span class="badge b-open">${icon("dot")}System</span>`;
}

const STATUS = {
  "finalized": ["b-ok", "check", "Finalized"],
  "approved": ["b-ok", "check", "Approved"],
  "done": ["b-ok", "check", "Done"],
  "established": ["b-ok", "check", "Established finding"],
  "verified": ["b-ok", "check", "Verified"],
  "in-progress": ["b-open", "pencil", "In progress"],
  "draft": ["b-open", "pencil", "Draft"],
  "reopened": ["b-open", "pencil", "Reopened"],
  "not-started": ["b-open", "dot", "Not started"],
  "under-review": ["b-open", "clock", "Under review"],
  "verifying": ["b-warn", "clock", "Awaiting verification"],
  "pending": ["b-warn", "clock", "Not yet verified"],
  "hypothesis": ["b-warn", "question", "Hypothesis"],
  "partly": ["b-warn", "question", "Partly supported"],
  "unverified": ["b-warn", "question", "Unverified"],
  "open": ["b-warn", "question", "Open"],
  "flagged": ["b-warn", "alert", "Needs review"],
  "contradicted": ["b-bad", "cross", "Contradicted"],
  "irrelevant": ["b-bad", "minus", "Irrelevant"],
  "resolved": ["b-ok", "check", "Resolved"],
  "accepted": ["b-ok", "check", "Accepted"],
  "rejected": ["b-open", "minus", "Rejected"],
  "modified": ["b-ok", "pencil", "Modified by student"],
  "missing": ["b-open", "minus", "Not recorded"],
  "documented": ["b-ok", "check", "Documented"],
  "named": ["b-open", "eye", "Named only, not read"],
  "link-recorded": ["b-open", "link", "Link recorded, not read"],
  "consulted": ["b-ok", "eye", "Record opened"],
  "suggested": ["b-warn", "question", "Suggested, not consulted"],
  "uploaded": ["b-ok", "check", "Uploaded, readable"],
  "protected": ["b-open", "lock", "Protected by course policy"],
};

export function statusBadge(key, override) {
  const [cls, ic, text] = STATUS[key] || ["b-open", "dot", key];
  return `<span class="badge ${cls}">${icon(ic)}${esc(override || text)}</span>`;
}

export function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export const STAGES = [
  { key: "setup", letter: "·", name: "Project setup" },
  { key: "A", letter: "A", name: "Research question" },
  { key: "B", letter: "B", name: "Decomposition" },
  { key: "C", letter: "C", name: "Foundations" },
  { key: "D", letter: "D", name: "Operational plan" },
  { key: "E", letter: "E", name: "Conducting research" },
  { key: "F", letter: "F", name: "Synthesis and claims" },
  { key: "G", letter: "G", name: "Argument and outline" },
  { key: "H", letter: "H", name: "Independent writing" },
  { key: "I", letter: "I", name: "Editing and bibliography" },
];
