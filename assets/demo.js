// Interactive Focus Ring & Planned Break demo on the homepage (EN and DE). Zero dependencies.
(function () {
  var root = document.querySelector('[data-demo]');
  if (!root) return;
  var lang = document.documentElement.lang === 'de' ? 'de' : 'en';
  var T = lang === 'de' ? {
    blocked: 'Gesperrt', open: 'Offen', done: 'Frei',
    phaseFocus: 'Fokuszeit läuft', phaseBreak: 'Geplante Kurzpause', phaseDone: 'Fokuszeit abgeschlossen',
    play: 'Simulation starten', pause: 'Pause',
    minLeft: 'Min. übrig', breakOpen: 'ist offen', finished: 'Fertig',
    rules: {
      any: ['Jederzeit', 'Kein Hindernis. Gut, wenn du nur eine sanfte Erinnerung möchtest.'],
      wait: ['60 Sekunden warten', 'Ein ruhiger 60-Sekunden-Countdown. Meistens ist der Impuls danach vorbei.'],
      breathe: ['Eine Minute atmen', 'Ein geführter Atem-Takt, bevor du aufhören kannst.'],
      type: ['Einen Satz abtippen', 'Tippe einen kurzen Satz genau ab — langsamer als ein reflexhaftes Tippen.'],
      sums: ['Drei Rechenaufgaben', 'Drei kleine Kopfrechenaufgaben holen dich aus dem Autopilot.'],
      hold: ['10 Sekunden gedrückt halten', 'Zehn Sekunden am Stück halten; loslassen startet von vorn.'],
      why: ['Kurz begründen', 'Schreib kurz auf, warum du jetzt aufhörst. Bleibt nur auf deinem Gerät.'],
      none: ['Gar nicht (Pro)', 'Die Sperre läuft bis zum Ende durch — deine geplante Kurzpause öffnet trotzdem pünktlich.']
    }
  } : {
    blocked: 'Blocked', open: 'Open', done: 'Unlocked',
    phaseFocus: 'Focus block running', phaseBreak: 'Planned break open', phaseDone: 'Block complete',
    play: 'Play simulation', pause: 'Pause',
    minLeft: 'min left', breakOpen: 'is open', finished: 'Done',
    rules: {
      any: ['Any time', 'No friction — good when you just want a gentle boundary.'],
      wait: ['60-second wait', 'A calm 60-second countdown before you can end early. Most urges pass before it hits zero.'],
      breathe: ['Minute of breathing', 'One guided minute of paced breathing before the exit button unlocks.'],
      type: ['Type a sentence', 'Type a short sentence accurately — enough to break automatic muscle memory.'],
      sums: ['Solve three sums', 'Three quick mental math sums pull your brain out of autopilot.'],
      hold: ['Hold for 10 seconds', 'Press and hold continuously for ten seconds; letting go resets it.'],
      why: ['Write why', 'Write a short reason before ending. Stays completely private on your iPhone.'],
      none: ['Not possible (Pro)', 'The block holds to the end — and your planned break still opens right on schedule.']
    }
  };

  var PRESETS = {
    deep: { len: 90, brkStart: 40, brkLen: 5, brkApp: lang === 'de' ? 'Nachrichten' : 'Messages' },
    study: { len: 45, brkStart: 20, brkLen: 5, brkApp: 'WhatsApp' },
    evening: { len: 120, brkStart: 60, brkLen: 10, brkApp: lang === 'de' ? 'Nachrichten' : 'Messages' },
    strict: { len: 60, brkStart: 0, brkLen: 0, brkApp: '' }
  };

  var state = { preset: 'deep', pct: 22, rule: 'wait', playing: false, raf: 0, lastTs: 0 };
  var R = 84, C = 2 * Math.PI * R;
  var elBlock = root.querySelector('[data-ring-block]');
  var elBreak = root.querySelector('[data-ring-break]');
  var elHand = root.querySelector('[data-ring-hand]');
  var elTime = root.querySelector('[data-ring-time]');
  var elSub = root.querySelector('[data-ring-sub]');
  var elPhase = root.querySelector('[data-ring-phase]');
  var elRange = root.querySelector('[data-demo-range]');
  var elPlay = root.querySelector('[data-demo-play]');
  var elRuleText = root.querySelector('[data-rule-text]');
  var elBreakChip = root.querySelector('[data-app="break"]');
  var elBreakName = root.querySelector('[data-break-name]');
  var elOtherChips = root.querySelectorAll('[data-app="other"]');

  function render() {
    var p = PRESETS[state.preset];
    var nowMin = (state.pct / 100) * p.len;
    var hasBreak = p.brkLen > 0;
    var inBreak = hasBreak && nowMin >= p.brkStart && nowMin < (p.brkStart + p.brkLen);
    var done = state.pct >= 100;

    // Progress arc (remaining time empties clockwise)
    var remainFrac = Math.max(0, 1 - state.pct / 100);
    elBlock.setAttribute('stroke-dasharray', (remainFrac * C).toFixed(2) + ' ' + C.toFixed(2));
    elBlock.setAttribute('stroke-dashoffset', (-(state.pct / 100) * C).toFixed(2));

    // Break gap arc on the ring
    if (hasBreak) {
      var bLen = (p.brkLen / p.len) * C;
      var bOff = -(p.brkStart / p.len) * C;
      elBreak.setAttribute('stroke-dasharray', Math.max(6, bLen).toFixed(2) + ' ' + C.toFixed(2));
      elBreak.setAttribute('stroke-dashoffset', bOff.toFixed(2));
      elBreak.style.display = '';
    } else {
      elBreak.style.display = 'none';
    }

    // Indicator dot position along the ring
    var angle = (state.pct / 100) * 2 * Math.PI;
    elHand.setAttribute('cx', (105 + R * Math.cos(angle)).toFixed(2));
    elHand.setAttribute('cy', (105 + R * Math.sin(angle)).toFixed(2));

    if (done) {
      elTime.textContent = T.finished;
      elSub.textContent = p.len + ' min';
      elPhase.textContent = T.phaseDone;
      elPhase.setAttribute('data-state', 'done');
    } else if (inBreak) {
      var bLeft = Math.max(1, Math.ceil(p.brkStart + p.brkLen - nowMin));
      elTime.textContent = bLeft + ' min';
      elSub.textContent = p.brkApp + ' ' + T.breakOpen;
      elPhase.textContent = T.phaseBreak;
      elPhase.setAttribute('data-state', 'break');
    } else {
      var left = Math.max(1, Math.ceil(p.len - nowMin));
      elTime.textContent = left + ' min';
      elSub.textContent = T.minLeft;
      elPhase.textContent = T.phaseFocus;
      elPhase.setAttribute('data-state', 'focus');
    }

    if (elBreakChip) {
      if (hasBreak) {
        elBreakChip.style.display = '';
        elBreakName.textContent = p.brkApp;
        var st = done ? 'open' : (inBreak ? 'open' : 'blocked');
        elBreakChip.setAttribute('data-status', st);
        elBreakChip.querySelector('span').textContent = done ? T.done : (inBreak ? T.open : T.blocked);
      } else {
        elBreakChip.style.display = 'none';
      }
    }
    elOtherChips.forEach(function (c) {
      c.setAttribute('data-status', done ? 'open' : 'blocked');
      c.querySelector('span').textContent = done ? T.done : T.blocked;
    });

    if (elRange) elRange.value = String(Math.round(state.pct));
    var r = T.rules[state.rule];
    if (elRuleText && r) elRuleText.innerHTML = '<strong>' + r[0] + ':</strong> ' + r[1];
  }

  function step(ts) {
    if (!state.playing) return;
    if (!state.lastTs) state.lastTs = ts;
    var dt = (ts - state.lastTs) / 1000;
    state.lastTs = ts;
    state.pct += dt * 11; // ~9s full run
    if (state.pct >= 100) {
      state.pct = 100;
      state.playing = false;
      elPlay.textContent = T.play;
      render();
      return;
    }
    render();
    state.raf = requestAnimationFrame(step);
  }

  root.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.preset = btn.getAttribute('data-preset');
      state.pct = PRESETS[state.preset].brkLen ? Math.round((PRESETS[state.preset].brkStart / PRESETS[state.preset].len) * 100) + 2 : 30;
      root.querySelectorAll('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      render();
    });
  });

  root.querySelectorAll('[data-rule]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.rule = btn.getAttribute('data-rule');
      root.querySelectorAll('[data-rule]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      render();
    });
  });

  if (elRange) {
    elRange.addEventListener('input', function () {
      state.playing = false;
      elPlay.textContent = T.play;
      state.pct = parseFloat(elRange.value) || 0;
      render();
    });
  }

  if (elPlay) {
    elPlay.addEventListener('click', function () {
      if (state.playing) {
        state.playing = false;
        elPlay.textContent = T.play;
        cancelAnimationFrame(state.raf);
      } else {
        if (state.pct >= 99) state.pct = 0;
        state.playing = true;
        state.lastTs = 0;
        elPlay.textContent = T.pause;
        state.raf = requestAnimationFrame(step);
      }
    });
  }

  // Close desktop QR popover on outside click
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.qr-pop[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.open = false;
    });
  });

  render();
})();
