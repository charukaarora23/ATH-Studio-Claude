# Handover: content pillars + engines (from the Dec 1–4 2026 session)

Read CLAUDE.md first (the MONEY RULE at the top is absolute). Then the owner's Playbook Center doc
(https://claude.ai/artifact/PAagkwhDMA4mV8fmqes411, Claude Docs id b37f80fd-1dee-4bd7-b075-6db2ca786d8c) and
`docs/story-playbook.md` (section 0 checklist). She edits the playbook in her own chat "ATH Studio Playbook"; re-read
the doc before every piece of work.

## What the owner asked for (her words, condensed, Dec 1–4 2026)
1. **New content pillars for @artstoheartsproject** beside books, Creative Fund and open calls:
   - **Engagement posts** for artists and users.
   - **Viral posts** (art history; posts that attract the general art audience and turn them into artists, art lovers and buyers). Virality is the goal: "the outcome, not the number".
   - **Statement / brand posts**: what Arts to Hearts believes, about artists, about collectors, telling a story, building a character.
   - **Collectors**: a dedicated section to nurture, inform and attract new art collectors.
   - **Readership**, and **artists**, as audiences too.
   - Mix them every week, balanced with open calls, fund and books. The studio proposes the weekly goals, mix and volume; she approves the rules.
2. **Topics are generated, not hand-fed**: "weekly three topics that you generate, or a month's topics". She does not want to give links for every post.
3. **Feedback loops**: give the studio each post's link, see how it did, and improve. Instant feedback, observations, suggested rules (she approves rules only).
4. **The one-artist reel** (her reference, Dec 1): a simple Monet reel she screen-recorded on Instagram, with very high saves and virality and no selling. It works as a funnel to a large audience. Build reels like this. One artist / one subject, intentional ("Monet's garden through Monet's lens"), shown as a real reel (the studio's reel engine: edit text, add music, voice, export), never stills on black.
5. Her reference formats (format library): one-word reel (@artlegado), themed artists carousel (@tsz.arts), buyer profile / running sentence (@theartquotient), lessons in their own words (@erichendrikx), identity (no degree / never too late, @art_storefronts), one subject many hands (@biografiadaarte), manifesto chant (@noirohio), quiet recommendation (@counterprintbooks). Labelled detail crops of public-domain paintings are allowed in viral posts. Every category must have several post options.
6. **Goals**: newsletter sign-ups (artstoheartsproject.com/ath-newsletter/), Substack (substack.com/@artstoheartsproject), website traffic, open-call entries, book sales, emails, DMs, organically.
7. **ManyChat**: automate everything on @artstoheartsproject, with no manual building. Flows, randomised message variants, safe from Meta blocks (no AI-sounding activity), UTMs, link collection, one keyword per post, linked to each post in the studio.
8. **Pages**: bring the Pages Command Center (20 pages) into the studio.
9. **Editor's Desk** (later): her voice via mic → carousel, a collab every 15 days.
10. **Engines, not one-offs** (Dec 4): "I do not have the time to approve one at a time". Each content type should get the same flow as the Story engine: suggest topics → she ticks several → the dashboard makes them all with the API key, using the minimum tokens, checked against the playbook automatically.

## Design + writing rules learned from her feedback (all in the playbook)
- Brand palette only: White, Burgundy #6A0620, Pink #FAD2E1, Rose #FFA1C2, Ink #1C1310. **No black backgrounds** (artworks look dull on black). No yellow, no gradients.
- Artworks whole and big (a crop only as a labelled "Detail" or a full-bleed cover).
- Credit on every picture, and in the caption.
- House styles alternate: interview cover, Creative Fund caps statement, Heart List text, artwork on White/Pink, brand end card with FOLLOW.
- Plain stories told in order: who, where, what happened, then what. Context before quotes. A simple keyword hook. An easy, friendly closing question. Nothing invented. No coaching artists in viral posts. Programme posts are kept separate.
- Reels:
  - The voice tells the story; subtitles show it on every beat.
  - A different picture on every beat; labels say what we see, never a bare date.
  - Under 60 s. ATH music bed + soft whoosh. Volume, pace and music controls.
- Facts: every claim confirmed from a page that was opened and read (Wikipedia counts, owner Dec 4), or cut.
- `python3 tools/story-check.py` enforces the mechanical rules; `tools/story-data.py` refuses to build a failing story.

## Built and live (state on Dec 4 2026)
- **Stories** (Formats → Stories): six stories, carousel + voiced reel. Mona Lisa (approved), Night Watch, The Scream, Starry Night, Girl with a Pearl Earring, Water Lilies.
  - All pass the checker; every claim is confirmed or cut; every reel beat has its own picture.
  - Awaiting her verdict. Water Lilies changed story after the fact-check; she should re-read it.
  - Renders: `styles/renders/stories-b1/`.
- **Story engine** (Formats → Stories drawer):
  - Suggest topics (Haiku) → tick → make all.
  - Pipeline: Haiku research with ≤4 web searches → Sonnet writes once (recipe cached) → Haiku checks each line against the notes → pictures from Commons, then the Met, then AIC, never repeated → server-side playbook rules shown as ✓ or ⚠.
  - Code: `api/stories.js` + `formats/story.js`. Store: `stories/store.json`.
  - Not yet run live by the owner: test it once on a real topic and look at the result before scaling.
- Growth area (Plan, Review, Pages, Formats, ManyChat tabs), Review cron, Playbook Center + checker, money switches (`api/_paid.js`: all Claude/ElevenLabs features on).

## Format engines (built Dec 4 2026)
- Every library format (one-artist / one-word reel, themed artists, one subject many hands, in their own words, identity, manifesto, quiet recommendation, collectors running sentence) has its own engine box in its Formats section: suggest → tick → make all. Recipes in `api/_formats.js` (FORMATS[id].suggest / research / recipe), same pipeline + rules as the Story engine (`api/stories.js`, `b.suggest.fmt`, `b.draft.fmt`), drafts carry `format` and render with `formats/story.js`.

- **One-word reel v2 (Dec 4 2026, owner: "as the references")**: @artlegado look: ONE word fixed over 12-14 public-domain works shown whole, ~0.55 s a beat, no voice, music bed; White/Pink ground, Ink word; Pink question end beat. Carousel same look (cover word + work → one work per slide → question → FOLLOW). Code `formats/one-word.js` (OWR2: MONET, VAN GOGH, HOKUSAI). Engine: format kind 'oneword' → `oneWord()` in api/stories.js (Haiku plan, works from AIC open access by artist, Commons fallback). NOT a narrated story: narrated one-artist pieces (Monet haystacks, Hokusai Fuji, Cassatt mothers) live under Stories.

## Not built yet (her order is open; suggested order)
1. **Engines for every other pillar**, same pattern as the Story engine. Each needs its own recipe in the playbook and its own checks:
   - **One-artist reel** (the Monet reference).
   - **Engagement posts**.
   - **Statement / manifesto posts**.
   - **Collector posts**.
   - **Readership posts**.
   - **The other library formats**: themed artists, one subject many hands, quiet recommendation, buyer profile, identity, own words.
2. **Weekly planner hooked to the engines**: the Growth → Plan week proposes goals, mix and topics across pillars → she approves → "Make it" feeds the engine.
3. **Book posts**:
    - the rest of a book's life (cover artist, award winner + interviews, theme, editor's note, artist features, look inside, share kits);
    - a plan across all books.
4. **Open calls**: month posts reworked around what performed, and a distinct launch carousel per style. The Issue 16 Style 01 design and copy deck are still awaiting her approval.
5. **ManyChat agent** (Growth phase 3): the master flow, variants, UTMs, one keyword per post.
6. **Editor's Desk.**

## Loose ends
- **Better pictures** for a few story beats (Wikimedia rate-limited us all session):
    - Victor de Stuers photo ("Victor de Stuers 1890.jpg");
    - a photo of Munch;
    - the 1911 Domenica del Corriere drawing ("Stealing_Mona_Lisa.jpg");
    - the Night Watch restoration 1946 (Van de Poll, CC0);
    - Apollinaire with the judge 1911;
    - the empty frame at the Nice carnival 1912.

  Swap them in when Commons answers (slowly; standard thumb widths 960/1280/1920 only).
- **Housekeeping**: remove Vercel SHOP_API_DEBUG_KEY and the misnamed env var; relink the Texture book sheet; press Books Sync.
