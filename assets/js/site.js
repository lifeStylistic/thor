/* THOR Construction — interactions & motion
   - Scroll reveals ([data-reveal]) with automatic staggering
   - Header state, mobile menu, mobile contact bar
   - Accessible lightbox
   - Email inquiry form (mailto) with honest status messaging
   Tunable motion values live in assets/css/site.css (:root). */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'thorconstructionco@gmail.com';

  /* ---------- Scroll reveals ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  // Stagger siblings that share a parent: 100ms apart (80ms on small screens via CSS var).
  var stagger = parseInt(getComputedStyle(doc).getPropertyValue('--stagger'), 10) || 100;
  var groups = new Map();
  reveals.forEach(function (el) {
    var key = el.closest('.line') ? el.closest('.line').parentElement : el.parentElement;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });
  groups.forEach(function (els) {
    // Long lists (e.g. a grid of posts) stagger across each row of three, not down the whole list.
    var long = els.length > 6;
    els.forEach(function (el, i) {
      var step = long ? i % 3 : i;
      if (step) el.style.setProperty('--d', Math.min(step * stagger, 500) + 'ms');
    });
  });

  function showAll() { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('is-in');
        } else if (entry.boundingClientRect.top > window.innerHeight) {
          // Left through the bottom (visitor scrolled back up): reset so the
          // entrance replays next time it scrolls into view. Content above the
          // viewport is never hidden.
          el.classList.remove('is-in');
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
    // Anything already above the viewport (e.g. deep link / refresh mid-page) shows at once.
    requestAnimationFrame(function () {
      reveals.forEach(function (el) {
        if (el.getBoundingClientRect().bottom < 0) el.classList.add('is-in');
      });
    });
    // Printing should never hide content.
    window.addEventListener('beforeprint', showAll);
  }

  /* ---------- Parallax: floating tiles & full-bleed backgrounds ---------- */
  // [data-parallax="n"] drifts n px per px of scroll relative to the viewport centre.
  // .bg-parallax images drift slower than the page. Transform only; native scrolling.
  var layers = [];
  if (!reduceMotion) {
    document.querySelectorAll('[data-parallax]').forEach(function (el) {
      layers.push({ el: el, target: el, speed: parseFloat(el.getAttribute('data-parallax')) || 0 });
    });
    document.querySelectorAll('.bg-parallax').forEach(function (el) {
      var img = el.querySelector('img');
      if (img) layers.push({ el: el, target: img, speed: 0.12, bg: true });
    });
  }
  var ticking = false;
  function updateParallax() {
    ticking = false;
    var vh = window.innerHeight;
    var damp = window.innerWidth < 768 ? 0.5 : 1;
    layers.forEach(function (l) {
      var r = l.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var offset = (r.top + r.height / 2) - vh / 2;
      var y = offset * l.speed * damp;
      if (l.bg) y = Math.max(-r.height * 0.1, Math.min(r.height * 0.1, -y));
      l.target.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }
  function requestParallax() { if (!ticking && layers.length) { ticking = true; requestAnimationFrame(updateParallax); } }
  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax);
  requestParallax();

  /* ---------- Header + mobile bar ---------- */
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.hero, .page-hero');
  var bar = document.getElementById('mobile-bar');
  var ctaBand = document.querySelector('.cta-band');
  var ctaVisible = false;

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (bar) {
      var pastHero = hero ? y > hero.offsetHeight * 0.6 : y > 400;
      bar.classList.toggle('is-visible', pastHero && !ctaVisible);
    }
  }
  // Hide the floating bar while the page's own call to action is on screen.
  if (bar && ctaBand && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      ctaVisible = entries[0].isIntersecting;
      onScroll();
    }, { threshold: 0.05 }).observe(ctaBand);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('nav-menu');
  var label = toggle.querySelector('.nav__toggle-label');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('menu-open', open);
    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus();
    }
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    // Keep focus inside the open mobile menu
    if (e.key === 'Tab' && nav.classList.contains('is-open')) {
      var items = [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll('a')));
      var visible = items.filter(function (el) { return el.offsetParent !== null; });
      var first = visible[0], last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 1060px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* ---------- Service links (/contact/?service=...) preselect the form ---------- */
  var serviceSelect = document.getElementById('f-service');
  if (serviceSelect) {
    var wanted = new URLSearchParams(location.search).get('service');
    if (wanted) {
      Array.prototype.forEach.call(serviceSelect.options, function (o) { if (o.value === wanted) serviceSelect.value = wanted; });
    }
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (lb && typeof lb.showModal === 'function' && triggers.length) {
    var lbImg = lb.querySelector('.lightbox__img');
    var lbText = lb.querySelector('.lightbox__text');
    var lbCount = lb.querySelector('.lightbox__count');
    var current = 0, opener = null;

    function show(i) {
      current = (i + triggers.length) % triggers.length;
      var t = triggers[current];
      var thumb = t.querySelector('img');
      lbImg.src = t.getAttribute('data-full');
      lbImg.alt = thumb ? thumb.alt : '';
      lbText.textContent = t.getAttribute('data-caption') + (t.hasAttribute('data-illustrative') ? ' (illustrative)' : ' · THOR project');
      lbCount.textContent = (current + 1) + ' / ' + triggers.length;
    }
    triggers.forEach(function (t, i) {
      t.addEventListener('click', function () {
        opener = t; show(i); lb.showModal();
        lb.querySelector('.lightbox__close').focus();
      });
    });
    lb.querySelector('.lightbox__prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lightbox__next').addEventListener('click', function () { show(current + 1); });
    lb.querySelector('.lightbox__close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('close', function () { if (opener) opener.focus(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });
    // Click on the dark backdrop (not the image or controls) closes
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lightbox__figure')) lb.close();
    });
    // Touch swipe
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  } else {
    // No <dialog> support: open the large image directly.
    triggers.forEach(function (t) {
      t.addEventListener('click', function () { window.open(t.getAttribute('data-full'), '_blank', 'noopener'); });
    });
  }

  /* ---------- Estimate form: Netlify Forms, with the email app as a fallback ---------- */
  var form = document.getElementById('estimate');
  if (form) {
    var errorBox = document.getElementById('form-error');
    var statusBox = document.getElementById('form-status');
    var lastBody = '';

    function buildBody(f) {
      return [
        'Name: ' + f.get('name'),
        'Email: ' + f.get('email'),
        'Phone: ' + (f.get('phone') || '-'),
        'Service: ' + f.get('service'),
        'Project location: ' + (f.get('location') || '-'),
        '',
        'Project details:',
        f.get('details')
      ].join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = [];
      form.querySelectorAll('[required]').forEach(function (field) {
        var ok = field.checkValidity();
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) invalid.push(field);
      });
      if (invalid.length) {
        var names = invalid.map(function (f) { return form.querySelector('label[for="' + f.id + '"]').childNodes[0].textContent.trim(); });
        errorBox.textContent = 'Please complete: ' + names.join(', ') + '.';
        errorBox.hidden = false;
        invalid[0].focus();
        return;
      }
      errorBox.hidden = true;
      var f = new FormData(form);
      lastBody = buildBody(f);
      var subject = 'Estimate inquiry: ' + f.get('service') + ' (' + f.get('name') + ')';
      // Show honest status first: the email is not sent until the visitor presses send.
      // Send through Netlify Forms; if that fails, fall back to the visitor's email app.
      var goBtn = document.getElementById('estimate-go');
      if (goBtn) { goBtn.disabled = true; goBtn.textContent = 'Sending…'; }
      var openMail = function () {
        statusBox.hidden = false;
        statusBox.querySelector('.form__fallback').hidden = false;
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastBody);
        if (goBtn) { goBtn.disabled = false; goBtn.textContent = 'Send request'; }
      };
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) {
          if (!r.ok) throw new Error('send');
          statusBox.hidden = false;
          statusBox.querySelector('.form__sent').hidden = false;
          Array.prototype.forEach.call(form.querySelectorAll('.field, .field-row, #estimate-go, .form__note'), function (el) { el.hidden = true; });
        })
        .catch(openMail);
    });
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) e.target.setAttribute('aria-invalid', 'false');
    });

    var copyBtn = document.getElementById('copy-inquiry');
    copyBtn.addEventListener('click', function () {
      var text = 'To: ' + EMAIL + '\n\n' + lastBody;
      var done = function () { copyBtn.textContent = 'copied'; setTimeout(function () { copyBtn.textContent = 'copy your inquiry'; }, 2500); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy your inquiry:', text); });
      } else {
        window.prompt('Copy your inquiry:', text);
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
