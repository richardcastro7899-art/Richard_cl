/* =========================================================
   AMUREK · pantalla de carga «sinapsis de cristal» (parte inmediata)
   Muestra la seda al instante y se hace cargo del nombre, el contador y la salida.
   La cinta de cristal la dibuja carga3d.js cuando llega Three.js; si no llega,
   el nombre entra igual.
   ========================================================= */
(function () {
  var H = document.documentElement, el = document.getElementById('carga');
  if (!el || !H.classList.contains('pre-on')) { if (el) el.remove(); return; }
  var LETRAS = {"a": "M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z", "l": [{"t": "", "d": "M200.07 135.54L200.07 201.06L226.19 201.06L226.19 135.54Q226.19 131.35 227.8 127.55Q229.36 123.87 232.2 121.02Q235.05 118.18 238.73 116.62Q242.53 115.01 246.72 115.01Q250.91 115.01 254.71 116.62Q258.39 118.18 261.24 121.02Q264.08 123.87 265.64 127.55Q267.25 131.35 267.25 135.54L267.25 201.06L293.37 201.06L293.37 135.54Q293.37 131.35 294.98 127.55Q296.54 123.87 299.38 121.02Q302.23 118.18 305.91 116.62Q309.71 115.01 313.9 115.01Q318.09 115.01 321.89 116.62Q325.57 118.18 328.42 121.02Q331.26 123.87 332.82 127.55Q334.43 131.35 334.43 135.54L334.43 154.41Q334.43 163.89 338.1 172.57Q341.64 180.95 348.09 187.4Q354.54 193.85 362.92 197.39Q371.6 201.06 381.08 201.06Q390.56 201.06 399.24 197.39Q407.62 193.85 414.07 187.4Q420.52 180.95 424.06 172.57Q427.73 163.89 427.73 154.41L427.73 88.89L401.61 88.89L401.61 154.41Q401.61 158.6 400 162.4Q398.44 166.08 395.6 168.93Q392.75 171.77 389.07 173.33Q385.27 174.94 381.08 174.94Q376.89 174.94 373.09 173.33Q369.41 171.77 366.56 168.93Q363.72 166.08 362.16 162.4Q360.55 158.6 360.55 154.41L360.55 135.54Q360.55 126.06 356.88 117.38Q353.34 109 346.89 102.55Q340.44 96.1 332.06 92.56Q323.38 88.89 313.9 88.89Q304.42 88.89 295.74 92.56Q287.36 96.1 280.91 102.55Q280.61 102.86 280.31 103.17Q280.01 102.86 279.71 102.55Q273.26 96.1 264.88 92.56Q256.2 88.89 246.72 88.89Q237.24 88.89 228.56 92.56Q220.18 96.1 213.73 102.55Q207.28 109 203.74 117.38Q200.07 126.06 200.07 135.54Z"}, {"t": "", "d": "M441.14,201.06V144.975A56.085 56.085 0 0 1 497.225,88.89V115.01A29.965 29.965 0 0 0 467.26,144.975V201.06Z"}, {"t": "translate(-19.245,0)", "d": "M628 164.98A56.085 56.085 0 1 1 630.74 134.72L556.27 167.88A29.965 29.965 0 0 0 597.91 164.98ZM545.65 144.01A29.965 29.965 0 0 1 594.93 122.07Z"}, {"t": "translate(-23.245,0)", "d": "M643.25 54.21H669.37V122.89A34 34 0 0 0 703.37 88.89H729.49A60.120000000000005 60.120000000000005 0 0 1 707.64 135.26A76.12 76.12 0 0 1 745.49 201.06H719.37A50 50 0 0 0 669.37 151.06V201.06H643.25Z"}]};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function svg(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }

  el.innerHTML = '<div class="cg__fondo"><canvas class="cg__seda"></canvas><canvas class="cg__gl"></canvas></div><div class="cg__logo"></div><i class="cg__viaje"></i><p class="cg__lema">ideas que conectan</p><p class="cg__n">0</p>';
  var wm = svg('svg', { 'class': 'cg__wm', viewBox: '74.49 54.21 682.87 146.85', role: 'img', 'aria-label': 'AMUREK' }, el.querySelector('.cg__logo'));
  var corte = svg('clipPath', { id: 'cg-piso' }, svg('defs', {}, wm));
  svg('rect', { x: 60, y: 40, width: 720, height: 161.06 }, corte);
  var capa = svg('g', { 'clip-path': 'url(#cg-piso)' }, wm);
  var letras = [{ t: '', d: LETRAS.a }].concat(LETRAS.l).map(function (l) { var f = svg('g', l.t ? { transform: l.t } : {}, capa), g = svg('g', { 'class': 'cg__letra' }, f); svg('path', { d: l.d, 'fill-rule': 'evenodd' }, g); return g; });
  var punto = svg('circle', { 'class': 'cg__punto', cx: 744.3, cy: 188, r: 13.06 }, wm);
  var viaje = el.querySelector('.cg__viaje'), num = el.querySelector('.cg__n');

  var seda = window.amurekSeda && window.amurekSeda(el.querySelector('.cg__seda'), .34);
  var t0 = performance.now(), tGL = 0, fuera = false, saltado = false, visto = 0, vivo = true, cargada = document.readyState === 'complete';
  addEventListener('load', function () { cargada = true; });

  function nombre() { punto.classList.add('is-on'); viaje.style.display = 'none'; el.classList.add('is-nombre'); }
  function subir(retraso) { letras.forEach(function (g, i) { g.animate([{ transform: 'translateY(170px)' }, { transform: 'translateY(0px)' }], { duration: 780, delay: retraso + i * 70, easing: 'cubic-bezier(.16,.84,.2,1)', fill: 'forwards' }); }); }
  /* el punto de luz sale de la cinta de cristal y cierra el nombre */
  function saltar(x, y, d) {
    if (saltado || fuera) return; saltado = true; subir(90);
    if (x == null) { setTimeout(nombre, 650); return; }
    var base = el.getBoundingClientRect(), b = punto.getBoundingClientRect();
    var x0 = x - base.left, y0 = y - base.top, x1 = b.left + b.width / 2 - base.left, y1 = b.top + b.height / 2 - base.top;
    viaje.style.width = viaje.style.height = b.width + 'px';
    var pasos = [], s0 = Math.max(1, d / b.width);
    for (var i = 0; i <= 14; i++) { var k = i / 14, px = x0 + (x1 - x0) * k, py = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * Math.min(90, base.height * .12); pasos.push({ opacity: 1, transform: 'translate(' + (px - b.width / 2) + 'px,' + (py - b.width / 2) + 'px) scale(' + (s0 + (1 - s0) * k) + ')' }); }
    viaje.animate(pasos, { duration: 660, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).onfinish = nombre;
  }

  window.__carga = {
    el: el, lienzo: el.querySelector('.cg__gl'), quieto: reduce, saltar: saltar,
    empezar: function () { if (fuera || saltado) return false; tGL = performance.now(); el.classList.add('is-gl'); setTimeout(function () { seda && seda.soltar(); seda = null; }, 700); return true; },
    activa: function () { return vivo && !fuera; }
  };
  if (reduce) { el.classList.add('is-quieto'); nombre(); }

  function salir() {
    if (fuera) return; fuera = true; num.textContent = '100';
    try { sessionStorage.setItem('amurek-pre', '1'); } catch (e) {}
    nombre(); letras.forEach(function (g) { g.style.transform = 'translateY(0px)'; });
    var marca = H.classList.contains('adp-on') && document.querySelector('#portal .en__marca');
    el.classList.add('is-out'); H.classList.remove('pre-on'); H.classList.add('pre-done');
    document.dispatchEvent(new CustomEvent('carga:salida'));
    if (marca && !reduce) {
      el.classList.add('is-puente');
      var de = wm.getBoundingClientRect(), a = marca.getBoundingClientRect(); wm.style.transformOrigin = '0 0';
      wm.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(' + (a.left - de.left) + 'px,' + (a.top - de.top) + 'px) scale(' + a.width / de.width + ')' }], { duration: 1050, easing: 'cubic-bezier(.72,0,.18,1)', fill: 'forwards' });
      setTimeout(fin, 1100);
    } else { el.classList.add('is-telon'); setTimeout(fin, 950); }
  }
  function fin() { vivo = false; document.dispatchEvent(new CustomEvent('carga:fin')); seda && seda.soltar(); el.remove(); }

  (function cuadro(now) {
    if (fuera) return; requestAnimationFrame(cuadro);
    var t = (performance.now() - t0) / 1000;
    seda && seda.pintar(t * 3.2 + 8, .6, .5);
    var listo = cargada && (!H.classList.contains('adp-on') || window.__entradaLista), g = tGL ? (performance.now() - tGL) / 1000 : 0;
    if (!reduce && !tGL && t > 4.2) saltar(null);
    var meta = Math.min(listo ? 100 : 92, (tGL ? g / 4 : t / 5.2) * 100);
    if (meta > visto) visto += (meta - visto) * .2; num.textContent = Math.round(visto);
    var hecho = reduce ? t > .8 : tGL ? g >= 4 : t >= 5.2;
    if ((hecho && listo) || t >= 11) salir();
  })();
})();
