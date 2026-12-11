(function () {
  var MS_DAY = 86400000;

  function parseDate(s) {
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function fmt(d) {
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(data) {
    var start = parseDate(data.start);
    var now = new Date();
    var todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var todayNum = Math.floor((todayMid - start) / MS_DAY) + 1;
    var logged = {};
    data.days.forEach(function (d) { logged[d.day] = true; });

    var streak = 0;
    for (var n = todayNum; n >= 1; n--) {
      if (logged[n]) streak++;
      else if (n === todayNum) continue;
      else break;
    }

    document.getElementById('stat-today').textContent = 'Day ' + Math.max(1, Math.min(todayNum, data.goal)) + ' of ' + data.goal.toLocaleString();
    document.getElementById('stat-logged').textContent = data.days.length;
    document.getElementById('stat-streak').textContent = streak + (streak === 1 ? ' day' : ' days');

    var grid = document.getElementById('grid');
    for (var i = 1; i <= data.goal; i++) {
      var cls = 'sq';
      if (logged[i]) cls += ' sq-done';
      if (i === todayNum) cls += ' sq-today';
      var s = el('i', cls);
      s.title = 'Day ' + i;
      grid.appendChild(s);
    }

    var log = document.getElementById('log');
    data.days.slice().sort(function (a, b) { return b.day - a.day; }).forEach(function (d, idx) {
      var det = el('details', 'entry');
      if (idx === 0) det.open = false;
      var sum = el('summary', 'entry-head');
      sum.appendChild(el('span', 'entry-day', 'Day ' + d.day));
      sum.appendChild(el('span', 'entry-sum', d.summary));
      sum.appendChild(el('span', 'entry-date', fmt(parseDate(d.date))));
      det.appendChild(sum);

      var body = el('div', 'entry-body');
      if (d.did && d.did.length) {
        body.appendChild(el('h3', 'entry-label', 'What I did'));
        var ul = el('ul', 'entry-list');
        d.did.forEach(function (t) { ul.appendChild(el('li', null, t)); });
        body.appendChild(ul);
      }
      if (d.learned && d.learned.length) {
        body.appendChild(el('h3', 'entry-label', 'What I learned'));
        var ul2 = el('ul', 'entry-list');
        d.learned.forEach(function (t) { ul2.appendChild(el('li', null, t)); });
        body.appendChild(ul2);
      }
      det.appendChild(body);
      log.appendChild(det);
    });
  }

  fetch('log.json')
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function () {
      document.getElementById('log').textContent = 'The log could not be loaded.';
    });
})();
