import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(path.join(dir, item.name)) : [path.join(dir, item.name)]); }
const files = walk(root).filter(file => file.endsWith('.html'));
const failures = [], titles = new Map(), descriptions = new Map();
let links = 0, schemas = 0;
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
for (const file of files) {
  const rel = path.relative(root, file).replaceAll('\\', '/');
  if (/^(google|yandex_)/.test(rel)) continue; // Search ownership file, not a content page.
  const route = '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  const fail = message => failures.push(route + ': ' + message);
  if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1) fail('expected one H1');
  for (const [pattern, seen, label] of [
    [/<title>([\s\S]*?)<\/title>/, titles, 'title'],
    [/<meta\s+name="description"\s+content="([^"]*)"/, descriptions, 'description'],
  ]) {
    const value = html.match(pattern)?.[1];
    if (!value) fail('missing ' + label);
    else if (seen.has(value)) fail('duplicate ' + label + ' with ' + seen.get(value));
    else seen.set(value, route);
  }
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  if (canonical !== 'https://www.visapath.pk' + route) fail('unexpected canonical: ' + canonical);
  if (!sitemap.includes('<loc>https://www.visapath.pk' + route + '</loc>')) fail('missing from sitemap');
  for (const match of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(match[1]); schemas++; } catch { fail('invalid JSON-LD'); }
  }
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (!href || /^(mailto:|tel:|javascript:)/.test(href)) continue;
    const url = new URL(href, 'https://www.visapath.pk' + route);
    if (!['www.visapath.pk', 'visapath.pk'].includes(url.hostname)) continue;
    links++;
    const target = path.join(root, decodeURIComponent(url.pathname));
    const resolved = url.pathname.endsWith('/') ? path.join(target, 'index.html') : target;
    if (!fs.existsSync(resolved)) fail('broken internal link: ' + href);
    else if (url.hash && resolved.endsWith('.html')) {
      const destination = fs.readFileSync(resolved, 'utf8');
      if (!destination.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"')) fail('missing anchor: ' + href);
    }
  }
  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(match[0])) fail('image missing alt attribute');
  }
}
console.log(JSON.stringify({ pages: titles.size, internalLinks: links, structuredDataBlocks: schemas, failures }, null, 2));
if (failures.length) process.exitCode = 1;
