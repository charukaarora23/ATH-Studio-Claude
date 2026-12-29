# Women in Arts Network · Marketing and Creative Studio

Open `index.html` in Chrome, Edge, Safari or Firefox. No install and no server.
Everything saves in this browser (localStorage for records, IndexedDB for images and PDFs). Use **Library → Download backup** to keep a copy.

## What works

| Section | Status |
| --- | --- |
| 00 Overview | Counts of planned, awaiting-approval, completed, scheduled and published work; upcoming posts; category breakdown. |
| 01 Content calendar | Month, week and list views. Drag posts between days, or drop on the unscheduled tray to clear a date. Click a day to add a post. Filters for category, campaign and status. Edit every post field. Duplicate and delete. **Plan a month** places ideas from your campaigns, interviews, portfolio list and spotlights on the days you choose, using the weekly counts you type in. |
| 02 Virtual exhibitions | One workspace per exhibition. Brief fields for every detail you supply, missing ones flagged. Source PDFs and images stored for download. Content directions built from your brief text only, each with *Add to calendar* or *Make carousel*. Campaign stage and performance notes. |
| 03 Women in Arts Magazine – Issue 2 | Same workspace as exhibitions, with magazine-specific fields (benefits, artist requirements, submission link) and the magazine content directions. |
| 04 Artist interviews | Paste the full interview. Analysis finds question-and-answer pairs and quote candidates, keeps the wording exactly, and shows the source line. Tick up to four answers for the carousel. Build creates a cover, answer slides and a closing slide with the link. Captions use the chosen quote. Photos are always shown whole (no crop, no blur). Slide 2 is a short bio without the artist's name, from the "About the artist" box or the pasted introduction. |
| 05 Portfolio promotion | All ideas from the brief in four groups. Ready-made "Why you need a professional artist portfolio" carousel (wording from the brief) and a 3-step tutorial with screenshot slots. Conversion CTAs to copy. |
| 06 Artist of the week | One record per artist: name, location, handle, portfolio link, biography, statement, portrait. Several artworks with titles and descriptions, included or left out, reordered. Carousel is built only from the fields you filled in. |
| 07 Design studio | Each carousel opens in an editor. Text, image, rectangle, circle, frame, line and arrow layers. Drag to move, corner handle to resize, double-click text to edit, double-click an image to replace it. Font, size, weight, italic, colour, alignment, line and letter spacing, box background, image fit and focal point, corner radius, opacity, lock, layer order, duplicate, delete. Slides: add, duplicate, delete, reorder by dragging thumbnails. Undo and redo. Keyboard nudging. |
| 07 Export | PNG or JPEG for the current slide, PNG or JPEG for all slides as a ZIP, preview of all slides, and project JSON. Export is 1080 × 1350, the Instagram carousel size. |
| 08 Captions and hashtags | Opener, main caption, call to action and hashtags generated from the record behind the carousel. Three alternative openers. Each field copies or downloads separately. Pre-publish checklist. |
| 09 Library | Every project by category, status or caption. Open, duplicate, delete, PNG or JPEG ZIP, caption text, project JSON. Backup and restore of all data including images. |
| Brand settings | Black, white and shocking pink with a hex field and saved swatches. Default font for new text. |

## What is not built, and why

- **Website steps are not verified.** The studio could not reach womeninartsnetwork.com from the build environment. Every website step is marked as unverified in the carousel checklist. Check each step on the live site before publishing.
- **Instagram is not read.** No Instagram content or account data was used. Post and caption text comes only from what you enter.
- **PDFs are stored, not read.** Uploaded PDFs and images can be downloaded from the campaign page. Paste any text you need into the brief.
- **Interview analysis is rule-based.** It selects existing sentences and labels them by keywords. It does not summarise or rewrite. A language model would give richer summaries, which needs an API key and a server-side call.
- **Pinterest references are not supported yet.** The studio has no reference upload. Keep them as images outside the studio for now; campaign source files can hold PDFs and images.
- **Website screenshots are placed by hand.** The editor has image layers and arrows, but no annotation presets (numbered callouts, zoom-to-region).
- **No shared data across devices.** Everything lives in one browser. A shared database is a separate build step, needed if more than one person edits.
- **No Instagram publishing.** Scheduling records the planned date. Downloads are posted manually.
- **No rotation** of layers yet. Text and image positions can be set precisely with the X, Y, width and height fields.
- **Text layout in PNG exports is close to the editor, not identical.** Check line breaks on the downloaded file before posting.

## Decisions to confirm

1. **Shocking pink** is set to `#FF2D95` as a placeholder. Send the exact hex and change it under Brand settings.
2. **Fonts**: no brand typeface was supplied. The studio uses Inter (sans) and Georgia (serif). Send the typefaces to replace them.
3. **Campaign details** (dates, deadlines, eligibility, submission rules, the magazine's benefits) were not supplied. The brief fields are empty and flagged until entered.
4. **Interview and artist records** are added one at a time from the pasted text and images.
