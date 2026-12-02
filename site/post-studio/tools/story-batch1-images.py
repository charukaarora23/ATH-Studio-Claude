# Fetches the story batch 1 pictures still missing (Wikimedia Commons rate-limited this container on 2 Dec 2026).
# Public domain only (asserts the Commons licence). Skips files already saved. Run from anywhere:
#   python3 tools/story-batch1-images.py ; python3 tools/pd.py index ; python3 tools/story-data.py
# Commons tip: only standard thumbnail widths work (960/1280/1920); a 429 is per file and lasts a while, so re-run later.
import json, urllib.request, urllib.parse, io, time, os, re
from PIL import Image
UA = {'User-Agent': 'ATHPostStudio/1.0 (art education)'}
PD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'pd')
items = [
    ('night-watch', 'lundens-copy', 'File:Lundens - Nachtwache-Kopie.jpg', {'title': "The Company of Captain Banning Cocq (copy after Rembrandt's 'Night Watch')", 'artist': 'Gerrit Lundens', 'date': 'after 1642', 'museum': 'The National Gallery, London (on loan to the Rijksmuseum), via Wikimedia Commons'}),
    ('scream', 'scream-1910', 'File:Edvard Munch - The Scream - MM.M.00514 - Munch Museum.jpg', {'title': 'The Scream', 'artist': 'Edvard Munch', 'date': '1910', 'museum': 'MUNCH, Oslo (MM.M.00514), via Wikimedia Commons'}),
    ('water-lilies', 'self-portrait-1917', "File:Claude Monet-Portrait de l'artiste-1917.jpg", {'title': 'Self-Portrait', 'artist': 'Claude Monet', 'date': '1917', 'museum': "Musée d'Orsay, Paris, via Wikimedia Commons"}),
]


def get(u, raw=False):
    for i in range(5):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            return b if raw else json.loads(b)
        except Exception as e:
            print('  retry', e); time.sleep(30 * (i + 1))
    raise SystemExit('Commons still refusing; try again later')


for folder, name, f, meta in items:
    out = os.path.join(PD, folder, name + '.jpg')
    if os.path.exists(out):
        continue
    d = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': f, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'format': 'json'}))
    ii = list(d['query']['pages'].values())[0]['imageinfo'][0]
    lic = ii['extmetadata'].get('LicenseShortName', {}).get('value', '')
    assert 'public domain' in lic.lower() or lic.upper().startswith('PD') or 'cc0' in lic.lower(), (f, lic)
    o = ii['url'].split('?')[0]
    if ii['width'] > 1280:
        a, b = o.split('/commons/'); fn = o.rsplit('/', 1)[1]
        o = a + '/commons/thumb/' + b + '/1280px-' + fn
    im = Image.open(io.BytesIO(get(o, raw=True))).convert('RGB')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.save(out, 'JPEG', quality=88, optimize=True)
    meta = {**meta, 'link': 'https://commons.wikimedia.org/wiki/' + f.replace(' ', '_'), 'license': 'Public domain', 'w': im.size[0], 'h': im.size[1], 'commons_licence': lic}
    json.dump(meta, open(out[:-4] + '.json', 'w'), ensure_ascii=False, indent=1)
    print('saved', folder, name, im.size, flush=True)
    time.sleep(20)
