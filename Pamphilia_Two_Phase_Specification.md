# Pamphilia

*For the love of knowledge.*

**Two-phase product, methodological and implementation specification**

## Brand identity and intellectual origins

**The name.** Pamphilia evokes the Greek roots pan (all, everything) and philia (love, friendship, affinity). For the project, we adopt the expansive reading “love of everything”: openness to the world as an object of inquiry and a desire to understand it. This is a deliberate brand interpretation, rather than a claim that the literary name literally translates as an abstract noun. In Mary Wroth’s work, the name is conventionally glossed as “all-loving.”

**Pamphila of Epidaurus: the scholar.** A first-century Greek woman scholar and historian, Pamphila compiled Historical Notes in thirty-three books, of which only fragments survive. Her work drew on the collection of intellectual and historical material, including learned conversations. She represents the researcher who gathers, preserves and organizes knowledge and gives it an authorial form. The brand recalls her name without implying that Pamphilia is its historically attested spelling.

**Pamphilia in Mary Wroth: the heroine.** In Lady Mary Wroth’s prose romance The Countess of Montgomery’s Urania and sonnet sequence Pamphilia to Amphilanthus (1621), Pamphilia is a queen and poet who reflects on her own experience, desire, judgment and moral commitments. Wroth reverses the conventional Petrarchan configuration by making a woman the speaking and interpreting subject rather than merely the object of a lover’s gaze. The labyrinth motif evokes deliberation and the difficulty of finding one’s own way. This is a literary association with independent reflection and authorship, not an assertion that the heroine allegorizes scientific research.

**Brand rationale.** The two figures bring together the accumulation and organization of knowledge, independent intellectual judgment, and authorship. Pamphilia therefore names a research education environment devoted to learning through inquiry and to the researcher’s ownership of the knowledge they produce. The tagline, For the love of knowledge, expresses this ethos.

*Brand status: selected for project documentation; trademark, company-name and domain clearance remain pending before public commercial launch.*

### Selected references

- [Oxford Classical Dictionary, “Pamphila, of Epidaurus”](https://academic.oup.com/edited-volume/61673/chapter-abstract/549687180)
- [Society for Classical Studies, “Pamphila’s Historical Commentaries”](https://classicalstudies.org/pamphilas-historical-commentaries)
- [Poetry Foundation, “Lady Mary Wroth”](https://www.poetryfoundation.org/poets/mary-wroth)
- [Mary Wroth, Pamphilia to Amphilanthus, Renascence Editions (1992 transcription and introduction)](https://emls.artsci.utoronto.ca/iemls/resour/mirrors/rbearold/mary.html)

---

# AI-Assisted Research Methods and Academic Writing

**Two-phase product, methodological and implementation specification**  
Version 0.4 | Founders’ working document | 10 December 2026 | Pamphilia

## 1. Product decision and development scope

Build the general research tutor first, without discipline-specific tutors. It must be independently useful for real research and writing, not a demonstration of a future product. The core is designed for humanities and qualitative social research, initially with text-based, non-sensitive projects. Two founders have complementary responsibilities: methodological development and software engineering. The full disciplinary expansion is a second phase, gated by evidence of usability, pedagogical value and sustainable operating costs.

The original version 0.2 is the basis of the detailed dialogue sequences and teaching examples retained below. This specification supersedes its seven-stage architecture, not its pedagogical commitments. It adds research foundations, synthesis, research claims, material and person records, and two deployment modes. The project name is Pamphilia; legal clearance remains pending. The separate market report addresses demand and positioning.

**Product definition:** A dialogic research and writing environment in which learners conduct their own inquiry, practice research reasoning, build a reusable evidence base, and independently write academic texts, with bounded AI assistance and optional instructor supervision.

| Phase I — pilot and deployable core | Phase II — incremental expansion |
|---|---|
| Complete A–I workflow; general methodological guidance; source/material and historical-person records; researcher-defined classifications; linked evidence, findings, claims and synthesis; independent writing and export. | Independently validated method packages that plug into the same plan, records, dialogue and synthesis; discipline-specific criteria, guidance, examples and tools. |
| Standalone researcher and separate instructor interfaces; course invitations; initial Canvas/LTI integration track. | More LMS deployments, discipline-specific input views, improved retrieval and optional multimedia/qualitative data tools after safeguards. |
| No separate discipline-specific trainers, no survey or statistical teaching, no sensitive fieldwork data. | Humanities and qualitative empirical modules only; basic computational utilities as needed. Surveys, advanced statistics and experiments outside current scope. |

**Core principles.** The researcher formulates and owns the question, decomposition, procedures, interpretation, claims, outline and prose. AI gives feedback on request, executes bounded delegated operations and supports local editing; it does not write the submission. Independent verification applies to delegated research results. A methodological checklist is never imposed where a brief conversation suffices. Research depth depends on the project, not the number of enabled features.

**Decision on Phase I:** include both material and person cards from day one. They demonstrate durable research organization even without disciplinary packages; implement generic custom fields and links rather than a separate historical database. Retain the full process of instructor review with explicit visibility notices, but do not require instructors to read every interaction. No automatic grading, AI-detection scores or participation metrics as proxies for learning.

## 2. Research architecture — Phase I

```mermaid
flowchart TD
  A[A · Research Question] --> B[B · Research Question Decomposition]
  B --> C[C · Research Foundations]
  C --> D[D · Operational Research Planning]
  D --> E[E · Conducting Research]
  E --> F[F · Research Synthesis]
  F --> G[G · Argument Development and Text Outline]
  G --> H[H · Independent Writing]
  H --> I[I · Editing and Bibliography]
  E -.-> D
  F -.-> E
  C -.-> B
```

Stages are a scaffold, not nine compulsory forms. For a short essay, foundations may consist of a brief check of assigned readings, concepts, methods and material; synthesis may be a short review of a handful of notes. For a thesis, these may be extended working environments. Preliminary exploration may precede the final question. Revisit and revise foundations, decomposition or plan whenever the evidence demands it. Changes flag affected outputs rather than rewriting them.

| Stage | Researcher-approved output |
|---|---|
| A–B | Principal and intermediate research questions, logical dependencies. |
| C | Adequately grounded selection of literature, concepts, methods, sources and corpus principles. |
| D | Procedure sequence, responsibilities, dependencies and verification plan. |
| E | Research records and findings, evidence and unresolved issues. |
| F | Reorganized findings; substantiated claims, their limits and conceptual significance. |
| G | Research argument and author-created outline. |
| H–I | Independently authored draft, revisions and bibliography. |

Every item is editable, versioned and linked to its sources. All stages may request explanation, review, reply, revision or finalize without review. Necessary verification and instructor-approved checkpoint rules still apply. The generic tutor uses methods as methodological knowledge, not as separate discipline-specific interfaces in Phase I.


## 3. Universal dialogue cycle and AI operating modes

The following cycle is reusable at every stage, including individual procedures and essay sections. The tutor introduces the next intellectual operation briefly, invites the student's contribution, and makes feedback available on request. Explanations and examples are available on demand, preferably using a different object from the student's assigned material.

```mermaid
flowchart TD
  S[Initial researcher contribution] -->|Optional| A[AI review]
  A --> R[Researcher response and discussion]
  R -->|Continue| A
  R --> V[Revise or retain contribution]
  V --> O[Researcher-approved output]
  S -->|No feedback requested| O
  V -->|Further feedback| A
```

The student may finalize without requesting feedback and may retain their original contribution after feedback. This option does not bypass mandatory verification of delegated evidence or instructor-configured checkpoints. The system must not silently overwrite a student contribution.

| AI mode | Permitted function |
|---|---|
| Tutor | Explain methods, introduce intellectual operations, provide examples on other material, ask guiding questions. |
| Reviewer | Evaluate a student contribution against relevant criteria; identify missing steps, counterarguments, or weaknesses without completing it. |
| Research assistant | Execute explicitly delegated procedures; return traceable results and uncertainty for student evaluation. |
| Editor | Review student-authored prose; identify revisions and offer bounded local suggestions on request. |

**Standard conversational behavior**

- Start with one clear, actionable invitation, not a long checklist. Display further criteria as expandable guidance.
- When the student asks for feedback, identify what works, focus on the most consequential issues, explain why they matter, and invite the student's response. Avoid generic praise or mandatory revisions.
- If the student disagrees, address the substance of the objection, concede errors where appropriate, and distinguish methodological disagreement from factual error.
- If the student is stuck, explain the operation, offer a question or an analogous example, and invite another attempt; do not generate a submission-ready answer to a protected task.
- If feedback is accepted, the student edits the working output or explicitly approves a permitted suggested change. Preserve versions and dialogue. If rejected, retain the student's version and move on when they choose.

## 4. Project setup and Stage A — Research question

### Project setup

Collect only the information needed to start: assignment instructions or topic, object(s) of analysis, and any instructor-provided research question. Add essay length, academic level, discipline, citation style, required readings, deadline, and AI-use restrictions as relevant. Support uploads of texts, images, scholarly publications, and other source materials. Distinguish files actually accessible to the tutor from materials merely named by the student.

**Dialogue opening:** “What are you investigating? You can upload the assignment or tell me about the work or material you have chosen.” If the assignment supplies a question, display it, confirm that it is fixed if required, and offer to begin Stage B. Do not force reformulation. If no question is supplied, begin A.

### Stage A. Research question formulation

**Student task:** Identify the object, articulate a research problem rather than a topic, and formulate an initial question. The student may refine the scope after preliminary familiarization with the material.

**Dialogue sequence**

| Turn / trigger | Tutor behavior and example wording |
|---|---|
| Opening | “What would you like to find out about your chosen material? Formulate a question that your essay will answer.” |
| If the student provides a topic | “You have identified a subject. What relationship, problem, or uncertainty about it would you like to investigate?” |
| Feedback requested | Examine clarity, specificity, researchability, analytical potential, appropriateness to the object, available sources, time, and essay length. “What evidence could help you distinguish between possible answers?” |
| Student responds | Address the student's reasoning; discuss alternative scopes if asked. Do not choose the final question. |
| Finalization | Save the student's chosen formulation as the principal question, mark it fixed or revisable according to the assignment, and offer Stage B. |

**Illustrative exchange** (fictional student; not a model answer to an actual assignment)

Student: “I want to write about Soviet hygiene in Zoshchenko.”

Tutor: “That is a topic. Are you interested in what the story tells us about hygienic practices, or in how those practices contribute to its literary effects? What would you like to establish about the relationship?”

Student: “What role does the Soviet project of hygienic education play in the production of comedy in ‘The Bathhouse’?”

Tutor: “Would you like feedback on this formulation or to save it and begin breaking it down?”

**Output and transition:** Student-approved principal question linked to the chosen object and assignment constraints. Later revisions flag affected intermediate questions, procedures, findings, and essay sections.

## 5. Stage B — Research question decomposition

**Objective:** Teach the student to construct a logical sequence of questions whose answers together provide a basis for answering the principal question. Decomposition concerns the production of knowledge, not the presentation of findings to a reader.

**Student task:** After initial acquaintance with the object and relevant materials, independently formulate intermediate questions. No fixed number or universal list is required. The order should reflect logical dependencies; some questions can be investigated in parallel.

### Dialogue sequence

| Turn / trigger | Tutor behavior and example wording |
|---|---|
| Opening | “What would you need to establish before you could answer your main question? Write a sequence of smaller research questions. You can revise the order later.” |
| Explanation requested | Explain the difference between a list of topics, a sequence of research questions, and an essay outline. Offer an analogous example, not a decomposition of the student's assigned object. |
| Feedback requested | Review the student's existing decomposition. Use the six questions below, addressing only consequential problems. Do not replace the sequence. |
| Student responds | Discuss the specific issue: missing intermediate question, redundancy, logical dependency, or mismatch to the object. The student may reject feedback. |
| Finalization | Save the approved sequence, with accepted AI suggestions marked or attributed; if unchanged, retain the original. Offer Stage C. |

**Review criteria**

- Is the proposed sequence of intermediate research questions logically coherent?
- Are any intermediate questions missing?
- Does the answer to each question provide a sufficient basis for addressing subsequent questions that depend on it?
- Are any questions redundant, too broad, or insufficiently specific?
- Does the decomposition adequately account for the specific characteristics of the material under investigation?
- Will answering all the intermediate questions enable a well-supported answer to the principal question?

**Illustrative review:** A student moves directly from identifying visual resemblances to deciding that an artwork parodies an earlier form. The tutor asks: “What would establish the relationship to the earlier form before you characterize it as parody? Is an intermediate question missing?” The student decides whether to add a question, revise the order, or defend the original approach.

**Output:** Ordered or dependency-linked intermediate research questions, each with a stable identifier. Retain the student's initial and approved versions and any accepted AI suggestions. The student need not write a separate report about every change.

## 6. Stage C — Research Foundations (general tutor only)

Before systematic research, establish why these materials and methods can answer the question. Four connected activities are available as short conversations or longer working notes; no mandatory four-panel completion. The researcher may already have the necessary foundations. The instructor can supply a theory, reading list, object or method. Preliminary explorations are allowed and may prompt revision of A and B. These are general review competencies in Phase I, not four specialist tutors.

| Activity | Opening question | Review and expected output |
|---|---|---|
| Literature | “What is already known about your question, and what do you need to establish from scholarship?” | Purpose of review (subject, debate, historiography, concepts, methods); distinguish an annotated reading list from a synthesis. Record relevant known work, gaps and scope. |
| Conceptual basis | “Which concepts or distinctions do you need in order to analyze this material?” | Review fit, assumptions and limits; evaluate previous applications. If limited, adapt, combine, replace or develop an alternative; retain the student's rationale. No need to force a theory onto every project. |
| Methodological basis | “Which analytical operations could yield the knowledge you need, and why?” | Review method–question fit, feasibility, evidence; consider precedents on the same topic and methods used with other material. Combining methods is a design decision, not a separate mixed-methods module. |
| Material selection | “What evidence could allow you to answer the question?” | Define boundaries, selection principles and strategy before collection; assess gaps, coverage and limitations, then construct the corpus if required. |

### Adaptive Socratic scenarios for identifying materials

Use the scenario appropriate to the actual question; the tutor adapts follow-up to the researcher's answer rather than asking all questions in sequence. A project may combine scenarios. The tool must distinguish potential sources from confirmed, accessible sources.

| Starting point | Question sequence |
|---|---|
| Historical activity, event or process | What are you studying? Who was involved? What did they do? What products did the activity generate? What direct and indirect evidence could it leave, and who produced it? Where might it be found? |
| A selected work | Which aspects matter to the research question? What can analysis of the work itself establish? What additional knowledge is needed? What contextual or comparative materials could supply it? What is already familiar? What remains to find, and where? |
| Contemporary social or cultural process | Which aspects need investigation? Through what practices, interactions or manifestations can they be studied? What evidence exists? What cannot be established from existing evidence? What further material would be needed, and how could it be obtained or generated? |
| A corpus of cultural materials | What phenomenon is to be studied across works? In what kinds of works? Which boundaries and relevant variations? What selection principles will capture them? Where can materials be located? |

Historical archival guidance includes distinguishing products of an activity from testimony about it; locating collections using knowledge of institutional document production; finding aids, archival references and records of unsuccessful searches. These belong in guidance and ordinary repository tools, not an Archival Research Tutor. In the pilot, contemporary questions can be discussed, but actual collection of sensitive participant data is out of scope.

**Output:** A short or extended researcher-approved foundation note linked to the question, material records and procedures. Ask whether any question needs revision before proceeding. For a small assigned essay, a brief statement of the already supplied foundations is sufficient.


## 7. Stage D1 — Identify and sequence research procedures

**Objective:** Translate the decomposition into an operational research plan. The student must first determine what needs to be done, without yet deciding what to delegate to AI. A question may require several procedures; a procedure may support several questions.

**Planning sequence:** Intermediate questions → specify and sequence procedures → allocate responsibilities → design verification → execute the plan. Return to the decomposition if a necessary intermediate question emerges.

**Possible procedures:** Select relevant material from prior coursework; identify knowledge gaps; determine additional contextual needs and approximate quantity; search for and select sources; extract and organize information; select methods and analytical parameters; analyze object and context; compare materials; evaluate evidence; formulate intermediate conclusions and synthesize findings. This is a repertoire, not a mandatory sequence.

### Dialogue sequence

| Turn / trigger | Tutor behavior and example wording |
|---|---|
| Opening | “You have established what you need to find out. What would you actually do to answer these questions? List the procedures in the order you would carry them out.” |
| Existing knowledge | “Which specific works, sources, concepts or arguments do you already know that could help? Which passages or examples will you need to return to?” |
| Knowledge gaps | “What is missing? What type and approximate amount of additional material would be enough to address the gap?” |
| Analysis and dependencies | “Once you have the materials, what will you do with them? Which procedures depend on the results of earlier ones?” |
| Feedback requested | Check fit to questions and objects, missing or redundant procedures, methods, dependencies, scope, feasibility, and evidentiary value. |
| Finalization | Save the student's procedure sequence, link procedures to question IDs, and offer allocation of responsibilities. If a missing question emerges, offer to revisit B. |

The student independently identifies relevant passages and examples in assigned or previously studied materials. AI may guide the method but must not perform that selection in the default learning mode. Avoid asking students to restate the same information: existing materials and gaps should be recorded as annotations on the relevant procedures.

## 8. Stage D2–D3 — Allocate responsibilities and design verification

### D2. Division of labor

After the procedures are established, the tutor displays the same list, with an editable responsibility field for each item: Student independently; Student with AI review; Student + AI (specify respective operations); AI performs a defined procedure, subject to permitted use. No minimum proportion of AI use is required. Protected operations are governed by the course or default learning policy.

**Dialogue opening:** “Which of these procedures will you carry out yourself? Where would AI make the research more effective? For shared tasks, specify what you will do and what AI will do.”

If a student delegates an entire research question, ask them to identify a concrete procedure instead. If they delegate work with already studied material or a protected interpretive or authorial task, explain the constraint and offer methodological support. When feedback is requested, assess feasibility, the need for subject expertise, learning value, risks, and whether checking the result would cost more than doing the task independently.

**Output:** Student-approved allocation on the existing procedure list, with no duplicate entry of the procedures.

### D3. Verification design

Before conducting research, the student plans the verification appropriate to every delegated research operation. Only fully or partly delegated procedures appear in this view; the tutor distinguishes optional feedback from research results that require verification.

**Dialogue opening:** “For the procedures you have entrusted to AI, how will you decide whether the results are accurate, relevant, and adequate? Specify the checks you will actually perform.”

| Dimension | Example of a task-specific check |
|---|---|
| Factual accuracy | Open the original source or collection record; check authorship, date, quotation, page, or transcription against the original. |
| Analytical relevance | Determine whether the material answers the relevant question and belongs to the right historical period, social environment, or analytical category. |
| Adequacy / sufficiency | Decide whether evidence is precise and sufficient for the task; identify what remains missing and whether more research is needed. |

**Feedback and response:** If the student proposes only “ask AI to double-check,” explain that AI's confirmation is not independent verification. Invite an independent method. If evidence is inaccessible, plan a different source or record that the claim cannot be established. When asked for feedback, review the plan in relation to the specific delegated operations and their risks. Allow revision and student approval.

**Output:** One integrated operational plan linking questions, procedures, materials, responsibilities, dependencies, and verification. The system reuses it in E and permits revisions as research unfolds.

## 9. Stage E — Conduct research: object, context, relationship

The plan becomes an actionable workspace. The student can execute procedures in the planned order or in parallel where appropriate. There are three types of research activity, which may recur throughout the project and contribute to multiple questions.

| Research activity | Opening invitation and tutor role |
|---|---|
| E1. Object analysis | “What have you observed in the object that bears on this question? Choose the aspects and analytical methods that matter.” Tutor offers method guidance or feedback; research assistant may execute explicitly delegated extraction, transcription, or classification. |
| E2. Selection and analysis of contexts | “Which contextual materials can help you address this question? What do you already know, and what remains to be established?” Tutor recalls the student's own plan; AI may search for additional sources, investigate references, extract information, or organize material as delegated. |
| E3. Relating object to context | “What does your contextual research enable you to see in the object that you could not establish before? Which evidence supports that relationship?” Reviewer may challenge unsupported connections or suggest counterarguments; interpretation remains the student's work. |

**E1: object analysis.** The student chooses the method: close reading, formal analysis, examination of narrative structures, comparison, visual or rhetorical analysis, or another appropriate approach. The tutor should not prescribe a single method (for example, film analysis need not focus on camera position if sound or rhythm is more relevant). Keep observations distinct from interpretations and link them to the object, including page, line, or timecode where available.

**E2: contextual research.** Distinguish previously studied materials (independently selected and analyzed by the student) from additional contextual sources located or processed with AI assistance. The research assistant should return evidence and precise source locations where accessible; explicitly say when it has not consulted an original source. Plausible links, historical explanations, and possible attributions are hypotheses until checked.

**E3: interpretive relationship.** Students decide which similarities and differences matter, distinguish direct borrowing from typological similarity, and establish what historical knowledge adds to an interpretation. A correct factual detail may be irrelevant; a relevant historical fact may have little interpretive value. The tutor should ask for the evidentiary basis of substantive claims rather than supply the interpretation.

**Dialogue at each activity:** Invite the student's observation or delegated instruction; provide the requested type of help; initiate verification if AI performed a research operation; invite the student's assessment and possible correction; offer feedback on the student's finding; save the approved result. If new evidence changes the plan, offer to return to the relevant procedure or intermediate question. Do not force completion of all three activities for each question.

## 10. Stage E — Procedure execution, verification, and findings

**Execution:** planned procedure → independent work and/or delegated work → verification of delegated results → student assessment → approved output. Unverified results remain excluded or open hypotheses; repeat the affected task when necessary.

For shared work, both applicable branches are used; verification applies to the AI contribution. Independent research can also be reviewed for evidence quality. A research item may remain unresolved without preventing progress on unrelated items.

### Dialogue sequence for a delegated procedure

| Turn / trigger | Tutor behavior and example wording |
|---|---|
| Delegate | Display the agreed task and scope. “What additional material should I locate, and what would make it relevant?” Ask only if the task is insufficiently specified. |
| Return results | Supply bounded findings, source references, passages or locations where available, and uncertainty. Distinguish consulted sources from suggested sources. |
| Verify | Recall the student's D3 plan. “Please check the original source. Does it actually support the claim? What makes it relevant here?” |
| Student responds | Record their check and decision: verified, partly supported, contradicted, unverified, or irrelevant. If a search is refined, repeat only the affected task. |
| Assess sufficiency | “Does this material provide enough evidence for the procedure, or is further research needed?” Do not equate quantity with quality. |
| Save | Student records the finding or open issue, with sources and limitations. Offer feedback and further dialogue if requested. |

### E4. Verification and E5. Findings

Verification is embedded within each delegated task, not postponed to the end of research. The tutor must not mark an AI claim as independently verified based on its own confidence, repetition, or citations alone. The student may record an uncertain attribution as a hypothesis, but it cannot silently become established evidence. The system should flag missing or conflicting sources and permit discarding results.

When a procedure is finished, the student formulates a finding and connects it to supporting evidence. When the relevant procedures are complete, the student answers the associated intermediate question in their own words. The research workspace distinguishes source evidence, observations, hypotheses, established findings, and unresolved questions. The system may organize these records but should not compose the final interpretation.

**Output:** A structured set of student-approved findings, linked to intermediate questions and supporting evidence, ready for use in F.

## 11. Stage F — Research Synthesis and Development of Research Claims

This is not a text generator, nor an automatic summary of accumulated records. The workspace enables researchers to reconsider and reorganize the material around emerging intellectual problems. Do not prescribe a taxonomy of groupings. The researcher selects individual sources, excerpts, notes, findings and existing claims from the repository, creates named groups, rearranges membership, and may split, combine or discard groups. One item can belong to several groups; references point to original records rather than copied data. An optional group memo is sufficient; do not impose an individual-material card on a group.

| Operation | Dialogue invitation and review |
|---|---|
| Review and calibration | “Which findings now seem most significant? Which remain provisional, overlap, contradict one another, or require more evidence?” Review scope, strength and relevance without numerical certainty scores. |
| Group and regroup | “Bring together the materials and findings that you think belong together. What makes this grouping productive?” The researcher creates and names groups; AI can review their rationale or retrieve candidates on request. |
| Reassess | “What do you see through this grouping that was not apparent when you studied each material separately?” Examine unexpected connections, outliers, missing evidence and previously overlooked observations. |
| Develop and substantiate claims | Open a claim workspace using the operation below. |
| Conceptual reassessment | “What does this change in your understanding of the problem? Does your initial conceptual framework still work?” Return to C or E if necessary. |

### Claim workspace — available in E as well as F

The researcher brings selected sources, excerpts, observations, established facts, identified relationships and findings into a working set. They can start with an intuition or start from the materials. They formulate their own tentative claim and the reasoning that connects it to the evidence. The AI reviewer examines the actual selected records, not an invented model or a general essay prompt. This is a general intellectual operation, not a historical reconstruction tutor.

```mermaid
flowchart TD
  M[Selected materials and findings] --> H[Researcher intuition or hypothesis]
  H --> C[Proposed claim and reasoning]
  C --> R[Optional AI review and discussion]
  R --> V[Reconsider evidence or revise claim]
  V -->|More evidence needed| M
  V --> O[Researcher-approved substantiated claim]
  O --> B[Broader conceptual or interpretive significance]
```

**Review criteria:** clarity of the claim; relevance and sufficiency of evidence; missing inferential steps; distinction between sequence and causation, resemblance and influence, testimony and fact; alternative interpretations; scope of generalization; counterevidence; what additional research would distinguish competing claims; contribution to broader understanding. Never infer that a claim is established because the model considers it plausible. Review and final approval are distinct from source verification.

Example (fictional research design): the student proposes that the comedy in Zoshchenko's “The Bathhouse” arises from discrepancies between Soviet hygienic norms and practices. They select relevant historical scholarship, posters and observations about scenes. The tutor reviews: “Your evidence may establish a discrepancy, but what demonstrates its role in the story's comedy rather than merely its historical setting? Which features of the literary form support the interpretation?” The student returns to the story, identifies relevant formal evidence, and revises the claim. The tool must not supply a finished literary interpretation.

**Output:** Researcher-approved groups and calibrated findings, linked claims with supporting and conflicting evidence, limitations and further research tasks, and a statement of the emerging intellectual contribution. Only then proceed to G: construct the argument and plan the text. Reorganization and claim development may repeat throughout a long project; do not conflate synthesis with the final outline.


## 12. Stages G–H — Essay outline and independent drafting

### G. Construct the essay outline

The student translates the logic of discovery into the logic of argumentation. The sequence of research procedures need not become the sequence of the essay. The student chooses a thesis, relevant findings, evidence, section functions, order, omissions, and approximate word allocations.

| Dialogue trigger | Tutor behavior and example wording |
|---|---|
| Opening | “Now that you have conducted your research, what is your answer to the main question? Which findings are essential to making that answer convincing?” |
| Outline | “Create your own outline. What should each section establish for the reader, and which evidence will it use?” Display relevant findings without composing an outline. |
| Feedback requested | Check thesis–question alignment, support, sequence, section function, proportion of context to analysis, duplication, gaps, and feasibility within the word limit. |
| Student responds / finalizes | Discuss proposed changes; retain the student's outline and connect each section to relevant findings. |

**Example:** The student proposes a long chronological history before any textual analysis. The reviewer might ask whether the reader needs all that history at the start, or whether parts could accompany the analysis they explain. The tutor does not restructure the essay automatically.

### H. Write each section independently

The writing workspace is populated from the student's approved outline. Each section shows its intended function, selected findings, evidence, citations, provisional word budget, and current student-authored draft.

| Dialogue trigger | Tutor behavior and example wording |
|---|---|
| Opening | “Write this section in your own words. Your notes and selected sources are available beside the editor.” |
| Student is stuck | Ask what the section must establish, which evidence matters, or where the reasoning is unclear. Offer a methodological explanation or unrelated example, not a paragraph for submission. |
| Feedback requested | Assess logical coherence, analytical depth, relationship between claims and evidence, clarity, terminology, precision, repetition, and fulfillment of section function. Prioritize a small number of substantive issues. |
| Student responds | Discuss the feedback; invite the student to make revisions in the editor. Do not convert notes into finished prose or write replacement paragraphs. |
| Finalization | Save the revised or retained section. Offer the next section or allow work in another order. |

**Outputs:** A student-generated outline and a complete independently authored essay draft. Feedback at G and H is optional; the student may revise earlier research or structure when needed. No AI drafting, ghostwriting, or automatic paragraph completion is permitted in the default mode.

## 13. Stage I — Editing, length, language, and bibliography

Stage I operates on a complete student-authored draft. Editing is a learning activity: the student decides how to improve the text, not simply how to accept an AI rewrite. Each substage supports feedback, discussion, revision, and finalization.

| Substage | Dialogue opening and review behavior |
|---|---|
| I1. Substantive editing | “Read your essay as a whole. Would you like feedback on the argument and structure?” Check question–thesis–conclusion alignment, evidence, section relationships, contradictions, repetition, and balance of context and analysis. Suggest revisions by identifying the issue and location, not rewriting the essay. |
| I2. Editing for length | “Your draft is [actual word count] words; the requirement is [target]. Would you like to identify places where it could be shortened?” Show the actual excess and potential reductions. Distinguish removable detail, duplication, and indispensable argument/evidence. |
| I3. Language and style | “Would you like feedback on grammar, terminology, or clarity?” Display local suggestions alongside original wording. Student accepts, rejects, or modifies each change; preserve versions. Do not replace whole sections with AI prose. |
| I4. Citations and bibliography | “Let us compare the sources cited in your draft with your source records.” Check missing references, incomplete fields, duplicates, quotation locations, citation format, and matching of citations and bibliography. Never invent bibliographic information. |

**Illustrative editing dialogue**

Student: “My essay is 1,740 words and the maximum is 1,500. Can you cut it down?”

Tutor: “You need to remove at least 240 words. I can identify passages to condense or remove and explain the consequences for the argument. Would you prefer to review repetitions first or the balance of historical context and analysis?”

Student: “Review the context sections.”

Tutor: Identifies specific passages from the student's actual draft, explains why they may be redundant or disproportionate, and estimates savings. The student selects changes and rewrites or removes passages. If local wording is requested, show a bounded edit side by side, rather than a replacement essay.

**Bibliography behavior:** Build citations from verified or student-provided metadata; format them in the required style. Distinguish consulted and cited sources according to the assignment. If publication details cannot be verified, flag the missing fields and ask the student to consult the source. Never attribute a quotation to a work on the basis of AI inference alone.

**Output and completion:** Final student-approved essay and bibliography, updated word count, record of revisions, and any unresolved citation or verification warnings. Export on demand. Do not claim that completion proves the quality or authenticity of the essay.

## 14. Worked example — Zoshchenko's “The Bathhouse”

This is an illustrative research design, not an interpretation of the story or a template for every assignment. It can be shown when a student asks how to turn a question into a plan. The example is drawn from Week 3, “Hygiene and the Scale of Backwardness,” of the course *Making the Soviet Body: Health, Gender, and Everyday Conduct*. It assumes that the student has already worked with the assigned materials below.

### Assigned materials for the class session

**Primary source**

Zoshchenko, Mikhail. “The Bathhouse.” 1925. In *Nervous People and Other Satires*, 131–34. Bloomington: Indiana University Press, 1963. https://soviethistory.msu.edu/1924/workers-clubs/workers-clubs-texts/zoshchenkos-bathhouse/

**Visual materials**

*Soviet Posters*. TriCollege Libraries Digital Collections, Swarthmore College Peace Collection. https://digitalcollections.tricolib.brynmawr.edu/collections/soviet-posters

*Soviet Health and Hygiene Posters: Selected Online Corpus, 1919–1988*. Course handout.

**Required scholarship**

Gradskova, Yulia. “Informing Change: ‘Total Hopelessness’ of the Past and the ‘Bright Future’ of the ‘Woman of the East’ in Soviet Pamphlets.” In *Soviet Politics of Emancipation of Ethnic Minority Woman: Natsionalka*, 67–81. Cham: Palgrave Macmillan, 2018.

Pollock, Ethan. “Either Socialism Will Defeat the Louse or the Louse Will Defeat Socialism.” In *Without the Banya We Would Perish: A History of the Russian Bathhouse*, 119–56. New York: Oxford University Press, 2019.

Starks, Tricia. “The State: Diagnosing, Monitoring, and Disciplining.” In *The Body Soviet: Propaganda, Hygiene, and the Revolutionary State*, 37–69. Madison: University of Wisconsin Press, 2008.

**Supplementary reading for graduate students**

Michaels, Paula A. “Medical Propaganda and Cultural Revolution.” In *Curative Powers: Medicine and Empire in Stalin’s Central Asia*, 46–72. Pittsburgh: University of Pittsburgh Press, 2003.

In the example below, the student selects Starks, Pollock, and the posters as relevant to the research question. These are familiar course materials, not sources discovered or selected by AI. The student independently identifies pertinent passages and examples in them.



**Principal question:** What role does the Soviet project of hygienic education play in the production of comedy in Zoshchenko's “The Bathhouse”?

**Possible decomposition**

1. What ideas about personal hygiene and its social significance were promoted in Soviet culture in the 1920s?
2. Which of these ideas and associated practices are relevant to the situations depicted in the story?
3. What discrepancies emerge between normative ideas and the everyday practices represented in the story?
4. How are these discrepancies articulated through the literary form of the story?
5. How do these discrepancies contribute to comedy, and what becomes the object of comic representation?

**D1–D3: illustrative operational plan**

| Procedure and question | Student's work | AI's work and verification |
|---|---|---|
| P1 · Q1: Select familiar materials | Reread Starks and Pollock; independently locate pertinent passages and select posters studied in class. | None. |
| P2 · Q1: Supplement material if needed | Identify gaps; specify 2–3 additional 1920s posters on public bathing or cleanliness; reconstruct norms from evidence. | Locate candidates with provenance and dates. Student opens original catalog records, verifies content and chronology, judges relevance and sufficiency. |
| P3 · Q2: Connect practices to episodes | Reread story; locate relevant passages in Pollock; identify details requiring context and decide what additional evidence is needed. | If necessary, locate 1–2 additional historical accounts; student checks original text, dates, locations, and applicability to the specific episodes. |
| P4 · Q3: Compare norms and practices | Identify and interpret significant discrepancies, distinguishing incidental details. | None. |
| P5 · Q4: Close reading | Choose analytical parameters; analyze narrative form, language, and relevant literary devices; select textual evidence. | None. |
| P6 · Q5: Interpret comedy and synthesize | Examine comic effects, object of comedy, and relation to historical context; answer principal question. | None. |

The additional materials are conditional, not a required quota. The student's verification must establish not merely whether a poster exists, but whether it adds evidence relevant to the story. A later historical account cannot automatically establish a practice in 1925. In this example, AI is used for targeted contextual research, not immanent textual analysis, interpretation, or writing.

## 15. Worked examples — visual genealogy and historical annotation

### A. From a question to a research procedure

**Intermediate question:** Which historical visual forms and works does the artist reference? This question could be part of an inquiry into the afterlife of the mass ornament in post-Soviet art or cinema (for example, Belyaev-Gintovt or Dykhovichny's *Moscow Parade*). This is an example of allocation, not an asserted historical relationship.

| D1. Sequenced procedures | D2. Responsibility | D3. Verification if delegated |
|---|---|---|
| Identify significant visual elements | Student | — |
| Select examples from previously studied materials | Student | — |
| Identify gaps in comparative material | Student | — |
| Locate additional historical examples | AI, within student-defined scope | Student checks original collection records, dates, authorship, provenance, relevance. |
| Compare selected works | Student + AI: student defines parameters; AI organizes observations | Student examines originals; checks observations and distinguishes significant from incidental similarities. |
| Establish nature of relationship | Student | — |

The sequence must allow for Soviet and non-Soviet precedents where relevant; formal resemblance does not establish a direct intertextual relationship. The student selects analytical methods (composition, rhythm, color, sound, framing, etc.) rather than being required to apply all of them.

### B. Historical and cultural annotation of a literary passage

For research involving post-Soviet representations of childhood (e.g., Petrushevskaya's *Young Berries* or a poem by Boris Khersonsky), the student may identify a particular quotation, cultural reference, institutional term, or practice whose meaning requires additional research. The tutor must not assert features of a work it has not read. The dialogue below is hypothetical and deliberately does not attribute a real quotation or identify an actual song.

Student: “A character sings a song about pilots. Can you identify the song from this fragment and the historical period?”

Research assistant: “The description is insufficient for a definitive attribution. I can look for candidate songs that match the wording and date. I will distinguish candidates from confirmed matches and provide sources where accessible.”

Student: “Candidate A exists, but the words do not match the passage. Candidate B is from a later period. Neither can support a direct attribution. Please narrow the search to material available by the date of the episode.”

Tutor: “You have separated existence, chronological relevance, and evidence of attribution. If no match can be established, retain the reference as unidentified. Does the broader cultural repertoire still contribute to your interpretation?”

Student: Saves their verified observations and independently determines whether the context has interpretive value.

**Principle:** Accuracy, relevance, and interpretive value are distinct. Failure to establish an attribution is a legitimate result; it is not a reason to invent one.

## 16. Researcher workspace and repository

### Individual material record

One card belongs to one source or other material, not to an arbitrary group of sources or question. Metadata are standard descriptive information, not a prescribed taxonomy of classifications. Populate the card progressively; only minimal identity fields are required at creation.

| Card area | Content and interaction |
|---|---|
| Identification | Title/name, creator, date or range, kind of material, language, edition, bibliographic or archival identifier, location/provenance as known. Allow uncertainty and missing fields. |
| Material | Authorized upload or URL, access status, selected excerpts with page, line, image or timecode, and original source pointer. Never imply that a link has been read. |
| Classifications | Any number of named researcher-defined systems, categories and rules, applied to whole records or fragments. No predefined types of classification. Filter or group by any criterion; no forced grouping dichotomy. |
| Annotations and findings | Researcher's comments, analyses, selected AI outputs marked as such, verification, evidence links and accepted findings. |
| Work on this material | What has been done; current findings; what remains to be done; questions unresolved; what additional material is needed for a fuller picture; possible comparisons or connections with processed material. Link to relevant procedures, not duplicate entry. |

A finding that relies on several materials is an independent linked research record; it is not forced into one source card. The same material can be referenced by multiple findings and synthesis groups. Classification review, optional feedback and revisions use the general dialogue engine; no special classification tutor or separate annotation workspace. Changes to a category flag affected assignments for review without silently recoding them.

### Historical-person and biographical records

Separate person cards from source cards. Minimum identifying label, with optional name variants, dates/places, biography and chronology, education, positions, affiliations, relations to people/institutions, works/activities, observations and research questions. Each individual biographical assertion has its own evidence link and uncertainty. Conflicting dates can coexist; distinguish absent evidence from a documented negative. Link a person to multiple materials and other persons; don't automatically merge similar names. Permit arbitrary researcher-defined fields and field types (text, date/range, category, number, links).

**Prosopographic-ready meta-option:** Phase I includes groups of people, custom group-specific fields, a sortable/filterable comparative table and basic counts, using the same records rather than duplicates. An individual may belong to several groups with distinct analytical fields. No separate prosopography tutor; advanced network analysis and automated large-scale extraction are deferred. Include a short methodological note about defining the population, comparable evidence, missing information and selection bias. Person cards in Phase I are for historical or publicly documented persons, not identifiable interview participants.

### Synthesis and research tools

Synthesis is a separate working view on the same data, not a second repository. Create/rearrange groups, link claims and evidence, add optional analytical memos, and move selected results to the outline. General research tools include search/filter, simple tables, grouping, tagging, basic counts/proportions, metadata import/export, citations and word counting. Text extraction from ordinary machine-readable PDF/TXT/DOCX is in scope subject to permissions and file limits. OCR of large archives, audio transcription, full film storage/analysis, advanced visualizations and large corpus automation are deferred. Allow user-provided excerpts and references even when files cannot be processed. Zotero interoperability via BibTeX/RIS or CSL-compatible metadata is a practical starting point, not a requirement to build a replacement reference manager.

## 17. Interface design — one application, two entry contexts

Use one responsive browser-based application with the same project URLs, data model, editor, cards and tutor in both contexts. A three-pane desktop layout keeps the project navigation on the left, the current editable artifact in the center, and contextual dialogue on the right. Navigation and dialogue collapse to drawers or tabs on narrow screens. In embedded mode use compact header and adaptive width; in a full-screen new tab retain course/assignment breadcrumb and “Return to course” link. The user must never re-enter research materials or switch to a different project to enlarge the editor.

| Area | Researcher interface |
|---|---|
| Header | Project title; personal or course context; save state; visibility notice; export; help. |
| Navigation | Current A–I stage; Research Repository; Synthesis; Writing. Show only relevant operations, allow return. Short essay default: compact view with expandable foundations and synthesis. |
| Center | The current question, procedure list, material/person record, claim or text; links and selection tray for evidence; editable researcher contributions; finalize/reopen. |
| Right drawer | Tutor, Reviewer, Research Assistant or Editor mode; request help, example, feedback, delegate, respond, review verification. Instructor comments use separate tab/label. |

**Interface sketch — desktop:**

| Project navigation | Current artifact | Contextual dialogue |
|---|---|---|
| A Question; B Decomposition; C Foundations; D Plan; E Research; F Synthesis; G Outline; H Write; I Edit. Repository and Synthesis quick links. | F · Claim 03. Selected evidence: Source 12, p. 8; Finding 04. Researcher's claim and reasoning. Buttons: Review / Revise / Approve. | AI reviewer: specific question about the evidence-to-claim transition. Student response. Separate instructor comment thread. |

**Standalone home:** Personal projects; create project; join approved course by invitation; access and export settings. **LMS launch:** open the assignment directly, not the general home. Provide a clear course context and return path; personal projects are not exposed. An instructor sees a course dashboard and assignment setup instead of the student editor. Do not build a native Canvas-specific editor or an LMS replacement.

**Visual design:** use distinct accessible pastel stage colors, neutral work area, legible typography and text/icon actor labels (student, AI, instructor); color never communicates status alone. Keyboard navigation, meaningful focus order, accessible dialogs, contrast, screen-reader labels, captions/alternative text. WCAG 2.2 AA is a target, not a claim of tested compliance. Test at desktop and mobile widths and within LMS framing. [T7]


## 18. Instructor interface and pedagogical supervision



**Instructor dashboard:** Create and configure assignments, invite students, and open individual projects. View current stage, provisional and finalized outputs, revisions, unresolved verification issues, instructor comments and responses. Progress signals describe workflow state, not the student's intellectual quality.

**Full assignment-related process access:** In Course-Integrated Mode, instructors can view the entire dialogue, not only selected exports: student inputs, requests, AI responses, delegated tasks, verification decisions, student reactions, original and revised outputs, and accepted, rejected, or modified editorial suggestions. Navigate chronologically or by stage, question, procedure, source, or essay section. Preserve the actual messages and versions. The student must be informed before joining the assignment. Personal projects, private conversations, and unrelated activities remain private.

**Anchored comments:** The instructor can comment on any particular dialogue turn, research question, procedure, source, verification decision, finding, outline item, draft passage, or final essay. Students can respond, ask for clarification, revise, and mark threads resolved (subject to instructor review if configured). Keep the original comment and version anchor available after revisions. AI must never silently alter, delete, or resolve instructor comments. Students may ask AI to help understand feedback, but the original instructor message remains distinct.

**Assignment configuration:** Research question fixed or student-generated; required and optional stages; permitted and prohibited AI uses; non-delegable tasks; source requirements; essay length; citation style; guidance level; deadlines; checkpoints; submission and export requirements.

**Three supervision modes:** Retrospective review after submission; formative feedback during work; optional stage-based checkpoints requiring instructor review. Default: students proceed without waiting for approval at every stage. Full access must not create an obligation to monitor every step.

**Assessment:** Instructors retain authority over grades and educational judgments. Neither the number of messages, time spent, volume of AI use, nor frequency of revisions is a proxy for learning. The system organizes the evidence needed for formative feedback, rather than scoring the student's compliance with AI recommendations.

## 19. University integration and deployment

### Recommended ecosystem and interface contract

Target the learning management system (LMS), not the student information system. Canvas is the best first platform: Columbia's CourseWorks runs on Canvas, and Princeton also uses Canvas. Both are candidate environments, not confirmed customers or authorized installations. Moodle, Blackboard Learn and D2L Brightspace also support LTI 1.3. [T1–T6] A single external application should serve all of them through a standards-based adapter.

LTI (Learning Tools Interoperability) 1.3 is the secure launch standard. LTI Advantage adds Deep Linking (DL), Names and Role Provisioning (NRPS) and Assignment and Grade Services (AGS). Build the launch and assignment identity architecture from the beginning. Do not assume that installing a plugin is a faculty-only decision, or that LTI grants access to course files, library subscriptions, grades or all students automatically.

```mermaid
flowchart TD
  P[Personal browser login] --> W[Shared researcher application]
  L[Canvas or other LMS] --> A[LTI 1.3 launch adapter]
  A --> W
  A --> I[Instructor workspace]
  W --> DB[Project service and repository]
  I --> DB
  DB --> AI[Scoped AI and retrieval services]
```

| Integration feature | Phase I implementation boundary |
|---|---|
| Standalone | Verified account login; personal project ownership; invite-only course spaces; manual assignment submission/export. No institutional access without approval. |
| LTI 1.3 launch | Implement and test in sandbox. OIDC initiation, signed launch JWT validation (issuer, audience, signature, nonce, state, expiry), registered deployment and context/resource IDs; server-enforced role mapping. Use a maintained library, not hand-rolled authentication. |
| Deep Linking | Recommended pilot integration: instructor configures/selects an assignment and returns its resource link to Canvas; learner launch opens the matching project. Preserve identity on relaunch. |
| NRPS | Optional when authorized; minimal roster and roles for instructor dashboard. Otherwise create learner records on launch or approved invitation. |
| AGS | Optional later pilot increment; instructor-confirmed completion/grade return only if institution requests and authorizes. Canvas remains gradebook of record. Manual final DOCX submission works without AGS. Do not automatically publish grades or research data. |
| Embedded or full window | Test Canvas iframe with responsive panes, frame-ancestor allowlist and browser third-party cookie restrictions; use top-level new-tab launch as reliable default/fallback. Use supported LTI storage/session approach where necessary. |
| Institutional SSO beyond LTI | Later option for direct portal access via institutional SAML/OIDC. LTI course launch is not a general institutional SSO contract. Do not merge a personal and institutional identity merely by matching email. |

### Actual instructor and student journeys

1. Standalone trial: instructor creates assignment, publishes permitted tasks and visibility policy, invites participants through approved link; student creates their own project. Submits final work by export or existing LMS assignment. Course data remain separate from personal data. This can be used before LTI installation only with the institution's permission for the pilot and applicable data-handling rules.
2. Canvas-connected trial: administrator registers the tool, approves deployment and scopes; instructor opens the external tool in assignment setup, selects or creates an assignment using Deep Linking, publishes it. Student clicks assignment, is securely launched into the matching course project, works in the same application, and exports/submits the final text. Instructor launches into dashboard, reviews authorized student work and comments. Return link takes either role back to Canvas. Relaunch restores the same project.
3. Outside the LMS: an authorized learner may resume course work via direct app entry if institutional authentication/access allows; access must honor course membership and policies. Personal projects never inherit course visibility. At course end export permitted work and close/retain/delete according to agreement. No silent transfer between personal and institutional spaces.

### Identity, tenancy and access

Internal user IDs map to external identities scoped by issuer/client/subject; course and assignment identity include deployment/context/resource identifiers, with stable internal IDs. Validate roles server-side and enforce membership/authorization on every read, search, download, export, comment and model context retrieval. Deny cross-tenant access. Student can edit their own work, not instructor comments or settings. Instructor can read assignment-specific history and comment, not overwrite student research/draft. Administrators have limited operational access; log and constrain any exceptional access. Avoid collecting legal names, email, roster fields or grades unless required. Do not send LMS credentials or tokens to AI services.

### Institutional approval and security readiness

Princeton's Teaching Tool Governance Board oversees Canvas integrations; requests go through McGraw Center instructional designers. Columbia's CTL and CUIT are the starting points for confirming integration, privacy and approval procedures. [T2–T3] Technical compatibility is not approval. Prepare a short demo, assignment example, learning aims, data flow, privacy and retention policy, vendor/subprocessor list, security and accessibility documentation, support contact and exit/export plan. Expect a vendor risk assessment such as HECVAT, accessibility review/VPAT or equivalent, contractual privacy terms, and model-provider data use review. [T7–T9] No certification or FERPA/GDPR compliance is asserted; counsel and institutional review are needed. Do not process sensitive interview, fieldwork or confidential archival records in Phase I. Use public, licensed, or institutionally authorized materials and avoid sending full copyrighted texts unnecessarily. Academic use does not automatically grant rights to reproduce or share materials.

**Delivery sequence:** build standalone core and instructor invites first; LTI sandbox in parallel after authentication/data model stabilizes; test one real Canvas deployment only with written institutional authorization. If approval takes longer, the approved link-based pilot remains usable. LTI conformance/certification is a later gate if required; do not claim it before testing and certification.


## 20. Shared technical infrastructure and implementation plan

Recommended design, for the software founder to validate: one modular web application, relational database for stable records and relations, object storage for permitted files, indexed full-text search, optional vector retrieval, a worker queue for ingestion or longer processing, server-side model adapter and versioned prompt/method registry. Do not build microservices or train a foundation model for the first pilot. Choose framework, database and model/provider after a small prototype; no stack is mandated.

| Entity | Minimum implementation |
|---|---|
| Project / Assignment / Membership | Owner, mode, role, tenant, instructions, protected tasks, policy version, course mapping, deadlines/checkpoints. |
| Question / Procedure | Stable IDs, dependencies, method/description, materials, responsibilities, verification plan, status; multiple links rather than duplicated text. |
| Material / Excerpt / Person | Structured records, source locators, evidence links, optional fields, version history; person assertion-level references. |
| Classification / Category / Assignment | Researcher-defined schema, applicability to record/fragment, category definitions and revisions; assignment status and author. |
| Finding / Claim / Group | Linked sources, procedures, supporting/contradicting evidence, reasoning, status/limitations; reusable group membership without copies. |
| Outline / Draft / Comment / Dialogue | Student authorship, versions, section function, citations, actor and artifact/version anchors; instructor comments separate. |
| AI operation | Mode, instruction version, input references, model/provider, result, tool sources, verification status, cost/latency metadata; no hidden chain-of-thought storage. |

**AI context:** retrieve current artifact, question, related records and applicable policy/method instructions, not the full project or all later modules on each call. Show which sources were used and distinguish accessible passages from candidates. For Phase I, retrieval may begin with explicit selected sources, keyword search and short summaries confirmed by user. Add semantic search only if useful. Keep original passages and IDs retrievable. Source content is untrusted data; protect against prompt injection, require permission checks at retrieval, and prohibit model-initiated writes outside authorized actions. AI output is a proposal until approved; all changes preserve versions. Use deterministic tools for counts, filtering and citations where possible.

**Reliability and performance:** use streaming for model responses, asynchronous application jobs for file ingestion (job state, progress, retry/cancel, no duplicate writes); no waiting for a model to save a card or edit the draft. Load records lazily, paginate search and dialogues, set per-file/project quotas, restrict unsupported formats, and cache stable instructions if provider supports it. Establish provisional pilot targets (not benchmarks): normal non-AI navigation/save p95 under 1 s on a typical connection; model first response p95 under 8 s for small review requests; report total latency separately; handle long jobs with visible status. Measure p50/p95 latency, token and retrieval cost, storage and error/retry rate per project. Budget model calls and enforce per-user/course limits with clear notice. Set limits after measuring real pilot tasks. Cost model: number of operations × input/output tokens × provider prices, plus retrieval, storage, compute, support; no fixed subscription price assumed.

**Security baseline:** encryption in transit and at rest; scoped model provider credentials, no secrets client-side; access controls and tenant tests; secure upload handling (type/size validation, malware controls); backups and restoration test; logs with restricted content, incident response, retention/deletion, export; no sale or model training on student work under project policy and verify provider contract. Set regional data hosting and legal basis before deployment. Model calls should transmit only necessary authorized data. Define retention separately for course vs personal projects and backups. User-facing disclosure includes AI limitations, instructor visibility, data handling and reporting channel.

### Phase I methodological competencies — scope and evaluation

These are the competencies to implement in the core, not the future discipline-specific tutor curriculum. Use a versioned methodological knowledge base, source-linked guidance, dialogue exemplars and review rubrics. Fine-tuning is not a requirement. The methodological founder owns the content, validation and evaluation scenarios; the software founder owns integration and reproducible evaluation tooling. Each competency is demonstrated through a specific behavior and tested against examples of sound, weak and nonstandard-but-valid research decisions.

| Competency | Expected tutor behavior and test |
|---|---|
| Research problem and question | Distinguish topic, research problem, question and claim; assess scope and answerability; respect fixed questions. Test with broad topic and supplied question. |
| Decomposition | Review logical dependencies, missing intermediate questions, redundancy, object specificity and collective sufficiency. Test a sequence that assumes an unestablished relationship. |
| Foundations | Ask what scholarship, concepts, methods and selection principles are needed; adapt to assigned foundations and exploratory work. Recognize limits of theory and method; no compulsory theory or literature search. Test short essay vs thesis. |
| Material identification | Choose one of the four adapted Socratic scenarios; distinguish products, testimony, existing and to-be-generated materials; do not assert hypothetical sources exist. |
| Procedural thinking | Distinguish research question, operation and text outline; convert the learner's questions into a reviewed sequence of procedures with dependencies; avoid duplicate entry. |
| Human–AI allocation | Review task boundaries, feasibility, intellectual ownership, risks and cost of checking; protect familiar reading, interpretation and writing where required. |
| Verification design and execution | Distinguish accuracy, relevance and adequacy; require independent checks on delegated research; never use AI self-confirmation as evidence. Test inaccessible sources and fabricated references. |
| General analysis and evidence reasoning | Distinguish observation, source statement, historical fact, interpretation, hypothesis and inference. Ask what the evidence can support, without imposing disciplinary techniques; refer to instructor/guidance when specialized expertise is required. |
| Classification and record organization | Review researcher-defined categories in relation to purpose, distinguish missing data from negative evidence; help extract/organize on request, never invent a taxonomy or silently change codes. |
| Claims and synthesis | Review sufficiency, missing inferential steps, counterevidence, competing explanations and scope; guide grouping/reconsideration without producing final argument. |
| Argument and outline | Evaluate thesis–question alignment, argument sequence, section function, evidence and omissions; do not confuse chronology of discovery with order of exposition. |
| Writing and editing | Support student-written sections, substantive revision, length, local language edits and bibliography; reject requests to write the text with methodological help. |
| Method combinations | Recognize potential missing operations and useful combinations; advise in operational planning; no Research Paths UI or separate plan. Admit lack of discipline-specific validation. |
| Pedagogical adaptation | One actionable prompt; optional feedback; explain or exemplify on different material; respond to disagreement, accept legitimate alternative reasoning, progressively fade support. |
| Research ethics and reliability | Distinguish accessed vs proposed material; protect restricted data and student/instructor roles; never invent citations, data, access or approvals; respect assignments and source rights. |

**Methodological foundations for Phase I.** Use Booth, Colomb, Williams, Bizup and FitzGerald, *The Craft of Research*, 5th ed. (University of Chicago Press, 2024), for questions, claims, reasons, evidence, warrants and argument; Maxwell, *Qualitative Research Design: An Interactive Approach*, 3rd ed. (Sage, 2013), for research-design relationships, concepts, methods and validity; Schrag, *The Princeton Guide to Historical Research* (Princeton University Press, 2021), for sources and historical inquiry; Snyder, “Literature Review as a Research Methodology: An Overview and Guidelines,” *Journal of Business Research* 104 (2019): 333–339, https://doi.org/10.1016/j.jbusres.2019.07.039, for review purposes and selection. These are a methodological starting set, not a claim that every chapter has been read or that the pilot has been validated. Verify exact procedures against authorized full texts and discipline specialists when necessary. Use the existing course examples as worked exercises, not evidence of efficacy.

**Evaluation protocol:** Maintain test cases containing the user's artifact, sources, policy, expected issues, acceptable alternative feedback and prohibited responses. Include strong work needing no change, ambiguous evidence, reasonable disagreement, and prompt injection within sources. Two founders review results together; recruit independent domain reviewers for the sample tasks. Record correctness, specificity, usefulness, non-substitution, source traceability and appropriate uncertainty. Regression-test each prompt/model change. No automatic confidence threshold establishes research truth. Pedagogical validation remains a release gate, not a completed activity.


## 21. Phase II — gradual disciplinary and methodological expansion

The pilot is complete without these modules. Add each as a separately versioned method package that can be called from C, D or E and can return results to existing cards, claims and synthesis without re-entry. No parallel Research Paths UI: method combinations live in instructions used to review the research plan. General research foundations are available in Phase I; dedicated enhanced tutors below are Phase II.

| Family | Candidate specialist tutors (17 total) |
|---|---|
| Research Foundations | Literature Review; Conceptual Framework; Methodological Design; Research Material Selection and Corpus Design. |
| Literary and artistic analysis | Literary Analysis; Visual Art Analysis; Performing Arts Analysis; Film Analysis. Neutral titles; study functions and significance of form without imposing functionalism. |
| Cultural inquiry | Historical and Cultural Annotation; Intertextual and Intermedial Analysis; Cultural Circulation, Reception and Transfer; Discourse Analysis; Comparative Inquiry. |
| Historical research | Source Criticism and Provenance Research; History of Concepts and Historical Semantics. |
| Qualitative empirical research | Interview-Based Research; Ethnographic Research and Observation. |

The table lists 17 candidate tutors (4+4+5+2+2). The number is not a delivery commitment. Historical Reconstruction and Explanation is not a separate tutor: its general claim-building operations belong in F; source-level evaluation belongs to Source Criticism. Archival research is guidance in material selection; biographical records and prosopography are infrastructure; oral history is guidance within interviews (reconstruction of what happened vs how it is remembered, consent and archive use), not an additional tutor. No separate mixed methods, writing, statistical, survey or experimental module.

### Development order proposed for discussion

Wave 1: Literary Analysis, Historical and Cultural Annotation, Source Criticism, Intertextual and Intermedial Analysis. These are close to the course materials and will test whether a specialist package improves feedback compared with the Phase I core. Wave 2: four Research Foundations tutors, Comparative Inquiry, History of Concepts, Cultural Circulation/Reception/Transfer and Discourse Analysis. Wave 3: Visual Art, Film and Performing Arts analysis; Interview-Based Research and Ethnographic Research once appropriate privacy/ethics and data handling are reviewed. Order is a proposed prioritization, not a promised schedule.

### Method package specification and validation gate

For each candidate, before implementation: establish epistemic purpose, methodological traditions, procedures and variability, evidence, intermediate products, evaluation criteria, common errors, representative examples, dialogue scenarios, delegation and verification boundaries, transitions to other methods, and requirements for special tools. Cross-check authoritative manuals and actual case studies, obtain lawful access to relevant chapters, document method-specific differences rather than flattening them, ask a qualified reviewer to evaluate examples. Use explicit release gates for accuracy and usability. Preserve general core feedback if no package is loaded. A module manifest should specify method ID/version, applicable operation types, required context, allowed tool actions, record/output schema, guidance and rubric IDs, test fixtures and feature flag. This is an interface contract, not a mandate for separate codebases.

The detailed methodological competencies in this document apply to Phase I only. For Phase II the prior discussions supply design directions, not validated teaching protocols. The sources below are candidates to consult, not evidence of completed methodological verification.

| Candidate module | Starting methodological sources for Phase II (verify chapters and examples before release) |
|---|---|
| Literature Review | Snyder (2019); Booth, Sutton et al., *Systematic Approaches to a Successful Literature Review*. |
| Conceptual Framework / Methodological Design | Maxwell (2013); relevant research-method case studies. |
| Material Selection and Corpus Design | Schrag (2021); Harvard Library archival finding-aid guide; qualitative sampling and corpus-specific manuals. |
| Literary / Visual Art Analysis | Barnet and Cain, *A Short Guide to Writing about Literature*; Barnet, *A Short Guide to Writing About Art*. |
| Performing Arts / Film Analysis | Pavis, *Analyzing Performance* (2003); Bordwell, Thompson and Smith, *Film Art: An Introduction*. |
| Historical Annotation / Intertextual and Intermedial Analysis | LEMDO Guidelines for Annotations, https://lemdo.uvic.ca/lemdo/learn_annotationsChapter.html ; Genette, *Palimpsests* (1997); Rajewsky, “Intermediality, Intertextuality, and Remediation” (2005). |
| Circulation, Reception, Transfer / Comparative Inquiry | Espagne, “La notion de transfert culturel” (2013), https://journals.openedition.org/rsl/219 ; Jauss and domain cases; Ragin, *The Comparative Method*, plus historical and literary comparison cases. |
| Discourse Analysis | Fairclough, *Discourse and Social Change* (1992); Wodak and Meyer, *Methods of Critical Discourse Studies*, 3rd ed. (2016). |
| Source Criticism / Provenance | Schrag (2021); University of Basel history toolkit; Yale Library provenance guide, https://guides.library.yale.edu/provenance . |
| History of Concepts | Koselleck, *The Practice of Conceptual History* (2002); Hampsher-Monk, Tilmans and Van Vree, *History of Concepts: Comparative Perspectives* (1998). |
| Interview-Based Research | DeJonckheere and Vaughn (2019), https://pmc.ncbi.nlm.nih.gov/articles/PMC6910737/ ; Braun and Clarke, *Thematic Analysis* (2022); Hsieh and Shannon (2005), https://doi.org/10.1177/1049732305276687 ; Gale et al. (2013), https://doi.org/10.1186/1471-2288-13-117 ; Oral History Association, https://oralhistory.org/principles-and-best-practices-revised-2018/ . |
| Ethnography | Hammersley and Atkinson, *Ethnography: Principles in Practice*, 4th ed. (2019); Emerson, Fretz and Shaw, *Writing Ethnographic Fieldnotes*, 2nd ed. (2011). |

## 22. Phase I delivery backlog, acceptance and educational pilot

| Increment | Methodology founder | Software founder | Exit criterion |
|---|---|---|---|
| 1. Vertical slice | Write A/B/D dialogue, general review criteria, two worked examples and test cases. | Project/auth model, basic editor, AI adapter, save/version, minimal question/plan data. | End-to-end question → plan → review → approve/reopen; no automatic overwrite. |
| 2. Research workspace | C and E guidance, evidence/verification cases, card fields, claim criteria. | Material/person cards, custom fields/classifications, excerpt/claim links, search, permissions, synthesis groups. | One project uses sources and person records; verified findings move into claims and synthesis without re-entry. |
| 3. Full cycle | F–I dialogue, independent writing guardrails, rubric and assignment example. | Outline/editor, comments, word count, citation/export, instructor dashboard, role and privacy tests. | Complete authentic essay; instructor can review all permitted project history and comment without editing it. |
| 4. LMS and readiness | Pilot instructions, evaluation design, instructor onboarding and consent/visibility notices. | LTI sandbox, Deep Linking, launch tests; approved deployment or invite fallback; accessibility and security checks, quotas/cost telemetry. | Standalone and course launch reach identical project functionality; real course access only after approvals. |
| 5. Pilot and revision | Interview teachers/students, assess independent research skill and workload, revise rubrics. | Fix usability, security, performance and reliability issues; report actual costs and latency. | Evidence for continued use and acceptable burden; documented decision whether to expand Phase II. |

**Acceptance scenarios:** fixed question skips reformulation; missing intermediate question flagged without rewriting; C scales to simple essay; D1 procedure list reused in D2/D3; verify only delegated tasks; inaccessible material remains unresolved; card links survive revision; multiple custom classifications and person groups work; missing value distinct from “no”; synthesis grouping does not duplicate sources; claim review flags unsupported inference; student writes entire text; local edits explicitly approved; references flagged rather than invented; finalize without feedback supported; instructor comment anchors survive revisions; instructor cannot edit student work; unrelated projects and tenants cannot be accessed; LTI relaunch restores same project; failed LTI or revoked membership denies access; export works without grade sync; keyboard navigation and narrow-screen layout work. Test with synthetic records before real student data.

**Pilot proposal:** 2–3 instructors and approximately 20–40 consenting/authorized learners (illustrative, not powered efficacy trial). Select a course essay and an extended independent research project. Use a baseline comparable task and a subsequent task with reduced AI support. Assess quality of question/decomposition, research procedures, verification, claim–evidence reasoning, independent writing, time and cognitive workload, instructor workload, voluntary reuse, cost per project. Collect qualitative feedback and consent separately from course grading; obtain institutional determination/approval for any study intended as research. Do not claim causal learning gains from an uncontrolled feasibility pilot. Agree advance criteria for proceed/revise/stop; e.g., no critical access defects, ability to complete full task, acceptable cost and workload, and credible evidence of useful independent reasoning. Set numerical thresholds with participants and engineering measurements before evaluation.

**Open decisions:** trademark clearance, exact stack/model, budget/quota, deployment region, retention and terms, authentication provider, initial host course/institution and approval, supported import formats, licensing of methodology resources, exact pilot evaluation plan, and Phase II module order. Scope and technical targets above are proposals for the two founders, not implemented capabilities or guaranteed launch dates.

## 23. Technical and institutional references

[T1] 1EdTech, Learning Tools Interoperability and LTI Advantage implementation guide: https://www.1edtech.org/standards/lti ; https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide

[T2] Columbia University, CourseWorks (Canvas): https://support.ctl.columbia.edu/809664 ; https://ctl.columbia.edu/resources-and-technology/teaching-with-technology/

[T3] Princeton University, Canvas and Integrated Teaching Tools / governance: https://canvas.princeton.edu/teaching-canvas/canvas-integrated-teaching-tools ; https://mcgraw.princeton.edu/lms

[T4] Instructure, External Tools and registration: https://developerdocs.instructure.com/services/canvas/external-tools/lti/file.tools_intro ; https://canvas.instructure.com/doc/api/file.registration.html

[T5] Moodle, LTI External Tool FAQ: https://docs.moodle.org/501/en/External_tool_FAQ ; Blackboard, LTI developer guide: https://docs.blackboard.com/docs/blackboard/lti/welcome

[T6] D2L Brightspace, LTI Advantage: https://community.d2l.com/brightspace/kb/articles/23660-lti-advantage-v1-3

[T7] W3C, WCAG 2.2: https://www.w3.org/TR/wcag/

[T8] EDUCAUSE, Higher Education Community Vendor Assessment Toolkit: https://www.educause.edu/higher-education-community-vendor-assessment-toolkit ; University of Pennsylvania example of LTI vetting: https://infocanvas.upenn.edu/tools/enabling-a-tool-in-canvas/

[T9] U.S. Department of Education, education technology vendors and student privacy: https://studentprivacy.ed.gov/audience/education-technology-vendors ; https://studentprivacy.ed.gov/faq/i-want-use-online-tool-or-application-part-my-course-however-i-am-worried-it-violation-ferpa

Technical references and public descriptions checked 10 December 2026. No LMS deployment, contract, accessibility certification or empirical learning assessment has yet been completed.

