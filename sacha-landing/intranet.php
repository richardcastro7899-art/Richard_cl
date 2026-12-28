<?php
/* ======================  INTRANET DE SACHA  ======================
   Se entra por https://<la web>/intranet
   Solo el equipo de Sacha puede cambiar la web. Aquí se comprueba el usuario y la contraseña; la página pública
   no tiene botones ni código de edición. Funciona en cualquier hosting con PHP 7.4 o superior, sin base de datos.
   Los usuarios y los mensajes quedan en panel/datos/, los cambios en contenido.json y las fotos y videos en assets/editor/.
   La primera cuenta es la de la administradora: nadie puede quitarla ni cambiarle la contraseña. Las demás personas
   pueden hacer todo lo demás, también dar o quitar accesos. */
declare(strict_types=1);
require __DIR__ . '/panel/base.php';
const SECCIONES = ['animales', 'pacientes', 'videos', 'reels', 'prensa'];
const MEDIOS = ['expreso.ec', 'extra.ec', 'eluniverso.com', 'elcomercio.com', 'primicias.ec', 'vistazo.com', 'eltelegrafo.com.ec', 'ecuavisa.com', 'teleamazonas.com', 'mongabay.com', 'gk.city', 'metroecuador.com.ec', 'lahora.com.ec', 'elmercurio.com.ec', 'larepublica.ec', 'kchcomunicacion.com', 'orato.world'];   // solo de estos sitios se lee el titular
const MAX_ARCHIVO = 31457280, MAX_SECCION = 262144, HORAS = 12, COPIAS = 30, JEFA = 'Eliana Molineros';

/* ---------- sesión ---------- */
function https(): bool { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'; }
function esLocal(): bool { return (bool)preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? ''); }
session_name('sacha_panel');
session_set_cookie_params(['lifetime' => 0, 'path' => rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\') . '/', 'secure' => https(), 'httponly' => true, 'samesite' => 'Lax']);
ini_set('session.use_strict_mode', '1');
session_start();
if (empty($_SESSION['token'])) $_SESSION['token'] = bin2hex(random_bytes(24));
header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store'); header('Referrer-Policy: strict-origin-when-cross-origin');

function sello(array $u): string { return hash('sha256', $u['c']); }
function yo(): ?array {
    if (empty($_SESSION['u']) || time() - ($_SESSION['t'] ?? 0) > HORAS * 3600) return null;
    foreach (lee('usuarios') as $u) if ($u['u'] === $_SESSION['u'] && hash_equals(sello($u), $_SESSION['s'] ?? '')) return $u;
    return null;   // se le quitó el acceso o cambió su contraseña
}
function abreSesion(array $u): void { session_regenerate_id(true); $_SESSION = ['u' => $u['u'], 's' => sello($u), 't' => time(), 'token' => bin2hex(random_bytes(24))]; }
function tokenBien(): bool { return hash_equals($_SESSION['token'], (string)($_SERVER['HTTP_X_TOKEN'] ?? $_POST['token'] ?? '')); }
/* intentos fallidos: 6 por persona y 20 por conexión cada 15 minutos */
function frenos(string $u): array { $ip = $_SERVER['REMOTE_ADDR'] ?? ''; return [hash('sha256', "$ip|$u") => 6, hash('sha256', $ip) => 20]; }
function frenado(string $u): bool { $d = lee('intentos'); foreach (frenos($u) as $k => $max) if (count(array_filter($d[$k] ?? [], fn($t) => $t > time() - 900)) >= $max) return true; return false; }
function fallo(string $u): void { turno(function () use ($u) { $d = []; foreach (lee('intentos') as $k => $l) { $l = array_values(array_filter($l, fn($t) => $t > time() - 900)); if ($l) $d[$k] = $l; } foreach (frenos($u) as $k => $_) $d[$k][] = time(); anota('intentos', $d); }); }

/* ---------- respuestas ---------- */
function va(string $a = ''): void { header('Location: ' . basename($_SERVER['SCRIPT_NAME']) . ($a ? "?a=$a" : ''), true, 303); exit; }
function campo(string $n, string $l, string $tipo = 'text', string $auto = 'off', string $v = '', string $ayuda = ''): string {
    return "<label for=\"$n\">" . e($l) . "</label><input id=\"$n\" name=\"$n\" type=\"$tipo\" autocomplete=\"$auto\" value=\"" . e($v) . '" required' . ($ayuda ? " aria-describedby=\"$n-a\"" : '') . '>' . ($ayuda ? "<small id=\"$n-a\">" . e($ayuda) . '</small>' : '');
}
function hoja(string $titulo, string $cuerpo, string $error = ''): void {
    $v = @filemtime(RAIZ . '/panel/acceso.css');
    header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . e($titulo) . ' · Proyecto Sacha</title><link rel="stylesheet" href="panel/acceso.css?v=' . $v . '"></head><body><main><img class="logo" src="assets/logo/sacha-logo-oro.svg" alt="Proyecto Sacha" width="150" height="56"><h1>' . e($titulo) . '</h1>'
        . (!https() && !esLocal() ? '<p class="mal">Esta dirección no es segura. Entra con https:// para proteger tu contraseña.</p>' : '') . ($error ? '<p class="mal" role="alert">' . e($error) . '</p>' : '') . $cuerpo . '</main><script src="panel/acceso.js?v=' . $v . '"></script></body></html>';
    exit;
}
function oculto(): string { return '<input type="hidden" name="token" value="' . e($_SESSION['token']) . '">'; }

/* ---------- personas ---------- */
/* la primera cuenta es la administradora: está siempre al principio de la lista porque nadie puede quitarla */
function esJefa(array $l, string $u): bool { return ($l[0]['u'] ?? '') === $u; }
function personaNueva(array $p): array {
    $u = strtolower(txt($p['usuario'] ?? '', 80)); $n = txt($p['nombre'] ?? '', 40); $c = (string)($p['clave'] ?? '');
    if ($n === '') throw new DomainException('Escribe el nombre.');
    if (!preg_match('/^[a-z0-9._@+-]{3,80}$/', $u)) throw new DomainException('El usuario puede ser un correo o un nombre corto, sin espacios ni tildes.');
    return ['u' => $u, 'n' => $n, 'c' => cifra($c)];
}
function cifra(string $c): string { if (strlen($c) < 10) throw new DomainException('La contraseña debe tener al menos 10 caracteres.'); if (strlen($c) > 72) throw new DomainException('La contraseña es demasiado larga.'); if (strlen(count_chars($c, 3)) < 5) throw new DomainException('Esa contraseña es muy fácil de adivinar. Combina varias palabras o números.'); return password_hash($c, PASSWORD_DEFAULT); }

/* ---------- traer datos de un enlace de YouTube o Instagram ---------- */
function baja(string $url, int $max, int $seg): string {
    $lleno = false;
    if (!function_exists('curl_init')) throw new RuntimeException('Falta cURL en el hosting.');
    $r = ''; $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_TIMEOUT => $seg, CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'curl/8.5.0', CURLOPT_HTTPHEADER => ['Accept: */*'],
        CURLOPT_WRITEFUNCTION => function ($_, $p) use (&$r, &$lleno, $max) { if (strlen($r) + strlen($p) > $max) { $lleno = true; return 0; } $r .= $p; return strlen($p); }]);
    $ok = curl_exec($c); $h = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    if ($lleno) throw new DomainException('El video pesa más de 30 MB. Se muestra la portada; para que se mueva, sube una versión más liviana.');
    if (!$ok || $h !== 200) throw new RuntimeException('Ese sitio no respondió.');
    return $r;
}
function meta(string $h, string $n): string { return preg_match('/<meta[^>]+(?:property|name)=["\']' . preg_quote($n, '/') . '["\'][^>]*?content=(["\'])(.*?)\1/si', $h, $m) || preg_match('/<meta[^>]+content=(["\'])([^>]*?)\1[^>]*?(?:property|name)=["\']' . preg_quote($n, '/') . '["\']/si', $h, $m) ? html_entity_decode(html_entity_decode($m[2], ENT_QUOTES | ENT_HTML5, 'UTF-8'), ENT_QUOTES | ENT_HTML5, 'UTF-8') : ''; }
function nota(string $u): array {
    $h = baja("https://$u", 5000000, 20); $t = meta($h, 'og:title'); $s = meta($h, 'og:site_name');
    if ($s !== '') $t = preg_replace('/\s+[-|–]\s+' . preg_quote($s, '/') . '\s*$/u', '', $t) ?? $t;
    $f = preg_match('/"datePublished"\s*:\s*"(\d{4}-\d\d-\d\d)/', $h, $m) ? $m[1] : substr(meta($h, 'article:published_time'), 0, 10);
    return ['t' => txt($t, 200), 'f' => preg_match('/^\d{4}-\d\d-\d\d$/', $f) ? $f : ''];
}
function deInstagram(string $u): bool { return (bool)preg_match('~^https://[\w.-]+\.(cdninstagram\.com|fbcdn\.net)/~', $u); }
function reel(string $id): array {
    $m = []; $u = "https://www.instagram.com/p/$id/embed/captioned/";
    try { $h = baja($u, 4000000, 15); } catch (RuntimeException $x) { sleep(2); $h = baja($u, 4000000, 20); }   // a veces Instagram no contesta a la primera
    $x = preg_match('/"contextJSON"\s*:\s*"((?:[^"\\\\]++|\\\\.)*+)"/', $h, $m) ? json_decode((string)json_decode('"' . $m[1] . '"'), true) : null;
    $p = $x['gql_data']['shortcode_media'] ?? []; $foto = preg_match('/class="EmbeddedMediaImage"[^>]*src="(https:[^"]+)"/', $h, $m) ? html_entity_decode($m[1]) : ($p['display_url'] ?? '');
    $t = (string)($p['edge_media_to_caption']['edges'][0]['node']['text'] ?? '');
    $t = trim(preg_replace('/\s+/u', ' ', preg_replace('/[#@][\w.]+|[^\p{L}\p{N}\p{P}\s$%+]/u', '', strtok($t, "\n") ?: '')));   // primera línea, sin etiquetas ni emojis
    if (preg_match('/^(.{12,70}?[!?]|.{12,70}?(?=[,.:;]))(\s|[,.:;]|$)/u', $t, $m)) $t = $m[1]; elseif (preg_match('/^.{71}/u', $t) && preg_match('/^(.{1,64})\s/u', $t, $m)) $t = $m[1];
    return ['t' => txt(rtrim($t, '.'), 90), 'foto' => $foto, 'video' => $p['video_url'] ?? ''];
}

function porVer(): int { return count(array_filter(lee('mensajes'), fn($x) => !$x['ok'])); }   // mensajes sin atender

/* ---------- versiones anteriores: antes de cada cambio se guarda cómo estaba la web ---------- */
function copias(): array { $l = array_map(fn($f) => 'copias/' . basename($f, '.php'), glob(DATOS . '/copias/[0-9]*.php') ?: []); rsort($l); return $l; }
function guardaCopia(array $d, string $k, string $n, bool $sola = false): void {
    if (!is_dir(DATOS . '/copias')) @mkdir(DATOS . '/copias', 0755); $l = copias(); $u = $l ? lee($l[0]) : [];
    if (!$sola && $u && $u['n'] === $n && $u['k'] !== ['todo'] && $u['f'] > time() - 15) { $u['k'] = array_values(array_unique(array_merge($u['k'], [$k]))); $u['f'] = time(); anota($l[0], $u); return; }   // varias secciones guardadas de una vez
    anota('copias/' . sprintf('%.4F', microtime(true)), ['f' => time(), 'n' => $n, 'k' => [$k], 'd' => $d]);
    foreach (array_slice(copias(), COPIAS) as $x) @unlink(DATOS . "/$x.php");
}

/* ====================== acciones ====================== */
$a = (string)($_GET['a'] ?? ''); $post = $_SERVER['REQUEST_METHOD'] === 'POST';
if (!prepara()) hoja('Falta un permiso', '<p>El hosting no deja escribir en la carpeta de la web. En el administrador de archivos, da permiso de escritura (755) a la carpeta del sitio y a <b>panel/</b>, y recarga esta página.</p>');
$gente = lee('usuarios');

/* un código que solo puede leer quien tiene acceso al hosting: sirve para crear la primera cuenta y para recuperarla */
function codigo(): string {
    $f = DATOS . '/codigo.php'; $m = [];
    if (!is_file($f)) escribe($f, "<?php exit; /*\n\n   Código para la cuenta de la administradora de la intranet:\n\n   " . strtoupper(bin2hex(random_bytes(4))) . '-' . strtoupper(bin2hex(random_bytes(4))) . "\n\n*/\n");
    preg_match('/[0-9A-F]{8}-[0-9A-F]{8}/', (string)file_get_contents($f), $m); return $m[0] ?? bin2hex(random_bytes(8));
}
function conCodigo(string $c): void {
    if (!tokenBien()) throw new DomainException('La página caducó. Vuelve a intentarlo.');
    if (frenado('primera')) throw new DomainException('Demasiados intentos. Espera 15 minutos.');
    if (!hash_equals($c, strtoupper(txt($_POST['codigo'] ?? '', 40)))) { fallo('primera'); throw new DomainException('El código no coincide con el del archivo.'); }
}

/* primera vez: se crea la cuenta de la administradora */
if (!$gente) {
    $c = codigo(); $f = DATOS . '/codigo.php'; $error = '';
    if ($post) {
        try {
            conCodigo($c); $u = personaNueva($_POST); turno(function () use ($u) { if (lee('usuarios')) throw new DomainException('Ya existe una cuenta.'); anota('usuarios', [$u]); }); @unlink($f); abreSesion($u); va();
        } catch (Exception $x) { $error = $x->getMessage(); }
    }
    hoja('Crea la cuenta de la administradora', '<p>Es la cuenta principal: puede cambiar la web y dar acceso a otras personas, y nadie más puede quitarla.</p><p>En el administrador de archivos del hosting, abre <b>panel/datos/codigo.php</b> y copia el código. Así confirmamos que la web es tuya.</p><form method="post">' . oculto() . campo('codigo', 'Código del archivo', 'text', 'off', (string)($_POST['codigo'] ?? '')) . campo('nombre', 'Nombre de la administradora', 'text', 'name', (string)($_POST['nombre'] ?? JEFA)) . campo('usuario', 'Usuario o correo', 'text', 'username', (string)($_POST['usuario'] ?? '')) . campo('clave', 'Contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres. Una frase larga es fácil de recordar.') . '<button>Crear la cuenta</button></form>', $error);
}

/* la administradora olvidó su contraseña: alguien con acceso al hosting crea panel/datos/recuperar.txt y aparece este formulario */
$rec = glob(DATOS . '/recuperar*') ?: [];
if ($rec && $a === '') {
    $c = codigo(); $error = '';
    if ($post) {
        try {
            conCodigo($c); $n = cifra((string)($_POST['clave'] ?? ''));
            turno(function () use ($n) { $l = lee('usuarios'); $l[0]['c'] = $n; anota('usuarios', $l); }); foreach ($rec as $x) @unlink($x); @unlink(DATOS . '/codigo.php'); abreSesion(lee('usuarios')[0]); va();
        } catch (Exception $x) { $error = $x->getMessage(); }
    }
    hoja('Nueva contraseña', '<p>Es para la cuenta de la administradora, <b>' . e($gente[0]['n']) . '</b> (usuario: ' . e($gente[0]['u']) . ').</p><p>En el administrador de archivos del hosting, abre <b>panel/datos/codigo.php</b> y copia el código.</p><form method="post">' . oculto() . campo('codigo', 'Código del archivo', 'text', 'off', (string)($_POST['codigo'] ?? '')) . campo('clave', 'Nueva contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres.') . '<button>Guardar y entrar</button></form>', $error);
}

$yo = yo();
if (!$yo) {
    if (in_array($a, ['guardar', 'subir', 'info', 'hola', 'salir', 'equipo', 'mensajes', 'foto', 'copias'], true)) json(['error' => 'Tu sesión terminó. Vuelve a entrar: tus cambios sin guardar te esperan.'], 401);
    $error = '';
    if ($post) {
        $u = strtolower(txt($_POST['usuario'] ?? '', 80)); $p = null;
        if (!tokenBien()) $error = 'La página caducó. Vuelve a intentarlo.';
        elseif (frenado($u)) $error = 'Demasiados intentos. Espera 15 minutos y vuelve a probar.';
        else {
            foreach ($gente as $g) if ($g['u'] === $u) $p = $g;
            $ok = $p ? password_verify((string)($_POST['clave'] ?? ''), $p['c']) : !password_hash('-', PASSWORD_DEFAULT);   // tarda lo mismo si el usuario no existe
            if ($ok) { abreSesion($p); va(); }
            fallo($u); $error = 'El usuario o la contraseña no coinciden.';
        }
    }
    hoja('Intranet de Sacha', '<p>Entra para leer los mensajes de la gente y cambiar los animales, los pacientes, los videos y las noticias de la web.</p><form method="post">' . oculto() . campo('usuario', 'Usuario o correo', 'text', 'username', (string)($_POST['usuario'] ?? '')) . campo('clave', 'Contraseña', 'password', 'current-password') . '<button>Entrar</button></form><p class="nota">¿Olvidaste tu contraseña? Pide a otra persona del equipo que te ponga una nueva. Si eres la administradora, sigue los pasos del archivo LEEME de la web.</p><p class="nota">La intranet usa una cookie solo para mantener tu sesión abierta.</p><p class="nota"><a href="./">Volver a la web</a></p>', $error);
}

/* desde aquí, todo es del equipo de Sacha */
if ($post && !tokenBien()) { json(['error' => 'La página caducó. Recárgala.'], 403); }
try {
    switch ($a) {
        case 'hola': $_SESSION['h'] = time(); json(['ok' => 1, 'n' => porVer()]);
        case 'salir': if (!$post) va(); $_SESSION = []; session_destroy(); json(['ok' => 1]);
        case 'guardar':
            if (!$post) json(['error' => 'Petición no válida.'], 400);
            $b = (string)file_get_contents('php://input'); $j = strlen($b) > 2 * MAX_SECCION ? null : json_decode($b, true, 24); $k = $j['k'] ?? ''; $c = $j['c'] ?? null;
            if (!is_array($j) || !in_array($k, SECCIONES, true) || !($c === null || is_array($c)) || strlen((string)json_encode($c)) > MAX_SECCION) json(['error' => 'No se pudo leer el cambio.'], 400);
            $l = $c === null ? [] : ($c[$k === 'videos' ? 'grupos' : 'lista'] ?? null); if (!is_array($l) || $l !== array_values($l)) json(['error' => 'El cambio llegó incompleto. Vuelve a guardarlo.'], 400);
            turno(function () use ($k, $c, $j, $yo) {
                $f = RAIZ . '/contenido.json'; $d = json_decode((string)@file_get_contents($f), true); if (!is_array($d)) $d = [];
                if (json_encode($d[$k] ?? null) !== json_encode($j['antes'] ?? null)) json(['error' => 'Otra persona del equipo cambió esta sección mientras editabas. Copia tus textos, descarta y recarga para ver los suyos.'], 409);
                guardaCopia($d, $k, $yo['n']); if ($c === null) unset($d[$k]); else $d[$k] = $c;
                escribe($f, (string)json_encode($d ?: new stdClass(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); @chmod($f, 0644);
                /* borra subidas que ya no usa la web, después de dos días */
                $t = (string)file_get_contents($f); foreach (copias() as $x) $t .= json_encode(lee($x), JSON_UNESCAPED_SLASHES); foreach (glob(RAIZ . '/' . SUBIDAS . '/[0-9]*-*.*') ?: [] as $x) if (strpos($t, SUBIDAS . '/' . basename($x)) === false && filemtime($x) < time() - 172800) @unlink($x);
            });
            json(['ok' => 1]);
        case 'subir':
            $id = (string)($_POST['id'] ?? ''); $de = (int)($_POST['desde'] ?? -1); $T = (int)($_POST['total'] ?? 0);
            if (!$post || !preg_match('/^[0-9a-f]{24}$/', $id) || $de < 0 || $T < 1) json(['error' => 'Petición no válida.'], 400);
            if ($T > MAX_ARCHIVO) json(['error' => 'El archivo pesa más de 30 MB.'], 413);
            $f = DATOS . '/sube-' . hash('sha256', $yo['u'] . $id); $p = $_FILES['parte'] ?? []; $b = ($p['error'] ?? 1) === 0 && is_uploaded_file($p['tmp_name']) ? (string)file_get_contents($p['tmp_name']) : '';
            foreach (array_merge(glob(DATOS . '/sube-*') ?: [], glob(DATOS . '/baja-*') ?: []) as $x) if (filemtime($x) < time() - 86400) @unlink($x);
            clearstatcache(); $hay = is_file($f) ? filesize($f) : 0;
            if ($hay !== $de || $b === '' || $de + strlen($b) > $T) { @unlink($f); json(['error' => 'La subida se interrumpió. Vuelve a intentarlo.'], 409); }
            if (file_put_contents($f, $b, FILE_APPEND) !== strlen($b)) { @unlink($f); throw new RuntimeException('No hay espacio en el hosting para este archivo.'); }
            json($de + strlen($b) === $T ? ['ref' => publica($f)] : ['ok' => 1]);
        case 'info':
            if (!tokenBien()) json(['error' => 'La página caducó. Recárgala.'], 403);
            if (($_GET['red'] ?? '') === 'web') {
                $u = (string)($_GET['u'] ?? ''); if (strlen($u) > 600 || !preg_match('~^(?:[a-z0-9-]+\.)*(?:' . implode('|', array_map('preg_quote', MEDIOS)) . ')/[\w./%-]*$~i', $u)) json([]);
                session_write_close(); json(nota($u));
            }
            $id = (string)($_GET['id'] ?? ''); if (!preg_match('/^[\w-]{5,40}$/', $id)) json(['error' => 'Enlace no válido.'], 400); session_write_close(); set_time_limit(150);
            if (($_GET['red'] ?? '') === 'yt') { $r = json_decode(baja('https://www.youtube.com/oembed?format=json&url=' . rawurlencode("https://www.youtube.com/watch?v=$id"), 100000, 12), true); json(['t' => txt($r['title'] ?? '', 120)]); }
            $r = reel($id);
            if (($_GET['parte'] ?? '') === 'video') json(deInstagram($r['video']) ? ['vid' => publica(temporal(baja($r['video'], MAX_ARCHIVO, 120)))] : []);
            json(['t' => $r['t'], 'foto' => deInstagram($r['foto']) ? publica(temporal(baja($r['foto'], 8000000, 20))) : '', 'video' => $r['video'] !== '', 'solo' => $r['video'] === '']);
        case 'equipo':
            $p = (string)($_POST['que'] ?? '');
            if ($post) turno(function () use ($p, $yo) {
                $l = lee('usuarios'); $u = strtolower(txt($_POST['usuario'] ?? '', 80));
                if ($p === 'nueva') { $n = personaNueva($_POST); foreach ($l as $x) if ($x['u'] === $n['u']) throw new DomainException('Ese usuario ya existe.'); $l[] = $n; }
                elseif ($p === 'quita') { if ($u === $yo['u']) throw new DomainException(esJefa($l, $u) ? 'La cuenta de la administradora no se puede quitar.' : 'No puedes quitarte a ti. Pídeselo a otra persona del equipo.'); if (esJefa($l, $u)) throw new DomainException('Nadie puede quitar a la administradora.'); $l = array_values(array_filter($l, fn($x) => $x['u'] !== $u)); }
                elseif ($p === 'clave') { if (esJefa($l, $u) && $u !== $yo['u']) throw new DomainException('Solo la administradora puede cambiar su contraseña.'); foreach ($l as &$x) if ($x['u'] === $u) { $x['c'] = cifra((string)($_POST['clave'] ?? '')); if ($u === $yo['u']) $_SESSION['s'] = sello($x); } unset($x); }
                else throw new DomainException('Petición no válida.');
                anota('usuarios', $l);
            });
            json(['dicho' => ['nueva' => 'Persona añadida. Pásale su usuario y su contraseña.', 'quita' => 'Acceso quitado.', 'clave' => 'Contraseña cambiada.'][$p] ?? '',
                'gente' => array_map(fn($u, $i) => ['u' => $u['u'], 'n' => $u['n'], 'yo' => $u['u'] === $yo['u'], 'adm' => $i === 0], $l = lee('usuarios'), array_keys($l))]);
        /* lo que envía la gente desde la web (enviar.php) */
        case 'mensajes':
            if ($post) turno(function () {
                $l = lee('mensajes'); $id = (string)($_POST['id'] ?? ''); $q = (string)($_POST['que'] ?? '');
                foreach ($l as $i => $x) if ($x['id'] === $id) { if ($q === 'borra') { @unlink(DATOS . '/foto-' . $x['id']); array_splice($l, $i, 1); } else $l[$i]['ok'] = $q === 'listo'; anota('mensajes', $l); break; }
            });
            json(['mensajes' => lee('mensajes')]);
        case 'foto':
            $f = DATOS . '/foto-' . $id = (string)($_GET['id'] ?? ''); if (!preg_match('/^[0-9a-f]{24}$/', $id) || !is_file($f)) json(['error' => 'Esa foto ya no está.'], 404);
            header('Content-Type: image/' . (['jpg' => 'jpeg', 'png' => 'png', 'webp' => 'webp'][tipo($f)] ?? 'jpeg')); header("Content-Security-Policy: default-src 'none'"); header('Cache-Control: private, max-age=3600'); header('Content-Length: ' . filesize($f)); readfile($f); exit;
        /* volver la web a como estaba antes de un cambio; el estado actual también queda guardado, así que se puede deshacer */
        case 'copias':
            if ($post) turno(function () use ($yo) {
                $x = (string)($_POST['id'] ?? ''); if (!in_array("copias/$x", copias(), true)) throw new DomainException('Esa versión ya no está.');
                $f = RAIZ . '/contenido.json'; $d = lee("copias/$x")['d'] ?? []; $antes = json_decode((string)@file_get_contents($f), true); guardaCopia(is_array($antes) ? $antes : [], 'todo', $yo['n'], true);
                escribe($f, (string)json_encode($d ?: new stdClass(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); @chmod($f, 0644);
            });
            json(['copias' => array_map(function ($n) { $x = lee($n); return ['id' => basename($n), 'f' => $x['f'] ?? 0, 'n' => $x['n'] ?? '', 'k' => $x['k'] ?? []]; }, copias())]);
        default:
            /* la misma página que ve el público, con la intranet encima */
            $f = is_file(RAIZ . '/sacha-zaizoo-3.html') ? 'sacha-zaizoo-3.html' : 'index.html'; $h = (string)file_get_contents(RAIZ . "/$f"); $v = @filemtime(RAIZ . '/panel/editor.js');
            $d = json_encode(['url' => basename($_SERVER['SCRIPT_NAME']), 'token' => $_SESSION['token'], 'nombre' => $yo['n'], 'adm' => esJefa($gente, $yo['u']), 'n' => porVer()], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
            $h = (string)preg_replace('/<meta http-equiv="Content-Security-Policy" content="([^"]+)">\s*/', '', $h, 1, $csp); $no = base64_encode(random_bytes(16));
            if ($csp) header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$no'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
            $i = stripos($h, '<head>') + 6; $h = substr($h, 0, $i) . "<meta name=\"robots\" content=\"noindex\"><style>.ed-on body>*:not(.ed){visibility:hidden}</style><script nonce=\"$no\">window.SACHA_PANEL=$d;document.documentElement.classList.add('ed-on')</script>" . substr($h, $i);
            $i = strrpos($h, '</body>'); echo substr($h, 0, $i) . "<link rel=\"stylesheet\" href=\"panel/editor.css?v=$v\"><script src=\"panel/editor.js?v=$v\" defer></script>" . substr($h, $i);
    }
} catch (Throwable $x) { json(['error' => $x instanceof DomainException || $x instanceof RuntimeException ? $x->getMessage() : 'Algo falló en el servidor. Vuelve a intentarlo.'], $x instanceof DomainException ? 422 : 500); }
