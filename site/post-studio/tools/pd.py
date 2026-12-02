#!/usr/bin/env python3
"""Public-domain artworks for ATH posts (Formats tab).

Fetches open-access images from the Art Institute of Chicago and the Met, only when the museum marks them public domain,
saves them at post size into site/post-studio/art/pd/<folder>/ with one JSON credit file per image, and rebuilds
art/pd/credits.js (window.PD = {"art/pd/<folder>/<file>.jpg": {title, artist, date, museum, link, license}}).

  python3 tools/pd.py aic "<search words>" --folder monet --n 12 [--artist "Claude Monet"]
  python3 tools/pd.py met "<search words>" --folder vangogh --n 8 [--artist "Vincent van Gogh"]
  python3 tools/pd.py aic-id 16568 --folder monet          (one known object)
  python3 tools/pd.py met-id 436532 --folder vangogh
  python3 tools/pd.py index                                 (rebuild credits.js)
Run from site/post-studio. Never cropped here: the posts decide how to show the whole work.
"""
import json, os, re, sys, io, time, urllib.request, urllib.parse
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PD = os.path.join(ROOT, 'art', 'pd')
UA = {'User-Agent': 'ath-post-studio/1.0 (public-domain image fetch)', 'AIC-User-Agent': 'ath-post-studio (public-domain image fetch)'}
MAX = 1400

def get(url, raw=False):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                b = r.read(); return b if raw else json.loads(b)
        except Exception as e:
            if i == 3: raise
            time.sleep(1.5 * (i + 1))

def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60]

def save(folder, name, img_bytes, meta):
    d = os.path.join(PD, folder); os.makedirs(d, exist_ok=True)
    im = Image.open(io.BytesIO(img_bytes)).convert('RGB'); w, h = im.size
    if max(w, h) > MAX: r = MAX / max(w, h); im = im.resize((round(w * r), round(h * r)), Image.LANCZOS)
    path = os.path.join(d, name + '.jpg'); im.save(path, 'JPEG', quality=82, optimize=True)
    meta = {**meta, 'w': im.size[0], 'h': im.size[1], 'license': 'Public domain'}
    json.dump(meta, open(os.path.join(d, name + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(f"saved art/pd/{folder}/{name}.jpg  {meta['title']} — {meta['artist']} ({meta['date']}), {meta['museum']}  {im.size}")

def aic_obj(a, folder):
    if not a.get('is_public_domain') or not a.get('image_id'): return False
    url = f"https://www.artic.edu/iiif/2/{a['image_id']}/full/1686,/0/default.jpg"
    try: b = get(url, raw=True)
    except Exception:
        b = get(f"https://www.artic.edu/iiif/2/{a['image_id']}/full/843,/0/default.jpg", raw=True)
    artist = (a.get('artist_title') or (a.get('artist_display') or '').split('\n')[0] or 'Unknown artist').strip()
    save(folder, slug(artist.split(' ')[-1] + '-' + a['title']) + '-' + str(a['id']), b, {'title': a['title'], 'artist': artist, 'date': a.get('date_display') or '',
        'museum': 'The Art Institute of Chicago', 'link': f"https://www.artic.edu/artworks/{a['id']}", 'medium': a.get('medium_display') or ''})
    return True

AIC_F = 'id,title,image_id,artist_title,artist_display,date_display,is_public_domain,medium_display'
def aic(q, folder, n, artist=None):
    got = 0; page = 1
    while got < n and page < 6:
        j = get('https://api.artic.edu/api/v1/artworks/search?' + urllib.parse.urlencode({'q': q, 'fields': AIC_F, 'limit': 40, 'page': page}))
        for a in j.get('data', []):
            if artist and artist.lower() not in (a.get('artist_title') or '').lower(): continue
            if aic_obj(a, folder): got += 1
            if got >= n: break
        page += 1
    print('aic:', got, 'saved')

def met_obj(oid, folder):
    o = get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}')
    if not o.get('isPublicDomain') or not o.get('primaryImage'): return False
    b = get(o['primaryImage'], raw=True)
    artist = o.get('artistDisplayName') or 'Unknown artist'
    save(folder, slug(artist.split(' ')[-1] + '-' + o['title']) + '-' + str(oid), b, {'title': o['title'], 'artist': artist, 'date': o.get('objectDate') or '',
        'museum': 'The Metropolitan Museum of Art', 'link': o.get('objectURL') or '', 'medium': o.get('medium') or ''})
    return True

def met(q, folder, n, artist=None):
    j = get('https://collectionapi.metmuseum.org/public/collection/v1.1/search?' + urllib.parse.urlencode({'hasImages': 'true', 'isPublicDomain': 'true', 'q': q, 'limit': 80}))
    got = 0
    for oid in j.get('objectIDs') or []:
        try:
            if artist:
                o = get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}')
                if artist.lower() not in (o.get('artistDisplayName') or '').lower(): continue
            if met_obj(oid, folder): got += 1
        except Exception as e: print('skip', oid, e)
        if got >= n: break
    print('met:', got, 'saved')

def index():
    out = {}
    for d, _, fs in os.walk(PD):
        for f in fs:
            if f.endswith('.json'):
                m = json.load(open(os.path.join(d, f)))
                rel = os.path.relpath(os.path.join(d, f[:-5] + '.jpg'), ROOT).replace(os.sep, '/')
                if os.path.exists(os.path.join(ROOT, rel)): out[rel] = m
    open(os.path.join(PD, 'credits.js'), 'w').write('// Built by tools/pd.py index. Public-domain artworks and their credits.\nwindow.PD = ' + json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True) + ';\n')
    print('index:', len(out), 'works')

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    cmd = a[0] if a else 'index'
    if cmd == 'aic': aic(a[1], opt('--folder', 'misc'), int(opt('--n', 8)), opt('--artist'))
    elif cmd == 'met': met(a[1], opt('--folder', 'misc'), int(opt('--n', 8)), opt('--artist'))
    elif cmd == 'aic-id': aic_obj(get(f'https://api.artic.edu/api/v1/artworks/{a[1]}?fields={AIC_F}')['data'], opt('--folder', 'misc'))
    elif cmd == 'met-id': met_obj(a[1], opt('--folder', 'misc'))
    if cmd != 'index': index()
    else: index()
