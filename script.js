(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast: create once, reuse ---------- */
  var toast = document.createElement('div');
  toast.id = 'toast';
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.setAttribute('aria-atomic', 'true');
  document.body.appendChild(toast);

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- Theme + circular reveal ---------- */
  var tb = $('#themeToggle');
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    if (tb) tb.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme');
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#090c14' : '#f3f6fb');
  }
  setTheme(root.getAttribute('data-theme') || 'dark');
  if (tb) tb.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !reduced) {
      var r = tb.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { setTheme(next, true); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    } else {
      setTheme(next, true);
    }
  });
  var mq = matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener && mq.addEventListener('change', function (e) {
    var saved; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) setTheme(e.matches ? 'light' : 'dark');
  });

  /* ---------- Live "updated" status ---------- */
  var status = $('.status');
  if (status) {
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var now = new Date();
    status.innerHTML = '<span class="dot"></span>Open to Data &amp; BI roles · updated ' + months[now.getMonth()] + ' ' + now.getFullYear();
  }

  /* ---------- Cursor dot + ring (fine pointer only) ---------- */
  var dot = $('#cursorDot'), ring = $('#cursorRing');
  if (dot && ring && matchMedia('(hover:hover) and (pointer:fine)').matches && !reduced) {
    var dx = innerWidth / 2, dy = innerHeight / 2, rx = dx, ry = dy;
    addEventListener('mousemove', function (e) { dx = e.clientX; dy = e.clientY; }, { passive: true });
    (function loop() {
      rx += (dx - rx) * 0.18; ry += (dy - ry) * 0.18;
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    $$('a, button, summary, .col, .card, .node circle').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('is-hover'); });
    });
    var hero = $('.hero');
    if (hero) hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Card mouse glow (radial follow) ---------- */
  $$('.card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

  /* ---------- Tilt (subtle 3D) ---------- */
  if (!reduced && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (px * 6).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
      }, { passive: true });
      el.addEventListener('mouseleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Chart ---------- */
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
    chart.innerHTML = '<span class="ylab" style="top:12.5%">95%</span><span class="ylab" style="top:37.5%">90%</span>' +
      M.map(function (m, i) {
        return '<div class="col" tabindex="0" role="button" aria-label="' + m + '">' +
               '<div class="bar-i" style="height:0"></div><small>' + m + '</small></div>';
      }).join('');
    var cols = $$('#chart .col');
    var draw = function (k) {
      var v = D[k];
      cols.forEach(function (c, i) {
        var h = (v[i] - 80) * 5;
        c.style.setProperty('--h', h + '%');
        c.setAttribute('data-v', v[i] + '%');
        c.firstChild.style.height = h + '%';
        c.setAttribute('aria-label', M[i] + ': ' + v[i] + '% collection rate, ' + N[k]);
      });
      $('#kpiVal').textContent = v[11] + '%';
      $('#kpiNote').textContent = 'Dec · ' + N[k];
      chart.setAttribute('aria-label', 'Monthly collection rate for ' + N[k] + ', January to December, from ' + v[0] + '% to ' + v[11] + '%. Sample data.');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k ? 'true' : 'false'); });
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-k')); }); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { draw('all'); }); });
  }

  /* ---------- Count-up stats ---------- */
  var counters = $$('[data-count]');
  function fmt(n, el) {
    var f = el.getAttribute('data-format');
    if (f === 'compact') {
      if (n >= 1e6) return (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M';
      if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
    }
    return Math.round(n).toString();
  }
  function animate(el) {
    var target = +el.getAttribute('data-count');
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced) { el.textContent = fmt(target, el) + suffix; return; }
    var dur = 1100, t0 = performance.now();
    (function tick(t) {
      var p = Math.min(1, (t - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, el) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { animate(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  } else counters.forEach(animate);

  /* ---------- Impact bars reveal ---------- */
  var impact = $('.impact');
  if (impact && 'IntersectionObserver' in window) {
    var iio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { impact.classList.add('in'); iio.disconnect(); } });
    }, { threshold: 0.3 });
    iio.observe(impact);
  } else if (impact) impact.classList.add('in');

  /* ---------- Scrollytelling timeline ---------- */
  var timeline = $('#timeline'), tlFill = $('#tlFill');
  if (timeline && tlFill) {
    var tlEntries = $$('.tl-entry[data-tl]');
    var updateRail = function () {
      var r = timeline.getBoundingClientRect();
      var mid = innerHeight / 2;
      var p = (mid - r.top) / r.height;
      var clamped = Math.max(0, Math.min(1, p));
      tlFill.style.height = (clamped * 100) + '%';
    };
    addEventListener('scroll', updateRail, { passive: true });
    addEventListener('resize', updateRail);
    updateRail();

    if ('IntersectionObserver' in window) {
      var tlio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); });
      }, { rootMargin: '-15% 0px 120px 0px' });
      tlEntries.forEach(function (el) { tlio.observe(el); });
    } else {
      tlEntries.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- Skills constellation ---------- */
  $$('.constellation').forEach(function (svg) {
    var nodes = $$('.node', svg);
    var edges = $$('.edge', svg);

    function activate(id) {
      svg.classList.add('hover');
      var activeIds = {};
      activeIds[id] = true;
      edges.forEach(function (e) {
        if (e.dataset.a === id || e.dataset.b === id) {
          e.classList.add('active');
          activeIds[e.dataset.a] = true;
          activeIds[e.dataset.b] = true;
        }
      });
      nodes.forEach(function (n) {
        n.classList.toggle('active', !!activeIds[n.dataset.node]);
      });
    }
    function deactivate() {
      svg.classList.remove('hover');
      nodes.forEach(function (n) { n.classList.remove('active'); });
      edges.forEach(function (e) { e.classList.remove('active'); });
    }

    nodes.forEach(function (n) {
      var target = n.querySelector('circle') || n;
      n.addEventListener('mouseenter', function () { activate(n.dataset.node); });
      target.addEventListener('focus', function () { activate(n.dataset.node); });
      n.addEventListener('mouseleave', deactivate);
      target.addEventListener('blur', deactivate);
    });
  });

  /* ---------- Nav highlight + scroll progress ring ---------- */
  var links = $$('.bar nav a');
  var ringFg = $('#ringFg');
  var ringLen = 94.25;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h > 0 ? Math.min(1, scrollY / h) : 0;
    if (ringFg) ringFg.style.strokeDashoffset = (ringLen * (1 - p)).toFixed(2);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* wider trigger band (-30% / -40%) so adjacent sections overlap */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-30% 0px -40% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------- Section dots ---------- */
  var dots = $('#dots');
  if (dots) {
    var dotLinks = $$('a', dots);
    var updateDots = function () {
      dots.classList.toggle('show', scrollY > innerHeight * 0.7);
    };
    addEventListener('scroll', updateDots, { passive: true });
    updateDots();

    if ('IntersectionObserver' in window) {
      var dio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            dotLinks.forEach(function (a) {
              a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id);
            });
          }
        });
      }, { rootMargin: '-30% 0px -40% 0px' });
      dotLinks.forEach(function (a) {
        var s = $(a.getAttribute('href'));
        if (s) dio.observe(s);
      });
    }

    addEventListener('scroll', function () {
      if (scrollY < 200) {
        dotLinks.forEach(function (a) {
          a.classList.toggle('on', a.getAttribute('href') === '#top');
        });
      }
    }, { passive: true });
  }

  /* ---------- Back to top ---------- */
  var totop = $('#totop');
  if (totop) {
    var updateTotop = function () {
      totop.classList.toggle('show', scrollY > innerHeight * 0.7);
    };
    addEventListener('scroll', updateTotop, { passive: true });
    updateTotop();
    totop.addEventListener('click', function () {
      scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Scroll reveal ---------- */
  root.classList.add('js-reveal');
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && reveals.length) {
    reveals.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight + 200 && r.bottom > -200) el.classList.add('in');
    });
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px 200px 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Copy email ---------- */
  var cb = $('#copyEmail');
  if (cb) {
    cb.addEventListener('click', function () {
      var em = cb.getAttribute('data-email');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(em).then(function () { showToast('Email copied ✓'); },
                                                function () { showToast(em); });
      } else {
        showToast(em);
      }
    });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Command palette ---------- */
  var sections = [
    { id: 'top', label: 'Top', hint: 'Home' },
    { id: 'strengths', label: 'Where Nadira shines', hint: 'Strengths' },
    { id: 'impact', label: 'Impact case study', hint: '4h → 10m' },
    { id: 'leadership', label: 'Leadership', hint: 'Next step' },
    { id: 'work', label: 'Selected work', hint: 'Projects' },
    { id: 'experience', label: 'Experience', hint: 'Timeline' },
    { id: 'stack', label: 'The stack, connected', hint: 'Skills network' },
    { id: 'skills', label: 'Skills', hint: 'SQL · Excel · BI · Python' },
    { id: 'education', label: 'Education', hint: 'UiTM' },
    { id: 'contact', label: 'Contact', hint: 'Email · LinkedIn · Phone' }
  ];
  var cmd = $('#cmd'), cmdInput = $('#cmdInput'), cmdList = $('#cmdList'), cmdBack = $('#cmdBack'), cmdBtn = $('#cmdBtn');
  var sel = 0, filtered = sections.slice();

  function renderList() {
    if (!filtered.length) { cmdList.innerHTML = '<li class="cmd-empty" role="option" aria-selected="true">No matches</li>'; return; }
    cmdList.innerHTML = filtered.map(function (s, i) {
      return '<li role="option" data-id="' + s.id + '" aria-selected="' + (i === sel) + '">' + s.label + '<span>' + s.hint + '</span></li>';
    }).join('');
    $$('#cmdList li[role="option"]').forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { sel = i; renderList(); });
      li.addEventListener('click', function () { go(li.getAttribute('data-id')); });
    });
  }
  function go(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    closeCmd();
  }
  function openCmd() {
    cmd.hidden = false;
    cmdInput.value = ''; filtered = sections.slice(); sel = 0; renderList();
    requestAnimationFrame(function () { cmdInput.focus(); });
  }
  function closeCmd() { cmd.hidden = true; cmdBtn && cmdBtn.focus(); }

  if (cmd && cmdInput) {
    cmdBtn && cmdBtn.addEventListener('click', openCmd);
    cmdBack && cmdBack.addEventListener('click', closeCmd);
    cmdInput.addEventListener('input', function () {
      var q = cmdInput.value.toLowerCase().trim();
      filtered = sections.filter(function (s) { return s.label.toLowerCase().includes(q) || s.hint.toLowerCase().includes(q); });
      sel = 0; renderList();
    });
    addEventListener('keydown', function (e) {
      var isMod = e.key === 'k' && (e.metaKey || e.ctrlKey);
      if (isMod) { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); return; }
      if (e.key === '/' && cmd.hidden && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault(); openCmd(); return;
      }
      if (cmd.hidden) return;
      if (e.key === 'Escape') { closeCmd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(filtered.length - 1, sel + 1); renderList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }
      else if (e.key === 'Enter' && filtered[sel]) { e.preventDefault(); go(filtered[sel].id); }
    });
  }

  /* ---------- Case study modal ---------- */
  var caseModal = $('#caseStudy'), caseBtn = $('#caseStudyBtn');
  function openCase() {
    if (!caseModal) return;
    caseModal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { caseModal.classList.add('in'); });
    });
    var firstClose = caseModal.querySelector('[data-close-modal]');
    if (firstClose) setTimeout(function () { firstClose.focus(); }, 50);
  }
  function closeCase() {
    if (!caseModal) return;
    caseModal.hidden = true;
    caseModal.classList.remove('in');
    document.body.classList.remove('modal-open');
    if (caseBtn) caseBtn.focus();
  }
  if (caseModal && caseBtn) {
    caseBtn.addEventListener('click', openCase);
    $$('[data-close-modal]').forEach(function (el) { el.addEventListener('click', closeCase); });
    addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !caseModal.hidden) {
        var cmdOpen = $('#cmd') && !$('#cmd').hidden;
        var chatOpen = $('#chat') && !$('#chat').hidden;
        if (!cmdOpen && !chatOpen) closeCase();
      }
    });
  }

  /* ---------- Demo AI chat (static, scripted) ---------- */
  var chat = $('#chat'), chatFab = $('#chatFab'), chatClose = $('#chatClose'),
      chatLog = $('#chatLog'), chatForm = $('#chatForm'), chatText = $('#chatText'),
      chatSuggest = $('#chatSuggest'), chatTip = $('#chatTip'), chatTipClose = $('#chatTipClose');

  var ANSWERS = {
    sql: {
      html: 'Nadira has <b>advanced SQL</b> — 7+ years. She managed <b>millions of billing transaction records</b> across Negeri Sembilan, integrated SQL with Excel, restructured tables for faster retrieval, and built the SQL views behind Power BI dashboards.',
      src: 'Source: Experience · SAINS (2017–present)'
    },
    powerbi: {
      html: 'Power BI is <b>intermediate</b> and growing. She built interactive dashboards for billing trends and collection efficiency, and is deepening it towards advanced as part of her path to a lead role.',
      src: 'Source: Skills · Experience (2023–present)'
    },
    lead: {
      html: 'Yes — this is the explicit next step. After 7+ years in billing and collection analytics she is looking for a <b>Data Team Lead, BI/Analytics Lead, or Billing &amp; Collection Analytics Manager</b> role. She has already led technical analysis, trained staff on Excel + SQL, and presented to upper management monthly and quarterly.',
      src: 'Source: Leadership section'
    },
    impact: {
      html: 'The clearest win: a <b>weekly zone-based collection report</b> that used to take <b>~4 hours</b> of manual Excel work now runs itself via a restructured SQL view + Power BI — <b>~10 minutes</b>. The same SQL view became the single source of truth for audit.',
      src: 'Source: Impact case study'
    },
    location: {
      html: 'Based in <b>Seremban, Negeri Sembilan, Malaysia</b>. Fluent in Malay and English. Open to Data &amp; BI roles — happy to discuss remote or hybrid.',
      src: 'Source: Quick facts'
    },
    contact: {
      html: 'Best routes: <a href="mailto:nadiradildar@gmail.com">nadiradildar@gmail.com</a>, <a href="https://www.linkedin.com/in/nurul-nadira-dildar-mohamad" target="_blank" rel="me noopener">LinkedIn</a>, or <b>+60 17-304 8264</b>. The resume PDF is available in the hero section.',
      src: 'Source: Contact section'
    },
    experience: {
      html: 'At <b>Syarikat Air Negeri Sembilan (SAINS)</b> since Sep 2017, in three progressive roles: Junior Data Analyst (2017–2019), Data Analyst (2020–2022), and Data Analyst Executive, Billing &amp; Collection (2023–present).',
      src: 'Source: Experience section'
    },
    excel: {
      html: '<b>Advanced Excel</b>: pivot-table weekly reports, KPI trackers, monthly monitoring dashboards, and training colleagues on Excel automation.',
      src: 'Source: Skills · Experience'
    },
    python: {
      html: 'Python is <b>at the learning stage</b> — Pandas and NumPy, to extend her reporting automation beyond SQL and Power BI. She is upfront that this is growth, not current mastery.',
      src: 'Source: Skills · Leadership (growing into it)'
    },
    education: {
      html: '<b>BSc (Hons.) Mathematics</b>, UiTM Seremban 3 (2014–2017), Second-Class Upper. <b>Diploma in Quantitative Sciences</b>, UiTM Arau (2011–2014), First-Class. Vice Chancellor\'s Award 2014, Dean\'s List Semesters 1–6.',
      src: 'Source: Education and recognition'
    },
    fallback: {
      html: 'I only answer from Nadira\'s resume — and this is a <b>static demo</b>, not a live model. Try one of the suggested questions, or reach her directly: <a href="mailto:nadiradildar@gmail.com">nadiradildar@gmail.com</a>.',
      src: 'Source: none matched'
    }
  };

  var ROUTES = [
    { k: ['lead', 'manager', 'leadership', 'next step', 'promotion', 'team lead'], a: 'lead' },
    { k: ['impact', 'win', 'automate', 'automation', 'before', 'after', '4 hour', '4h', 'case study'], a: 'impact' },
    { k: ['contact', 'email', 'reach', 'hire', 'linkedin', 'phone', 'call'], a: 'contact' },
    { k: ['location', 'where', 'based', 'seremban', 'remote', 'hybrid', 'malaysia'], a: 'location' },
    { k: ['power bi', 'powerbi', 'dashboard', 'visualis', 'visualiz'], a: 'powerbi' },
    { k: ['sql', 'query', 'database', 'table'], a: 'sql' },
    { k: ['excel', 'pivot', 'spreadsheet'], a: 'excel' },
    { k: ['python', 'pandas', 'numpy', 'learning'], a: 'python' },
    { k: ['education', 'degree', 'university', 'uitm', 'mathematics', 'diploma', 'award'], a: 'education' },
    { k: ['experience', 'role', 'sains', 'job', 'history', 'career'], a: 'experience' }
  ];

  function matchAnswer(text) {
    var q = text.toLowerCase().trim();
    if (!q) return 'fallback';
    for (var i = 0; i < ROUTES.length; i++) {
      for (var j = 0; j < ROUTES[i].k.length; j++) {
        if (q.indexOf(ROUTES[i].k[j]) !== -1) return ROUTES[i].a;
      }
    }
    if (ANSWERS[q]) return q;
    return 'fallback';
  }

  function scrollChat() {
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  }

  function addMsg(role, html) {
    var d = document.createElement('div');
    d.className = 'msg ' + role;
    d.innerHTML = html;
    chatLog.appendChild(d);
    scrollChat();
    return d;
  }

  function botReply(key) {
    var entry = ANSWERS[key] || ANSWERS.fallback;
    var typing = addMsg('bot', '<span class="typing" role="status" aria-label="Typing"><i></i><i></i><i></i></span>');
    var delay = reduced ? 120 : 650 + Math.random() * 400;
    setTimeout(function () {
      if (reduced) {
        typing.innerHTML = entry.html + '<p class="src">' + entry.src + '</p>';
        scrollChat();
        return;
      }
      typing.style.opacity = '0';
      typing.innerHTML = entry.html + '<p class="src">' + entry.src + '</p>';
      typing.style.transition = 'opacity .4s';
      requestAnimationFrame(function () {
        typing.style.opacity = '1';
        scrollChat();
      });
    }, delay);
  }

  function ask(key, label) {
    if (label) addMsg('user', label);
    botReply(key);
    if (chatSuggest) chatSuggest.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
  }

  function openChat() {
    chat.hidden = false;
    chatFab.setAttribute('aria-expanded', 'true');
    if (chatTip) chatTip.hidden = true;
    if (chatText) setTimeout(function () { chatText.focus(); }, 80);
  }
  function closeChat() {
    chat.hidden = true;
    chatFab.setAttribute('aria-expanded', 'false');
  }

  if (chat && chatFab) {
    chatFab.addEventListener('click', function () { chat.hidden ? openChat() : closeChat(); });
    chatClose && chatClose.addEventListener('click', closeChat);

    chatSuggest && chatSuggest.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]');
      if (!b || b.disabled) return;
      var key = b.getAttribute('data-q');
      var labelMap = {
        sql: 'What is her SQL experience?',
        powerbi: 'How strong is she in Power BI?',
        lead: 'Is she ready to lead a team?',
        impact: 'What is her biggest impact win?',
        location: 'Where is she based?',
        contact: 'How do I reach her?'
      };
      ask(key, labelMap[key] || b.textContent);
    });

    chatForm && chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = (chatText.value || '').trim();
      if (!val) return;
      var key = matchAnswer(val);
      ask(key, val);
      chatText.value = '';
    });

    addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !chat.hidden) {
        var cmdOpen = $('#cmd') && !$('#cmd').hidden;
        var modalOpen = $('#caseStudy') && !$('#caseStudy').hidden;
        if (!cmdOpen && !modalOpen) closeChat();
      }
    });

    /* Onboarding tip: appears once per session after a short idle. */
    if (chatTip && chatTipClose && !reduced) {
      var tipSeen = false;
      try { tipSeen = sessionStorage.getItem('chatTipSeen') === '1'; } catch (err) {}
      if (!tipSeen) {
        setTimeout(function () {
          if (chat.hidden) chatTip.hidden = false;
        }, 3000);
        var dismissTip = function () {
          chatTip.hidden = true;
          try { sessionStorage.setItem('chatTipSeen', '1'); } catch (err) {}
        };
        chatTipClose.addEventListener('click', function (e) { e.stopPropagation(); dismissTip(); });
        chatFab.addEventListener('mouseenter', dismissTip);
        chatFab.addEventListener('click', dismissTip);
      }
    } else if (chatTip) {
      chatTip.hidden = true;
    }
  }
})();