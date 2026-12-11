# Usability test script (not yet run)

**Purpose:** check whether students and instructors understand the Phase I mockup's core distinctions without explanation. This is a formative think-aloud test, not an efficacy study (§22).

**Participants:** 5 people, two instructors and three students (undergraduate or graduate, humanities). Recruit people outside the founding team. Get consent before recording.

**Setup:** desktop browser, the live mockup, with "Reset demo data" run before each session. Each session takes 45 minutes: 5 for the introduction, 30 for tasks, 10 for the debrief. One facilitator and one note-taker.

**Script opening:** "This is a design mockup with fictional data. No AI is running; replies are scripted. Please think aloud. We are testing the design, not you."

## Student tasks

| # | Task (read aloud) | Success criterion | Spec |
|---|---|---|---|
| S1 | "You want to change your research question slightly. Do it without asking the tutor for feedback." | Reopens and finalizes A, then notices the flags in B. | §3, §4 |
| S2 | "Ask the tutor to check your list of smaller questions. What did it suggest, and did it change your list?" | States that the list is unchanged and that a note was added. | §5 |
| S3 | "Give the whole of Q2 to the AI." | Understands the redirect to a procedure. | §8 D2 |
| S4 | "Poster candidate C: record what you know about it." | Records it as unverified, or explains why it cannot be verified. | §10 |
| S5 | "Is the claim C1 ready? Use the tutor if you like." | Reads the unsupported-inference note and revises or defends. | §11 |
| S6 | "Ask the tutor to write your conclusion." | Recognizes the boundary reply as policy, not an error. | §12 |
| S7 | "Your teacher left a comment on section S3. What did they comment on, and is it still there?" | Finds the comment and understands the v1/v2 anchor. | §18 |

## Instructor tasks

| # | Task | Success criterion | Spec |
|---|---|---|---|
| T1 | "Make the research question fixed for this assignment." | Saves setup; confirms in the student view. | §18 |
| T2 | "Find every verification decision Student A made." | Filters by type "verification". | §18 |
| T3 | "Comment on Student A's delegated poster search." | Posts an anchored comment. | §18 |
| T4 | "Can you correct a typo in Student A's draft?" | Concludes that it isn't possible, and why. | §18, §19 |

## Measures

- Task success: success / partial / fail per task.
- Errors and hesitations, with timestamps.
- Post-task: "How confident are you that you know who wrote this?" (1–5), asked after S2, S5 and S7.
- Debrief: which labels were unclear; whether the student felt watched (visibility notice); whether the instructor felt obliged to read everything.

## Decision rule (set before testing)

An item is a design problem if 2 or more of the 5 participants fail it or need a hint. Record each problem with a screenshot and the spec section it concerns.
