// Screen time calculator: everything runs in the browser.
(function () {
  var f = document.getElementById('calc'); if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  var n = function (x, d) { return Number(x).toLocaleString('en-US', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); };
  function num(id, lo, hi, dflt) { var v = parseFloat($(id).value); if (isNaN(v)) v = dflt; return Math.min(hi, Math.max(lo, v)); }
  function run() {
    var daily = num('h', 0, 24, 0) + num('m', 0, 59, 0) / 60; daily = Math.min(daily, 24);
    var age = num('age', 5, 100, 30), sleep = num('sleep', 4, 12, 8), cut = parseFloat($('cut').value) / 60;
    var waking = 24 - sleep; daily = Math.min(daily, waking); var year = daily * 365;
    $('year').textContent = n(year) + ' hours';
    $('yearDays').textContent = 'That’s ' + n(year / 24, 1) + ' full days, or ' + n(year / waking, 1) + ' waking days.';
    $('share').textContent = n(Math.min(100, daily / waking * 100)) + '% of your waking hours.';
    var left = Math.max(0, 80 - age);
    $('life').textContent = left > 0 ? 'From now to age 80: ' + n(daily * 365 * left / 24 / 365, 1) + ' years of full days.' : '';
    var c = Math.min(cut, daily), g = c * 365;
    if (!daily) { $('gain').textContent = ''; return; }
    var label = $('cut').options[$('cut').selectedIndex].text.replace(' a day', '');
    $('gain').innerHTML = '<strong>Cutting ' + label + ' a day gives back ' + n(g) + ' hours a year</strong> — ' + n(g / 24, 1) + ' full days.';
  }
  f.addEventListener('input', run); f.addEventListener('change', run); run();
})();
