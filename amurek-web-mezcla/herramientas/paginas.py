# AMUREK · arma las páginas interiores (servicios, proyectos, nosotros y contacto) con las piezas comunes del index:
# la cabecera, el menú, el pie, el aviso de cookies y los visores. Ronda 18; contenido ampliado en la ronda 19.
# Uso, desde la carpeta amurek-web-mezcla:  python3 -I herramientas/paginas.py .
# Si cambias el menú o el pie del index, vuelve a correrlo para que las cuatro páginas queden iguales.
#
# Ronda 19 (pedido del usuario: «siento las secciones muy vacías, falta información», que luzcan como el home):
# cada página suma secciones con contenido real del home y de los servicios (sin inventar clientes, cifras ni
# resultados) y termina con el cierre de la marca: el panel menta con la trama que baja a la tinta del footer, para
# que el último llamado no se confunda con el pie.
import re, json, html, sys
from urllib.parse import quote
RAIZ = sys.argv[1]
idx = open(f'{RAIZ}/index.html', encoding='utf-8').read()

def entre(a, b, s=idx):
    i = s.index(a); j = s.index(b, i) + len(b); return s[i:j]

head = entre('<!doctype html>', '</head>')
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', head, flags=re.S)
head = head.replace('if("inicio"==="inicio")d.classList.add("nav-morph")', '')
head = re.sub(r'(<link rel="stylesheet" href="assets/mezcla/mezcla.css\?v=\d+">)', r'\1\n<link rel="stylesheet" href="assets/paginas/paginas.css?v=3">', head)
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
           '<script type="module" src="assets/paginas/paginas.js?v=3"></script>\n</body>\n</html>\n')
    open(f'{RAIZ}/{slug}.html', 'w', encoding='utf-8').write(out)
    print(slug, len(out))

def esc(s): return html.escape(s, quote=True)
li = lambda xs: ''.join(f'<li>{esc(x)}</li>' for x in xs)

PROMESAS = '<ul class="cta3__list"><li><i aria-hidden="true"></i>Respuesta en un día hábil</li><li><i aria-hidden="true"></i>Propuesta clara antes de empezar</li><li><i aria-hidden="true"></i>Hablas con quien hace tu proyecto</li></ul>'

def cierre(k, t, p, act, extra=PROMESAS):
    """El cierre de la marca (el mismo del home): panel menta con la trama que baja a la tinta del footer."""
    return f'''<section class="pad cta3 pg-cierre" id="cta" aria-labelledby="cta-t">
  <div class="panel cta3__panel">
    <canvas class="mz-cta__gl" aria-hidden="true"></canvas>
    <div class="cta3__in">
      <p class="mz-k">{k}</p>
      <h2 class="h1 rv" id="cta-t">{t}<i class="ad-dot ad-cta-dot">.</i></h2>
      <p>{p}</p>
      <div class="cta3__act">{act}</div>
      {extra}
    </div>
  </div>
</section>'''

BOTON_COTIZA = '<a class="btn btn--light cta3__btn" href="contacto.html"><span>Cotiza tu proyecto</span><i class="dot"></i></a>'

def preguntas(lista, k, t, lead=''):
    qs = ''.join(f'<details class="pg-qa__i" data-mz-rv style="--i:{i % 3}"><summary>{esc(q)}<i aria-hidden="true"></i></summary><p>{esc(a)}</p></details>\n    ' for i, (q, a) in enumerate(lista))
    ld = f'<p class="pg-lead">{lead}</p>' if lead else ''
    return f'''<section class="pg-qa pg-papel pg-in" id="preguntas" aria-labelledby="pg-qa-t">
  <div class="pg-qa__in">
    <header class="pg-qa__cab"><p class="mz-k">{k}</p><h2 class="h1 rv pg-h2" id="pg-qa-t">{t}<i class="ad-dot">.</i></h2>{ld}</header>
    <div class="pg-qa__l">
    {qs}</div>
  </div>
</section>'''

# ---------------- SERVICIOS ----------------
# pasos: cómo se trabaja cada servicio (sale de lo que incluye); forma: por proyecto o mensual (de las preguntas del home)
SV = [
  dict(id='branding', n='Branding', v='Branding', cot='Cotizar branding', f='branding', fv='Ver proyectos de branding',
       p='Construimos marcas con una idea clara: identidad, voz y sistema visual que se reconocen y se recuerdan.',
       tags=['Estrategia de marca', 'Naming', 'Logotipo', 'Manual de marca', 'Papelería'],
       m='<img src="assets/ref/n-cards.webp" alt="" loading="lazy" decoding="async">',
       inc=['Diagnóstico y estrategia de marca', 'Naming y mensaje', 'Logotipo y sistema visual', 'Paleta, tipografía y estilo', 'Manual de marca y papelería'],
       rec=['Archivos de marca en vector', 'Versiones a color, negativo y monocromo', 'Manual de uso', 'Mockups de presentación'],
       pasos=[('Entendemos', 'tu negocio, tu público y lo que te hace distinto'), ('Creamos', 'la idea, el nombre y el sistema visual'), ('Aplicamos', 'la marca en tus piezas y te entregamos el manual')],
       forma='Por proyecto',
       ideal='Marcas nuevas o que crecieron y ya no se ven como lo que son.'),
  dict(id='audiovisual', n='Producción audiovisual', v='Producción audiovisual', cot='Cotizar audiovisual', f='audiovisual', fv='Ver proyectos audiovisuales',
       p='Producimos video, fotografía y animación para que tu marca se vea, se escuche y se sienta.',
       tags=['Spots', 'Reels', 'Fotografía', 'Motion graphics', 'Animación de logo'],
       m='<video muted loop playsinline preload="none" data-autoplay poster="assets/ref/trailer-a.webp" aria-hidden="true"><source src="assets/ref/trailer-a.webm#t=3" type="video/webm"><source src="assets/ref/trailer-a.mp4#t=3" type="video/mp4"></video>',
       inc=['Guion y preproducción', 'Rodaje de video y fotografía', 'Edición, color y sonido', 'Motion graphics y animación', 'Versiones para redes'],
       rec=['Videos en horizontal y vertical', 'Cortes para reels y stories', 'Fotografías editadas', 'Archivos del proyecto'],
       pasos=[('Escribimos', 'el guion y planeamos el rodaje'), ('Grabamos', 'video y fotografía'), ('Editamos', 'color, sonido y las versiones para cada red')],
       forma='Por proyecto o mensual',
       ideal='Lanzamientos, campañas y marcas que necesitan contenido con producción.'),
  dict(id='redes', n='Redes y contenido', v='Redes y contenido', cot='Cotizar redes', f='redes', fv='Ver proyectos de redes',
       p='Cuidamos tu marca en el día a día: contenido, diseño y comunidad con una misma voz.',
       tags=['Estrategia de contenido', 'Línea gráfica', 'Calendario', 'Community management', 'Reportes'],
       m='<img src="assets/ref/knit.webp" alt="" loading="lazy" decoding="async">',
       inc=['Estrategia y pilares de contenido', 'Línea gráfica y plantillas', 'Calendario y publicaciones', 'Gestión de comunidad', 'Reporte mensual'],
       rec=['Posts, carruseles y reels del mes', 'Kit de plantillas editables', 'Calendario aprobado', 'Reporte de resultados'],
       pasos=[('Definimos', 'los pilares y la línea gráfica'), ('Preparamos', 'el calendario y las piezas del mes'), ('Publicamos', 'respondemos a tu comunidad y medimos')],
       forma='Mensual',
       ideal='Marcas que quieren estar presentes sin improvisar.'),
  dict(id='marketing', n='Marketing digital', v='Marketing digital', cot='Cotizar marketing', f='marketing', fv='Ver proyectos de marketing',
       p='Diseñamos campañas que conectan con tu público y medimos lo que funciona para invertir mejor.',
       tags=['Meta Ads', 'Google Ads', 'Embudos', 'Landing pages', 'Analítica'],
       m='<img src="assets/ref/n-poster.webp" alt="" loading="lazy" decoding="async">',
       inc=['Plan de campaña y público', 'Creatividades para anuncios', 'Pauta en Meta y Google', 'Embudos y landing pages', 'Medición y optimización'],
       rec=['Plan de medios', 'Piezas para anuncios', 'Campañas configuradas', 'Informe con aprendizajes'],
       pasos=[('Planeamos', 'a quién le hablamos, con qué mensaje y dónde'), ('Lanzamos', 'las creatividades y la pauta'), ('Medimos', 'y movemos la inversión a lo que funciona')],
       forma='Por proyecto o mensual',
       ideal='Negocios que quieren vender más con una inversión clara.'),
  dict(id='web', n='Web y software', v='Web y software', cot='Cotizar web y software', f='web', fv='Ver proyectos web',
       p='Diseñamos y desarrollamos sitios, tiendas y software a la medida: rápidos, claros y fáciles de usar.',
       tags=['Sitios web', 'E-commerce', 'Apps web', 'Automatización', 'Integraciones'],
       m='<img src="assets/ref/n-laptop.webp" alt="" loading="lazy" decoding="async">',
       inc=['Arquitectura y experiencia de usuario', 'Diseño de interfaz', 'Desarrollo web y e-commerce', 'Software y apps web a medida', 'Integraciones y automatización'],
       rec=['Sitio o app publicada', 'Código y documentación', 'Capacitación para editar', 'Soporte de lanzamiento'],
       pasos=[('Ordenamos', 'el contenido y el recorrido de quien te visita'), ('Diseñamos', 'y desarrollamos, con avances que puedes probar'), ('Publicamos', 'y te enseñamos a editarlo')],
       forma='Por proyecto',
       ideal='Marcas que necesitan una herramienta digital que trabaje por ellas.'),
]
arts = ''
for s in SV:
    pasos = ''.join(f'<li><b>{esc(a)}</b> {esc(b)}</li>' for a, b in s['pasos'])
    arts += f'''      <article class="pg-s" id="{s['id']}" data-nombre="{esc(s['n'])}" aria-labelledby="s-{s['id']}">
        <h2 class="pg-s__t" id="s-{s['id']}">{esc(s['n'])}<i class="ad-dot">.</i></h2>
        <p class="pg-s__p">{esc(s['p'])}</p>
        <ul class="pg-s__tags" aria-label="Algunos trabajos">{li(s['tags'])}</ul>
        <figure class="pg-s__m mz-duo">{s['m']}</figure>
        <div class="pg-s__como"><p class="mz-k">Cómo lo trabajamos</p><ol class="pg-s__pasos">{pasos}</ol></div>
        <div class="pg-s__cols"><div><p class="mz-k">Qué incluye</p><ul>{li(s['inc'])}</ul></div><div><p class="mz-k">Qué recibes</p><ul>{li(s['rec'])}</ul></div></div>
        <dl class="pg-s__ideal"><div><dt class="mz-k">Ideal para</dt><dd>{esc(s['ideal'])}</dd></div><div><dt class="mz-k">Cómo se contrata</dt><dd>{esc(s['forma'])}</dd></div></dl>
        <div class="pg-s__act"><a class="btn btn--light" href="contacto.html?servicio={quote(s['v'])}#form"><span>{esc(s['cot'])}</span><i class="dot"></i></a><a class="mz-lnk" href="proyectos.html?f={s['f']}#trabajos">{esc(s['fv'])}<i></i></a></div>
      </article>
'''
idxl = ''.join(f'<li><a href="#{s["id"]}">{esc(s["n"])}</a></li>' for s in SV)

# la cinta: todo lo que hacemos, en una sola línea que avanza
cinta = [t for s in SV for t in s['tags']]
cinta_html = ''.join(f'<li>{esc(t)}</li>' for t in cinta)

# por objetivo: los servicios que conviene juntar (las combinaciones salen de lo que hace cada servicio)
OB = [('Lanzar una marca', 'De una idea a una marca lista para presentarse.', ['branding', 'web', 'redes'], 'Quiero lanzar una marca.'),
      ('Lanzar un producto o una campaña', 'Una idea que se ve, se cuenta y se mide.', ['audiovisual', 'marketing', 'redes'], 'Quiero lanzar un producto o una campaña.'),
      ('Crecer en redes', 'Presencia constante, con una misma voz y contenido con producción.', ['redes', 'audiovisual'], 'Quiero crecer en redes.'),
      ('Vender en línea', 'Una tienda clara y las campañas que le traen visitas.', ['web', 'marketing'], 'Quiero vender en línea.'),
      ('Renovar tu imagen', 'Para marcas que ya existen y necesitan ponerse al día.', ['branding', 'audiovisual', 'web'], 'Quiero renovar la imagen de mi marca.')]
por = {s['id']: s for s in SV}
ob = ''
for i, (t, d, ids, msg) in enumerate(OB):
    chips = ''.join(f'<li><a href="#{k}">{esc(por[k]["n"])}</a></li>' for k in ids)
    q = quote(','.join(por[k]['v'] for k in ids))
    ob += f'''    <li class="pg-ob__f" data-mz-rv style="--i:{i % 2}">
      <div class="pg-ob__t"><h3>{esc(t)}</h3><p>{esc(d)}</p></div>
      <ul class="pg-ob__s" aria-label="Servicios que se juntan">{chips}</ul>
      <a class="mz-lnk pg-ob__a" href="contacto.html?servicio={q}&amp;objetivo={quote(msg)}#form">Cotizar esto<i></i></a>
    </li>
'''

FQ_SV = [('¿Con qué tipo de negocios trabajan?', 'Con emprendimientos, pymes y marcas en crecimiento que quieren verse profesionales y coherentes. Si tienes una idea, empezamos por ahí.'),
         ('¿Cómo sé qué servicio necesito?', 'No hace falta saberlo antes de escribirnos. En la primera conversación vemos qué quieres lograr y te recomendamos por dónde empezar.'),
         ('¿Puedo contratar solo un servicio?', 'Sí. Puedes empezar con una marca, un video, una campaña o una web, y sumar el resto cuando lo necesites.'),
         ('¿Cuánto cuesta un proyecto?', 'Cada proyecto se cotiza según su alcance. Cuéntanos qué necesitas y te enviamos una propuesta clara, con lo que incluye cada etapa.')]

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
        <dl class="pg-svc__dat">
          <div><dt class="mz-k">Para quién</dt><dd>Emprendimientos, pymes y marcas en crecimiento</dd></div>
          <div><dt class="mz-k">Cómo</dt><dd>Por proyecto o con un plan mensual</dd></div>
          <div><dt class="mz-k">Dónde</dt><dd>Ecuador</dd></div>
        </dl>
      </header>
{arts}    </div>
    <div class="pg-svc__esc" aria-hidden="true"><canvas class="pg-svc__cv"></canvas><p class="pg-svc__nom">Una sola idea</p></div>
  </div>
</section>
<div class="pg-cinta" aria-hidden="true"><div class="pg-cinta__v"><ul>{cinta_html}</ul><ul>{cinta_html}</ul></div></div>
<section class="pg-ob pg-papel pg-in" id="objetivos" aria-labelledby="pg-ob-t">
  <header class="pg-cab"><p class="mz-k">Según tu objetivo</p><h2 class="h1 rv pg-h2" id="pg-ob-t">Arma el equipo que necesitas<i class="ad-dot">.</i></h2><p class="pg-lead">Los servicios se combinan. Estas son algunas formas de juntarlos según lo que quieres lograr.</p></header>
  <ul class="pg-ob__l">
{ob}  </ul>
</section>
<section class="pg-fo pg-tinta pg-in" id="formas" aria-labelledby="pg-fo-t">
  <header class="pg-cab"><p class="mz-k">Formas de trabajar</p><h2 class="h1 rv pg-h2" id="pg-fo-t">Por proyecto o todos los meses<i class="ad-dot">.</i></h2><p class="pg-lead">Elige según lo que necesitas hoy. Puedes empezar con un proyecto y pasar a un plan mensual después.</p></header>
  <div class="pg-fo__l">
    <article class="pg-fo__c" data-mz-rv><h3>Por proyecto</h3><p>Para algo puntual: una marca, un video, una web o una campaña.</p><ul><li>Alcance y fechas definidos desde el inicio</li><li>Entregas por etapas, con tus comentarios</li><li>Todo listo para usar al final</li></ul><a class="mz-lnk" href="contacto.html?reunion=Por%20proyecto#form">Hablar de un proyecto<i></i></a></article>
    <article class="pg-fo__c" data-mz-rv style="--i:1"><h3>Mensual</h3><p>Para estar presente todo el año: redes, contenido y campañas.</p><ul><li>Contenido y diseño cada mes</li><li>Campañas con medición</li><li>Reunión de estrategia y reporte mensual</li></ul><a class="mz-lnk" href="contacto.html?reunion=Mensual#form">Hablar de un plan mensual<i></i></a></article>
  </div>
  <p class="pg-fo__n" data-mz-rv>¿Buscas algo más grande o para todo el año? Lo armamos contigo.</p>
</section>
{preguntas(FQ_SV, 'Antes de elegir', 'Lo que suelen preguntarnos')}
{cierre('Por dónde empezar', 'Te ayudamos a elegir', 'Agenda una conversación y vemos juntos qué necesita tu marca. Puedes empezar con un servicio y sumar el resto después.', BOTON_COTIZA + '<a class="mz-lnk" href="contacto.html?reunion=1#form">Agendar una reunión<i></i></a>')}
</main>''')

# ---------------- PROYECTOS ----------------
PR = [
  ('branding', 'Ver galería', 'assets/ref/w-golden.webp', ['Logotipo', 'Papelería', 'Empaque'], dict(t='Nómada', sub='Identidad y papelería', s='Branding', kind='gallery', items=['assets/ref/w-golden.webp', 'assets/ref/n-cards.webp', 'assets/ref/s20.webp', 'assets/ref/n-bag.webp'])),
  ('audiovisual', 'Ver video', 'assets/ref/trailer-a.webp', ['Guion', 'Rodaje', 'Postproducción'], dict(t='Aurora', sub='Spot de lanzamiento', s='Audiovisual', kind='video', video='assets/ref/trailer-a.mp4', poster='assets/ref/trailer-a.webp')),
  ('redes', 'Ver galería', 'assets/ref/w-wild.webp', ['Línea gráfica', 'Plantillas', 'Calendario'], dict(t='Silvestre', sub='Línea gráfica para redes', s='Redes', kind='gallery', items=['assets/ref/w-wild.webp', 'assets/ref/w-dsadas.webp', 'assets/ref/n-ice.webp', 'assets/ref/n-sport.webp'])),
  ('marketing', 'Ver galería', 'assets/ref/w-saddas.webp', ['Concepto', 'Piezas', 'Pauta'], dict(t='Carmín', sub='Campaña de producto', s='Marketing', kind='gallery', items=['assets/ref/w-saddas.webp', 'assets/ref/n-radio.webp', 'assets/ref/n-poster.webp'])),
  ('web', 'Ver sitio', 'assets/ref/n-laptop.webp', ['Diseño', 'Desarrollo', 'Tienda'], dict(t='Flora', sub='Sitio web y comercio', s='Web y software', kind='web', poster='assets/ref/n-laptop.webp', url='https://nordic-template-supply.webflow.io/', note='Sitio de referencia')),
  ('audiovisual', 'Ver video', 'assets/ref/showreel.webp', ['Guion', 'Rodaje', 'Color y sonido'], dict(t='Brisa', sub='Película de marca', s='Audiovisual', kind='video', video='assets/ref/showreel.mp4', poster='assets/ref/showreel.webp')),
]
cards = ''
for i, (cat, ver, img, inc, d) in enumerate(PR):
    j = esc(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    cards += f'''    <li class="pg-c" data-cat="{cat}" data-mz-rv style="--i:{i % 2}"><button type="button" class="pg-c__b" data-project="{j}" aria-label="Abrir proyecto {esc(d['t'])}: {esc(d['s'])}, {esc(d['sub'].lower())}">
      <span class="pg-c__m mz-duo"><img src="{img}" alt="" loading="lazy" decoding="async"></span>
      <span class="pg-c__cap"><b>{esc(d['t'])}</b><span class="pg-c__s">{esc(d['s'])} · {esc(d['sub'])}</span><span class="pg-c__inc">{' · '.join(esc(x) for x in inc)}</span><span class="mz-lnk pg-c__v" aria-hidden="true">{ver}<i></i></span></span>
    </button></li>
'''
fil = ''.join(f'<button type="button" data-pf="{k}" aria-pressed="{"true" if k == "todo" else "false"}">{t}</button>' for k, t in
  [('todo', 'Todo'), ('branding', 'Branding'), ('audiovisual', 'Audiovisual'), ('redes', 'Redes'), ('marketing', 'Marketing'), ('web', 'Web y software')])
cap = ''
for i, s in enumerate(SV):
    cap += f'<div class="pg-cap__c" data-mz-rv style="--i:{i}"><h3><a href="servicios.html#{s["id"]}">{esc(s["n"])}</a></h3><ul>{li(s["tags"])}</ul></div>\n    '
pagina('proyectos', 'Proyectos · AMUREK',
  'Proyectos seleccionados de AMUREK: branding, audiovisual, redes y contenido, marketing y web. Cada proyecto empieza como una idea suelta.',
f'''<main id="main" class="pg">
<section class="pg-pro pg-papel pg-in" id="top" aria-labelledby="pg-t">
  <header class="pg-cab">
    <p class="mz-k">Proyectos</p>
    <h1 class="h1 rv pg-h" id="pg-t">Proyectos seleccionados<i class="ad-dot">.</i></h1>
    <p class="pg-lead">Cada proyecto empieza como una idea suelta. Aquí está lo que pasa cuando encuentra su forma.</p>
  </header>
  <div class="pg-pro__bar" id="trabajos">
    <div class="pg-pro__fil" role="group" aria-label="Filtrar por servicio">{fil}</div>
    <div class="pg-pro__vis" role="group" aria-label="Cómo ver los proyectos"><button type="button" data-vista="cuadro" aria-pressed="true">Cuadrícula</button><button type="button" data-vista="lista" aria-pressed="false">Lista</button></div>
  </div>
  <p class="pg-pro__vivo" aria-live="polite"></p>
  <ul class="pg-pro__grid" data-placeholder="proyectos de referencia">
{cards}  </ul>
</section>
<section class="pg-cap pg-tinta pg-in" id="que-hacemos" aria-labelledby="pg-cap-t">
  <header class="pg-cab"><p class="mz-k">Detrás de cada proyecto</p><h2 class="h1 rv pg-h2" id="pg-cap-t">Todo lo que cabe en un proyecto<i class="ad-dot">.</i></h2><p class="pg-lead">Un proyecto puede usar uno de estos servicios o todos, con el mismo equipo de principio a fin.</p></header>
  <div class="pg-cap__l">
    {cap}</div>
</section>
{cierre('Próximo proyecto', 'Puede ser el tuyo', 'Cuéntanos qué quieres lograr y te respondemos con una propuesta clara.', BOTON_COTIZA)}
</main>''')

# ---------------- NOSOTROS ----------------
# ronda 20 · el equipo con protagonismo: retratos grandes a color con la luz menta (luz.js), en dos columnas desfasadas
EQ = [('assets/team/richard.jpg', 'Retrato de Richard Castro', '50% 18%', 'Richard Castro', 'Director creativo', 'i',
       'Cuida que cada idea se vea y se sienta como tu marca.', 'La idea central, la dirección creativa y que todas las piezas hablen igual.'),
      ('assets/ref/woman-final.webp', 'Retrato de referencia', '50% 22%', 'Nombre Apellido', 'Directora de estrategia', 'd',
       'Convierte lo que quieres lograr en un plan claro.', 'El diagnóstico, tu público, los objetivos y cómo medimos lo que funciona.'),
      ('assets/ref/n-elegant.webp', 'Retrato de referencia', '50% 22%', 'Nombre Apellido', 'Director de arte', 'i',
       'Decide cómo se ve cada pieza, de la primera a la última.', 'La identidad visual, la fotografía, el video y el diseño de cada pieza.'),
      ('assets/ref/puffer.webp', 'Retrato de referencia', '50% 22%', 'Nombre Apellido', 'Líder de web y software', 'd',
       'Hace que tu marca funcione en pantalla: rápida y fácil de usar.', 'Webs, tiendas en línea y apps: la experiencia, el desarrollo y el rendimiento.')]
eq = ''.join(f'''<li data-mz-rv style="--i:{i}"><article class="pg-pe" data-luz="{l}">
      <div class="pg-pe__foto"><figure class="mz-luz"><img src="{s}" alt="{a}" loading="lazy" decoding="async" style="object-position:{o}"><i class="mz-luz__d" aria-hidden="true"></i></figure>
        <span class="mz-pe__rol">{r}</span>
        <span class="mz-pe__tx"><b class="mz-pe__n">{n}<i class="ad-dot">.</i></b><span class="mz-pe__f">{f}</span></span></div>
      <p class="pg-pe__a"><span class="mz-k">A cargo de</span>{c}</p>
    </article></li>
    ''' for i, (s, a, o, n, r, l, f, c) in enumerate(EQ))
GU = [('La idea primero', 'Antes de diseñar, entendemos qué quiere decir tu marca. La forma viene después.'),
      ('Coherencia en todo', 'Un solo sistema: de la tarjeta al video, de las redes a la web.'),
      ('Creatividad que se mide', 'Ideas con objetivos claros, para saber qué funciona y mejorar.'),
      ('Trato directo', 'Hablas con quien piensa y hace tu proyecto. Sin intermediarios.')]
gu = ''.join(f'<li data-mz-rv style="--i:{i % 2}"><h3>{t}</h3><p>{p}</p></li>\n    ' for i, (t, p) in enumerate(GU))
DI = [('Cuentas tu historia cinco veces.', 'La cuentas una vez y todo el equipo la conoce.'),
      ('Cada pieza tiene un estilo distinto.', 'Un solo sistema, del logotipo a la web.'),
      ('Cinco contactos y cinco calendarios.', 'Un equipo y un solo plan.'),
      ('Nadie mira el conjunto.', 'Cada decisión piensa en tu marca completa.')]
di = ''.join(f'<li data-mz-rv style="--i:{i % 2}"><p class="pg-di__a">{esc(a)}</p><p class="pg-di__b">{esc(b)}</p></li>\n    ' for i, (a, b) in enumerate(DI))
CA = [('Pensamos tu idea', 'Una conversación para entender tu negocio, a tu público y lo que quieres lograr.', 'Una propuesta clara, con alcance, etapas y fechas.'),
      ('La conectamos con tu público', 'Definimos a quién le hablas, qué le dices y dónde.', 'La estrategia y el mensaje, aprobados contigo.'),
      ('Le damos forma', 'Diseñamos, producimos y desarrollamos. Ves avances en cada etapa.', 'Las piezas, revisadas y ajustadas contigo.'),
      ('Y la lanzamos', 'Publicamos y medimos lo que funciona.', 'Todo listo para usar, y lo que aprendimos para seguir.')]
ca = ''.join(f'<li class="pg-ca__p"><h3>{esc(t)}</h3><p>{esc(p)}</p><p class="pg-ca__r"><span class="mz-k">Recibes</span>{esc(r)}</p></li>\n      ' for t, p, r in CA)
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
    <p class="pg-qs__t" data-leer>AMUREK nació para que las marcas no tengan que coordinar a cinco proveedores distintos. Pensamos tu marca una sola vez y la hacemos viva en todas partes: en el logotipo, en el video, en las redes, en las campañas y en la web.</p>
    <ul class="pg-qs__d" data-mz-rv style="--i:1">
      <li><span class="mz-k">Qué somos</span>Agencia creativa</li>
      <li><span class="mz-k">Dónde</span>Ecuador</li>
      <li><span class="mz-k">Qué hacemos</span>Cinco servicios, un solo equipo</li>
      <li><span class="mz-k">Para quién</span>Emprendimientos, pymes y marcas en crecimiento</li>
      <li><span class="mz-k">Cómo</span>Por proyecto o con un plan mensual</li>
    </ul>
  </div>
</section>
<section class="pg-gu pg-tinta pg-in" id="valores" aria-labelledby="pg-gu-t">
  <header class="pg-cab"><p class="mz-k">Lo que nos guía</p><h2 class="h1 rv pg-h2" id="pg-gu-t">Cuatro ideas que guían todo lo que hacemos<i class="ad-dot">.</i></h2><p class="pg-lead">Son la forma en que decidimos qué hacer, y qué no, en cada proyecto.</p></header>
  <ul class="pg-gu__l">
    {gu}</ul>
</section>
<section class="pg-di pg-papel pg-in" id="un-equipo" aria-labelledby="pg-di-t">
  <header class="pg-cab"><p class="mz-k">Por qué un solo equipo</p><h2 class="h1 rv pg-h2" id="pg-di-t">Lo que cambia cuando todo nace junto<i class="ad-dot">.</i></h2><p class="pg-lead">Sin coordinar cinco proveedores ni repetir tu historia cada vez.</p></header>
  <div class="pg-di__cab" aria-hidden="true"><span class="mz-k">Con cinco proveedores</span><span class="mz-k">Con AMUREK</span></div>
  <ul class="pg-di__l">
    {di}</ul>
</section>
<section class="pg-ca pg-tinta pg-in" id="como-trabajamos" aria-labelledby="pg-ca-t">
  <header class="pg-cab"><p class="mz-k">Cómo trabajamos</p><h2 class="h1 rv pg-h2" id="pg-ca-t">De la primera idea al lanzamiento<i class="ad-dot">.</i></h2><p class="pg-lead">Cuatro etapas, siempre contigo. En cada una sabes qué hacemos y qué recibes.</p></header>
  <div class="pg-ca__in">
    <div class="pg-ca__via" aria-hidden="true"><i></i></div>
    <ol class="pg-ca__l">
      {ca}</ol>
  </div>
</section>
<section class="pg-eq pg-papel pg-in" id="equipo" aria-labelledby="pg-eq-t" data-placeholder="equipo: salvo Richard Castro, personas de referencia">
  <header class="pg-cab"><p class="mz-k">Equipo</p><h2 class="h1 rv pg-h2" id="pg-eq-t">Quién hace tu proyecto<i class="ad-dot">.</i></h2><p class="pg-lead">Cada decisión se toma entre las cuatro personas que dirigen AMUREK, con el mismo peso.</p></header>
  <ul class="pg-eq__g">
    {eq}</ul>
</section>
{cierre('Trabajemos juntos', 'Conozcámonos', 'Cuéntanos de tu marca y de lo que quieres lograr. La primera conversación es para entenderte.', BOTON_COTIZA + '<a class="mz-lnk" href="contacto.html?reunion=1#form">Agendar una reunión<i></i></a>')}
</main>''')

# ---------------- CONTACTO ----------------
OP = [('Branding', 'Branding', 'Identidad, voz y sistema visual'), ('Producción audiovisual', 'Producción audiovisual', 'Video, foto y animación'),
      ('Redes y contenido', 'Redes y contenido', 'Contenido y comunidad'), ('Marketing digital', 'Marketing digital', 'Campañas que se miden'),
      ('Web y software', 'Web y software', 'Sitios, tiendas y apps')]
ops = ''.join(f'<label class="pg-op"><input type="checkbox" name="serv" value="{v}"><span class="pg-op__t">{t}</span><span class="pg-op__d">{d}</span><i aria-hidden="true"></i></label>\n          ' for v, t, d in OP)
DE = [('Te respondemos', 'En un día hábil, a tu correo, con las preguntas que nos ayuden a entenderte.'),
      ('Conversamos', 'Agendamos una reunión para conocer tu idea, tu negocio y lo que quieres lograr.'),
      ('Te enviamos la propuesta', 'Con el alcance, las etapas y la inversión, antes de empezar.'),
      ('Empezamos', 'Con fechas claras y avances en cada etapa, para ajustar contigo.')]
de = ''.join(f'<li data-mz-rv style="--i:{i}"><h3>{esc(t)}</h3><p>{esc(p)}</p></li>\n    ' for i, (t, p) in enumerate(DE))
FQ = [('¿Cuánto cuesta un proyecto?', 'Cada proyecto se cotiza según su alcance. Cuéntanos qué necesitas y te enviamos una propuesta clara, con lo que incluye cada etapa.'),
      ('¿Puedo contratar solo un servicio?', 'Sí. Puedes empezar con una marca, un video, una campaña o una web, y sumar el resto cuando lo necesites.'),
      ('¿Trabajan por proyecto o de forma mensual?', 'De las dos formas: por proyecto para algo puntual, o con un plan mensual para redes, contenido y campañas.'),
      ('¿Qué tengo que tener listo para escribirles?', 'Solo tu idea. Si tienes referencias, fechas o un presupuesto en mente, nos ayudan, pero no son necesarios para empezar.'),
      ('¿Con qué tipo de negocios trabajan?', 'Con emprendimientos, pymes y marcas en crecimiento que quieren verse profesionales y coherentes.')]
CN = [('Correo', 'Para contarnos tu idea con calma.', '<a href="contacto.html" data-mail>hola@amurek.com</a>', ''),
      ('WhatsApp', 'Para una pregunta rápida.', '<a href="#" data-wa="num">Escríbenos</a>', ' data-wa-row hidden'),
      ('Instagram', 'Para ver lo que hacemos día a día.', '<a href="https://www.instagram.com/amurek.estudio" target="_blank" rel="noopener">@amurek.estudio</a>', ''),
      ('Behance', 'Para ver proyectos completos.', '<a href="https://www.behance.net/amurekestudio" target="_blank" rel="noopener">amurekestudio</a>', ''),
      ('LinkedIn', 'Para conocer al equipo.', '<a href="https://www.linkedin.com/company/amurek-estudio" target="_blank" rel="noopener">amurek-estudio</a>', ''),
      ('TikTok', 'Para los videos cortos.', '<a href="https://www.tiktok.com/@amurek.estudio" target="_blank" rel="noopener">@amurek.estudio</a>', '')]
cn = '<ul class="pg-cn">' + ''.join(f'<li{h}><span class="mz-k">{t}</span><span class="pg-cn__d">{d}</span>{a}</li>' for t, d, a, h in CN) + '</ul>'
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
<section class="pg-de pg-tinta pg-in" id="despues" aria-labelledby="pg-de-t">
  <header class="pg-cab"><p class="mz-k">Después de escribirnos</p><h2 class="h1 rv pg-h2" id="pg-de-t">Qué pasa después<i class="ad-dot">.</i></h2><p class="pg-lead">Sin sorpresas: sabes qué sigue desde el primer mensaje.</p></header>
  <ol class="pg-de__l">
    {de}</ol>
</section>
{preguntas(FQ, 'Antes de escribirnos', 'Lo que suelen preguntarnos')}
{cierre('Otras formas', 'Escríbenos por donde prefieras', 'Si no quieres llenar el formulario, también estamos aquí.', '<a class="btn btn--light cta3__btn" href="mailto:hola@amurek.com"><span>Escríbenos un correo</span><i class="dot"></i></a>', cn)}
</main>''')
