# ATH Story playbook (the approved way to make a story post + reel)
Approved by the owner on Dec 2 2026 after the Mona Lisa rounds ("this is good"). Every new story follows this exactly.
Read with `docs/storytelling.md` (the content psychology). Where they differ, this file wins for stories.

## 0. CHECKLIST: run on every story before it is shown to the owner (her feedback, Dec 3 2026)
She rejected the first Starry Night as "ridiculous… I can't make sense of what you're trying to say" and the reels for
bare dates on screen, too few pictures and missing subtitles. These are basics she has given many times. Every item is a must.
`python3 tools/story-check.py` checks the mechanical ones (and `tools/story-data.py` refuses to build a story that fails);
the storytelling ones are checked by reading the script aloud, in order, as if to a friend who knows nothing about art.

**Storytelling (read it aloud, top to bottom)**
1. It is a plain story told in order: who, where, what happened, then what happened next, then how it ended. No puzzles, no
   fragments that only make sense if you already know the facts ("He mentioned it in one line", "Not on his good list").
2. The first two slides/beats set the scene: the person, the place, the year, and why we should care (for Van Gogh: five
   months after he cut off his ear, he checked himself into an asylum).
3. Every slide/beat moves the story forward by one clear fact. If a line needs a second read, rewrite it.
4. Every quote says who said it, to whom, and what it was about, in the line itself. Context first, then the quote.
5. One feeling, one arc: the low point, the small beautiful moment, the turn, the ending we didn't expect.
6. Plain words. No "setback", "&c.", archive wording, art-school words or clever compression. Say it like a person.
7. Nothing invented, nothing changed to sound better. If the plain version isn't supported, cut it.

**Reel**
8. EVERY beat shows a picture that matches what the voice says at that moment. Only the last beat (the question) is text on colour.
9. EVERY beat shows the voice as subtitles (the engine draws them from `vo`; text beats carry `data-sub` too).
10. Screen label = what we are looking at and when ("Letter to Theo, May 1889", "The empty wall at the Louvre"),
    never a bare date or number ("1902", "12 February 1994"), never a repeat of the voice.
11. 100–140 voice words (under 60 s), max ~24 words per beat, one idea per beat; the hook in big caps on beat 1.

**Carousel**
12. Pictures carry the story: at least half the slides have a picture; never two text slides in a row.
13. Each slide: one bold line (the fact) + one short line of context. Under ~30 words per field.
14. Cover = the famous work + the keyword; ends with the easy question, then the end card.

**Facts**
15. MONEY RULE (Dec 4 2026): anything that costs money = stop, tell the owner the exact amount, wait for her yes. Fact-checking uses free sources; if a page can't be reached for free, ask her.
15a. NO unconfirmed claim ships (owner, Dec 3 2026). Every claim is confirmed by a source page that was opened and read (Wikipedia counts, owner Dec 4 2026; museum pages, Britannica and newspapers are better), or it is cut from the slides, the reel AND the caption. story-check.py fails on any `checks` row that is not confirmed/corrected/cut.

**Before showing her**
15. `python3 tools/story-check.py` passes; render every slide and every reel frame and LOOK at them
    (no `**`, no empty frames, subtitles visible, pictures match the words).
16. Show her the words first in plain prose (the story as she would tell it), then the design.

## 1. Pick the story (before any words)
- **Audience = the general public who love art, NOT artists** (owner, Dec 2 2026, after rejecting the 'Letters to Theo' post). A real event told as a story, like the Mona Lisa heist: real people, real events, in order, nothing added. No artist pain points, coaching, lessons or "what this means for your practice"; no invented framings or metaphors ("Who is your Theo?"); no questions about the reader's own life or career. Programme posts (open calls, books, fund) are a separate thing; never mix them into a story.
- A famous work, person or place the audience already knows + an untold turn. (Evidence: our 363 posts; median ≈ 27 shares.
  What went wide = famous work + one open question, e.g. Klimt's The Kiss 8,953 shares.) Unknown topics have no pull
  (the "Portraits between friends" series was paused for this reason).
- Every fact must be checkable from reachable sources. Pictures must be public domain (museum open access / Wikimedia Commons PD).

## 2. Write the script (words first, shown to the owner before design)
- Hook = one plain, concrete sentence with the famous keyword in it ("Someone walked out of the Louvre with the **Mona Lisa.**").
  No clickbait, no "Did you know", no questions as hooks. A second line can add a famous name ("Then the police questioned **Picasso.**").
- Thriller structure, open loops: each slide/beat ends pulling to the next ("Then they arrested a poet.", "The trail went cold.").
- Short, direct lines. One idea per slide. Keywords people search for.
- Ending: an EASY, friendly question about the story or the work itself, anyone can answer ("Have you seen her **in person?**") + save/follow. Never a
  controversial either/or (she rejected "Thief, or the man who made her famous?").
- `**phrase**` marks the one emphasised phrase per line → Baskerville italic (lower case inside caps lines; never caps).
- Reel voice lines: written to be heard, short sentences, ~120–135 words total = under 60 s. Screen text never repeats
  the voice (dates, names, labels only); the narration itself shows as subtitles.
- Never change a fact to make a line better. If a source doesn't support it, soften or cut it and say so in `flags`.

## 3. Facts and pictures
- Editor agent: sources every claim with the exact supporting sentence (`sources`), fetches PD pictures with credits.
- Independent fact-checker agent (parallel with the render): confirms against at least one non-Wikipedia source where
  reachable, writes `checks` + `proof`, makes minimal corrections. The drawer shows NOT FACT-CHECKED until then.
- Wikimedia: only standard thumbnail widths work (960/1280/1920, via curl with a plain User-Agent); else 400/429.
- Flag in the final message anything confirmed only via Wikipedia or search summaries, so she can check before boosting.

## 4. The JSON (docs/series/<name>.json) → `python3 tools/story-data.py` → Formats → Stories
Carousel slide types (house styles, alternate them; NO black):
`cover` (interview cover: photo full bleed, label, big bold white headline + italic phrase) · `face` (interview portrait:
person full bleed, label like "Suspect no. 1", huge name, one line) · `photo` (full-bleed photo, label, bold line) ·
`plate` (artwork whole on White or Pink + credit + bold line; artworks never cropped) · `caps` (Creative Fund caps
statement on Pink/White/Burgundy + Baskerville sub) · `heart` (Heart List text: Baskerville Burgundy, first sentence Pink) ·
`end` (brand end card: monogram, line, FOLLOW, handle). Order: cover → alternate picture slides and one text slide → … →
the easy question (caps) → end card. Never two text slides in a row.
Reel beat kinds: `photo` (full bleed, label `text`, the first beat also `hook` in big caps) · `art` (artwork whole on
White/Pink, ink subtitles under it) · `text` (caps statement on Pink/Burgundy/White; the last one = the question +
"Follow @artstoheartsproject"). Every beat has `vo`.

## 5. Sound
- Voice: ONE take for the whole reel (`{narrate:[lines]}`, ElevenLabs with timestamps) so it sounds natural; beats cut on
  the voice; subtitles timed to the words. Signature voice: Priyanka (paid ElevenLabs account, key in Vercel
  `ELEVENLABS_API_KEY`). Each version is recorded once and cached; only changing words or Pace costs credits.
- ATH music bed + soft whoosh on every cut (cached sfx); her own music upload replaces the bed.
- Reel header: Voice / Music / Sounds volume, Pace, Preview, ⬇ Download video (MP4, records in real time, Chrome).

## 6. Ship and learn
- Render locally (`node tools/render-formats.cjs <dir> story-<name>`), look at every slide, one deploy, live link.
- After posting: the Review tab tracks each post (48 h / 7 d reach, saves, shares vs the page median ≈ 27 shares).
  Write what worked/failed into this file under "Results" so the next script uses it.

## Results (fill in after each story is posted)
- Mona Lisa theft (Dec 2026): not posted yet.
- Batch 1 (Dec 3 2026, built + fact-checked, not posted): Night Watch, The Scream, Starry Night, Pearl Earring, Water Lilies.
- Rejected (Dec 3 2026): Starry Night v1 (confusing fragments, archive words, quotes without context) and reels with bare-date text beats, too few pictures, missing subtitles. Rewritten; checklist §0 + tools/story-check.py added.
- Rejected (Dec 2 2026): six 'format' posts (Letters to Theo etc.) that invented framings and coached artists. Withdrawn to `docs/series/withdrawn/`. Lesson: real story, general art lovers, nothing invented.

## One-word reel (APPROVED by the owner, Dec 4 2026: "this is ok now")
Reference @artlegado "MONET". Code `formats/one-word.js`; engine kind 'oneword' in api/stories.js.
- One word (a painter, or a subject) fixed SMALL at the top, white, never moving, never over the art.
- Six works, each WHOLE and still on a soft blur of itself (no zoom, no pan), ~4.5 s each, slow 2 s dissolves; ~30 s total.
- No voice. Music made for the painter (`api/voice?sfx=impressionist|postimp|japan|gallery`, 30 s), never the story bed; no whooshes.
- Pace in the reel header slows/quickens the whole reel; Length per beat.
- Carousel: cover = the work full bleed + the word; then each work whole on its blur, nothing on it, credit under it; the easy question; last slide = newsletter (`fmNewsletter`, @tsz.arts reference: painting full bleed, laptop + phone with our real stories, "Join our newsletter", Link in bio).
- Rejected on the way: narrated stories called one-word reels; works small on Pink; 0.5 s cuts; zoom-out transitions that split the work; the story music; big words over the paintings.
