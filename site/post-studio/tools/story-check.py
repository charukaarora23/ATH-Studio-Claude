#!/usr/bin/env python3
"""Check every story script against docs/story-playbook.md before it is built or shown.

    python3 tools/story-check.py            # all docs/series/*.json stories
    python3 tools/story-check.py starry-night

Exit code 1 if any story breaks a rule. tools/story-data.py runs this first and refuses to build a failing story.
The rules come from the owner's feedback (Dec 2-3 2026); see the "Checklist" in docs/story-playbook.md.
"""
import json, os, re, sys, glob

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MONTHS = r'(january|february|march|april|may|june|july|august|september|october|november|december|c\.|ca\.|circa)'
BANNED = ['did you know', 'journey', 'timeless', 'lesson', 'your practice', 'your art', 'as an artist', 'delve',
          'testament', 'tapestry', 'game-changer', 'unlock', 'in this post', 'let that sink in']
TEXT_SLIDES = ('caps', 'heart')


def plain(t):
    return re.sub(r'\*\*', '', str(t or ''))


def bare_date(t):
    """True when a label says nothing but a date/number (e.g. '1902', '12 February 1994')."""
    left = re.sub(MONTHS, '', plain(t).lower())
    left = re.sub(r'[\d\s,.\-–/]+', '', left)
    return left == ''


def check(path):
    d = json.load(open(path))
    if not (isinstance(d.get('carousel'), dict) and isinstance(d.get('reel'), dict)):
        return None
    errs, warn = [], []
    slides, beats = d['carousel'].get('slides', []), d['reel'].get('beats', [])

    # ---- reel ----
    words = sum(len(plain(b.get('vo')).split()) for b in beats)
    if not 100 <= words <= 140:
        errs.append(f'reel voice is {words} words (needs 100-140 so it stays under 60 s)')
    if not beats or not beats[0].get('hook'):
        errs.append('reel beat 1 has no hook (big caps line over the first picture)')
    for j, b in enumerate(beats, 1):
        last = j == len(beats)
        vo = plain(b.get('vo'))
        if not vo:
            errs.append(f'reel beat {j}: no voice line (every beat is narrated and subtitled)')
        if len(vo.split()) > 26:
            errs.append(f'reel beat {j}: voice line is {len(vo.split())} words (max 26: one idea per beat)')
        if not last and not (b.get('image') or {}).get('path'):
            errs.append(f'reel beat {j}: no picture. Only the closing question may be text on colour; every other beat shows a picture')
        if b.get('text') and bare_date(b['text']):
            errs.append(f'reel beat {j}: screen label "{plain(b["text"])}" is only a date. Say what we are looking at (e.g. "Letter to Theo, May 1889")')
        if b.get('text') and not last and plain(b['text']).lower().strip(' .') in vo.lower():
            warn.append(f'reel beat {j}: screen label repeats the voice')
        p = (b.get('image') or {}).get('path')
        if p and not os.path.exists(os.path.join(HERE, p)):
            errs.append(f'reel beat {j}: picture missing on disk: {p}')
    seen = {}
    for j, b in enumerate(beats, 1):
        p = (b.get('image') or {}).get('path')
        if p:
            if p in seen:
                errs.append(f'reel beat {j}: same picture as beat {seen[p]} ({os.path.basename(p)}). Every beat needs its own picture (owner, Dec 4 2026)')
            else:
                seen[p] = j
    cs = [(s.get('image') or {}).get('path') for s in slides]
    for j in range(1, len(cs)):
        if cs[j] and cs[j] == cs[j - 1]:
            errs.append(f'slides {j}-{j + 1}: same picture twice in a row')
    if len([x for x in cs if x]) - len({x for x in cs if x}) > 1:
        errs.append('carousel: a picture is used more than twice in total; find more pictures')
    if beats and '?' not in plain(beats[-1].get('text') or beats[-1].get('vo')):
        errs.append('reel: last beat must be the easy question')

    # ---- carousel ----
    if not slides or slides[0].get('type') != 'cover':
        errs.append('carousel must start with the cover')
    if slides and slides[-1].get('type') != 'end':
        errs.append('carousel must end with the end card')
    for j, s in enumerate(slides, 1):
        t = s.get('type')
        if t in ('cover', 'plate', 'photo', 'face') and not (s.get('image') or {}).get('path'):
            errs.append(f'slide {j} ({t}): no picture')
        p = (s.get('image') or {}).get('path')
        if p and not os.path.exists(os.path.join(HERE, p)):
            errs.append(f'slide {j}: picture missing on disk: {p}')
        if j > 1 and t in TEXT_SLIDES and slides[j - 2].get('type') in TEXT_SLIDES:
            errs.append(f'slides {j - 1}-{j}: two text slides in a row')
        for f in ('head', 'line'):
            if str(s.get(f) or '').count('**') % 2:
                errs.append(f'slide {j}: unbalanced ** in {f}')
            if t != 'end' and len(plain(s.get(f)).split()) > 32:
                errs.append(f'slide {j}: {f} is {len(plain(s.get(f)).split())} words (keep it short: one idea per slide)')
    qs = [s for s in slides if s.get('type') == 'caps' and '?' in plain(s.get('head'))]
    if not qs:
        errs.append('carousel: no closing question slide')
    pics = len([s for s in slides if (s.get('image') or {}).get('path')])
    if pics < len(slides) / 2:
        errs.append(f'carousel: only {pics} of {len(slides)} slides have a picture (pictures carry the story)')

    # ---- words ----
    allt = ' '.join(plain(x.get(k)) for x in slides + beats for k in ('head', 'line', 'vo', 'text', 'hook')).lower() + ' ' + str(d.get('caption', '')).lower()
    for w in BANNED:
        if w in allt:
            errs.append(f'banned phrase: "{w}"')
    if re.search(r'\byour (career|practice|work|studio)\b', allt):
        errs.append('speaks to artists ("your …"): stories are for people who love art')
    if not d.get('checks'):
        errs.append('not fact-checked yet (no "checks")')
    else:
        rows = [x for v in (d['checks'].values() if isinstance(d['checks'], dict) else [d['checks']]) for x in (v if isinstance(v, list) else [])]
        for x in rows:
            if x.get('status') not in ('confirmed', 'corrected', 'cut'):
                errs.append(f'UNCONFIRMED claim (confirm with a second, non-Wikipedia source or cut it from the post): {x.get("claim", "")[:110]}')
    return errs, warn, words


def main():
    want = sys.argv[1:]
    files = sorted(glob.glob(os.path.join(HERE, 'docs/series/*.json')))
    bad = 0
    for f in files:
        name = os.path.basename(f)[:-5]
        if want and name not in want:
            continue
        r = check(f)
        if r is None:
            continue
        errs, warn, words = r
        print(f'{"FAIL" if errs else "ok  "} {name} ({words} words)')
        for e in errs:
            print('   ✗', e)
        for w in warn:
            print('   ·', w)
        bad += bool(errs)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
