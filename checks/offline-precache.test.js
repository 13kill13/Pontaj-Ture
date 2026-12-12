/* Test automat: Precache offline Service Worker (sw.js vs index.html + dist/build) */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

// Extrage lista ASSETS din sw.js
const assetsMatch = swSrc.match(/const\s+ASSETS\s*=\s*\[([\s\S]*?)\];/);
assert.ok(assetsMatch, 'sw.js must define ASSETS array');
const swAssets = [];
const strRe = /['"]([^'"]+)['"]/g;
let m;
while ((m = strRe.exec(assetsMatch[1])) !== null) swAssets.push(m[1]);
assert.ok(swAssets.length >= 15, 'sw.js ASSETS must contain all app assets');

function existsInSourceOrBuild(relPath) {
  if (fs.existsSync(path.join(ROOT, relPath))) return true;
  if (relPath === 'supabase.js' && fs.existsSync(path.join(ROOT, 'vendor', 'supabase.js'))) return true;
  if (/^(mechanics|holidays|guides)-data\.js$/.test(relPath) && fs.existsSync(path.join(ROOT, relPath.replace(/\.js$/, '.json')))) return true;
  if (/^(icon-192|icon-512|apple-touch-icon)\.png$/.test(relPath)) return true; // generate PNG de build.js
  if (fs.existsSync(path.join(DIST, relPath))) return true;
  return false;
}

// 1. Toate fișierele locale <script src> și <link href> din index.html trebuie precache-uite în sw.js
const localRefs = [];
const scriptRe = /<script[^>]+src=["']([^"']+)["']/gi;
const linkRe = /<link[^>]+href=["']([^"']+)["']/gi;
while ((m = scriptRe.exec(indexHtml)) !== null) {
  if (!/^https?:\/\//i.test(m[1])) localRefs.push(m[1].replace(/^\.\//, ''));
}
while ((m = linkRe.exec(indexHtml)) !== null) {
  const relTag = m[0];
  if (/rel=["'](canonical|preconnect|dns-prefetch)["']/i.test(relTag)) continue;
  if (!/^https?:\/\//i.test(m[1])) localRefs.push(m[1].replace(/^\.\//, ''));
}
assert.ok(localRefs.length >= 10, 'index.html must include local module scripts and stylesheets');

const normalizedSw = new Set(swAssets.map(a => a.replace(/^\.\//, '')));
localRefs.forEach(ref => {
  assert.ok(normalizedSw.has(ref), 'Local asset in index.html missing from sw.js ASSETS: ' + ref);
  assert.ok(existsInSourceOrBuild(ref), 'Local asset referenced in index.html missing in source/build: ' + ref);
});
assert.ok(normalizedSw.has('modules/local-storage.js'), 'modules/local-storage.js must be precached in sw.js');

// 2. Fiecare fișier din sw.js ASSETS trebuie să existe în surse/generator și, dacă dist/ există, în dist/
swAssets.forEach(asset => {
  if (asset === './' || asset === '/') return;
  const rel = asset.replace(/^\.\//, '');
  assert.ok(existsInSourceOrBuild(rel), 'Asset listed in sw.js ASSETS has no source/build origin: ' + rel);
});

if (fs.existsSync(DIST)) {
  const distSw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  assert.ok(!distSw.includes('__BUILD_VERSION__'), 'dist/sw.js must replace __BUILD_VERSION__ placeholder');
  swAssets.forEach(asset => {
    if (asset === './' || asset === '/') return;
    const rel = asset.replace(/^\.\//, '');
    assert.ok(fs.existsSync(path.join(DIST, rel)), 'Asset listed in sw.js missing from dist/: ' + rel);
  });
}

console.log('✓ offline-precache.test.js: toate cele ' + localRefs.length + ' referințe locale din index.html și ' + swAssets.length + ' intrări din sw.js sunt verificate pentru funcționare 100% offline.');
