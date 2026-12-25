# Review scorecard — the 9/10 bar

Every course that goes live on everywhy.ai is scored on this card: by the author (or their agent) before submitting, and again by the reviewer before it is published. **A course goes live at 9/10 or higher, with no zero in rows 1 to 3.** Below that, the reviewer sends back the specific changes that would raise the score; a low score is a list of fixes, not a rejection.

Score each row 0, 1 or 2. Write one line of evidence for each score: what you looked at, not how you feel about it.

| # | Row | 2 = yes | 1 = partly | 0 = no |
|---|---|---|---|---|
| 1 | **Correct** | Every number, ratio and claim has been re-derived independently (script or hand working), and the picture is drawn from those numbers | A few values are eyeballed or unchecked | Something taught is wrong |
| 2 | **One idea, plainly** | The idea fits in one sentence; an adult who never learned it follows it on the first pass; one short sentence per step; a concrete example comes before any term; no invented vocabulary on top of the subject | Mostly plain, but one stretch is dense, rushed or jargon-first | Two ideas, or the learner gets lost |
| 3 | **Learner sets the pace** | The learner moves forward themselves (a Next, a scroll, an action); nothing important flashes past; any narration or autoplay is slow, one sentence per visual change, with a pause after each | Mostly paced, one place rushes | Runs on its own faster than it can be read |
| 4 | **Hands on, and it teaches** | The learner does the key action of the idea themselves (deal, cut, drag, pour, fold), and doing it changes their understanding | There is interaction, but it is mostly pick-an-option or watching | Static page, or interaction is decoration |
| 5 | **The aha lands** | The ending shows the idea emerging from the pieces, and a question or small task lets the learner check they got it | The ending tells rather than shows, or there is no check | No ending moment |

Total out of 10.

## Gate checks (not scored, all required)

- [ ] `validate-course.js` green.
- [ ] `check-render.js` green, and someone looked at its screenshots at 360 px and 1000 px.
- [ ] Reduced motion on: the course still makes sense.
- [ ] For kids courses: a step ladder from a tiny example to the full-size one; no step needs two new things at once.
- [ ] For drill or practice tools: "how it works" fits in 3 steps shown up front, one action per screen, one visible reward.
- [ ] Clarity outranks novelty, and novelty still matters: the visual language was chosen for this idea, not copied from an example.

## How a reviewer writes it up

Post the card as a table with the five scores, a one-line reason for each, the total, and, when the total is under 9, a numbered list of the changes that would raise it (most important first, each one concrete enough to act on without asking).
