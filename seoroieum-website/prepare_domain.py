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
sitemap = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
for page in sorted(root.rglob('index.html')):
    path = page.relative_to(root).as_posix()
    # Cloudflare Pages redirects index.html to the containing directory.
    url = origin + path.removesuffix('index.html')
    source = page.read_text(encoding='utf-8')
    source = re.sub(r'<link rel="canonical" href="[^"]*"/>', f'<link rel="canonical" href="{url}"/>', source)
    pattern = r'<script type="application/ld\+json">(.*?)</script>'
    match = re.search(pattern, source)
    schema = json.loads(match[1])
    schema['url'] = url
    for item in schema.get('breadcrumb', {}).get('itemListElement', []):
        if 'item' in item:
            # Root-relative identity is preserved even when rebinding a previous domain.
            target = urlsplit(urljoin(url, item['item'])).path
            if target.endswith('/index.html'):
                target = target.removesuffix('index.html')
            item['item'] = origin + target.lstrip('/')
    source = source[:match.start(1)] + json.dumps(schema,ensure_ascii=False) + source[match.end(1):]
    page.write_text(source,encoding='utf-8')
    if 'content="noindex,follow"' not in source:
        ET.SubElement(ET.SubElement(sitemap,'url'),'loc').text = url
ET.indent(sitemap)
ET.ElementTree(sitemap).write(root/'sitemap.xml', encoding='utf-8', xml_declaration=True)
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n',encoding='utf-8')
print(f'사이트맵에 {len(sitemap)}개 주소를 기록했습니다.')
