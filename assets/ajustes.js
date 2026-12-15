/* Ajustes de Mónica desde Atrio (sección «Página web»), aplicados encima del catálogo.
   catalogo.js lo genera Atrio y no se toca; aquí solo se sobreponen los cambios:
   datos, precio, descripción, fotos (orden, portada, ocultas, nuevas), unidades,
   inmuebles ocultos o destacados y las fotos elegidas para la ficha técnica.
   Si el archivo de ajustes no carga, la página se ve con el catálogo tal cual.
   Para que nada se desfase al volver a generar catalogo.js:
   - los ajustes vienen por la CLAVE del inmueble (su carpeta de fotos: «p2», «d-avalia»), no por
     su número, que en los desarrollos puede recorrerse;
   - cada dato cambiado trae cómo venía en el catálogo (base): si Atrio lo cambió después, gana Atrio.
   La misma regla está en Atrio (lib/sitio.ts: vigente). */
(function () {
  'use strict';
  var C = window.CATALOGO || {};
  var G = (window.MT_AJUSTES && window.MT_AJUSTES.inmuebles) || {};
  var BASE = 'https://yskhxiqgwaucrkdrkwxi.supabase.co/storage/v1/object/public/sitio/';
  var TIPOS = { depto: 'Depto.', casa: 'Casa', terreno: 'Terreno', comercial: 'Oficina' };
  var nombre = function (ph) { return String(ph).split('/').pop().replace(/\.[a-z0-9]+$/i, ''); };
  var money = function (n) { return '$' + Math.round(Number(n) || 0).toLocaleString('en-US'); };
  var slug = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };

  function claveDe(id, p) {
    var ph = (p && p.photos) || [];
    for (var i = 0; i < ph.length; i++) {
      var m = /fotos\/catalogo\/([\w-]{1,40})\//.exec(ph[i]);
      if (m) return m[1];
    }
    return 'i' + id;
  }
  function valorBase(p, k) {
    if (k === 'features') return JSON.stringify(p.features || []);
    if (k === 'amenities') return JSON.stringify((p.amenities || []).map(function (x) { return x[1]; }));
    if (k === 'price') return String(Number(p.price) || 0);
    return String(p[k] == null ? '' : p[k]).trim();
  }
  function firmaUnidades(p) {
    return JSON.stringify((p.units || []).map(function (u) {
      return [u.depto == null ? '' : u.depto, u.price, u.beds == null ? null : u.beds, u.m2 == null ? null : u.m2];
    }));
  }
  /* el ajuste sin los datos que Atrio cambió después de que Mónica los editó */
  function vigente(a, p) {
    var o = {};
    Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    if (a.campos && a.base) {
      var c = {};
      Object.keys(a.campos).forEach(function (k) {
        if (!(k in a.base) || a.base[k] === valorBase(p, k)) c[k] = a.campos[k];
      });
      o.campos = c;
    }
    if (a.unidades && a.baseUnidades !== undefined && a.baseUnidades !== firmaUnidades(p)) delete o.unidades;
    return o;
  }
  /* ajustes por número de inmueble de hoy (y la carpeta donde viven sus fotos nuevas) */
  var A = {}, CARPETA = {}, IDDE = {};
  Object.keys(C).forEach(function (id) {
    var cl = claveDe(id, C[id]);
    IDDE[cl] = id;
    var a = G[cl] || G[id];
    if (!a) return;
    A[id] = vigente(a, C[id]);
    CARPETA[id] = G[cl] ? cl : id;
  });

  /* Todas las fotos de un inmueble (las del catálogo + las nuevas), por su clave */
  var POOL = {};
  function pool(id) {
    if (POOL[id]) return POOL[id];
    var m = {}, p = C[id], a = A[id] || {};
    ((p && p.photos) || []).forEach(function (ph) { m[nombre(ph)] = ph; });
    (a.subidas || []).forEach(function (t) { m[t] = foto(id, t); });
    return (POOL[id] = m);
  }
  function foto(id, t) {
    t = String(t);
    if (t.indexOf('s-') === 0) return BASE + 'fotos/' + encodeURIComponent(CARPETA[id] || id) + '/' + t.slice(2).replace(/[^\w-]/g, '') + '.jpg';
    var p = (POOL[id] || {})[t];
    return p || null;
  }
  /* claves → rutas, sin repetidas y solo las que existen */
  function resolver(id, claves) {
    var m = pool(id), vistos = {}, out = [];
    (claves || []).forEach(function (t) {
      t = String(t || '').trim();
      var ph = m[t] || (t.indexOf('s-') === 0 && /^s-[\w-]{2,30}$/.test(t) ? foto(id, t) : null);
      if (ph && !vistos[ph]) { vistos[ph] = 1; out.push(ph); }
    });
    return out;
  }

  Object.keys(A).forEach(function (id) {
    var p = C[id], a = A[id];
    if (!p || !a) return;
    if (a.oculto) { delete C[id]; return; }
    pool(id);
    var c = a.campos || {};
    ['title', 'subtitle', 'location', 'address', 'zone', 'delivery', 'code', 'description'].forEach(function (k) {
      if (typeof c[k] === 'string' && (c[k].trim() || k !== 'title')) p[k] = c[k].trim();
    });
    if ('badge' in c) p.badge = c.badge || null;
    if (c.zone) p.zoneSlug = slug(c.zone);
    if (c.type && TIPOS[c.type]) {
      p.type = c.type;
      p.tags = [TIPOS[c.type]].concat((p.tags || []).slice(1));
    }
    ['beds', 'baths', 'parking', 'area', 'levels'].forEach(function (k) {
      if (k in c) p[k] = c[k] === null || c[k] === '' ? (k === 'levels' ? null : '—') : c[k];
    });
    if (Array.isArray(c.features)) p.features = c.features.slice();
    if (Array.isArray(c.amenities)) {
      var ic = {};
      (p.amenities || []).forEach(function (x) { ic[x[1]] = x[0]; });
      p.amenities = c.amenities.map(function (t) { return [ic[t] || '✔️', t]; });
    }
    if (Array.isArray(a.unidades) && a.unidades.length) {
      p.units = a.unidades.slice();
      if (!c.price) p.price = Math.min.apply(null, p.units.map(function (u) { return u.price; }));
    }
    if (c.price) p.price = Number(c.price);
    if (c.price || (a.unidades && a.unidades.length)) p.priceFormatted = (p.kind === 'desarrollo' ? 'Desde ' : '') + money(p.price);
    if (a.destacado) p.order = (Number(p.order) || 0) - 1000;

    /* fotos: las elegidas en su orden (la primera es la portada) + las nuevas del catálogo que no conozca */
    if (a.fotos || a.ocultas || a.subidas) {
      var vis = resolver(id, a.fotos || []), ya = {}, fuera = {};
      vis.forEach(function (ph) { ya[ph] = 1; });
      resolver(id, a.ocultas || []).forEach(function (ph) { fuera[ph] = 1; });
      var todas = (p.photos || []).concat(resolver(id, a.subidas || []));
      todas.forEach(function (ph) { if (!ya[ph] && !fuera[ph]) { ya[ph] = 1; vis.push(ph); } });
      if (vis.length) p.photos = vis;
    }
    if (a.ficha && a.ficha.length) {
      var f = resolver(id, a.ficha);
      if (f.length) p.fichaFotos = f;
    }
  });

  window.MTA = {
    base: BASE,
    /* número de hoy de un inmueble por su clave (las ligas de ficha traen ?c=clave) */
    idDe: function (clave) { return IDDE[clave] || null; },
    /* fotos de la ficha: las de la liga (?f=…) si vienen, si no las guardadas, si no las de la página */
    fichaFotos: function (id, param) {
      var p = C[id];
      if (!p) return [];
      if (param) {
        var f = resolver(id, String(param).split(','));
        if (f.length) return f;
      }
      return (p.fichaFotos || p.photos || []).slice();
    },
    /* las fotos nuevas viven en Supabase: miniatura propia */
    mini: function (ph) { return String(ph).replace('/sitio/fotos/', '/sitio/mini/'); }
  };
})();
