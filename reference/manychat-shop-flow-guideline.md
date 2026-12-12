# ManyChat flow for the ATH Shop — build guideline

12 December 2026 · for Rabia, Posting (dure, aqeela), Designer

Store facts below were read from Shopify today (shop.artstoheartsproject.com).
The ManyChat account and Instagram were **not** opened for this — anything
about what is currently live in ManyChat needs checking before you build.

## The one rule

**Capture the email before you hand over the link.**

Social traffic sent straight to the store converts at ~0.2%. The email list
converts at ~9.9%. So the shop flow is not "comment → link". It is
"comment → DM → email → link". The person still gets the link either way;
we just ask first.

Second rule: **ask who they are.** An artist buying the book they are in and
someone buying a gift are different people and should never land on the same
list.

## The flow, step by step

Build this once as a template, then duplicate it per product.

| # | Step | What to build in ManyChat |
|---|------|---------------------------|
| 1 | **Trigger** | Instagram → *User comments on Post or Reel* (specific post, keyword match) **plus** *User sends a message* with the same keyword **plus** *Story reply* with the same keyword. All three point at the same flow. |
| 2 | **Public comment reply** | Turn on auto-reply to the comment. Add 4–5 variations so it does not look like a bot. |
| 3 | **Opening DM** | One short message with **one button**. The tap is what opens the 24-hour messaging window — no tap, no further messages. |
| 4 | **Who are you?** | Quick-reply question, 3 options. Each one adds a tag. |
| 5 | **Email** | *User Input* block, reply type **Email**, save to the system Email field. Offer the discount code as the reason. Include a "Skip" quick reply. |
| 6 | **Deliver** | Message with the code + a button to the product URL (with UTM). |
| 7 | **Nudge** | *Smart Delay* 1 hour → Condition: clicked the link? If no, one reminder. Then stop. |
| 8 | **Hand-off** | Add tags, then push the email to the email list (ManyChat integration or Zapier/Make). After 24 hours Instagram will not let ManyChat message them — email does the selling from here. |

### Exact copy

**Public comment reply (rotate):**
- Sent! Check your DMs 💌
- Just messaged you — it's in your inbox.
- On its way to your DMs now ✨
- Check your messages, the link is there.

**Step 3 — opening DM**
> Hi {{first name}}! You asked about **{{Book name}}** — 101 artists, hardcover, gold-foiled.
> Tap below and I'll send you the link.
>
> [ Send it to me ]

**Step 4 — who are you?**
> Quick one so I send you the right thing — is this for:
>
> [ Me — I'm an artist ] [ Me — I love art ] [ A gift ]

**Step 5 — email**
> Want 10% off? Drop your email and I'll send the code here right now.
> (We also send one email a week with new artists and books. Unsubscribe anytime.)
>
> [ Skip, just the link ]

**Step 6 — deliver (email given)**
> Here you go 🎁 Code **ATHLOVE10** — 10% off orders over $50.
>
> [ See the book → ]

**Step 6 — deliver (skipped)**
> No problem — here's the link.
>
> [ See the book → ]

**Step 7 — nudge, 1 hour later, only if no click**
> Still thinking about {{Book name}}? Your code ATHLOVE10 is still good.
>
> [ See the book → ]

`ATHLOVE10` is live in Shopify today: 10% off, $50 minimum, one use per
customer, no end date. Use it — do not create a new code.

## Keywords

One keyword = one product. Single word, capitals, easy to type.

**Do not reuse open-call keywords.** `PATTERN` is already an open-call trigger
*and* there is a 101 Art Book: Pattern Edition in the shop. If both use the
same word, a buyer gets an application link. Book keywords get their own word.

| Keyword | Sends to | Price | In stock |
|---|---|---|---|
| `SHOP` | Best-selling books collection `/collections/bestselling-books` | — | — |
| `GIFT` | Giftable Art Books `/collections/giftable-art-books` | — | 11 books |
| `FACES` | 101 Art Book: Faces Edition | $109 | 125 |
| `PAINTERS` | The Big Book of Painters 2026 | $120 | 39 |
| `MAKERS` | The Great Book of Art Makers 2026 | $120 | 62 |
| `WOMAN` | Art and Woman Edition 4 | $108 | 62 |
| `RISE` | Women Artists on the Rise Edition 4 | $120 | 52 |
| `DOGBOOK` | 101 Art Book: Dog Edition | $120 | 26 |
| `MAG14` | Arts to Hearts Magazine Issue 14 | $69 | 54 |
| `GUIDE` | Free Downloads `/collections/free-downloads` (11 free PDFs) | $0 | — |

`GUIDE` is the artist-side flow: free PDF for an email, then a soft offer of
the paid templates. Keep it — but it goes to the **artist** list.

Before any keyword goes live, search ManyChat for it. If it already exists on
another flow, pick a different word.

## Links

Every button URL carries UTMs so Shopify can show which keyword sold:

```
https://shop.artstoheartsproject.com/products/101-art-book-faces-edition?utm_source=instagram&utm_medium=manychat&utm_campaign=faces
```

Change `utm_campaign` to the keyword, lowercase. Nothing else changes.

## Tags

Add these inside the flow. Without them nobody can count anything later.

| When | Tag |
|---|---|
| Flow starts | `shop_lead` + `kw_faces` (the keyword) |
| Step 4 answer | `seg_artist` / `seg_artlover` / `seg_gift` |
| Email given | `email_captured` |
| Link clicked | `clicked_shop` |

`seg_artlover` and `seg_gift` are the collector list. They must sync to a
**separate** email segment from artists and must never receive an open-call
email. That separation is the whole point of step 4.

## What goes on the post

The flow does nothing if the post does not ask.

- **Last slide / end card:** `Comment FACES and we'll DM you the book.`
- **Caption, first two lines:** same sentence. Not buried under hashtags.
- **Stories:** `Reply FACES for the link` over the book image.
- One keyword per post. A post that says "comment FACES" and "comment SUMMER"
  gets neither.

## Limits to respect

- **24-hour window.** ManyChat can only message someone for 24 hours after
  their last message or tap. One nudge inside it, then email takes over.
- **Do not gate on "follow first".** It cuts completions and these people
  already found the post.
- **One question, one email ask.** Every extra step loses people.
- **Check stock before promoting.** All 24 Christmas-collectible products
  (tree skirts, stockings, frames) are active in the store and show
  **0 inventory** today. Confirm they can actually be ordered before pointing
  `GIFT` or any holiday post at them.

## Test before it goes live

From a personal account that is not an admin of the page:

1. Comment the keyword on the post → public reply appears, DM arrives.
2. Tap the button → the who-are-you question appears.
3. Give an email → code and link arrive; the link opens the right product.
4. Run it again and tap Skip → link still arrives.
5. In ManyChat Contacts, the test contact has all four tags.
6. The email shows up in the email tool, in the right segment.
7. DM the keyword directly and reply to a story with it → same flow starts.

## What to look at each Monday

Per keyword, one line: comments → DMs opened → emails captured → link clicks →
orders (Shopify, filter by `utm_campaign`). If emails captured is under about
40% of DMs opened, the email ask is the problem — rewrite step 5, not the post.

## Who does what

| Who | What |
|---|---|
| **Posting (dure, aqeela)** | Build the template flow with the `FACES` keyword. Run the 7-step test. Then duplicate for `GIFT` and `PAINTERS`. |
| **Designer** | Make one reusable end-slide and one story strip: "Comment ____ and we'll DM you the book." Keyword is the only thing that changes. |
| **Rabia** | Decide which email tool holds the collector segment and confirm it is separate from the artist list. Decide what happens to the zero-stock Christmas products. |

## One thing

Build `FACES` first, end to end, and test it. It is the newest book with the
most stock (125). Every other keyword is a copy of that flow with the name,
link and tag changed.
