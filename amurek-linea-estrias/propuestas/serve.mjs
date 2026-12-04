// Servidor local mínimo: node serve.mjs [puerto]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.dirname(fileURLToPath(import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };
http.createServer((req, res) => {
  const url = req.url.split("?")[0], busca = req.url.slice(url.length);
  let f = path.join(root, decodeURIComponent(url));
  if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!url.endsWith("/")) { res.writeHead(301, { Location: url + "/" + busca }); return res.end(); }
    f = path.join(f, "index.html");
  }
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no"); }
  res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream", "Content-Length": fs.statSync(f).size, "Cache-Control": "no-store" });
  fs.createReadStream(f).pipe(res);
}).listen(+(process.argv[2] || 5260), () => console.log("http://localhost:" + (process.argv[2] || 5260)));
