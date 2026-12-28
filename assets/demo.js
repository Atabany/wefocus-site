// The example is a 45-minute session with Messages available from minute 20 to 25.
(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const german = document.documentElement.lang === 'de';
  const controls = root.querySelector('.moments');
  const buttons = [...controls.querySelectorAll('button')];
  const phases = german ? ['Fokuszeit', 'Geplante Pause', 'Fokuszeit'] : ['Focus', 'Planned break', 'Focus'];
  const link = new URL(location.href);
  const steps = ['before', 'break', 'after'];

  function select(index) {
    const isBreak = index === 1;
    root.querySelector('[data-time]').textContent = ['35:00', '05:00', '20:00'][index];
    root.querySelector('[data-phase]').textContent = phases[index];
    root.querySelector('.progress').setAttribute('stroke-dasharray', [35, 25, 20][index] + ' 45');
    const messages = root.querySelector('[data-allowed]');
    messages.dataset.allowed = String(isBreak);
    messages.querySelector('b').textContent = isBreak
      ? (german ? 'Frei' : 'Open') : (german ? 'Gesperrt' : 'Blocked');
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  }

  const initial = steps.indexOf(link.searchParams.get('preview'));
  if (initial !== -1) select(initial);
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    select(i);
    const url = new URL(location.href);
    url.searchParams.set('preview', steps[i]);
    history.replaceState(null, '', url);
  }));
  controls.hidden = false;
  const qr = document.querySelector('.qr-pop');
  document.addEventListener('click', event => {
    if (!qr.contains(event.target)) qr.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && qr.open) {
      qr.open = false;
      qr.querySelector('summary').focus();
    }
  });
})();
