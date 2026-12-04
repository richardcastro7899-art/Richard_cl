/* =========================================================
   AMUREK · pantalla de carga «ideas que conectan»
   Once piezas, cada una girada a su manera. Van encajando una por una; cuando la
   siguiente calza, la luz pasa. El punto recorre el camino completo y llega a
   cerrar el nombre.
   ========================================================= */
(function () {
  var H = document.documentElement, el = document.getElementById('carga');
  if (!el || !H.classList.contains('pre-on')) { if (el) el.remove(); return; }

  var LETRAS = {"a": "M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z", "l": [{"t": "", "d": "M200.07 135.54L200.07 201.06L226.19 201.06L226.19 135.54Q226.19 131.35 227.8 127.55Q229.36 123.87 232.2 121.02Q235.05 118.18 238.73 116.62Q242.53 115.01 246.72 115.01Q250.91 115.01 254.71 116.62Q258.39 118.18 261.24 121.02Q264.08 123.87 265.64 127.55Q267.25 131.35 267.25 135.54L267.25 201.06L293.37 201.06L293.37 135.54Q293.37 131.35 294.98 127.55Q296.54 123.87 299.38 121.02Q302.23 118.18 305.91 116.62Q309.71 115.01 313.9 115.01Q318.09 115.01 321.89 116.62Q325.57 118.18 328.42 121.02Q331.26 123.87 332.82 127.55Q334.43 131.35 334.43 135.54L334.43 154.41Q334.43 163.89 338.1 172.57Q341.64 180.95 348.09 187.4Q354.54 193.85 362.92 197.39Q371.6 201.06 381.08 201.06Q390.56 201.06 399.24 197.39Q407.62 193.85 414.07 187.4Q420.52 180.95 424.06 172.57Q427.73 163.89 427.73 154.41L427.73 88.89L401.61 88.89L401.61 154.41Q401.61 158.6 400 162.4Q398.44 166.08 395.6 168.93Q392.75 171.77 389.07 173.33Q385.27 174.94 381.08 174.94Q376.89 174.94 373.09 173.33Q369.41 171.77 366.56 168.93Q363.72 166.08 362.16 162.4Q360.55 158.6 360.55 154.41L360.55 135.54Q360.55 126.06 356.88 117.38Q353.34 109 346.89 102.55Q340.44 96.1 332.06 92.56Q323.38 88.89 313.9 88.89Q304.42 88.89 295.74 92.56Q287.36 96.1 280.91 102.55Q280.61 102.86 280.31 103.17Q280.01 102.86 279.71 102.55Q273.26 96.1 264.88 92.56Q256.2 88.89 246.72 88.89Q237.24 88.89 228.56 92.56Q220.18 96.1 213.73 102.55Q207.28 109 203.74 117.38Q200.07 126.06 200.07 135.54Z"}, {"t": "", "d": "M441.14,201.06V144.975A56.085 56.085 0 0 1 497.225,88.89V115.01A29.965 29.965 0 0 0 467.26,144.975V201.06Z"}, {"t": "translate(-19.245,0)", "d": "M628 164.98A56.085 56.085 0 1 1 630.74 134.72L556.27 167.88A29.965 29.965 0 0 0 597.91 164.98ZM545.65 144.01A29.965 29.965 0 0 1 594.93 122.07Z"}, {"t": "translate(-23.245,0)", "d": "M643.25 54.21H669.37V122.89A34 34 0 0 0 703.37 88.89H729.49A60.120000000000005 60.120000000000005 0 0 1 707.64 135.26A76.12 76.12 0 0 1 745.49 201.06H719.37A50 50 0 0 0 669.37 151.06V201.06H643.25Z"}]};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [fila, columna, entra por, sale por, giro inicial en cuartos, cuerpo]
  var PIEZAS = [
    [1, 0, 'W', 'N', -1, 0], [0, 0, 'S', 'E', 2, 0], [0, 1, 'W', 'S', 1, 0], [1, 1, 'N', 'S', 1, 1],
    [2, 1, 'N', 'E', -2, 0], [2, 2, 'W', 'N', 1, 0], [1, 2, 'S', 'N', -1, 0], [0, 2, 'S', 'E', 2, 0],
    [0, 3, 'W', 'S', -1, 1], [1, 3, 'N', 'E', 1, 0], [1, 4, 'W', 'E', -1, 0]
  ];
  var LADO = { N: [0, -.5], E: [.5, 0], S: [0, .5], W: [-.5, 0] };

  function tramo(a, b, cx, cy, mover) {
    var p = LADO[a], q = LADO[b], d = mover ? 'M' + (cx + p[0]) + ' ' + (cy + p[1]) : '';
    if (p[0] + q[0] === 0 && p[1] + q[1] === 0) return d + 'L' + (cx + q[0]) + ' ' + (cy + q[1]);
    var ox = p[0] + q[0], oy = p[1] + q[1];
    var giro = (p[0] - ox) * (q[1] - oy) - (p[1] - oy) * (q[0] - ox) > 0 ? 1 : 0;
    return d + 'A.5 .5 0 0 ' + giro + ' ' + (cx + q[0]) + ' ' + (cy + q[1]);
  }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  el.innerHTML = '<div class="cg__fondo"></div><div class="cg__logo"></div><i class="cg__viaje"></i>' +
    '<p class="cg__lema">ideas que conectan</p><p class="cg__n">0</p>';

  var mapa = svg('svg', { 'class': 'cg__mapa', viewBox: '-.6 -.1 6.2 3.2' });
  el.insertBefore(mapa, el.querySelector('.cg__logo'));
  var todo = 'M-.55 1.5L0 1.5';
  var piezas = PIEZAS.map(function (c) {
    var cx = c[1] + .5, cy = c[0] + .5;
    var g = svg('g', { transform: 'translate(' + cx + ' ' + cy + ')' }, mapa);
    var r = svg('g', { 'class': 'cg__pieza' + (c[5] ? ' cg__pieza--v' : '') }, g);
    svg('rect', { x: -.47, y: -.47, width: .94, height: .94, rx: .09 }, r);
    var d = tramo(c[2], c[3], 0, 0, true);
    svg('path', { 'class': 'cg__surco', d: d }, r);
    var luz = svg('path', { 'class': 'cg__luz', d: d, pathLength: 1 }, r);
    todo += tramo(c[2], c[3], cx, cy, false);
    r.style.transform = 'rotate(' + c[4] * 90 + 'deg)';
    return { g: r, luz: luz, giro: c[4] };
  });
  todo += 'L5.55 1.5';
  var guia = svg('path', { d: todo, fill: 'none' }, mapa);
  var bola = svg('circle', { 'class': 'cg__bola', r: .15, cx: -.55, cy: 1.5 }, mapa);

  var logo = el.querySelector('.cg__logo');
  var wm = svg('svg', { 'class': 'cg__wm', viewBox: '74.49 54.21 682.87 146.85', role: 'img', 'aria-label': 'AMUREK' }, logo);
  var corte = svg('clipPath', { id: 'cg-piso' }, svg('defs', {}, wm));
  svg('rect', { x: 60, y: 40, width: 720, height: 161.06 }, corte);
  var capa = svg('g', { 'clip-path': 'url(#cg-piso)' }, wm);
  var letras = [{ t: '', d: LETRAS.a }].concat(LETRAS.l).map(function (l) {
    var fuera = svg('g', l.t ? { transform: l.t } : {}, capa);
    var dentro = svg('g', { 'class': 'cg__letra' }, fuera);
    svg('path', { d: l.d, 'fill-rule': 'evenodd' }, dentro);
    return dentro;
  });
  var punto = svg('circle', { 'class': 'cg__punto', cx: 744.3, cy: 188, r: 13.06 }, wm);

  var viaje = el.querySelector('.cg__viaje'), lema = el.querySelector('.cg__lema'), num = el.querySelector('.cg__n');
  var ENTRA = 'cubic-bezier(.34,1.28,.46,1)', SUAVE = 'cubic-bezier(.2,.75,.2,1)';
  var t0 = performance.now(), MINIMO = reduce ? 700 : 3900, MAXIMO = 8000, fuera = false, visto = 0;
  var relojes = [];
  function luego(ms, fn) { relojes.push(setTimeout(fn, ms)); }

  if (reduce) {
    el.classList.add('is-quieto');
  } else {
    piezas.forEach(function (p, i) {
      var inicio = 220 + i * 138;
      p.g.animate([{ opacity: 0, transform: 'rotate(' + p.giro * 90 + 'deg) scale(.7)' }, { opacity: 1, transform: 'rotate(' + p.giro * 90 + 'deg) scale(.86)' }],
        { duration: 340, delay: i * 28, easing: SUAVE, fill: 'both' });
      luego(inicio, function () {
        p.g.animate([{ opacity: 1, transform: 'rotate(' + p.giro * 90 + 'deg) scale(.86)' }, { opacity: 1, transform: 'rotate(0deg) scale(1)' }],
          { duration: 470, easing: ENTRA, fill: 'forwards' });
      });
      luego(inicio + 330, function () { p.g.classList.add('is-on'); });
    });
    // el punto recorre el camino ya conectado
    luego(2120, function () {
      var L = guia.getTotalLength(), s = performance.now(), D = 640;
      bola.classList.add('is-on');
      (function paso(now) {
        var k = Math.min(1, (now - s) / D), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        var q = guia.getPointAtLength(e * L); bola.setAttribute('cx', q.x); bola.setAttribute('cy', q.y);
        if (k < 1 && !fuera) requestAnimationFrame(paso); else saltar();
      })(s);
    });
  }

  // las piezas se recogen y el punto salta a su lugar en el nombre
  function saltar() {
    var a = bola.getBoundingClientRect(), base = el.getBoundingClientRect();
    piezas.forEach(function (p, i) {
      p.g.animate([{ opacity: 1, transform: 'rotate(0deg) scale(1)' }, { opacity: 0, transform: 'rotate(0deg) scale(.55)' }],
        { duration: 380, delay: i * 24, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' });
    });
    letras.forEach(function (g, i) {
      g.animate([{ transform: 'translateY(165px)' }, { transform: 'translateY(0px)' }], { duration: 700, delay: 180 + i * 75, easing: SUAVE, fill: 'forwards' });
    });
    var b = punto.getBoundingClientRect();
    var x0 = a.left + a.width / 2 - base.left, y0 = a.top + a.height / 2 - base.top;
    var x1 = b.left + b.width / 2 - base.left, y1 = b.top + b.height / 2 - base.top;
    bola.classList.remove('is-on');
    viaje.style.width = viaje.style.height = b.width + 'px';
    var pasos = [];
    for (var i = 0; i <= 12; i++) {
      var k = i / 12, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * Math.min(120, base.height * .14);
      var esc = (a.width + (b.width - a.width) * k) / b.width;
      pasos.push({ opacity: 1, transform: 'translate(' + (x - b.width / 2) + 'px,' + (y - b.width / 2) + 'px) scale(' + esc + ')' });
    }
    var vuelo = viaje.animate(pasos, { duration: 780, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    vuelo.onfinish = function () { punto.classList.add('is-on'); viaje.style.display = 'none'; };
    luego(620, function () { lema.classList.add('is-on'); });
  }

  function salir() {
    if (fuera) return; fuera = true;
    num.textContent = '100';
    try { sessionStorage.setItem('amurek-pre', '1'); } catch (e) {}
    punto.classList.add('is-on'); viaje.style.display = 'none';
    letras.forEach(function (g) { g.style.transform = 'translateY(0px)'; });
    var marca = H.classList.contains('adp-on') && document.querySelector('#portal .en__marca');
    el.classList.add('is-out');
    H.classList.remove('pre-on'); H.classList.add('pre-done');
    document.dispatchEvent(new CustomEvent('carga:salida'));
    if (marca && !reduce) {
      // el nombre viaja a su esquina en la entrada: misma marca, sin cortes
      el.classList.add('is-puente');
      var de = wm.getBoundingClientRect(), a = marca.getBoundingClientRect();
      var s = a.width / de.width;
      wm.style.transformOrigin = '0 0';
      wm.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(' + (a.left - de.left) + 'px,' + (a.top - de.top) + 'px) scale(' + s + ')' }],
        { duration: 1000, easing: 'cubic-bezier(.72,0,.18,1)', fill: 'forwards' });
      setTimeout(fin, 1060);
    } else {
      el.classList.add('is-telon');
      setTimeout(fin, 950);
    }
  }
  function fin() { document.dispatchEvent(new CustomEvent('carga:fin')); el.remove(); relojes.forEach(clearTimeout); }

  var cargada = document.readyState === 'complete';
  addEventListener('load', function () { cargada = true; });
  (function mirar() {
    if (fuera) return;
    var t = performance.now() - t0;
    var listo = cargada && (!H.classList.contains('adp-on') || window.__entradaLista);
    var meta = Math.min(listo ? 100 : 92, t / MINIMO * 100);
    visto += (meta - visto) * .18; num.textContent = Math.round(visto);
    if ((t >= MINIMO && listo) || t >= MAXIMO) salir(); else setTimeout(mirar, 60);
  })();
})();
