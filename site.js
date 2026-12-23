// Shared page behaviour: white header bar on scroll, mobile menu.
(function () {
  var header = document.querySelector('.site-header');
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll);
  onScroll();

  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
  });
})();

// Lightbox: click a painting on Selected work to see it whole, at its real shape.
(function () {
  var works = Array.prototype.slice.call(document.querySelectorAll('.work'));
  if (!works.length) return;

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.hidden = true;
  box.innerHTML =
    '<button class="lb-close" aria-label="Close">&times;</button>' +
    '<button class="lb-prev" aria-label="Previous painting">&#8249;</button>' +
    '<figure><div class="lb-zoom"><img alt=""></div><figcaption></figcaption></figure>' +
    '<button class="lb-next" aria-label="Next painting">&#8250;</button>';
  document.body.appendChild(box);

  var img = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var current = 0;

  function show(i) {
    current = (i + works.length) % works.length;
    img.classList.remove('zoomed');
    var w = works[current];
    var src = w.querySelector('img');
    img.src = src.getAttribute('data-full') || src.getAttribute('src');
    img.alt = src.alt;
    cap.textContent = Array.prototype.slice.call(w.querySelectorAll('h3, p'))
      .map(function (el) { return el.textContent.trim(); })
      .filter(Boolean).join('  ·  ');
  }
  function open(i) {
    show(i);
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.style.overflow = '';
    works[current].querySelector('.frame').focus();
  }

  works.forEach(function (w, i) {
    var frame = w.querySelector('.frame');
    frame.tabIndex = 0;
    frame.setAttribute('role', 'button');
    frame.setAttribute('aria-label', 'View ' + w.querySelector('h3').textContent + ' larger');
    frame.addEventListener('click', function () { open(i); });
    frame.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Hover to zoom into the brushwork (mouse only, like the old Weebly site)
  var zoomBox = box.querySelector('.lb-zoom');
  // Zooms automatically on hover; a click toggles it off and on again.
  // Leaving the painting resets it, so the next hover zooms again.
  if (window.matchMedia('(hover: hover)').matches) {
    var zoomOff = false;
    function aim(e) {
      var r = img.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    }
    function setZoom(on) {
      img.classList.toggle('zoomed', on);
      zoomBox.classList.toggle('is-zoomed', on);
    }
    zoomBox.addEventListener('mousemove', function (e) {
      if (zoomOff) return;
      aim(e);
      setZoom(true);
    });
    zoomBox.addEventListener('click', function (e) {
      zoomOff = !zoomOff;
      if (!zoomOff) aim(e);
      setZoom(!zoomOff);
    });
    zoomBox.addEventListener('mouseleave', function () { zoomOff = false; setZoom(false); });
  }

  // Swipe on phones
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
