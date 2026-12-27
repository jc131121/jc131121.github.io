"""After the domain is confirmed, run: python prepare_domain.py https://DOMAIN ."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from xml.etree import ElementTree as ET
import argparse
import json
import re

parser = argparse.ArgumentParser(description='공식 도메인으로 사이트맵과 대표 주소를 생성합니다.')
parser.add_argument('origin')
args = parser.parse_args()
parts = urlsplit(args.origin)
if (parts.scheme != 'https' or not parts.hostname or parts.path not in ('','/')
        or parts.query or parts.fragment or parts.username or parts.password):
    parser.error('경로 없는 공식 HTTPS 도메인을 입력하세요.')
origin = 'https://' + parts.hostname.encode('idna').decode() + '/'
root = Path(__file__).resolve().parent
# Preserve editorial dates only for exact URLs still eligible for indexing.
source_map = root / 'sitemap.xml'
lastmods = {}
image_urls = {}
image_namespace = 'http://www.google.com/schemas/sitemap-image/1.1'
ET.register_namespace('image', image_namespace)
if source_map.is_file():
    for entry in ET.parse(source_map).findall('{*}url'):
        modified = entry.findtext('{*}lastmod')
        page_url = entry.findtext('{*}loc')
        if modified:
            lastmods[page_url] = modified
        urls = [item.findtext(f'{{{image_namespace}}}loc')
                for item in entry.findall(f'{{{image_namespace}}}image')]
        if urls:
            image_urls[page_url] = [url for url in urls if url and url.startswith(origin)]

sitemap = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')

# A page may have no JSON-LD, or several records (e.g. WebPage and Article).
ld = re.compile(r"""(<script\b[^>]*?\sTYPE\s*=\s*["']application/ld\+json["'][^>]*>)(.*?)(</script\s*>)""", re.I | re.S)
canonical = re.compile(r"""(<link\s+rel=["']canonical["']\s+href=["'])[^"']*(["']\s*/?>)""", re.I)
robots = re.compile(r"""<meta\b(?=[^>]*\sname=["']robots["'])(?=[^>]*\scontent=["'][^"']*\bnoindex\b)[^>]*>""", re.I)

def update_record(match, url, path):
    try:
        schema = json.loads(match[2])
    except json.JSONDecodeError as exc:
        raise ValueError(f'{path}: invalid JSON-LD: {exc}') from exc
    if not isinstance(schema, dict) or schema.get('@type') not in ('WebPage', 'CollectionPage', 'Article'):
        return match[0]
    schema['url'] = url
    crumbs = schema.get('breadcrumb')
    if isinstance(crumbs, dict):
        for item in crumbs.get('itemListElement', []):
            if isinstance(item, dict) and isinstance(item.get('item'), str):
                target = urlsplit(urljoin(url, item['item'])).path
                if target.endswith('/index.html'):
                    target = target.removesuffix('index.html')
                item['item'] = origin + target.lstrip('/')
    body = json.dumps(schema, ensure_ascii=False).replace('</', '<\\/')
    return match[1] + body + match[3]

for page in sorted(root.rglob('index.html')):
    path = page.relative_to(root).as_posix()
    url = origin + path.removesuffix('index.html')
    source = page.read_text(encoding='utf-8')
    source, count = canonical.subn(lambda m: m[1]+url+m[2], source)
    if count != 1:
        raise ValueError(f'{path}: expected one canonical link, found {count}')
    source = ld.sub(lambda m: update_record(m, url, path), source)
    page.write_text(source,encoding='utf-8')
    if not robots.search(source):
        entry = ET.SubElement(sitemap, 'url')
        ET.SubElement(entry, 'loc').text = url
        if url in lastmods:
            ET.SubElement(entry, 'lastmod').text = lastmods[url]
        for image_url in image_urls.get(url, []):
            image = ET.SubElement(entry, f'{{{image_namespace}}}image')
            ET.SubElement(image, f'{{{image_namespace}}}loc').text = image_url
ET.indent(sitemap)
ET.ElementTree(sitemap).write(root/'sitemap.xml', encoding='utf-8', xml_declaration=True)
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n',encoding='utf-8')
print(f'사이트맵에 {len(sitemap)}개 주소를 기록했습니다.')
