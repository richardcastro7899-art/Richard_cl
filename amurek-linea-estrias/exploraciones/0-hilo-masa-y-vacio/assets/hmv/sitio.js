/* Funciones del sitio que ya existían en amurek.com, reescritas sin dependencias: menú, privacidad,
   correo, WhatsApp, redes, formulario corto, visores de video, foto y proyecto. */
const AJUSTES = {
  correo: 'hola@amurek.com', whatsapp: '593983776066',
  redes: [['Instagram', 'https://www.instagram.com/amurek.estudio'], ['TikTok', 'https://www.tiktok.com/@amurek.estudio'], ['LinkedIn', 'https://www.linkedin.com/company/amurek-estudio'], ['Behance', 'https://www.behance.net/amurekestudio']]
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function contacto() {
  $$('[data-mail]').forEach((a) => { a.textContent = AJUSTES.correo; a.href = `mailto:${AJUSTES.correo}`; });
  $$('[data-wa-row]').forEach((e) => (e.hidden = false));
  $$('[data-wa]').forEach((a) => { a.href = `https://wa.me/${AJUSTES.whatsapp}?text=${encodeURIComponent('Hola AMUREK, tengo una idea que quiero darle forma.')}`; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-redes]').forEach((ul) => (ul.innerHTML = AJUSTES.redes.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')));
  $$('[data-anio]').forEach((e) => (e.textContent = new Date().getFullYear()));
  $$('[data-rapido]').forEach((f) => f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const campo = f.elements.correo, valor = campo.value.trim(), nota = $('.pie__nota', f);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) {
      nota.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; nota.classList.add('error');
      campo.setAttribute('aria-invalid', 'true'); campo.focus(); return;
    }
    location.href = `contacto.html?correo=${encodeURIComponent(valor)}#form`;
  }));
}

function menu() {
  const boton = $('#menuBoton'), hoja = $('#menu');
  const abrir = (si) => {
    boton.setAttribute('aria-expanded', String(si)); boton.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
    hoja.hidden = !si; document.documentElement.classList.toggle('menu-abierto', si);
    $('#main').inert = si; $('#pie').inert = si;
    if (si) $('a', hoja).focus();
  };
  boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));
  $$('a', hoja).forEach((a) => a.addEventListener('click', () => abrir(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !hoja.hidden) { abrir(false); boton.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 960 && !hoja.hidden) abrir(false); });
}

/* Mismo almacenamiento que las páginas internas: la elección se comparte */
export function privacidad() {
  const caja = $('#ck'), prefs = $('#ckPrefs'), cfg = $('[data-ck="cfg"]', caja), llave = 'amurek-consent';
  const leer = () => { try { const p = JSON.parse(localStorage.getItem(llave) || 'null'); return p && p.v === 1 ? p : null; } catch { return null; } };
  const avisar = (p) => { window.amurekConsent = p; document.documentElement.dataset.consent = [p.analytics && 'analytics', p.marketing && 'marketing'].filter(Boolean).join(' ') || 'necessary'; dispatchEvent(new CustomEvent('amurek:consent', { detail: p })); };
  const modo = (abierto) => { prefs.hidden = !abierto; cfg.setAttribute('aria-expanded', String(abierto)); cfg.textContent = abierto ? 'Guardar selección' : 'Configurar'; cfg.dataset.ck = abierto ? 'save' : 'cfg'; };
  const abrir = (conPrefs) => { const g = leer(); prefs.analytics.checked = !!g?.analytics; prefs.marketing.checked = !!g?.marketing; modo(conPrefs); caja.hidden = false; if (conPrefs) prefs.analytics.focus({ preventScroll: true }); };
  const guardar = (analytics, marketing) => { const p = { v: 1, analytics, marketing, t: new Date().toISOString() }; try { localStorage.setItem(llave, JSON.stringify(p)); } catch { /* sin almacenamiento */ } avisar(p); caja.hidden = true; };
  caja.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ck]')?.dataset.ck;
    if (a === 'all') guardar(true, true); else if (a === 'none') guardar(false, false); else if (a === 'cfg') { modo(true); prefs.analytics.focus({ preventScroll: true }); } else if (a === 'save') guardar(prefs.analytics.checked, prefs.marketing.checked);
  });
  prefs.addEventListener('submit', (e) => e.preventDefault());
  $$('[data-consent-open]').forEach((b) => b.addEventListener('click', () => abrir(true)));
  const g = leer();
  if (g) avisar(g); else if (!/[?&]still/.test(location.search)) setTimeout(() => abrir(false), 2200);
}

function visores() {
  const reproductor = $('#player'), video = $('video', reproductor), foto = $('#lightbox'), visor = $('#viewer');
  const cerrarAlFondo = (d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });
  [reproductor, foto, visor].forEach(cerrarAlFondo);
  reproductor.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-reel]');
    if (r) { video.src = r.dataset.reel; reproductor.showModal(); video.play().catch(() => {}); return; }
    const l = e.target.closest('[data-lightbox]');
    if (l) { const i = $('img', foto); i.src = l.dataset.lightbox; i.alt = l.dataset.alt || ''; foto.showModal(); return; }
    const p = e.target.closest('[data-project]');
    if (p) { try { proyecto(JSON.parse(p.dataset.project)); } catch (err) { console.error(err); } }
  });
  const escena = $('.visor__escena', visor), cuenta = $('.visor__cuenta', visor), nav = $('.visor__nav', visor);
  let actual = null, i = 0;
  const mostrar = (k) => {
    i = (k + actual.items.length) % actual.items.length;
    escena.innerHTML = `<img src="${actual.items[i]}" alt="${actual.t}, imagen ${i + 1} de ${actual.items.length} (referencia)">`;
    cuenta.textContent = `${i + 1} de ${actual.items.length}`;
  };
  function proyecto(d) {
    actual = d;
    $('.visor__t', visor).textContent = d.t; $('.visor__s', visor).textContent = d.sub;
    nav.hidden = d.kind !== 'gallery';
    if (d.kind === 'gallery') mostrar(0);
    else if (d.kind === 'video') escena.innerHTML = `<video controls playsinline autoplay poster="${d.poster}" src="${d.video}"></video>`;
    else escena.innerHTML = `<figure><img src="${d.poster}" alt="${d.t}: vista del sitio de referencia"><a class="boton boton--menta" href="${d.url}" target="_blank" rel="noopener">Abrir sitio de referencia</a></figure>`;
    visor.showModal();
  }
  $('[data-ant]', visor).addEventListener('click', () => mostrar(i - 1));
  $('[data-sig]', visor).addEventListener('click', () => mostrar(i + 1));
  visor.addEventListener('keydown', (e) => { if (actual?.kind !== 'gallery') return; if (e.key === 'ArrowLeft') mostrar(i - 1); if (e.key === 'ArrowRight') mostrar(i + 1); });
  visor.addEventListener('close', () => (escena.innerHTML = ''));
}

/* Los videos silenciosos solo se reproducen mientras se ven */
function videos(reducido) {
  if (reducido) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.2 });
  $$('video[data-auto]').forEach((v) => io.observe(v));
}

export function iniciarSitio({ reducido }) { contacto(); menu(); visores(); videos(reducido); }
