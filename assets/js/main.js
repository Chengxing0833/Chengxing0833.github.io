/* ==========================================================================
   NULLBYTE — site interactions
   Vanilla JS, no dependencies. Every module guards for missing DOM nodes.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- theme */
  function initTheme() {
    var toggle = doc.querySelector('[data-theme-toggle]');
    if (!toggle) return;

    function apply(theme) {
      root.setAttribute('data-theme', theme);
      toggle.setAttribute('aria-pressed', String(theme === 'light'));
      toggle.setAttribute('aria-label', theme === 'light' ? '切换到深色主题' : '切换到浅色主题');
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'light' ? '#f2f5fd' : '#04060c');
    }

    apply(root.getAttribute('data-theme') || 'dark');

    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      apply(next);
      try { localStorage.setItem('nb-theme', next); } catch (e) { /* private mode */ }
    });
  }

  /* ------------------------------------------------------- nav + progress */
  function initNav() {
    var nav = doc.querySelector('[data-nav]');
    var burger = doc.querySelector('[data-burger]');
    var links = doc.querySelector('[data-nav-links]');
    var progress = doc.querySelector('[data-progress]');
    var toTop = doc.querySelector('[data-to-top]');
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      var max = doc.documentElement.scrollHeight - window.innerHeight;

      if (nav) nav.classList.toggle('is-stuck', y > 12);
      if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    }, { passive: true });
    onScroll();

    if (burger && links) {
      burger.addEventListener('click', function () {
        var open = links.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
        doc.body.classList.toggle('is-locked', open);
      });

      links.addEventListener('click', function (event) {
        if (event.target.closest('a')) {
          links.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
          doc.body.classList.remove('is-locked');
        }
      });

      doc.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && links.classList.contains('is-open')) {
          links.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
          doc.body.classList.remove('is-locked');
        }
      });
    }

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    // Active section highlighting on the home page.
    var sectionLinks = Array.prototype.slice.call(doc.querySelectorAll('[data-nav-section]'));
    var sections = sectionLinks
      .map(function (link) { return doc.getElementById(link.getAttribute('data-nav-section')); })
      .filter(Boolean);

    if (sections.length && 'IntersectionObserver' in window) {
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach(function (link) {
            link.classList.toggle(
              'is-active',
              link.getAttribute('data-nav-section') === entry.target.id
            );
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

      sections.forEach(function (section) { navObserver.observe(section); });
    }
  }

  /* -------------------------------------------------------------- reveal */
  function initReveal() {
    var items = doc.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el, index) {
      if (!el.style.getPropertyValue('--d')) {
        el.style.setProperty('--d', (index % 4) * 70 + 'ms');
      }
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------- typing effect */
  function initTyping() {
    var el = doc.querySelector('[data-typing]');
    if (!el) return;

    var words = (el.getAttribute('data-words') || '').split('|').filter(Boolean);
    if (!words.length) return;

    if (reduceMotion) {
      el.textContent = words[0];
      return;
    }

    var wordIndex = 0;
    var charIndex = 0;
    var deleting = false;

    function tick() {
      var word = words[wordIndex];

      if (!deleting) {
        charIndex += 1;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          window.setTimeout(tick, 1800);
          return;
        }
        window.setTimeout(tick, 72 + Math.random() * 46);
      } else {
        charIndex -= 1;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          window.setTimeout(tick, 320);
          return;
        }
        window.setTimeout(tick, 34);
      }
    }

    window.setTimeout(tick, 500);
  }

  /* ------------------------------------------------------------- terminal */
  function initTerminal() {
    var body = doc.querySelector('[data-terminal]');
    if (!body) return;

    var lines = [
      { type: 'cmd', text: 'whoami', out: ['全栈开发者 / 独立开发者'] },
      { type: 'cmd', text: 'stack --list', out: ['TypeScript · Rust · Go · React · Node'] },
      { type: 'cmd', text: 'cat mission.txt', out: ['把复杂的问题，写成简单的代码。'] },
      { type: 'cmd', text: 'status', out: ['● 在线 · 正在构建下一个项目'] }
    ];

    var cursor = doc.createElement('span');
    cursor.className = 'terminal__cursor';

    // Remove the static no-JS fallback before replaying the sequence.
    body.textContent = '';

    if (reduceMotion) {
      lines.forEach(function (line) {
        appendLine('$ ' + line.text, 'cmd');
        line.out.forEach(function (out) { appendLine(out, 'out'); });
      });
      body.appendChild(cursor);
      return;
    }

    var current = -1;

    function appendLine(text, kind) {
      var row = doc.createElement('div');
      row.className = 'terminal__line';
      if (kind === 'cmd') {
        var prompt = doc.createElement('span');
        prompt.className = 'prompt';
        prompt.textContent = '$ ';
        var cmd = doc.createElement('span');
        cmd.className = 'cmd';
        cmd.textContent = text;
        row.appendChild(prompt);
        row.appendChild(cmd);
      } else {
        var out = doc.createElement('span');
        out.className = 'out';
        out.textContent = text;
        row.appendChild(out);
      }
      body.appendChild(row);
      body.appendChild(cursor);
      return row;
    }

    function typeCommand(text, done) {
      var row = doc.createElement('div');
      row.className = 'terminal__line';
      var prompt = doc.createElement('span');
      prompt.className = 'prompt';
      prompt.textContent = '$ ';
      var cmd = doc.createElement('span');
      cmd.className = 'cmd';
      row.appendChild(prompt);
      row.appendChild(cmd);
      body.appendChild(row);
      body.appendChild(cursor);

      var i = 0;
      (function step() {
        cmd.textContent = text.slice(0, ++i);
        if (i < text.length) {
          window.setTimeout(step, 62 + Math.random() * 55);
        } else {
          window.setTimeout(done, 420);
        }
      })();
    }

    function run() {
      current += 1;
      if (current >= lines.length) return;
      var line = lines[current];
      typeCommand(line.text, function () {
        line.out.forEach(function (out) {
          var row = appendLine(out, 'out');
          row.querySelector('.out').classList.add('ok');
        });
        window.setTimeout(run, 520);
      });
    }

    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        window.setTimeout(run, 350);
      }
    }, { threshold: 0.2 });
    observer.observe(body);
  }

  /* ------------------------------------------------------------ particles */
  function initParticles() {
    var canvas = doc.getElementById('particles');
    if (!canvas || reduceMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var nodes = [];
    var pointer = { x: -9999, y: -9999, active: false };
    var frame = 0;
    var LINK = 132;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.round(Math.min(96, Math.max(28, (width * height) / 19000)));
      nodes = [];
      for (var i = 0; i < target; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.5 + 0.6
        });
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < nodes.length; i += 1) {
        var node = nodes[i];
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        if (pointer.active) {
          var dx = node.x - pointer.x;
          var dy = node.y - pointer.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 0.01) {
            var force = (150 - dist) / 150;
            node.x += (dx / dist) * force * 1.1;
            node.y += (dy / dist) * force * 1.1;
          }
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
        ctx.fill();
      }

      for (var a = 0; a < nodes.length; a += 1) {
        for (var b = a + 1; b < nodes.length; b += 1) {
          var ax = nodes[a].x - nodes[b].x;
          var ay = nodes[a].y - nodes[b].y;
          var length = Math.sqrt(ax * ax + ay * ay);
          if (length < LINK) {
            ctx.beginPath();
            ctx.moveTo(nodes[a].x, nodes[a].y);
            ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.strokeStyle = 'rgba(124, 108, 255, ' + ((1 - length / LINK) * 0.3).toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      frame = window.requestAnimationFrame(step);
    }

    window.addEventListener('resize', function () {
      window.clearTimeout(initParticles._t);
      initParticles._t = window.setTimeout(resize, 180);
    });

    window.addEventListener('pointermove', function (event) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active =
        pointer.x > 0 && pointer.y > 0 && pointer.x < rect.width && pointer.y < rect.height;
    }, { passive: true });

    doc.addEventListener('pointerleave', function () { pointer.active = false; });

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        window.cancelAnimationFrame(frame);
      } else {
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(step);
      }
    });

    resize();
    frame = window.requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------- filters */
  function initFilters() {
    var buttons = doc.querySelectorAll('[data-filter]');
    var cards = doc.querySelectorAll('[data-cat]');
    var counter = doc.querySelector('[data-post-count]');
    if (!buttons.length || !cards.length) return;

    function apply(cat) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.hidden = !match;
        if (match) shown += 1;
      });
      buttons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-filter') === cat);
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === cat));
      });
      if (counter) counter.textContent = String(shown).padStart(2, '0');
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.getAttribute('data-filter')); });
    });

    apply('all');
  }

  /* ------------------------------------------------------------------ toc */
  function initToc() {
    var links = Array.prototype.slice.call(doc.querySelectorAll('[data-toc-link]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute('href').replace('#', '');
      var target = doc.getElementById(id);
      if (target) map[id] = link;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = map[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (item) { item.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    Object.keys(map).forEach(function (id) { observer.observe(doc.getElementById(id)); });
  }

  /* ----------------------------------------------------------- copy code */
  function initCopy() {
    doc.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-copy]');
      if (!btn) return;

      var block = btn.closest('.code-block');
      var pre = block ? block.querySelector('pre') : null;
      if (!pre) return;

      var text = pre.innerText;
      var label = btn.getAttribute('data-copy') || '复制';

      function done() {
        btn.textContent = '已复制';
        window.setTimeout(function () { btn.textContent = label; }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else {
        fallback();
      }

      function fallback() {
        var area = doc.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        doc.body.appendChild(area);
        area.select();
        try { doc.execCommand('copy'); done(); } catch (e) { /* noop */ }
        doc.body.removeChild(area);
      }
    });
  }

  /* ----------------------------------------------------------------- misc */
  function initMisc() {
    var year = doc.querySelector('[data-year]');
    if (year) year.textContent = String(new Date().getFullYear());

    var glowTargets = doc.querySelectorAll('[data-spotlight]');
    glowTargets.forEach(function (el) {
      el.addEventListener('pointermove', function (event) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width) * 100 + '%');
        el.style.setProperty('--my', ((event.clientY - rect.top) / rect.height) * 100 + '%');
      });
    });
  }

  function boot() {
    initTheme();
    initNav();
    initReveal();
    initTyping();
    initTerminal();
    initParticles();
    initFilters();
    initToc();
    initCopy();
    initMisc();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
