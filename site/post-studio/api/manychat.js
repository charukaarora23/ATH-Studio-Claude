// Growth engine phase 3: the studio side of the ONE ManyChat master flow (@artstoheartsproject).
// ManyChat calls this with an External Request; the answer is mapped into ManyChat custom fields (ath_*).
//
// POST /api/manychat  {step:'comment', contact_id, comment, first_name, post_id}
//   -> {ok:'yes'|'no', reply, opener, button, link, link_text, email_ask, keyword}
//   ok = 'no' for an ordinary comment (no DM is sent), or when this person already got this keyword's DM.
// POST /api/manychat  {step:'email', contact_id, email, keyword}
//   -> {ok:'yes'|'no', thanks}   adds the email to Flodesk and tags the person in ManyChat.
// GET  /api/manychat?test=KEYWORD   -> what a comment with that keyword would get (no tags, no sends).
//
// Keywords come from: live calls in the Call manager (calls/calls.json, field "keyword" + "link"),
// the studio's own list (manychat/keywords.json, written by the ManyChat tab later), and BUILTIN below.
// No store writes on a comment: "one DM per person per keyword" is kept with a ManyChat tag ig:<KEYWORD>.
import { readJSON } from './_store.js';

const MC = 'https://api.manychat.com/fb/';
const SIGN = '— the Arts to Hearts team';
const NEWSLETTER = 'https://artstoheartsproject.com/ath-newsletter/';

// Keywords that are not in the Call manager. topic picks the message library.
const BUILTIN = {
  FUND: {topic: 'fund', name: 'the ATH Creative Fund', url: 'https://submit.artstoheartsproject.com/ath-creative-fund'},
  NEWSLETTER: {topic: 'newsletter', name: 'the ATH newsletter', url: NEWSLETTER},
};
// Keywords used on older posts: people still type them, they get a kind answer instead of silence.
const RETIRED = ['FINDMORE', 'INTERVIEW', 'ARTICLE', 'HEART', 'NATURE', 'MAG14', 'AWARD', '2026', 'NOMINATE', 'TOOLS'];

// Hand-written variants (owner approves; the agent rotates them). {first} {name}
const LIB = {
  reply: ['Just sent it to your messages.', 'It is in your DMs now.', 'Sent. Have a look in your inbox.', 'Check your messages, it is there.', 'Done, it is waiting in your DMs.'],
  opener: {
    opencall: ['Hi {first}, thanks for asking about {name}. Tap below and I will send you the link to apply.', 'Hello {first}! Here for {name}? Tap the button and the link is yours.', 'Hi {first}, lovely to see you here. Tap below for everything about {name}.', 'Hey {first}, thank you for your interest in {name}. One tap below and I will send the link.'],
    book: ['Hi {first}, thanks for asking about {name}. Tap below and I will send you the link.', 'Hello {first}! Tap the button for a closer look at {name}.', 'Hi {first}, happy you want to see {name}. Tap below.', 'Hey {first}, one tap below and I will send you the page for {name}.'],
    read: ['Hi {first}, here is the full piece you asked for. Tap below and I will send it.', 'Hello {first}! Tap the button and I will send you the link to read it.', 'Hi {first}, thanks for reading along. Tap below for the full story.', 'Hey {first}, the whole thing is one tap away.'],
    fund: ['Hi {first}, thanks for asking about the ATH Creative Fund. Tap below for the details and how to apply.', 'Hello {first}! Tap the button and I will send you everything about the Creative Fund.', 'Hi {first}, lovely that you want to apply. Tap below for the link.', 'Hey {first}, one tap below and the Creative Fund page is yours.'],
    newsletter: ['Hi {first}, tap below and I will send you the link to join our newsletter.', 'Hello {first}! One tap and you can join the ATH newsletter.', 'Hi {first}, happy to have you. Tap below to join the newsletter.', 'Hey {first}, tap the button for the newsletter link.'],
  },
  button: ['Send me the link'],
  linktext: {
    opencall: ['Here it is. Everything you need to apply is on this page.', 'Here you go. The page has the theme, the dates and how to apply.', 'Here is the link. Take your time with it.', 'Here it is. We look at every submission with care.'],
    book: ['Here it is. Enjoy the look inside.', 'Here you go. It is all on this page.', 'Here is the link. We hope you love it as much as we do.', 'Here it is. Thank you for supporting the artists in it.'],
    read: ['Here it is. Enjoy the read.', 'Here you go, the full piece.', 'Here is the link. Happy reading.', 'Here it is. Tell us what you think.'],
    fund: ['Here it is. The page explains who can apply and how.', 'Here you go. Everything about the fund is on this page.', 'Here is the link. We read every application.', 'Here it is. Good luck with your application.'],
    newsletter: ['Here it is. One email a week, artists and stories, nothing else.', 'Here you go. Welcome in.', 'Here is the link. Glad to have you with us.', 'Here it is. See you in your inbox.'],
  },
  emailask: {
    opencall: 'Want the next open call in your inbox before anyone else? Reply with your email.',
    book: 'Want to hear when our next book opens for pre-order? Reply with your email.',
    read: 'Want stories like this in your inbox every week? Reply with your email.',
    fund: 'Want a reminder before the fund closes each month? Reply with your email.',
    newsletter: 'You can also reply with your email here and we will add you straight away.',
  },
  retired: ['Hi {first}, that keyword belongs to an older post, so here is where everything lives now. Tap below.'],
  thanks: ['Thank you, you are in. ' + SIGN, 'Lovely, we have added you. ' + SIGN, 'Done. Watch your inbox. ' + SIGN],
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (t, v) => t.replace(/\{first\}/g, v.first).replace(/\{name\}/g, v.name);

function utm(url, keyword, campaign) {
  try { const u = new URL(url); u.searchParams.set('utm_source', 'instagram'); u.searchParams.set('utm_medium', 'dm'); u.searchParams.set('utm_campaign', campaign || keyword.toLowerCase()); u.searchParams.set('utm_content', keyword.toLowerCase()); return u.toString(); } catch { return url; }
}
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

async function registry() {
  const out = {...BUILTIN};
  try {
    const c = await readJSON('calls/calls.json');
    for (const x of (c && c.calls) || []) { const f = x.f || {}; const k = norm(f.keyword); if (!k || x.archived || !(f.link || x.link)) continue;
      const nm = [f.series, f.name].filter(Boolean).join(' ').trim() || x.id; out[k] = {topic: 'opencall', name: 'the ' + nm.replace(/^the\s+/i, ''), url: f.link || x.link, campaign: 'call-' + k.toLowerCase()}; }
  } catch {}
  try { const m = await readJSON('manychat/keywords.json'); for (const [k, v] of Object.entries((m && m.keywords) || {})) if (v && v.url && v.active !== false) out[norm(k)] = v; } catch {}
  return out;
}
// The keyword is a whole word in the comment ("issue16 please!" counts, "nice" does not).
function findKeyword(comment, reg) {
  const words = String(comment || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  for (const w of words) if (reg[w]) return {k: w, e: reg[w]};
  for (const w of words) if (RETIRED.includes(w)) return {k: w, retired: true};
  return null;
}

async function mc(path, body) {
  const key = process.env.MANYCHAT_API_KEY; if (!key) return null;
  try { const r = await fetch(MC + path, {method: body ? 'POST' : 'GET', headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Accept: 'application/json'}, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(8000)});
    return await r.json().catch(() => null); } catch { return null; }
}
async function tagged(contact, tag) { if (!contact) return false; const j = await mc('subscriber/getInfo?subscriber_id=' + encodeURIComponent(contact)); return !!(j && j.data && (j.data.tags || []).some(t => t.name === tag)); }
async function tag(contact, name) { if (!contact) return; let j = await mc('subscriber/addTagByName', {subscriber_id: contact, tag_name: name}); if (!j || j.status !== 'success') { await mc('page/createTag', {name}); await mc('subscriber/addTagByName', {subscriber_id: contact, tag_name: name}); } }
const INTEREST = {opencall: 'interest:applicant', book: 'interest:reader', read: 'interest:reader', fund: 'interest:artist', newsletter: 'interest:reader'};

async function answerComment(b, dry) {
  // ManyChat sometimes leaves a variable unfilled ("{{...}}" or empty): then read the person's last message ourselves.
  if (!dry && b.contact_id && (!b.comment || /\{\{/.test(b.comment))) { const j = await mc('subscriber/getInfo?subscriber_id=' + encodeURIComponent(b.contact_id)); const d = j && j.data || {}; b.comment = d.last_input_text || d.last_text_input || ''; if (!b.first_name || /\{\{/.test(b.first_name)) b.first_name = d.first_name || ''; }
  const reg = await registry(); const hit = findKeyword(b.comment, reg);
  const first = String(b.first_name || '').trim().split(/\s+/)[0] || 'there';
  if (!hit) return {ok: 'no'};
  if (hit.retired) return {ok: 'yes', keyword: hit.k, reply: pick(LIB.reply), opener: fill(pick(LIB.retired), {first, name: ''}), button: LIB.button[0], link: utm(NEWSLETTER, hit.k, 'retired'), link_text: pick(LIB.linktext.newsletter) + '\n\n' + SIGN, email_ask: LIB.emailask.newsletter};
  const e = hit.e, topic = LIB.opener[e.topic] ? e.topic : 'read', tagName = 'ig:' + hit.k;
  if (!dry && await tagged(b.contact_id, tagName)) return {ok: 'no', keyword: hit.k, why: 'already sent'};
  if (!dry) { await tag(b.contact_id, tagName); if (INTEREST[topic]) await tag(b.contact_id, INTEREST[topic]); }
  const v = {first, name: e.name || 'this'};
  return {ok: 'yes', keyword: hit.k, reply: pick(LIB.reply), opener: fill(pick(LIB.opener[topic]), v), button: LIB.button[0],
    link: utm(e.url, hit.k, e.campaign), link_text: pick(LIB.linktext[topic]) + '\n\n' + SIGN, email_ask: LIB.emailask[topic]};
}

// Flodesk segments for Instagram DM sign-ups (created once with ?setup=segments; found by name at run time).
const SEG = {newsletter: 'IG DM · Newsletter', opencall: 'IG DM · Open calls', book: 'IG DM · Books & magazine', collector: 'IG DM · Collectors'};
const SEG_FOR = {opencall: ['newsletter', 'opencall'], book: ['newsletter', 'book'], collector: ['newsletter', 'collector'], read: ['newsletter'], fund: ['newsletter'], newsletter: ['newsletter']};
let SEGIDS = null;
async function fd(path, body) {
  const key = process.env.FLODESK_API_KEY; if (!key) return {status: 0, body: null};
  try { const r = await fetch('https://api.flodesk.com/v1/' + path, {method: body ? 'POST' : 'GET', headers: {Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64'), 'Content-Type': 'application/json', 'User-Agent': 'ath-post-studio'}, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000)});
    return {status: r.status, body: await r.json().catch(() => null)}; } catch (e) { return {status: 0, body: null}; }
}
async function segIds(refresh) {
  if (SEGIDS && !refresh) return SEGIDS; const want = new Set(Object.values(SEG)), found = {};
  for (let page = 1; page <= 10; page++) { const r = await fd('segments?per_page=100&page=' + page); const d = (r.body && r.body.data) || [];
    for (const x of d) if (want.has(x.name)) found[x.name] = x.id; if (d.length < 100) break; }
  SEGIDS = found; return found;
}
async function setupSegments() {
  const have = await segIds(true), out = [];
  const any = await fd('segments?per_page=5&page=1'); const color = ((any.body && any.body.data) || []).map(x => x.color).find(Boolean);
  for (const name of Object.values(SEG)) { if (have[name]) { out.push({segment: name, status: 'already there', id: have[name]}); continue; }
    const r = await fd('segments', {name, ...(color ? {color} : {})}); out.push({segment: name, status: r.status < 300 ? 'created' : 'failed (' + r.status + ')', id: r.body && r.body.id, detail: r.status >= 300 ? r.body : undefined}); }
  SEGIDS = null; return {segments: out};
}

async function answerEmail(b) {
  const email = String(b.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {ok: 'no', thanks: 'That does not look like an email address. Could you send it again?'};
  const reg = await registry(), e = reg[norm(b.keyword)], topic = (e && e.topic) || 'newsletter';
  const ids = await segIds(), seg = (SEG_FOR[topic] || ['newsletter']).map(k => ids[SEG[k]]).filter(Boolean);
  const r = await fd('subscribers', {email, ...(seg.length ? {segment_ids: seg} : {})});
  await tag(b.contact_id, 'email:captured');
  return {ok: r.status && r.status < 300 ? 'yes' : 'no', thanks: pick(LIB.thanks)};
}

// One-time: the custom fields the master flow maps the answer into (skips the ones that exist).
export const FIELDS = ['ath_ok', 'ath_keyword', 'ath_reply', 'ath_opener', 'ath_button', 'ath_link', 'ath_link_text', 'ath_email_ask', 'ath_thanks'];
async function setupFields() {
  const have = await mc('page/getCustomFields'); const names = new Set(((have && have.data) || []).map(f => f.name));
  const out = [];
  for (const n of FIELDS) { if (names.has(n)) { out.push({field: n, status: 'already there'}); continue; }
    const j = await mc('page/createCustomField', {caption: n, type: 'text', description: 'Filled by ATH Post Studio (master comment flow)'}); out.push({field: n, status: j && j.status === 'success' ? 'created' : 'failed', detail: j && j.message}); }
  return {fields: out};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET' && req.query.setup === 'fields') return res.status(200).json(await setupFields());
    if (req.method === 'GET' && req.query.setup === 'segments') return res.status(200).json(await setupSegments());
    if (req.method === 'GET') { if (!req.query.test) return res.status(200).json({ready: true, keywords: Object.keys(await registry())});
      return res.status(200).json(await answerComment({comment: req.query.test, first_name: 'Test'}, true)); }
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (b.step === 'email') return res.status(200).json(await answerEmail(b));
    return res.status(200).json(await answerComment(b, false));
  } catch (e) { return res.status(200).json({ok: 'no', error: String(e.message || e)}); }
}
