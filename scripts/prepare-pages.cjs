const { cpSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const output = 'dist';
const index = join(output, 'app', 'index.html');
let html = readFileSync(index, 'utf8');
if (!html.includes('<head>')) throw new Error('Expo export is missing its head element');
html = html.replace('<head>', '<head><script src="/vastraa/app/restore-route.js"></script>');
writeFileSync(index, html);
cpSync('website', output, { recursive: true });
cpSync('website/restore-route.js', join(output, 'app', 'restore-route.js'));
