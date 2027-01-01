// Kleiner Server nur zum Entwickeln. Liefert das Spiel wie GitHub Pages unter /galactic_typewriter/ aus.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = '/galactic_typewriter/';
const TYPES = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.json':'application/json', '.webp':'image/webp'};

export function serve(port=8080){
  const server = http.createServer(async (req,res) => {
    try {
      const url = decodeURIComponent(new URL(req.url,'http://x').pathname);
      if(!url.startsWith(BASE)){ res.writeHead(302,{Location:BASE}); return res.end(); }
      const file = path.join(ROOT, url.slice(BASE.length)||'index.html');
      if(!file.startsWith(ROOT+path.sep)) throw new Error('ausserhalb');
      const body = await readFile(file);
      res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(body);
    } catch(e){ res.writeHead(404); res.end('Nicht gefunden'); }
  });
  return new Promise(ok => server.listen(port,'127.0.0.1',() => ok({server, url:`http://127.0.0.1:${server.address().port}${BASE}`})));
}
if(process.argv[1]===fileURLToPath(import.meta.url)) serve(Number(process.env.PORT)||8080).then(({url}) => console.log(`Galactic Typer: ${url}`));
