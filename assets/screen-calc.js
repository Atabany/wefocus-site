// Screen time calculator (EN and DE): everything runs in the browser.
(function () {
  var f = document.getElementById('calc'); if (!f) return;
  var lang = document.documentElement.lang === 'de' ? 'de' : 'en';
  var locale = lang === 'de' ? 'de-DE' : 'en-US';
  var $ = function (id) { return document.getElementById(id); };
  var n = function (x, d) { return Number(x).toLocaleString(locale, { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); };
  function num(id, lo, hi, dflt) { var v = parseFloat($(id).value); if (isNaN(v)) v = dflt; return Math.min(hi, Math.max(lo, v)); }
  var summaryText = '';

  function run() {
    var daily = num('h', 0, 24, 0) + num('m', 0, 59, 0) / 60; daily = Math.min(daily, 24);
    var age = num('age', 5, 100, 30), sleep = num('sleep', 4, 12, 8), cut = parseFloat($('cut').value) / 60;
    var waking = 24 - sleep; daily = Math.min(daily, waking); var year = daily * 365;
    var pctWaking = Math.min(100, daily / waking * 100);
    var left = Math.max(0, 80 - age);
    var c = Math.min(cut, daily), g = c * 365;

    if (lang === 'de') {
      $('year').textContent = n(year) + ' Stunden';
      $('yearDays').textContent = 'Das sind ' + n(year / 24, 1) + ' volle Tage oder ' + n(year / waking, 1) + ' wache Tage.';
      $('share').textContent = n(pctWaking) + ' % deiner wachen Zeit.';
      $('life').textContent = left > 0 ? 'Bis zum 80. Lebensjahr: ' + n(daily * 365 * left / 24 / 365, 1) + ' Jahre an vollen Tagen.' : '';
      if (!daily) { $('gain').textContent = ''; }
      else {
        var dl = $('cut').options[$('cut').selectedIndex].text.replace(' pro Tag', '');
        $('gain').innerHTML = '<strong>' + dl + ' weniger pro Tag schenkt dir ' + n(g) + ' Stunden im Jahr</strong> — ' + n(g / 24, 1) + ' volle Tage.';
      }
      summaryText = n(daily, 1) + ' Std./Tag Bildschirmzeit = ' + n(year) + ' Stunden/Jahr (' + n(year / 24, 1) + ' volle Tage, ' + n(pctWaking) + ' % der wachen Zeit).';
    } else {
      $('year').textContent = n(year) + ' hours';
      $('yearDays').textContent = 'That’s ' + n(year / 24, 1) + ' full days, or ' + n(year / waking, 1) + ' waking days.';
      $('share').textContent = n(pctWaking) + '% of your waking hours.';
      $('life').textContent = left > 0 ? 'From now to age 80: ' + n(daily * 365 * left / 24 / 365, 1) + ' years of full days.' : '';
      if (!daily) { $('gain').textContent = ''; }
      else {
        var label = $('cut').options[$('cut').selectedIndex].text.replace(' a day', '');
        $('gain').innerHTML = '<strong>Cutting ' + label + ' a day gives back ' + n(g) + ' hours a year</strong> — ' + n(g / 24, 1) + ' full days.';
      }
      summaryText = n(daily, 1) + ' hr/day screen time = ' + n(year) + ' hours/year (' + n(year / 24, 1) + ' full days, ' + n(pctWaking) + '% of waking hours).';
    }

    var bSleep = $('barSleep'), bPhone = $('barPhone'), bFree = $('barFree');
    if (bSleep && bPhone && bFree) {
      var sp = sleep / 24 * 100, pp = daily / 24 * 100, fp = Math.max(0, 100 - sp - pp);
      bSleep.style.width = sp.toFixed(1) + '%';
      bPhone.style.width = pp.toFixed(1) + '%';
      bFree.style.width = fp.toFixed(1) + '%';
    }
  }
  var copyBtn = $('copyCalc'), copyMsg = $('copyStatus');
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(summaryText).then(function () {
        if (copyMsg) { copyMsg.textContent = lang === 'de' ? 'Kopiert' : 'Copied to clipboard'; setTimeout(function () { copyMsg.textContent = ''; }, 2400); }
      });
    });
  }
  f.addEventListener('input', run); f.addEventListener('change', run); run();
})();
