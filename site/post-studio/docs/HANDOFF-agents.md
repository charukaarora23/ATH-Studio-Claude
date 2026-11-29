# Handoff: ATH design + copy agents (updated 29 Nov 2026)

Read `CLAUDE.md` first (all of it), then this file.

## The user's goal
- Every open-call post powerful, converting and distinct: ~2,000 comments per post, ~5,000 submissions per call.
- A **design agent** and a **copywriting agent** strong enough to stop generic output.
- 10 reference sets → 10 styles. Each style = a design sheet inside the ATH brand guide → then a template set in the studio.

## Done in the session of 28–29 Nov
1. **Agents v2** (commit "Agents v2"):
   - `.claude/agents/ath-designer.md`: authority order (her words > Social guide > CLAUDE.md > open-call system structure > references; Instrument Serif/blood orange replaced by Baskerville/Chilli), a mandatory reference-analysis table (device → ATH translation → what's dropped), an approved vs rejected quality bar, fixed sequences (launch 8–10 slides, slide 2 works as a cover, never two text slides in a row), a render + DOM-overlap checklist, sheet must show slides whole.
   - `.claude/agents/ath-copywriter.md`: the Instagram data, hook bank, per-phase formulas, good/bad lines from her accounts, mapping to the 15 `monthPosts()`, self-check table.
2. **Style 01 · Specimen v3** (`site/post-studio/styles/style-01.html`, renders in `styles/renders/style-01/`): Issue 16 launch, 10 slides, White surface + Petrol #025054 accent, Burgundy fact panel (level Roasters spec label). Sequence: cover (Calling all artists + Howis artwork + giant 16 + spec panel) → giant 100 / $500 → theme (Baskerville statement, Lotito work) → what fits (serif index with superscripts) → past covers (Issue 14 cover + cover-artist index) → what you get (spec panel) → artwork in focus (Al-Sharif) → who can apply (checkboxes) → how to apply (circled steps, Zavidina) → end card (giant ISSUE16). New brand files: `brand/monogram-ath-burgundy.svg` (the real AtH monogram; `brand/monogram-burgundy.svg` is actually the "ATH PROJECT" mark) and `brand/logo-magazine-burgundy.svg`.
   - Known weak spots to fix next: empty top-right on the cover, "16 / Issue 16" repeated in the panel, slide 4 empty middle, slide 3 paragraph too small.
3. **Issue 16 copy deck** (`site/post-studio/docs/copy-issue16.md`): all 15 posts (11 retitled with reasons), 3 alt launch hooks, ManyChat DM, @opencallforartists_ caption. Keyword ISSUE16 in lines 1–2 everywhere, no fee, no counts, no invented juror.
   - Found in the live studio (not yet fixed): launch `caption()` calls Issue 16 a hardcover book sold via the ATH Shop, opens with a rhetorical question and says "1,500+ artists published"; magLaunch award slide says "Three artists receive more" though the call has one $500 award; template lines "about ten minutes", "artists from every continent" are invented; "01–05" numbers on Photograph / Five mistakes are counters. (`callLine()` computes the fee but does NOT output it — no fee leak.)
4. Deployed to production (commit bf4c1af).

## Waiting on the user
- Slide-by-slide feedback on Style 01 v3; Petrol vs Sky accent.
- Facts: one artwork minimum? multiple artworks allowed? closing time on 27 Dec? anything for runners-up? is the Issue 16 cover chosen from entries (strongest hook if yes)? did all Issue 13 artists come through the open call?
- Approval of the copy deck.

## Next steps
1. Apply her Style 01 feedback (run `ath-designer` with her notes; it reads its own file first).
2. Put the approved copy into the studio (`month.js` captions/slides, launch caption fixes above), keeping positional edits safe (CLAUDE.md: hide, never delete text elements; `shiftLaunch` for inserted slides).
3. Wire Style 01 as a template set in the studio (`campaign.js` / `month.js`).
4. Ask for the Style 02 references; repeat per style.

## Mistakes not to repeat
- Designing without reading her references and the guide; superficial word swaps presented as fixes; any fee; cutting posts; off-brand fonts, tilted stickers, circle seals, split grids, keyword bands, more than one accent per carousel.
