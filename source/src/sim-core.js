/* M6SIM: small runtime for interactive figures (simulations, animations).
   A sim registers itself:  M6SIM.register('name', function (root, api) { ... });
   The page mounts it lazily when its topic is opened (see app.js). */
(function () {
  'use strict';
  var doc = document, win = window;
  var REG = {};
  var NS_SVG = 'http://www.w3.org/2000/svg';
  var reducedMQ = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var uidN = 0;
  function uid(p) { uidN++; return 'sim-' + (p || 'x') + '-' + uidN; }
  function reduced() { return !!(reducedMQ && reducedMQ.matches); }

  /* ---------- DOM helpers ---------- */
  function setAttrs(el, attrs) {
    if (!attrs) return;
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;              // static, trusted strings only
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  function append(el, kids) {
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k == null || k === false) continue;
      if (Array.isArray(k)) append(el, k);
      else if (k.nodeType) el.appendChild(k);
      else el.appendChild(doc.createTextNode(String(k)));
    }
  }
  function h(tag, attrs) { var el = doc.createElement(tag); setAttrs(el, attrs); append(el, Array.prototype.slice.call(arguments, 2)); return el; }
  function s(tag, attrs) { var el = doc.createElementNS(NS_SVG, tag); setAttrs(el, attrs); append(el, Array.prototype.slice.call(arguments, 2)); return el; }

  /* ---------- shared listeners (theme, visibility) ---------- */
  var themeCbs = [];
  function fireTheme() { themeCbs.slice().forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  if (win.MutationObserver) new MutationObserver(fireTheme).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (win.matchMedia) {
    var dm = win.matchMedia('(prefers-color-scheme: dark)');
    if (dm.addEventListener) dm.addEventListener('change', fireTheme);
  }
  var syncCbs = [];
  doc.addEventListener('visibilitychange', function () { syncCbs.slice().forEach(function (f) { f(); }); });

  var io = ('IntersectionObserver' in win) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { var f = en.target.__m6vis; if (f) f(en.isIntersecting); });
  }, { threshold: 0.01 }) : null;

  function readPalette(el) {
    var cs = getComputedStyle(el);
    function v(n) { return cs.getPropertyValue(n).trim(); }
    return {
      ink: v('--ink'), ink2: v('--ink-2'), ink3: v('--ink-3'), line: v('--line'), line2: v('--line-2'),
      panel: v('--panel'), paper: v('--paper'), accent: v('--c'), onAccent: v('--on-c'),
      ok: v('--ok'), bad: v('--bad'), hl: v('--hl'), noteBg: v('--note-bg'), noteInk: v('--note-ink')
    };
  }

  /* ---------- per-sim API ---------- */
  function makeApi(box, mount, name) {
    var alive = true, visible = !io;               // without IntersectionObserver assume visible
    var loops = [];
    var pal = readPalette(box);
    var themeHooks = [];
    var status = h('p', { class: 'sim-status', role: 'status', 'aria-live': 'polite' });

    function syncAll() { loops.forEach(function (l) { l.sync(); }); }
    box.__m6vis = function (v) { visible = v; syncAll(); };
    if (io) io.observe(box);
    syncCbs.push(syncAll);
    themeCbs.push(function () { pal = readPalette(box); themeHooks.forEach(function (f) { f(pal); }); });

    var api = {
      name: name, root: mount, box: box, h: h, s: s,
      get reduced() { return reduced(); },
      palette: function () { return pal; },
      onTheme: function (cb) { themeHooks.push(cb); },
      font: function (px, weight) {
        var fam = getComputedStyle(box).fontFamily || 'sans-serif';
        return (weight || 400) + ' ' + px + 'px ' + fam;
      },
      fmt: function (n, d) {
        d = d == null ? 0 : d;
        return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
      },
      rng: function (seed) {                          // mulberry32, deterministic
        var a = (seed >>> 0) || 1;
        return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      },
      clamp: function (x, lo, hi) { return Math.max(lo, Math.min(hi, x)); },
      /* one-sentence result for screen readers; also shown under the stage */
      status: function (text) { status.textContent = text; },
      statusEl: status,

      /* ---- layout pieces ---- */
      add: function (el) { mount.appendChild(el); return el; },
      stage: function (child, cls) { var d = h('div', { class: 'sim-stage' + (cls ? ' ' + cls : '') }, child); mount.appendChild(d); return d; },
      controls: function (kids, cls) { var d = h('div', { class: 'sim-controls' + (cls ? ' ' + cls : '') }, kids); mount.appendChild(d); return d; },
      note: function (text, cls) { var p = h('p', { class: 'sim-note' + (cls ? ' ' + cls : '') }, text); mount.appendChild(p); return p; },
      readouts: function (items) {                     // [{label, id?}] -> {el, set(id|index, text)}
        var map = {}, cells = items.map(function (it, i) {
          var v = h('b', { class: 'sim-rv' }, '-');
          map[it.id != null ? it.id : i] = v;
          return h('div', { class: 'sim-r' }, h('span', { class: 'sim-rl' }, it.label), v);
        });
        var el = h('div', { class: 'sim-readouts' }, cells);
        mount.appendChild(el);
        return { el: el, set: function (k, t) { if (map[k]) map[k].textContent = t; } };
      },

      /* ---- controls ---- */
      slider: function (o) {
        var id = uid('sl');
        var out = h('output', { for: id, class: 'sim-val' });
        var input = h('input', { type: 'range', id: id, class: 'sim-range', min: o.min, max: o.max, step: o.step || 1, value: o.value, 'aria-label': o.label });
        var wrap = h('div', { class: 'sim-field' }, h('label', { for: id }, h('span', { class: 'sim-lab' }, o.label), out), input, o.hint ? h('small', { class: 'sim-hint' }, o.hint) : null);
        function fmtv(v) { return (o.format ? o.format(v) : String(v)) + (o.unit ? ' ' + o.unit : ''); }
        function upd() { var v = parseFloat(input.value); out.textContent = fmtv(v); return v; }
        input.addEventListener('input', function () { var v = upd(); if (o.onInput) o.onInput(v); });
        upd();
        return {
          el: wrap, input: input,
          get: function () { return parseFloat(input.value); },
          set: function (v, silent) { input.value = v; var val = upd(); if (!silent && o.onInput) o.onInput(val); }
        };
      },
      toggle: function (o) {
        var id = uid('tg');
        var input = h('input', { type: 'checkbox', id: id, class: 'sim-check' });
        input.checked = !!o.value;
        var wrap = h('div', { class: 'sim-field sim-toggle' }, input, h('label', { for: id }, o.label));
        input.addEventListener('change', function () { if (o.onChange) o.onChange(input.checked); });
        return { el: wrap, input: input, get: function () { return input.checked; }, set: function (v, silent) { input.checked = !!v; if (!silent && o.onChange) o.onChange(!!v); } };
      },
      button: function (label, onClick, o) {
        var b = h('button', { type: 'button', class: 'sim-btn' + (o && o.primary ? ' primary' : '') }, label);
        b.addEventListener('click', function (e) { onClick(e, b); });
        return b;
      },
      row: function (kids, cls) { return h('div', { class: 'sim-row' + (cls ? ' ' + cls : '') }, kids); },
      /* segmented single choice: items [{value,label}] */
      choices: function (o) {
        var cur = o.value, btns = [];
        var wrap = h('div', { class: 'sim-choices', role: 'group', 'aria-label': o.label || '' });
        o.items.forEach(function (it) {
          var b = h('button', { type: 'button', class: 'sim-choice', 'aria-pressed': String(it.value === cur) }, it.label);
          b.addEventListener('click', function () { set(it.value); });
          btns.push({ b: b, v: it.value }); wrap.appendChild(b);
        });
        function paint() { btns.forEach(function (x) { x.b.setAttribute('aria-pressed', String(x.v === cur)); }); }
        function set(v, silent) { cur = v; paint(); if (!silent && o.onChange) o.onChange(v); }
        var el = o.label ? h('div', { class: 'sim-field' }, h('span', { class: 'sim-lab' }, o.label), wrap) : wrap;
        return { el: el, get: function () { return cur; }, set: set };
      },
      /* worked-example chips; onPick(item, index) should set the controls */
      presets: function (items, onPick, label) {
        var btns = [];
        var wrap = h('div', { class: 'sim-presets' }, h('span', { class: 'sim-lab' }, label || 'ตัวอย่าง'));
        items.forEach(function (it, i) {
          var b = h('button', { type: 'button', class: 'sim-chip', 'aria-pressed': 'false' }, it.label);
          b.addEventListener('click', function () { btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); onPick(it, i); });
          btns.push(b); wrap.appendChild(b);
        });
        wrap.clear = function () { btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); };
        return wrap;
      },

      /* ---- drawing surfaces ---- */
      svg: function (w, hh, label) {
        var el = s('svg', { viewBox: '0 0 ' + w + ' ' + hh, class: 'sim-svg', role: 'img', 'aria-label': label || '' });
        return el;
      },
      canvas: function (o) {
        o = o || {};
        var cv = h('canvas', { class: 'sim-canvas', role: 'img', 'aria-label': o.label || '' });
        var ctx = cv.getContext('2d'), st = { w: 300, h: 200, dpr: 1 };
        var holder = h('div', { class: 'sim-canvas-wrap' }, cv);
        function resize() {
          var w = Math.floor(holder.clientWidth || 300);
          if (w < 50) return;
          var hh = Math.round(w * (o.aspect || 0.6));
          var dpr = Math.min(win.devicePixelRatio || 1, 2);
          cv.style.height = hh + 'px';
          cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          st.w = w; st.h = hh; st.dpr = dpr;
          if (o.onResize) o.onResize(st);
        }
        if (win.ResizeObserver) new ResizeObserver(resize).observe(holder);
        else win.addEventListener('resize', resize);
        var api2 = { el: holder, canvas: cv, ctx: ctx, size: st, resize: resize };
        return api2;
      },

      /* ---- time ---- */
      /* animation loop; fn(dt seconds, t seconds). Runs only while the sim is on screen and the tab is visible. */
      loop: function (fn) {
        var want = false, running = false, raf = 0, last = 0, t0 = 0;
        function frame(ts) {
          if (!running) return;
          var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
          try { fn(dt, (ts - t0) / 1000); } catch (e) { console.error(e); running = false; return; }
          raf = requestAnimationFrame(frame);
        }
        var l = {
          sync: function () {
            var should = want && visible && alive && !doc.hidden;
            if (should && !running) { running = true; last = performance.now(); if (!t0) t0 = last; raf = requestAnimationFrame(frame); }
            else if (!should && running) { running = false; cancelAnimationFrame(raf); }
          },
          start: function () { want = true; l.sync(); },
          stop: function () { want = false; l.sync(); },
          toggle: function () { want ? l.stop() : l.start(); return want; },
          get on() { return want; }
        };
        loops.push(l);
        return l;
      },
      /* eased tween; respects reduced motion (jumps to the end) */
      tween: function (from, to, ms, onUpdate, onDone) {
        if (reduced() || ms <= 0) { onUpdate(to); if (onDone) onDone(); return { cancel: function () {} }; }
        var t0 = null, id = 0, dead = false;
        function step(ts) {
          if (dead) return;
          if (t0 == null) t0 = ts;
          var k = Math.min(1, (ts - t0) / ms);
          var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          onUpdate(from + (to - from) * e);
          if (k < 1) id = requestAnimationFrame(step); else if (onDone) onDone();
        }
        id = requestAnimationFrame(step);
        return { cancel: function () { dead = true; cancelAnimationFrame(id); } };
      },

      /* ---- speech (optional; only when an English voice exists) ---- */
      canSpeak: function () {
        if (!('speechSynthesis' in win)) return false;
        var vs = win.speechSynthesis.getVoices();
        for (var i = 0; i < vs.length; i++) if (/^en/i.test(vs[i].lang)) return true;
        return false;
      },
      onVoices: function (cb) {
        if (!('speechSynthesis' in win)) return;
        var f = function () { cb(api.canSpeak()); };
        if (win.speechSynthesis.addEventListener) win.speechSynthesis.addEventListener('voiceschanged', f);
        f();
      },
      speak: function (text, opt) {
        if (!api.canSpeak()) return false;
        try {
          var u = new win.SpeechSynthesisUtterance(text), vs = win.speechSynthesis.getVoices(), lang = (opt && opt.lang) || 'en-US';
          var pick = null;
          for (var i = 0; i < vs.length; i++) { if (vs[i].lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) { pick = vs[i]; break; } }
          if (!pick) for (var j = 0; j < vs.length; j++) if (/^en/i.test(vs[j].lang)) { pick = vs[j]; break; }
          if (pick) u.voice = pick;
          u.lang = pick ? pick.lang : lang;
          u.rate = (opt && opt.rate) || 0.9;
          win.speechSynthesis.cancel(); win.speechSynthesis.speak(u);
          return true;
        } catch (e) { return false; }
      },
      destroy: function () { alive = false; syncAll(); }
    };
    mount.appendChild(status);                        // keep the live region inside the mount
    return api;
  }

  /* ---------- mounting ---------- */
  function mountBox(box) {
    if (box.getAttribute('data-mounted')) return;
    var name = box.getAttribute('data-sim');
    var def = REG[name];
    if (!def) { console.error('M6SIM: unknown sim "' + name + '"'); return; }
    var mount = box.querySelector('.sim-mount');
    if (!mount) { mount = h('div', { class: 'sim-mount' }); box.insertBefore(mount, box.firstChild); }
    box.setAttribute('data-mounted', '1');
    box.setAttribute('role', 'group');
    var title = box.getAttribute('data-title');
    if (title) { box.setAttribute('aria-label', title); box.insertBefore(h('div', { class: 'sim-head' }, title), mount); }
    mount.textContent = '';
    var api = makeApi(box, mount, name);
    try { def(mount, api); }
    catch (e) {
      console.error('M6SIM: "' + name + '" failed', e);
      mount.appendChild(h('p', { class: 'sim-fallback' }, 'แสดงส่วนนี้ไม่ได้ในเบราว์เซอร์นี้'));
    }
  }
  function mountIn(el) {
    var list = el.querySelectorAll ? el.querySelectorAll('.simbox[data-sim]') : [];
    for (var i = 0; i < list.length; i++) mountBox(list[i]);
  }

  win.M6SIM = { register: function (name, fn) { REG[name] = fn; }, mountIn: mountIn, has: function (n) { return !!REG[n]; }, names: function () { return Object.keys(REG); } };
})();
