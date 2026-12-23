// Serves build/ for the browser tests and Lighthouse, compressed as Vercel would.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const root = new URL('../build', import.meta.url).pathname;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const port = Number(process.argv[2] || 3000);

createServer((req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  let file = join(root, path === '/' ? 'index.html' : path);
  if (!existsSync(file) || !statSync(file).isFile()) {
    if (extname(path)) return res.writeHead(404).end();
    file = join(root, 'index.html');
  }
  const type = types[extname(file)] ?? 'application/octet-stream';
  const zip = /^(text|application\/json|image\/svg)/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
  res.writeHead(200, { 'content-type': type, ...(zip && { 'content-encoding': 'gzip' }), ...(path.startsWith('/static/') && { 'cache-control': 'max-age=31536000, immutable' }) });
  const stream = createReadStream(file);
  (zip ? stream.pipe(createGzip()) : stream).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
