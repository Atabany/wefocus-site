// Focus session planner: lays out work and break rounds inside a fixed session with a live Focus Ring preview.
(function () {
  var f = document.getElementById('plan'); if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  var lastText = '';
  function fmt(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60), m = min % 60, ap = h < 12 ? 'AM' : 'PM', h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function plan(total, work, brk) {
    var out = [], t = 0;
    if (!work) return [{ kind: 'work', from: 0, to: total }];
    while (t < total) {
      var end = Math.min(total, t + work);
      if (total - end <= brk) end = total;
      out.push({ kind: 'work', from: t, to: end }); t = end;
      if (t < total) { out.push({ kind: 'break', from: t, to: t + brk }); t += brk; }
    }
    return out;
  }
  function drawRing(rounds, total) {
    var svg = $('ringPreview'); if (!svg) return;
    var R = 68, C = 2 * Math.PI * R;
    var parts = ['<circle cx="84" cy="84" r="' + R + '" fill="none" stroke="var(--ink)" stroke-width="13"/>'];
    rounds.forEach(function (r) {
      if (r.kind !== 'break') return;
      var len = Math.max(5, ((r.to - r.from) / total) * C);
      var off = -(r.from / total) * C;
      parts.push('<circle cx="84" cy="84" r="' + R + '" fill="none" stroke="var(--paper)" stroke-width="15" stroke-dasharray="' + len.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>');
      parts.push('<circle cx="84" cy="84" r="' + R + '" fill="none" stroke="var(--red)" stroke-width="13" stroke-dasharray="' + len.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>');
    });
    svg.innerHTML = parts.join('');
  }
  function run() {
    var parts = ($('start').value || '09:00').split(':'), s = (+parts[0]) * 60 + (+parts[1] || 0);
    var total = +$('len').value, pat = $('pattern').value.split('/'), work = +pat[0], brk = +pat[1];
    var rounds = plan(total, work, brk), focus = 0, bar = $('bar'), list = $('list');
    bar.innerHTML = ''; list.innerHTML = '';
    var lines = ['Focus plan (' + fmt(s) + ' – ' + fmt(s + total) + '):'];
    rounds.forEach(function (r) {
      var li = document.createElement('li'), len = r.to - r.from;
      if (r.kind === 'work') focus += len;
      else {
        var sp = document.createElement('span');
        sp.style.left = (r.from / total * 100) + '%'; sp.style.width = (len / total * 100) + '%'; bar.appendChild(sp);
      }
      var row = fmt(s + r.from) + '–' + fmt(s + r.to) + ' · ' + (r.kind === 'work' ? 'Focus, ' : 'Break, ') + len + ' min';
      lines.push('- ' + row);
      li.innerHTML = '<strong>' + fmt(s + r.from) + '–' + fmt(s + r.to) + '</strong> · ' + (r.kind === 'work' ? 'Focus, ' : 'Break, ') + len + ' min';
      list.appendChild(li);
    });
    lastText = lines.join('\n');
    $('t0').textContent = fmt(s); $('t1').textContent = fmt(s + total);
    var breaks = rounds.filter(function (r) { return r.kind === 'break'; }).length;
    $('summary').textContent = focus + ' min of focus' + (breaks ? ', ' + breaks + (breaks > 1 ? ' breaks' : ' break') : '');
    if ($('ringLabel')) $('ringLabel').textContent = total + 'm';
    drawRing(rounds, total);
    bar.setAttribute('aria-label', 'Session from ' + fmt(s) + ' to ' + fmt(s + total) + ' with ' + breaks + (breaks === 1 ? ' break' : ' breaks'));
    var note = $('fit');
    if (note) note.textContent = (brk > 15 || breaks > 3)
      ? 'In WeFocus a break lasts 2 to 15 minutes and a block can have up to 3 (1 free), so for this plan start a new block after each long break.'
      : (breaks ? 'This plan fits one WeFocus block' + (breaks > 1 ? ' (more than one break needs Pro).' : '.') : '');
  }
  f.querySelectorAll('[data-preset-len]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $('len').value = btn.getAttribute('data-preset-len');
      $('pattern').value = btn.getAttribute('data-preset-pat');
      run();
    });
  });
  var copyBtn = $('copyPlan'), copyMsg = $('copyStatus');
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(lastText).then(function () {
        if (copyMsg) { copyMsg.textContent = 'Copied to clipboard'; setTimeout(function () { copyMsg.textContent = ''; }, 2400); }
      });
    });
  }
  f.addEventListener('input', run); f.addEventListener('change', run); run();
})();
