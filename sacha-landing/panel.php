<?php
/* ======================  PANEL DE SACHA  ======================
   Solo el equipo de Sacha puede cambiar la web. Aquí se comprueba el usuario y la contraseña; la página pública
   no tiene botones ni código de edición. Funciona en cualquier hosting con PHP 7.4 o superior, sin base de datos.
   Los usuarios quedan en panel/datos/, los cambios en contenido.json y las fotos y videos en assets/editor/. */
declare(strict_types=1);
const RAIZ = __DIR__, DATOS = RAIZ . '/panel/datos', SUBIDAS = 'assets/editor';
const SECCIONES = ['animales', 'pacientes', 'videos', 'reels', 'prensa'];
const MEDIOS = ['expreso.ec', 'extra.ec', 'eluniverso.com', 'elcomercio.com', 'primicias.ec', 'vistazo.com', 'eltelegrafo.com.ec', 'ecuavisa.com', 'teleamazonas.com', 'mongabay.com', 'gk.city', 'metroecuador.com.ec', 'lahora.com.ec', 'elmercurio.com.ec', 'larepublica.ec', 'kchcomunicacion.com', 'orato.world'];   // solo de estos sitios se lee el titular
const MAX_ARCHIVO = 31457280, MAX_SECCION = 262144, HORAS = 12;
const TAPA = "<?php http_response_code(404); exit; ?>\n";   // así, un archivo de datos nunca muestra su contenido
ini_set('display_errors', '0');

/* ---------- datos ---------- */
function escribe(string $f, string $txt): void {
    $t = dirname($f) . '/t' . bin2hex(random_bytes(6)) . '.php';
    if (@file_put_contents($t, $txt) === false || !@rename($t, $f)) { @unlink($t); throw new RuntimeException('El hosting no deja escribir en la carpeta de la web. Revisa sus permisos.'); }
}
function lee(string $n): array { $x = @file_get_contents(DATOS . "/$n.php"); $d = $x ? json_decode(substr($x, strlen(TAPA)), true) : null; return is_array($d) ? $d : []; }
function anota(string $n, array $d): void { escribe(DATOS . "/$n.php", TAPA . json_encode($d, JSON_UNESCAPED_UNICODE)); }
function turno(callable $f) { $c = fopen(DATOS . '/cerrojo', 'c'); if (!$c) throw new RuntimeException('El hosting no deja escribir en panel/datos.'); flock($c, LOCK_EX); try { return $f(); } finally { flock($c, LOCK_UN); fclose($c); } }
function prepara(): bool {
    if (!is_dir(DATOS) && !@mkdir(DATOS, 0755, true)) return false;
    if (!is_file(DATOS . '/.htaccess')) @file_put_contents(DATOS . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    if (!is_file(DATOS . '/index.php')) @file_put_contents(DATOS . '/index.php', TAPA);
    if (!is_file(RAIZ . '/contenido.json')) @file_put_contents(RAIZ . '/contenido.json', '{}');
    return is_writable(DATOS) && is_writable(RAIZ);
}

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
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function txt($v, int $n): string { $v = is_string($v) ? trim(preg_replace('/\s+/u', ' ', $v) ?? '') : ''; preg_match('/^.{0,' . $n . '}/us', $v, $m); return $m[0] ?? ''; }
function json($d, int $c = 200): void { http_response_code($c); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function va(string $a = ''): void { header('Location: ' . basename($_SERVER['SCRIPT_NAME']) . ($a ? "?a=$a" : ''), true, 303); exit; }
function campo(string $n, string $l, string $tipo = 'text', string $auto = 'off', string $v = '', string $ayuda = ''): string {
    return "<label for=\"$n\">" . e($l) . "</label><input id=\"$n\" name=\"$n\" type=\"$tipo\" autocomplete=\"$auto\" value=\"" . e($v) . '" required' . ($ayuda ? " aria-describedby=\"$n-a\"" : '') . '>' . ($ayuda ? "<small id=\"$n-a\">" . e($ayuda) . '</small>' : '');
}
function hoja(string $titulo, string $cuerpo, string $error = '', bool $ancha = false): void {
    $v = @filemtime(RAIZ . '/panel/acceso.css');
    header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . e($titulo) . ' · Panel de Sacha</title><link rel="stylesheet" href="panel/acceso.css?v=' . $v . '"></head><body' . ($ancha ? ' class="is-ancha"' : '') . '><main><img class="logo" src="assets/logo/sacha-logo.svg" alt="Proyecto Sacha" width="150" height="56"><h1>' . e($titulo) . '</h1>'
        . (!https() && !esLocal() ? '<p class="mal">Esta dirección no es segura. Entra con https:// para proteger tu contraseña.</p>' : '') . ($error ? '<p class="mal" role="alert">' . e($error) . '</p>' : '') . $cuerpo . '</main><script src="panel/acceso.js?v=' . $v . '"></script></body></html>';
    exit;
}
function oculto(): string { return '<input type="hidden" name="token" value="' . e($_SESSION['token']) . '">'; }

/* ---------- personas ---------- */
function personaNueva(array $p): array {
    $u = strtolower(txt($p['usuario'] ?? '', 80)); $n = txt($p['nombre'] ?? '', 40); $c = (string)($p['clave'] ?? '');
    if ($n === '') throw new DomainException('Escribe el nombre.');
    if (!preg_match('/^[a-z0-9._@+-]{3,80}$/', $u)) throw new DomainException('El usuario puede ser un correo o un nombre corto, sin espacios ni tildes.');
    return ['u' => $u, 'n' => $n, 'c' => cifra($c)];
}
function cifra(string $c): string { if (strlen($c) < 10) throw new DomainException('La contraseña debe tener al menos 10 caracteres.'); if (strlen($c) > 72) throw new DomainException('La contraseña es demasiado larga.'); return password_hash($c, PASSWORD_DEFAULT); }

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
    $h = baja("https://www.instagram.com/p/$id/embed/captioned/", 4000000, 20); $m = [];
    $x = preg_match('/"contextJSON"\s*:\s*"((?:[^"\\\\]++|\\\\.)*+)"/', $h, $m) ? json_decode((string)json_decode('"' . $m[1] . '"'), true) : null;
    $p = $x['gql_data']['shortcode_media'] ?? []; $foto = preg_match('/class="EmbeddedMediaImage"[^>]*src="(https:[^"]+)"/', $h, $m) ? html_entity_decode($m[1]) : ($p['display_url'] ?? '');
    $t = (string)($p['edge_media_to_caption']['edges'][0]['node']['text'] ?? '');
    $t = trim(preg_replace('/\s+/u', ' ', preg_replace('/[#@][\w.]+|[^\p{L}\p{N}\p{P}\s$%+]/u', '', strtok($t, "\n") ?: '')));   // primera línea, sin etiquetas ni emojis
    if (preg_match('/^(.{12,70}?[!?]|.{12,70}?(?=[,.:;]))(\s|[,.:;]|$)/u', $t, $m)) $t = $m[1]; elseif (preg_match('/^.{71}/u', $t) && preg_match('/^(.{1,64})\s/u', $t, $m)) $t = $m[1];
    return ['t' => txt(rtrim($t, '.'), 90), 'foto' => $foto, 'video' => $p['video_url'] ?? ''];
}

/* ---------- archivos: se aceptan por su contenido, nunca por su nombre ---------- */
function tipo(string $f): string {
    $b = (string)file_get_contents($f, false, null, 0, 16);
    if (substr($b, 0, 4) === 'RIFF' && substr($b, 8, 4) === 'WEBP') $x = 'webp'; elseif (substr($b, 0, 3) === "\xFF\xD8\xFF") $x = 'jpg'; elseif (substr($b, 0, 8) === "\x89PNG\r\n\x1A\n") $x = 'png';
    elseif (substr($b, 4, 4) === 'ftyp') return 'mp4'; elseif (substr($b, 0, 4) === "\x1A\x45\xDF\xA3") return 'webm'; else return '';
    return @getimagesize($f) ? $x : '';
}
function publica(string $f): string {
    $x = tipo($f); if (!$x) { @unlink($f); throw new DomainException('Ese archivo no es una foto ni un video MP4.'); }
    if (!is_dir(RAIZ . '/' . SUBIDAS)) @mkdir(RAIZ . '/' . SUBIDAS, 0755, true);
    $n = SUBIDAS . '/' . date('ymd') . '-' . bin2hex(random_bytes(6)) . ".$x";
    if (!@rename($f, RAIZ . "/$n")) throw new RuntimeException('El hosting no deja escribir en assets/editor.');
    @chmod(RAIZ . "/$n", 0644); return $n;
}
function temporal(string $txt): string { $f = DATOS . '/baja-' . bin2hex(random_bytes(8)); if (file_put_contents($f, $txt) === false) throw new RuntimeException('El hosting no deja escribir en panel/datos.'); return $f; }

/* ====================== acciones ====================== */
$a = (string)($_GET['a'] ?? ''); $post = $_SERVER['REQUEST_METHOD'] === 'POST';
if (!prepara()) hoja('Falta un permiso', '<p>El hosting no deja escribir en la carpeta de la web. En el administrador de archivos, da permiso de escritura (755) a la carpeta del sitio y a <b>panel/</b>, y recarga esta página.</p>');
$gente = lee('usuarios');

/* primera vez: solo quien tiene acceso al hosting puede leer el código y crear la primera cuenta */
if (!$gente) {
    $f = DATOS . '/codigo.php'; $m = [];
    if (!is_file($f)) escribe($f, "<?php exit; /*\n\n   Código para crear la primera cuenta del panel:\n\n   " . strtoupper(bin2hex(random_bytes(4))) . '-' . strtoupper(bin2hex(random_bytes(4))) . "\n\n*/\n");
    preg_match('/[0-9A-F]{8}-[0-9A-F]{8}/', (string)file_get_contents($f), $m); $error = '';
    if ($post) {
        try {
            if (!tokenBien()) throw new DomainException('La página caducó. Vuelve a intentarlo.');
            if (frenado('primera')) throw new DomainException('Demasiados intentos. Espera 15 minutos.');
            if (!hash_equals($m[0] ?? random_bytes(8), strtoupper(txt($_POST['codigo'] ?? '', 40)))) { fallo('primera'); throw new DomainException('El código no coincide con el del archivo.'); }
            $u = personaNueva($_POST); turno(function () use ($u) { if (lee('usuarios')) throw new DomainException('Ya existe una cuenta.'); anota('usuarios', [$u]); }); @unlink($f); abreSesion($u); va();
        } catch (Exception $x) { $error = $x->getMessage(); }
    }
    hoja('Crea la primera cuenta', '<p>En el administrador de archivos del hosting, abre <b>panel/datos/codigo.php</b> y copia el código. Así confirmamos que la web es tuya.</p><form method="post">' . oculto() . campo('codigo', 'Código del archivo', 'text', 'off', (string)($_POST['codigo'] ?? '')) . campo('nombre', 'Tu nombre', 'text', 'name', (string)($_POST['nombre'] ?? '')) . campo('usuario', 'Usuario o correo', 'text', 'username', (string)($_POST['usuario'] ?? '')) . campo('clave', 'Contraseña', 'password', 'new-password', '', 'Al menos 10 caracteres. Una frase larga es fácil de recordar.') . '<button>Crear la cuenta</button></form>', $error);
}

$yo = yo();
if (!$yo) {
    if (in_array($a, ['guardar', 'subir', 'info', 'hola', 'salir'], true)) json(['error' => 'Tu sesión terminó. Vuelve a entrar: tus cambios sin guardar te esperan.'], 401);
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
    hoja('Panel de Sacha', '<p>Entra para cambiar las fotos, los pacientes, los videos, los reels y las noticias de la web.</p><form method="post">' . oculto() . campo('usuario', 'Usuario o correo', 'text', 'username', (string)($_POST['usuario'] ?? '')) . campo('clave', 'Contraseña', 'password', 'current-password') . '<button>Entrar</button></form><p class="nota">¿Olvidaste tu contraseña? Pide a otra persona del equipo que te ponga una nueva.</p><p class="nota">El panel usa una cookie solo para mantener tu sesión abierta.</p>', $error);
}

/* desde aquí, todo es del equipo de Sacha */
if ($post && !tokenBien()) { if ($a === 'equipo') va('equipo'); json(['error' => 'La página caducó. Recárgala.'], 403); }
try {
    switch ($a) {
        case 'hola': $_SESSION['h'] = time(); json(['ok' => 1]);
        case 'salir': if (!$post) va(); $_SESSION = []; session_destroy(); json(['ok' => 1]);
        case 'guardar':
            if (!$post) json(['error' => 'Petición no válida.'], 400);
            $b = (string)file_get_contents('php://input'); $j = strlen($b) > 2 * MAX_SECCION ? null : json_decode($b, true, 24); $k = $j['k'] ?? ''; $c = $j['c'] ?? null;
            if (!is_array($j) || !in_array($k, SECCIONES, true) || !($c === null || is_array($c)) || strlen((string)json_encode($c)) > MAX_SECCION) json(['error' => 'No se pudo leer el cambio.'], 400);
            $l = $c === null ? [] : ($c[$k === 'videos' ? 'grupos' : 'lista'] ?? null); if (!is_array($l) || $l !== array_values($l)) json(['error' => 'El cambio llegó incompleto. Vuelve a guardarlo.'], 400);
            turno(function () use ($k, $c, $j) {
                $f = RAIZ . '/contenido.json'; $d = json_decode((string)@file_get_contents($f), true); if (!is_array($d)) $d = [];
                if (json_encode($d[$k] ?? null) !== json_encode($j['antes'] ?? null)) json(['error' => 'Otra persona del equipo cambió esta sección mientras editabas. Copia tus textos, descarta y recarga para ver los suyos.'], 409);
                if ($c === null) unset($d[$k]); else $d[$k] = $c;
                escribe($f, (string)json_encode($d ?: new stdClass(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); @chmod($f, 0644);
                /* borra subidas que ya no usa la web, después de dos días */
                $t = (string)file_get_contents($f); foreach (glob(RAIZ . '/' . SUBIDAS . '/[0-9]*-*.*') ?: [] as $x) if (strpos($t, SUBIDAS . '/' . basename($x)) === false && filemtime($x) < time() - 172800) @unlink($x);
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
            $error = ''; $p = (string)($_POST['que'] ?? '');
            if ($post) {
                try {
                    turno(function () use ($p, &$yo) {
                        $l = lee('usuarios'); $u = strtolower(txt($_POST['usuario'] ?? '', 80));
                        if ($p === 'nueva') { $n = personaNueva($_POST); foreach ($l as $x) if ($x['u'] === $n['u']) throw new DomainException('Ese usuario ya existe.'); $l[] = $n; }
                        elseif ($p === 'quita') { if ($u === $yo['u']) throw new DomainException('No puedes quitarte a ti. Pídeselo a otra persona del equipo.'); $l = array_values(array_filter($l, fn($x) => $x['u'] !== $u)); }
                        elseif ($p === 'clave') { foreach ($l as &$x) if ($x['u'] === $u) { $x['c'] = cifra((string)($_POST['clave'] ?? '')); if ($u === $yo['u']) $_SESSION['s'] = sello($x); } unset($x); }
                        anota('usuarios', $l);
                    });
                    $_SESSION['dicho'] = ['nueva' => 'Persona añadida. Pásale su usuario y su contraseña.', 'quita' => 'Acceso quitado.', 'clave' => 'Contraseña cambiada.'][$p] ?? ''; va('equipo');
                } catch (DomainException $x) { $error = $x->getMessage(); }
            }
            $h = ''; foreach (lee('usuarios') as $u) $h .= '<li><div><b>' . e($u['n']) . ($u['u'] === $yo['u'] ? ' (tú)' : '') . '</b><span>' . e($u['u']) . '</span></div><details><summary>' . ($u['u'] === $yo['u'] ? 'Cambiar mi contraseña' : 'Cambiar acceso') . '</summary><form method="post">' . oculto() . '<input type="hidden" name="que" value="clave"><input type="hidden" name="usuario" value="' . e($u['u']) . '"><label>Nueva contraseña<input name="clave" type="password" autocomplete="new-password" minlength="10" required></label><button>Guardar contraseña</button></form>' . ($u['u'] === $yo['u'] ? '' : '<form method="post" data-confirma="¿Seguro? Toca otra vez">' . oculto() . '<input type="hidden" name="que" value="quita"><input type="hidden" name="usuario" value="' . e($u['u']) . '"><button class="suave">Quitar acceso</button></form>') . '</details></li>';
            $dicho = $_SESSION['dicho'] ?? ''; unset($_SESSION['dicho']); $n = $p === 'nueva' && $error;
            hoja('Equipo', ($dicho ? '<p class="bien" role="status">' . e($dicho) . '</p>' : '') . '<p>Solo estas personas pueden cambiar la web.</p><ul>' . $h . '</ul><h2>Añadir a alguien del equipo</h2><form method="post">' . oculto() . '<input type="hidden" name="que" value="nueva">' . campo('nombre', 'Nombre', 'text', 'off', $n ? (string)$_POST['nombre'] : '') . campo('usuario', 'Usuario o correo', 'text', 'off', $n ? (string)$_POST['usuario'] : '') . campo('clave', 'Contraseña para empezar', 'password', 'new-password', '', 'Al menos 10 caracteres. Podrá cambiarla después.') . '<button>Añadir</button></form><p class="nota"><a href="' . e(basename($_SERVER['SCRIPT_NAME'])) . '">Volver al panel</a></p>', $error, true);
        default:
            /* la misma página que ve el público, con el editor añadido */
            $f = is_file(RAIZ . '/sacha-zaizoo-3.html') ? 'sacha-zaizoo-3.html' : 'index.html'; $h = (string)file_get_contents(RAIZ . "/$f"); $v = @filemtime(RAIZ . '/panel/editor.js');
            $d = json_encode(['url' => basename($_SERVER['SCRIPT_NAME']), 'token' => $_SESSION['token'], 'nombre' => $yo['n']], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
            $i = stripos($h, '<head>') + 6; $h = substr($h, 0, $i) . "<meta name=\"robots\" content=\"noindex\"><script>window.SACHA_PANEL=$d</script>" . substr($h, $i);
            $i = strrpos($h, '</body>'); echo substr($h, 0, $i) . "<link rel=\"stylesheet\" href=\"panel/editor.css?v=$v\"><script src=\"panel/editor.js?v=$v\"></script>" . substr($h, $i);
    }
} catch (Throwable $x) { json(['error' => $x instanceof DomainException || $x instanceof RuntimeException ? $x->getMessage() : 'Algo falló en el servidor. Vuelve a intentarlo.'], $x instanceof DomainException ? 422 : 500); }
