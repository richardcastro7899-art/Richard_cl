// Servidor local mínimo: node serve.mjs [puerto]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.dirname(fileURLToPath(import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".webm": "video/webm", ".json": "application/json" };
http.createServer((req, res) => {
  const url = req.url.split("?")[0], busca = req.url.slice(url.length);
  let f = path.join(root, decodeURIComponent(url));
  if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!url.endsWith("/")) { res.writeHead(301, { Location: url + "/" + busca }); return res.end(); }
    f = path.join(f, "index.html");
  }
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no"); }
  const tam = fs.statSync(f).size, tipo = types[path.extname(f)] || "application/octet-stream", rango = req.headers.range;
  if (rango) { const [a, b] = rango.replace("bytes=", "").split("-"); const ini = +a || 0, fin = b ? +b : tam - 1; res.writeHead(206, { "Content-Type": tipo, "Content-Range": `bytes ${ini}-${fin}/${tam}`, "Accept-Ranges": "bytes", "Content-Length": fin - ini + 1, "Cache-Control": "no-store" }); return fs.createReadStream(f, { start: ini, end: fin }).pipe(res); }
  res.writeHead(200, { "Content-Type": tipo, "Content-Length": tam, "Accept-Ranges": "bytes", "Cache-Control": "no-store" });
  fs.createReadStream(f).pipe(res);
}).listen(+(process.argv[2] || 5260), () => console.log("http://localhost:" + (process.argv[2] || 5260)));
