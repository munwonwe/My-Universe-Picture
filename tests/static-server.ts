import { createServer } from "node:http";
import { existsSync, createReadStream, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";

const base = "/My-Universe-Picture/";
const root = resolve("dist");
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".md": "text/plain; charset=utf-8",
};
createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  const file = resolve(
    root,
    path === base ? "index.html" : "./" + path.slice(base.length),
  );
  if (
    !path.startsWith(base) ||
    !file.startsWith(root + sep) ||
    !existsSync(file) ||
    !statSync(file).isFile()
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    mime[extname(file)] ?? "application/octet-stream",
  );
  createReadStream(file).pipe(res);
}).listen(5181, "127.0.0.1");
