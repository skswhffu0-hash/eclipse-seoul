/* =========================================================
   ECLIPSE SEOUL : 제7경계선 — interactions
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var topbar = doc.getElementById('topbar');
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(doc.querySelectorAll('.panel'));
  var toast = doc.getElementById('toast');
  var toastTimer = null;

  /* ---------- scroll state ---------- */
  function onScroll() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- toast ---------- */
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-on');
    }, 1900);
  }

  /* ---------- tabs ---------- */
  var TAB_ORDER = ['world', 'faction', 'works', 'guide'];

  function activate(name, opts) {
    opts = opts || {};
    if (TAB_ORDER.indexOf(name) === -1) name = 'world';

    tabs.forEach(function (t) {
      var on = t.dataset.panel === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });

    panels.forEach(function (p) {
      var on = p.id === 'panel-' + name;
      p.hidden = !on;
      p.classList.toggle('is-active', on);
    });

    // re-run entrance animation for freshly shown content
    var active = doc.getElementById('panel-' + name);
    if (active) {
      active.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.remove('is-in');
      });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          observeAll();
        });
      });
    }

    if (opts.scroll !== false) {
      var y = 0;
      var card = doc.getElementById('panel-' + name);
      if (name !== 'world' && card) {
        var top = card.getBoundingClientRect().top + window.scrollY;
        y = Math.max(0, top - (topbar ? topbar.offsetHeight : 0) - 4);
      }
      window.scrollTo({ top: y, behavior: opts.instant ? 'auto' : 'smooth' });
    }

    if (history.replaceState) {
      history.replaceState(null, '', '#' + name);
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activate(tab.dataset.panel);
    });
    tab.addEventListener('keydown', function (e) {
      var i = TAB_ORDER.indexOf(tab.dataset.panel);
      var next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % TAB_ORDER.length;
      if (e.key === 'ArrowLeft') next = (i - 1 + TAB_ORDER.length) % TAB_ORDER.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = TAB_ORDER.length - 1;
      if (next === null) return;
      e.preventDefault();
      var target = tabs[next];
      activate(target.dataset.panel);
      target.focus();
    });
  });

  // any element with data-goto switches tabs
  doc.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      activate(el.dataset.goto);
    });
  });

  /* ---------- reveal on scroll ---------- */
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }

  function observeAll() {
    var nodes = doc.querySelectorAll('.reveal:not(.is-in)');
    nodes.forEach(function (node, idx) {
      if (node.closest('.panel[hidden]')) return;
      node.style.transitionDelay = Math.min(idx, 6) * 55 + 'ms';
      if (io) io.observe(node);
      else node.classList.add('is-in');
    });
  }
  observeAll();

  /* ---------- copy commands ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      doc.execCommand('copy');
      doc.body.removeChild(ta);
      return true;
    } catch (err) {
      return false;
    }
  }

  doc.querySelectorAll('.cmd').forEach(function (item) {
    function run() {
      var text = item.dataset.copy;
      copyText(text).then(function () {
        item.classList.add('is-copied');
        var flag = item.querySelector('.copy-flag');
        if (flag) flag.textContent = '복사됨';
        showToast(text + ' 복사됨');
        setTimeout(function () {
          item.classList.remove('is-copied');
          if (flag) flag.textContent = '복사';
        }, 1600);
      });
    }
    item.addEventListener('click', run);
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        run();
      }
    });
  });

  /* ---------- hash / deep links ---------- */
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'panel-works') h = 'works';
    if (h === 'panel-faction') h = 'faction';
    if (h === 'panel-guide') h = 'guide';
    if (h === 'panel-world') h = 'world';
    if (TAB_ORDER.indexOf(h) !== -1) {
      activate(h, { scroll: false, instant: true });
      if (h !== 'world') {
        setTimeout(function () {
          var card = doc.getElementById('panel-' + h);
          if (!card) return;
          var top = card.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: Math.max(0, top - (topbar ? topbar.offsetHeight : 0) - 4) });
        }, 60);
      }
    }
  }
  fromHash();

  /* ---------- tiny parallax on the seal (desktop, fine pointers) ---------- */
  var seal = doc.querySelector('.hero-seal');
  var fine = window.matchMedia('(pointer:fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seal && fine && !reduce && window.innerWidth > 900) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    window.addEventListener('mousemove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 18;
      ty = (e.clientY / window.innerHeight - 0.5) * 18;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    function tick() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      seal.style.setProperty('transform', 'translateY(-50%) translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)');
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }
  }
})();
