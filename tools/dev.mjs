// npm run dev: builds, serves on your network (so a phone can open it) and rebuilds when a file changes.
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, statSync, watch } from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
const args = process.argv.slice(2), port = Number(process.env.PORT || 4321), dir = args.includes('--samples') ? 'dist-samples' : args.includes('--take') ? 'dist-few' : args.includes('--portable') ? 'dist-portable' : 'dist';
const build = () => spawnSync(process.execPath, ['build.mjs', ...args], { stdio: 'inherit' });
if (!process.env.SERVE_ONLY) build();
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.ico': 'image/x-icon', '.txt': 'text/plain', '.pdf': 'application/pdf' };
createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(dir, path.normalize(url)), code = 200;
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!existsSync(file)) { file = path.join(dir, '404.html'); code = 404; }
  const ext = path.extname(file); let body = readFileSync(file);
  const headers = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': url.startsWith('/a/') ? 'public,max-age=31536000,immutable' : 'no-cache', 'accept-ranges': 'bytes' };
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  if (range && code === 200) { const from = +range[1], to = range[2] ? +range[2] : body.length - 1; headers['content-range'] = `bytes ${from}-${to}/${body.length}`; body = body.subarray(from, to + 1); code = 206; }
  else if (/html|javascript|svg|json|xml/.test(headers['content-type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = gzipSync(body); headers['content-encoding'] = 'gzip'; }
  headers['content-length'] = body.length;
  res.writeHead(code, headers); res.end(body);
}).listen(port, '0.0.0.0', () => {
  console.log(`  On this computer:  http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`  On your phone:     http://${n.address}:${port}  (same Wi-Fi)`);
});
if (!process.env.SERVE_ONLY) { let t; for (const d of ['content', 'design', 'shared']) watch(d, { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 150); }); }
