const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(__dirname);
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Invalid static output directory.');
if (fs.existsSync(output)) {
  if (!fs.lstatSync(output).isDirectory() || fs.lstatSync(output).isSymbolicLink() || fs.realpathSync(output) !== output) throw new Error('Preserve unexpected build output.');
  fs.rmSync(output, { recursive: true });
}
fs.mkdirSync(output);
for (const filename of ['index.html', 'styles.css', 'script.js', 'site-config.js']) fs.copyFileSync(path.join(root, filename), path.join(output, filename));
fs.mkdirSync(path.join(output, 'assets'));
const mediaTypes = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp4', '.vtt']);
for (const asset of fs.readdirSync(path.join(root, 'assets'), { withFileTypes: true })) {
  if (!mediaTypes.has(path.extname(asset.name).toLowerCase())) continue;
  if (!asset.isFile()) throw new Error('Publish regular media files only.');
  fs.copyFileSync(path.join(root, 'assets', asset.name), path.join(output, 'assets', asset.name));
}
console.log('Static website prepared in dist.');
