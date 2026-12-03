# ATH Story playbook (the approved way to make a story post + reel)
Approved by the owner on Dec 2 2026 after the Mona Lisa rounds ("this is good"). Every new story follows this exactly.
Read with `docs/storytelling.md` (the content psychology). Where they differ, this file wins for stories.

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
- Rejected (Dec 2 2026): six 'format' posts (Letters to Theo etc.) that invented framings and coached artists. Withdrawn to `docs/series/withdrawn/`. Lesson: real story, general art lovers, nothing invented.
