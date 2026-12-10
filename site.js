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
