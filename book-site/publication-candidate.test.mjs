import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'publication-preview');
const html = await readFile(join(output, 'index.html'), 'utf8');

test('approved Atlas is the root page of the separate publication candidate', () => {
  assert.match(html, /<title>Quantum Mechanics: Theory and Applications \| Mario Reis<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/book\.quantummechanicsbook\.app\/">/);
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  assert.equal((html.match(/class="atlas-chapter"/g) ?? []).length, 13);
  assert.equal((html.match(/class="atlas-correction-card atlas-card"/g) ?? []).length, 5);
  assert.match(html, /https:\/\/quantummechanicsbook\.app\//);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] || '{}')['@graph'];
  assert.equal(graph?.find(item => item['@type'] === 'Book')?.isbn, '978-0-443-32826-8');
  assert.doesNotMatch(html, /href="https:\/\/quantummechanicsbook\.wordpress\.com\//);
  for (const slug of ['c11-density-operator', 'c12-entangled-states', 'relativistic-qm']) {
    assert.doesNotMatch(html, new RegExp(`href="/${slug}/"`));
  }
  assert.doesNotMatch(html, /Visit the original page for its subscription and comments/);
  assert.doesNotMatch(html, /Local review candidate|This local preview|\/options\//);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const [, fragment] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(fragment), `missing in-page target #${fragment}`);
  }
});

test('candidate assets exist and crawling stays blocked before release approval', async () => {
  for (const name of ['options.css', 'atlas.css', 'atlas.js', 'legacy.css', 'analytics.css', 'analytics.js', 'book-cover.jpg', 'author-photo.jpg']) {
    assert.ok((await stat(join(output, 'assets', name))).size > 0, name);
  }
  assert.equal(await readFile(join(output, 'robots.txt'), 'utf8'), 'User-agent: *\nDisallow: /\nSitemap: https://book.quantummechanicsbook.app/sitemap.xml\n');
  assert.equal(await readFile(join(output, '.nojekyll'), 'utf8'), '');
});

test('obsolete WordPress notes remain archived but are excluded from the candidate', async () => {
  const manifest = JSON.parse(await readFile(join(root, 'legacy-source', 'manifest.json'), 'utf8'));
  assert.ok([0, 3].includes(manifest.pages.length));
  if (manifest.pages.length) assert.deepEqual(manifest.pages.map(page => page.slug).sort(), [
    'c11-density-operator', 'c12-entangled-states', 'relativistic-qm',
  ]);
  for (const page of manifest.pages) {
    const archivePath = join(root, 'legacy-source', `${page.slug}.html`);
    const source = await readFile(archivePath).catch(error => {
      if (error.code === 'ENOENT') return null; // Minimal public package omits retired snapshots.
      throw error;
    });
    if (source) {
      assert.equal(createHash('sha256').update(source).digest('hex'), page.html_sha256);
      assert.doesNotMatch(source.toString(), /<script|<iframe|<form|javascript:|onerror=|data-orig/i);
    }
    await assert.rejects(stat(join(output, page.slug, 'index.html')), { code: 'ENOENT' });
  }
  assert.ok([4, 93].includes(Object.keys(manifest.assets).length));
  assert.equal(manifest.corrigendum_images.length, 4);
  const retained = new Set(manifest.corrigendum_images.map(url => manifest.assets[url].file));
  assert.deepEqual((await readdir(join(output, 'legacy-assets'))).sort(), [...retained].sort());
  for (const url of manifest.corrigendum_images) {
    const asset = manifest.assets[url];
    const content = await readFile(join(output, 'legacy-assets', asset.file));
    assert.equal(content.length, asset.bytes);
    assert.equal(createHash('sha256').update(content).digest('hex'), asset.sha256);
  }
  const legacyToc = await readFile(join(output, 'wp-content', 'uploads', '2025', '02', 'toc.pdf'));
  assert.ok(legacyToc.subarray(0, 5).equals(Buffer.from('%PDF-')));
  assert.equal(legacyToc.length, manifest.legacy_toc.bytes);
  assert.equal(createHash('sha256').update(legacyToc).digest('hex'), manifest.legacy_toc.sha256);
});

test('legacy WordPress paths have explicit local outcomes before a site-wide redirect', async () => {
  const chapterSlugs = [
    'old-quantum-physics', 'wave-mechanics', 'matrix-mechanics', 'bound-and-unbound-states',
    'central-potential', 'angular-momentum', 'addition-of-angular-momenta',
    'time-independent-perturbation-theory', 'time-dependent-perturbation-theory', 'scattering',
  ];
  for (const slug of [...chapterSlugs, 'corrigendum', 'entangled-states', 'conteudo-interativo']) {
    const page = await readFile(join(output, slug, 'index.html'), 'utf8');
    assert.match(page, /<meta name="robots" content="noindex,nofollow">/);
    assert.match(page, /<h1>/);
    assert.match(page, /<a href="\/">/);
  }
  for (const slug of chapterSlugs) {
    const page = await readFile(join(output, slug, 'index.html'), 'utf8');
    assert.match(page, new RegExp(`<link rel="canonical" href="https://book\\.quantummechanicsbook\\.app/${slug}/">`));
  }
  const correctionPage = await readFile(join(output, 'corrigendum', 'index.html'), 'utf8');
  assert.equal((correctionPage.match(/<details class="legacy-card">/g) ?? []).length, 5);
  assert.equal((correctionPage.match(/<img src="\/legacy-assets\//g) ?? []).length, 4);
  assert.equal((html.match(/<img src="\/legacy-assets\//g) ?? []).length, 4);
  for (const retired of ['2023/04/12/this-project', '2023/03/11/hello-world', 'c11-density-operator', 'c12-entangled-states', 'relativistic-qm']) {
    await assert.rejects(stat(join(output, retired, 'index.html')), { code: 'ENOENT' });
  }
  assert.match(await readFile(join(output, '404.html'), 'utf8'), /Page not found/);
  assert.match(await readFile(join(output, 'assets', 'atlas.js'), 'utf8'), /openLinkedChapter/);
});

test('sitemap contains only the thirteen self-canonical content and policy routes', async () => {
  const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.equal(locations.length, 13);
  assert.equal(new Set(locations).size, 13);
  assert.ok(locations.includes('https://book.quantummechanicsbook.app/'));
  assert.ok(!locations.some(url => /\/(?:entangled-states|conteudo-interativo)\/$/.test(url)));
  for (const url of locations) {
    const path = new URL(url).pathname;
    const page = await readFile(join(output, path, 'index.html'), 'utf8');
    assert.ok(page.includes(`<link rel="canonical" href="${url}">`), url);
  }
});

test('analytics is dormant until a web stream is configured and visitor consents', async () => {
  assert.match(html, /<meta name="book-ga4-measurement-id" content="">/);
  assert.match(html, /href="\/privacy\/"/);
  const script = await readFile(join(output, 'assets', 'analytics.js'), 'utf8');
  assert.match(script, /if \(!\/\^G-/);
  assert.match(script, /analytics_storage: allowed \? 'granted' : 'denied'/);
  assert.match(script, /if \(choice === 'granted'\) enableAnalytics\(\)/);
});

test('every root-relative link and asset in the generated HTML resolves locally', async () => {
  for (const page of (await readdir(output, { recursive: true })).filter(file => file.endsWith('.html'))) {
    const markup = await readFile(join(output, page), 'utf8');
    assert.doesNotMatch(markup, /(?:href|src)="https:\/\/quantummechanicsbook\.wordpress\.com\//, page);
    for (const [, url] of markup.matchAll(/\b(?:href|src)="(\/[^"#?]*)/g)) {
      if (url.startsWith('//')) continue;
      const target = join(output, decodeURIComponent(url.slice(1)));
      const file = url.endsWith('/') ? join(target, 'index.html') : target;
      try {
        await stat(file);
      } catch (error) {
        if (error.code !== 'ENOENT' || url.endsWith('/')) throw error;
        await stat(join(target, 'index.html'));
      }
    }
  }
});
