# Specification issues found while building the mockup

Source: *Pamphilia Two-Phase Specification* v0.4 (10 December 2026). Each item lists the issue, where it occurs, and what the mockup does now. Each mockup choice is provisional and awaits a founders' decision.

| # | Issue | Spec | Mockup choice |
|---|---|---|---|
| 1 | Navigation names "Repository; Synthesis; Writing" as separate areas, but Synthesis is Stage F and Writing is Stage H. It is unclear whether these are distinct views or shortcuts. | §17 table, §2 | Quick links open the same F and H views. No second synthesis or writing view. |
| 2 | The vocabulary of "approve", "finalize" and "save" is not defined. §3 says "Researcher-approved output", §4 says "Finalization", §11 says "Researcher-approved substantiated claim". | §3, §4, §11 | "Finalize" for stage outputs (question, sequence, section), "Approve" for claims only. One term per object type. |
| 3 | The D2 option "AI performs a defined procedure, subject to permitted use" overlaps with protected tasks. The spec does not say which procedures are protected by default when no course policy exists. | §8 D2, §7 | Protection is a per-procedure flag that the instructor sets in assignment setup (seed: P1 passage selection; P4–P6 interpretation). On protected procedures, both "Student + AI" and "AI performs" are refused with the reason; "Student with AI review" stays available. |
| 4 | Instructor checkpoints are described ("optional stage-based checkpoints requiring instructor review"), but the student-side state while waiting is undefined. Can a student continue to the next stage? | §18 | Setup option exists. The waiting state is not built. Decision needed. |
| 5 | "Mark threads resolved (subject to instructor review if configured)": the configuration control is not specified. | §18 | Student resolution always becomes "awaiting instructor"; the instructor confirms. |
| 6 | Revising the principal question "flags affected intermediate questions, procedures, findings, and essay sections" (§4), but the dependency rules (direct vs transitive) are not defined. | §2, §4 | Direct links only: PQ → intermediate questions and outline sections; Q → dependent questions, procedures, findings; finding → claims and sections. No transitive cascade. |
| 7 | Verification outcomes are listed for delegated results (verified, partly supported, contradicted, unverified, irrelevant), but the rule for using a partly supported result as evidence for an established finding is absent. | §10 | Only "verified" results can support an established finding. Any other status turns the finding into a hypothesis, and the system says why. |
| 8 | Person-group "basic counts" with a distinction between missing and a documented negative: the spec does not say how values that are neither yes nor no (categories, ranges) are counted. | §16 | Yes / No / Not recorded counts for a yes–no field only. |
| 9 | §22 acceptance lists "missing value distinct from 'no'" but §16 requires documented negatives to have evidence. Whether a "no" without linked evidence is allowed is unclear. | §16, §22 | Allowed, shown with "Evidence to link" (demo PE1). |
| 10 | Stage C is labelled "general tutor only", while §21 places four Foundations tutors in Phase II. The Phase I/II boundary inside C needs one sentence. | §6, §21 | Method-package slot shown in C, D, E with "none loaded". |
| 11 | LMS embedded mode requires "compact header", but which header items may be dropped is not stated. | §17 | Embedded: smaller header; Help hidden below 760 px; "Open in new tab" added. |
| 12 | The §13 illustrative dialogue uses 1,740 / 1,500 words; the §14 course example states no word limit. | §13, §14 | Demo limit is 550 words, counted from actual draft text by a deterministic counter. |
| 13 | AI operation records store "cost/latency metadata", but the spec does not say whether users see cost or quota. | §20 | Not shown to students. Recommend showing quota notices only. |
| 14 | The relationship between findings and E1–E3 activities is not specified (does a finding record which activity produced it?). | §9, §10 | Findings link to procedures and questions only. |
| 16 | Scripted replies cannot respond to free text. | §3 | Free-text messages get a neutral "no reply prepared" notice instead of a canned judgment. Evaluative replies appear only after their specific actions. |
| 15 | The four AI modes are described, but it is not said whether the student selects the mode or the system sets it from the requested action. | §3, §17 | The system sets the mode from the action and always displays it; the student cannot switch it directly. |

## Content limits of the demo (not spec issues)

- Excerpt notes on "The Bathhouse" are student paraphrases. Two excerpts lack page numbers on purpose, to show the "page not recorded" state.
- Poster candidates A–C are placeholders, not real catalog records.
- Person assertions for Zoshchenko's birth year are labelled demo assertions with no linked evidence.
