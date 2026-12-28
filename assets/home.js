// The homepage's sample iPhone, dials and cat. Nothing here is stored or sent. Every line someone can
// read is in _lang/<language>.json, which the build puts into the page as #words.
(() => {
  const words = JSON.parse(document.getElementById('words').textContent), plural = new Intl.PluralRules(document.documentElement.lang);
  // A line with a number in it can have one wording for each plural form, or for one exact number ("=0").
  const say = (line, values = {}, n = values.n) => {
    if (typeof line === 'object') line = line[`=${n}`] ?? line[plural.select(n)] ?? line.other;
    return line.replace(/{(\w+)}/g, (_, key) => values[key]);
  };
  const duration = (h, m) => [h && say(words.hour, { n: h }), m && say(words.minute, { n: m })].filter(Boolean).join(words.join);
  // The headline has less room, so a language can shorten the time there.
  const headline = (h, m) => {
    const short = words.headline?.[h && m ? 'both' : h ? 'hours' : 'minutes'];
    return short ? say(short, { h, m, mm: String(m).padStart(2, '0') }, h || m) : duration(h, m);
  };
  const seconds = s => [s >= 60 && say(words.minute, { n: Math.floor(s / 60) }), (s < 60 || s % 60) && say(words.second, { n: s % 60 })].filter(Boolean).join(words.join);
  const clockFormat = new Intl.DateTimeFormat(words.clock.locale, { hour: words.clock.hour, minute: '2-digit' });
  const time = date => clockFormat.format(date);
  const timeNow = date => words.clock.plainNow ? time(date).replace(/^0/, '') : time(date);
  const statusTime = date => clockFormat.formatToParts(date).filter(p => p.type === 'hour' || p.type === 'minute').map(p => p.value).join(':');
  const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)];
  const body = document.body, still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0'), clock = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  document.documentElement.classList.add('js');

  // The cat. The same lids as App/Keeper.swift, on the 400-point drawing of the icon.
  const LID = {
    glare: [84, 151, 120.7, 155.7, 152.7, 169.7, 180, 193], lower: [84, 151, 78, 208, 146, 227, 180, 193],
    soft: [84, 151, 104, 126, 160, 132, 180, 193], asleep: [86, 180, 104, 207, 152, 211, 178, 192],
    pleased: [86, 202, 104, 164, 158, 164, 178, 202],
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let made = 0;
  class Cat {
    constructor(svg) {
      const id = `lid${++made}`;
      $('.eyes', svg)?.remove();
      const paws = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      paws.setAttribute('class', 'eyes');
      const eye = `<path class="lid"/><g clip-path="url(#${id})"><circle r="18"/></g><path class="lash"/>`;
      paws.innerHTML = `<clipPath id="${id}"><path/></clipPath><g>${eye}</g><g transform="matrix(-1 0 0 1 400 0)">${eye}</g>`;
      svg.append(paws);
      Object.assign(this, { svg, shapes: $$('path:not(.lash)', paws), lashes: $$('.lash', paws), pupils: $$('circle', paws) });
      this.now = { open: 1, blink: 0, glare: 1, pleased: 0, x: 0, y: 0 };
      this.goal = { ...this.now };
      this.speed = 0.2;
      this.draw();
      new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }).observe(svg);
    }
    set(goal, speed = 0.2) { Object.assign(this.goal, goal); this.speed = speed; this.wake(); }
    wake() {
      if (this.frame || this.seen === false) return;
      if (still.matches) { Object.assign(this.now, this.goal); return this.draw(); }
      const step = () => {
        let moving = false;
        for (const k in this.goal) {
          const gap = this.goal[k] - this.now[k];
          if (Math.abs(gap) > 0.003) { this.now[k] += gap * this.speed; moving = true; } else this.now[k] = this.goal[k];
        }
        this.draw();
        this.frame = moving && this.seen !== false ? requestAnimationFrame(step) : 0;
      };
      this.frame = requestAnimationFrame(step);
    }
    draw() {
      const { glare, pleased, x, y } = this.now, open = this.now.open * (1 - this.now.blink);
      const shut = mix(LID.asleep, LID.pleased, pleased), top = mix(shut, mix(LID.soft, LID.glare, glare), open), low = mix(shut, LID.lower, open);
      const d = `M${top[0]} ${top[1]}C${top.slice(2)}L${low[6]} ${low[7]}C${low[4]} ${low[5]} ${low[2]} ${low[3]} ${low[0]} ${low[1]}Z`;
      this.shapes.forEach(p => p.setAttribute('d', d));
      const line = 13 * Math.max(0, 1 - open * 1.4);
      this.lashes.forEach(p => { p.setAttribute('d', d); p.style.strokeWidth = line; p.style.display = line ? '' : 'none'; });
      this.pupils.forEach((c, i) => { c.setAttribute('cx', 134 + (i ? -x : x) * 17); c.setAttribute('cy', 174 + y * 17); c.style.display = open > 0.12 ? '' : 'none'; });
    }
    look(px, py) {
      const box = this.svg.getBoundingClientRect(), v = this.svg.viewBox.baseVal, u = box.width / v.width;
      const dx = px - (box.left + (200 - v.x) * u), dy = py - (box.top + (180 - v.y) * u), far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 160);
      this.set({ x: dx / far * reach * 0.95, y: dy / far * reach });
    }
    blink() {
      if (this.goal.open < 1 || still.matches) return;
      this.set({ blink: 1 }, 0.5);
      setTimeout(() => this.set({ blink: 0 }, 0.3), 130);
    }
  }
  const cats = $$('[data-cat]').map(svg => new Cat(svg));
  const catIn = q => cats.find(c => c.svg.closest(q));
  const host = catIn('.hero'), sitter = catIn('.pause'), guard = catIn('.quit'), nightCat = catIn('.bed'), last = catIn('.finale');
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') for (const c of cats) if (c.seen && c.goal.open === 1) c.look(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener('pointerdown', e => { for (const c of cats) if (c.seen && c.goal.open === 1) c.look(e.clientX, e.clientY); }, { passive: true });
  (function idle() {
    setTimeout(() => { for (const c of cats) if (c.seen) c.blink(); idle(); }, 3200 + Math.random() * 5000);
  })();

  // Time on this page, for the last scene. It never leaves the page.
  let shown = Date.now(), here = 0, away = 0, trips = 0, hiddenAt = 0;
  const spent = () => Math.round((here + (document.hidden ? 0 : Date.now() - shown)) / 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { here += Date.now() - shown; hiddenAt = Date.now(); return; }
    shown = Date.now();
    if (hiddenAt && shown - hiddenAt > 2000) { trips++; away += shown - hiddenAt; }
  });

  // Hero: the phone the cat holds
  const hero = $('[data-hero]'), screen = $('.screen', hero), apps = $$('.app', hero), shield = $('[data-shield]');
  const face = $('.shield-face', shield), flying = $('.shield-app', shield), closer = $('[data-shield-close]'), wide = matchMedia('(min-width: 900px)');
  const SESSION = 45 * 60;
  let tried = 0, opened = null, startedAt = 0, busy = false;
  const statusClock = () => { $('[data-clock]').textContent = statusTime(new Date()); };
  statusClock();
  setInterval(() => {
    statusClock();
    if (!startedAt) return;
    const left = Math.max(0, SESSION - Math.floor((Date.now() - startedAt) / 1000));
    $('[data-widget-time]').textContent = clock(left);
    $('[data-widget-ring]').style.strokeDasharray = `${left / SESSION * 100} 101`;
  }, 1000);

  const from = app => {
    const icon = $('img', app).getBoundingClientRect(), all = shield.getBoundingClientRect();
    return { x: icon.left - all.left, y: icon.top - all.top, w: icon.width, right: all.right - icon.right, bottom: all.bottom - icon.bottom, all };
  };
  async function fly(app, opening) {
    const r = from(app), small = `inset(${r.y}px ${r.right}px ${r.bottom}px ${r.x}px round ${r.w * 0.23}px)`;
    const large = `inset(0px 0px 0px 0px round ${wide.matches ? 40 : 0}px)`;
    const options = { duration: still.matches ? 1 : opening ? 420 : 340, easing: 'cubic-bezier(.3,.9,.25,1)', fill: 'both', direction: opening ? 'normal' : 'reverse' };
    const grow = Math.max(r.all.width, 1) / 84;
    flying.src = $('img', app).src;
    await Promise.all([
      face.animate([{ clipPath: small, opacity: 0 }, { opacity: 1, offset: 0.5 }, { clipPath: large, opacity: 1 }], options),
      flying.animate([
        { transform: `translate(${r.x}px,${r.y}px) scale(${r.w / 84})`, opacity: 1 }, { opacity: 0, offset: 0.7 },
        { transform: `translate(0px,${r.all.height * 0.28}px) scale(${grow})`, opacity: 0 }], options),
    ].map(a => a.finished));
  }
  async function open(app, typed) {
    if (busy || opened) return;
    busy = true;
    opened = app;
    $('#shield-title').textContent = words.notes[tried++ % words.notes.length];
    $('#shield-text').textContent = say(words.ends, { time: time(new Date((startedAt || Date.now()) + SESSION * 1000)) });
    (wide.matches ? screen : body).append(shield);
    shield.hidden = false;
    // The phone runs off the bottom of the hero, so the block screen fits the part in view.
    shield.style.height = wide.matches ? `${Math.min(screen.clientHeight, hero.getBoundingClientRect().bottom - screen.getBoundingClientRect().top)}px` : '';
    if (!wide.matches) document.documentElement.style.overflow = 'hidden';
    $('img', app).style.visibility = 'hidden';
    host.set({ open: 1, glare: 1 });
    await fly(app, true);
    (typed ? closer : shield).focus({ preventScroll: true });
    busy = false;
  }
  async function close() {
    if (busy || !opened) return;
    busy = true;
    const first = !startedAt;
    if (first) { startedAt = Date.now(); body.classList.add('night'); paint(); }
    await fly(opened, false);
    shield.hidden = true;
    document.documentElement.style.overflow = '';
    $('img', opened).style.visibility = '';
    opened.focus({ preventScroll: true });
    opened = null;
    busy = false;
    if (!first) return;
    // Iris down, then one app after another goes dark.
    host.set({ x: 0, y: 0 });
    apps.forEach((app, i) => setTimeout(() => app.classList.add('waits'), still.matches ? 0 : 120 + i * 70));
    setTimeout(() => host.blink(), 900);
  }
  apps.forEach(app => app.addEventListener('click', e => open(app, e.detail === 0)));
  closer.addEventListener('click', close);
  shield.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); closer.focus(); }
  });

  // Until someone opens an app, the badge keeps counting and the cat keeps an eye on it.
  const badge = $('[data-badge]'), finger = $('.fingertip');
  let calls = 0;
  const lure = setInterval(() => {
    if (startedAt || opened) return clearInterval(lure);
    if (!host.seen || document.hidden) return;
    calls++;
    if (+badge.textContent < 99) badge.textContent = +badge.textContent + 1 + (calls > 4 ? calls : 0);
    badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
    const at = badge.getBoundingClientRect();
    if (!wide.matches) host.look(at.left, at.top);
    if (calls % 3 === 2 && !still.matches) {
      const icon = $('img', apps[0]).getBoundingClientRect(), all = screen.getBoundingClientRect();
      const x = icon.left - all.left + icon.width * 0.35, y = icon.top - all.top + icon.height * 0.4;
      finger.animate([
        { transform: `translate(${x + 40}px,${y + 90}px)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x}px,${y}px) scale(.78)`, opacity: 1, offset: 0.68 }, { transform: `translate(${x}px,${y}px)`, opacity: 0 }], { duration: 1500, easing: 'ease-in-out' });
    }
  }, 1900);

  // A share of the day is the same share of the year
  const dial = $('[data-year]'), range = $('input', dial), grip = $('.grip', dial);
  function year() {
    const minutes = +range.value, days = Math.round(minutes / 1440 * 365), half = Math.floor(days / 2), turn = minutes / 1440 * 2 * Math.PI;
    const h = Math.floor(minutes / 60), m = minutes % 60, daysText = say(words.days, { n: days });
    $('[data-hours]').textContent = headline(h, m);
    $('[data-days]').textContent = daysText;
    $('[data-half]').textContent = half;
    if (words.half) $('[data-half-note]').innerHTML = say(words.half, { n: half });
    $('[data-spent]').style.strokeDasharray = `${days} 366`;
    $('[data-back]').style.strokeDasharray = `${half} 366`;
    grip.style.left = `${50 + 42.5 * Math.sin(turn)}%`;
    grip.style.top = `${50 - 42.5 * Math.cos(turn)}%`;
    range.setAttribute('aria-valuetext', say(words.daily, { time: duration(h, m), days: daysText }));
  }
  range.addEventListener('input', year);
  const turnTo = e => {
    const box = dial.getBoundingClientRect();
    let share = Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) / (2 * Math.PI);
    if (share < 0) share += 1;
    // Past the top in either direction it stays at the end it came from.
    if (Math.abs(share - range.value / 1440) > 0.5) return;
    range.value = share * 1440;
    year();
  };
  grip.addEventListener('pointerdown', e => { grip.setPointerCapture(e.pointerId); e.preventDefault(); });
  grip.addEventListener('pointermove', e => { if (grip.hasPointerCapture(e.pointerId)) turnTo(e); });
  dial.addEventListener('click', e => {
    const box = dial.getBoundingClientRect();
    if (Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2) > box.width * 0.33) turnTo(e);
  });
  year();

  // Scrolling runs the session: 20 minutes blocked, 5 open, 20 blocked
  const pause = $('[data-pause]'), segments = $$('[data-seg]', pause).map(el => ({ el, from: +el.dataset.seg.split(' ')[0], to: +el.dataset.seg.split(' ')[1] }));
  function session(p) {
    const m = p < 0.36 ? p / 0.36 * 20 : p < 0.74 ? 20 + (p - 0.36) / 0.38 * 5 : 25 + (p - 0.74) / 0.26 * 19;
    const isOpen = m >= 20 && m < 25;
    for (const s of segments) {
      const start = clamp(m, s.from, s.to);
      s.el.style.strokeDasharray = `${s.to - start} 46`;
      s.el.style.strokeDashoffset = -start;
      s.el.style.visibility = s.to - start > 0.01 ? '' : 'hidden';
    }
    $('[data-left]').textContent = clock(Math.ceil((isOpen ? 25 - m : 45 - m) * 60));
    $('[data-phase]').textContent = isOpen ? words.during : m < 20 ? words.before : words.after;
    $('.four').dataset.open = isOpen;
    if (sitter.goal.open !== (isOpen ? 0 : 1)) sitter.set({ open: isOpen ? 0 : 1, x: 0, y: isOpen ? 0 : 0.6 }, 0.12);
  }

  // The end: the light spreads from the cat's eyes
  const finale = $('[data-finale]'), summary = $('[data-summary]'), done = $('[data-done]'), tint = $('meta[name=theme-color]');
  let arrived = false;
  function finish() {
    arrived = true;
    const total = spent();
    summary.textContent = say(words.here, { time: seconds(total) }) + say(words.tried, { n: tried }) + (trips ? say(words.left, { n: trips, time: seconds(Math.round(away / 1000)) }) : '');
    if (!still.matches) done.animate([{ strokeDasharray: '0 101' }, { strokeDasharray: '100 101' }], { duration: 1100, easing: 'cubic-bezier(.4,0,.2,1)' });
    setTimeout(() => last.set({ open: 0, pleased: 1 }, 0.14), still.matches ? 0 : 900);
  }
  function paint() {
    const tall = innerHeight, p = pause.getBoundingClientRect(), f = finale.getBoundingClientRect();
    if (p.top < tall && p.bottom > 0) session(clamp(p.height > tall * 2 ? -p.top / (p.height - tall) : (tall * 0.8 - p.top) / p.height));
    const light = still.matches ? 1 : clamp((tall * 0.62 - f.top) / (tall * 0.5));
    finale.style.setProperty('--light', `${light ** 2 * 130}%`);
    if (light > 0.86 && !arrived) finish();
    if (light < 0.2 && arrived) { arrived = false; last.set({ open: 1, pleased: 0 }); }
    const yellow = !body.classList.contains('night') && hero.getBoundingClientRect().bottom > 40 || light > 0.9 && f.top < 40 && f.bottom > 40;
    const color = yellow ? '#ffda00' : '#000000';
    if (tint && tint.content !== color) { tint.content = color; document.documentElement.style.setProperty('--edge', color); }
  }
  let queued = 0;
  const queue = () => { queued ||= requestAnimationFrame(() => { queued = 0; paint(); }); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  paint();

  // Trying to quit
  const trial = $('[data-trial]'), press = $('[data-press]'), count = $('[data-count]'), ring = $('[data-close]'), sum = $('[data-sum]'), answer = $('#answer'), note = $('[data-note]');
  let way = 'hold', holding = 0, waited = 0, waiting = false, solved = 0, right = 0, ticker = 0, complete = false;
  const fill = share => { ring.style.strokeDasharray = `${share * 100} 101`; ring.style.visibility = share ? '' : 'hidden'; guard.set({ glare: 1 - share, x: 0, y: share && share < 1 ? 1 : 0.4 }); };
  function ask() {
    const a = 12 + Math.floor(Math.random() * 68), b = 12 + Math.floor(Math.random() * 68);
    right = a + b;
    $('[data-question]').textContent = `${a} + ${b}`;
    answer.value = '';
  }
  function choose(next) {
    way = next;
    cancelAnimationFrame(ticker);
    holding = waited = solved = 0;
    waiting = complete = false;
    $$('[data-way]').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === way));
    sum.hidden = way !== 'sums';
    press.hidden = way === 'sums';
    press.setAttribute('aria-label', way === 'hold' ? words.holdFor : words.waitFor);
    count.textContent = way === 'wait' ? 60 : 10;
    note.textContent = way === 'sums' ? words.sums[0] : words[way];
    if (way === 'sums') ask();
    guard.set({ open: 1, pleased: 0 });
    fill(0);
  }
  function succeed() {
    complete = true;
    cancelAnimationFrame(ticker);
    fill(1);
    sum.hidden = true;
    press.hidden = false;
    count.textContent = '0';
    note.textContent = words.through;
    guard.set({ open: 0, pleased: 1 }, 0.12);
  }
  function tick(before) {
    ticker = requestAnimationFrame(now => {
      const passed = Math.min(now - before, 100) / 1000;
      if (way === 'hold') {
        const held = (performance.now() - holding) / 1000;
        if (held >= 10) return succeed();
        fill(held / 10);
        count.textContent = Math.ceil(10 - held);
      } else {
        waited += passed;
        if (waited >= 60) return succeed();
        fill(waited / 60);
        const left = Math.ceil(60 - waited), line = words.waiting[Math.min(2, Math.floor((left - 1) / 20))];
        count.textContent = left;
        if (note.textContent !== line) note.textContent = line;
      }
      tick(now);
    });
  }
  function begin() {
    if (complete) return choose(way);
    if (way === 'hold') { holding = performance.now(); note.textContent = words.hold; tick(holding); }
    else if (!waiting) { waiting = true; tick(performance.now()); }
  }
  function release() {
    if (way !== 'hold' || !holding || complete) return;
    cancelAnimationFrame(ticker);
    note.textContent = say(words.letGo, { n: Math.floor((performance.now() - holding) / 1000) });
    holding = 0;
    count.textContent = 10;
    fill(0);
  }
  press.addEventListener('pointerdown', e => { if (e.button === 0) begin(); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) press.addEventListener(type, release);
  press.addEventListener('contextmenu', e => e.preventDefault());
  press.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); } });
  press.addEventListener('keyup', release);
  $$('[data-way]').forEach(b => b.addEventListener('click', () => choose(b.dataset.way)));
  sum.addEventListener('submit', e => e.preventDefault());
  answer.addEventListener('input', () => {
    const typed = answer.value.trim();
    if (+typed === right) {
      solved++;
      if (solved === 3) return succeed();
      fill(solved / 3);
      note.textContent = words.sums[solved];
      ask();
    } else if (typed.length >= String(right).length) {
      answer.classList.remove('wrong'); void answer.offsetWidth; answer.classList.add('wrong');
      answer.select();
    }
  });
  choose('hold');

  // Bedtime, by the clock on this device
  const room = $('.room'), lamp = $('[data-lamp]');
  const today = new Date(), minutes = today.getHours() * 60 + today.getMinutes(), until = 22 * 60 + 30 - minutes;
  const bedtime = until <= 0 || minutes < 7 * 60 ? words.bedNow : say(words.bedLater, { now: timeNow(today), time: duration(Math.floor(until / 60), until % 60) });
  $('[data-bedtime]').textContent = bedtime;
  nightCat.set({ open: 0 });
  const toggle = () => {
    const off = room.classList.toggle('off');
    $('[data-bedtime]').textContent = off ? words.locked : bedtime;
    lamp.setAttribute('aria-pressed', off);
    lamp.textContent = off ? words.lampOn : words.lampOff;
    if (off) setTimeout(() => { if (room.classList.contains('off')) nightCat.set({ open: 1, x: 0, y: 0 }, 0.09); }, still.matches ? 0 : 850);
    else nightCat.set({ open: 0 }, 0.5);
  };
  lamp.addEventListener('click', toggle);
  $('.lamp').addEventListener('click', toggle);

  // Friends sit down around the ring
  const table = $('[data-table]'), friends = $$('.seats img', table), invite = $('[data-invite]'), arc = $('[data-chairs]', table);
  // One piece of the ring for each seat, in the order people sit down
  const arcs = [0, 2, 4, 1, 5, 3].map(place => {
    const piece = arc.cloneNode();
    piece.setAttribute('stroke-dasharray', '8.6 60');
    piece.setAttribute('stroke-dashoffset', 0);
    piece.setAttribute('transform', `rotate(${place * 60 - 25.8} 160 160)`);
    arc.before(piece);
    return piece;
  });
  arc.remove();
  let present = 1;
  function seat(n) {
    present = n;
    friends.forEach((f, i) => f.classList.toggle('away', i >= n));
    arcs.forEach((a, i) => { a.style.opacity = i < n ? 1 : 0; });
    $('[data-present]').textContent = n;
    invite.textContent = n < 6 ? words.invite : words.again;
  }
  seat(1);
  invite.hidden = false;
  invite.addEventListener('click', () => seat(present < 6 ? present + 1 : 1));
  friends.forEach(f => {
    f.addEventListener('click', () => { f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); });
    f.addEventListener('animationend', () => f.classList.remove('hop'));
  });
  const arrive = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    arrive.disconnect();
    [2, 3].forEach((n, i) => setTimeout(() => { if (present === n - 1) seat(n); }, 500 + i * 700));
  }, { threshold: 0.6 });
  arrive.observe(table);
})();
