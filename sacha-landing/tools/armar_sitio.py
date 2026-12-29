#!/usr/bin/env python3
"""Prepara la carpeta que se sube al hosting: la web, sus fotos y videos, y la intranet del equipo de Sacha.
Uso: python3 tools/armar_sitio.py <carpeta de destino> [--url https://dominio] [--zip] [--entrada palabra] [--nube]
  --entrada: la intranet se abre en /palabra.php y ninguna otra dirección lleva a ella (no anotes la palabra en el repositorio).
  --nube: solo la web pública, para Cloudflare; el servidor y la intranet los pone nube/publicar.py.
La versión de Claude es un solo archivo; aquí se separan estilos, código y fuentes para que carguen más rápido y el
navegador los guarde. También añade lo que necesita una web publicada: título, imagen para compartir, ícono, datos
para buscadores, página de «no encontrada» y reglas de velocidad y seguridad (.htaccess).
No incluye contenido.json ni los usuarios, para que al actualizar la web no se pierda lo que guardó el equipo."""
import hashlib, json, os, re, shutil, sys
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = os.path.abspath(sys.argv[1])
URL = (sys.argv[sys.argv.index('--url') + 1] if '--url' in sys.argv else 'https://proyectosacha.org').rstrip('/')
NUBE = '--nube' in sys.argv
ENTRADA = sys.argv[sys.argv.index('--entrada') + 1].lower() if '--entrada' in sys.argv else ''
assert not ENTRADA or re.fullmatch(r'[a-z0-9][a-z0-9-]{5,39}', ENTRADA), 'la entrada: de 6 a 40 letras, números o guiones, sin espacios ni tildes'
TIT = 'Fundación Proyecto Sacha | Cuidamos la fauna silvestre'
def pon(n, t):
    os.makedirs(os.path.dirname(os.path.join(D, n)) or D, exist_ok=True); open(os.path.join(D, n), 'w', encoding='utf-8').write(t)
h = open(os.path.join(R, 'sacha-zaizoo-3.html'), encoding='utf-8').read()
FUENTES = ['assets/fonts/OktahRound-web.woff2', 'assets/fonts/MyriadPro-Regular.woff2']
usa = set(re.findall(r'assets/[\w./-]+\.\w{2,5}', h)) | {'assets/logo/sacha-logo-oro.svg', 'assets/logo/sacha-logo-arena.svg', 'assets/photos/ocelote-hero-2k.webp', 'assets/photos/ocelote-hero-m.webp', *FUENTES}
for c in ('assets/photos/web', 'assets/redes', 'assets/og'):
    usa |= {os.path.relpath(os.path.join(d, f), R) for d, _, fs in os.walk(os.path.join(R, c)) for f in fs}
if not NUBE: usa |= {'enviar.php', 'panel/base.php', 'panel/editor.js', 'panel/editor.css', 'panel/acceso.js', 'panel/acceso.css'} | (set() if ENTRADA else {'intranet.php', 'intranet/index.php', 'panel/index.php'})
raiz = {**({} if NUBE else {'src/s/hosting/404.php': '404.php', 'src/s/hosting/htaccess.txt': '.htaccess'}), **({'intranet.php': ENTRADA + '.php'} if ENTRADA else {}), 'assets/og/favicon.svg': 'favicon.svg', 'assets/og/favicon.ico': 'favicon.ico', 'assets/og/apple-touch-icon.png': 'apple-touch-icon.png'}
usa -= {k for k in raiz}
usa |= {x for x in ('assets/mascot/sacha-%s.webp' % m for m in re.findall(r"img:'([a-z-]+)'", h)) if os.path.isfile(os.path.join(R, x))}   # los ánimos de Sacha se piden por nombre desde el código
falta = sorted(x for x in usa if not os.path.isfile(os.path.join(R, x)))
for x, y in [(x, x) for x in sorted(usa - set(falta))] + list(raiz.items()):
    os.makedirs(os.path.dirname(os.path.join(D, y)), exist_ok=True); shutil.copyfile(os.path.join(R, x), os.path.join(D, y))

# fuera de Claude, la página pública no necesita saber nada de la intranet: se quita esa parte y los comentarios que lo nombran
s, n = re.subn(r'/\*<claude>\*/.*?/\*</claude>\*/\n', '', h, flags=re.S)
s = re.sub(r'/\*(?:(?!\*/).)*?(?:intranet|panel/editor)(?:(?!\*/).)*?\*/', '', s, flags=re.S)
s = re.sub(r'<meta name="claude:[^>]+>\n?', '', s)

# estilos y código, cada uno en su archivo; el nombre lleva una marca que cambia con el contenido
css = re.search(r'<style>\n?(.*?)</style>', s, re.S).group(1)
fuentes = iter(FUENTES); css = re.sub(r'url\(data:font/woff2;base64,[^)]+\)', lambda m: 'url(%s)' % next(fuentes, 'x'), css, count=2)
js = re.findall(r'<script>\n?(.*?)</script>', s, re.S)
s = re.sub(r'<style>.*?</style>', '<!--CSS-->', s, count=1, flags=re.S); s = re.sub(r'<script>.*?</script>\n?', '', s, flags=re.S)
js = '\n;\n'.join(x.strip() for x in js) + '\n'
if NUBE:
    assert js.count("'enviar.php'") == 1; js = js.replace("'enviar.php'", "'enviar'")
    p = open(os.path.join(R, 'src/s/hosting/404.php'), encoding='utf-8').read(); pon('404.html', re.sub(r'<base href="[^\n]+">', '<base href="/">', p[p.index('<!doctype'):]))
assert n == 1 and 'base64,d09G' not in css.split('Libre Caslon')[0] and '<script' not in s and not re.search(r'editor\.js|intranet\.php', s + js), 'la web pública no puede nombrar la intranet'
ver = lambda t: hashlib.sha256(t.encode()).hexdigest()[:10]
pon('web.css', css); pon('web.js', js)
des = re.search(r'<meta name="description" content="([^"]+)">', s).group(1)
redes = [u for u in dict.fromkeys(re.findall(r'https://(?:www\.)?(?:instagram|tiktok|youtube|facebook)\.com/@?[\w.-]+/?(?=[\'"])', js)) if re.search(r'proyecto\.?sacha', u, re.I)]
datos = {'@context': 'https://schema.org', '@type': 'NGO', 'name': 'Fundación Proyecto Sacha', 'alternateName': 'Proyecto Sacha', 'url': URL + '/', 'logo': URL + '/apple-touch-icon.png', 'image': URL + '/assets/og/sacha.jpg', 'description': des, 'telephone': '+593990236203',
  'address': {'@type': 'PostalAddress', 'streetAddress': 'Bálsamos Sur 418 y Ébanos, Urdesa Central', 'addressLocality': 'Guayaquil', 'addressCountry': 'EC'}, 'areaServed': ['Guayaquil', 'Santa Elena'], **({'sameAs': redes} if redes else {})}
csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com; object-src 'none'; base-uri 'none'; form-action 'self'"
cab = f'''<meta http-equiv="Content-Security-Policy" content="{csp}">
<link rel="canonical" href="{URL}/">
<meta name="theme-color" content="#22352B">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_EC">
<meta property="og:site_name" content="Fundación Proyecto Sacha">
<meta property="og:title" content="{TIT.split(' | ')[1]} | Proyecto Sacha">
<meta property="og:description" content="{des}">
<meta property="og:url" content="{URL}/">
<meta property="og:image" content="{URL}/assets/og/sacha.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Fundación Proyecto Sacha. Cuidamos la fauna silvestre">
<meta name="twitter:card" content="summary_large_image">
{chr(10).join(f'<link rel="preload" as="font" type="font/woff2" href="{f}" crossorigin>' for f in FUENTES)}
<link rel="stylesheet" href="web.css?v={ver(css)}">
<script src="web.js?v={ver(js)}" defer></script>
<script type="application/ld+json">{json.dumps(datos, ensure_ascii=False)}</script>'''
s = re.sub(r'<title>[^<]*</title>', f'<title>{TIT}</title>', s, count=1).replace('<!--CSS-->', cab)
pon('index.html', s)
kb = lambda n: os.path.getsize(os.path.join(D, n)) // 1024
print(len(usa) - len(falta) + len(raiz) + 3, 'archivos en', D, f"| página {kb('index.html')} KB, estilos {kb('web.css')} KB, código {kb('web.js')} KB", '| redes:', len(redes), '| no existen todavía:', falta)
if '--zip' in sys.argv:
    print(shutil.make_archive(D, 'zip', D))
