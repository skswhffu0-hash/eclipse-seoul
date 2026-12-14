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
  var TAB_ORDER = ['world', 'faction', 'works', 'gallery', 'guide'];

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

  /* ---------- gallery (data driven) ---------- */
  var GALLERY = window.ECLIPSE_GALLERY || [];
  var IMG_V = '?v=8'; // 이미지 캐시 갱신용(갤러리 이미지를 다시 만들 때 index.html·이 값을 함께 올린다)
  var FLAT = [];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildGallery() {
    var root = doc.getElementById('galleryRoot');
    if (!root || !GALLERY.length) return;
    var html = '';

    GALLERY.forEach(function (ep) {
      var cells = ep.items.map(function (it) {
        var idx = FLAT.length;
        var src = ep.dir + (it.thumb || it.file) + IMG_V;
        FLAT.push({ src: ep.dir + it.file + IMG_V, cap: it.cap, kind: it.kind, no: ep.no, epTitle: ep.title });
        return '<button class="g-item" type="button" data-i="' + idx + '" data-kind="' + esc(it.kind) + '" aria-label="' + esc(it.cap) + ' 크게 보기">' +
          '<span class="g-tag">' + esc(it.kind) + '</span>' +
          '<img src="' + src + '" alt="' + esc(it.cap) + '" loading="lazy" decoding="async" width="480" height="640">' +
          '<span class="g-cap">' + esc(it.cap) + '</span></button>';
      }).join('');

      html += '<section class="g-group"><header class="g-head">' +
        '<span class="g-ep">EP.' + esc(ep.no) + '</span>' +
        '<span class="g-title">' + esc(ep.title) + '</span>' +
        '<span class="g-meta">' + esc(ep.character) + ' · <b>' + ep.items.length + '</b> CUTS</span>' +
        '</header><div class="g-grid">' + cells + '</div></section>';
    });

    root.innerHTML = html;

    // 4부작 카드의 썸네일 스트립과 이미지 수 문구를 같은 데이터로 채운다
    doc.querySelectorAll('[data-ep]').forEach(function (box) {
      var ep = GALLERY.filter(function (g) { return g.id === box.dataset.ep; })[0];
      if (!ep) return;
      // 카드 썸네일은 그 편의 히로인 컷을 먼저 보여 준다
      var names = ep.character.split(/\s*·\s*/);
      var multi = names.length > 1; // 멀티 히로인 편은 히로인별 대표 컷 3장
      var hero = ep.items.filter(function (it) {
        return names.some(function (n) { return it.cap.indexOf(n + ' · ') === 0; });
      });
      var picks = hero.length >= names.length ? hero : hero.concat(ep.items);
      if (multi) {
        picks = names.map(function (n) {
          return picks.filter(function (it) { return it.cap.indexOf(n + ' · ') === 0; })[0];
        }).filter(Boolean);
      }
      var html = '';
      if (ep.cover && !multi) {
        html += '<img src="' + ep.dir + ep.cover + IMG_V + '" alt="" loading="lazy" decoding="async" width="200" height="200">';
      }
      picks = picks.slice(0, 3 - (html ? 1 : 0));
      html += picks.map(function (it) {
        return '<img src="' + ep.dir + (it.thumb || it.file) + IMG_V + '" alt="" loading="lazy" decoding="async" width="200" height="200">';
      }).join('');
      box.innerHTML = html;
      box.addEventListener('click', function () { activate('gallery'); });
    });

    doc.querySelectorAll('[data-count-for]').forEach(function (btn) {
      var id = btn.dataset.countFor || btn.getAttribute('data-count-for');
      var ep = GALLERY.filter(function (g) { return g.id === id; })[0];
      var span = btn.querySelector('span');
      if (!ep) return;
      if (span) span.textContent = '일러스트 ' + ep.items.length + '장 보기';
      if (ep.url) {
        var link = doc.createElement('a');
        link.className = 'w-gallery-link is-external';
        link.href = ep.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.innerHTML = '크랙에서 플레이 <b aria-hidden="true">↗</b>';
        btn.parentNode.insertBefore(link, btn.nextSibling);
      }
    });
  }

  /* ---------- lightbox ---------- */
  var lb = doc.getElementById('lightbox');
  var lbImg = doc.getElementById('lbImg');
  var lbTitle = doc.getElementById('lbTitle');
  var lbSub = doc.getElementById('lbSub');
  var lbCount = doc.getElementById('lbCount');
  var lbIndex = -1;
  var lbLastFocus = null;

  function showLb(i) {
    var n = FLAT.length;
    if (!n) return;
    lbIndex = ((i % n) + n) % n;
    var it = FLAT[lbIndex];
    lbImg.src = it.src;
    lbImg.alt = it.cap + ' 일러스트';
    lbTitle.textContent = it.cap;
    lbSub.textContent = 'EP.' + it.no + ' · ' + it.epTitle;
    lbCount.textContent = (lbIndex + 1) + ' / ' + n;
    [1, -1].forEach(function (d) { var p = new Image(); p.src = FLAT[(lbIndex + d + n) % n].src; });
  }

  function openLb(i) {
    if (!lb) return;
    lbLastFocus = doc.activeElement;
    lb.hidden = false;
    doc.body.classList.add('lb-open');
    showLb(i);
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    var c = lb.querySelector('.lb-close');
    if (c) c.focus({ preventScroll: true });
  }

  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.classList.remove('is-open');
    doc.body.classList.remove('lb-open');
    setTimeout(function () { lb.hidden = true; }, 220);
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus({ preventScroll: true });
  }

  if (lb) {
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.querySelector('.lb-prev').addEventListener('click', function () { showLb(lbIndex - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { showLb(lbIndex + 1); });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
    });

    var groot = doc.getElementById('galleryRoot');
    if (groot) {
      groot.addEventListener('click', function (e) {
        var btn = e.target.closest('.g-item');
        if (btn) openLb(parseInt(btn.dataset.i, 10));
      });
    }
  }

  buildGallery();

  /* ---------- hash / deep links ---------- */
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'panel-works') h = 'works';
    if (h === 'panel-faction') h = 'faction';
    if (h === 'panel-guide') h = 'guide';
    if (h === 'panel-gallery') h = 'gallery';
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
