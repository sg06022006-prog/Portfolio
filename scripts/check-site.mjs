// Check the generated site, including links used under a GitHub Pages subfolder.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const root = resolve('dist');
const repository = (process.env.GITHUB_REPOSITORY ?? '').split('/')[1];
const pagesBase = process.env.GITHUB_PAGES === 'true' && repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
const base = process.env.BASE_PATH || pagesBase;
function versionedImage(filename) {
  const path = `images/projects/${filename}`;
  const version = createHash('sha256').update(readFileSync(join(root, path))).digest('hex').slice(0, 10);
  return `${base}${path}?v=${version}`;
}
const workshopThumbnail = versionedImage('full-scene-800.webp');
const workshopPreview = versionedImage('full-scene-1600.webp');
const workshopRender = versionedImage('full-scene.png');
const artSlugs = ['cafe', 'full-scene', 'forest', 'island', 'night-room'];
const gameSlugs = ['cold-echo', 'exocore', 'thelight', 'clicker', 'threads-of-time', 'new-years-game'];

function readGlb(slug) {
  const file = readFileSync(join(root, 'models', slug + '.glb'));
  return JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString());
}

function files(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((file) => file.isDirectory() ? files(join(folder, file.name)) : [join(folder, file.name)]);
}
const htmlFiles = files(root).filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<h1[ >]/, `Missing heading: ${file}`);
  assert.match(html, /name="description"/, `Missing description: ${file}`);
  for (const match of html.matchAll(/(?:href|src|data-model|data-topology)="([^"#]+)"/g)) {
    const url = new URL(match[1], 'https://local.test');
    if (url.origin !== 'https://local.test') continue;
    assert.ok(url.pathname.startsWith(base), `Link outside base: ${match[1]} in ${file}`);
    let target = resolve(root, decodeURIComponent(url.pathname.slice(base.length)));
    if (url.pathname.endsWith('/')) target = join(target, 'index.html');
    assert.ok(existsSync(target), `Broken link: ${match[1]} in ${file}`);
  }
}
for (const language of ['', 'ru/', 'fi/']) {
  for (const page of ['', 'projects/', 'models/', 'games/', 'about/', ...[...artSlugs, ...gameSlugs].map((slug) => `projects/${slug}/`)]) {
    assert.ok(existsSync(join(root, language, page, 'index.html')), `Missing page: ${language}${page}`);
  }
  const games = readFileSync(join(root, language, 'games', 'index.html'), 'utf8');
  for (const slug of gameSlugs) {
    assert.ok(games.includes(`${base}${language}projects/${slug}/`), `Game missing from catalog: ${language}${slug}`);
  }
  assert.ok(!games.includes(`${base}${language}projects/cafe/`), `3D project in Games catalog: ${language}`);
  for (const page of ['', 'projects/', 'models/']) {
    const html = readFileSync(join(root, language, page, 'index.html'), 'utf8');
    const cafe = html.indexOf(`${base}${language}projects/cafe/`);
    const fullScene = html.indexOf(`${base}${language}projects/full-scene/`);
    const forest = html.indexOf(`${base}${language}projects/forest/`);
    assert.ok(cafe >= 0 && fullScene > cafe && forest > fullScene, `Gunsmith’s room must be second: ${language}${page}`);
    assert.ok(html.includes(`srcset="${workshopThumbnail} 800w, ${workshopPreview} 1600w"`), `Stale workshop card preview: ${language}${page}`);
  }
  for (const slug of ['cafe', 'island']) {
    const html = readFileSync(join(root, language, 'projects', slug, 'index.html'), 'utf8');
    assert.ok(html.includes('data-lighting="soft"'), `Expected softer studio light: ${language}${slug}`);
  }
  for (const slug of ['cafe', 'island', 'night-room', 'full-scene']) {
    const html = readFileSync(join(root, language, 'projects', slug, 'index.html'), 'utf8');
    const bytes = statSync(join(root, 'models', slug + '.glb')).size;
    assert.ok(html.includes(`data-model-bytes="${bytes}"`) && html.includes('<progress'), `Missing download progress: ${language}${slug}`);
    const choices = [...html.matchAll(/data-object="([^"]+)"/g)].map((match) =>
      JSON.parse(match[1].replaceAll(/&quot;|&#34;/g, '"')));
    assert.ok(choices.length >= 3 && choices[0].length === 0, `Missing object gallery: ${language}${slug}`);
    const nodes = new Set(readGlb(slug).nodes.map((node) => node.name));
    for (const name of choices.flat()) {
      assert.ok(nodes.has(name), `Object gallery node missing from ${slug}: ${name}`);
    }
    if (slug === 'full-scene') {
      assert.ok(html.includes('Gunsmith’s room') && !html.includes('FullScene'), `Wrong project title: ${language}`);
      assert.ok(html.includes('data-lighting="scene"'), `Missing interior viewer: ${language}`);
      assert.ok(html.includes(`src="${workshopPreview}"`) && html.includes(`href="${workshopRender}"`), `Stale workshop render: ${language}`);
    }
  }
}
const document = readGlb('night-room');
for (const name of ['Cube.006', 'Cube.015', 'Cube.027', 'Cube.028', 'Plane.011', 'Plane.013']) {
  assert.ok(!document.nodes.some((node) => node.name === name), `Night Room still contains helper: ${name}`);
}
assert.ok(document.images.length > 0 && document.images.every((image) => image.bufferView !== undefined), 'Night Room textures must be embedded');
const islandDocument = readGlb('island');
const roof = islandDocument.materials.find((material) => material.name === 'Material.009');
assert.ok(roof?.pbrMetallicRoughness.baseColorTexture, 'Island roof must retain its baked procedural color');
const workshopDocument = readGlb('full-scene');
const areaLights = workshopDocument.nodes.find((node) => node.extras?.areaLights)?.extras.areaLights;
assert.ok(workshopDocument.nodes.some((node) => workshopDocument.cameras?.[node.camera]?.type === 'perspective'), 'Workshop needs its interior camera');
assert.ok(workshopDocument.extensions?.KHR_lights_punctual?.lights.length && areaLights && JSON.parse(areaLights).length, 'Workshop export needs its scene lights');
assert.ok(!workshopDocument.nodes.some((node) => node.name?.startsWith('COL_')), 'Workshop must omit collision proxies');
console.log(`Checked ${htmlFiles.length} pages, links, games and 3D galleries. Base: ${base}`);
