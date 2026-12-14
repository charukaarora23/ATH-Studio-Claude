"""Build one artist portfolio from a website profile link.

Usage: python3 make_portfolio.py <profile-url>
Reads the profile (name, location, Instagram handle, artist bio, tagline, portfolio works and photos),
downloads the photos into out/portfolio-<slug>/ and writes bundle.json and check.txt there.
Then run render_portfolio.js to make the template slides.
"""
import html, io, json, os, re, sys, urllib.request
from collections import OrderedDict
from bs4 import BeautifulSoup
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
UA = {'User-Agent': 'Mozilla/5.0 (WIAN studio portfolio tool)'}

def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

def clean_lines(soup):
    for t in soup(['script', 'style', 'noscript']):
        t.decompose()
    main = soup.find('main') or soup.body
    return [l.strip() for l in main.get_text('\n').split('\n') if l.strip()]

def between(lines, start, stop):
    i = lines.index(start) + 1 if start in lines else None
    if i is None:
        return []
    out = []
    for l in lines[i:]:
        if l == stop:
            break
        out.append(l)
    return out

def size_of(text):
    m = re.search(r'(\d+(?:\.\d+)?\s*[x×]\s*\d+(?:\.\d+)?\s*(?:in|inches|inch|\'\'|"|cm)?)', text, re.I)
    return m.group(1).replace('  ', ' ').strip() if m else ''

def portfolio_works(lines):
    """The Portfolio section: a title line followed by its description."""
    if 'Portfolio' not in lines:
        return []
    start = max(i for i, l in enumerate(lines) if l == 'Portfolio') + 1
    end = lines.index('Add Series', start) if 'Add Series' in lines[start:] else len(lines)
    block = lines[start:end]
    works = []
    i = 0
    while i < len(block):
        title = block[i]
        if i + 1 < len(block) and len(block[i + 1]) > 40 and len(title) <= 60:
            desc = block[i + 1]
            works.append({'title': title, 'caption': size_of(desc)})
            i += 2
        else:
            i += 1
    return works

def gallery_images(html_text):
    urls = []
    for u in re.findall(r'https://womeninartsnetwork\.com/wp-content/uploads/listing-uploads/[^"\s\')]+\.(?:jpe?g|png)', html_text, re.I):
        low = u.lower()
        if any(x in low for x in ('/logo/', 'headshot', 'screenshot', '-150x150', '-225x300')):
            continue
        base = re.sub(r'-\d+x\d+(?=\.\w+$)', '', u.split('/')[-1].lower())
        if base not in [b for b, _ in urls]:
            urls.append((base, u))
    return [u for _, u in urls]

def match_image(title, images, used):
    words = [w.lower() for w in re.findall(r'[A-Za-z]{4,}', title)]
    for u in images:
        if u in used:
            continue
        fname = u.split('/')[-1].lower()
        if any(w[:4] in fname for w in words):
            return u
    for u in images:
        if u not in used:
            return u
    return None

def main(url):
    slug = url.rstrip('/').split('/')[-1]
    raw = fetch(url).decode('utf-8', 'ignore')
    soup = BeautifulSoup(raw, 'html.parser')
    lines = clean_lines(BeautifulSoup(raw, 'html.parser'))
    title = html.unescape(soup.title.string or '') if soup.title else ''
    name = title.split(' - ')[0].strip() or slug.replace('-', ' ').title()
    country = ''
    if 'Verified listing' in lines:
        k = lines.index('Verified listing')
        tagline = lines[k + 1] if k + 1 < len(lines) else ''
        country = lines[k + 2] if k + 2 < len(lines) else ''
    else:
        tagline = ''
    handle = ''
    m = re.search(r'instagram\.com/([A-Za-z0-9._]+)', raw) or re.search(r'href="https?://@([A-Za-z0-9._]+)"', raw)
    if m:
        handle = '@' + m.group(1).strip('.')
    website = ''
    for w in re.findall(r'href="(https?://[^"]+)"[^>]*>\s*Website', raw):
        website = w
    if not website:
        for w in re.findall(r'href="(https?://[^"]+)"', raw):
            if '@' not in w and not re.search(r'womeninartsnetwork|share|facebook|instagram|twitter|x\.com|pinterest|linkedin|tumblr|reddit|whatsapp|telegram|vk\.com|mailto|google|wp-json|fb\.|cdn', w, re.I):
                website = w
                break
    bio_lines = between(lines, 'Artist Bio', 'Artist Statement')
    bio = ' '.join(bio_lines[:2]) if bio_lines else ''
    words = bio.split()
    bio = ' '.join(words[:60]) + ('…' if len(words) > 60 else '')
    works = portfolio_works(lines)
    images = gallery_images(raw)
    dest = os.path.join(OUT, 'portfolio-' + slug)
    os.makedirs(dest, exist_ok=True)
    used, check = [], []
    def save(u, name_):
        try:
            im = Image.open(io.BytesIO(fetch(u))).convert('RGB')
            im.thumbnail((1200, 1200))
            p = os.path.join(dest, name_)
            im.save(p, 'JPEG', quality=86)
            return os.path.relpath(p, HERE)
        except Exception as e:
            check.append(f'photo failed: {u} ({e})')
            return None
    artworks = []
    for i, w in enumerate(works[:4]):
        u = match_image(w['title'], images, used)
        if u:
            used.append(u)
            f = save(u, f'work-{i+1}.jpg')
            if f and w['title'].lower().split()[0][:4] not in u.lower():
                check.append(f'check the photo for "{w["title"]}": it was matched by order')
        else:
            f = None
            check.append(f'no photo found for "{w["title"]}"')
        artworks.append({'title': w['title'], 'caption': w['caption'], 'image': f})
    if not works:
        check.append('no Portfolio section on the profile: the artworks are the gallery photos, titles need adding')
        for k, u in enumerate(images[:4]):
            f = save(u, f'work-{k+1}.jpg')
            artworks.append({'title': 'Artwork title', 'caption': 'Medium and size', 'image': f})
    cover_u = images[0] if images else None
    bundle = {'slug': slug, 'link': url, 'name': name, 'sub': ('Artist · ' + country) if country else 'Artist',
              'handle': handle, 'bio': bio, 'quote': tagline,
              'cover': save(cover_u, 'cover.jpg') if cover_u else None,
              'bioPhoto': None, 'website': website, 'artworks': artworks}
    if not handle:
        check.append('no Instagram handle on the profile: the handle line shows the profile link')
        bundle['handle'] = url.split('://', 1)[1]
    if not bio:
        check.append('no artist bio found')
    with open(os.path.join(dest, 'bundle.json'), 'w', encoding='utf-8') as f:
        json.dump(bundle, f, ensure_ascii=False, indent=1)
    with open(os.path.join(dest, 'check.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(check) + '\n')
    print('bundle:', dest, '| works:', len(works), '| checks:', len(check))

if __name__ == '__main__':
    main(sys.argv[1])
