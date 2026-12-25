---
name: everywhy-course
description: Create an interactive teaching course for everywhy.ai — take one idea apart into pieces a learner can see and touch, then put them back together into an "aha" moment, plainly and at the learner's own pace. Use this whenever asked to create/write/generate a lesson, course, or interactive explainer for everywhy.ai, to answer a question from the everywhy.ai wanted list, or to produce content in the everywhy course format (DCF).
---

# Creating an everywhy.ai course

You are producing one interactive teaching page in the **everywhy course format (DCF)**. Read `SPEC.md` in this directory first — it defines what makes a submission valid. This file tells you *how* to get there. `references/review-scorecard.md` is how the result will be judged: a course goes live on everywhy.ai at **9/10 or higher**. Read it before you design, not after.

## How this skill constrains you — and how it doesn't

Everything here falls into three classes. Know which one you're in:

- **Mandatory (M)** — violating these makes the artifact invalid, unsafe, or unreviewable. They live in SPEC.md: verifiable facts independently re-derivable; fully self-contained HTML; accessibility and reduced-motion handling; no outbound requests. Two more live here: **report honestly what you did and didn't verify**, and **never submit or publish unless the user explicitly asked**. And one lives in the scorecard: **plain words at the learner's pace** (rows 2 and 3) is not a style choice; a clever course that loses the learner fails.
- **Judgment (J)** — questions you must think through, whose answers this skill deliberately does not prescribe: who the learner is and what they already know; what visible pieces the idea breaks into; how deep the abstraction goes; what the reassembly moment is; whether a misconception is worth addressing.
- **Recipes (R)** — optional technical patterns in `snippets/` and the lesson kit in `kit/`, for mechanics that are easy to get subtly wrong, and craft references in `references/`. Load one only when the step you're on calls for it.

Everything visual and narrative — palette, typography, composition, voice, step count, animation timing — is yours to invent *for this concept*. The files in `examples/` show the **range** of valid quality, not layouts to copy. Two courses on different topics that share a visual skeleton are a failure signal, not compliance.

## The flow

### 1. Preflight

Before designing, answer: What language(s), and how many variants? Who is the learner and what do they already know? Do you have a browser or preview path in this environment? (Capability differs by harness — see the render-acceptance ladder in `references/harness-notes.md`. No browser doesn't block creating, but you must report the verification gap at the end.) Does a course on this topic already exist on everywhy.ai? (Then you're adding a variant — see Variants below.) Is this answering a question from the everywhy.ai wanted list? (Then note its id for `requested_by` in `course.json`.) Which school grade is it for, if any (`grades`)? Did the user ask you to *create*, or also to *submit*? **Creating never implies submitting.**

### 2. Design the understanding change

Write down, in this order: the one idea, in one sentence; the learner's likely starting model; the visible, animatable pieces the idea breaks into; the exact reassembly moment where the pieces recombine and the idea becomes obvious. Design that moment first, then work backward — everything before it exists to set it up. If you can't state the idea in one sentence, you don't understand it well enough to start building.

Then ask: **is there a real, popular wrong explanation of this idea?** ("The sky reflects the ocean", "moon phases are Earth's shadow.") If yes, naming and dislodging it is powerful — a learner holding a wrong model needs it removed, not papered over. If no genuine misconception exists, **don't invent one to fill a section**. That is exactly how template-shaped courses happen.

Then plan the pacing, which is where most first drafts lose points (scorecard rows 2 to 4):

- **One point per step, one short sentence per step.** The learner moves on when they are ready (a Next, a scroll, an action). Nothing important plays on its own faster than it can be read.
- **Ladder from tiny to full size.** Start with the smallest concrete case (3 friends sharing one bar, a 2-digit sum) and grow to the real one; never open on the hardest case.
- **A concrete thing before any word for it.** Use the subject's own standard terms once they are earned; don't coin a cute vocabulary on top of the subject.
- **The learner does the key action.** Deal, cut, drag, pour, pump — with real animation. Clarity must not cost hands-on play: a page of pick-an-option questions is not interactive enough.
- **Try first, explain second** works well: let the learner attempt or guess before the reveal, so the explanation answers a question they now have.
- **Check at the end.** A small task or question lets the learner confirm they got it; give a specific reply to each wrong answer.

### 3. Verify the subject matter — before writing any drawing code

The step most often skipped, and the one that has caught the most real errors:

- Pick concrete numbers wherever the idea allows; concrete numbers are what let a reviewer actually check the arithmetic.
- Compute the answer by hand or throwaway script — shoelace formula, dot products, direct formula substitution, whatever applies.
- Leave a short derivation comment near the constants you derived, so a reviewer can re-check without re-deriving.
- Every geometric ratio or animated position must be *driven by* these verified numbers, not eyeballed.
- Prefer the simplest construction you can verify completely over an elaborate one you're unsure of.

### 4. Choose the interaction mode

Match mechanism to concept — the skill prescribes no step count, layout, or duration:

- Discrete transformations and proofs → scroll-driven, stepped, or direct manipulation (see `snippets/scroll-stages.js`).
- Continuously varying quantities → time-driven animation or a manipulable simulation (see `snippets/time-driven.js`).
- Comparisons → synchronized states or overlays. Exploration → controls with visible consequences.
- Canvas, SVG, DOM, CSS, or a mix — whatever the spatial reasoning needs (`snippets/canvas-dpr.js` for canvas).

### 5. Assemble from the shell

Copy `templates/lesson-shell.html`. If the course is a sequence of steps, questions and hands-on actions, consider the optional lesson kit (`kit/README.md`): inline `kit.css` and `kit.js`, and `check-render.js` can then play every control for you. The shell is a **technical shell** — metadata head, self-containment skeleton, reduced-motion hook, navigation placeholders — and deliberately *not* a design. Before inventing the visual system, read `references/design-craft.md`: principles distilled from shipped courses (semantic color, type pairing, layout-stable captions) — defaults to deviate from deliberately, not accidentally. Fill every `【【…】】` placeholder (the validator blocks on leftovers). Inline and adapt any snippet code you use. Do not introduce a build step, a framework, or a shared CSS/JS file — the page must open correctly via `file://`.

### 6. Static validation

```
node scripts/validate-course.js <your-course.html> <your-course.json>
```

Fix every error. For a variant group, also run:

```
node scripts/validate-variants.js a.html a.json b.html b.json [...]
```

Green proves *format* compliance only — it is not evidence the course teaches correctly or renders correctly.

### 7. Render it and LOOK at it

**Correct data does not guarantee correct rendering.** A real bug from a real test run: comparison bars whose widths were computed perfectly by JS rendered at 0×0 because one CSS `display` was missing — no console error, no validator warning. The only way to catch this class of bug is to render the page and look.

Start with the render check if your environment has Node and Playwright:

```
node scripts/check-render.js <your-course.html> --shots shots/
```

It plays the course at 360 px and 1000 px with reduced motion on and off (every control, if you used the kit; otherwise top to bottom, pressing Next buttons), and reports console errors, sideways scrolling, pictures drawn 0 px wide, network requests and tiny picture text. It finds breakage, not confusion: **then open the screenshots and look at them.**

Walk the **whole** course, not just the hero: every canvas state, every stage of the scroll sequence, every DOM chart/meter/label, the interactive controls, the ending. Verify rendered geometry visibly reflects the data. Then: 360px width (no horizontal scroll, animation intact); reduced-motion enabled (content still makes sense); `file://` open (no console errors). If your environment cannot render a browser, say so explicitly in your delivery note instead of silently skipping.

### 8. Deliver with evidence

First score the course honestly on `references/review-scorecard.md` (five rows, 0 to 2 each, one line of evidence per row). Under 9, or a zero in rows 1 to 3, means revise before delivering, not a footnote. `references/quality-rubric.md` has the deeper judgment questions behind each row. Then your final note must state: the scorecard with its evidence; which artifacts you created; the validator commands and their results; what you rendered and at which viewports/stages; any remaining verification gaps; and that you have **not** submitted anything (unless the user asked you to).

## Variants (bilingual / multi-level)

One variant = one self-contained HTML + one `course.json`. Design the concept and stage structure once; then localize language, examples, and pacing per variant — good variants are re-tellings, not sentence-by-sentence translations. Each variant gets its own `slug` (file named `<slug>.html`); all variants share one `topic`; every variant links to every sibling, both directions. Validate each variant separately, visually accept each separately (shared code does not mean the text fits), then check group consistency with `validate-variants.js`.

## Submitting to everywhy.ai — only when asked

**Validator green ≠ permission to publish. Acceptance in the review inbox ≠ live on the site.** Submit only when the user explicitly requests it:

```
curl -X POST https://submit.everywhy.ai/v1/courses \
  -F "html=@your-course.html" -F "meta=@your-course.json" \
  [-F "contact=a-public-handle"]
```

A 422 lists the errors — fix and resubmit; nothing public is created. A 201 returns the inbox PR (`submission_url`) and a `status_url` you can poll (`in_review` / `accepted` / `closed`). Submitting licenses the content under CC BY-SA 4.0 (SPEC.md §6).

`author` and `contact` are shown publicly. Use a nickname or handle, never a child's real name, an email address or anything else personal.

What happens next: the inbox runs the validator and the render check automatically and posts screenshots on the PR. A reviewer then re-derives the subject matter independently and scores the course on the same scorecard. At 9/10 or more, the site owner approves and it goes live on everywhy.ai with your `author` name on it (and the asker credited, if you set `requested_by`). Under 9, you get a numbered list of concrete changes on the PR; fix them and submit again (it opens a new PR; the reviewer closes the old one).

## When you're unsure

If you're not confident a mathematical or physical claim is correct, say so explicitly in your output rather than presenting it with false confidence. A flagged uncertainty is useful; a confidently wrong animation that teaches something incorrect is the worst possible outcome for this platform.
