// Local static server for trying Cinder Kart Clash in a browser:
//   node serve.ts   then open http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const kartGameDir = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const kartTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
const kartServer = createServer(async (req, res) => {
  const kartPath = normalize(decodeURIComponent((req.url || '/').split('?')[0]));
  const kartFile = join(kartGameDir, kartPath === '/' ? 'index.html' : kartPath);
  let kartBody: Buffer | null = null;
  try { kartBody = await readFile(kartFile); } catch { kartBody = null; }
  if (kartBody === null) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
  if (kartBody !== null) {
    res.writeHead(200, { 'content-type': kartTypes[extname(kartFile)] || 'application/octet-stream' });
    res.end(kartBody);
  }
});
kartServer.listen(8080, () => console.log('Cinder Kart Clash at http://localhost:8080'));
