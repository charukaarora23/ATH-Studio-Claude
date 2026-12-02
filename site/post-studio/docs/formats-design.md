# Formats tab · shared design system (Dec 2 2026)

The owner's verdict on the first attempt: "terrible… nowhere near the aesthetics and instructions I've given… follow my design brief properly, keep design consistency but bring variety, every category has multiple post options, use openly sourced public-domain images." Everything below exists to meet that.

## Law, in order
1. Her words above.
2. `design/guidelines/src/social.html` (colour, type, corners, logo, the "never" list). Read it in full.
3. `CLAUDE.md` → Brand + design rules, User preferences learned, Growth Engine decisions.
4. `.claude/agents/ath-designer.md` sections 2–3 (translation rules; approved vs rejected).
5. The format's references in `reference/images/formats/<format>/` (her screenshots). Study them: the device, the rhythm, the type move, what makes people share/save.

## Shared system (every format, every post)
- Canvas: feed 1080×1350 (`slides()`); reels and stories 1080×1920 (`frames()`), keep the top 250 px and bottom 340 px free of key text.
- Brand line `fmBrand(c)` top-left on every slide except full-bleed reel beats. AtH monogram only on the cover (top right, `fmMonoCover`) and the end card (top centre; use `fmEnd`). White monogram on photos/dark grounds.
- Type: Inter Tight (`T_MED`, `T_REG`) + Libre Baskerville (`BASK`, italic via `fmIt` for one phrase or a title). Nothing else. Baskerville never in capitals. Sizes inside the guide ranges (cover 100–124 px, slide headline 56–76, figure 130–520, paragraph/quote Baskerville 56–72, supporting 30–36, credit 20).
- Surfaces (one per post, start to finish): White, Black #141111, Burgundy #6A0620, Night #52051A. Pink/Rose only as one moment (a pill, a panel), never a whole carousel. One accent at most (Sky / Lemon / Petrol / Pistachio) on small things only; Chilli #AA0003 for one word or the keyword pill.
- House choice for this tab: **art-history formats (public-domain works) live on Black or Night** (her references are dark, gallery-like); **our artists' formats live on White** with Burgundy moments; **statements/manifestos on Burgundy or Night**. Vary between posts inside a format by device and subject, not by breaking the system.
- Artworks: whole, big, never cropped, except a full-bleed cover or a full-bleed reel beat. Labelled *details* of public-domain paintings are allowed only in the viral formats (one subject many hands, one-word reel) and the label must say "Detail". Our artists' work always whole.
- Credits: every artwork inside a slide carries `fmCredit` (PD: artist, title in italic, date · museum; ours: artist @handle, title). No credit on covers; the caption credits everything (`fmCapCredit`).
- Text on photos/paintings: never on busy parts, never with gradients, dark bands or washes (she rejected these). Put type on the solid ground (the art sits in its own area) or on a calm empty area of a full-bleed image only when it is truly calm.
- No decorations, no tilted anything, no shadows on text, no counters ("01/07"), no section labels ("Start here"), no listicle voice, no circle badges. Small level pills are fine.
- Rhythm: cover → the point → 3–6 beats → end card (`fmEnd`). Never two text-only slides in a row. Slide 2 should work as a cover too.
- Copy: warm, plain, human English; no hype words (elevate, unlock, journey, dive in, game-changer). No application fee, no exact artist/applicant counts. Every fact true and sourced: put the source in the post's `note` or `cap`. Quotes word for word, with where they come from (e.g. Van Gogh letter number and date from vangoghletters.org).
- One action per post: follow promise, save/share, a question for comments, or a keyword (NEWSLETTER for the newsletter, FUND for the Creative Fund; open-call keywords only for live calls). Keyword on the end card; caption names it in the first two lines when used.

## Files and helpers (formats.js)
- Each format: `formats/<format-id>.js` calling `fmtPost({id, format, title, what, keyword, cap, note, slides(){…}, frames(){…}, video})`. Ids must be unique; prefix with the format (e.g. `own-vangogh-doubt`).
- Helpers: `FC` colours, `fmBrand`, `fmMonoCover`, `fmMonoEnd`, `fmIt`, `fmWork(path)` (reads PD credits), `fmFit(url, W, H)`, `fmPlate(work, slot, box, {dark, frame, noCredit, align})`, `fmBleed(work, slot)`, `fmCredit`, `fmCapCredit`, `fmEnd({bg, head, sub, kw})`; studio helpers `ivArt`, `ivMono`, `bkPic`, `esc`. Picture slots: `fm_<post>_<n>` (unique per slide) so the team can swap pictures.
- A slide = `{bg, html}` with absolutely positioned `.a` elements (each text block its own `.a` so it can be dragged and edited). Frames add `h:1920`.
- Public-domain images: `python3 tools/pd.py aic "<words>" --folder <folder> --n 8 --artist "<Name>"` or `met`, `aic-id`, `met-id`; files land in `art/pd/<folder>/` with credits, `art/pd/credits.js` is rebuilt. Only works the museum marks public domain. Check every picture by eye before using it (no frames, no photos of the back of a canvas, decent quality).
- Our artists' work: `art/issue16/` (pa1–pa18 = Issue 13 artists, credits in the Issue 16 preset `artists` field in index.html; m01–m26 = `poolCredits`).
- Reels: build the beats as `frames()`; then render them and encode an MP4 with ffmpeg into `art/reels/<post>.mp4` (H.264, yuv420p, 30 fps, no audio: music is added in Instagram) and set `video`.

## Done means
Every post rendered with Playwright (each slide at 1080×1350 / 1080×1920), every PNG looked at, the self-review table from ath-designer.md passed, no overlaps (measure text boxes), artworks whole and credited, and at least 3 distinct post options per format.
