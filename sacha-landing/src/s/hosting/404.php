<?php http_response_code(404); $b = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/') . '/'; ?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<base href="<?= htmlspecialchars($b, ENT_QUOTES) ?>">
<title>No encontramos esta página | Fundación Proyecto Sacha</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>
@font-face{font-family:"Oktah Round";src:url(assets/fonts/OktahRound-web.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Myriad Pro";src:url(assets/fonts/MyriadPro-Regular.woff2) format("woff2");font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;align-content:center;gap:18px;padding:32px max(24px,8vw);background:#22352B;color:#DCE8E0;font:400 19px/1.5 "Myriad Pro","Segoe UI",Arial,sans-serif}
img{width:150px;height:auto;margin-bottom:14px}h1,a{font-family:"Oktah Round","Segoe UI",sans-serif;font-weight:600}h1{margin:0;color:#fff;font-size:clamp(34px,5vw,60px);line-height:1.06;letter-spacing:-.03em;max-width:16ch}p{margin:0;max-width:46ch}
nav{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}a{display:inline-flex;align-items:center;min-height:50px;padding:0 26px;border-radius:999px;background:#D9B97A;color:#1F3228;font-size:17px;text-decoration:none}a+a{background:none;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45);color:#fff}a:hover{background:#fff;color:#1F3228}a:focus-visible{outline:3px solid #fff;outline-offset:3px}
</style>
</head>
<body>
<img src="assets/logo/sacha-logo-arena.svg" alt="Proyecto Sacha" width="150" height="56">
<h1>No encontramos esta página</h1>
<p>Puede que el enlace haya cambiado. Si encontraste un animal silvestre, llámanos o entra a la web para reportarlo.</p>
<nav><a href="./">Ir a la web</a><a href="tel:+593990236203">Llamar al 099 023 6203</a></nav>
</body>
</html>
