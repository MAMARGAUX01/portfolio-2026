(function () {
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('sommaire');
  var closeBtn = document.querySelector('.sommaire-close');
  var motionBtn = document.querySelector('.motion-toggle');
  var root = document.documentElement;

  function setMotion(on) {
    root.setAttribute('data-motion', on ? 'on' : 'off');
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      motionBtn.textContent = motionBtn.getAttribute(on ? 'data-on' : 'data-off');
    }
    try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('motion'); } catch (e) {}
  setMotion(saved !== 'off');
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      setMotion(root.getAttribute('data-motion') === 'off');
    });
  }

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
})();
