// Focus session planner: lays out work and break rounds inside a fixed session. Runs in the browser only.
(function () {
  var f = document.getElementById('plan'); if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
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
      if (total - end <= brk) end = total;           // don't end on a break: work to the finish
      out.push({ kind: 'work', from: t, to: end }); t = end;
      if (t < total) { out.push({ kind: 'break', from: t, to: t + brk }); t += brk; }
    }
    return out;
  }
  function run() {
    var parts = ($('start').value || '09:00').split(':'), s = (+parts[0]) * 60 + (+parts[1] || 0);
    var total = +$('len').value, pat = $('pattern').value.split('/'), work = +pat[0], brk = +pat[1];
    var rounds = plan(total, work, brk), focus = 0, bar = $('bar'), list = $('list');
    bar.innerHTML = ''; list.innerHTML = '';
    rounds.forEach(function (r) {
      var li = document.createElement('li'), len = r.to - r.from;
      if (r.kind === 'work') focus += len;
      else {
        var sp = document.createElement('span');
        sp.style.left = (r.from / total * 100) + '%'; sp.style.width = (len / total * 100) + '%'; bar.appendChild(sp);
      }
      li.innerHTML = '<strong>' + fmt(s + r.from) + '–' + fmt(s + r.to) + '</strong> · ' + (r.kind === 'work' ? 'Focus, ' : 'Break, ') + len + ' min';
      list.appendChild(li);
    });
    $('t0').textContent = fmt(s); $('t1').textContent = fmt(s + total);
    var breaks = rounds.filter(function (r) { return r.kind === 'break'; }).length;
    $('summary').textContent = focus + ' min of focus' + (breaks ? ', ' + breaks + (breaks > 1 ? ' breaks' : ' break') : '');
    bar.setAttribute('aria-label', 'Session from ' + fmt(s) + ' to ' + fmt(s + total) + ' with ' + breaks + (breaks === 1 ? ' break' : ' breaks'));
    var note = $('fit');
    if (note) note.textContent = (brk > 15 || breaks > 3)
      ? 'In WeFocus a break lasts 2 to 15 minutes and a block can have up to 3 (1 free), so for this plan start a new block after each long break.'
      : (breaks ? 'This plan fits one WeFocus block' + (breaks > 1 ? ' (more than one break needs Pro).' : '.') : '');
  }
  f.addEventListener('input', run); f.addEventListener('change', run); run();
})();
