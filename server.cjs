const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const SERVE_DIR = process.argv[2] 
  ? path.resolve(__dirname, process.argv[2]) 
  : (fs.existsSync(path.join(__dirname, 'dist')) ? path.join(__dirname, 'dist') : __dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const [rawPath, rawQuery] = req.url.split('?');
  const decodedPath = decodeURI(rawPath || '/');
  const querySuffix = rawQuery ? `?${rawQuery}` : '';

  if (decodedPath !== '/' && (/\.html$/i.test(decodedPath) || /\/index$/i.test(decodedPath))) {
    let clean = decodedPath.replace(/\.html$/i, '').replace(/\/index$/i, '').replace(/\/+$/, '') || '/';
    if (clean.toLowerCase() === '/home') clean = '/';
    res.writeHead(301, { Location: `${clean}${querySuffix}` });
    res.end();
    return;
  }

  let reqPath = decodedPath;
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }
  let filePath = path.join(SERVE_DIR, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
    filePath = filePath + '.html';
  } else if (!fs.existsSync(filePath) && !path.extname(reqPath)) {
    const fallbackIndex = path.join(SERVE_DIR, 'index.html');
    if (fs.existsSync(fallbackIndex)) {
      filePath = fallbackIndex;
    }
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error: ' + err.code);
      }
    } else {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Kanova Life Wix Site (${path.relative(__dirname, SERVE_DIR) || 'root'}) running at http://localhost:${PORT}/`);
});
