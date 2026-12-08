#!/usr/bin/env python3
"""Check the static portfolio's routes, semantics and pricing without dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.refs = []
        self.stack = []
        self.errors = []
        self.headings = 0
        self.noindex = False
        self.tables = 0
        self.captions = 0
        self.unlabelled_cells = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        for attr in ('href', 'src'):
            if attrs.get(attr):
                self.refs.append(attrs[attr])
        self.headings += tag == 'h1'
        self.tables += tag == 'table'
        self.captions += tag == 'caption'
        self.unlabelled_cells += tag == 'td' and 'data-label' not in attrs
        if tag == 'meta' and attrs.get('name') == 'robots':
            self.noindex = 'noindex' in attrs.get('content', '')
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        # HTMLParser calls endtag after startendtag for <img />; void elements never enter the stack.
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append('Unexpected closing ' + tag)
        else:
            self.stack.pop()


def main():
    files = [ROOT / 'index.html', ROOT / 'about.html', ROOT / 'pricing.html', ROOT / 'process' / 'index.html', ROOT / 'how-it-works.html']
    files += sorted((ROOT / 'work').glob('*.html'))
    files += sorted((ROOT / 'demo').glob('*.html'))
    pages = {}
    errors = []
    for path in files:
        page = Page()
        page.feed(path.read_text())
        pages[path.resolve()] = page
        errors += [(path.relative_to(ROOT), error) for error in page.errors]
        if page.stack:
            errors.append((path.relative_to(ROOT), 'Unclosed tags: ' + str(page.stack)))
        duplicates = [key for key, count in Counter(page.ids).items() if count > 1]
        if duplicates:
            errors.append((path.relative_to(ROOT), 'Duplicate IDs: ' + str(duplicates)))
        if path.parent.name == 'demo' and not page.noindex:
            errors.append((path.relative_to(ROOT), 'Demo must remain noindex'))
        if path.parent.name != 'demo':
            if page.headings != 1:
                errors.append((path.relative_to(ROOT), 'Expected one h1'))
            if page.tables != page.captions or page.unlabelled_cells:
                errors.append((path.relative_to(ROOT), 'Table caption/mobile labels missing'))
    for path, page in pages.items():
        for ref in page.refs:
            url = urlsplit(ref)
            if url.scheme or url.netloc:
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if not target.exists():
                errors.append((path.relative_to(ROOT), 'Missing route/asset: ' + ref))
            # Demo hash routes are application routes, not fragment IDs.
            elif url.fragment and not url.fragment.startswith('/') and target in pages:
                if url.fragment not in pages[target].ids:
                    errors.append((path.relative_to(ROOT), 'Missing anchor: ' + ref))
    price_pairs = (
        ('pricing.html', ROOT / 'pricing.html'),
        ('how-it-works.html', ROOT / 'process' / 'index.html'),
    )
    for legacy_name, current in price_pairs:
        original = ROOT / '.nero-frontend' / 'before-design' / legacy_name
        if original.exists() and current.exists():
            pattern = r'<td[^>]*class="price"[^>]*>(.*?)</td>'
            old = re.findall(pattern, original.read_text(), re.S)
            new = re.findall(pattern, current.read_text(), re.S)
            if old != new:
                errors.append((current.relative_to(ROOT), 'Original price values changed'))
    for script in sorted((ROOT / 'js').glob('*.js')):
        subprocess.run(['node', '--check', str(script)], check=True)
        if script.name.startswith('demo-') and re.search(r'innerHTML\s*=', script.read_text()):
            errors.append((script.name, 'Unsafe HTML assignment'))
    for path in files:
        print('CHECK', path.relative_to(ROOT))
    for path, error in errors:
        print('FAIL', path, error)
    print(f'{len(files)} pages; all JavaScript syntax checked; {len(errors)} error(s).')
    return bool(errors)


if __name__ == '__main__':
    raise SystemExit(main())
