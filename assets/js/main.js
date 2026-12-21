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

  var folders = document.querySelectorAll('.folder');
  folders.forEach(function (f) {
    f.addEventListener('click', function () {
      var open = f.getAttribute('aria-expanded') === 'true';
      folders.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
      f.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });
})();
