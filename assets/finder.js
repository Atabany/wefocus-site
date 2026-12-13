// Honest iPhone App Blocker Finder — runs entirely in the browser.
(function () {
  var form = document.getElementById('finder');
  if (!form) return;
  var out = document.getElementById('finder-out');

  var APPS = {
    wefocus: {
      tag: 'Best match',
      name: 'WeFocus',
      why: 'Built for timed focus blocks with planned breaks — pick the exact 2–15 minute window when Messages, banking or 2FA opens while everything else stays locked. Eight exit rules (including unbreakable blocks in Pro), schedules, daily limits, no account, no ads, and an optional one-time Pro purchase.',
      setup: 'Suggested first block: 90 minutes with a 5-minute planned break at the halfway point and a 60-second wait to end early.',
      link: '../compare/best-app-blockers-iphone.html',
      linkText: 'See full comparison',
      isWefocus: true
    },
    freedom: {
      tag: 'Best match (cross-device)',
      name: 'Freedom',
      why: 'If you also get distracted on Mac, Windows or Android, you need synced cross-device blocks. WeFocus is iPhone and iPad only, so Freedom is the better fit when your laptop is part of the problem.',
      setup: 'Note: Freedom is subscription-based. You can also pair it with Apple Screen Time if you ever simplify to iPhone only.',
      link: '../compare/freedom-alternative.html',
      linkText: 'Freedom vs WeFocus'
    },
    brick: {
      tag: 'Best match (physical lock)',
      name: 'Brick',
      why: 'If you always find a way past software blockers, moving the unlock trigger to a physical NFC puck in another room adds real physical friction.',
      setup: 'Note: Brick requires buying hardware. If you want strong software friction without carrying a physical puck, compare Brick with WeFocus.',
      link: '../compare/brick-alternative.html',
      linkText: 'Brick vs WeFocus'
    },
    onesec: {
      tag: 'Best match (impulse pause)',
      name: 'one sec',
      why: 'If your main problem is reflexively tapping Instagram or TikTok dozens of times a day for 2 minutes each, a breathing pause before each launch targets the habit directly.',
      setup: 'Tip: many people pair a pause app for daily impulses with WeFocus for scheduled work blocks or bedtime.',
      link: '../compare/one-sec-alternative.html',
      linkText: 'one sec vs WeFocus'
    },
    screenzen: {
      tag: 'Best match (100% free)',
      name: 'ScreenZen',
      why: 'If you want an app that stays completely free with optional tips and adds launch delays plus daily open counts, ScreenZen is worth trying first.',
      setup: 'If you later want timed focus blocks with planned breaks and a calm no-account setup, WeFocus has a generous free tier too.',
      link: '../compare/best-free-app-blocker-iphone.html',
      linkText: 'Best free iPhone app blockers'
    },
    screentime: {
      tag: 'Best match (built-in)',
      name: 'Apple Screen Time',
      why: 'If you just want basic bedtime schedules or parental control of a child’s iPhone via Family Sharing, Apple’s built-in Screen Time is already installed and free.',
      setup: 'Start with Settings → Screen Time → Screen Time Schedule (iOS 27) or Downtime (iOS 26 and earlier).',
      link: '../guides/screen-time-vs-app-blocker.html',
      linkText: 'Screen Time vs app blockers'
    }
  };

  function pick() {
    var d = new FormData(form);
    var devices = d.get('devices') || 'iphone';
    var habit = d.get('habit') || 'sessions';
    var strict = d.get('strict') || 'planned';
    var model = d.get('model') || 'onetime';

    var key = 'wefocus';
    if (devices === 'all') key = 'freedom';
    else if (devices === 'child') key = 'screentime';
    else if (strict === 'physical') key = 'brick';
    else if (habit === 'impulse' && strict !== 'planned') key = 'onesec';
    else if (model === 'freeonly' && habit === 'impulse') key = 'screenzen';
    else if (strict === 'builtin') key = 'screentime';
    else key = 'wefocus';

    var a = APPS[key];
    var ctaSlot = document.getElementById('finder-wefocus-cta');
    out.innerHTML =
      '<div class="finder-card">' +
      '<span class="kicker">' + a.tag + '</span>' +
      '<h3>' + a.name + '</h3>' +
      '<p>' + a.why + '</p>' +
      '<p class="finder-meta">' + a.setup + '</p>' +
      '<p style="margin-top:12px"><a href="' + a.link + '">' + a.linkText + ' →</a></p>' +
      '</div>';
    if (ctaSlot) ctaSlot.hidden = !a.isWefocus;
  }

  form.addEventListener('change', pick);
  pick();
})();
