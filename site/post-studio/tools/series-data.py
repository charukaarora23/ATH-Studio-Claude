#!/usr/bin/env python3
"""Build a Formats series data file from its content JSON, so the posts never hard-code text.

    python3 tools/series-data.py                       # the pilot: painting-each-other
    python3 tools/series-data.py <in.json> <out.js> <GLOBAL_NAME>

Reads docs/series/<series>.json (slides, reel beats, captions, images, sources, written and fact-checked there) and writes
formats/data/<series>.js as `window.<GLOBAL_NAME> = {...};`. The post file (formats/<series>.js) reads every word, picture,
caption and source from that object. Re-run this after any edit to the JSON (fact-check, proofreading), then hard-refresh.

Checks it prints (it still writes the file): pictures that are missing on disk, slide types the layouts don't know,
reel beats without text, captions without the keyword. Run from site/post-studio (paths in the JSON are relative to it).
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # site/post-studio
DEFAULT = ('docs/series/painting-each-other.json', 'formats/data/painting-each-other.js', 'SERIES_PEO')
KNOWN = {'cover', 'context', 'pair', 'work', 'quote', 'question', 'end'}


def main(argv):
    src, out, name = (argv[1:4] if len(argv) >= 4 else DEFAULT)
    src_p, out_p = os.path.join(HERE, src), os.path.join(HERE, out)
    with open(src_p, encoding='utf-8') as f:
        d = json.load(f)
    warn = []
    posts = [d.get('overview')] + list(d.get('deep') or [])
    for p in posts:
        if not p:
            continue
        for i, s in enumerate(p.get('slides') or [], 1):
            if s.get('type') not in KNOWN:
                warn.append(f"{p['id']} slide {i}: unknown type {s.get('type')!r} (shown with the Context layout)")
            img = s.get('image')
            if isinstance(img, dict) and img.get('path') and not os.path.exists(os.path.join(HERE, img['path'])):
                warn.append(f"{p['id']} slide {i}: picture missing on disk: {img['path']}")
    for r in d.get('reels') or []:
        for i, b in enumerate(r.get('beats') or [], 1):
            if not (b.get('text') or '').strip():
                warn.append(f"{r['post']} reel beat {i}: no text")
            img = b.get('image')
            if isinstance(img, dict) and img.get('path') and not os.path.exists(os.path.join(HERE, img['path'])):
                warn.append(f"{r['post']} reel beat {i}: picture missing on disk: {img['path']}")
    kw = d.get('keyword')
    for c in d.get('captions') or []:
        if kw and kw not in (c.get('text') or '')[:400]:
            warn.append(f"caption {c.get('post')}: keyword {kw} not in the first lines")
    ids = {s.get('id') for s in d.get('sources') or []}
    for p in posts:
        for i, s in enumerate((p or {}).get('slides') or [], 1):
            for sid in s.get('sources') or []:
                if sid not in ids:
                    warn.append(f"{p['id']} slide {i}: source {sid} not in sources")
    # drop the API urls (long, not needed in the browser); keep everything else as written
    def strip(o):
        if isinstance(o, dict):
            return {k: strip(v) for k, v in o.items() if k != 'api'}
        if isinstance(o, list):
            return [strip(v) for v in o]
        return o
    data = strip(d)
    os.makedirs(os.path.dirname(out_p), exist_ok=True)
    with open(out_p, 'w', encoding='utf-8') as f:
        f.write(f'/* Built by tools/series-data.py from {src}. Do not edit by hand: edit the JSON and run the script again. */\n')
        f.write(f'window.{name} = ')
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(';\n')
    n_sl = sum(len((p or {}).get('slides') or []) for p in posts)
    n_bt = sum(len(r.get('beats') or []) for r in d.get('reels') or [])
    print(f'wrote {out} ({len(posts)} posts, {n_sl} slides, {n_bt} reel beats, {len(ids)} sources)')
    for w in warn:
        print('WARN', w)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
