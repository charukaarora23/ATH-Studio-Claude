# Open Call For Artists · Marketing Studio

A working marketing workspace for Open Call For Artists. Open `index.html` in any modern browser (Chrome, Edge, Safari or Firefox). No install and no server are needed.

## What works now

| Section | What it does |
| --- | --- |
| 1 · Monthly calendar | Month, week and list views. Drag posts between days (or from the unscheduled tray). Click a post to edit every field. Filter by category and status. Generate a month plan: interviews on Mon/Wed/Fri (taken from the interview queue), exhibition posts on Tue/Thu/Sun spread across the campaign dates, website posts on Saturdays alternating artists and organisations. Export CSV or JSON. |
| 2 · Virtual exhibition | Campaign brief form for every detail you provide, with a missing-field check. Store source documents for download. Fourteen content directions built from the brief, each with Add to calendar or Make carousel. Missing details show as `[placeholders]`, never invented text. |
| 3 · Artist interviews | Paste the full interview, add the artist’s name, handle, website link, a profile photo and artwork images. Analyse extracts background, practice, process, insights and quotes. Every extracted line is verbatim, shows its source sentence, and can be edited or deleted. Build carousel creates the slides and a draft caption. |
| 4 · Website promotion | Carousel ideas for artists and for organisations, taken from the content plan. Tutorial starters with empty screenshot boxes you can fill in the editor. Reusable layouts saved from the editor. |
| 5 · Design editor | 1080 × 1350 slides. Add text, images, boxes, circles, lines and arrows. Drag to move, drag the corner to resize, double-click text to edit in place, double-click an empty picture box to upload. Fonts, sizes, weights, colours, alignment, line height, rotation, opacity, corner radius, fit (crop or contain). Layers with forward, back and lock. Duplicate, delete, undo and redo. Add, duplicate, move and delete slides. Preview all slides. Download PNG or JPEG per slide. Each carousel keeps its own brief and reference images. |
| 6 · Captions & hashtags | Generates an opening line, body, call to action and hashtags from the brief, the interview and the post. Three alternative openers to choose from. Copy, download as text, save to a carousel or a post. |
| 7 · Library & downloads | All carousels, filtered by category, status or captions. Search. Open, duplicate, delete, download PNG, export JSON. Published posts list. |

Everything saves automatically in the browser. Use **Download backup (JSON)** in the sidebar to keep a copy, and **Restore backup** to load it on another computer.

## Not included yet, and why

- **The live website, Instagram and the existing Arts to Hearts post studio were not reviewed.** They could not be reached from the environment where this was built. The visual direction uses the Arts to Hearts brand system (cream, burgundy, chilli-red accent, Archivo Black, Instrument Serif and Inter). It will change once the Pinterest references and the existing template are shared.
- **PDF text is not read.** Uploaded PDFs are stored for download. Paste the key text into the brief. Reading PDFs automatically needs a PDF library or a document service.
- **Interview analysis is rule-based.** It selects and sorts sentences from the text without rewriting them, so nothing is invented. A language model would give smarter summaries. That needs an API key and a server-side call, which are not set up here.
- **Pinterest references are stored beside each carousel but not analysed.** The template is the one default interview layout in code. Your own template can be built in the editor and saved as a layout.
- **Publishing to Instagram is not connected.** Downloads and manual posting only. Scheduling in the calendar is a planning record.
- **Storage is per browser.** Files are kept in the browser’s storage (IndexedDB for images). Clearing site data removes them, so keep backups.
- **Export layout is close to the preview, not identical.** Check text position on the downloaded PNG before posting.

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript). Open it directly.
- `README.md`: this file.
