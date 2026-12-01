# ManyChat audit · @artstoheartsproject ("Contemporary Art Platform", Pro) · 1 Dec 2026

Read-only, through the ManyChat API (`/api/manychat-audit`). Nothing in ManyChat was changed.

## What is there
- **424 flows in 68 folders.** 137 flows sit in no folder. Many are duplicates ("copy", "copy copy copy", "converted to Facebook"), several are "Untitled". Folders repeat or are misspelt: "ATH Club" ×2, "PDFs" ×2, "Studio Wait List" / "Studiowaitlist", "MagWaitList" / "MAGWAIT LIST", "Portfolio" / "Portflio", "Virtual Exhibition" / "Virtual Exhibtion".
- **395 growth tools (triggers):** 157 comment triggers (Instagram "Post or Reel Comments" + "Facebook Comments"), 99 story-reply triggers, 98 live-comment triggers, 30 ad triggers, 9 ref links. The comment triggers are named only by number ("Post or Reel Comments #86 copy 4 copy 3 copy copy"), so nobody can tell which post or keyword each one serves.
- **82 tags,** mixed case and naming ("Art anD Women 3", "S101 ABSTRACT", "Failed migration CUF to SUF 09/08/2025 19:17") plus template leftovers ("Lead Magnet - <<<LEAD MAGNET NAME>>>", "Out Of Stock-<<PRODUCT NAME>>").
- **23 custom fields** incl. email, FIRST NAME, ath_application_clicks_total, ath_leads_apply_total, ath_submissions_total, several dated duplicates.
- **7 bot fields from an e-commerce template, still holding another shop's values:** STORE_URL = https://www.lashluxury.ca/, LEAD_MAGNET_URL = https://www.google.com, SALE_NAME "Super Sale", SALE_DISCOUNT 50, Abandoned Cart Discount "Boost15". Any flow that still uses them would send our followers to another business.
- Account timezone: Asia/Calcutta.

## What the API cannot show
Which triggers are switched on, each trigger's keywords, the messages inside flows, run counts, and failed sends. These need the ManyChat screens (Automation list with Runs/CTR, and Settings → Logs) or an export.

## Risks for the new system
1. Many live comment triggers + a new "any comment" master trigger = the same person could get two DMs. Old comment triggers must be switched off post by post as the master flow takes over.
2. Unknown keywords and unknown active triggers = clashes (FINDMORE, AWARD reused in Nov 2026).
3. Template bot fields pointing at lashluxury.ca and google.com.

## Proposed clean-up (owner approves; done in ManyChat, the API cannot delete)
1. Check whether any flow uses STORE_URL / LEAD_MAGNET_URL / SALE_*; clear those values.
2. Build the one master flow (studio-managed keywords).
3. Switch off old Instagram comment triggers once their posts are covered (keep story-reply and ads triggers until reviewed).
4. Move old flows into one "Archive 2024–2025" folder; keep folders: Master, Open calls, Books & magazine, Fund, Newsletter, Ads, Archive.
5. New tag scheme: `ig:<keyword>`, `interest:artist|collector|reader|applicant|buyer`, `email:captured`.
