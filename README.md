# Pamphilia: Phase I design mockup

A clickable mockup of the Pamphilia Phase I research tutor, built from [`Pamphilia_Two_Phase_Specification.md`](Pamphilia_Two_Phase_Specification.md) (v0.4).

**Live:** https://bmyury.github.io/pamphilia_design_mockups/

## Pages

| Page | Shows |
|---|---|
| `index.html` | Overview and entry points |
| `app.html` | Researcher workspace: stages A–I, repository, synthesis, claims, writing, editing (three panes) |
| `instructor.html` | Assignment setup, dashboard, full process view, anchored comments (read-only student work) |
| `home.html` | Standalone home: personal vs course projects, invitation |
| `lms.html` | Generic mock course page embedding the app; relaunch, failed launch, revoked membership, cross-tenant |
| `phase2.html` | Method-package extension points and manifest |
| `traceability.html` | §22 scenarios → screen → test; spec sections → screens |
| `design-system.html` | Tokens, badges, live contrast checks |

Docs: [`docs/spec-issues.md`](docs/spec-issues.md) (16 specification ambiguities), [`docs/usability-test.md`](docs/usability-test.md) (5-participant script, not yet run).

## How it works

- Static HTML, CSS and ES modules; no build step.
- Seed data in `data/project.json` mirrors the §20 entities. Tutor replies in `data/dialogues.json` quote the spec's dialogue tables. No AI model is called.
- State persists in `localStorage`, shared across pages, so an instructor comment posted in one tab appears in the student view. "Reset demo data" restores the seed.

## Tests

```sh
cd tests
npm install
npx playwright install chromium
npx playwright test          # 21 §22 scenarios + 10 integrity checks, axe on 31 views, keyboard, 375/768 px, contrast
npx html-validate ../*.html
BASE_URL=https://bmyury.github.io/pamphilia_design_mockups/ npx playwright test   # against the live site
```

Scenarios 22 (keyboard) and 23 (narrow screen) are in `a11y.spec.js`. A passing test shows the mockup demonstrates a behavior. It does not show that a production system has it.

## Status

Fictional demo data. Brand and trademark clearance are pending. No LTI deployment exists, and no accessibility certification or learning outcome is claimed.
