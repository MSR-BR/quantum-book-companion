import { book, chapters, companionContent, correctionDetails } from './book-data.mjs';
import { fullToc } from './book-toc.mjs';

function esc(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function outside(href, label, className = '') {
  return `<a class="${className}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only"> (opens in a new tab)</span></a>`;
}

function sectionRow(section) {
  const label = section.kind ? `${section.kind} ${section.number}` : section.number;
  return `<li class="atlas-toc-section"><div class="atlas-toc-line"><span class="atlas-toc-number">${esc(label)}</span><span>${esc(section.title)}</span><span class="atlas-toc-page">${section.page}</span></div>${section.children.length ? `<ol class="atlas-toc-subsections">${section.children.map(child => `<li><span class="atlas-toc-number">${esc(child.number)}</span><span>${esc(child.title)}</span><span class="atlas-toc-page">${child.page}</span></li>`).join('')}</ol>` : ''}</li>`;
}

function chapterPanel(chapter, localPreview) {
  const context = chapters[chapter.n - 1];
  const legacyNotes = { 11: 'c11-density-operator', 12: 'c12-entangled-states', 13: 'relativistic-qm' };
  const noteLink = legacyNotes[chapter.n]
    ? localPreview
      ? outside(`https://quantummechanicsbook.wordpress.com/${legacyNotes[chapter.n]}/`, `Read the original companion note for Chapter ${chapter.n}`)
      : `<a href="/${legacyNotes[chapter.n]}/">Read the companion note for Chapter ${chapter.n}</a>`
    : '';
  return `<li><details class="atlas-chapter" id="chapter-${chapter.n}"><summary><span class="atlas-chapter-number">${String(chapter.n).padStart(2, '0')}</span><span class="atlas-chapter-name">${esc(chapter.title)}</span><span class="atlas-chapter-count">${chapter.sections.length} entries</span></summary><div class="atlas-chapter-content">${context.intro ? `<p class="atlas-chapter-intro">${esc(context.intro)}</p>` : ''}<ol>${chapter.sections.map(sectionRow).join('')}</ol>${noteLink ? `<p class="atlas-chapter-extra">${noteLink}</p>` : ''}</div></details></li>`;
}

function chapterGroup(group, localPreview) {
  return `<section class="atlas-group" id="${group.id}"><div class="atlas-group-heading"><span>CHAPTERS ${group.range}</span><h3>${group.label}</h3></div><ol>${group.chapters.map(chapter => chapterPanel(chapter, localPreview)).join('')}</ol></section>`;
}

function correctionValue(item, version, localPreview) {
  const image = item[`${version}Image`];
  if (image) return `<a href="${esc(image)}" target="_blank" rel="noopener noreferrer"><img src="${esc(image)}" loading="lazy" alt="${esc(version === 'before' ? 'Expression printed in the book' : 'Corrected expression')}"><span class="sr-only"> (opens full-size image in a new tab)</span></a>`;
  if (version === 'after' && item.afterUrl) {
    const legacyHome = item.afterUrl === 'https://quantummechanicsbook.wordpress.com/';
    const link = legacyHome && !localPreview ? '<a href="/">Current companion site</a>' : outside(item.afterUrl, item.afterUrl);
    return item.instructorUrl ? `<p>Supporting material: ${link}</p><p>Instructor exercise solutions: ${outside(item.instructorUrl, item.instructorUrl)}</p>` : link;
  }
  return `<code>${esc(item[version])}</code>`;
}

function correctionCard(item, localPreview) {
  return `<details class="atlas-correction-card atlas-card"><summary><span class="atlas-correction-heading"><span class="atlas-correction-location">${esc(item.location)}</span><strong>${esc(item.title)}</strong></span><span class="atlas-correction-indicator" aria-hidden="true">+</span></summary><div class="atlas-correction-body"><div class="atlas-correction-compare"><div><h4>Printed</h4>${correctionValue(item, 'before', localPreview)}</div><div><h4>Corrected</h4>${correctionValue(item, 'after', localPreview)}</div></div>${item.note ? `<p class="atlas-correction-note">${esc(item.note)}</p>` : ''}</div></details>`;
}

export function renderChapterAtlas({ assetBase = '/options/', localPreview = true } = {}) {
  const groups = [
    { id: 'foundations', range: '01–05', label: 'Foundations', chapters: fullToc.slice(0, 5) },
    { id: 'methods', range: '06–10', label: 'Methods', chapters: fullToc.slice(5, 10) },
    { id: 'advanced-topics', range: '11–13', label: 'Advanced topics', chapters: fullToc.slice(10) },
  ];
  const bookLinks = [
    [book.shopUrl, 'Elsevier Shop'],
    [companionContent.links.amazonBook, 'Amazon'],
    [companionContent.links.googleBooks, 'Google Books'],
    [companionContent.links.scienceDirect, 'ScienceDirect'],
  ];
  const authorLinks = [
    [companionContent.author.site, 'Author website'],
    [companionContent.author.scholar, 'Google Scholar'],
    [companionContent.author.orcid, 'ORCID'],
    [companionContent.author.linkedin, 'LinkedIn'],
    [companionContent.author.lattes, 'Lattes'],
    [companionContent.author.youtube, 'YouTube'],
    [companionContent.author.amazon, 'Amazon author page'],
  ];

  return `<div class="selected-atlas" id="top">
    <header class="selected-atlas-header"><a class="selected-atlas-brand" href="#top">Quantum Mechanics</a></header>
    <div class="selected-atlas-layout">
      <aside class="selected-atlas-rail"><button class="atlas-menu-toggle" type="button" aria-controls="atlas-page-nav" aria-expanded="false">On this page <span aria-hidden="true">+</span></button><nav id="atlas-page-nav" aria-label="Book companion navigation"><a href="#app">QUANTUM app</a><a href="#overview">Description</a><a href="#video">Video</a><a href="#chapters">Table of Contents</a><a href="#resources">Book links</a><a href="#corrections">Corrigendum</a><a href="#author">About the author</a><a href="#contact">Contact</a></nav></aside>
      <div class="selected-atlas-main">
        <section class="selected-atlas-intro atlas-card" aria-labelledby="atlas-title"><div class="selected-atlas-intro-copy"><p class="selected-atlas-label">The book, its resources and its interactive companion</p><h1 id="atlas-title">${esc(book.title)}</h1><p class="selected-atlas-meta">${esc(book.author)} <span aria-hidden="true">·</span> ${esc(book.publisher)} <span aria-hidden="true">·</span> ISBN ${esc(book.isbn)}</p><p class="selected-atlas-intro-lead">From first principles to contemporary applications: explore the complete chapter outline, book resources and a new way to study with QUANTUM.</p><div class="atlas-hero-actions"><a href="#app">Discover the QUANTUM app</a><a href="#chapters">Explore the chapters</a></div></div><figure class="selected-atlas-cover"><img src="${esc(assetBase)}book-cover.jpg" width="938" height="1400" alt="Cover of Quantum Mechanics: Theory and Applications by Mario Reis"><figcaption>Quantum Mechanics: Theory and Applications</figcaption></figure></section>

        <section class="atlas-app" id="app" aria-labelledby="atlas-app-title"><div class="atlas-section-intro"><p class="selected-atlas-label">The interactive companion</p><h2 id="atlas-app-title">Meet QUANTUM.</h2><p>Go beyond reading. QUANTUM connects the book's topics to guided study, practice, simulations and a personal learning journey. It is a separate, interactive app; the printed book and this companion page remain available on their own.</p><div class="atlas-hero-actions">${outside(book.appUrl, 'Open the QUANTUM app')}<a href="#chapters">Browse the book first</a></div></div><div class="atlas-app-grid">${companionContent.appFeatures.map(([title, body], index) => `<article class="atlas-app-feature atlas-card"><span class="atlas-feature-index">0${index + 1}</span><h3>${esc(title)}</h3><p>${esc(body)}</p></article>`).join('')}</div></section>

        <section class="atlas-overview" id="overview"><div class="atlas-section-intro"><p class="selected-atlas-label">The book</p><h2>Description &amp; highlights</h2></div><div class="atlas-overview-grid"><article class="atlas-description atlas-card"><h3>Description</h3>${companionContent.description.map(text => `<p>${esc(text)}</p>`).join('')}</article><article class="atlas-audience atlas-card"><h3>Primary audience</h3><ul>${companionContent.audience.map(text => `<li>${esc(text)}</li>`).join('')}</ul></article><article class="atlas-highlights atlas-card"><h3>Key features</h3><ul>${companionContent.features.map(text => `<li>${esc(text)}</li>`).join('')}</ul></article></div><div class="atlas-metrics" aria-label="Book at a glance">${companionContent.legacyMetrics.map(([value, label]) => `<div><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join('')}</div></section>

        <section class="atlas-video-section atlas-card" id="video"><div><p class="selected-atlas-label">Introduction</p><h2>See the book</h2><p>Watch the introduction to the book.</p></div><div class="atlas-video-frame" id="atlas-video-frame"><button type="button" id="atlas-video-load" data-video-id="${esc(companionContent.links.youtubeId)}"><span aria-hidden="true">▶</span><strong>Play the introduction</strong><small>YouTube video</small></button></div></section>

        <section class="selected-atlas-chapters" id="chapters"><div class="selected-atlas-section-head"><div><p class="selected-atlas-label">The complete outline</p><h2>Table of Contents</h2></div><span>13 chapters</span></div><p class="atlas-toc-intro">Choose a chapter to reveal every listed section, subsection, application and appendix here on this page. Page numbers refer to the printed book.</p><div class="atlas-toc-controls"><button type="button" id="atlas-expand-all">Expand all chapters</button><button type="button" id="atlas-collapse-all">Collapse all</button></div>${groups.map(group => chapterGroup(group, localPreview)).join('')}</section>

        <section class="atlas-resources" id="resources"><div class="atlas-section-intro"><p class="selected-atlas-label">Continue exploring</p><h2>Book and learning resources</h2></div><div class="atlas-resources-grid"><article class="atlas-card"><h3>Find the book</h3><p>Available in hardback and e-book formats. Check current format and price with each retailer.</p><ul>${bookLinks.map(([href, label]) => `<li>${outside(href, label)}</li>`).join('')}</ul></article><article class="atlas-card"><h3>For instructors</h3><p>Exercise solutions and other teaching resources are provided through Elsevier Educate, subject to its access rules.</p>${outside(book.educateUrl, 'Elsevier Educate')}</article><article class="atlas-card"><h3>Institutional highlights</h3><ul><li>${outside(companionContent.links.uff, 'Fluminense Federal University')}</li><li>${outside(companionContent.links.faperj, 'FAPERJ')}</li><li>${outside(companionContent.links.sbpmat, 'SBPMat')}</li></ul></article></div></section>

        <section class="atlas-corrections" id="corrections"><div class="atlas-section-intro"><p class="selected-atlas-label">For the printed book</p><h2>Corrigendum</h2><p>Five corrections published on July 2, 2025. Open an item to compare the printed material with the correction.</p></div><div class="atlas-correction-grid">${correctionDetails.map(item => correctionCard(item, localPreview)).join('')}</div></section>

        <section class="atlas-author atlas-card" id="author"><img src="${esc(assetBase)}author-photo.jpg" width="676" height="900" loading="lazy" alt="Portrait of Mario Reis"><div><p class="selected-atlas-label">About the author</p><h2>Mario Reis</h2>${companionContent.author.biography.map(text => `<p>${esc(text)}</p>`).join('')}<div class="atlas-author-links">${authorLinks.map(([href, label]) => outside(href, label)).join('')}<a href="mailto:${esc(companionContent.author.email)}">Email the author</a></div></div></section>

        <section class="atlas-contact atlas-card" id="contact"><div><p class="selected-atlas-label">Get in touch</p><h2>Send a message</h2><p>Questions about the book or this companion site are welcome.</p><p class="atlas-contact-note">${localPreview ? 'This local preview does not store or send messages itself. ' : 'This page does not store or send messages itself. '}Submitting opens your email application with the message prepared.</p><a href="mailto:${esc(companionContent.author.email)}">${esc(companionContent.author.email)}</a></div><form id="atlas-contact-form" action="mailto:${esc(companionContent.author.email)}" method="post" enctype="text/plain"><label for="atlas-name">Name</label><input id="atlas-name" name="name" autocomplete="name" required><label for="atlas-email">Email</label><input id="atlas-email" name="email" type="email" autocomplete="email" required><label for="atlas-message">Message</label><textarea id="atlas-message" name="message" rows="6" required></textarea><button type="submit">Prepare email</button><p id="atlas-contact-status" role="status" aria-live="polite"></p></form></section>

        <footer class="selected-atlas-footer"><div><strong>${esc(book.title)}</strong><span>${esc(book.author)} · ISBN ${esc(book.isbn)}</span></div><div><a href="#top">Back to top</a>${localPreview ? outside('https://quantummechanicsbook.wordpress.com/', 'Original companion page') : '<a href="/corrigendum/">Corrigendum</a><a href="/privacy/">Privacy</a><button type="button" data-book-analytics-settings hidden>Analytics settings</button>'}</div>${localPreview ? '<small>Local review candidate · not published</small>' : ''}</footer>
      </div>
    </div>
  </div>`;
}
