#!/usr/bin/env python3
"""Sharp pictures from the Art Institute of Chicago (public-domain works only).

The AIC IIIF allowlist serves full/1686, , full/,1686 and 256-px tiles. Larger files and labelled *details* are stitched
from tiles here.

    python3 tools/aic-detail.py big <object_id> <out.jpg> [max_width]          # whole work, stitched to ~max_width (default 2600)
    python3 tools/aic-detail.py detail <object_id> <x0> <y0> <x1> <y1> <out.jpg> [width]
        # a detail: the region as fractions (0..1) of the whole picture, at about `width` px wide (default 1400)

Writes a sidecar .json with the work's credit (copied from the base picture's .json when it exists next to it).
Run from site/post-studio, then `python3 tools/pd.py index` so window.PD knows the new file.
"""
import io, json, math, os, sys, urllib.request
from PIL import Image

UA = {'User-Agent': 'ath-studio-image-fetch', 'AIC-User-Agent': 'ath-studio'}


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()


def info(oid):
    d = json.loads(get(f'https://api.artic.edu/api/v1/artworks/{oid}?fields=id,image_id,is_public_domain'))['data']
    if not d['is_public_domain']:
        sys.exit(f'{oid} is not public domain')
    base = f"https://www.artic.edu/iiif/2/{d['image_id']}"
    i = json.loads(get(base + '/info.json'))
    return base, i['width'], i['height']


def stitch(base, x0, y0, x1, y1, sf, W, H):
    """region in source pixels at scale factor sf (source px per output px). The allowlist only serves tiles on the
    IIIF tile grid (256 output px, aligned to multiples of 256*sf), so fetch the aligned tiles and crop."""
    reg = 256 * sf
    ax0, ay0 = (x0 // reg) * reg, (y0 // reg) * reg
    ax1, ay1 = min(W, -(-x1 // reg) * reg), min(H, -(-y1 // reg) * reg)
    im = Image.new('RGB', (math.ceil((ax1 - ax0) / sf), math.ceil((ay1 - ay0) / sf)))
    for y in range(ay0, ay1, reg):
        for x in range(ax0, ax1, reg):
            rw, rh = min(reg, W - x), min(reg, H - y)
            tw = max(1, math.ceil(rw / sf))
            t = Image.open(io.BytesIO(get(f'{base}/{x},{y},{rw},{rh}/{tw},/0/default.jpg'))).convert('RGB')
            im.paste(t, ((x - ax0) // sf, (y - ay0) // sf))
    return im.crop(((x0 - ax0) // sf, (y0 - ay0) // sf, (x1 - ax0) // sf, (y1 - ay0) // sf))


def sidecar(out, im, extra=None):
    stem = os.path.basename(out)[:-4]
    for cut in ('-detail', '-2000'):
        if cut in stem:
            stem = stem[:stem.index(cut)]
    src = os.path.join(os.path.dirname(out), stem + '.json')
    m = json.load(open(src)) if os.path.exists(src) else {}
    m['w'], m['h'] = im.size
    if extra:
        m.update(extra)
    json.dump(m, open(out[:-4] + '.json', 'w'), ensure_ascii=False, indent=1)


def main(a):
    if a[0] == 'big':
        oid, out = a[1], a[2]
        mw = int(a[3]) if len(a) > 3 else 2600
        base, W, H = info(oid)
        sf = max(1, 2 ** math.floor(math.log2(W / mw))) if W > mw else 1
        im = stitch(base, 0, 0, W, H, sf, W, H)
        if im.width > mw:
            im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
        im.save(out, quality=90)
        sidecar(out, im)
    else:
        oid, fx0, fy0, fx1, fy1, out = a[1], *map(float, a[2:6]), a[6]
        want = int(a[7]) if len(a) > 7 else 1400
        base, W, H = info(oid)
        x0, y0, x1, y1 = round(fx0 * W), round(fy0 * H), round(fx1 * W), round(fy1 * H)
        sf = max(1, 2 ** math.floor(math.log2((x1 - x0) / want))) if (x1 - x0) > want else 1
        im = stitch(base, x0, y0, x1, y1, sf, W, H)
        if im.width > want * 1.4:
            im = im.resize((want, round(im.height * want / im.width)), Image.LANCZOS)
        im.save(out, quality=90)
        sidecar(out, im, {'detail': [fx0, fy0, fx1, fy1]})
    print(out, im.size)


if __name__ == '__main__':
    main(sys.argv[1:])
