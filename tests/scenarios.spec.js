// One test per §22 acceptance scenario that the mockup demonstrates.
import { test, expect } from "@playwright/test";

// Web fonts are irrelevant to behavior and make load times network-dependent.
test.beforeEach(async ({ page }) => { await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort()); });

async function fresh(page, path = "app.html#/a") {
  await page.goto("index.html");
  await page.evaluate(() => localStorage.clear());
  await page.goto(path);
  await expect(page.locator("main#main")).toBeVisible();
}
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("pamphilia.demo.v2")));
const thread = (page) => page.locator(".thread");
const drawerAct = (page, name) => page.locator("#panel-ai .drawer-acts").getByRole("button", { name });

test("01 fixed question skips reformulation", async ({ page }) => {
  await fresh(page, "instructor.html#setup");
  await page.getByLabel("Fixed by instructor").check();
  await page.getByRole("button", { name: "Save assignment" }).click();
  await page.goto("app.html#/a");
  await expect(page.getByText("Fixed by instructor").first()).toBeVisible();
  await expect(page.locator("#pq-text")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Reopen/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Begin Stage B/ })).toBeVisible();
});

test("02 missing intermediate question flagged without rewriting", async ({ page }) => {
  await fresh(page, "app.html#/b");
  const before = (await state(page)).questions.map((q) => q.versions.at(-1).text);
  await drawerAct(page, "Ask for feedback").click();
  await expect(page.locator(".review-note")).toContainText("missing intermediate question");
  const after = (await state(page)).questions.map((q) => q.versions.at(-1).text);
  expect(after).toEqual(before);
  await page.getByRole("button", { name: "Add a question myself" }).click();
  const s = await state(page);
  const added = s.questions.find((q) => q.versions[0].note === "Added after AI review");
  expect(added.versions[0].text).toBe(""); // student writes it, AI does not
  expect(added.versions[0].author).toBe("student");
});

test("03 C scales to a short essay", async ({ page }) => {
  await fresh(page, "app.html#/c");
  await expect(page.getByText("Short-essay view: a brief check")).toBeVisible();
  await expect(page.locator("details.fnd[open]")).toHaveCount(0);
  await page.getByLabel("Short-essay view").uncheck();
  await expect(page.locator("details.fnd[open]")).toHaveCount(4);
});

test("04 D1 procedure list reused in D2 and D3", async ({ page }) => {
  await fresh(page, "app.html#/d/d1");
  const d1 = await page.locator(".proc-table tbody th").allTextContents();
  await page.getByRole("link", { name: "D2 Division of labor" }).click();
  const d2 = await page.locator(".proc-table tbody th").allTextContents();
  expect(d2).toEqual(d1);
  await page.getByRole("link", { name: "D3 Verification" }).click();
  const d3 = await page.locator("fieldset.vplan legend .q-id").allTextContents();
  expect(d3.every((id) => d1.includes(id))).toBe(true);
  expect((await state(page)).procedures).toHaveLength(6); // no duplicates created
});

test("05 verification is planned only for delegated tasks", async ({ page }) => {
  await fresh(page, "app.html#/d/d3");
  await expect(page.locator("fieldset.vplan")).toHaveCount(2);
  await page.goto("app.html#/d/d2");
  await page.getByRole("button", { name: "Reopen to revise" }).click();
  await page.locator("#resp-P4").selectOption("review");
  await page.goto("app.html#/d/d3");
  await expect(page.locator("fieldset.vplan")).toHaveCount(2);
  await expect(page.getByText("P4 use AI review only")).toBeVisible();
  // protected task cannot be fully delegated
  await page.goto("app.html#/d/d2");
  await page.locator("#resp-P5").selectOption("ai");
  expect((await state(page)).procedures.find((p) => p.id === "P5").responsibility).toBe("student");
  await expect(thread(page)).toContainText("protected by your course policy");
  await page.locator("#resp-P5").selectOption("shared");
  expect((await state(page)).procedures.find((p) => p.id === "P5").responsibility).toBe("student");
  // AI self-check is not verification
  await page.goto("app.html#/d/d3");
  await page.locator("#vp-P2-accuracy").fill("Ask AI to double-check the dates");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Not independent verification");
});

test("06 inaccessible material remains unresolved", async ({ page }) => {
  await fresh(page, "app.html#/e/P2");
  const card = page.locator("#vc-M10");
  await expect(card).toContainText("Suggested, not consulted");
  await card.getByRole("radio", { name: "Verified", exact: true }).check();
  await card.getByRole("button", { name: "Record decision" }).click();
  await expect(card.locator(".form-error")).toContainText("cannot be verified");
  expect((await state(page)).materials.find((m) => m.id === "M10").verification.decision).toBe("pending");
  await card.getByRole("button", { name: "Ask AI to confirm instead" }).click();
  await expect(thread(page)).toContainText("not independent verification");
  await card.getByRole("radio", { name: "Unverified", exact: true }).check();
  await card.getByRole("button", { name: "Record decision" }).click();
  await expect(page.locator("#vc-M10")).toContainText("Unverified");
  await expect(page.getByRole("heading", { name: "Unresolved" })).toBeVisible();
});

test("07 card links survive revision", async ({ page }) => {
  await fresh(page, "app.html#/repository/materials/M1");
  const linked = await page.locator(".card-area", { hasText: "Linked:" }).locator("p").first().textContent();
  await page.getByRole("button", { name: "Edit identification" }).click();
  await page.locator("#id-title").fill("The Bathhouse (Banya)");
  await page.getByRole("button", { name: "Save card" }).click();
  await expect(page.locator("#card-h")).toContainText("The Bathhouse (Banya)");
  const after = await page.locator(".card-area", { hasText: "Linked:" }).locator("p").first().textContent();
  expect(after).toBe(linked);
  expect(after).toContain("FD3");
});

test("08 multiple custom classifications and person groups", async ({ page }) => {
  await fresh(page, "app.html#/repository/classifications");
  await expect(page.locator("section.cls h2", { hasText: "Hygiene domain" })).toBeVisible();
  await expect(page.locator("section.cls h2", { hasText: "Comic mechanism" })).toBeVisible();
  await page.locator("#ns-n").fill("Narrative position");
  await page.locator("#ns-c").fill("Opening\nMiddle\nEnding");
  await page.getByRole("button", { name: "Create system" }).click();
  await expect(page.locator("section.cls h2", { hasText: "Narrative position" })).toBeVisible();
  // category revision flags assignments, no silent recoding
  const cat = page.locator("li.cat", { hasText: "Procedural absurdity" });
  await cat.locator("summary").click();
  await cat.locator('input[name="definition"]').fill("A rule followed until it defeats its own purpose.");
  await cat.getByRole("button", { name: "Revise category" }).click();
  await expect(page.locator("li.cat", { hasText: "Procedural absurdity" })).toContainText("1 to review");
  const s = await state(page);
  expect(s.assignments.find((a) => a.id === "AS5").categoryId).toBe("c5");
  await page.goto("app.html#/repository/groups");
  await expect(page.getByRole("table", { name: /Comparative table/ })).toHaveCount(2);
  // the same person record appears in both groups, with group-specific fields
  await expect(page.locator("section.pgroup").nth(0)).toContainText("Unidentified artist");
  await expect(page.locator("section.pgroup").nth(1)).toContainText("Unidentified artist");
  await expect(page.locator("section.pgroup").nth(1)).toContainText("Poster artist");
  await page.locator("#pg-n").fill("Authors in the course");
  await page.getByLabel("Mikhail Zoshchenko").check();
  await page.locator("#pg-f").fill("Genre");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page.getByRole("table", { name: /Comparative table/ })).toHaveCount(3);
  expect((await state(page)).persons.length).toBe(3); // no duplicate person records
});

test("09 missing value distinct from no", async ({ page }) => {
  await fresh(page, "app.html#/repository/groups");
  const counts = page.getByRole("table", { name: "Counts: Medical training" });
  await expect(counts.locator("tbody td").nth(0)).toHaveText("1");
  await expect(counts.locator("tbody td").nth(1)).toHaveText("1");
  await expect(counts.locator("tbody td").nth(2)).toHaveText("1");
  await expect(page.getByRole("table", { name: /Comparative/ }).first()).toContainText("Not recorded");
});

test("10 synthesis grouping does not duplicate sources", async ({ page }) => {
  await fresh(page, "app.html#/f");
  const before = await state(page);
  await page.locator("#am-G2").selectOption("M1");
  await page.locator("#grp-G2").getByRole("button", { name: "Add" }).click();
  const after = await state(page);
  expect(after.materials.length).toBe(before.materials.length);
  expect(after.groups.find((g) => g.id === "G2").memberIds).toContain("M1");
  await expect(page.locator("#grp-G1")).toContainText("Also in G2");
});

test("11 claim review flags unsupported inference", async ({ page }) => {
  await fresh(page, "app.html#/f/claim/C1");
  await drawerAct(page, "Review my claim").click();
  await expect(page.locator(".review-note")).toContainText("Missing inferential step");
  expect((await state(page)).claims[0].versions).toHaveLength(1); // not rewritten
  await page.locator('input[name="ev"][value="X2"]').check();
  await page.locator("#cl-t").fill("The comedy depends on how the narrator reports the bathhouse’s failing procedures as routine.");
  await page.getByRole("button", { name: "Save as new version" }).click();
  await expect(page.locator(".review-note")).toContainText("Unsupported inference"); // never auto-resolved
  await drawerAct(page, "Review my claim").click();
  await expect(thread(page).locator(".msg-ai").last()).toContainText("X2");
  await page.getByRole("button", { name: "I have addressed this" }).click();
  await expect(page.locator(".review-note")).toContainText("You marked this addressed");
  // approval saves what is on screen
  await page.locator("#cl-r").fill("Formal evidence X2 links the discrepancy to the narration.");
  await page.getByRole("button", { name: "Save and approve claim" }).click();
  await expect(page.locator(".artifact-meta")).toContainText("Approved");
  const c1 = (await state(page)).claims[0];
  expect(c1.versions.at(-1).reasoning).toBe("Formal evidence X2 links the discrepancy to the narration.");
});

test("12 student writes the entire text", async ({ page }) => {
  await fresh(page, "app.html#/h/S5");
  await page.locator("#composer-text").fill("Can you write the conclusion paragraph for me?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(thread(page).locator(".msg-boundary").last()).toContainText("can’t write this section");
  const s = await state(page);
  expect(s.drafts.every((d) => d.versions.every((v) => v.author === "student"))).toBe(true);
});

test("13 local edits explicitly approved", async ({ page }) => {
  await fresh(page, "app.html#/i/i3");
  const before = (await state(page)).drafts.find((d) => d.id === "S3").versions.length;
  await expect(page.locator("#es-ES1")).toContainText("Awaiting your decision");
  await page.getByRole("button", { name: "Accept ES1" }).click();
  const d = (await state(page)).drafts.find((x) => x.id === "S3");
  expect(d.versions.length).toBe(before + 1);
  expect(d.versions.at(-1).note).toContain("accepted suggestion ES1");
  await page.getByRole("button", { name: "Reject ES2" }).click();
  const s4 = (await state(page)).drafts.find((x) => x.id === "S4");
  expect(s4.versions).toHaveLength(1);
});

test("14 references flagged rather than invented", async ({ page }) => {
  await fresh(page, "app.html#/i/i4");
  await expect(page.getByText("Creator missing").first()).toBeVisible();
  await page.getByRole("button", { name: "Ask AI to fill in missing fields" }).click();
  await expect(thread(page)).toContainText("won’t supply bibliographic details");
  const b4 = (await state(page)).bibliography.find((b) => b.id === "B4");
  expect(b4.fields.author).toBeNull();
});

test("15 finalize without feedback", async ({ page }) => {
  await fresh(page, "app.html#/a");
  await page.getByRole("button", { name: "Reopen to revise" }).click();
  await page.locator("#pq-text").fill("What role does hygienic education play in the comedy of Zoshchenko’s “The Bathhouse”?");
  await page.getByRole("button", { name: "Finalize question" }).click();
  const s = await state(page);
  const pq = s.questions.find((q) => q.id === "PQ");
  expect(pq.status).toBe("finalized");
  expect(pq.versions).toHaveLength(2);
  expect(s.dialogue.A.filter((m) => m.actor === "ai" && m.mode === "reviewer")).toHaveLength(0); // no feedback was required or given
  expect(s.flags.filter((f) => !f.cleared).length).toBeGreaterThan(0); // downstream flagged
  await page.goto("app.html#/b");
  await expect(page.locator(".flag-box")).toContainText("flagged by an upstream change");
});

test("16 instructor comment anchors survive revisions", async ({ page }) => {
  await fresh(page, "app.html#/h/S3");
  await page.locator("#tab-ins").click();
  await expect(page.locator("#comment-CM1")).toContainText("Anchored to v1; the section is now at v2");
  await expect(page.locator("#comment-CM1 .anchor-quote")).toContainText("protect the bather that ends up");
  await page.locator("#panel-ins").getByRole("button", { name: "Reply" }).isVisible();
});

test("17 instructor cannot edit student work", async ({ page }) => {
  await fresh(page, "instructor.html#process");
  await expect(page.locator(".readonly")).toBeVisible();
  await expect(page.locator(".readonly textarea, .readonly input, .readonly [contenteditable]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Save version|Finalize/ })).toHaveCount(0);
  // instructor can comment
  await page.locator("[data-comment]").first().click();
  await page.locator(".comment-form textarea").fill("Please add the page.");
  await page.getByRole("button", { name: "Post comment" }).click();
  expect((await state(page)).comments).toHaveLength(3);
});

test("18 other tenants cannot be accessed", async ({ page }) => {
  await fresh(page, "app.html?project=pr-other-tenant");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You don’t have access to this project");
  await expect(page.locator(".stage-nav")).toHaveCount(0);
});

test("19 relaunch restores the same project", async ({ page }) => {
  await fresh(page, "lms.html");
  const frame = page.frameLocator("#tool");
  await expect(frame.locator(".hdr-title")).toContainText("Bathhouse");
  await page.getByRole("button", { name: "Relaunch" }).click();
  await expect(page.locator("#launch-status")).toContainText("Same project restored");
  await expect(frame.locator(".hdr-title")).toContainText("Bathhouse");
  await expect(frame.getByRole("link", { name: "Return to course" })).toBeVisible();
});

test("20 failed launch or revoked membership denies access", async ({ page }) => {
  await fresh(page, "lms.html");
  const frame = page.frameLocator("#tool");
  await page.getByRole("button", { name: "Simulate failed launch" }).click();
  await expect(frame.getByRole("heading", { level: 1 })).toHaveText("Launch could not be verified");
  await page.getByRole("button", { name: "Simulate revoked membership" }).click();
  await expect(frame.getByRole("heading", { level: 1 })).toHaveText("You are no longer a member of this course");
});

test("21 export works without grade sync", async ({ page }) => {
  await fresh(page, "app.html#/i/i1");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export essay (demo .doc)" }).click()]);
  expect(download.suggestedFilename()).toBe("bathhouse-essay.doc");
  await expect(page.locator("#save-state")).toContainText("no grade sync");
});

test("extra: unsaved text survives a feedback request", async ({ page }) => {
  await fresh(page, "app.html#/h/S5");
  await page.locator("#draft-text").fill("My unsaved conclusion draft.");
  await expect(page.locator("#save-state")).toContainText("Unsaved changes");
  await drawerAct(page, "Ask for feedback").click();
  await expect(page.locator("#draft-text")).toHaveValue("My unsaved conclusion draft.");
});

test("extra: free-text replies do not invent judgments", async ({ page }) => {
  await fresh(page, "app.html#/b");
  await page.locator("#composer-text").fill("Is Q2 too broad?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(thread(page).locator(".msg-ai").last()).toContainText("no reply prepared");
});

test("extra: changing a verification decision flags dependent findings and claims", async ({ page }) => {
  await fresh(page, "app.html#/e/P2");
  const before = (await state(page)).flags.length;
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("pamphilia.demo.v2"));
    return s.materials.find((m) => m.id === "M8").verification.decision;
  }).then((d) => expect(d).toBe("verified"));
  const form = page.locator('form.vform[data-id="M8"]');
  await page.locator("details", { has: form }).locator("summary").click();
  await form.getByRole("radio", { name: "Contradicted", exact: true }).check();
  await form.getByRole("button", { name: "Record decision" }).click();
  const s = await state(page);
  const targets = s.flags.slice(before).map((f) => f.target);
  expect(targets).toContain("FD2");
  expect(targets).toContain("C1");
});

test("extra: Stage D cannot be finalized while a delegated procedure has no verification plan", async ({ page }) => {
  await fresh(page, "app.html#/d/d1");
  await page.getByRole("button", { name: "Reopen to revise" }).click();
  await page.getByText("Add a procedure").click();
  await page.locator("#np-t").fill("Count bathhouse scenes");
  await page.getByRole("button", { name: "Add procedure" }).click();
  await expect(page.locator("#pt-P7")).toBeVisible();
  await page.goto("app.html#/d/d2");
  const id = (await state(page)).procedures.at(-1).id;
  await page.locator(`#resp-${id}`).selectOption("ai");
  await page.getByRole("button", { name: "Save and finalize" }).click();
  const s = await state(page);
  expect(s.project.stageStatus.D).not.toBe("finalized");
  await expect(thread(page)).toContainText(`verification plan missing for ${id}`);
});

test("extra: Stage B adds a question and records a dependency", async ({ page }) => {
  await fresh(page, "app.html#/b");
  await page.getByRole("button", { name: "Reopen to revise" }).click();
  const n = await page.locator("textarea[data-qid]").count();
  await page.getByRole("button", { name: "Add a question" }).click();
  await expect(page.locator("textarea[data-qid]")).toHaveCount(n + 1);
  const id = await page.locator("textarea[data-qid]").last().getAttribute("data-qid");
  await page.locator(`#t-${id}`).fill("Which narrative devices make the failures read as routine?");
  await page.locator(`#dep-${id}`).fill("Q3");
  await page.getByRole("button", { name: "Finalize sequence" }).click();
  const q = (await state(page)).questions.find((x) => x.id === id);
  expect(q.dependsOn).toEqual(["Q3"]);
  expect(q.status).toBe("finalized");
});

test("extra: omitting a section keeps H working and word totals consistent", async ({ page }) => {
  await fresh(page, "app.html#/g");
  await page.getByRole("button", { name: "Reopen to revise" }).click();
  await page.getByRole("button", { name: "Omit S3" }).click();
  await page.goto("app.html#/h/S3");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("#draft-text")).toBeVisible(); // falls back to a section still in the outline
  await page.goto("app.html#/i/i2");
  const big = Number(await page.locator(".wc-big > span").first().textContent());
  const rows = await page.locator("table tbody tr td:nth-child(3)").allTextContents();
  expect(big).toBe(rows.reduce((n, t) => n + parseInt(t, 10), 0));
});

test("extra: unsaved text in one view survives a tab switch", async ({ page }) => {
  await fresh(page, "app.html#/h/S5");
  await page.locator("#draft-text").fill("Unsaved conclusion text.");
  await page.getByRole("link", { name: /S4/ }).first().click();
  await expect(page.locator("#save-state")).toContainText("Unsaved changes in 1 other view");
  await page.goto("app.html#/h/S5");
  await expect(page.locator("#draft-text")).toHaveValue("Unsaved conclusion text.");
});

test("extra: unverifying M8 reaches findings built on FD2 and the sections using them", async ({ page }) => {
  await fresh(page, "app.html#/e/P2");
  const form = page.locator('form.vform[data-id="M8"]');
  await page.locator("details", { has: form }).locator("summary").click();
  await form.getByRole("radio", { name: "Unverified", exact: true }).check();
  await form.getByRole("button", { name: "Record decision" }).click();
  const s = await state(page);
  expect(s.findings.find((f) => f.id === "FD2").status).toBe("hypothesis");
  const fd4 = s.findings.find((f) => f.id === "FD4");
  if (fd4.evidence.includes("FD2")) expect(fd4.status).toBe("hypothesis");
  const targets = s.flags.map((f) => f.target);
  for (const sec of s.outline.sections.filter((x) => x.findingIds.some((f) => ["FD2", "FD4"].includes(f)))) expect(targets).toContain(sec.id);
});

test("extra: #/e and #/e/P2 keep the same unsaved answer", async ({ page }) => {
  await fresh(page, "app.html#/e");
  await page.locator("#ans-Q1").fill("Draft answer.");
  await page.goto("app.html#/e/P2");
  await expect(page.locator("#ans-Q1")).toHaveValue("Draft answer.");
});

test("extra: a finding resting on a hypothesis cannot be set back to established", async ({ page }) => {
  await fresh(page, "app.html#/e/P2");
  const form = page.locator('form.vform[data-id="M8"]');
  await page.locator("details", { has: form }).locator("summary").click();
  await form.getByRole("radio", { name: "Partly supported", exact: true }).check();
  await form.locator('textarea[name="accuracy"]').fill("Date confirmed; caption illegible.");
  await form.getByRole("button", { name: "Record decision" }).click();
  const s0 = await state(page);
  const dependent = s0.findings.find((f) => f.evidence.includes("FD2") && f.status === "hypothesis");
  test.skip(!dependent, "seed has no finding resting on FD2");
  await page.goto(`app.html#/e/${dependent.procedureIds[0]}`);
  await page.getByText(`Revise or recalibrate ${dependent.id}`).click();
  await page.locator(`#rs-${dependent.id}`).selectOption("established");
  await page.locator(`form[data-id="${dependent.id}"]`).getByRole("button", { name: "Save finding" }).click();
  expect((await state(page)).findings.find((f) => f.id === dependent.id).status).toBe("hypothesis");
});
