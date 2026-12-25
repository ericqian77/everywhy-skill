# kit — optional lesson building blocks

The same small toolkit everywhy.ai uses for its own recent lessons (Grade 8 science, many Grade 4 math lessons). It is **optional**: a course built without it is just as valid. Use it when your course is a sequence of learner-paced steps, questions and hands-on actions, because it gets the fiddly parts right (pacing, feedback on wrong answers, reduced motion, progress) and because `scripts/check-render.js` can then play the whole course automatically.

These files are copies generated from the everywhy main repo. Don't edit them here; open an issue or mention it in your submission if something is wrong.

## How to use it

Your course stays one self-contained HTML file, so you **inline** the kit:

1. Define the colour and font variables in your own `<style>`, then paste `kit.css` after them:
   ```css
   :root{ --bg:#FFFDF8; --card:#FFFFFF; --ink:#1E1B16; --muted:#6B645A; --line:#E7E1D6;
          --accent:#D9480F; --accent-ink:#FFFFFF; --accent-soft:#FDE8DD;
          --good:#2F9E44; --good-soft:#E3F5E6; --bad:#C92A2A; --bad-soft:#FBE4E4;
          --head:'Your Display Font'; --body:'Your Text Font'; --mono:'Your Mono Font'; }
   /* then the whole of kit.css */
   ```
   The kit decides spacing and controls, not your look: pick colours and type for *this* idea (see `references/design-craft.md`).
2. Paste `kit.js` into a `<script>` before your own lesson script. It defines `window.K`.
3. Build each part of the lesson with the helpers below, inside `<section class="card" id="...">` blocks.

## What `K` gives you

| Helper | What it is for |
|---|---|
| `K.stepper(root, steps, opts)` | One short sentence per step; the learner taps Next. A step can require an action first: a button (`act: { label, run(done) }`) or something done in the picture itself (`task: { hint, arm(done), auto() }`). |
| `K.choice(root, q, onRight)` | A multiple-choice question with a specific reply for each wrong answer. |
| `K.typed(root, q, onRight)` | Type-a-number question; accepts `1,000`, `−3`, `2.5 cm` and similar. |
| `K.quiz(root, items, onDone)` | A short run of questions with progress dots. |
| `K.sort(root, cfg, onDone)` | Tap an item, then tap the box it belongs in. |
| `K.drag(svg, target, onMove, onEnd)` / `K.grab(...)` | Drag something inside an SVG picture, in picture coordinates. |
| `K.progress(slug, cardIds)` | Remembers which parts are done (`localStorage` key `everywhy:<slug>:done`) and shows `#complete` when all are. |
| `K.anim(ms, fn, done)` | A tween that jumps straight to the end under reduced motion. |
| `K.el`, `K.tx`, `K.h`, `K.$`, `K.say`, `K.fmt`, `K.read` | Small SVG/DOM/text helpers. |

Every control registers itself in `K.reg` with an `auto()` that performs the right action. That is what lets `node scripts/check-render.js your-course.html --shots shots/` play every step (each wrong answer once, then the right one) at phone and laptop width. If you add your own custom control, register it too:

```js
K.register({ el: myButton, isDone: () => poured, auto: () => pour() });
```

Read `kit.js` itself before using a helper: it is short, and each helper's options are documented at the top of its function.
