/**
 * AvnoraMobile Core - SSE Hot-Reload Dev Server for dist/
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const RELOAD_SCRIPT = `<script>(function(){const es=new EventSource('/__avnora_reload');es.onmessage=()=>location.reload();})();</script>`;

export function startLiveServer(distDir, port = 7373, onReady = null) {
  const clients = new Set();
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/__avnora_reload') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(': connected\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    const file = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(file);
    if (ext === '.html') {
      const html = fs.readFileSync(file, 'utf8').replace('</body>', `${RELOAD_SCRIPT}</body>`);
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
      return;
    }

    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });

  let watcher = null;
  if (fs.existsSync(distDir)) {
    watcher = fs.watch(distDir, { recursive: true }, () => {
      for (const client of clients) {
        client.write('data: reload\n\n');
      }
    });
  }

  server.listen(port, '127.0.0.1', () => {
    if (onReady) onReady(port);
  });

  return {
    close: () => {
      watcher?.close();
      for (const c of clients) c.end();
      server.close();
    },
  };
}
