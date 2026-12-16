"""Fetch the latest Artist Interviews from the Women in Arts Network WordPress API.

For each interview that is not yet in sync/state.json it writes sync/out/<slug>/bundle.json
(title, link, artist name, handle, location and the article in order: text and photos),
and downloads the photos next to it. Run:  python3 fetch_interviews.py [--all] [--limit N]
"""
import argparse, base64, html, io, json, os, re, sys, urllib.request
from collections import Counter
from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
STATE = os.path.join(HERE, 'state.json')
API = 'https://womeninartsnetwork.com/wp-json/wp/v2'
CATEGORY = 372  # Artist Interviews
BLOCK = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote']
STOP_PAIRS = {'Women In', 'In Arts', 'Arts Network', 'Still Life', 'High School', 'The High', 'Art Lessons',
              'Stone Mountain', 'Northside Hospital', 'Library Congress', 'Giggle Network', 'New York',
              'Coca Cola', 'Michael Arts', 'Georgia Medal'}

def get_json(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (WIAN studio sync)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))

def download(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (WIAN studio sync)'})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()

def save_jpeg(raw, path):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    im.thumbnail((1000, 1000))
    im.save(path, 'JPEG', quality=85)
    return path

def best_src(img):
    """The real photo address: lazy-loaded images keep the placeholder in src, so prefer data-src and the largest srcset entry."""
    cands = []
    for k in ('data-src', 'data-lazy-src', 'data-original', 'src'):
        v = img.get(k) or ''
        if v and not v.startswith('data:'):
            cands.append(v)
    ss = img.get('data-srcset') or img.get('srcset') or ''
    best = None
    for part in ss.split(','):
        bits = part.strip().split(' ')
        if len(bits) == 2 and bits[1].endswith('w'):
            w = int(bits[1][:-1])
            if best is None or w > best[0]:
                best = (w, bits[0])
    if best:
        cands.insert(0, best[1])
    return cands[0] if cands else ''

def walk_article(soup):
    """Text lines and photos in the order they appear in the article. Figure captions are skipped."""
    parts = []   # ('text', str) or ('img', src)
    def emit(el):
        buf = []
        def flush():
            t = re.sub(r'\s+', ' ', ''.join(buf)).strip()
            if t:
                parts.append(('text', t))
            buf.clear()
        def rec(node):
            for ch in node.children:
                if isinstance(ch, NavigableString):
                    buf.append(str(ch))
                elif isinstance(ch, Tag):
                    if ch.name == 'img':
                        flush()
                        src = best_src(ch)
                        if src and not src.lower().endswith(('.svg', '.gif')):
                            parts.append(('img', src))
                    elif ch.name in ('figcaption', 'script', 'style'):
                        continue
                    elif ch.name == 'br':
                        buf.append(' ')
                    else:
                        rec(ch)
            flush()
        rec(el)
    top = [t for t in soup.find_all(BLOCK + ['figure']) if not any(a.name in BLOCK + ['figure'] for a in t.parents if isinstance(a, Tag))]
    for t in top:
        if t.name == 'figure':
            img = t.find('img')
            if img is not None:
                src = best_src(img)
                if src and not src.lower().endswith(('.svg', '.gif')):
                    parts.append(('img', src))
        else:
            emit(t)
    # images directly under the article (not in a block) are picked up by the figure rule above
    return parts

def guess_name(text, title, slug=''):
    # the article slug starts with the artist's name ("emma-schreifels-..."): use it when the article names the same person
    toks = [t for t in slug.split('-') if t.isalpha()]
    if len(toks) >= 2:
        m = re.search(r'\b' + re.escape(toks[0]) + r'\s+' + re.escape(toks[1]) + r'\b', text + ' ' + title, re.I)
        if m:
            return ' '.join(w.capitalize() for w in m.group(0).split())
    counts = Counter()
    for m in re.finditer(r"\b([A-Z][a-z]+(?:-[A-Z][a-z]+)?) ([A-Z][a-z]+(?:-[A-Z][a-z]+)?)\b", title + ' ' + text):
        pair = m.group(1) + ' ' + m.group(2)
        if pair not in STOP_PAIRS:
            counts[pair] += 1
    # the title starts with the artist's name in most interviews: a pair in the title counts much more
    for pair in list(counts):
        if pair in title:
            counts[pair] += 10
    for m in re.finditer(r"\b([A-Z][a-z]+) ([A-Z][a-z]+)'s\b", title):
        counts[m.group(1)+' '+m.group(2)] += 20
    if counts:
        return counts.most_common(1)[0][0]
    return ''

def build_bundle(post, state_media):
    slug = post['slug']
    content = post['content']['rendered']
    soup = BeautifulSoup(content, 'html.parser')
    parts = walk_article(soup)
    text_all = ' '.join(p[1] for p in parts if p[0] == 'text')
    title = html.unescape(re.sub(r'<[^>]+>', '', post['title']['rendered']))
    link = post['link']
    handle = ''
    for a in soup.find_all('a', href=True):
        m = re.search(r'instagram\.com/([A-Za-z0-9._]+)', a['href'])
        if m and m.group(1).lower() not in ('womeninartsnetwork', 'p', 'reel'):
            handle = '@' + m.group(1)
            break
    loc = ''
    m = re.search(r"based in ([A-Z][^.,;\n]{2,40})", text_all)
    if m:
        loc = m.group(1).strip()
    name = guess_name(text_all, title, slug)
    dest = os.path.join(OUT, slug)
    os.makedirs(os.path.join(dest, 'img'), exist_ok=True)
    out_parts = []
    n = 0
    # the featured photo is the cover and portrait: it goes first
    feat = (post.get('_embedded', {}).get('wp:featuredmedia') or [{}])[0]
    feat_url = feat.get('source_url') or ''
    feat_key = os.path.basename(feat_url).rsplit('.', 1)[0].split('-scaled')[0].lower() if feat_url else ''
    urls = ([feat_url] if feat_url else []) + [p[1] for p in parts if p[0] == 'img']
    seen = set()
    img_index = {}
    for u in urls:
        key = os.path.basename(u).rsplit('.', 1)[0].split('-scaled')[0].lower()
        if key in seen:
            continue
        seen.add(key)
        try:
            raw = download(u)
            n += 1
            path = os.path.join(dest, 'img', f'img-{n:02d}.jpg')
            save_jpeg(raw, path)
            img_index[u] = path
        except Exception as e:
            print('  photo failed:', u, e, file=sys.stderr)
    for p in parts:
        if p[0] == 'text':
            out_parts.append({'t': 'text', 'v': p[1]})
        else:
            path = img_index.get(p[1])
            if path:
                out_parts.append({'t': 'img', 'file': os.path.relpath(path, HERE)})
    if feat_url and feat_url in img_index:
        out_parts = [{'t': 'img', 'file': os.path.relpath(img_index[feat_url], HERE)}] + [x for x in out_parts if not (x['t'] == 'img' and x['file'] == os.path.relpath(img_index[feat_url], HERE))]
    bundle = {'slug': slug, 'title': title, 'link': link, 'date': post['date'][:10], 'name': name,
              'handle': handle, 'location': loc, 'parts': out_parts}
    with open(os.path.join(dest, 'bundle.json'), 'w', encoding='utf-8') as f:
        json.dump(bundle, f, ensure_ascii=False, indent=1)
    return bundle

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--all', action='store_true', help='also fetch interviews already in state.json')
    ap.add_argument('--limit', type=int, default=5)
    a = ap.parse_args()
    state = json.load(open(STATE)) if os.path.exists(STATE) else {'done': []}
    posts = get_json(f'{API}/posts?categories={CATEGORY}&per_page={a.limit}&_embed=1&orderby=date&order=desc')
    new = [p for p in posts if a.all or p['slug'] not in state['done']]
    print(f'{len(posts)} latest, {len(new)} to fetch')
    for p in new:
        b = build_bundle(p, None)
        print(f"ok {b['slug']}: {len(b['parts'])} parts, name={b['name']!r}, handle={b['handle']!r}, location={b['location']!r}")
        if p['slug'] not in state['done']:
            state['done'].append(p['slug'])
    json.dump(state, open(STATE, 'w'), indent=1)

if __name__ == '__main__':
    main()
