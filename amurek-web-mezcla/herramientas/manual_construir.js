/* AMUREK · arma el manual de marca: manual/fuente.html → manual/index.html (con el logotipo de index.html),
   una imagen por lámina en manual/laminas/ y el PDF manual/AMUREK-manual-de-marca.pdf.
   Uso, desde amurek-web-mezcla:  node herramientas/manual_construir.js */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const W = path.resolve(__dirname, '..') + '/', M = W + 'manual/';
const wm = fs.readFileSync(W + 'index.html', 'utf8').match(/<symbol id="wordmark"[\s\S]*?<\/symbol>/)[0];
fs.writeFileSync(M + 'index.html', fs.readFileSync(M + 'fuente.html', 'utf8').replace('<!--WORDMARK-->',
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${wm}</svg>`));
fs.mkdirSync(M + 'laminas', { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2016, height: 1200 } });
  const errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await p.goto('file://' + M + 'index.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const ids = await p.$$eval('section.l', (s) => s.map((x) => x.id));
  for (const id of ids) await (await p.$('#' + id)).screenshot({ path: M + `laminas/${id}.png` });
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: M + 'AMUREK-manual-de-marca.pdf', width: '1920px', height: '1080px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  console.log(ids.length, 'láminas', errores.length ? 'ERRORES: ' + errores.join(' | ') : 'sin errores');
  await b.close();
})();
