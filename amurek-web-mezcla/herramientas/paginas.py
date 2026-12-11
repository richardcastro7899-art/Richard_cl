# AMUREK · arma las páginas interiores (servicios, proyectos, nosotros y contacto) con las piezas comunes del index:
# la cabecera, el menú, el pie, el aviso de cookies y los visores. Ronda 18.
# Uso, desde la carpeta amurek-web-mezcla:  python3 -I herramientas/paginas.py .
# Si cambias el menú o el pie del index, vuelve a correrlo para que las cuatro páginas queden iguales.
import re, json, html, sys
RAIZ = sys.argv[1]
idx = open(f'{RAIZ}/index.html', encoding='utf-8').read()

def entre(a, b, s=idx):
    i = s.index(a); j = s.index(b, i) + len(b); return s[i:j]

head = entre('<!doctype html>', '</head>')
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', head, flags=re.S)
head = head.replace('if("inicio"==="inicio")d.classList.add("nav-morph")', '')
head = re.sub(r'(<link rel="stylesheet" href="assets/mezcla/mezcla.css\?v=\d+">)', r'\1\n<link rel="stylesheet" href="assets/paginas/paginas.css?v=1">', head)
assert 'paginas.css' in head and 'ld+json' not in head and 'nav-morph' not in head
defs = entre('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>', '</defs></svg>')
duo = entre('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="ad-duo"', '<a class="skip" href="#main">Saltar al contenido</a>')
nav = entre('<header class="nav" id="nav">', '</header>')
menu = idx[idx.index('<div class="menu" id="menu" aria-hidden="true">'):idx.index('<main id="main">')].strip()
pie = idx[idx.index('<footer class="foot7" id="foot">'):idx.index('</dialog>', idx.index('<dialog class="viewer"')) + len('</dialog>')]
assert pie.count('<dialog') == 3, pie.count('<dialog')

def pagina(slug, titulo, desc, cuerpo):
    h = head
    h = re.sub(r'<title>.*?</title>', f'<title>{titulo}</title>', h)
    for k in ('og:title', 'twitter:title'):
        h = re.sub(rf'(<meta (?:property|name)="{k}" content=")[^"]*', lambda m: m.group(1) + titulo, h)
    for k in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        h = re.sub(rf'(<meta {k} content=")[^"]*', lambda m: m.group(1) + desc, h)
    h = h.replace('<meta property="og:url" content="https://amurek.com/">', f'<meta property="og:url" content="https://amurek.com/{slug}.html">')
    h = h.replace('<link rel="canonical" href="https://amurek.com/">', f'<link rel="canonical" href="https://amurek.com/{slug}.html">')
    n = nav.replace(' aria-current="page"', '').replace(f'href="{slug}.html">', f'href="{slug}.html" aria-current="page">', 1)
    m = menu.replace(f'href="{slug}.html" data-page-link', f'href="{slug}.html" aria-current="page" data-page-link')
    out = (h + f'\n<body data-page="{slug}">\n' + defs + '\n' + duo + '\n' + n + '\n' + m + '\n' + cuerpo.strip() + '\n' + pie +
           '\n<script src="main.js" defer></script>\n<script type="module" src="assets/ad/ad.js?v=50"></script>\n'
           '<script type="module" src="assets/paginas/paginas.js?v=1"></script>\n</body>\n</html>\n')
    open(f'{RAIZ}/{slug}.html', 'w', encoding='utf-8').write(out)
    print(slug, len(out))

def esc(s): return html.escape(s, quote=True)

# ---------------- SERVICIOS ----------------
SV = [
  dict(id='branding', n='Branding', v='Branding', cot='Cotizar branding',
       p='Construimos marcas con una idea clara: identidad, voz y sistema visual que se reconocen y se recuerdan.',
       tags=['Estrategia de marca', 'Naming', 'Logotipo', 'Manual de marca', 'Papelería'],
       m='<img src="assets/ref/n-cards.webp" alt="" loading="lazy" decoding="async">',
       inc=['Diagnóstico y estrategia de marca', 'Naming y mensaje', 'Logotipo y sistema visual', 'Paleta, tipografía y estilo', 'Manual de marca y papelería'],
       rec=['Archivos de marca en vector', 'Versiones a color, negativo y monocromo', 'Manual de uso', 'Mockups de presentación'],
       ideal='Marcas nuevas o que crecieron y ya no se ven como lo que son.'),
  dict(id='audiovisual', n='Producción audiovisual', v='Producción audiovisual', cot='Cotizar audiovisual',
       p='Producimos video, fotografía y animación para que tu marca se vea, se escuche y se sienta.',
       tags=['Spots', 'Reels', 'Fotografía', 'Motion graphics', 'Animación de logo'],
       m='<video muted loop playsinline preload="none" data-autoplay poster="assets/ref/trailer-a.webp" aria-hidden="true"><source src="assets/ref/trailer-a.webm#t=3" type="video/webm"><source src="assets/ref/trailer-a.mp4#t=3" type="video/mp4"></video>',
       inc=['Guion y preproducción', 'Rodaje de video y fotografía', 'Edición, color y sonido', 'Motion graphics y animación', 'Versiones para redes'],
       rec=['Videos en horizontal y vertical', 'Cortes para reels y stories', 'Fotografías editadas', 'Archivos del proyecto'],
       ideal='Lanzamientos, campañas y marcas que necesitan contenido con producción.'),
  dict(id='redes', n='Redes y contenido', v='Redes y contenido', cot='Cotizar redes',
       p='Cuidamos tu marca en el día a día: contenido, diseño y comunidad con una misma voz.',
       tags=['Estrategia de contenido', 'Línea gráfica', 'Calendario', 'Community management', 'Reportes'],
       m='<img src="assets/ref/knit.webp" alt="" loading="lazy" decoding="async">',
       inc=['Estrategia y pilares de contenido', 'Línea gráfica y plantillas', 'Calendario y publicaciones', 'Gestión de comunidad', 'Reporte mensual'],
       rec=['Posts, carruseles y reels del mes', 'Kit de plantillas editables', 'Calendario aprobado', 'Reporte de resultados'],
       ideal='Marcas que quieren estar presentes sin improvisar.'),
  dict(id='marketing', n='Marketing digital', v='Marketing digital', cot='Cotizar marketing',
       p='Diseñamos campañas que conectan con tu público y medimos lo que funciona para invertir mejor.',
       tags=['Meta Ads', 'Google Ads', 'Embudos', 'Landing pages', 'Analítica'],
       m='<img src="assets/ref/n-poster.webp" alt="" loading="lazy" decoding="async">',
       inc=['Plan de campaña y público', 'Creatividades para anuncios', 'Pauta en Meta y Google', 'Embudos y landing pages', 'Medición y optimización'],
       rec=['Plan de medios', 'Piezas para anuncios', 'Campañas configuradas', 'Informe con aprendizajes'],
       ideal='Negocios que quieren vender más con una inversión clara.'),
  dict(id='web', n='Web y software', v='Web y software', cot='Cotizar web y software',
       p='Diseñamos y desarrollamos sitios, tiendas y software a la medida: rápidos, claros y fáciles de usar.',
       tags=['Sitios web', 'E-commerce', 'Apps web', 'Automatización', 'Integraciones'],
       m='<img src="assets/ref/n-laptop.webp" alt="" loading="lazy" decoding="async">',
       inc=['Arquitectura y experiencia de usuario', 'Diseño de interfaz', 'Desarrollo web y e-commerce', 'Software y apps web a medida', 'Integraciones y automatización'],
       rec=['Sitio o app publicada', 'Código y documentación', 'Capacitación para editar', 'Soporte de lanzamiento'],
       ideal='Marcas que necesitan una herramienta digital que trabaje por ellas.'),
]
from urllib.parse import quote
li = lambda xs: ''.join(f'<li>{esc(x)}</li>' for x in xs)
arts = ''
for s in SV:
    arts += f'''      <article class="pg-s" id="{s['id']}" data-nombre="{esc(s['n'])}" aria-labelledby="s-{s['id']}">
        <h2 class="pg-s__t" id="s-{s['id']}">{esc(s['n'])}<i class="ad-dot">.</i></h2>
        <p class="pg-s__p">{esc(s['p'])}</p>
        <ul class="pg-s__tags" aria-label="Algunos trabajos">{li(s['tags'])}</ul>
        <figure class="pg-s__m mz-duo">{s['m']}</figure>
        <div class="pg-s__cols"><div><p class="mz-k">Qué incluye</p><ul>{li(s['inc'])}</ul></div><div><p class="mz-k">Qué recibes</p><ul>{li(s['rec'])}</ul></div></div>
        <p class="pg-s__ideal"><span class="mz-k">Ideal para</span>{esc(s['ideal'])}</p>
        <div class="pg-s__act"><a class="btn btn--light" href="contacto.html?servicio={quote(s['v'])}#form"><span>{esc(s['cot'])}</span><i class="dot"></i></a></div>
      </article>
'''
idxl = ''.join(f'<li><a href="#{s["id"]}">{esc(s["n"])}</a></li>' for s in SV)
pagina('servicios', 'Servicios · AMUREK',
  'Branding, producción audiovisual, redes y contenido, marketing digital y web y software. Cinco servicios, una sola idea: contrata uno solo o arma el equipo completo.',
f'''<main id="main" class="pg">
<section class="pg-svc pg-tinta pg-in" id="top" aria-labelledby="pg-t">
  <div class="pg-svc__in">
    <div class="pg-svc__col">
      <header class="pg-svc__cab">
        <p class="mz-k">Servicios</p>
        <h1 class="h1 rv pg-h" id="pg-t">Cinco servicios, una sola idea<i class="ad-dot">.</i></h1>
        <p class="pg-lead">Contrata uno solo o arma el equipo completo. Todo trabaja junto porque nace de la misma estrategia.</p>
        <nav aria-label="Servicios en esta página"><ul class="pg-svc__idx">{idxl}</ul></nav>
      </header>
{arts}    </div>
    <div class="pg-svc__esc" aria-hidden="true"><canvas class="pg-svc__cv"></canvas><p class="pg-svc__nom">Una sola idea</p></div>
  </div>
</section>
<section class="pg-dud pg-papel pg-in" aria-labelledby="pg-dud-t">
  <div class="pg-dud__in">
    <div class="pg-dud__tx" data-mz-rv>
      <p class="mz-k">Por dónde empezar</p>
      <h2 class="h1 rv pg-h2" id="pg-dud-t">Te ayudamos a elegir<i class="ad-dot">.</i></h2>
      <p class="pg-lead">Agenda una reunión y conversamos sobre tu proyecto. Puedes empezar con un solo servicio y sumar el resto cuando lo necesites.</p>
    </div>
    <div class="pg-dud__act" data-mz-rv style="--i:1"><a class="btn btn--dark" href="contacto.html"><span>Cotiza tu proyecto</span><i class="dot"></i></a><a class="mz-lnk" href="contacto.html?reunion=1#form">Agendar una reunión<i></i></a></div>
  </div>
</section>
</main>''')

# ---------------- PROYECTOS ----------------
PR = [
  ('branding', 'Ver galería', 'assets/ref/w-golden.webp', dict(t='Nómada', sub='Identidad y papelería', s='Branding', kind='gallery', items=['assets/ref/w-golden.webp', 'assets/ref/n-cards.webp', 'assets/ref/s20.webp', 'assets/ref/n-bag.webp'])),
  ('audiovisual', 'Ver video', 'assets/ref/trailer-a.webp', dict(t='Aurora', sub='Spot de lanzamiento', s='Audiovisual', kind='video', video='assets/ref/trailer-a.mp4', poster='assets/ref/trailer-a.webp')),
  ('redes', 'Ver galería', 'assets/ref/w-wild.webp', dict(t='Silvestre', sub='Línea gráfica para redes', s='Redes', kind='gallery', items=['assets/ref/w-wild.webp', 'assets/ref/w-dsadas.webp', 'assets/ref/n-ice.webp', 'assets/ref/n-sport.webp'])),
  ('marketing', 'Ver galería', 'assets/ref/w-saddas.webp', dict(t='Carmín', sub='Campaña de producto', s='Marketing', kind='gallery', items=['assets/ref/w-saddas.webp', 'assets/ref/n-radio.webp', 'assets/ref/n-poster.webp'])),
  ('web', 'Ver sitio', 'assets/ref/n-laptop.webp', dict(t='Flora', sub='Sitio web y comercio', s='Web y software', kind='web', poster='assets/ref/n-laptop.webp', url='https://nordic-template-supply.webflow.io/', note='Sitio de referencia')),
  ('audiovisual', 'Ver video', 'assets/ref/showreel.webp', dict(t='Brisa', sub='Película de marca', s='Audiovisual', kind='video', video='assets/ref/showreel.mp4', poster='assets/ref/showreel.webp')),
]
cards = ''
for i, (cat, ver, img, d) in enumerate(PR):
    j = esc(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    cards += f'''    <li class="pg-c" data-cat="{cat}" data-mz-rv style="--i:{i % 2}"><button type="button" class="pg-c__b" data-project="{j}" aria-label="Abrir proyecto {esc(d['t'])}: {esc(d['s'])}, {esc(d['sub'].lower())}">
      <span class="pg-c__m mz-duo"><img src="{img}" alt="" loading="lazy" decoding="async"></span>
      <span class="pg-c__cap"><b>{esc(d['t'])}</b><span class="pg-c__s">{esc(d['s'])} · {esc(d['sub'])}</span><span class="mz-lnk pg-c__v" aria-hidden="true">{ver}<i></i></span></span>
    </button></li>
'''
fil = ''.join(f'<button type="button" data-pf="{k}" aria-pressed="{"true" if k == "todo" else "false"}">{t}</button>' for k, t in
  [('todo', 'Todo'), ('branding', 'Branding'), ('audiovisual', 'Audiovisual'), ('redes', 'Redes'), ('marketing', 'Marketing'), ('web', 'Web y software')])
pagina('proyectos', 'Proyectos · AMUREK',
  'Proyectos seleccionados de AMUREK: branding, audiovisual, redes y contenido, marketing y web. Cada proyecto empieza como una idea suelta.',
f'''<main id="main" class="pg">
<section class="pg-pro pg-papel pg-in" id="top" aria-labelledby="pg-t">
  <header class="pg-cab">
    <p class="mz-k">Proyectos</p>
    <h1 class="h1 rv pg-h" id="pg-t">Proyectos seleccionados<i class="ad-dot">.</i></h1>
    <p class="pg-lead">Cada proyecto empieza como una idea suelta. Aquí está lo que pasa cuando encuentra su forma.</p>
  </header>
  <div class="pg-pro__fil" role="group" aria-label="Filtrar por servicio">{fil}</div>
  <p class="pg-pro__vivo" aria-live="polite"></p>
  <ul class="pg-pro__grid" data-placeholder="proyectos de referencia">
{cards}  </ul>
</section>
<section class="pg-sig pg-tinta pg-in" aria-labelledby="pg-sig-t">
  <div class="pg-sig__in" data-mz-rv>
    <p class="mz-k">Próximo proyecto</p>
    <h2 class="pg-sig__t" id="pg-sig-t">Puede ser el tuyo<i class="ad-dot">.</i></h2>
    <p class="pg-lead">Cuéntanos qué quieres lograr y te respondemos con una propuesta clara.</p>
    <a class="btn btn--light" href="contacto.html"><span>Cotiza tu proyecto</span><i class="dot"></i></a>
  </div>
</section>
</main>''')

# ---------------- NOSOTROS ----------------
EQ = [('assets/team/richard.jpg', 'Retrato de Richard Castro', '50% 20%', 'Richard Castro', 'Director creativo'),
      ('assets/ref/woman-final.webp', '', '50% 25%', 'Nombre Apellido', 'Directora de estrategia'),
      ('assets/ref/n-elegant.webp', '', '50% 25%', 'Nombre Apellido', 'Director de arte'),
      ('assets/ref/puffer.webp', '', '50% 25%', 'Nombre Apellido', 'Líder de web y software')]
eq = ''.join(f'<li data-mz-rv style="--i:{i}"><figure class="mz-duo"><img src="{s}" alt="{a}" loading="lazy" decoding="async" style="object-position:{o}"></figure><b>{n}</b><span>{r}</span></li>\n    ' for i, (s, a, o, n, r) in enumerate(EQ))
GU = [('La idea primero', 'Antes de diseñar, entendemos qué quiere decir tu marca. La forma viene después.'),
      ('Coherencia en todo', 'Un solo sistema: de la tarjeta al video, de las redes a la web.'),
      ('Creatividad que se mide', 'Ideas con objetivos claros, para saber qué funciona y mejorar.'),
      ('Trato directo', 'Hablas con quien piensa y hace tu proyecto. Sin intermediarios.')]
gu = ''.join(f'<li data-mz-rv style="--i:{i % 2}"><h3>{t}</h3><p>{p}</p></li>\n    ' for i, (t, p) in enumerate(GU))
pagina('nosotros', 'Nosotros · AMUREK',
  'AMUREK es una agencia creativa en Ecuador. Un equipo pequeño a propósito: hablas con quien piensa y hace tu proyecto.',
f'''<main id="main" class="pg">
<section class="pg-nos pg-tinta" id="top" aria-labelledby="pg-t">
  <canvas class="pg-nos__cv" aria-hidden="true"></canvas>
  <div class="pg-nos__cab pg-in">
    <p class="mz-k">Nosotros</p>
    <h1 class="h1 rv pg-h" id="pg-t">Nuestro estudio<i class="ad-dot">.</i></h1>
    <p class="pg-lead">Un equipo pequeño a propósito: hablas con quien piensa y hace tu proyecto.</p>
  </div>
  <p class="pg-nos__pie" aria-hidden="true">Cuatro personas, una sola visión</p>
</section>
<section class="pg-qs pg-papel pg-in" id="estudio" aria-labelledby="pg-qs-t">
  <div class="pg-qs__in">
    <p class="mz-k" id="pg-qs-t">Quiénes somos</p>
    <p class="pg-qs__t" data-mz-rv>AMUREK nació para que las marcas no tengan que coordinar a cinco proveedores distintos. <em>Pensamos tu marca una sola vez y la hacemos viva en todas partes: en el logotipo, en el video, en las redes, en las campañas y en la web.</em></p>
    <ul class="pg-qs__d" data-mz-rv style="--i:1">
      <li><span class="mz-k">Qué somos</span>Agencia creativa</li>
      <li><span class="mz-k">Dónde</span>Ecuador</li>
      <li><span class="mz-k">Qué hacemos</span>Cinco servicios, un solo equipo</li>
    </ul>
  </div>
</section>
<section class="pg-gu pg-tinta pg-in" id="valores" aria-labelledby="pg-gu-t">
  <header class="pg-cab"><p class="mz-k">Lo que nos guía</p><h2 class="h1 rv pg-h2" id="pg-gu-t">Cuatro ideas que guían todo lo que hacemos<i class="ad-dot">.</i></h2><p class="pg-lead">Son la forma en que decidimos qué hacer, y qué no, en cada proyecto.</p></header>
  <ul class="pg-gu__l">
    {gu}</ul>
</section>
<section class="pg-eq pg-papel pg-in" id="equipo" aria-labelledby="pg-eq-t" data-placeholder="equipo: salvo Richard Castro, personas de referencia">
  <header class="pg-cab"><p class="mz-k">Equipo</p><h2 class="h1 rv pg-h2" id="pg-eq-t">Quién hace tu proyecto<i class="ad-dot">.</i></h2><p class="pg-lead">Cada decisión se toma entre las cuatro personas que dirigen AMUREK, con el mismo peso.</p></header>
  <ul class="pg-eq__l">
    {eq}</ul>
  <div class="pg-eq__fin" data-mz-rv><p>Hablas directamente con quien hace tu proyecto.</p><a class="btn btn--dark" href="contacto.html"><span>Cotiza tu proyecto</span><i class="dot"></i></a></div>
</section>
</main>''')

# ---------------- CONTACTO ----------------
OP = [('Branding', 'Branding', 'Identidad, voz y sistema visual'), ('Producción audiovisual', 'Producción audiovisual', 'Video, foto y animación'),
      ('Redes y contenido', 'Redes y contenido', 'Contenido y comunidad'), ('Marketing digital', 'Marketing digital', 'Campañas que se miden'),
      ('Web y software', 'Web y software', 'Sitios, tiendas y apps')]
ops = ''.join(f'<label class="pg-op"><input type="checkbox" name="serv" value="{v}"><span class="pg-op__t">{t}</span><span class="pg-op__d">{d}</span><i aria-hidden="true"></i></label>\n          ' for v, t, d in OP)
FQ = [('¿Cuánto cuesta un proyecto?', 'Cada proyecto se cotiza según su alcance. Cuéntanos qué necesitas y te enviamos una propuesta clara, con lo que incluye cada etapa.'),
      ('¿Puedo contratar solo un servicio?', 'Sí. Puedes empezar con una marca, un video, una campaña o una web, y sumar el resto cuando lo necesites.'),
      ('¿Trabajan por proyecto o de forma mensual?', 'De las dos formas: por proyecto para algo puntual, o con un plan mensual para redes, contenido y campañas.')]
fq = ''.join(f'<div data-mz-rv style="--i:{i}"><dt>{q}</dt><dd>{a}</dd></div>\n    ' for i, (q, a) in enumerate(FQ))
pagina('contacto', 'Contacto · AMUREK',
  'Cuéntanos tu idea y te respondemos en un día hábil con una propuesta clara. AMUREK, agencia creativa en Ecuador.',
f'''<main id="main" class="pg">
<section class="pg-con" id="top" aria-labelledby="pg-t">
  <div class="pg-con__in">
    <div class="pg-con__pan pg-tinta">
      <div class="pg-con__fij">
        <div class="pg-con__top">
          <p class="mz-k">Contacto</p>
          <h1 class="h1 rv pg-h" id="pg-t">Cuéntanos tu idea<i class="ad-dot">.</i></h1>
          <p class="pg-lead">Dinos qué quieres lograr y te respondemos con una propuesta clara.</p>
        </div>
        <div class="pg-con__voz" aria-hidden="true"><canvas class="pg-con__cv"></canvas></div>
        <ul class="pg-con__prom"><li>Respuesta en un día hábil</li><li>Propuesta clara antes de empezar</li><li>Hablas con quien hace tu proyecto</li></ul>
        <ul class="pg-con__dat">
          <li><span class="mz-k">Correo</span><a href="contacto.html" data-mail>—</a></li>
          <li data-wa-row hidden><span class="mz-k">WhatsApp</span><a href="#" data-wa="num">—</a></li>
          <li><span class="mz-k">Dónde</span><span>Ecuador</span></li>
        </ul>
      </div>
    </div>
    <div class="pg-con__form pg-papel">
      <ul class="pg-pasos" aria-hidden="true"><li data-paso="0" class="is-on">Tu idea</li><li data-paso="1">Detalles</li><li data-paso="2">Contacto</li></ul>
      <form class="pg-f" id="form" novalidate>
        <fieldset class="pg-f__b" data-bloque="0">
          <legend class="pg-f__l">¿Qué quieres crear?</legend>
          <p class="pg-f__h">Elige uno o varios. Si todavía no lo sabes, cuéntanos tu idea y lo vemos juntos.</p>
          <div class="pg-f__ops">
          {ops}</div>
        </fieldset>
        <fieldset class="pg-f__b" data-bloque="1">
          <legend class="pg-f__l">Cuéntanos más</legend>
          <div class="field"><label for="f-mensaje">Tu idea</label><textarea id="f-mensaje" name="mensaje" rows="4" placeholder="Qué quieres lograr, para cuándo y lo que nos ayude a entenderte."></textarea></div>
          <div class="field"><label for="f-empresa">Marca o negocio <small>(opcional)</small></label><input id="f-empresa" name="empresa" autocomplete="organization" placeholder="¿Cómo se llama?"></div>
        </fieldset>
        <fieldset class="pg-f__b" data-bloque="2">
          <legend class="pg-f__l">¿Cómo te contactamos?</legend>
          <div class="pg-f__par">
            <div class="field"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
            <div class="field"><label for="f-correo">Correo</label><input id="f-correo" name="correo" type="email" autocomplete="email" required><span class="err" aria-live="polite"></span></div>
          </div>
        </fieldset>
        <div class="form__foot"><button class="btn btn--dark" type="submit"><span>Enviar mi idea</span><i class="dot"></i></button><p class="form__ok" id="formOk" role="status" hidden></p><p class="pg-f__nota">Respondemos en un día hábil y no compartimos tus datos.</p></div>
      </form>
    </div>
  </div>
</section>
<section class="pg-faq pg-papel pg-in" id="preguntas" aria-labelledby="pg-faq-t">
  <header class="pg-cab"><p class="mz-k">Antes de escribirnos</p><h2 class="h1 rv pg-h2" id="pg-faq-t">Lo que suelen preguntarnos<i class="ad-dot">.</i></h2></header>
  <dl class="pg-faq__l">
    {fq}</dl>
</section>
</main>''')
