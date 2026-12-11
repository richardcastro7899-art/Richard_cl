// Manifiesto de archivos para Cloudflare, igual que wrangler: blake3(base64 del archivo + extensión), 32 hex (ronda 21).
// Uso: node herramientas/manifiesto_cloudflare.mjs CARPETA SALIDA.json
// Necesita hash-wasm: npm i hash-wasm en una carpeta aparte y HASH_WASM=/ruta/node_modules/hash-wasm/dist/index.esm.js
import fs from 'node:fs';
import path from 'node:path';
const { createBLAKE3 } = await import(process.env.HASH_WASM || 'hash-wasm');
const [dir, out] = process.argv.slice(2);
const h = await createBLAKE3();
const man = {};
const recorrer = d => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { recorrer(p); continue; }
    const rel = path.relative(dir, p).split(path.sep).join('/');
    if (rel === '_headers' || rel === '_redirects') continue;
    const b = fs.readFileSync(p);
    man['/' + rel] = { hash: h.init().update(b.toString('base64')).update(path.extname(p).slice(1)).digest('hex').slice(0, 32), size: b.length };
  }
};
recorrer(dir);
fs.writeFileSync(out, JSON.stringify({ manifest: man }));
console.log(Object.keys(man).length, 'archivos en el manifiesto');
