const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const DIR = __dirname;
const SAVE_FILE = path.join(DIR, 'spielstand.json');
const BACKUP_FILE = path.join(DIR, 'spielstand.backup.json');
const MAX_BODY = 1024 * 1024;

const MIME = {
  '.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript',
  '.json':'application/json','.png':'image/png','.jpg':'image/jpeg',
  '.svg':'image/svg+xml','.ico':'image/x-icon'
};

function parseSave(text){
  const data = JSON.parse(text);
  if(!data || typeof data.lessonProgress !== 'object' || !data.lessonProgress || !Number.isFinite(data.credits)){
    throw new Error('Kein Spielstand');
  }
  return data;
}

// Einmal pro Serverstart: den letzten guten Stand als Backup sichern
let backedUp = false;
function backupOnce(){
  if(backedUp) return;
  if(fs.existsSync(SAVE_FILE)){
    const old = fs.readFileSync(SAVE_FILE, 'utf8');
    try { parseSave(old); } catch(e){ // kaputte Datei aufheben, altes Backup behalten
      fs.writeFileSync(path.join(DIR, 'spielstand.defekt.json'), old, 'utf8');
      backedUp = true;
      return;
    }
    fs.writeFileSync(BACKUP_FILE, old, 'utf8');
  }
  backedUp = true;
}

// Fehlt die Datei oder ist sie kaputt, hilft das Backup. Sonst legt das Spiel eine neue an.
function loadSave(){
  for(const file of [SAVE_FILE, BACKUP_FILE]){
    try {
      const text = fs.readFileSync(file, 'utf8');
      parseSave(text);
      return text;
    } catch(e){ /* naechste Datei versuchen */ }
  }
  return 'null';
}

function sendJson(res, status, text){
  res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(text);
}

const server = http.createServer((req, res) => {
  // API: Save state
  if(req.method==='POST' && req.url==='/api/save'){
    const chunks = [];
    let size = 0;
    req.on('data', c=>{
      size += c.length;
      if(size <= MAX_BODY) chunks.push(c);
    });
    req.on('end', ()=>{
      const body = Buffer.concat(chunks).toString('utf8');
      try {
        if(size > MAX_BODY) throw new Error('Zu gross');
        parseSave(body);
      } catch(e){
        sendJson(res, 400, '{"error":"Invalid save"}');
        return;
      }
      try {
        backupOnce();
        // Erst in eine Zwischendatei schreiben: ein Absturz zerstört so nie den Spielstand
        fs.writeFileSync(SAVE_FILE + '.tmp', body, 'utf8');
        fs.renameSync(SAVE_FILE + '.tmp', SAVE_FILE);
        sendJson(res, 200, '{"ok":true}');
      } catch(e){
        console.error('Speichern fehlgeschlagen:', e.message);
        sendJson(res, 500, '{"error":"Save failed"}');
      }
    });
    return;
  }

  // API: Load state
  if(req.method==='GET' && req.url==='/api/load'){
    sendJson(res, 200, loadSave());
    return;
  }

  // Static files (nur aus dem Spielordner)
  let filePath;
  try {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    filePath = path.join(DIR, urlPath==='/' ? 'galactic-typer.html' : urlPath);
    if(!filePath.startsWith(DIR + path.sep) || !fs.statSync(filePath).isFile()) throw new Error('Not found');
  } catch(e){
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  res.writeHead(200, {'Content-Type': MIME[path.extname(filePath)]||'application/octet-stream','Cache-Control':'no-cache'});
  fs.createReadStream(filePath).pipe(res);
});

server.on('error', e=>{
  if(e.code==='EADDRINUSE'){
    console.log(`Port ${PORT} ist schon belegt. Wahrscheinlich laeuft das Spiel bereits: http://localhost:${PORT}`);
  } else {
    console.error(e.message);
  }
  process.exitCode = 1;
});

server.listen(PORT, ()=>{
  console.log(`Galactic Typer laeuft auf http://localhost:${PORT}`);
});
