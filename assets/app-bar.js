// Mobile download bar: on phones it is the App Store call to action from the first screen (the header has
// no badge there), hidden while another App Store button is on screen. No JS: the bar never appears.
(function () {
  var bar = document.querySelector('[data-app-bar]');
  if (!bar || !('IntersectionObserver' in window)) return;
  var phone = window.matchMedia('(max-width: 820px)');
  var onScreen = new Set();
  function update() {
    document.body.classList.toggle('has-app-bar', phone.matches);
    bar.classList.toggle('show', phone.matches && onScreen.size === 0);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) onScreen.add(e.target); else onScreen.delete(e.target); });
    update();
  });
  document.querySelectorAll('.hero-cta, main .cta, .footer-cta, [data-finale]').forEach(function (el) { io.observe(el); });

  if (phone.addEventListener) phone.addEventListener('change', update);
  // Let the first observation decide visibility. Showing the bar immediately
  // flashes a second download button over the homepage rating on first paint.
  bar.hidden = false;
  if (!document.querySelector('.hero-cta')) update();
})();
// The two menus in the header close after a choice, a tap elsewhere or Escape.
(function () {
  var menus = [].slice.call(document.querySelectorAll('.nav-menu'));
  document.addEventListener('click', function (e) { menus.forEach(function (m) { if (m.open && !m.contains(e.target)) m.open = false; }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') menus.forEach(function (m) { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });
  // Someone whose browser asks for another language we have gets a direct link to it. Nobody is redirected.
  var menu = document.querySelector('.lang-menu');
  var wanted = (navigator.languages || [navigator.language || ''])[0].toLowerCase(), here = document.documentElement.lang.toLowerCase();
  var match = menu && [].slice.call(menu.querySelectorAll('a')).filter(function (a) { return wanted.split('-')[0] === a.lang.toLowerCase().split('-')[0]; })[0];
  if (/^zh-(tw|hk|mo|hant)/.test(wanted) || !match || match.lang.toLowerCase() === here) return;
  var offer = match.cloneNode(true);
  offer.className = 'lang-offer';
  menu.replaceWith(offer);
})();
