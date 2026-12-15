/* Asistente del sitio — Mónica Terrés Bienes Raíces
   Lee el inventario de catalogo.js (window.CATALOGO). Si la página no lo cargó,
   lo pide al abrir el asistente. */
(function () {
  'use strict';
  var PHONE = '525543687983';
  function wa(t) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function enc(p) { return String(p || '').split('/').map(encodeURIComponent).join('/'); }
  function list() {
    var C = window.CATALOGO || {};
    return Object.keys(C).map(function (id) { var p = C[id]; p.id = id; return p; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function ensureCatalog(cb) {
    if (window.CATALOGO) return cb();
    var s = document.createElement('script');
    s.src = 'catalogo.js'; s.onload = cb; s.onerror = cb;
    document.head.appendChild(s);
  }

  var BUDGETS = [
    { label: 'Hasta $4.5 millones', min: 0, max: 4500000 },
    { label: '$4.5 a $8 millones', min: 4500000, max: 8000000 },
    { label: '$8 a $15 millones', min: 8000000, max: 15000000 },
    { label: 'Más de $15 millones', min: 15000000, max: Infinity }
  ];

  var css = '' +
    '#mt-assist-btn{position:fixed;right:20px;bottom:20px;z-index:45;height:58px;padding:0 22px 0 8px;border-radius:999px;border:0;cursor:pointer;display:flex;align-items:center;gap:12px;background:#2B292A;color:#fff;font:600 15px/1 Montserrat,system-ui,sans-serif;box-shadow:0 18px 40px -14px rgba(20,19,19,.6);transition:transform .2s cubic-bezier(.23,1,.32,1),opacity .3s ease}' +
    '#mt-assist-btn:active{transform:scale(.96)}' +
    '#mt-assist-btn.mta-wait{opacity:0;transform:translateY(16px);pointer-events:none}' +
    '#mt-assist-btn .av{width:42px;height:42px;border-radius:999px;background:#737273;display:grid;place-items:center;position:relative}' +
    '#mt-assist-btn .av svg{width:20px;height:20px}' +
    '#mt-assist-btn .av::after{content:"";position:absolute;right:1px;bottom:1px;width:11px;height:11px;border-radius:99px;background:#4CB97A;box-shadow:0 0 0 2px #2B292A}' +
    '@media (hover:hover) and (pointer:fine){#mt-assist-btn:hover{transform:translateY(-2px)}}' +
    '@media (max-width:760px){#mt-assist-btn{height:54px;padding:0 6px;right:16px;bottom:16px}#mt-assist-btn .lbl{display:none}}' +
    '#mt-assist{position:fixed;right:20px;bottom:92px;z-index:46;width:380px;max-width:calc(100vw - 32px);max-height:min(640px,calc(100svh - 120px));display:flex;flex-direction:column;background:#FFFFFF;color:#2B292A;border-radius:22px;overflow:hidden;box-shadow:0 40px 90px -30px rgba(30,28,29,.45),0 0 0 1px rgba(43,41,42,.08);font-family:Montserrat,system-ui,sans-serif;transform-origin:bottom right;opacity:0;transform:translateY(12px) scale(.96);pointer-events:none;visibility:hidden;transition:opacity .25s cubic-bezier(.23,1,.32,1),transform .35s cubic-bezier(.23,1,.32,1),visibility 0s linear .35s}' +
    '#mt-assist.open{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition-delay:0s}' +
    '@media (max-width:760px){#mt-assist{right:16px;left:16px;width:auto;max-width:none;bottom:84px}}' +
    '.mta-head{display:flex;align-items:center;gap:12px;padding:16px 16px 16px 18px;background:#2B292A;color:#fff}' +
    '.mta-head .av{width:40px;height:40px;border-radius:999px;background:#737273;display:grid;place-items:center;flex:none}' +
    '.mta-head .av svg{width:20px;height:20px}' +
    '.mta-head b{display:block;font-size:15px}.mta-head small{font-size:12px;color:rgba(255,255,255,.6)}' +
    '.mta-head button{margin-left:auto;width:36px;height:36px;border-radius:99px;border:0;background:rgba(255,255,255,.08);color:#fff;cursor:pointer;display:grid;place-items:center}' +
    '.mta-head button svg{width:16px;height:16px}' +
    '.mta-body{padding:18px 16px 8px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;flex:1}' +
    '.mta-msg{align-self:flex-start;max-width:92%;background:#EBEBEB;border-radius:16px 16px 16px 6px;padding:12px 14px;font-size:14.5px;line-height:1.5;animation:mtaIn .4s cubic-bezier(.23,1,.32,1) both}' +
    '.mta-me{align-self:flex-end;background:#2B292A;color:#fff;border-radius:16px 16px 6px 16px;padding:10px 14px;font-size:14px;animation:mtaIn .3s cubic-bezier(.23,1,.32,1) both}' +
    '.mta-opts{display:flex;flex-wrap:wrap;gap:8px;animation:mtaIn .45s cubic-bezier(.23,1,.32,1) .08s both}' +
    '.mta-opts button,.mta-opts a{border:0;cursor:pointer;background:#fff;box-shadow:inset 0 0 0 1px rgba(43,41,42,.2);color:#2B292A;border-radius:999px;padding:10px 14px;font:600 13.5px/1.2 Montserrat,system-ui,sans-serif;text-decoration:none;transition:background-color .2s ease,color .2s ease,transform .16s cubic-bezier(.23,1,.32,1)}' +
    '.mta-opts button:active,.mta-opts a:active{transform:scale(.96)}' +
    '.mta-opts .wa{background:#1F7A4D;color:#fff;box-shadow:none}' +
    '@media (hover:hover) and (pointer:fine){.mta-opts button:hover{background:#2B292A;color:#fff}.mta-opts .wa:hover{background:#18663F}}' +
    '.mta-cards{display:grid;gap:8px;animation:mtaIn .45s cubic-bezier(.23,1,.32,1) .05s both}' +
    '.mta-card{display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;padding:8px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1px rgba(43,41,42,.1);text-decoration:none;color:inherit;transition:box-shadow .2s ease}' +
    '@media (hover:hover) and (pointer:fine){.mta-card:hover{box-shadow:inset 0 0 0 1px #2B292A}}' +
    '.mta-card img{width:72px;height:60px;object-fit:cover;border-radius:10px;background:#E0E0E0}' +
    '.mta-card b{display:block;font:600 16px/1.25 Montserrat,system-ui,sans-serif}' +
    '.mta-card span{display:block;font-size:12.5px;color:#737273;line-height:1.35;margin-top:2px}' +
    '.mta-foot{padding:10px 16px 14px;border-top:1px solid rgba(43,41,42,.08);display:flex;justify-content:space-between;align-items:center}' +
    '.mta-foot button{border:0;background:none;cursor:pointer;font:600 13px Montserrat,system-ui,sans-serif;color:#403E3F}' +
    '.mta-foot small{font-size:11.5px;color:#B5B5B5}' +
    '.mta-form{display:grid;gap:10px;padding:14px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px rgba(43,41,42,.12);animation:mtaIn .45s cubic-bezier(.23,1,.32,1) .05s both}' +
    '.mta-form label{display:grid;gap:5px;font:600 11.5px/1 Montserrat,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#737273}' +
    '.mta-form input:not(.hp){width:100%;height:48px;border:0;border-radius:12px;background:#F2F2F2;padding:0 14px;font:500 16px Montserrat,system-ui,sans-serif;color:#2B292A;outline:none;box-shadow:inset 0 0 0 1px transparent;transition:box-shadow .2s ease,background-color .2s ease}' +
    '.mta-form input:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #2B292A}' +
    '.mta-form .bad input{box-shadow:inset 0 0 0 1.5px #C9533F;background:#FFF5F3}' +
    '.mta-form .tel{position:relative}.mta-form .tel::before{content:"+52";position:absolute;left:14px;top:50%;transform:translateY(-50%);font:600 15px Montserrat,system-ui,sans-serif;color:#737273;letter-spacing:0;text-transform:none}.mta-form .tel input{padding-left:50px}' +
    '.mta-form button{height:50px;border:0;border-radius:999px;background:#2B292A;color:#fff;font:600 15px Montserrat,system-ui,sans-serif;cursor:pointer;margin-top:2px;transition:transform .16s cubic-bezier(.23,1,.32,1),background-color .2s ease}' +
    '.mta-form button:active{transform:scale(.97)}' +
    '@media (hover:hover) and (pointer:fine){.mta-form button:hover{background:#161515}}' +
    '.mta-form small{font-size:11.5px;color:#9A999A;line-height:1.45;text-align:center}.mta-form small a{color:#737273;text-decoration:underline}' +
    '.mta-form .send-err{font-size:13px;color:#C9533F;margin:0;text-align:center}.mta-form .send-err a{color:#2B292A}' +
    '.mta-form .spin{border-color:#fff;border-right-color:transparent}' +
    '.mta-ok{align-self:stretch;text-align:center;padding:16px 10px 6px;animation:mtaIn .45s cubic-bezier(.23,1,.32,1) both}' +
    '.mta-ok i{width:56px;height:56px;border-radius:99px;background:#2B292A;color:#fff;display:grid;place-items:center;margin:0 auto 12px;animation:mtaPop .5s cubic-bezier(.34,1.45,.64,1) both}' +
    '.mta-ok i svg{width:26px;height:26px;stroke-dasharray:24;stroke-dashoffset:24;animation:mtaDraw .45s cubic-bezier(.23,1,.32,1) .25s forwards}' +
    '.mta-ok b{display:block;font:600 19px/1.25 Montserrat,system-ui,sans-serif;margin-bottom:6px}.mta-ok span{font-size:14px;color:#5A595A;line-height:1.5}' +
    '@keyframes mtaPop{from{transform:scale(.8);opacity:0}}@keyframes mtaDraw{to{stroke-dashoffset:0}}' +
    '.mta-head .on{display:inline-flex;align-items:center;gap:6px}.mta-head .on::before{content:"";width:7px;height:7px;border-radius:99px;background:#4CB97A}' +
    '@keyframes mtaIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){#mt-assist,.mta-msg,.mta-me,.mta-opts,.mta-cards{animation:none!important;transition:opacity .2s ease!important;transform:none!important}}';

  var ICON_KEY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6h-6v6H4.5a.5.5 0 0 1-.5-.5z"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var box, body, btn;

  function say(html) { var d = document.createElement('div'); d.className = 'mta-msg'; d.innerHTML = html; body.appendChild(d); scroll(); }
  function me(t) { var d = document.createElement('div'); d.className = 'mta-me'; d.textContent = t; body.appendChild(d); }
  function opts(arr) {
    var w = document.createElement('div'); w.className = 'mta-opts';
    arr.forEach(function (o) {
      var el;
      if (o.href) { el = document.createElement('a'); el.href = o.href; if (/^https?:/.test(o.href)) { el.target = '_blank'; el.rel = 'noopener'; } }
      else { el = document.createElement('button'); el.type = 'button'; el.addEventListener('click', function () { w.remove(); me(o.label); setTimeout(o.go, 260); }); }
      if (o.wa) el.className = 'wa';
      el.textContent = o.label;
      w.appendChild(el);
    });
    body.appendChild(w); scroll();
  }
  function cards(items) {
    var w = document.createElement('div'); w.className = 'mta-cards';
    w.innerHTML = items.slice(0, 5).map(function (p) {
      var bits = [p.location || p.zone];
      if (p.beds && p.beds !== '—') bits.push(p.beds + ' rec.');
      if (p.area && p.area !== '—') bits.push(p.area + ' m²');
      return '<a class="mta-card" href="propiedad.html?id=' + encodeURIComponent(p.id) + '">' +
        '<img src="' + enc((p.photos || [])[0]) + '" alt="" loading="lazy">' +
        '<div><b>' + esc(p.priceFormatted) + '</b><span>' + esc(p.title) + '</span><span>' + esc(bits.join(' · ')) + '</span></div></a>';
    }).join('');
    body.appendChild(w); scroll();
  }
  function scroll() { body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); }

  /* lo que la persona va eligiendo en el chat viaja con sus datos a Atrio */
  var S = {};
  var ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7.5"/></svg>';

  /* Formulario dentro del chat: nombre + WhatsApp → Atrio, y el bot le escribe */
  function contacto(ctx) {
    ctx = ctx || {};
    var M = window.MT || {}, mine = M.me ? M.me() : {};
    say(ctx.intro || 'Déjame tu nombre y tu WhatsApp y <strong>te escribimos en unos minutos</strong>.');
    var f = document.createElement('form');
    f.className = 'mta-form'; f.noValidate = true;
    f.innerHTML = '<input class="hp" name="empresa" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label>Tu nombre<input name="nombre" required autocomplete="name" placeholder="Nombre y apellido" value="' + esc(mine.nombre || '') + '"></label>' +
      '<label>WhatsApp<span class="tel"><input name="telefono" type="tel" inputmode="tel" required autocomplete="tel-national" placeholder="55 1234 5678" value="' + esc(mine.telefono && M.prettyTel ? M.prettyTel(mine.telefono) : '') + '"></span></label>' +
      '<button type="submit">' + (ctx.boton || 'Que me escriban') + '</button>' +
      '<small>Al enviar aceptas el <a href="privacidad.html">aviso de privacidad</a>.</small>';
    body.appendChild(f); scroll();
    var first = f.querySelector(mine.nombre ? '[name=telefono]' : '[name=nombre]');
    if (window.matchMedia('(pointer:fine)').matches) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    f.addEventListener('input', function (e) { var l = e.target.closest('label'); if (l) l.classList.remove('bad'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = f.nombre.value.trim(), tel = f.telefono.value.replace(/\D/g, '');
      var badN = nom.length < 2, badT = tel.length < 10;
      f.nombre.closest('label').classList.toggle('bad', badN);
      f.telefono.closest('label').classList.toggle('bad', badT);
      if (badN || badT) { (badN ? f.nombre : f.telefono).focus(); return; }
      var d = Object.assign({ donde: 'Asistente' }, S, ctx.data || {}, { nombre: nom, telefono: tel });
      if (!M.sendLead) { window.open(wa('Hola Mónica, soy ' + nom + '. ' + (d.inmueble ? 'Me interesa ' + d.inmueble + '.' : '')), '_blank', 'noopener'); return; }
      M.sendLead(f, d, function () {
        if (ctx.onDone) {
          f.remove(); me(nom.split(' ')[0] + ' · ' + M.prettyTel(tel));
          say('Listo, ' + esc(nom.split(' ')[0]) + '. Estoy preparando tu ficha…');
          setTimeout(function () { ctx.onDone(d); }, 700);
          return;
        }
        f.remove();
        me(nom.split(' ')[0] + ' · ' + M.prettyTel(tel));
        var ok = document.createElement('div'); ok.className = 'mta-ok';
        ok.innerHTML = '<i>' + ICON_OK + '</i><b>Listo, ' + esc(nom.split(' ')[0]) + '.</b><span>' +
          (d.interes === 'vender' ? 'Mónica te escribe hoy mismo' : 'En unos minutos te llega nuestro mensaje') + ' por WhatsApp al <strong>' + esc(M.prettyTel(tel)) + '</strong>.</span>';
        setTimeout(function () {
          body.appendChild(ok); scroll();
          opts([
            { label: 'Seguir viendo casas', href: 'compra.html' },
            { label: 'Escribir yo por WhatsApp', wa: true, href: wa(M.leadWaText(d)) }
          ]);
        }, 260);
      });
    });
  }

  var flows = {
    start: function () {
      S = {};
      var hola = window.MT && MT.hello ? MT.hello() : 'Hola';
      say(hola + '. Soy el asistente de <strong>Mónica Terrés</strong>. ¿En qué te ayudo?');
      opts([
        { label: 'Busco casa o departamento', go: flows.comprar },
        { label: 'Quiero vender mi inmueble', go: flows.vender },
        { label: 'Que me contacten', go: function () { contacto(); } },
        { label: 'Crédito hipotecario', go: flows.credito }
      ]);
    },
    comprar: function () {
      ensureCatalog(function () {
        var all = list();
        say('Hoy tenemos <strong>' + all.length + ' opciones</strong> en la Ciudad de México y área metropolitana. ¿Cómo prefieres buscar?');
        opts([
          { label: 'Por presupuesto', go: flows.presupuesto },
          { label: 'Por alcaldía', go: flows.zonas },
          { label: 'Ver todas', href: 'compra.html' },
          { label: 'Que me asesoren', go: function () { contacto({ intro: 'Con gusto. Déjame tu nombre y tu WhatsApp y te mandamos opciones a tu medida.' }); } }
        ]);
      });
    },
    presupuesto: function () {
      say('¿Cuál es tu presupuesto aproximado?');
      opts(BUDGETS.map(function (b) {
        return { label: b.label, go: function () {
          S.presupuesto = b.label;
          var r = list().filter(function (p) { return p.price >= b.min && p.price < b.max; }).sort(function (a, c) { return a.price - c.price; });
          resultados(r, b.label.toLowerCase(), 'compra.html?precio=' + b.min + '-' + (b.max === Infinity ? '' : b.max));
        } };
      }));
    },
    zonas: function () {
      var z = {};
      list().forEach(function (p) { if (p.zone) { z[p.zoneSlug] = z[p.zoneSlug] || { name: p.zone, n: 0 }; z[p.zoneSlug].n++; } });
      var keys = Object.keys(z).sort(function (a, b) { return z[b].n - z[a].n; });
      say('Estas son las zonas donde hay opciones ahora:');
      opts(keys.map(function (k) {
        return { label: z[k].name + ' (' + z[k].n + ')', go: function () {
          S.zona = z[k].name;
          resultados(list().filter(function (p) { return p.zoneSlug === k; }), 'en ' + z[k].name, 'compra.html?zona=' + encodeURIComponent(k));
        } };
      }));
    },
    vender: function () {
      S.interes = 'vender';
      say('Mónica te ayuda a vender <strong>bien</strong>: precio correcto desde el primer día, difusión y acompañamiento hasta la firma. La valuación es <strong>sin costo</strong>.');
      opts([
        { label: 'Quiero mi valuación', go: function () { contacto({ intro: '¿En qué colonia está tu inmueble? Déjame también tu nombre y WhatsApp y Mónica te escribe hoy.', data: { interes: 'vender' } }); } },
        { label: 'Ver cómo funciona', href: 'vende.html' }
      ]);
    },
    credito: function () {
      say('Trabajamos con los principales bancos. Mónica te orienta sobre el crédito que mejor te conviene, sin costo.');
      opts([
        { label: 'Que me asesoren', go: function () { contacto({ data: { mensaje: 'Quiere asesoría de crédito hipotecario.' } }); } },
        { label: 'Volver al inicio', go: flows.start }
      ]);
    }
  };
  function resultados(r, txt, url) {
    if (!r.length) {
      say('Por ahora no hay opciones publicadas ' + txt + ', pero Mónica tiene inventario que no está en el sitio. ¿Le escribes?');
      opts([
        { label: 'Que me manden opciones', go: function () { contacto(); } },
        { label: 'Buscar de otra forma', go: flows.comprar }
      ]);
      return;
    }
    say(r.length === 1 ? 'Encontré <strong>1 opción</strong> ' + esc(txt) + ':' : 'Encontré <strong>' + r.length + ' opciones</strong> ' + esc(txt) + (r.length > 5 ? '. Te muestro las primeras 5:' : ':'));
    cards(r);
    opts([
      r.length > 5 ? { label: 'Ver las ' + r.length, href: url } : { label: 'Ver en el catálogo', href: url },
      { label: 'Agendar visita', go: function () { contacto({ intro: 'Perfecto. Déjame tu nombre y tu WhatsApp y te escribimos para agendar.', data: { mensaje: 'Quiere agendar visita (vio opciones ' + txt + ').' } }); } },
      { label: 'Buscar otra cosa', go: flows.comprar }
    ]);
  }

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    btn = document.createElement('button');
    btn.id = 'mt-assist-btn'; btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mt-assist');
    btn.innerHTML = '<span class="av">' + ICON_KEY + '</span><span class="lbl">¿Te ayudo a buscar?</span>';
    btn.setAttribute('aria-label', 'Abrir asistente');
    box = document.createElement('section');
    box.id = 'mt-assist'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Asistente de Mónica Terrés');
    box.innerHTML = '<div class="mta-head"><span class="av">' + ICON_KEY + '</span><div><b>Asistente MT</b><small class="on">Te escribimos por WhatsApp</small></div><button type="button" aria-label="Cerrar">' + ICON_X + '</button></div>' +
      '<div class="mta-body" aria-live="polite"></div>' +
      '<div class="mta-foot"><button type="button">Empezar de nuevo</button><small>Mónica Terrés Bienes Raíces</small></div>';
    document.body.appendChild(box); document.body.appendChild(btn);
    /* en la portada aparece hasta pasar el buscador, para no taparlo */
    if (document.getElementById('finder')) {
      var gate = function () { btn.classList.toggle('mta-wait', window.scrollY < 480 && !box.classList.contains('open')); };
      gate(); window.addEventListener('scroll', gate, { passive: true });
    }
    body = box.querySelector('.mta-body');
    function set(open) {
      box.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      if (open && !body.childNodes.length) flows.start();
    }
    btn.addEventListener('click', function () { set(!box.classList.contains('open')); });
    box.querySelector('.mta-head button').addEventListener('click', function () { set(false); btn.focus(); });
    box.querySelector('.mta-foot button').addEventListener('click', function () { body.innerHTML = ''; flows.start(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) { set(false); btn.focus(); } });
    window.MTAssist = {
      open: function () { set(true); },
      /* abre directo en el formulario, con el contexto (inmueble, vender…) */
      contact: function (ctx) {
        body.innerHTML = ''; S = {};
        box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); btn.classList.remove('mta-wait');
        contacto(ctx);
      }
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
