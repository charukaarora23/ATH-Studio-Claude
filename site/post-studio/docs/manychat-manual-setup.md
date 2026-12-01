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

## C and D
The detailed, click-by-click team guide (master automation, test, switch-over) is the doc: https://claude.ai/artifact/6gDb4frimd3MUkoYCgUc1s
Studio endpoint: https://ath-post-studio.vercel.app/api/manychat (GET lists live keywords; ?test=WORD shows the answer). Fields created by API: ath_ok, ath_keyword, ath_reply, ath_opener, ath_button, ath_link, ath_link_text, ath_email_ask, ath_thanks.
