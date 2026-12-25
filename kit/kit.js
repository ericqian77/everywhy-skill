(function () {
  // Small helpers shared by this lesson's parts: steppers, questions, sorting, progress.
  var K = window.K = {};
  var NS = 'http://www.w3.org/2000/svg';
  K.RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  K.$ = function (id) { return document.getElementById(id); };
  K.css = function (v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); };
  K.el = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  K.tx = function (svg, x, y, s, size, cls, anchor) { var t = K.el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'font-size': size || 18, 'class': cls || null }, svg); t.textContent = s; return t; };
  K.h = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  K.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); };
  K.say = function (node, cls, msg) { if (typeof node === 'string') node = K.$(node); node.className = 'say' + (cls ? ' ' + cls : ''); node.textContent = msg || ''; };
  K.fmt = function (x, d) { var s = Number(x).toFixed(d == null ? 0 : d); return s.replace(/-/g, '−'); };
  K.ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  K.anim = function (ms, fn, done) {
    if (K.RM || ms <= 0) { fn(1); if (done) done(); return; }
    var t0 = performance.now();
    (function step(now) { var t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
  };
  K.read = function (s) {
    s = String(s).trim().replace(/[−–—]/g, '-').replace(/[,\s]/g, '').replace(/[a-zA-Z%°·/²]+$/, '');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return Number(s);
  };

  // Everything a learner can act on registers here, so a test can play the whole page.
  K.reg = [];
  K.register = function (o) { K.reg.push(o); return o; };

  // ---- progress: everywhy:<slug>:done holds one true/false per part ----
  K.progress = function (slug, cards) {
    var key = 'everywhy:' + slug + ':done', done = cards.map(function () { return false; });
    try { var sv = JSON.parse(localStorage.getItem(key) || 'null'); if (Array.isArray(sv) && sv.length === cards.length) done = sv.map(Boolean); } catch (e) {}
    function paint() { done.forEach(function (d, i) { var c = K.$(cards[i]); if (c) c.classList.toggle('done', d); }); var c = K.$('complete'); if (c) c.classList.toggle('show', done.every(Boolean)); }
    paint();
    return { mark: function (i) { done[i] = true; try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) {} paint(); }, get: function () { return done.slice(); } };
  };

  // ---- stepper: one sentence per step, learner-paced. A step can ask for an action first. ----
  // steps: [{ say, show(acted), act: { label, run(done) }, task: { hint, arm(done), auto() } }]
  // `act` is a button. `task` is something the learner does in the picture itself (a drag, a tap):
  // arm(done) switches it on, and Next stays off until the lesson calls done().
  K.stepper = function (root, steps, opts) {
    opts = opts || {};
    var i = 0, acted = {}, finished = false;
    var cap = K.h('p', 'caption'); cap.setAttribute('aria-live', 'polite');
    var act = K.h('button', 'btn act hidden'); act.type = 'button';
    var hint = K.h('p', 'hint hidden');
    var nav = K.h('div', 'nav');
    var back = K.h('button', 'alt', '← Back'); back.type = 'button';
    var count = K.h('span', 'count');
    var next = K.h('button', 'btn', 'Next →'); next.type = 'button'; if (opts.nextId) next.id = opts.nextId;
    var bar = K.h('div', 'bar'), bi = K.h('i'); bar.appendChild(bi);
    nav.appendChild(back); nav.appendChild(count); nav.appendChild(next);
    root.appendChild(cap); root.appendChild(hint); root.appendChild(act); root.appendChild(nav); root.appendChild(bar);
    var busy = false;
    function paint() {
      var s = steps[i];
      cap.textContent = s.say; cap.classList.remove('reveal'); void cap.offsetWidth; cap.classList.add('reveal');
      count.textContent = (i + 1) + ' / ' + steps.length;
      bi.style.width = ((i + 1) / steps.length * 100) + '%';
      back.disabled = i === 0;
      var needs = (s.act || s.task) && !acted[i];
      act.classList.toggle('hidden', !s.act); act.classList.toggle('alt', !!(s.act && s.task)); act.disabled = !needs; if (s.act) act.textContent = acted[i] ? (s.act.doneLabel || '✓ Done') : s.act.label;
      hint.classList.toggle('hidden', !(s.task && needs)); hint.textContent = s.task ? s.task.hint : '';
      next.disabled = needs || i === steps.length - 1;
      if (s.show) s.show(!!acted[i]);
      if (s.task && needs) { var k = i; s.task.arm(function () { if (acted[k]) return; acted[k] = true; if (i === k) { paint(); next.focus({ preventScroll: true }); } }); }
      if (i === steps.length - 1 && !needs && !finished) { finished = true; if (opts.onDone) opts.onDone(); }
    }
    act.addEventListener('click', function () {
      var s = steps[i]; if (!s.act || acted[i] || busy) return;
      busy = true; act.disabled = true;
      s.act.run(function () { busy = false; acted[i] = true; paint(); next.focus({ preventScroll: true }); });
    });
    next.addEventListener('click', function () { if (i < steps.length - 1 && !busy) { i++; paint(); } });
    back.addEventListener('click', function () { if (i > 0 && !busy) { i--; paint(); } });
    paint();
    K.register({ el: root, isDone: function () { return finished; }, auto: function () { var s = steps[i]; if (s.task && !acted[i]) s.task.auto(); else if (!act.classList.contains('hidden') && !act.disabled) act.click(); else if (!next.disabled) next.click(); } });
    return { go: function (k) { i = k; paint(); }, index: function () { return i; } };
  };

  // ---- one multiple-choice question; every wrong option has its own feedback ----
  K.choice = function (root, q, onRight) {
    var box = K.h('div'); root.appendChild(box);
    if (q.q) box.appendChild(K.h('p', 'q', q.q));
    var seg = K.h('div', 'seg'); box.appendChild(seg);
    var say = K.h('div', 'say'); say.setAttribute('aria-live', 'polite'); box.appendChild(say);
    var right = false, tried = {};
    q.options.forEach(function (o, k) {
      var b = K.h('button', 'opt' + (q.chips ? ' chip' : ''), o); b.type = 'button';
      b.addEventListener('click', function () {
        if (right) return;
        if (k === q.answer) {
          right = true; b.classList.add('right');
          [].forEach.call(seg.children, function (x) { x.disabled = x !== b; });
          K.say(say, 'good', q.why);
          if (onRight) onRight(tried);
        } else { tried[k] = true; b.classList.add('wrong'); K.say(say, 'oops', q.fb[k]); }
      });
      seg.appendChild(b);
    });
    K.register({ el: box, isDone: function () { return right; }, auto: function () {
      var w = q.options.map(function (_, k) { return k; }).filter(function (k) { return k !== q.answer && !tried[k]; })[0];
      seg.children[w != null ? w : q.answer].click();
    } });
    return { el: box, isRight: function () { return right; } };
  };

  // ---- a typed number; known slips get their own feedback ----
  // q: { q, answer, tol, unit, wrongs: [{ v, fb }], other, why }
  K.typed = function (root, q, onRight) {
    var box = K.h('div'); root.appendChild(box);
    if (q.q) box.appendChild(K.h('p', 'q', q.q));
    var row = K.h('div', 'typed');
    var inp = K.h('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', q.label || 'Your answer');
    var go = K.h('button', 'btn', 'Check'); go.type = 'button';
    row.appendChild(inp); if (q.unit) row.appendChild(K.h('span', null, q.unit)); row.appendChild(go); box.appendChild(row);
    var say = K.h('div', 'say'); say.setAttribute('aria-live', 'polite'); box.appendChild(say);
    var right = false, triedW = {};
    var tol = q.tol == null ? 1e-6 : q.tol;
    function check() {
      if (right) return;
      var v = K.read(inp.value);
      if (isNaN(v)) { inp.className = 'no'; K.say(say, 'oops', 'Type a number.'); return; }
      if (Math.abs(v - q.answer) <= tol) {
        right = true; inp.className = 'ok'; inp.disabled = true; go.disabled = true; K.say(say, 'good', q.why); if (onRight) onRight(); return;
      }
      inp.className = 'no';
      var w = (q.wrongs || []).filter(function (x) { return Math.abs(v - x.v) <= (x.tol == null ? tol : x.tol); })[0];
      K.say(say, 'oops', w ? w.fb : (q.other || 'Not quite. Try again.'));
    }
    go.addEventListener('click', check);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    K.register({ el: box, isDone: function () { return right; }, auto: function () {
      var ws = q.wrongs || [], j = 0; while (j < ws.length && triedW[j]) j++;
      if (j < ws.length) { triedW[j] = true; inp.value = String(ws[j].v); } else inp.value = String(q.answer);
      check();
    } });
    return { el: box };
  };

  // ---- a run of questions, one at a time, with progress dots ----
  K.quiz = function (root, items, onDone) {
    var dots = K.h('div', 'dots'); root.appendChild(dots);
    var stage = K.h('div'); root.appendChild(stage);
    var nextB = K.h('button', 'btn hidden', 'Next question →'); nextB.type = 'button';
    var navRow = K.h('div', 'row'); navRow.appendChild(nextB); root.appendChild(navRow);
    var k = 0, ok = [];
    function paintDots() { K.clear(dots); items.forEach(function (_, j) { var d = K.h('i', ok[j] ? 'ok' : j === k ? 'on' : ''); dots.appendChild(d); }); }
    function show() {
      K.clear(stage); paintDots(); nextB.classList.add('hidden');
      var it = items[k], done = function () { ok[k] = true; paintDots(); if (k < items.length - 1) nextB.classList.remove('hidden'); else if (onDone) onDone(); };
      if (it.pre) stage.appendChild(K.h('p', 'lead', it.pre));
      if (it.type === 'typed') K.typed(stage, it, done); else K.choice(stage, it, done);
    }
    nextB.addEventListener('click', function () { k++; show(); });
    K.register({ el: navRow, isDone: function () { return nextB.classList.contains('hidden'); }, auto: function () { nextB.click(); } });
    show();
  };

  // ---- sort: tap a card, then tap its box ----
  // cfg: { bins: [{ id, label }], items: [{ label, bin, yes, no }] }
  K.sort = function (root, cfg, onDone) {
    var tray = K.h('div', 'tray'); root.appendChild(tray);
    var bins = K.h('div', 'bins'); root.appendChild(bins);
    var say = K.h('div', 'say'); say.setAttribute('aria-live', 'polite'); root.appendChild(say);
    var sel = null, placed = 0, wrongTried = {}, binEls = {};
    cfg.bins.forEach(function (b) {
      var e = K.h('button', 'bin'); e.type = 'button'; e.appendChild(K.h('b', null, b.label)); e.dataset.bin = b.id; binEls[b.id] = e;
      e.addEventListener('click', function () {
        if (sel == null) { K.say(say, 'info', 'First tap a card, then tap the box it belongs in.'); return; }
        var it = cfg.items[sel], chip = tray.querySelector('[data-k="' + sel + '"]');
        if (it.bin === b.id) {
          chip.remove(); var c = K.h('span', 'chip', it.label); e.appendChild(c); placed++; sel = null;
          K.say(say, 'good', it.yes); paintBins();
          if (placed === cfg.items.length && onDone) onDone();
        } else { wrongTried[sel] = true; K.say(say, 'oops', it.no); }
      });
      bins.appendChild(e);
    });
    function paintBins() { [].forEach.call(bins.children, function (x) { x.classList.toggle('ready', sel != null); }); [].forEach.call(tray.children, function (c) { c.classList.toggle('sel', +c.dataset.k === sel); c.setAttribute('aria-pressed', +c.dataset.k === sel); }); }
    cfg.items.forEach(function (it, k) {
      var c = K.h('button', 'chip', it.label); c.type = 'button'; c.dataset.k = k;
      c.addEventListener('click', function () { sel = sel === k ? null : k; paintBins(); if (sel != null) K.say(say, '', ''); });
      tray.appendChild(c);
    });
    K.register({ el: root, isDone: function () { return placed === cfg.items.length; }, auto: function () {
      var c = tray.firstElementChild; if (!c) return; var k = +c.dataset.k; if (sel !== k) c.click();
      var it = cfg.items[k];
      if (!wrongTried[k]) { var wb = cfg.bins.filter(function (b) { return b.id !== it.bin; })[0]; binEls[wb.id].click(); }
      else binEls[it.bin].click();
    } });
  };

  // ---- drag something inside a picture that is redrawn on every move ----
  // The listeners sit on the <svg> itself, so clearing and redrawing its children can't drop the drag.
  // hit(pt) says whether a press at pt (in the picture's own units) grabs the thing.
  K.grab = function (svg, hit, onMove, onEnd) {
    function pt(e) { var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return { x: (e.clientX - r.left) / r.width * vb.width + vb.x, y: (e.clientY - r.top) / r.height * vb.height + vb.y }; }
    var on = false;
    svg.addEventListener('pointerdown', function (e) { var p = pt(e); if (!hit(p)) return; on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} onMove(p, true); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (on) onMove(pt(e), false); });
    function up() { if (!on) return; on = false; if (onEnd) onEnd(); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  };

  // ---- pointer drag on an SVG, in the SVG's own units ----
  K.drag = function (svg, target, onMove, onEnd) {
    function pt(e) { var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return { x: (e.clientX - r.left) / r.width * vb.width + vb.x, y: (e.clientY - r.top) / r.height * vb.height + vb.y }; }
    var on = false;
    target.addEventListener('pointerdown', function (e) { on = true; target.setPointerCapture && target.setPointerCapture(e.pointerId); onMove(pt(e), true); e.preventDefault(); });
    target.addEventListener('pointermove', function (e) { if (on) onMove(pt(e), false); });
    function up(e) { if (!on) return; on = false; if (onEnd) onEnd(pt(e)); }
    target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  };
})();
