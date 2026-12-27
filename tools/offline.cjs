// Rebuild the portable edition with "node tools/offline.cjs [output.html]".
const fs = require('node:fs');
const path = require('node:path');
const out = path.resolve(process.argv[2] || 'fling-taxi.html');
process.chdir(path.join(__dirname,'..'));
const read = file => fs.readFileSync(file, 'utf8');
function uri(file) {
  const type = file.endsWith('.woff2') ? 'font/woff2' : file.endsWith('.png') ? 'image/png' : 'image/webp';
  return 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
}
let html = read('index.html')
  .replace(/<link rel="preload"[^>]*>/g,'')
  .replace(/assets\/[\w.-]+\.(?:woff2|png|webp)/g, file => uri(file));
const sprites = {};
for (const f of fs.readdirSync('assets').filter(f => f.endsWith('.webp'))) {
  sprites[f.split('.')[0]] = uri('assets/' + f);
}
const licenses = ['Barlow', 'Noto'].map(f => read('assets/' + f + '-LICENSE.txt')).join('\n');
html = html.replace('</head>', () => '<!--\n' + licenses + '\n-->\n<script>const offline=' + JSON.stringify(sprites) + '</script></head>');
html = html.replace(/<script src="(.+?)"><\/script>/g, (_, src) => '<script>' + read(src)
  .replaceAll("'assets/'+name+'.webp'", 'offline[name]')
  .replace("Clip.available&&location.protocol!=='file:'", 'Clip.available') + '</script>');
fs.writeFileSync(out,html);
