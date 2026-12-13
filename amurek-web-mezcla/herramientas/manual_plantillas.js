/* AMUREK · plantillas de ejemplo para el manual de marca (posts, carrusel, historia, reel, presentación y firma).
   Uso, desde amurek-web-mezcla:  node herramientas/manual_plantillas.js
   Necesita las capturas de manual/img/ (tex-humo, tex-relieve, tex-cierre, web-entrada-2) y Playwright. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const W = path.resolve(__dirname, '..') + '/', O = W + 'manual/plantillas/';
fs.mkdirSync(O, { recursive: true });
const b64 = (p) => fs.readFileSync(W + p).toString('base64');
const fuente = (n) => `url(data:font/woff2;base64,${b64('assets/fonts/' + n)})`;
const img = (p) => `url(data:image/png;base64,${b64(p)})`;
const html = fs.readFileSync(W + 'index.html', 'utf8');
const WM = html.match(/<symbol id="wordmark"[\s\S]*?<\/symbol>/)[0];
const ISO = 'M147.24,198.53A56.085 56.085 0 1 1 186.66,144.97V201.06H160.54V144.97A29.965 29.965 0 1 0 147.24,169.88Z';
const iso = (px, f = '#F5F5F3', d = '#74EDC0') => `<svg width="${px}" height="${px}" viewBox="74.49 88.89 112.17 112.17"><path d="${ISO}" fill="${f}"/><circle cx="130.57" cy="144.97" r="13.06" fill="${d}"/></svg>`;
const marca = (w, f = '#F5F5F3', d = '#74EDC0') => `<svg width="${w}" height="${w*146.85/682.87}" viewBox="0 0 682.87 146.85" style="color:${f};display:block"><style>.wm-dot{fill:${d}}</style><use href="#wordmark" width="682.87" height="146.85"/></svg>`;
/* los glifos de la página Servicios, en -1..1 (b en papel o tinta, a en menta) */
const GLIFO = {
  branding: `<circle r=".74" fill="none" stroke="{B}" stroke-width=".17"/><circle r=".27" fill="{A}"/>`,
  audiovisual: `<rect x="-.9" y="-.6" width="1.8" height="1.2" rx=".16" fill="none" stroke="{B}" stroke-width=".15"/><path d="M-.2-.32V.32L.34 0Z" fill="{A}"/>`,
};
const glifo = (n, px, B, A) => `<svg width="${px}" height="${px}" viewBox="-1.1 -1.1 2.2 2.2">${GLIFO[n].replace(/\{B\}/g, B).replace(/\{A\}/g, A)}</svg>`;

const CSS = `
@font-face{font-family:ID;src:${fuente('interdisplay-600-latin.woff2')};font-weight:600}
@font-face{font-family:IN;src:${fuente('inter-latin.woff2')};font-weight:100 900}
@font-face{font-family:RM;src:${fuente('robotomono-latin.woff2')}}
*{box-sizing:border-box;margin:0}body{margin:0}
.f{position:relative;overflow:hidden;background:#0A0A0A;color:#F5F5F3;font-family:IN}
.papel{background:#F5F5F3;color:#0A0A0A}.menta{background:#74EDC0;color:#0A0A0A}
.k{font:400 26px RM;letter-spacing:.08em;text-transform:uppercase;display:flex;align-items:center;gap:16px;opacity:.78}
.k:before{content:"";width:12px;height:12px;border-radius:50%;background:#74EDC0}
.papel .k:before{background:#119C69}.menta .k:before{background:#0A0A0A}
.h{font:600 104px/1.02 ID;letter-spacing:-.035em}.h i{font-style:normal;color:#74EDC0}
.papel .h i{color:#119C69}.menta .h i{color:#0A0A0A}
.p{font:400 34px/1.45 IN;opacity:.72;max-width:760px}
.m{font:400 24px RM;letter-spacing:.08em;opacity:.55}
.ln{height:2px;background:currentColor;opacity:.16}
.abs{position:absolute}
.btn{display:inline-flex;align-items:center;gap:18px;background:#0A0A0A;color:#F5F5F3;font:600 30px IN;padding:24px 34px;border-radius:10px}
.btn:after{content:"";width:12px;height:12px;border-radius:50%;background:#74EDC0}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
`;
const P = {
  'post-titular': [1080, 1350, `<div class="f" style="width:1080px;height:1350px">
    <div class="bg" style="background-image:${img('manual/img/tex-humo.png')};top:auto;height:620px;opacity:.85;-webkit-mask-image:linear-gradient(transparent,#000 55%)"></div>
    <div class="abs k" style="left:88px;top:96px">Qué hacemos</div>
    <div class="abs h" style="left:88px;top:200px">Tu idea merece<br>una marca que<br>se note<i>.</i></div>
    <div class="abs" style="left:88px;bottom:88px">${iso(64)}</div>
    <div class="abs m" style="right:88px;bottom:104px">amurek.com</div></div>`],
  'post-servicio': [1080, 1350, `<div class="f papel" style="width:1080px;height:1350px">
    <div class="abs" style="left:80px;top:96px">${glifo('branding', 150, '#0A0A0A', '#119C69')}</div>
    <div class="abs k" style="left:88px;top:640px">Servicio</div>
    <div class="abs h" style="left:88px;top:700px">Branding<i>.</i></div>
    <div class="abs p" style="left:88px;top:850px">Construimos marcas con una idea clara: identidad, voz y sistema visual que se reconocen y se recuerdan.</div>
    <div class="abs ln" style="left:88px;right:88px;bottom:150px"></div>
    <div class="abs m" style="left:88px;bottom:96px">Estrategia · Naming · Logotipo · Manual</div>
    <div class="abs" style="right:88px;bottom:88px">${iso(48, '#0A0A0A', '#119C69')}</div></div>`],
  'carrusel-portada': [1080, 1350, `<div class="f" style="width:1080px;height:1350px">
    <div class="bg" style="background-image:${img('manual/img/tex-relieve.png')};top:520px;height:700px;background-size:contain;background-repeat:no-repeat"></div>
    <div class="abs k" style="left:88px;top:96px">Proceso</div>
    <div class="abs h" style="left:88px;top:200px">Cómo trabajamos<br>contigo<i>.</i></div>
    <div class="abs m" style="right:88px;bottom:96px;opacity:.8">Desliza →</div>
    <div class="abs" style="left:88px;bottom:88px">${iso(48)}</div></div>`],
  'carrusel-interior': [1080, 1350, `<div class="f papel" style="width:1080px;height:1350px">
    <div class="abs k" style="left:88px;top:96px">Pensamos</div>
    <div class="abs h" style="left:88px;top:560px">Pensamos<br>tu idea<i>.</i></div>
    <div class="abs p" style="left:88px;top:800px">Una conversación para entender tu negocio, a tu público y lo que quieres lograr.</div>
    <div class="abs ln" style="left:88px;right:88px;bottom:150px"></div>
    <div class="abs m" style="left:88px;bottom:96px">Pensamos · Conectamos · Damos forma · Lanzamos</div></div>`],
  'post-llamado': [1080, 1350, `<div class="f menta" style="width:1080px;height:1350px">
    <div class="bg" style="background-image:${img('manual/img/tex-cierre.png')};background-position:center bottom;top:auto;height:760px"></div>
    <div class="abs k" style="left:88px;top:96px">Hablemos</div>
    <div class="abs h" style="left:88px;top:200px">Empecemos<br>tu proyecto<i>.</i></div>
    <div class="abs p" style="left:88px;top:440px;opacity:.8">Cuéntanos tu idea. Te respondemos con una propuesta clara y los siguientes pasos.</div>
    <div class="abs" style="left:88px;top:640px"><span class="btn">Cotiza tu proyecto</span></div></div>`],
  'historia': [1080, 1920, `<div class="f" style="width:1080px;height:1920px">
    <canvas class="trama-iso" data-cx="540" data-cy="640" data-s="430" width="1080" height="1000" style="position:absolute;left:0;top:0"></canvas>
    <div class="abs h" style="left:0;right:0;top:1000px;text-align:center;font-size:96px">¿Qué quieres<br>crear<i>?</i></div>
    <div class="abs" style="left:0;right:0;top:1290px;display:flex;flex-wrap:wrap;justify-content:center;gap:22px 40px;padding:0 120px">
      ${['Una marca', 'Un video', 'Redes y contenido', 'Una campaña', 'Una web'].map((t) => `<span class="k" style="font-size:30px;opacity:.85">${t}</span>`).join('')}</div>
    <div class="abs m" style="left:0;right:0;bottom:250px;text-align:center">amurek.com</div></div>`],
  'portada-reel': [1080, 1920, `<div class="f" style="width:1080px;height:1920px">
    <div class="bg" style="background-image:${img('manual/img/tex-humo.png')};background-size:auto 100%;opacity:.9"></div>
    <div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(10,10,10,.92) 0 28%,rgba(10,10,10,0) 60%)"></div>
    <div class="abs k" style="left:0;right:0;top:720px;justify-content:center">Reels</div>
    <div class="abs h" style="left:0;right:0;top:800px;text-align:center;font-size:96px">Contenido que<br>detiene el scroll<i>.</i></div>
    <div class="abs" style="left:0;right:0;bottom:260px;display:flex;justify-content:center">${iso(60)}</div></div>`],
  'presentacion': [1920, 1080, `<div class="f papel" style="width:1920px;height:1080px">
    <div class="abs" style="left:120px;top:96px">${marca(220, '#0A0A0A', '#119C69')}</div>
    <div class="abs m" style="right:120px;top:108px">Propuesta · 2026</div>
    <div class="abs k" style="left:120px;top:380px">Qué hacemos</div>
    <div class="abs h" style="left:120px;top:440px;font-size:120px">Tu idea merece<br>una marca que se note<i>.</i></div>
    <div class="abs p" style="right:120px;top:720px;max-width:560px;font-size:28px">Te ayudamos a que la gente te reconozca, te recuerde y te elija. Estrategia, diseño, video y web que cuentan la misma historia.</div>
    <div class="abs ln" style="left:120px;right:120px;bottom:120px"></div>
    <div class="abs m" style="left:120px;bottom:72px">amurek.com</div></div>`],
  'firma-correo': [1200, 320, `<div class="f papel" style="width:1200px;height:320px;padding:64px 72px;display:flex;align-items:center;gap:56px">
    ${iso(150, '#0A0A0A', '#119C69')}
    <div style="border-left:2px solid rgba(10,10,10,.14);padding-left:56px">
      <div style="font:600 44px ID;letter-spacing:-.02em">Nombre Apellido<span style="color:#119C69">.</span></div>
      <div class="m" style="opacity:.7;margin-top:12px;text-transform:uppercase">Cargo · AMUREK</div>
      <div style="font:400 28px IN;opacity:.7;margin-top:22px">amurek.com</div></div></div>`],
};
/* el isotipo exacto dibujado con la trama de la marca: rejilla hexagonal, un punto tiene tamaño claro o no está */
function tramaIso(ISO) {
  document.querySelectorAll('canvas.trama-iso').forEach((cv) => {
    const c = cv.getContext('2d'), cx = +cv.dataset.cx, cy = +cv.dataset.cy, s = +cv.dataset.s / 112.17;
    const m = document.createElement('canvas'); m.width = cv.width; m.height = cv.height;
    const k = m.getContext('2d'); k.translate(cx, cy); k.scale(s, s); k.translate(-130.57, -144.97);
    k.fillStyle = '#f00'; k.fill(new Path2D(ISO));
    k.fillStyle = '#0f0'; k.beginPath(); k.arc(130.57, 144.97, 13.06 * 1.15, 0, 7); k.fill();
    const px = k.getImageData(0, 0, m.width, m.height).data, g = 14, h = g * .866;
    for (let j = 0, y = g / 2; y < cv.height; j++, y += h) for (let x = (j % 2) * g / 2 + g / 2; x < cv.width; x += g) {
      const i = (Math.round(y) * m.width + Math.round(x)) * 4, r = px[i], v = px[i + 1];
      if (!r && !v) continue;
      const d = Math.hypot(x - cx, y - cy) / (s * 62), t = Math.max(.62, 1 - d * .4);
      c.fillStyle = v ? '#74EDC0' : `rgba(245,245,243,${.55 + .45 * t})`;
      c.beginPath(); c.arc(x, y, g * .46 * t, 0, 7); c.fill();
    }
  });
}
(async () => {
  const b = await chromium.launch();
  for (const [n, [w, h, cuerpo]] of Object.entries(P)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<style>${CSS}</style><svg width="0" height="0" style="position:absolute">${WM}</svg>${cuerpo}`);
    await p.evaluate(tramaIso, ISO);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: O + `amurek-${n}.png` }); await p.close();
  }
  await b.close();
})();
