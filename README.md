# QUANTUM book companion — private staging

This repository holds the independent, unpublished book companion candidate. It does not contain the QUANTUM app. No GitHub Pages workflow is active; `book-site/github-pages-workflow.yml.example` is a guarded template, not a release.

Build locally: `node book-site/build-publication-candidate.mjs` and `node --test book-site/publication-candidate.test.mjs`. The generated `book-site/publication-preview/` stays `noindex,nofollow` with a crawl-disallowing `robots.txt`. Do not enable Pages, connect the domain, or activate WordPress Site Redirect until editorial/rights, analytics, SEO, accessibility, URL and revision-specific release checks are approved.
