#!/usr/bin/env python3
"""Build the data file for the series "Portraits between friends" (v3) from its content JSON.

    python3 tools/series-pbf.py            (run from anywhere; paths are relative to site/post-studio)

In:  docs/series/painting-each-other-v3.json   (copy, reel beats, captions, sources, checks, proof: written and fact-checked there)
Out: formats/data/portraits-between-friends.js  (window.SERIES_PBF), read by formats/portraits-between-friends.js

What it adds (pictures only, never words):
- every picture points at the sharper file next to it when one exists (<name>-2000.jpg, fetched with tools/aic-detail.py)
- detail slides get their labelled detail crops (<name>-detail-*.jpg, region stored in the crop's .json) in `details`
- spreads get `seam`: where the seam between the two slides falls across the work (0..1 of its width)
- checks: confirmed and corrected count as confirmed (the text now matches the source), cut claims are dropped,
  anything else stays unconfirmed (the drawer then says do not post); the reel's checks are attached to the post as well
Never edit the output by hand: fix the JSON and run this again.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT, NAME = 'docs/series/painting-each-other-v3.json', 'formats/data/portraits-between-friends.js', 'SERIES_PBF'
# where the seam falls across a spread's work (fraction of its width shown on the first slide). Default .5
SEAM = {
    'morisot-woman-at-her-toilette-11723': 0.40,   # the mirror and her signature on the first slide, the woman on the second
    'cezanne-auvers-panoramic-view-14556': 0.50,
}
KNOWN = {'cover', 'spread', 'plate', 'detail', 'story', 'quote', 'question', 'end'}


def pid(i):
    return 'pbf-' + re.sub(r'^pe3-', '', i)


def stem(path):
    return os.path.basename(path)[:-4]


def better(img, warn, where):
    if not isinstance(img, dict) or not img.get('path'):
        return img
    img = dict(img)
    p = img['path']
    big = p[:-4] + '-2000.jpg'
    if os.path.exists(os.path.join(HERE, big)):
        img['path'] = big
    elif not os.path.exists(os.path.join(HERE, p)):
        warn.append(f'{where}: picture missing on disk: {p}')
    img.pop('api', None)
    return img


def details(img):
    d = os.path.join(HERE, os.path.dirname(img['path']))
    base = stem(img['path']).replace('-2000', '')
    out = []
    for f in sorted(os.listdir(d)):
        if f.startswith(base + '-detail-') and f.endswith('.jpg'):
            meta = json.load(open(os.path.join(d, f[:-4] + '.json')))
            out.append({'path': os.path.join(os.path.dirname(img['path']), f), 'box': meta.get('detail'), 'w': meta.get('w'), 'h': meta.get('h')})
    return out


def checks(lst):
    out = []
    for c in lst or []:
        st = (c.get('status') or '').lower()
        if st == 'cut':
            continue
        out.append({'claim': c.get('claim', ''), 'source': c.get('source', ''), 'url': c.get('url', ''), 'note': c.get('note', ''),
                    'status': 'confirmed' if st in ('confirmed', 'corrected') else 'unconfirmed', 'was': st})
    return out


def main():
    d = json.load(open(os.path.join(HERE, SRC), encoding='utf-8'))
    warn = []
    C = d.get('checks') or {}
    kw = d.get('keyword') or ''
    kw = '' if (not kw or kw.lower().startswith('none')) else kw
    reels = {r['post']: r for r in d.get('reels') or []}
    posts = []
    for P in d.get('posts') or []:
        sl = []
        for i, s in enumerate(P.get('slides') or [], 1):
            s = {k: v for k, v in s.items() if k != 'sources'}
            if s.get('type') not in KNOWN:
                warn.append(f"{P['id']} slide {i}: unknown type {s.get('type')!r}")
            if s.get('image'):
                s['image'] = better(s['image'], warn, f"{P['id']} slide {i}")
                if s['type'] == 'detail':
                    s['details'] = details(s['image'])
                    if not s['details']:
                        warn.append(f"{P['id']} slide {i}: no detail crop on disk (tools/aic-detail.py detail …)")
                if s['type'] == 'spread':
                    s['seam'] = SEAM.get(stem(s['image']['path']).replace('-2000', ''), 0.5)
            sl.append(s)
        R = reels.get(P['id']) or {}
        beats = []
        for i, b in enumerate(R.get('beats') or [], 1):
            b = {k: v for k, v in b.items() if k != 'sources'}
            if b.get('image'):
                b['image'] = better(b['image'], warn, f"{P['id']} reel beat {i}")
            if not (b.get('text') or '').strip():
                warn.append(f"{P['id']} reel beat {i}: no on-screen text")
            beats.append(b)
        ck = checks(C.get(P['id'])) + checks(C.get('reel:' + P['id']))
        posts.append({'id': pid(P['id']), 'src': P['id'], 'title': P.get('title', ''), 'goal': P.get('goal', ''),
                      'caption': P.get('caption', ''), 'slides': sl,
                      'reel': {'title': R.get('title', ''), 'caption': R.get('caption', ''), 'beats': beats},
                      'checks': ck, 'proof': d.get('proof') if d.get('proof', {}).get('at') else None})
    data = {'series': d.get('series', 'Portraits between friends'), 'keyword': kw, 'posts': posts,
            'sources': [{k: v for k, v in s.items() if k != 'api'} for s in d.get('sources') or []]}
    with open(os.path.join(HERE, OUT), 'w', encoding='utf-8') as f:
        f.write(f'/* Built by tools/series-pbf.py from {SRC}. Do not edit by hand: edit the JSON and run the script again. */\n')
        f.write(f'window.{NAME} = ')
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(';\n')
    for p in posts:
        bad = sum(1 for c in p['checks'] if c['status'] != 'confirmed')
        print(f"{p['id']}: {len(p['slides'])} slides, {len(p['reel']['beats'])} beats, {len(p['checks'])} checks ({bad} unconfirmed)")
    for w in warn:
        print('WARN', w)


if __name__ == '__main__':
    main()
