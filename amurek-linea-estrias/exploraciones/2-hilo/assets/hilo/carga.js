/* =========================================================
   AMUREK · pantalla de carga «el hilo»
   Sobre la seda de la web, varias ideas llegan cada una a su manera (una serpentea,
   otra da la vuelta, otra va recta). El hilo grueso, dibujado con la geometría del
   logotipo, pasa y las va conectando en sinapsis. Al final se recoge en un punto
   que cierra el nombre.
   ========================================================= */
(function () {
  var H = document.documentElement, el = document.getElementById('carga');
  if (!el || !H.classList.contains('pre-on')) { if (el) el.remove(); return; }
  var LETRAS = {"a": "M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z", "l": [{"t": "", "d": "M200.07 135.54L200.07 201.06L226.19 201.06L226.19 135.54Q226.19 131.35 227.8 127.55Q229.36 123.87 232.2 121.02Q235.05 118.18 238.73 116.62Q242.53 115.01 246.72 115.01Q250.91 115.01 254.71 116.62Q258.39 118.18 261.24 121.02Q264.08 123.87 265.64 127.55Q267.25 131.35 267.25 135.54L267.25 201.06L293.37 201.06L293.37 135.54Q293.37 131.35 294.98 127.55Q296.54 123.87 299.38 121.02Q302.23 118.18 305.91 116.62Q309.71 115.01 313.9 115.01Q318.09 115.01 321.89 116.62Q325.57 118.18 328.42 121.02Q331.26 123.87 332.82 127.55Q334.43 131.35 334.43 135.54L334.43 154.41Q334.43 163.89 338.1 172.57Q341.64 180.95 348.09 187.4Q354.54 193.85 362.92 197.39Q371.6 201.06 381.08 201.06Q390.56 201.06 399.24 197.39Q407.62 193.85 414.07 187.4Q420.52 180.95 424.06 172.57Q427.73 163.89 427.73 154.41L427.73 88.89L401.61 88.89L401.61 154.41Q401.61 158.6 400 162.4Q398.44 166.08 395.6 168.93Q392.75 171.77 389.07 173.33Q385.27 174.94 381.08 174.94Q376.89 174.94 373.09 173.33Q369.41 171.77 366.56 168.93Q363.72 166.08 362.16 162.4Q360.55 158.6 360.55 154.41L360.55 135.54Q360.55 126.06 356.88 117.38Q353.34 109 346.89 102.55Q340.44 96.1 332.06 92.56Q323.38 88.89 313.9 88.89Q304.42 88.89 295.74 92.56Q287.36 96.1 280.91 102.55Q280.61 102.86 280.31 103.17Q280.01 102.86 279.71 102.55Q273.26 96.1 264.88 92.56Q256.2 88.89 246.72 88.89Q237.24 88.89 228.56 92.56Q220.18 96.1 213.73 102.55Q207.28 109 203.74 117.38Q200.07 126.06 200.07 135.54Z"}, {"t": "", "d": "M441.14,201.06V144.975A56.085 56.085 0 0 1 497.225,88.89V115.01A29.965 29.965 0 0 0 467.26,144.975V201.06Z"}, {"t": "translate(-19.245,0)", "d": "M628 164.98A56.085 56.085 0 1 1 630.74 134.72L556.27 167.88A29.965 29.965 0 0 0 597.91 164.98ZM545.65 144.01A29.965 29.965 0 0 1 594.93 122.07Z"}, {"t": "translate(-23.245,0)", "d": "M643.25 54.21H669.37V122.89A34 34 0 0 0 703.37 88.89H729.49A60.120000000000005 60.120000000000005 0 0 1 707.64 135.26A76.12 76.12 0 0 1 745.49 201.06H719.37A50 50 0 0 0 669.37 151.06V201.06H643.25Z"}]};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svg(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  /* rectas y arcos de radio constante */
  function redondo(P, r) {
    var d = 'M' + P[0][0] + ' ' + P[0][1];
    for (var i = 1; i < P.length - 1; i++) {
      var ax = P[i][0] - P[i - 1][0], ay = P[i][1] - P[i - 1][1], la = Math.hypot(ax, ay), bx = P[i + 1][0] - P[i][0], by = P[i + 1][1] - P[i][1], lb = Math.hypot(bx, by);
      ax /= la; ay /= la; bx /= lb; by /= lb;
      var t = Math.min(r, i > 1 ? la / 2 : la, i < P.length - 2 ? lb / 2 : lb), giro = ax * by - ay * bx > 0 ? 1 : 0;
      d += 'L' + (P[i][0] - ax * t) + ' ' + (P[i][1] - ay * t) + 'A' + t + ' ' + t + ' 0 0 ' + giro + ' ' + (P[i][0] + bx * t) + ' ' + (P[i][1] + by * t);
    }
    var u = P[P.length - 1];
    return d + 'L' + u[0] + ' ' + u[1];
  }

  var PRINCIPAL = [[-260, 360], [420, 360], [420, 230], [540, 230], [540, 440], [660, 440], [660, 230], [780, 230], [780, 360], [1460, 360]];
  /* cada idea llega a su ritmo: [camino, radio, sinapsis, empieza, dura, forma de avanzar] */
  var RAMAS = [
    [[[-200, 104], [70, 104], [70, 196], [136, 196], [136, 104], [202, 104], [202, 360]], 32, [202, 360], .1, 1.05, 'saltos'],
    [[[110, 800], [110, 524], [296, 524], [296, 336], [540, 336]], 56, [540, 336], .22, 1.05, 'suave'],
    [[[900, 800], [900, 566], [728, 566], [728, 628], [792, 628], [792, 522], [600, 522], [600, 440]], 31, [600, 440], .15, 1.3, 'vaiven'],
    [[[1010, -160], [1010, 96], [720, 96], [720, 230]], 64, [720, 230], .55, .75, 'rapida'],
    [[[1400, 612], [1104, 612], [1104, 508], [998, 508], [998, 436], [904, 436], [904, 360]], 32, [904, 360], .35, 1.5, 'saltos']
  ];
  var CIERRE = [852, 360];

  el.innerHTML = '<div class="cg__fondo"><canvas class="cg__seda"></canvas></div><div class="cg__logo"></div><i class="cg__viaje"></i>' +
    '<p class="cg__lema">ideas que conectan</p><p class="cg__n">0</p>';
  var red = svg('svg', { 'class': 'cg__red', viewBox: innerWidth < innerHeight * .9 ? '250 -80 700 860' : '0 0 1200 640', preserveAspectRatio: 'xMidYMid meet' });
  el.insertBefore(red, el.querySelector('.cg__logo'));
  var defs = svg('defs', {}, red);
  var luz = svg('linearGradient', { id: 'cg-luz', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1200, y2: 0 }, defs);
  [['0', '#2e9f79'], ['.38', '#74EDC0'], ['.62', '#a9f6da'], ['1', '#74EDC0']].forEach(function (s) { svg('stop', { offset: s[0], 'stop-color': s[1] }, luz); });

  var ramas = RAMAS.map(function (c) {
    var d = redondo(c[0], c[1]);
    var gris = svg('path', { 'class': 'cg__rama', d: d, pathLength: 1000 }, red);
    var vivo = svg('path', { 'class': 'cg__rama cg__rama--v', d: d, pathLength: 1000 }, red);
    return { gris: gris, vivo: vivo, nodo: c[2], ini: c[3], dur: c[4], modo: c[5], encendida: -1, s: 0 };
  });
  var dMain = redondo(PRINCIPAL, 60);
  var capas = ['cg__sombra', 'cg__hilo', 'cg__brillo'].map(function (cl) { return svg('path', { 'class': cl, d: dMain, pathLength: 1000 }, red); });
  var guia = capas[1], L = 0;
  var nodos = ramas.map(function (r) {
    var g = svg('g', { 'class': 'cg__nodo', transform: 'translate(' + r.nodo[0] + ' ' + r.nodo[1] + ')' }, red);
    svg('circle', { 'class': 'cg__onda', r: 20 }, g); svg('circle', { 'class': 'cg__punta', r: 13 }, g);
    return g;
  });
  var cabeza = svg('circle', { 'class': 'cg__cabeza', r: 17 }, red);

  var logo = el.querySelector('.cg__logo');
  var wm = svg('svg', { 'class': 'cg__wm', viewBox: '74.49 54.21 682.87 146.85', role: 'img', 'aria-label': 'AMUREK' }, logo);
  var corte = svg('clipPath', { id: 'cg-piso' }, svg('defs', {}, wm));
  svg('rect', { x: 60, y: 40, width: 720, height: 161.06 }, corte);
  var capa = svg('g', { 'clip-path': 'url(#cg-piso)' }, wm);
  var letras = [{ t: '', d: LETRAS.a }].concat(LETRAS.l).map(function (l) {
    var f = svg('g', l.t ? { transform: l.t } : {}, capa), g = svg('g', { 'class': 'cg__letra' }, f);
    svg('path', { d: l.d, 'fill-rule': 'evenodd' }, g); return g;
  });
  var punto = svg('circle', { 'class': 'cg__punto', cx: 744.3, cy: 188, r: 13.06 }, wm);
  var viaje = el.querySelector('.cg__viaje'), lema = el.querySelector('.cg__lema'), num = el.querySelector('.cg__n');

  var seda = window.amurekSeda && window.amurekSeda(el.querySelector('.cg__seda'), .34);
  addEventListener('resize', medir);
  function medir() { seda && seda.medir(); }

  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var eio = function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  var MODOS = {
    suave: eio,
    rapida: function (k) { return 1 - Math.pow(1 - k, 4); },
    saltos: function (k) { var n = 5, t = k * n, i = Math.floor(t); return Math.min(1, (i + eio(lim((t - i) * 1.5))) / n); },
    vaiven: function (k) { return lim(eio(k) + Math.sin(k * Math.PI * 4) * .045 * (1 - k)); }
  };
  function trazo(p, cola, cab) {
    var n = Math.max(0, cab - cola) * 1000;
    p.style.strokeDasharray = n + ' 3000'; p.style.strokeDashoffset = -cola * 1000; p.style.visibility = n > .4 ? 'visible' : 'hidden';
  }
  function cerca(path, xy) {
    var best = 0, bd = 1e9, T = path.getTotalLength();
    for (var i = 0; i <= 700; i++) { var q = path.getPointAtLength(T * i / 700), d = Math.hypot(q.x - xy[0], q.y - xy[1]); if (d < bd) { bd = d; best = i / 700; } }
    return best;
  }

  var t0 = performance.now(), MINIMO = reduce ? .7 : 3.9, MAXIMO = 8.5, fuera = false, visto = 0, saltado = false, cargada = document.readyState === 'complete', vivo = true;
  addEventListener('load', function () { cargada = true; });
  var fCierre = 0;
  function preparar() {
    L = guia.getTotalLength(); fCierre = cerca(guia, CIERRE);
    ramas.forEach(function (r) { r.f = cerca(guia, r.nodo); });
  }
  if (reduce) el.classList.add('is-quieto'); else preparar();

  function cuadro(now) {
    if (!vivo) return;
    var t = (now - t0) / 1000;
    seda && seda.pintar(t * 3.2 + 8, .6, .5);
    if (!reduce && !fuera) {
      var avance = eio(lim((t - .42) / 1.68)), recoge = eio(lim((t - 2.2) / .52));
      var cab = avance + (fCierre - 1) * recoge * (avance >= 1 ? 1 : 0), cola = fCierre * recoge;
      if (!saltado) {
        capas.forEach(function (p) { trazo(p, cola, Math.max(cola, cab)); });
        var q = guia.getPointAtLength(L * lim(cab)); cabeza.setAttribute('cx', q.x); cabeza.setAttribute('cy', q.y);
        cabeza.style.opacity = t > .45 ? 1 : 0;
      }
      ramas.forEach(function (r, i) {
        r.s = MODOS[r.modo](lim((t - r.ini) / r.dur));
        if (r.encendida < 0 && avance >= r.f && t > .45) { r.encendida = t; nodos[i].classList.add('is-on'); }
        trazo(r.gris, 0, r.s);
        var luzK = r.encendida < 0 ? 0 : eio(lim((t - r.encendida) / .55));
        trazo(r.vivo, 1 - luzK, 1);
      });
      if (t > 2.2) el.classList.add('is-recoge');
      if (recoge >= 1 && !saltado) saltar();
    }
    var listo = cargada && (!H.classList.contains('adp-on') || window.__entradaLista);
    if (!fuera) {
      var meta = Math.min(listo ? 100 : 92, t / MINIMO * 100);
      visto += (meta - visto) * .16; num.textContent = Math.round(visto);
      if ((t >= MINIMO && listo) || t >= MAXIMO) salir();
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  /* el hilo se recoge en un punto que salta a cerrar el nombre */
  function saltar() {
    saltado = true;
    var base = el.getBoundingClientRect(), a = cabeza.getBoundingClientRect();
    capas.forEach(function (p) { p.style.visibility = 'hidden'; }); cabeza.style.opacity = 0;
    letras.forEach(function (g, i) { g.animate([{ transform: 'translateY(170px)' }, { transform: 'translateY(0px)' }], { duration: 760, delay: 90 + i * 70, easing: 'cubic-bezier(.16,.84,.2,1)', fill: 'forwards' }); });
    var b = punto.getBoundingClientRect(), x0 = a.left + a.width / 2 - base.left, y0 = a.top + a.height / 2 - base.top, x1 = b.left + b.width / 2 - base.left, y1 = b.top + b.height / 2 - base.top;
    viaje.style.width = viaje.style.height = b.width + 'px';
    var pasos = [];
    for (var i = 0; i <= 14; i++) {
      var k = i / 14, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * Math.min(90, base.height * .12);
      pasos.push({ opacity: 1, transform: 'translate(' + (x - b.width / 2) + 'px,' + (y - b.width / 2) + 'px) scale(' + (a.width / b.width + (1 - a.width / b.width) * k) + ')' });
    }
    viaje.animate(pasos, { duration: 640, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).onfinish = function () { punto.classList.add('is-on'); viaje.style.display = 'none'; el.classList.add('is-nombre'); };
  }

  function salir() {
    if (fuera) return; fuera = true; num.textContent = '100';
    try { sessionStorage.setItem('amurek-pre', '1'); } catch (e) {}
    punto.classList.add('is-on'); viaje.style.display = 'none'; el.classList.add('is-recoge', 'is-nombre');
    capas.forEach(function (p) { p.style.visibility = 'hidden'; }); cabeza.style.opacity = 0;
    letras.forEach(function (g) { g.style.transform = 'translateY(0px)'; });
    var marca = H.classList.contains('adp-on') && document.querySelector('#portal .en__marca');
    el.classList.add('is-out'); H.classList.remove('pre-on'); H.classList.add('pre-done');
    document.dispatchEvent(new CustomEvent('carga:salida'));
    if (marca && !reduce) {
      el.classList.add('is-puente');
      var de = wm.getBoundingClientRect(), a = marca.getBoundingClientRect();
      wm.style.transformOrigin = '0 0';
      wm.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(' + (a.left - de.left) + 'px,' + (a.top - de.top) + 'px) scale(' + a.width / de.width + ')' }], { duration: 1000, easing: 'cubic-bezier(.72,0,.18,1)', fill: 'forwards' });
      setTimeout(fin, 1060);
    } else { el.classList.add('is-telon'); setTimeout(fin, 950); }
  }
  function fin() { vivo = false; removeEventListener('resize', medir); document.dispatchEvent(new CustomEvent('carga:fin')); seda && seda.soltar(); el.remove(); }
})();
