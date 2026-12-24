import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const rootPath = decodeURIComponent(root.pathname).replace(/^\/(.:\/)/, '$1');
const failures = [];
const passes = [];

function check(condition, label, detail = '') {
  if (condition) passes.push(label);
  else failures.push(detail ? `${label}: ${detail}` : label);
}

async function exists(path) {
  try {
    await stat(join(rootPath, path));
    return true;
  } catch {
    return false;
  }
}

async function text(path) {
  return readFile(join(rootPath, path), 'utf8');
}

async function walk(dir = rootPath) {
  const found = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (item.name === '.git') continue;
    const full = join(dir, item.name);
    if (item.isDirectory()) found.push(...await walk(full));
    else found.push(relative(rootPath, full).replaceAll('\\', '/'));
  }
  return found;
}

function pngDimensions(buffer) {
  const pngSignature = '89504e470d0a1a0a';
  if (buffer.subarray(0, 8).toString('hex') !== pngSignature) return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function pngChunks(buffer) {
  const chunks = [];
  let cursor = 8;
  while (cursor + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(cursor);
    const type = buffer.toString('ascii', cursor + 4, cursor + 8);
    chunks.push(type);
    cursor += length + 12;
    if (type === 'IEND') break;
  }
  return chunks;
}

const required = [
  'index.html',
  'styles.css',
  'app.js',
  'README.md',
  'SECURITY.md',
  'LICENSE',
  'ASSET_MANIFEST.md',
  'EVIDENCE.md',
  '.nojekyll',
  'assets/synthetic-dashboard.png',
  'assets/synthetic-herd.png',
  'assets/synthetic-audit.png',
  'assets/readex-arabic.woff2',
  'assets/readex-latin.woff2',
  'assets/Readex-Pro-OFL.txt',
  'changelog/2026-09-04-public-demo/NOTE.md',
  'changelog/2026-09-04-public-demo/01-public-private-boundary.png',
  'proof/asset-watermark-invariants.txt',
  'proof/green-local.txt',
  'proof/green-live.txt',
  'proof/impeccable-detector.json',
  'proof/local-hero-desktop.png',
  'proof/local-mobile-arabic.png',
  'proof/local-tour-desktop.png',
  'proof/red-before-build.txt',
  'proof/red-allowlist-sabotage.txt',
  'proof/red-mobile-overflow.txt',
  'proof/red-pycache-sabotage.txt',
  'proof/red-live-request-abort.txt',
  'proof/red-live-csp-harness.txt',
];

for (const path of required) check(await exists(path), `required:${path}`, 'missing');

if (await exists('index.html')) {
  const html = await text('index.html');
  check(/<html[^>]+lang="en"/.test(html), 'html:language');
  check(/<meta[^>]+name="viewport"/.test(html), 'html:viewport');
  check(/href="#main"/.test(html), 'html:skip-link');
  check(/<main[^>]+id="main"/.test(html), 'html:main-landmark');
  check(/role="tablist"/.test(html) && (html.match(/role="tab"/g) || []).length === 3, 'html:three-stage-tabs');
  check(/PUBLIC TOUR/.test(html) && /PRIVATE PRODUCT/.test(html), 'html:privacy-boundary');
  check(/Synthetic demo data/.test(html), 'html:synthetic-disclosure');
  check((html.match(/assets\/synthetic-(?:dashboard|herd|audit)\.png/g) || []).length >= 4, 'html:approved-synthetic-assets');
  check(!/assets\/sheep-(?:dashboard|herd|audit|paper-intake|cycle)\.png/.test(html), 'html:no-unwatermarked-assets');
  check(/18\/18/.test(html) && />10</.test(html) && /QR-headed/.test(html) && /v4\.0\.0/.test(html), 'html:bounded-proof');
  check(/<script src="app\.js" defer><\/script>/.test(html), 'html:deferred-script');
}

if (await exists('styles.css')) {
  const css = await text('styles.css');
  check(/@media \(max-width:/.test(css), 'css:responsive');
  check(/:focus-visible/.test(css), 'css:focus-visible');
  check(/prefers-reduced-motion: reduce/.test(css), 'css:reduced-motion');
  check(/@font-face/.test(css), 'css:self-hosted-font');
}

if (await exists('app.js')) {
  const js = await text('app.js');
  check(!/\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB)\b/.test(js), 'js:no-network-or-storage');
  check(/aria-selected/.test(js) && /keydown/.test(js), 'js:accessible-tabs');
  check(/document\.documentElement\.lang/.test(js), 'js:bilingual-language-state');
}

const publicAssets = [
  'assets/synthetic-dashboard.png',
  'assets/synthetic-herd.png',
  'assets/synthetic-audit.png',
];

const approvedHashes = new Map([
  ['assets/synthetic-dashboard.png', 'dcef689131acab37f84dd475e34f58532e7382a0ad83947dbdf785a31253b342'],
  ['assets/synthetic-herd.png', '342f802a9a318cb79f7c6356fb4c2b1ee80b595062f738c97f367db703ff9337'],
  ['assets/synthetic-audit.png', '61f5f858f507cd20c8a1d8ad322f5309460086cb4f0f1d968bc25b2a68a048a2'],
]);

for (const path of publicAssets) {
  if (!(await exists(path))) continue;
  const buffer = await readFile(join(rootPath, path));
  const dimensions = pngDimensions(buffer);
  const chunks = pngChunks(buffer);
  const digest = createHash('sha256').update(buffer).digest('hex');
  check(buffer.length >= 100_000, `asset:${path}:substantial`, `${buffer.length} bytes`);
  check(dimensions?.width >= 1000 && dimensions?.height >= 600, `asset:${path}:dimensions`, dimensions ? `${dimensions.width}x${dimensions.height}` : 'not PNG');
  check(!chunks.some((chunk) => ['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'].includes(chunk)), `asset:${path}:no-text-or-exif-metadata`, chunks.join(','));
  check(digest === approvedHashes.get(path), `asset:${path}:approved-hash`, digest);
}

const files = await walk();
const allowedFiles = new Set([
  '.gitignore',
  '.nojekyll',
  'ASSET_MANIFEST.md',
  'EVIDENCE.md',
  'LICENSE',
  'PRODUCT.md',
  'README.md',
  'SECURITY.md',
  'app.js',
  'assets/Readex-Pro-OFL.txt',
  'assets/readex-arabic.woff2',
  'assets/readex-latin.woff2',
  'assets/synthetic-audit.png',
  'assets/synthetic-dashboard.png',
  'assets/synthetic-herd.png',
  'changelog/2026-09-04-public-demo/NOTE.md',
  'changelog/2026-09-04-public-demo/01-public-private-boundary.png',
  'index.html',
  'proof/asset-watermark-invariants.txt',
  'proof/green-local.txt',
  'proof/impeccable-detector.json',
  'proof/local-hero-desktop.png',
  'proof/local-mobile-arabic.png',
  'proof/local-tour-desktop.png',
  'proof/live-hero-desktop.png',
  'proof/live-mobile-arabic.png',
  'proof/live-tour-desktop.png',
  'proof/green-live.txt',
  'proof/red-before-build.txt',
  'proof/red-allowlist-sabotage.txt',
  'proof/red-mobile-overflow.txt',
  'proof/red-pycache-sabotage.txt',
  'proof/red-live-request-abort.txt',
  'proof/red-live-csp-harness.txt',
  'robots.txt',
  'sitemap.xml',
  'styles.css',
  'tools/browser_check.py',
  'tools/verify-demo.mjs',
]);
const unexpectedFiles = files.filter((path) => !allowedFiles.has(path));
check(unexpectedFiles.length === 0, 'privacy:exact-publish-allowlist', unexpectedFiles.join(', '));
const forbiddenExtensions = new Set(['.db', '.sqlite', '.sqlite3', '.sql', '.dmg', '.exe', '.msi', '.zip', '.7z', '.rar', '.pyc', '.ts', '.tsx', '.map', '.env', '.log']);
const forbiddenPaths = files.filter((path) => forbiddenExtensions.has(extname(path).toLowerCase()) || (extname(path).toLowerCase() === '.py' && !path.startsWith('tools/')) || /(^|\/)(src|database|migrations|node_modules)(\/|$)/i.test(path) || /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/i.test(path));
check(forbiddenPaths.length === 0, 'privacy:no-product-artifacts', forbiddenPaths.join(', '));
const unwatermarkedAssets = files.filter((path) => /^assets\/sheep-(?:dashboard|herd|audit|paper-intake|cycle)\.png$/i.test(path));
check(unwatermarkedAssets.length === 0, 'privacy:no-unwatermarked-assets', unwatermarkedAssets.join(', '));

const publicEvidenceImages = files.filter((path) => /^(?:proof|changelog)\/.*\.png$/i.test(path));
for (const path of publicEvidenceImages) {
  const buffer = await readFile(join(rootPath, path));
  const chunks = pngChunks(buffer);
  check(pngDimensions(buffer) !== null, `proof:${path}:valid-png`);
  check(!chunks.some((chunk) => ['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'].includes(chunk)), `proof:${path}:no-text-or-exif-metadata`, chunks.join(','));
}

const textFiles = files.filter((path) => ['.html', '.css', '.js', '.md', '.json', '.txt', '.py', '.xml', ''].includes(extname(path).toLowerCase()));
for (const path of textFiles) {
  const value = await text(path);
  check(!/[A-Z]:\\Users\\/i.test(value), `privacy:${path}:no-local-paths`);
  check(!/\b(?:\+?965[ -]?)?[569]\d{7}\b/.test(value), `privacy:${path}:no-kuwait-phone`);
  check(!/api[_-]?key|client[_-]?secret|private[_-]?key/i.test(value), `privacy:${path}:no-secret-markers`);
}

console.log(`DEMO_GATE ${failures.length === 0 ? 'GREEN' : 'RED'} | ${passes.length} passed | ${failures.length} failed`);
for (const failure of failures) console.log(`FAIL ${failure}`);

if (failures.length) process.exitCode = 1;
