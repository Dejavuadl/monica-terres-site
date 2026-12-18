/* Mónica Terrés Bienes Raíces — comportamiento compartido */
(function () {
  'use strict';

  var PHONE = '525543687983';
  /* WhatsApp de ventas conectado a Atrio (+52 1 55 5497 9147): lo de cada inmueble entra ahí */
  var ATRIO = '525554979147';
  var MT = window.MT = {};
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- utilidades ---------- */
  MT.wa = function (text) { return 'https://wa.me/' + PHONE + (text ? '?text=' + encodeURIComponent(text) : ''); };
  MT.tel = 'tel:+' + PHONE;
  MT.waAtrio = function (text) { return 'https://wa.me/' + ATRIO + (text ? '?text=' + encodeURIComponent(text) : ''); };
  MT.enc = function (p) { p = String(p || ''); return /^https?:/.test(p) ? p : p.split('/').map(encodeURIComponent).join('/'); };
  MT.money = function (n) { return '$' + Math.round(Number(n) || 0).toLocaleString('es-MX'); };
  MT.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  MT.has = function (v) { return v !== null && v !== undefined && v !== '' && v !== '—' && v !== 0; };
  MT.num = function (v) { var m = String(v == null ? '' : v).match(/[\d.]+/g); return m ? Math.max.apply(null, m.map(Number)) : 0; };
  MT.catalog = function () {
    var C = window.CATALOGO || {};
    return Object.keys(C).map(function (id) { var p = C[id]; p.id = id; return p; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  };
  MT.get = function (id) { var C = window.CATALOGO || {}; var p = C[id]; if (p) p.id = String(id); return p; };

  /* ---------- iconos (trazo 1.5) ---------- */
  var I = {
    bed: '<path d="M3 18v-6.5A1.5 1.5 0 0 1 4.5 10h15a1.5 1.5 0 0 1 1.5 1.5V18M3 15h18M3 18v1.5M21 18v1.5M5.5 10V7.5A1.5 1.5 0 0 1 7 6h10a1.5 1.5 0 0 1 1.5 1.5V10"/><path d="M8 10V9a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1v1M12.5 10V9a1 1 0 0 1 1-1H15a1 1 0 0 1 1 1v1"/>',
    bath: '<path d="M4 12h16v2.5A4.5 4.5 0 0 1 15.5 19h-7A4.5 4.5 0 0 1 4 14.5V12zM6 12V5.5A2.5 2.5 0 0 1 8.5 3 2.5 2.5 0 0 1 11 5.2M7 19l-1 2M17 19l1 2"/><path d="M10 6.5h2.5"/>',
    car: '<path d="M5 16.5V11l2-5h10l2 5v5.5M5 16.5h14M5 16.5V19h2.5v-2.5M16.5 16.5V19H19v-2.5M3.5 10.5H5M19 10.5h1.5"/><circle cx="8" cy="13.5" r=".9"/><circle cx="16" cy="13.5" r=".9"/>',
    area: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path d="M8.5 8.5h7v7h-7z"/>',
    pin: '<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"/>',
    camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M4 7l8 6 8-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    share: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>',
    home: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6h-6v6H4.5a.5.5 0 0 1-.5-.5z"/>',
    building: '<path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5V20M15 10h3.5A1.5 1.5 0 0 1 20 11.5V20M3.5 20h17M8.5 8h3M8.5 11.5h3M8.5 15h3"/>',
    chart: '<path d="M4 19.5h16M6.5 16V11M11 16V7M15.5 16v-4M20 5l-4.5 4.5-3-2L8 12"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
    chat: '<path d="M5 18.5V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5v8a1.5 1.5 0 0 1-1.5 1.5H9z"/><path d="M9 9.5h6M9 12.5h4"/>',
    spark: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 16v4M16.5 18h4"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    layers: '<path d="M12 4 3.5 8.5 12 13l8.5-4.5z"/><path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    calc: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8 7.5h8M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01"/>',
    doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" transform="translate(-1)"/><path d="M13 3.5V8h4.5M9 12.5h6M9 15.5h6" transform="translate(-1)"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'
  };
  MT.icon = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[name] || '') + '</svg>';
  };
  MT.waIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35M12.05 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41z"/></svg>';

  function hydrateIcons(root) {
    (root || document).querySelectorAll('i[data-icon]').forEach(function (el) {
      el.outerHTML = MT.icon(el.getAttribute('data-icon'), el.className);
    });
    (root || document).querySelectorAll('i[data-wa]').forEach(function (el) { el.outerHTML = MT.waIcon; });
  }
  MT.hydrateIcons = hydrateIcons;

  /* ---------- favoritos ---------- */
  var FKEY = 'mtFavoritos';
  MT.favs = function () { try { return JSON.parse(localStorage.getItem(FKEY) || '[]').map(String); } catch (e) { return []; } };
  MT.isFav = function (id) { return MT.favs().indexOf(String(id)) !== -1; };
  MT.toggleFav = function (id) {
    var f = MT.favs(), k = String(id), i = f.indexOf(k), on = i === -1;
    if (on) f.push(k); else f.splice(i, 1);
    try { localStorage.setItem(FKEY, JSON.stringify(f)); } catch (e) {}
    updateFavBadge(true);
    document.dispatchEvent(new CustomEvent('mt:favs', { detail: { id: k, on: on } }));
    return on;
  };
  function updateFavBadge(bump) {
    var n = MT.favs().length;
    document.querySelectorAll('.fav-badge').forEach(function (b) {
      b.textContent = n;
      b.classList.toggle('show', n > 0);
      if (bump && n > 0) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
  }
  document.addEventListener('click', function (e) {
    var h = e.target.closest('[data-fav]');
    if (!h) return;
    e.preventDefault(); e.stopPropagation();
    var on = MT.toggleFav(h.getAttribute('data-fav'));
    document.querySelectorAll('[data-fav="' + h.getAttribute('data-fav') + '"]').forEach(function (x) {
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on);
      x.setAttribute('aria-label', on ? 'Quitar de favoritos' : 'Guardar en favoritos');
      if (on) { x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); }
    });
    MT.toast(on ? 'Guardada en tus favoritos' : 'Quitada de favoritos', on ? '<a href="favoritos.html">Ver favoritos</a>' : '');
  });

  /* ---------- toast ---------- */
  MT.toast = function (msg, extra) {
    var zone = document.querySelector('.toast-zone');
    if (!zone) { zone = document.createElement('div'); zone.className = 'toast-zone'; zone.setAttribute('role', 'status'); zone.setAttribute('aria-live', 'polite'); document.body.appendChild(zone); }
    zone.innerHTML = '';
    var t = document.createElement('div');
    t.className = 'toast enter';
    t.innerHTML = MT.icon('heart') + '<span>' + msg + '</span>' + (extra || '');
    zone.appendChild(t);
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.remove('enter'); }); });
    clearTimeout(MT._tt);
    MT._tt = setTimeout(function () { t.classList.add('leave'); setTimeout(function () { t.remove(); }, 250); }, 2600);
  };

  /* ---------- tarjeta de propiedad ---------- */
  MT.specs = function (p) {
    var out = [];
    if (MT.has(p.beds)) out.push('<span title="Recámaras">' + MT.icon('bed') + MT.esc(p.beds) + ' rec.</span>');
    if (MT.has(p.baths)) out.push('<span title="Baños">' + MT.icon('bath') + MT.esc(p.baths) + ' baños</span>');
    if (MT.has(p.parking)) out.push('<span title="Estacionamiento">' + MT.icon('car') + MT.esc(p.parking) + ' est.</span>');
    if (MT.has(p.area)) out.push('<span title="Superficie">' + MT.icon('area') + MT.esc(p.area) + ' m²</span>');
    return out.join('');
  };
  MT.priceHTML = function (p) {
    var f = String(p.priceFormatted || MT.money(p.price));
    if (/^desde/i.test(f)) return '<small>Desde</small>' + MT.esc(f.replace(/^desde\s*/i, ''));
    return MT.esc(f);
  };
  /* miniatura ligera para tarjetas (fotos/mini/…webp); si falta, onerror regresa a la original */
  MT.thumb = function (ph) { ph = String(ph); return /^https?:/.test(ph) ? ph.replace('/sitio/fotos/', '/sitio/mini/') : MT.enc(ph.replace('fotos/catalogo/', 'fotos/mini/').replace(/\.jpe?g$/i, '.webp')); };
  MT.thumbImg = function (ph, alt, extra) {
    return '<img class="fade" onload="this.classList.add(\'in\')" src="' + MT.thumb(ph) + '" alt="' + MT.esc(alt || '') + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' + MT.enc(ph) + '\'"' + (extra || '') + '>';
  };
  MT.card = function (p, i) {
    var on = MT.isFav(p.id);
    var photos = p.photos || [];
    var badges = [];
    if (p.badge) badges.push('<span class="tag ' + (p.badge === 'Lujo' || /^(Vendida|Apartada)$/.test(p.badge) ? 'tag-dark' : p.badge === 'Exclusiva' ? 'tag-accent' : '') + '">' + MT.esc(p.badge) + '</span>');
    return '<article class="pcard" data-reveal style="--i:' + ((i || 0) % 3) + '">' +
      '<div class="pcard-media">' +
        (photos[0] ? MT.thumbImg(photos[0], p.title, photos[1] ? ' data-alt="' + MT.thumb(photos[1]) + '" data-alt-full="' + MT.enc(photos[1]) + '"' : '') : '') +
        '<div class="pcard-badges">' + badges.join('') + '</div>' +
      '</div>' +
      '<button class="heart' + (on ? ' on' : '') + '" data-fav="' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Quitar de favoritos' : 'Guardar en favoritos') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + I.heart + '</svg></button>' +
      '<div class="pcard-body">' +
        '<h3 class="pcard-title">' + MT.esc(p.title) + '</h3>' +
        '<div class="pcard-loc">' + MT.icon('pin') + '<span>' + MT.esc(p.location || p.zone || '') + '</span></div>' +
        '<div class="pcard-specs">' + MT.specs(p) + '</div>' +
        '<div class="pcard-foot"><div class="pcard-price">' + MT.priceHTML(p) + '</div><span class="go" aria-hidden="true">' + MT.icon('arrow') + '</span></div>' +
      '</div>' +
      '<a class="cover" href="propiedad.html?id=' + encodeURIComponent(p.id) + '" aria-label="Ver ' + MT.esc(p.title) + '"></a>' +
    '</article>';
  };
  /* segunda foto al pasar el cursor (solo se descarga si hay hover) */
  if (canHover) {
    document.addEventListener('mouseover', function (e) {
      var card = e.target.closest && e.target.closest('.pcard');
      if (!card || card.dataset.altReady) return;
      card.dataset.altReady = '1';
      var img = card.querySelector('img[data-alt]');
      if (!img) return;
      var alt = new Image();
      alt.className = 'alt'; alt.alt = ''; alt.decoding = 'async';
      alt.onerror = function () { alt.onerror = null; alt.src = img.getAttribute('data-alt-full'); };
      alt.src = img.getAttribute('data-alt');
      img.after(alt);
    });
  }

  /* ---------- encabezado ---------- */
  function initHeader() {
    var h = document.querySelector('.site-header');
    if (!h) return;
    var forceSolid = document.body.hasAttribute('data-solid-header');
    var last = window.scrollY, ticking = false;
    function update() {
      var y = window.scrollY;
      h.classList.toggle('is-solid', forceSolid || y > 40);
      var menuOpen = document.body.classList.contains('menu-open');
      if (!menuOpen) h.classList.toggle('is-hidden', y > 520 && y > last + 2);
      if (y < last - 2 || y < 520) h.classList.remove('is-hidden');
      last = y; ticking = false;
    }
    update();
    window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });

    var btn = document.querySelector('.menu-btn');
    if (btn) {
      function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        btn.setAttribute('aria-expanded', open);
        btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        if (open) h.classList.add('is-solid'); else update();
      }
      btn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
      document.querySelectorAll('.mobile-sheet a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    }
  }

  /* ---------- revelados ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    var d = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'w';
            var i = document.createElement('span'); i.textContent = w; i.style.setProperty('--d', d++);
            o.appendChild(i); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    })(el);
  }
  MT.observe = function (root) {
    root = root || document;
    root.querySelectorAll('.split').forEach(splitWords);
    var els = root.querySelectorAll('[data-reveal]:not(.in), .split:not(.in)');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    /* solo se anima lo que se ve al abrir la página; lo de más abajo ya está ahí cuando llegas */
    var vh = window.innerHeight;
    els.forEach(function (el) {
      if (MT._abajo || el.getBoundingClientRect().top > vh) { el.classList.add('ya', 'in'); return; }
      MT._io.observe(el);
    });
  };
  window.addEventListener('scroll', function () { MT._abajo = true; }, { passive: true, once: true });
  if ('IntersectionObserver' in window) {
    MT._io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); MT._io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px 18% 0px', threshold: 0 });
  }

  /* contadores */
  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    var run = function (el) {
      var to = parseFloat(el.getAttribute('data-count')) || 0, pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = pre + to + suf; return; }
      var t0 = performance.now(), dur = 900;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = pre + Math.round(to * e) + suf;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    };
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } }); }, { threshold: .4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* cita que se ilumina palabra por palabra al hacer scroll */
  function initInkWords() {
    var els = document.querySelectorAll('.ink-words');
    if (!els.length) return;
    els.forEach(function (el) {
      var words = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('span'); s.className = 'iw'; s.textContent = w; words.push(s); frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      })(el);
      el._words = words;
    });
    if (reduce) { els.forEach(function (el) { el._words.forEach(function (w) { w.classList.add('on'); }); }); return; }
    var ticking = false;
    function upd() {
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var k = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        var n = Math.round(k * el._words.length);
        el._words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(upd); ticking = true; } }, { passive: true });
    upd();
  }

  /* ---------- pestañas con indicador ---------- */
  MT.tabs = function (root, onChange) {
    if (!root) return;
    var ink = document.createElement('span'); ink.className = 'tab-ink'; root.prepend(ink);
    var btns = root.querySelectorAll('button');
    function place(b, instant) {
      if (instant) ink.style.transition = 'none';
      ink.style.width = b.offsetWidth + 'px';
      ink.style.transform = 'translateX(' + b.offsetLeft + 'px)';
      if (instant) { void ink.offsetWidth; ink.style.transition = ''; }
    }
    btns.forEach(function (b) {
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        place(b);
        onChange && onChange(b.getAttribute('data-value'), b);
      });
    });
    root.setAttribute('role', 'tablist');
    var cur = root.querySelector('[aria-selected="true"]') || btns[0];
    cur.setAttribute('aria-selected', 'true');
    requestAnimationFrame(function () { place(cur, true); });
    window.addEventListener('resize', function () { place(root.querySelector('[aria-selected="true"]'), true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(root.querySelector('[aria-selected="true"]'), true); });
  };

  /* ---------- carrusel ---------- */
  MT.rail = function (track, prev, next) {
    if (!track) return;
    function step() { var c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 24 : 360; }
    function sync() {
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    }
    prev && prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next && next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
    MT._syncRail = sync;
  };

  /* ---------- contacto directo: los datos entran a Atrio y el bot escribe por WhatsApp ---------- */
  MT.LEAD_URL = 'https://web-production-2cc18.up.railway.app/lead-web';
  var CKEY = 'mt-contacto';
  MT.me = function () { try { return JSON.parse(localStorage.getItem(CKEY) || '{}') || {}; } catch (e) { return {}; } };
  MT.prettyTel = function (t) { var d = String(t || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d.slice(0, 2) + ' ' + d.slice(2, 6) + ' ' + d.slice(6) : t; };
  MT.hello = function () { var h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
  /* mensaje de WhatsApp con los mismos datos, por si el envío falla o la persona prefiere escribir */
  MT.leadWaText = function (d) {
    var l = ['Hola Mónica, soy ' + (d.nombre || '') + '.'];
    if (d.interes === 'vender') l.push('Quiero vender mi inmueble' + (d.zona ? ' en ' + d.zona : '') + '.');
    else if (d.inmueble) l.push('Me interesa ' + d.inmueble + '.');
    else l.push('Estoy buscando casa o departamento.');
    if (d.presupuesto) l.push('Presupuesto: ' + d.presupuesto);
    if (d.interes !== 'vender' && d.zona) l.push('Zona: ' + d.zona);
    if (d.mensaje) l.push(d.mensaje);
    return l.join('\n');
  };
  MT.lead = function (d, opt) {
    d = Object.assign({ acepto: true, interes: 'comprar', pagina: (location.pathname.split('/').pop() || 'inicio') + location.search }, d);
    try { localStorage.setItem(CKEY, JSON.stringify({ nombre: d.nombre, telefono: d.telefono })); } catch (e) {}
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(MT.LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: !!(opt && opt.keepalive), signal: ctrl && ctrl.signal })
      .then(function (r) {
        clearTimeout(t);
        return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'No pudimos enviar tus datos.'); return j; });
      }, function () { clearTimeout(t); throw new Error('Sin conexión con nuestro sistema.'); });
  };
  /* botón con estado de envío + error en línea con salida a WhatsApp */
  MT.sendLead = function (form, d, onDone) {
    var b = form.querySelector('[type="submit"]'), err = form.querySelector('.send-err');
    if (!err) { err = document.createElement('p'); err.className = 'send-err'; err.setAttribute('role', 'alert'); b.insertAdjacentElement('afterend', err); }
    err.hidden = true;
    if (b.classList.contains('is-sending')) return;
    var hp = form.querySelector('.hp'); if (hp) d.empresa = hp.value;
    b.classList.add('is-sending'); b.setAttribute('aria-busy', 'true');
    var label = b.innerHTML; b.innerHTML = '<span class="spin" aria-hidden="true"></span>Enviando…';
    MT.lead(d).then(function () {
      b.classList.remove('is-sending'); b.removeAttribute('aria-busy'); b.innerHTML = label;
      onDone(d);
    }, function (e) {
      b.classList.remove('is-sending'); b.removeAttribute('aria-busy'); b.innerHTML = label;
      err.innerHTML = MT.esc(e.message) + ' <a href="' + MT.wa(MT.leadWaText(d)) + '" target="_blank" rel="noopener">Mándalo por WhatsApp</a>';
      err.hidden = false;
    });
  };
  /* estado «listo» con la palomita que se dibuja */
  MT.sentHTML = function (d, opts) {
    opts = opts || {};
    var first = String(d.nombre || '').trim().split(/\s+/)[0];
    var who = d.interes === 'vender' ? 'Mónica te escribe hoy mismo' : 'En unos minutos te escribimos';
    return '<div class="sent" role="status">' +
      '<span class="sent-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7.5"/></svg></span>' +
      '<h3>Listo, ' + MT.esc(first) + '.</h3>' +
      '<p>' + who + ' por WhatsApp al <b>' + MT.esc(MT.prettyTel(d.telefono)) + '</b>.</p>' +
      '<a class="link-u sent-wa" href="' + MT.wa(MT.leadWaText(d)) + '" target="_blank" rel="noopener">¿Prefieres escribir tú? Abrir WhatsApp</a>' +
      (opts.extra || '') + '</div>';
  };
  /* rellena nombre y teléfono si ya los dejó antes */
  MT.prefill = function (root) {
    var m = MT.me();
    (root || document).querySelectorAll('[data-fill]').forEach(function (el) { var v = m[el.getAttribute('data-fill')]; if (v && !el.value) el.value = el.getAttribute('data-fill') === 'telefono' ? MT.prettyTel(v) : v; });
  };

  /* ---------- formularios: validación ligera ---------- */
  MT.validate = function (form) {
    var ok = true, first = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      var f = el.closest('.field'); var v = el.value.trim(); var bad = el.type === 'checkbox' ? !el.checked : !v;
      if (!bad && el.type === 'tel') bad = v.replace(/\D/g, '').length < 10;
      if (!bad && el.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (f) f.classList.toggle('invalid', bad);
      if (bad) { ok = false; first = first || el; }
    });
    var em = form.querySelector('input[type="email"]:not([required])');
    if (em && em.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) {
      em.closest('.field').classList.add('invalid'); ok = false; first = first || em;
    }
    if (first) first.focus();
    return ok;
  };
  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('.field.invalid');
    if (f) f.classList.remove('invalid');
  });

  /* ---------- carriles deslizables en celular: puntitos que siguen al dedo ---------- */
  MT.railDots = function () {
    document.querySelectorAll('.m-rail').forEach(function (r) {
      if (r._dots) return;
      var d = document.createElement('div');
      d.className = 'm-dots'; d.setAttribute('aria-hidden', 'true');
      r.parentNode.insertBefore(d, r.nextSibling); r._dots = d;
      var raf = 0;
      var paint = function () {
        raf = 0;
        var n = r.children.length;
        if (d.children.length !== n) d.innerHTML = new Array(n + 1).join('<i></i>');
        d.hidden = n < 2;
        var first = r.children[0];
        var step = first ? first.getBoundingClientRect().width + 12 : 1;
        var i = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4 ? n - 1 : Math.round(r.scrollLeft / step);
        Array.prototype.forEach.call(d.children, function (x, k) { x.classList.toggle('on', k === i); });
      };
      r.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
      if (window.MutationObserver) new MutationObserver(paint).observe(r, { childList: true });
      paint();
    });
  };

  /* ---------- arranque ---------- */
  function init() {
    MT.railDots();
    hydrateIcons();
    initHeader();
    updateFavBadge(false);
    MT.prefill();
    MT.observe();
    initCounters();
    initInkWords();
    /* la cinta de colonias se detiene cuando no está en pantalla */
    if ('IntersectionObserver' in window) document.querySelectorAll('.marquee').forEach(function (m) {
      new IntersectionObserver(function (en) { m.classList.toggle('quieto', !en[0].isIntersecting); }).observe(m);
    });
    var y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
    document.querySelectorAll('[data-wa-text]').forEach(function (a) { a.href = MT.wa(a.getAttribute('data-wa-text')); a.target = '_blank'; a.rel = 'noopener'; });
    window.addEventListener('storage', function (e) { if (e.key === FKEY) updateFavBadge(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
