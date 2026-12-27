(function () {
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('sommaire');
  var closeBtn = document.querySelector('.sommaire-close');

  function focusables() {
    return menu.querySelectorAll('a[href], button');
  }
  function openMenu() {
    menu.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function closeMenu() {
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    burger.focus();
  }
  burger.addEventListener('click', function () {
    if (menu.hidden) { openMenu(); } else { closeMenu(); }
  });
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) {
    if (e.target === menu) { closeMenu(); }
  });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) { return; }
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {
      var list = focusables();
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var range = box.querySelector('.compare-range');
    var top = box.querySelector('.compare-top');
    function update() { top.style.clipPath = 'inset(0 0 0 ' + range.value + '%)'; }
    range.addEventListener('input', update);
    update();
  });

  var root = document.querySelector('.dossier');
  if (root) {
    var tabs = [].slice.call(root.querySelectorAll('.d-tab'));
    var pages = [].slice.call(root.querySelectorAll('.page'));
    var track = root.querySelector('.pages');
    var segs = [].slice.call(root.querySelectorAll('.c-seg'));
    var count = root.querySelector('.c-count');
    var mq = window.matchMedia('(max-width: 820px)');
    var n = pages.length;
    var cur = -1;
    var current = 0;
    var want = null;
    var wantTimer = 0;
    function setOpen(i, focusPage) {
      cur = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      pages.forEach(function (p, k) { p.classList.toggle('is-open', k === i); });
      root.classList.toggle('has-open', i >= 0);
      if (i >= 0 && focusPage) { pages[i].focus({ preventScroll: true }); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function (e) {
        if (cur === i) { setOpen(-1); } else { setOpen(i, e.detail === 0); }
      });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (d) { e.preventDefault(); tabs[(i + d + n) % n].focus(); }
      });
    });
    pages.forEach(function (p, i) {
      p.querySelector('.p-close').addEventListener('click', function () { setOpen(-1); tabs[i].focus(); });
    });
    root.addEventListener('click', function (e) {
      if (mq.matches || cur >= 0) { return; }
      if (e.target.closest('.book-img, .c-title')) { setOpen(0); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !menu.hidden || cur < 0 || mq.matches) { return; }
      var k = cur;
      setOpen(-1);
      if (root.contains(document.activeElement)) { tabs[k].focus(); }
    });
    function update() {
      if (!mq.matches) { return; }
      var tr = track.getBoundingClientRect();
      var mid = tr.left + tr.width / 2;
      var best = 0;
      var bestD = Infinity;
      pages.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var d = Math.abs(r.left + r.width / 2 - mid);
        var k = Math.min(1, d / (r.width + 14));
        s.style.setProperty('--s', (1 - 0.12 * k).toFixed(3));
        s.style.setProperty('--o', (1 - 0.55 * k).toFixed(3));
        s.style.setProperty('--b', (1 - 0.3 * k).toFixed(3));
        if (d < bestD) { bestD = d; best = i; }
      });
      current = best;
      segs.forEach(function (g, i) { g.classList.toggle('on', i === best); });
      count.textContent = (best + 1) + ' / ' + n;
    }
    function apply() {
      var m = mq.matches;
      pages.forEach(function (p) {
        p.setAttribute('role', m ? 'group' : 'tabpanel');
        if (m) { p.removeAttribute('tabindex'); p.setAttribute('aria-roledescription', 'slide'); } else { p.setAttribute('tabindex', '-1'); p.removeAttribute('aria-roledescription'); }
      });
      if (m) {
        setOpen(-1);
        track.setAttribute('tabindex', '0');
        track.setAttribute('role', 'group');
        track.setAttribute('aria-roledescription', track.getAttribute('data-carousel'));
        track.setAttribute('aria-label', track.getAttribute('data-label'));
        pages.forEach(function (p) { p.style.removeProperty('--s'); });
        update();
      } else {
        ['tabindex', 'role', 'aria-roledescription', 'aria-label'].forEach(function (a) { track.removeAttribute(a); });
        pages.forEach(function (p) { ['--s', '--o', '--b'].forEach(function (v) { p.style.removeProperty(v); }); });
      }
    }
    function goTo(i) {
      i = Math.max(0, Math.min(n - 1, i));
      want = i;
      clearTimeout(wantTimer);
      wantTimer = setTimeout(function () { want = null; }, 800);
      var s = pages[i];
      var left = s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
      track.scrollTo({ left: left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) { return; }
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    pages.forEach(function (s, i) {
      s.addEventListener('click', function () { if (mq.matches && i !== current) { goTo(i); } });
    });
    track.addEventListener('keydown', function (e) {
      if (!mq.matches) { return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo((want === null ? current : want) + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo((want === null ? current : want) - 1); }
    });
    if (mq.addEventListener) { mq.addEventListener('change', apply); }
    apply();
    window.addEventListener('load', update);
  }
})();
(function () {
  document.querySelectorAll('.embed-gate button[data-src]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.embed');
      var f = document.createElement('iframe');
      f.src = b.getAttribute('data-src');
      f.title = b.getAttribute('data-title');
      f.setAttribute('allowfullscreen', '');
      box.textContent = '';
      box.appendChild(f);
    });
  });
})();
