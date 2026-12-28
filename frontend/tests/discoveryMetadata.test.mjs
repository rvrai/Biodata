import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('index.html');
const guide = read('public/llms.txt');
const sitemap = read('public/sitemap.xml');
const redirects = read('public/_redirects');
const root = 'https://rajvaibhavrai.in/';
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
const person = schema['@graph'].find(entry => entry['@type'] === 'Person');
const page = schema['@graph'].find(entry => entry['@type'] === 'ProfilePage');

test('canonical portfolio and person references are consistent', () => {
  assert.ok(html.includes('<link rel="canonical" href="' + root + '">'));
  assert.equal(person.url, root);
  assert.equal(person.name, 'Raj Vaibhav Rai');
  assert.ok(person.alternateName.includes('राज वैभव राय'));
  assert.deepEqual(person.sameAs, ['https://in.linkedin.com/in/rvrai', 'https://github.com/rvrai']);
  assert.equal(page.mainEntity['@id'], person['@id']);
  assert.equal(person.jobTitle, 'Senior Software Developer');
});

test('guide exposes useful public links without ranking claims', () => {
  assert.match(guide, /^# Raj Vaibhav Rai/);
  assert.match(guide, /^> Official portfolio/m);
  assert.ok(guide.includes(root));
  assert.ok(guide.includes('product management opportunities as a career transition'));
  assert.doesNotMatch(guide, /top ranked|best Android developer/i);
});

test('only canonical page appears in sitemap and guide bypasses SPA fallback', () => {
  assert.deepEqual(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1]), [root]);
  assert.ok(read('public/robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'));
  assert.ok(redirects.indexOf('/llms.txt') >= 0 && redirects.indexOf('/llms.txt') < redirects.indexOf('/*'));
  assert.match(read('vite.config.js'), /navigateFallbackDenylist/);
});

test('human-visible profile links and stable scroll metadata', () => {
  assert.match(html, /<noscript>[\s\S]*<h1>Raj Vaibhav Rai/);
  const about = read('src/components/organisms/About.jsx');
  assert.ok(about.includes('https://github.com/rvrai'));
  assert.ok(about.includes('https://in.linkedin.com/in/rvrai'));
  assert.match(about, /product management opportunities as a career transition/);
  assert.doesNotMatch(read('src/hooks/useSectionMeta.js'), /document\.title|meta\[name/);
});
