const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;
const BASE_DIR = __dirname;

const MIME_TYPES = {
    '.html': 'text/html; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
    '.js': 'application/javascript; charset=UTF-8',
    '.json': 'application/json; charset=UTF-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.pdf': 'application/pdf',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf'
};

const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    
    // Decode and remove leading/trailing slashes and directory traversal
    let cleanPath = decodeURIComponent(reqUrl).replace(/^(\.\.[\/\\])+/, '').replace(/^[/\\]+/, '');
    
    // Default to index.html if empty
    if (!cleanPath || cleanPath === '') {
        cleanPath = 'index.html';
    }

    let filePath = path.resolve(BASE_DIR, cleanPath);

    // Ensure resolved path stays within BASE_DIR
    if (!filePath.startsWith(BASE_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end('<h1>403 Forbidden</h1>');
        return;
    }

    // Check if file exists, or if appending .html matches
    if (!fs.existsSync(filePath)) {
        if (fs.existsSync(filePath + '.html')) {
            filePath = filePath + '.html';
        }
    }

    fs.stat(filePath, (err, stats) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
            res.end(`<!DOCTYPE html>
<html>
<head><title>404 Not Found</title></head>
<body style="font-family: sans-serif; text-align: center; padding: 50px;">
    <h1>404 - Page Not Found</h1>
    <p>The requested file <code>${reqUrl}</code> could not be found.</p>
    <p><a href="/" style="color: #06b6d4; text-decoration: none; font-weight: bold;">&larr; Back to Main Portfolio</a> | <a href="/internship-projects.html" style="color: #14b8a6; text-decoration: none; font-weight: bold;">Internship Showcase</a></p>
</body>
</html>`);
            return;
        }

        if (stats.isDirectory()) {
            const indexFile = path.join(filePath, 'index.html');
            if (fs.existsSync(indexFile)) {
                filePath = indexFile;
            } else {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
                res.end('<h1>404 Not Found</h1>');
                return;
            }
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache, no-store, must-revalidate'
        });

        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Portfolio server running at http://localhost:${PORT}/`);
    console.log(`📁 Internship Showcase: http://localhost:${PORT}/internship-projects.html`);
});
