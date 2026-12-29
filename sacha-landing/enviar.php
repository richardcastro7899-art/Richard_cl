<?php
/* ======================  LO QUE ENVÍA LA GENTE DESDE LA WEB  ======================
   Recibe los mensajes sobre animales y los apadrinamientos, y los deja en «Mensajes», dentro de la intranet.
   La web pide llamar primero al 911 o al 181: aquí llega qué les contestaron. Si la autoridad ya va, el mensaje es solo informativo.
   Aquí solo se puede entregar un mensaje: nadie puede leerlos ni cambiarlos sin entrar con su usuario. No se envía ningún correo. */
declare(strict_types=1);
require __DIR__ . '/panel/base.php';
const MAX_FOTO = 6291456, MAX_MENSAJES = 500, POR_PERSONA = 8, POR_DIA = 200;
header('X-Content-Type-Options: nosniff'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');

/* contra el abuso: 8 envíos por conexión cada 15 minutos y 200 al día en total */
function cabe(): bool {
    $ip = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? '')); $d = [];
    foreach (lee('envios') as $k => $l) { $l = array_values(array_filter($l, fn($t) => $t > time() - ($k === 'todos' ? 86400 : 900))); if ($l) $d[$k] = $l; }
    if (count($d[$ip] ?? []) >= POR_PERSONA || count($d['todos'] ?? []) >= POR_DIA) return false;
    $d[$ip][] = $d['todos'][] = time(); anota('envios', $d); return true;
}
function telefono(): string { $t = txt($_POST['tel'] ?? '', 30); if (!preg_match('/^[\d\s()+.-]+$/', $t) || strlen((string)preg_replace('/\D/', '', $t)) < 7) throw new DomainException('Escribe un teléfono válido.'); return $t; }
function pide(string $v, string $error): string { if ($v === '') throw new DomainException($error); return $v; }
/* varias líneas, sin caracteres de control */
function parrafo($v, int $n): string { $l = array_filter(array_map(fn($x) => txt($x, $n), preg_split('/\R/u', is_string($v) ? $v : '') ?: []), 'strlen'); $t = implode("\n", $l); preg_match('/^.{0,' . $n . '}/us', $t, $m); return $m[0] ?? ''; }

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json(['error' => 'Petición no válida.'], 405);
    $de = (string)parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST);
    if ($de === '' || strcasecmp($de, (string)preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '')) !== 0) json(['error' => 'Petición no válida.'], 403);
    if (!$_POST) throw new DomainException('La foto pesa demasiado. Envía el mensaje sin ella o con una más liviana.');
    if (txt($_POST['web'] ?? '', 200) !== '') json(['ok' => 1]);   // casilla invisible: solo la llenan los programas de spam
    if (!prepara()) throw new RuntimeException('No se pudo guardar.');

    $m = ['id' => bin2hex(random_bytes(12)), 'f' => time(), 'ok' => false, 'nombre' => pide(txt($_POST['nombre'] ?? '', 80), 'Escribe tu nombre.')];
    $foto = '';
    if (($_POST['tipo'] ?? '') === 'reporte') {
        $tel = telefono(); $aut = (string)($_POST['aut'] ?? ''); if (!in_array($aut, ['van', 'nocontestan', 'nopueden'], true)) throw new DomainException('Cuéntanos qué te dijeron en el 911 o en el 181.');
        $gps = preg_match('/^-?\d{1,2}\.\d{3,6},-?\d{1,3}\.\d{3,6}$/', (string)($_POST['gps'] ?? '')) ? $_POST['gps'] : ''; $lugar = txt($_POST['lugar'] ?? '', 200);
        if ($gps === '') pide($lugar, 'Indica dónde está el animal.');
        $m += ['tipo' => 'reporte', 'situacion' => txt($_POST['situacion'] ?? '', 80), 'animal' => txt($_POST['animal'] ?? '', 80), 'lugar' => $lugar, 'gps' => $gps, 'detalle' => parrafo($_POST['detalle'] ?? '', 1000), 'tel' => $tel, 'aut' => $aut];
        $p = $_FILES['foto'] ?? null;
        if ($p && ($p['error'] ?? 4) !== 4) {
            if ($p['error'] !== 0 || !is_uploaded_file($p['tmp_name']) || $p['size'] > MAX_FOTO) throw new DomainException('La foto pesa demasiado. Envía el mensaje sin ella o con una más liviana.');
            if (!in_array(tipo($p['tmp_name']), ['jpg', 'png', 'webp'], true)) throw new DomainException('Esa foto no se pudo abrir. Usa una JPG o PNG.');
            $foto = $p['tmp_name'];
        }
    } elseif (($_POST['tipo'] ?? '') === 'apadrina') {
        $tel = telefono();
        $x = (int)($_POST['monto'] ?? 0); if ($x < 1 || $x > 99999) throw new DomainException('Elige un monto.');
        $m += ['tipo' => 'apadrina', 'paciente' => pide(txt($_POST['paciente'] ?? '', 40), 'Elige a un paciente.'), 'especie' => txt($_POST['especie'] ?? '', 40), 'monto' => $x, 'tel' => $tel];
    } else throw new DomainException('Petición no válida.');

    turno(function () use (&$m, $foto) {
        if (!cabe()) throw new DomainException('Recibimos muchos mensajes seguidos desde tu conexión. Escríbenos por WhatsApp, por favor.');
        $l = lee('mensajes');
        while (count($l) >= MAX_MENSAJES) {   // primero salen los más antiguos ya atendidos o informativos; los pendientes no se borran solos
            $i = null; foreach ($l as $k => $x) if (!pendiente($x)) $i = $k; if ($i === null) throw new DomainException('La bandeja está llena. Escríbenos por WhatsApp, por favor.');
            @unlink(DATOS . '/foto-' . $l[$i]['id']); array_splice($l, $i, 1);
        }
        if ($foto) { if (!move_uploaded_file($foto, DATOS . '/foto-' . $m['id'])) throw new RuntimeException('No se pudo guardar.'); @chmod(DATOS . '/foto-' . $m['id'], 0600); $m['foto'] = true; }
        array_unshift($l, $m); anota('mensajes', $l);
    });

    json(['ok' => 1]);
} catch (Throwable $x) { json(['error' => $x instanceof DomainException ? $x->getMessage() : 'No se pudo guardar.'], $x instanceof DomainException ? 422 : 500); }
