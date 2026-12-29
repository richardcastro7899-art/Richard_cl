<?php
/* Lo que comparten intranet.php (el equipo) y enviar.php (los formularios de la web): guardar datos, limpiar textos y revisar archivos. */
declare(strict_types=1);
if (count(get_included_files()) === 1) { http_response_code(404); exit; }
define('RAIZ', dirname(__DIR__)); define('DATOS', RAIZ . '/panel/datos'); const SUBIDAS = 'assets/editor';
const TAPA = "<?php http_response_code(404); exit; ?>\n";   // así, un archivo de datos nunca muestra su contenido
ini_set('display_errors', '0');

/* ---------- datos ---------- */
function escribe(string $f, string $txt): void {
    $t = dirname($f) . '/t' . bin2hex(random_bytes(6)) . '.php';
    if (@file_put_contents($t, $txt) === false || !@rename($t, $f)) { @unlink($t); throw new RuntimeException('El hosting no deja escribir en la carpeta de la web. Revisa sus permisos.'); }
}
function lee(string $n): array { $x = @file_get_contents(DATOS . "/$n.php"); $d = $x ? json_decode(substr($x, strlen(TAPA)), true) : null; return is_array($d) ? $d : []; }
function anota(string $n, array $d): void { escribe(DATOS . "/$n.php", TAPA . json_encode($d, JSON_UNESCAPED_UNICODE)); }
/* necesita al equipo: ni atendido, ni solo informativo (la autoridad ya va por el animal) */
function pendiente(array $m): bool { return !$m['ok'] && ($m['aut'] ?? '') !== 'van'; }
function turno(callable $f) { $c = fopen(DATOS . '/cerrojo', 'c'); if (!$c) throw new RuntimeException('El hosting no deja escribir en panel/datos.'); flock($c, LOCK_EX); try { return $f(); } finally { flock($c, LOCK_UN); fclose($c); } }
function prepara(): bool {
    if (!is_dir(DATOS) && !@mkdir(DATOS, 0755, true)) return false;
    if (!is_file(DATOS . '/.htaccess')) @file_put_contents(DATOS . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    if (!is_file(DATOS . '/index.php')) @file_put_contents(DATOS . '/index.php', TAPA);
    if (!is_file(RAIZ . '/contenido.json')) @file_put_contents(RAIZ . '/contenido.json', '{}');
    return is_writable(DATOS) && is_writable(RAIZ);
}

/* ---------- respuestas ---------- */
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function txt($v, int $n): string { $v = is_string($v) ? trim(preg_replace('/\s+/u', ' ', $v) ?? '') : ''; preg_match('/^.{0,' . $n . '}/us', $v, $m); return $m[0] ?? ''; }
function json($d, int $c = 200): void { http_response_code($c); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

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
