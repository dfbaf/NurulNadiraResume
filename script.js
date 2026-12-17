(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement;

  /* Theme */
  var tb = $('#themeToggle');
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    if (tb) tb.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme');
  }
  setTheme(root.getAttribute('data-theme') || 'dark');
  if (tb) tb.addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });

  /* Sample dashboard (illustrative data only) */
  var chart = $('#chart');
  if (chart) {
    var M = ['J','F','M','A','M','J','J','A','S','O','N','D'];
    var D = {
      all: [91,92,90,93,94,92,95,94,96,95,97,96],
      dom: [93,94,93,95,96,95,97,96,97,97,98,98],
      com: [89,90,88,91,92,90,93,92,94,93,95,94],
      ind: [86,88,85,88,90,87,91,90,92,91,93,92]
    };
    var N = { all: 'all customers', dom: 'domestic', com: 'commercial', ind: 'industrial' };
    var btns = $$('#seg button');
    chart.innerHTML = M.map(function (m) {
      return '<div class="col"><div class="bar-i" style="height:0"></div><small>' + m + '</small></div>';
    }).join('');
    var cols = $$('#chart .col');
    var draw = function (k) {
      var v = D[k];
      cols.forEach(function (c, i) {
        var h = (v[i] - 80) * 5;
        c.style.setProperty('--h', h + '%');
        c.setAttribute('data-v', v[i] + '%');
        c.firstChild.style.height = h + '%';
      });
      $('#kpiVal').textContent = v[11] + '%';
      $('#kpiNote').textContent = 'Dec · ' + N[k];
      chart.setAttribute('aria-label', 'Monthly collection rate for ' + N[k] + ', January to December, from ' + v[0] + '% to ' + v[11] + '%. Sample data.');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k ? 'true' : 'false'); });
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-k')); }); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { draw('all'); }); });
  }

  /* Nav highlight */
  var links = $$('.bar nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* Copy email */
  var cb = $('#copyEmail');
  if (cb) {
    var lab = $('span', cb), orig = lab.textContent;
    cb.addEventListener('click', function () {
      var em = cb.getAttribute('data-email');
      var done = function (ok) { lab.textContent = ok ? 'Copied' : em; setTimeout(function () { lab.textContent = orig; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(em).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();