# ManyChat · what has to be done by hand (the API cannot)

Account: "Contemporary Art Platform" (@artstoheartsproject), Pro. Written 1 Dec 2026.
Already done through the API: template fields now point to our shop and newsletter; new tags `interest:artist|collector|reader|applicant|buyer`, `email:captured`; two template tags removed.

## A. Before the new system (about 30 min, any time now)
1. **Check the bot fields are not used anywhere you don't expect.** Settings → Fields → Bot Fields → for each of STORE_URL, LEAD_MAGNET_URL, LEAD_MAGNET_NAME, SALE_NAME, SALE_DISCOUNT, SALE_IMAGE_URL, "Abandoned Cart Discount": open the field and look at "Used in". Send me a screenshot of any flow that uses them.
2. **Abandoned Cart Discount = "Boost15".** Is that your code? If not, set it to one of ours or leave the cart-abandonment flows off.
3. **Screenshot the Automation list** sorted by Runs, with the Active/Inactive status visible (2–3 screenshots). This shows which old comment triggers are still live.
4. **Screenshot Settings → Logs / Errors** if ManyChat shows any failed sends.

## B. Tidy the account (about 45 min, after A)
1. Automation → **New Folder**: create `Master`, `Open calls`, `Books & magazine`, `Fund`, `Newsletter`, `Ads`, `Archive 2024–2025`.
2. Move every old flow you are not using this month into `Archive 2024–2025` (select several → Move). Nothing is deleted.
3. Delete the empty duplicate folders: the second "ATH Club", second "PDFs", "Portflio", "Virtual Exhibtion", "Studiowaitlist", "MAGWAIT LIST" (after moving their flows).
4. Leave Story Reply and Ads triggers as they are for now; we review them later with the numbers.

## C. Build the master flow (about 15 min, ONLY after I tell you the studio endpoint is live)
I will send the final field names and the endpoint URL when `/api/manychat` is built and tested. The shape:
1. Automation → New Automation → name it **ATH · Master comment flow**, folder `Master`.
2. Trigger: **Instagram → Post or Reel Comments → Any Post or Reel**, comment **contains any word** (no keyword list: the studio decides).
3. Action: **External Request** (POST) to the studio with the comment text, the post ID and the contact ID. Map the response to custom fields (names will be given): `ath_reply`, `ath_opener`, `ath_button`, `ath_link`, `ath_ok`.
4. Condition: `ath_ok` is `yes` → continue; otherwise stop (no DM for ordinary comments).
5. **Reply to comment** with `{{ath_reply}}` (the studio rotates the wording).
6. **Send message** `{{ath_opener}}` with one button `{{ath_button}}` (no link here).
7. On button tap → **Send message** with a URL button to `{{ath_link}}`.
8. Then **User input: email** ("Want the next one in your inbox? Drop your email.") → save to the Email field → External Request to the studio (it adds the person to Flodesk and tags `email:captured`).
9. Turn it **on**, test on one post with the keyword I give you, send me a screenshot of the DM.

## D. Switch-over (one post at a time, after C works)
For each live post moving to the new system: open its old comment trigger → **turn it off**. Two active triggers on one post = two DMs to the same person, which Instagram treats as spam.
