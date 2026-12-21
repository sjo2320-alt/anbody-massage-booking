// 로컬 테스트용 서버: npm run dev → http://localhost:3000
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import * as H from "./lib/handlers.js";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "public");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

http.createServer(async (req, res) => {
  const p = new URL(req.url, "http://x").pathname;
  try {
    const api = p.match(/^\/api\/(config|slots|book|admin|push)$/);
    if (api) {
      let raw = ""; for await (const c of req) raw += c;
      try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
      return await H[api[1]](req, res);
    }
    let f = path.normalize(path.join(root, p === "/" ? "index.html" : p));
    if (!f.startsWith(root)) throw 0;
    if (!path.extname(f)) f += ".html";
    const data = await fs.readFile(f);
    res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }).end(data);
  } catch (e) {
    if (e && e.code !== "ENOENT") console.error(e);
    res.writeHead(e?.code === "ENOENT" || e === 0 ? 404 : 500).end(e?.code === "ENOENT" ? "Not found" : "Error");
  }
}).listen(process.env.PORT || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000)));
