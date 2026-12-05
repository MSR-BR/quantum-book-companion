"""Snapshot the three public, substantive WordPress notes for local review.

This deliberately imports no WordPress account, form, comment, subscriber or
analytics data. Output is a source snapshot, not an authorization to publish.
"""

from __future__ import annotations

import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlparse
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
DEST = ROOT / "legacy-source"
ASSETS = DEST / "assets"
SLUGS = ("c11-density-operator", "c12-entangled-states", "relativistic-qm")
HOST = "quantummechanicsbook.wordpress.com"
MAX_IMAGE_BYTES = 4_000_000
LEGACY_TOC_PATH = "/wp-content/uploads/2025/02/toc.pdf"
ALLOWED_TAGS = {
    "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li",
    "strong", "em", "b", "i", "a", "img", "figure", "figcaption",
    "blockquote", "code", "pre", "sup", "sub", "br", "hr", "table",
    "thead", "tbody", "tr", "th", "td",
}
VOID_TAGS = {"img", "br", "hr"}
SKIP_TAGS = {"script", "style", "noscript", "iframe", "form", "svg"}
IMAGE_TYPES = {
    "image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif",
    "image/webp": ".webp",
}


def fetch(url: str) -> tuple[bytes, str]:
    req = Request(url, headers={"User-Agent": "QUANTUM-companion-migration/1.0"})
    with urlopen(req, timeout=25) as response:
        kind = response.headers.get_content_type()
        data = response.read(MAX_IMAGE_BYTES + 1) if kind.startswith("image/") else response.read()
    if len(data) > MAX_IMAGE_BYTES and kind.startswith("image/"):
        raise ValueError(f"Image exceeds safety cap: {url}")
    return data, kind


def local_image(url: str, assets: dict[str, dict[str, object]]) -> str:
    parsed = urlparse(url)
    uploaded = parsed.hostname == HOST and parsed.path.startswith("/wp-content/uploads/")
    wordpress_formula = parsed.hostname in {"s0.wp.com", "s1.wp.com", "s2.wp.com", "s3.wp.com"} and parsed.path == "/latex.php"
    if parsed.scheme != "https" or not (uploaded or wordpress_formula):
        raise ValueError(f"Unexpected image origin: {url}")
    source = f"https://{HOST}{parsed.path}" if uploaded else url
    if source not in assets:
        data, kind = fetch(source)
        if kind not in IMAGE_TYPES:
            raise ValueError(f"Unexpected image type {kind}: {source}")
        name = hashlib.sha256(source.encode()).hexdigest()[:20] + IMAGE_TYPES[kind]
        (ASSETS / name).write_bytes(data)
        assets[source] = {"file": name, "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
    return f"/legacy-assets/{assets[source]['file']}"


class CleanHTML(HTMLParser):
    def __init__(self, assets: dict[str, dict[str, object]]) -> None:
        super().__init__(convert_charrefs=True)
        self.assets = assets
        self.parts: list[str] = []
        self.stack: list[tuple[str, str | None]] = []
        self.skip_depth = 0
        self.image_count = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self.skip_depth:
            if tag in SKIP_TAGS:
                self.skip_depth += 1
            return
        if tag in SKIP_TAGS:
            self.skip_depth = 1
            return
        if tag not in ALLOWED_TAGS:
            return
        attr = dict(attrs)
        rendered = tag
        safe_attrs: dict[str, str] = {}
        if tag == "img":
            src = attr.get("data-orig-file") or attr.get("src") or ""
            if not src:
                return
            safe_attrs["src"] = local_image(src, self.assets)
            safe_attrs["alt"] = attr.get("alt") or "Equation or figure from the original companion note"
            safe_attrs["loading"] = "lazy"
            self.image_count += 1
        elif tag == "a":
            href = attr.get("href") or ""
            if href.startswith("#"):
                safe_attrs["href"] = href
            else:
                parsed = urlparse(href)
                if parsed.scheme == "https" and parsed.hostname == HOST:
                    if parsed.path.startswith("/wp-content/uploads/") and parsed.path.lower().endswith(tuple(IMAGE_TYPES.values())):
                        safe_attrs["href"] = local_image(href, self.assets)
                    else:
                        safe_attrs["href"] = parsed.path or "/"
                        if parsed.fragment:
                            safe_attrs["href"] += "#" + parsed.fragment
                elif parsed.scheme in {"https", "mailto"}:
                    safe_attrs["href"] = href
                    if parsed.scheme == "https":
                        safe_attrs["target"] = "_blank"
                        safe_attrs["rel"] = "noopener noreferrer"
            if "href" not in safe_attrs:
                rendered = "span"
        elif tag.startswith("h") and len(tag) == 2:
            anchor = attr.get("id") or ""
            if anchor and re.fullmatch(r"[A-Za-z0-9_.!?-]+", anchor):
                safe_attrs["id"] = anchor
        attributes = "".join(f' {key}="{html.escape(value, quote=True)}"' for key, value in safe_attrs.items())
        self.parts.append(f"<{rendered}{attributes}>")
        if tag not in VOID_TAGS:
            self.stack.append((tag, rendered))

    def handle_endtag(self, tag: str) -> None:
        if self.skip_depth:
            if tag in SKIP_TAGS:
                self.skip_depth -= 1
            return
        if tag not in ALLOWED_TAGS or tag in VOID_TAGS:
            return
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                for _, rendered in reversed(self.stack[index:]):
                    self.parts.append(f"</{rendered}>")
                del self.stack[index:]
                return

    def handle_data(self, data: str) -> None:
        if not self.skip_depth:
            self.parts.append(html.escape(data))

    def finish(self) -> str:
        for _, rendered in reversed(self.stack):
            self.parts.append(f"</{rendered}>")
        return "".join(self.parts)


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    assets: dict[str, dict[str, object]] = {}
    old_manifest = DEST / "manifest.json"
    if old_manifest.exists():
        for url, record in json.loads(old_manifest.read_text(encoding="utf-8")).get("assets", {}).items():
            file = ASSETS / record["file"]
            if file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == record["sha256"]:
                assets[url] = record
    pages = []
    for slug in SLUGS:
        url = f"https://public-api.wordpress.com/rest/v1.1/sites/{HOST}/posts/slug:{slug}?type=page"
        body, kind = fetch(url)
        if kind != "application/json":
            raise ValueError(f"Unexpected API content type for {slug}: {kind}")
        source = json.loads(body)
        if source.get("slug") != slug or not source.get("content") or source.get("status") != "publish":
            raise ValueError(f"Unexpected or unpublished source page: {slug}")
        cleaner = CleanHTML(assets)
        cleaner.feed(source["content"])
        content = cleaner.finish()
        if len(content) < 1000:
            raise ValueError(f"Import looks incomplete: {slug}")
        (DEST / f"{slug}.html").write_text(content, encoding="utf-8")
        pages.append({
            "slug": slug,
            "source": source["URL"],
            "source_modified": source.get("modified"),
            "title": source["title"],
            "api_sha256": hashlib.sha256(body).hexdigest(),
            "html_sha256": hashlib.sha256(content.encode()).hexdigest(),
            "html_bytes": len(content.encode()),
            "images": cleaner.image_count,
        })
    correction_urls = re.findall(
        r"(?:before|after)Image: '(https://quantummechanicsbook\.wordpress\.com/wp-content/uploads/[^']+)'",
        (ROOT / "book-data.mjs").read_text(encoding="utf-8"),
    )
    if len(correction_urls) != 4 or len(set(correction_urls)) != 4:
        raise ValueError("Expected exactly four corrigendum images in the approved Atlas data")
    for url in correction_urls:
        local_image(url, assets)
    toc_url = f"https://{HOST}{LEGACY_TOC_PATH}"
    toc_data, toc_kind = fetch(toc_url)
    if toc_kind != "application/pdf" or not toc_data.startswith(b"%PDF-") or len(toc_data) > MAX_IMAGE_BYTES:
        raise ValueError("Unexpected legacy ToC PDF response")
    toc_file = DEST / "toc.pdf"
    toc_file.write_bytes(toc_data)
    manifest = {
        "purpose": "Local noindex preservation draft; publication rights/editorial review pending",
        "pages": pages,
        "corrigendum_images": correction_urls,
        "assets": assets,
        "legacy_toc": {"source": toc_url, "path": LEGACY_TOC_PATH, "file": "toc.pdf", "sha256": hashlib.sha256(toc_data).hexdigest(), "bytes": len(toc_data)},
    }
    (DEST / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Imported {len(pages)} public chapter notes and {len(assets)} distinct images for local review")


if __name__ == "__main__":
    main()
