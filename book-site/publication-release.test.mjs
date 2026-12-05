import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const source = dirname(fileURLToPath(import.meta.url));
const output = join(source, 'publication-release');

test('exact-review release artifact is indexable, local and GA4-configured', async () => {
  const robots = await readFile(join(output, 'robots.txt'), 'utf8');
  assert.equal(robots, 'User-agent: *\nAllow: /\nSitemap: https://book.quantummechanicsbook.app/sitemap.xml\n');
  const pages = (await readdir(output, { recursive: true })).filter(file => file.endsWith('.html'));
  assert.ok(pages.length >= 15);
  for (const name of pages) {
    const html = await readFile(join(output, name), 'utf8');
    assert.doesNotMatch(html, /noindex|nofollow|local migration candidate|local preservation draft/i, name);
    assert.doesNotMatch(html, /(?:href|src)="https:\/\/quantummechanicsbook\.wordpress\.com\//, name);
    assert.match(html, /<meta name="book-ga4-measurement-id" content="G-X5Y1C68QMN">/);
  }
  const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, 13);
  for (const slug of ['c11-density-operator', 'c12-entangled-states', 'relativistic-qm']) {
    await assert.rejects(stat(join(output, slug, 'index.html')), { code: 'ENOENT' });
  }
  assert.ok((await stat(join(output, 'wp-content', 'uploads', '2025', '02', 'toc.pdf'))).size > 0);
});
