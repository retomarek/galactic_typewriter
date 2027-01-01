const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const DIR = __dirname;
const SAVE_FILE = path.join(DIR, 'spielstand.json');

const MIME = {
  '.html':'text/html','.css':'text/css','.js':'application/javascript',
  '.json':'application/json','.png':'image/png','.jpg':'image/jpeg',
  '.svg':'image/svg+xml','.ico':'image/x-icon'
};

const server = http.createServer((req, res) => {
  // API: Save state
  if(req.method==='POST' && req.url==='/api/save'){
    let body='';
    req.on('data', c=>body+=c);
    req.on('end', ()=>{
      try {
        JSON.parse(body); // validate
        fs.writeFileSync(SAVE_FILE, body, 'utf8');
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end('{"ok":true}');
      } catch(e){
        res.writeHead(400, {'Content-Type':'application/json'});
        res.end('{"error":"Invalid JSON"}');
      }
    });
    return;
  }

  // API: Load state
  if(req.method==='GET' && req.url==='/api/load'){
    res.writeHead(200, {'Content-Type':'application/json'});
    if(fs.existsSync(SAVE_FILE)){
      res.end(fs.readFileSync(SAVE_FILE, 'utf8'));
    } else {
      res.end('null');
    }
    return;
  }

  // Static files
  let filePath = path.join(DIR, req.url==='/' ? 'galactic-typer.html' : req.url);
  filePath = decodeURIComponent(filePath);
  const ext = path.extname(filePath);

  if(!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()){
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  res.writeHead(200, {'Content-Type': MIME[ext]||'application/octet-stream'});
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, ()=>{
  console.log(`Galactic Typer laeuft auf http://localhost:${PORT}`);
});
