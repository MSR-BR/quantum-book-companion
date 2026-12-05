import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderChapterAtlas } from './chapter-atlas.mjs';
import { book, chapters, companionContent, correctionDetails } from './book-data.mjs';
import { fullToc } from './book-toc.mjs';

const source = dirname(fileURLToPath(import.meta.url));
const release = process.argv.includes('--release');
if (process.argv.slice(2).some(arg => arg !== '--release')) throw new Error('Unknown build option');
const output = join(source, release ? 'publication-release' : 'publication-preview');
const assets = join(output, 'assets');
const canonical = 'https://book.quantummechanicsbook.app/';
const title = 'Quantum Mechanics: Theory and Applications | Mario Reis';
const description = 'Explore the book’s complete 13-chapter outline, corrigendum, author resources, and the interactive QUANTUM study app.';
const ga4MeasurementId = String(process.env.BOOK_GA4_MEASUREMENT_ID || '').trim().toUpperCase();
const approvedMeasurementId = 'G-X5Y1C68QMN'; // Existing QUANTUM web stream; shared with the book-to-app journey.
if (ga4MeasurementId && !/^G-[A-Z0-9]{6,16}$/.test(ga4MeasurementId)) throw new Error('Invalid public BOOK_GA4_MEASUREMENT_ID');
if (release) {
  const currentSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
  if (process.env.BOOK_COMPANION_RELEASE_APPROVED_SHA !== currentSha) throw new Error('Exact release commit SHA has not been approved');
  if (execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: source, encoding: 'utf8' }).trim()) {
    throw new Error('Release source tree must be clean so the approved SHA identifies every input');
  }
  if (ga4MeasurementId !== approvedMeasurementId) throw new Error('Release must use the reviewed QUANTUM web-stream Measurement ID');
}
let imageAssets = {};

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;
const noindex = release ? '' : '<meta name="robots" content="noindex,nofollow">';
const structuredData = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${canonical}#website`, url: canonical, name: book.title, inLanguage: 'en' },
    { '@type': 'Book', '@id': `${canonical}#book`, name: book.title, isbn: book.isbn, author: { '@type': 'Person', name: book.author }, publisher: { '@type': 'Organization', name: book.publisher } },
    { '@type': 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: title, isPartOf: { '@id': `${canonical}#website` }, about: { '@id': `${canonical}#book` } },
  ],
}).replaceAll('<', '\\u003c');

function routePage({ title, summary, path, body, canonicalPath = path }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${noindex}<title>${escape(title)} | ${escape(book.title)}</title>
<meta name="description" content="${escape(summary)}"><link rel="canonical" href="${canonical}${canonicalPath.slice(1)}">
<meta property="og:type" content="article"><meta property="og:title" content="${escape(title)} | ${escape(book.title)}">
<meta property="og:description" content="${escape(summary)}"><meta property="og:url" content="${canonical}${canonicalPath.slice(1)}">
<meta property="og:image" content="${canonical}assets/book-cover.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="book-ga4-measurement-id" content="${escape(ga4MeasurementId)}">
<link rel="stylesheet" href="/assets/legacy.css"><link rel="stylesheet" href="/assets/analytics.css"><script src="/assets/analytics.js" defer></script></head><body>
<a class="skip" href="#main">Skip to content</a><header class="legacy-header"><a href="/">Quantum Mechanics</a><nav aria-label="Site"><a href="/">Book companion</a><a href="/corrigendum/">Corrigendum</a><a href="${escape(book.appUrl)}">QUANTUM app</a></nav></header>
<main id="main" class="legacy-main"><p class="eyebrow">Book companion${release ? '' : ' · local migration candidate'}</p><h1>${escape(title)}</h1><p class="legacy-summary">${escape(summary)}</p>${body}</main>
<footer class="legacy-footer"><p>${escape(book.title)} · ${escape(book.author)}</p><p>${link('/', 'Back to the book companion')} · ${link('/privacy/', 'Privacy')} · <button type="button" data-book-analytics-settings hidden>Analytics settings</button></p></footer></body></html>`;
}

async function writeRoute(path, contents) {
  const folder = join(output, path.replace(/^\/+|\/+$/g, ''));
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), contents);
}

function outlineSection(chapter) {
  return `<section class="legacy-card"><h2>Chapter outline</h2><ol>${chapter.sections.map(section => `<li>${escape(section.title)}${section.page ? `<span class="page">p. ${section.page}</span>` : ''}</li>`).join('')}</ol></section>`;
}

function correctionValue(item, version) {
  const image = item[`${version}Image`];
  if (image) return `<img src="${escape(imageAssets[image] ?? image)}" loading="lazy" alt="${version === 'before' ? 'Expression printed in the book' : 'Corrected expression'}">`;
  if (version === 'after' && item.afterUrl) {
    const legacyHome = item.afterUrl === 'https://quantummechanicsbook.wordpress.com/';
    return `<p>${link(legacyHome ? '/' : item.afterUrl, legacyHome ? 'Current companion site' : item.afterUrl)}</p>${item.instructorUrl ? `<p>Instructor solutions: ${link(item.instructorUrl, item.instructorUrl)}</p>` : ''}`;
  }
  return `<code>${escape(item[version])}</code>`;
}

function correctionCard(item) {
  return `<details class="legacy-card"><summary><span>${escape(item.location)}</span><strong>${escape(item.title)}</strong></summary><div class="correction-compare"><div><h2>Printed</h2>${correctionValue(item, 'before')}</div><div><h2>Corrected</h2>${correctionValue(item, 'after')}</div></div>${item.note ? `<p>${escape(item.note)}</p>` : ''}</details>`;
}

let html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${noindex}
  <meta name="theme-color" content="#164b38">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${canonical}assets/book-cover.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${structuredData}</script>
  <meta name="book-ga4-measurement-id" content="${escape(ga4MeasurementId)}">
  <link rel="stylesheet" href="/assets/options.css">
  <link rel="stylesheet" href="/assets/atlas.css">
  <link rel="stylesheet" href="/assets/analytics.css">
  <script src="/assets/atlas.js" defer></script>
  <script src="/assets/analytics.js" defer></script>
</head>
<body class="selected-atlas-page">
  <a class="skip" href="#main">Skip to content</a>
  <main id="main">${renderChapterAtlas({ assetBase: '/assets/', localPreview: false })}</main>
</body>
</html>`;

await mkdir(assets, { recursive: true });
for (const [from, to] of [
  ['layout-options-v2.css', 'options.css'],
  ['chapter-atlas.css', 'atlas.css'],
  ['chapter-atlas.js', 'atlas.js'],
  ['book-cover.jpg', 'book-cover.jpg'],
  ['author-photo.jpg', 'author-photo.jpg'],
  ['analytics.css', 'analytics.css'],
  ['analytics.js', 'analytics.js'],
]) {
  await writeFile(join(assets, to), await readFile(join(source, from)));
}
await writeFile(join(output, 'robots.txt'), `User-agent: *\n${release ? 'Allow' : 'Disallow'}: /\nSitemap: ${canonical}sitemap.xml\n`);
await writeFile(join(output, '.nojekyll'), '');
await writeFile(join(output, '404.html'), routePage({
  title: 'Page not found', summary: 'This older WordPress path has no corresponding published companion resource.',
  path: '/404.html', body: `<p>${link('/', 'Explore the current book companion')}</p>`,
}));
await copyFile(join(source, 'legacy.css'), join(assets, 'legacy.css'));

const legacySource = join(source, 'legacy-source');
const manifest = JSON.parse(await readFile(join(legacySource, 'manifest.json'), 'utf8'));
const expectedNotes = new Map([
  ['c11-density-operator', { number: 11, title: 'Density operator' }],
  ['c12-entangled-states', { number: 12, title: 'Entangled states' }],
  ['relativistic-qm', { number: 13, title: 'Relativistic quantum mechanics' }],
]);
if (manifest.pages.length !== expectedNotes.size || [...expectedNotes.keys()].some(slug => !manifest.pages.some(page => page.slug === slug))) {
  throw new Error('The three substantive WordPress notes must be snapshotted before building the candidate');
}
if (manifest.corrigendum_images?.length !== 4 || manifest.corrigendum_images.some(url => !manifest.assets[url])) {
  throw new Error('The four corrigendum images must be snapshotted before building the candidate');
}
if (manifest.legacy_toc?.path !== '/wp-content/uploads/2025/02/toc.pdf' || manifest.legacy_toc?.file !== 'toc.pdf') {
  throw new Error('The public legacy ToC PDF must be snapshotted before building the candidate');
}
const legacyToc = await readFile(join(legacySource, 'toc.pdf'));
if (legacyToc.length !== manifest.legacy_toc.bytes || !legacyToc.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
  throw new Error('Incomplete legacy ToC PDF snapshot');
}
await mkdir(join(output, 'wp-content', 'uploads', '2025', '02'), { recursive: true });
await writeFile(join(output, 'wp-content', 'uploads', '2025', '02', 'toc.pdf'), legacyToc);
imageAssets = Object.fromEntries(manifest.corrigendum_images.map(url => [url, `/legacy-assets/${manifest.assets[url].file}`]));
for (const [remote, local] of Object.entries(imageAssets)) html = html.replaceAll(remote, local);
await writeFile(join(output, 'index.html'), html);
const migratedAssets = join(output, 'legacy-assets');
await mkdir(migratedAssets, { recursive: true });
for (const file of await readdir(join(legacySource, 'assets'))) {
  await copyFile(join(legacySource, 'assets', file), join(migratedAssets, file));
}
for (const [slug, note] of expectedNotes) {
  const content = await readFile(join(legacySource, `${slug}.html`), 'utf8');
  const sourcePage = manifest.pages.find(page => page.slug === slug);
  if (!content.includes('/legacy-assets/') || !sourcePage?.source?.endsWith(`/${slug}/`)) throw new Error(`Incomplete chapter snapshot: ${slug}`);
  await writeRoute(slug, routePage({
    title: `Chapter ${note.number}: ${note.title}`,
    summary: `Explore the Chapter ${note.number} companion note on ${note.title.toLowerCase()}, with explanations and mathematical illustrations.`,
    path: `/${slug}/`,
    body: `${release ? '' : '<p class="review-notice">This is a local preservation draft of the existing public companion note. Its text, mathematical images, links and accessibility still require owner review before publication.</p>'}<p>${link(`/#chapter-${note.number}`, 'See this chapter in the complete book outline')}</p><article class="imported-note">${content}</article>`,
  }));
}

for (const [slug, number] of [
  ['old-quantum-physics', 1], ['wave-mechanics', 2], ['matrix-mechanics', 3],
  ['bound-and-unbound-states', 4], ['central-potential', 5], ['angular-momentum', 6],
  ['addition-of-angular-momenta', 7], ['time-independent-perturbation-theory', 8],
  ['time-dependent-perturbation-theory', 9], ['scattering', 10],
]) {
  const chapter = fullToc[number - 1];
  await writeRoute(slug, routePage({
    title: `Chapter ${number}: ${chapter.title}`,
    summary: chapters[number - 1].intro || `Explore Chapter ${number}, ${chapter.title}, including ${chapters[number - 1].topics.join(', ')}.`,
    path: `/${slug}/`,
    body: `<p>The former WordPress chapter page contained no full chapter note. This route now provides the chapter outline and a path into the complete table of contents.</p>${outlineSection(chapter)}<p>${link(`/#chapter-${number}`, 'Open this chapter in the complete outline')}</p>`,
  }));
}

await writeRoute('corrigendum', routePage({
  title: 'Corrigendum', summary: 'Corrections to the printed book, organized by location.',
  path: '/corrigendum/',
  body: `<p>Open each correction to compare the printed text with the update. Mathematical images are preserved locally for review alongside the original notes.</p><div class="correction-list">${correctionDetails.map(correctionCard).join('')}</div>`,
}));
await writeRoute('entangled-states', routePage({
  title: 'Entangled states', summary: 'Find Chapter 12 and its preserved companion note.',
  path: '/entangled-states/', canonicalPath: '/c12-entangled-states/',
  body: `<p>The former WordPress page was empty. ${link('/c12-entangled-states/', 'Read the Chapter 12 companion note')} or ${link('/#chapter-12', 'browse its full outline')}.</p>`,
}));
await writeRoute('conteudo-interativo', routePage({
  title: 'Interactive study', summary: 'Continue from the book companion to the QUANTUM learning app.',
  path: '/conteudo-interativo/', canonicalPath: '/',
  body: `<p>The former WordPress page had no substantive lesson content. ${link('/#app', 'Learn how the QUANTUM app supports study')} or ${link(book.appUrl, 'open QUANTUM')}.</p>`,
}));
await writeRoute('privacy', routePage({
  title: 'Privacy and analytics', summary: 'How this book companion handles optional analytics, contact and embedded media.',
  path: '/privacy/',
  body: `<section class="legacy-card"><h2>Optional analytics</h2><p>This static book companion does not require an account. When configured, Google Analytics 4 is optional: its tag is not loaded until you choose to allow analytics. We measure page views and an event for opening the separate QUANTUM app; we do not intentionally send your name, email, message, search terms or book notes to Analytics. Your analytics choice is stored in this browser so you can change it later with “Analytics settings.”</p><p>If you allow analytics, Google may use browser identifiers and cookies to process measurement data under its own terms. If you decline, no Google Analytics tag is loaded. Revoking a prior choice blocks new measurements in this page; previously transmitted data is not erased by that action.</p></section><section class="legacy-card"><h2>Contact and video</h2><p>The contact form prepares a message in your email application; this site does not store or transmit the draft. The embedded YouTube video loads only after you choose to play it, at which point YouTube's own privacy terms apply.</p><p>Questions about this site can be sent to ${link(`mailto:${companionContent.author.email}`, companionContent.author.email)}.</p></section>`,
}));
const canonicalPaths = [
  '/', '/corrigendum/', '/privacy/', ...[...expectedNotes.keys()].map(slug => `/${slug}/`),
  '/old-quantum-physics/', '/wave-mechanics/', '/matrix-mechanics/',
  '/bound-and-unbound-states/', '/central-potential/', '/angular-momentum/',
  '/addition-of-angular-momenta/', '/time-independent-perturbation-theory/',
  '/time-dependent-perturbation-theory/', '/scattering/',
];
await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${canonicalPaths.map(path => `  <url><loc>${canonical}${path.slice(1)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${release ? 'indexable release artifact' : 'noindex publication candidate'} with ${expectedNotes.size} preserved notes and legacy routes in ${output}`);
