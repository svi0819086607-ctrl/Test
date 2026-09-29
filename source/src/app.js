(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  var NS = 'm6t1:';
  function get(k, d) { try { var v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }

  var subjects = $$('.subject');
  var tabs = $$('.tab');
  var bar = $('.tabbar');
  var read = get('read', {});
  var current = null;

  /* ---------- topics: numbering, index chips, read + fold buttons ---------- */
  var expandAll = !!$('.app[data-expanded]');
  var folders = {};   // topic id -> function(collapsed)
  subjects.forEach(function (s) {
    var key = s.id.replace('sub-', '');
    var list = $('.topic-index', s);
    var topics = $$('article.topic', s);
    var setters = [];
    topics.forEach(function (t, i) {
      var head = $('.topic-head', t), h3 = $('h3', t);
      if (!t.id) t.id = key + '-t' + (i + 1);
      var no = el('span', 'topic-no'); no.textContent = String(i + 1); no.setAttribute('aria-hidden', 'true');
      head.insertBefore(no, head.firstChild);

      var wrap = el('div', 'topic-title');
      head.insertBefore(wrap, h3); wrap.appendChild(h3);
      var tldr = t.getAttribute('data-tldr');
      if (tldr) { var pk = el('p', 'topic-peek'); pk.textContent = tldr; wrap.appendChild(pk); }

      var tools = el('div', 'topic-tools');
      var done = el('button', 'chip-btn', '<span class="dot"></span>อ่านแล้ว');
      done.type = 'button'; done.setAttribute('aria-pressed', read[t.id] ? 'true' : 'false');
      var fold = el('button', 'chip-btn', '<span class="fold" aria-hidden="true">▾</span><span class="fold-t">ย่อ</span>');
      fold.type = 'button';
      tools.appendChild(done); tools.appendChild(fold); head.appendChild(tools);

      function setFold(collapsed) {
        t.classList.toggle('collapsed', collapsed);
        fold.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        fold.lastChild.textContent = collapsed ? 'เปิดอ่าน' : 'ย่อ';
        if (!collapsed && window.M6SIM) window.M6SIM.mountIn(t);
      }
      folders[t.id] = setFold; setters.push(setFold);
      setFold(!expandAll);
      fold.addEventListener('click', function () { setFold(!t.classList.contains('collapsed')); });
      head.addEventListener('click', function (e) { if (!e.target.closest('.topic-tools')) fold.click(); });

      var chip = null;
      if (list) {
        var li = el('li'), a = el('a');
        a.href = '#' + t.id;
        var b = el('b'); b.textContent = String(i + 1);
        a.appendChild(b);
        a.appendChild(doc.createTextNode(t.getAttribute('data-short') || h3.textContent.trim()));
        a.addEventListener('click', function (e) { e.preventDefault(); goTopic(t.id); });
        li.appendChild(a); list.appendChild(li); chip = a;
      }
      function paint() { if (chip) chip.classList.toggle('read', !!read[t.id]); }
      paint();
      done.addEventListener('click', function () {
        if (read[t.id]) delete read[t.id]; else read[t.id] = 1;
        done.setAttribute('aria-pressed', read[t.id] ? 'true' : 'false');
        put('read', read); paint(); counts();
      });
    });
    var ex = $('.expand-btn', s);
    if (ex) ex.addEventListener('click', function () {
      var anyCollapsed = topics.some(function (t) { return t.classList.contains('collapsed'); });
      setters.forEach(function (f) { f(!anyCollapsed); });
      ex.textContent = anyCollapsed ? 'ย่อทั้งหมด' : 'ขยายทั้งหมด';
    });
  });

  function counts() {
    subjects.forEach(function (s) {
      var key = s.id.replace('sub-', '');
      var all = $$('article.topic', s), n = 0;
      all.forEach(function (t) { if (read[t.id]) n++; });
      var tab = $('.tab[data-key="' + key + '"] small');
      if (tab) tab.textContent = 'อ่านแล้ว ' + n + '/' + all.length;
    });
  }

  /* ---------- multiple-choice practice ---------- */
  function scores() {
    subjects.forEach(function (s) {
      var qs = $$('.q', s), asked = 0, ok = 0;
      qs.forEach(function (q) { if (q.classList.contains('done')) { asked++; if (q.classList.contains('ok')) ok++; } });
      var out = $('.score', s);
      if (out) out.textContent = asked ? 'ทำถูก ' + ok + ' จาก ' + asked + ' ข้อที่ตอบแล้ว' : (qs.length ? 'แบบฝึกหัด ' + qs.length + ' ข้อ' : '');
    });
  }
  $$('.q').forEach(function (q) {
    var s = q.closest('.subject');
    var th = s && s.getAttribute('data-choice') === 'th';
    var L = th ? ['ก', 'ข', 'ค', 'ง', 'จ'] : ['A', 'B', 'C', 'D', 'E'];
    var ans = parseInt(q.getAttribute('data-ans'), 10) - 1;
    var items = $$('.opts > li', q);
    items.forEach(function (li, i) {
      var btn = el('button', 'opt'); btn.type = 'button';
      var bub = el('span', 'bub'); bub.textContent = L[i] || String(i + 1);
      var tx = el('span', 'otxt');
      while (li.firstChild) tx.appendChild(li.firstChild);
      btn.appendChild(bub); btn.appendChild(tx); li.appendChild(btn);
      btn.addEventListener('click', function () {
        if (q.classList.contains('done')) return;
        q.classList.add('done');
        if (i === ans) q.classList.add('ok');
        items.forEach(function (x, j) {
          var b = x.firstChild; b.disabled = true;
          if (j === ans) b.classList.add('right'); else if (j === i) b.classList.add('wrong');
        });
        var redo = el('button', 'chip-btn redo', 'ทำใหม่'); redo.type = 'button';
        redo.addEventListener('click', function () {
          q.classList.remove('done', 'ok');
          items.forEach(function (x) { var b = x.firstChild; b.disabled = false; b.classList.remove('right', 'wrong'); });
          redo.remove(); scores();
        });
        q.appendChild(redo); scores();
      });
    });
  });

  /* ---------- tabs ---------- */
  function activate(key, scroll) {
    if (!doc.getElementById('sub-' + key)) return false;
    subjects.forEach(function (s) { s.hidden = s.id !== 'sub-' + key; });
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-key') === key;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    var strip = $('.tabs'), sel = $('.tab[aria-selected="true"]');
    if (strip && sel && strip.scrollWidth > strip.clientWidth) {
      var off = sel.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
      strip.scrollLeft = off - (strip.clientWidth - sel.offsetWidth) / 2;
    }
    current = key; put('tab', key);
    try { history.replaceState(null, '', '#' + key); } catch (e) {}
    if (scroll && bar.getBoundingClientRect().top <= 1) {
      var target = $('#sub-' + key);
      window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight);
    }
    return true;
  }
  function goTopic(id) {
    var t = doc.getElementById(id); if (!t) return false;
    var s = t.closest('.subject'); if (!s) return false;
    activate(s.id.replace('sub-', ''));
    if (folders[id]) folders[id](false);
    window.scrollTo(0, t.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight - 8);
    return true;
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activate(t.getAttribute('data-key'), true); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); tabs[n].focus(); activate(tabs[n].getAttribute('data-key'), true); }
    });
  });
  window.addEventListener('hashchange', function () {
    var h = location.hash.slice(1);
    if (h && !activate(h, true)) goTopic(h);
  });

  /* ---------- tools ---------- */
  var quickBtns = $$('#btn-quick, .quick-btn');
  function setQuick(on) {
    doc.body.classList.toggle('quick', on);
    quickBtns.forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    put('quick', on);
  }
  quickBtns.forEach(function (b) {
    b.addEventListener('click', function () { setQuick(!doc.body.classList.contains('quick')); });
  });
  setQuick(!!get('quick', false));

  var themeBtn = $('#btn-theme'), modes = ['auto', 'dark', 'light'], names = { auto: 'อัตโนมัติ', dark: 'มืด', light: 'สว่าง' };
  function setTheme(m) {
    if (m === 'dark' || m === 'light') root.setAttribute('data-theme', m); else root.removeAttribute('data-theme');
    if (themeBtn) themeBtn.textContent = 'ธีม: ' + names[m];
    put('theme', m);
  }
  if (themeBtn) {
    var m0 = get('theme', 'auto'); if (modes.indexOf(m0) < 0) m0 = 'auto';
    setTheme(m0);
    themeBtn.addEventListener('click', function () {
      var cur = get('theme', 'auto'); setTheme(modes[(modes.indexOf(cur) + 1) % modes.length]);
    });
  }

  window.addEventListener('beforeprint', function () { subjects.forEach(function (s) { s.hidden = false; }); });
  window.addEventListener('afterprint', function () { if (current) activate(current); });

  /* ---------- start ---------- */
  counts(); scores();
  var h = location.hash.slice(1), start = tabs.length ? tabs[0].getAttribute('data-key') : 'language';
  var saved = get('tab', null);
  if (saved && doc.getElementById('sub-' + saved)) start = saved;
  if (h && doc.getElementById('sub-' + h)) start = h;
  var returning = !!get('seen', false); put('seen', true);
  activate(start);
  if (h && !doc.getElementById('sub-' + h) && doc.getElementById(h)) goTopic(h);
  else if (returning && !h && window.pageYOffset < 2) {
    // returning visitors skip the masthead and land on the tab bar
    window.scrollTo({ top: bar.getBoundingClientRect().top + window.pageYOffset, behavior: 'instant' });
  }
})();
