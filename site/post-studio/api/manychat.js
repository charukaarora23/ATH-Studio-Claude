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
import { readJSON, writeJSON, backupDaily } from './_store.js';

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
// The owner can rewrite the library in the ManyChat tab (manychat/library.json); it replaces the defaults above part by part.
let LIBX = {lib: LIB, at: 0};
async function lib() {
  if (Date.now() - LIBX.at < 60000) return LIBX.lib;
  let saved = null; try { saved = await readJSON('manychat/library.json'); } catch {}
  const L = JSON.parse(JSON.stringify(LIB));
  if (saved && saved.lib) for (const [part, v] of Object.entries(saved.lib)) { if (!(part in L)) continue;
    if (Array.isArray(L[part])) { if (Array.isArray(v) && v.filter(Boolean).length) L[part] = v.filter(Boolean); }
    else if (v && typeof v === 'object') for (const [t, x] of Object.entries(v)) { if (!(t in L[part])) continue; if (Array.isArray(L[part][t]) ? Array.isArray(x) && x.filter(Boolean).length : typeof x === 'string' && x.trim()) L[part][t] = Array.isArray(x) ? x.filter(Boolean) : x; } }
  LIBX = {lib: L, at: Date.now(), saved: !!saved}; return L;
}
// Counts per day and keyword, kept in memory and saved at most every 10 minutes per warm function (keeps store operations low).
const STATS = {buf: {}, last: 0};
function count(kw, what) { const d = new Date().toISOString().slice(0, 10); const b = STATS.buf[d] = STATS.buf[d] || {}; const k = b[kw] = b[kw] || {}; k[what] = (k[what] || 0) + 1; }
async function flush(force) {
  if (!Object.keys(STATS.buf).length || (!force && Date.now() - STATS.last < 600000)) return; STATS.last = Date.now();
  const buf = STATS.buf; STATS.buf = {};
  try { const all = (await readJSON('manychat/stats.json')) || {days: {}};
    for (const [d, kws] of Object.entries(buf)) { const day = all.days[d] = all.days[d] || {}; for (const [k, v] of Object.entries(kws)) { const t = day[k] = day[k] || {}; for (const [w, n] of Object.entries(v)) t[w] = (t[w] || 0) + n; } }
    const keep = Object.keys(all.days).sort().slice(-120); all.days = Object.fromEntries(keep.map(d => [d, all.days[d]])); all.at = new Date().toISOString();
    await writeJSON('manychat/stats.json', all); } catch { /* counts are best effort */ }
}
const fill = (t, v) => t.replace(/\{first\}/g, v.first).replace(/\{name\}/g, v.name);

function utm(url, keyword, campaign) {
  try { const u = new URL(url); u.searchParams.set('utm_source', 'instagram'); u.searchParams.set('utm_medium', 'dm'); u.searchParams.set('utm_campaign', campaign || keyword.toLowerCase()); u.searchParams.set('utm_content', keyword.toLowerCase()); return u.toString(); } catch { return url; }
}
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

let EXTRA_RETIRED = [];
async function registry() {
  const out = Object.fromEntries(Object.entries(BUILTIN).map(([k, v]) => [k, {...v, src: 'built in'}]));
  try {
    const c = await readJSON('calls/calls.json');
    for (const x of (c && c.calls) || []) { const f = x.f || {}; const k = norm(f.keyword); if (!k || x.archived || !(f.link || x.link)) continue;
      const nm = [f.series, f.name].filter(Boolean).join(' ').trim() || x.id; out[k] = {topic: 'opencall', name: 'the ' + nm.replace(/^the\s+/i, ''), url: f.link || x.link, campaign: 'call-' + k.toLowerCase(), src: 'Call manager'}; }
  } catch {}
  try { const m = await readJSON('manychat/keywords.json'); EXTRA_RETIRED = ((m && m.retired) || []).map(norm);
    for (const [k, v] of Object.entries((m && m.keywords) || {})) if (v && v.url && v.active !== false) out[norm(k)] = {...v, src: 'ManyChat tab'}; } catch {}
  return out;
}
// The keyword is a whole word in the comment ("issue16 please!" counts, "nice" does not).
function findKeyword(comment, reg) {
  const words = String(comment || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  for (const w of words) if (reg[w]) return {k: w, e: reg[w]};
  for (const w of words) if (RETIRED.includes(w) || EXTRA_RETIRED.includes(w)) return {k: w, retired: true};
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
  const LIB = await lib(); const reg = await registry(); const hit = findKeyword(b.comment, reg);
  const first = String(b.first_name || '').trim().split(/\s+/)[0] || 'there';
  if (!hit) return {ok: 'no'};
  if (!dry) { count(hit.k, hit.retired ? 'old' : 'comments'); await flush(); }
  if (hit.retired) return {ok: 'yes', keyword: hit.k, reply: pick(LIB.reply), opener: fill(pick(LIB.retired), {first, name: ''}), button: LIB.button[0], link: utm(NEWSLETTER, hit.k, 'retired'), link_text: pick(LIB.linktext.newsletter) + '\n\n' + SIGN, email_ask: LIB.emailask.newsletter};
  const e = hit.e, topic = LIB.opener[e.topic] ? e.topic : 'read', tagName = 'ig:' + hit.k;
  if (!dry && await tagged(b.contact_id, tagName)) { count(hit.k, 'repeat'); return {ok: 'no', keyword: hit.k, why: 'already sent'}; }
  if (!dry) { count(hit.k, 'dms'); await tag(b.contact_id, tagName); if (INTEREST[topic]) await tag(b.contact_id, INTEREST[topic]); }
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
  const LIB = await lib();
  const email = String(b.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {ok: 'no', thanks: 'That does not look like an email address. Could you send it again?'};
  const reg = await registry(), e = reg[norm(b.keyword)], topic = (e && e.topic) || 'newsletter';
  const ids = await segIds(), seg = (SEG_FOR[topic] || ['newsletter']).map(k => ids[SEG[k]]).filter(Boolean);
  const r = await fd('subscribers', {email, ...(seg.length ? {segment_ids: seg} : {})});
  await tag(b.contact_id, 'email:captured'); count(norm(b.keyword) || 'NONE', r.status && r.status < 300 ? 'emails' : 'emailfail'); await flush();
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

// ---------- the ManyChat tab ----------
const ownerOk = pin => !!process.env.OWNER_PIN && String(pin || '').trim() === String(process.env.OWNER_PIN).trim();
async function admin() {
  const [reg, L, stats, kwf, fields, ga] = await Promise.all([registry(), lib(), readJSON('manychat/stats.json').catch(() => null), readJSON('manychat/keywords.json').catch(() => null), mc('page/getCustomFields'), readJSON('review/ga.json').catch(() => null)]);
  const have = new Set(((fields && fields.data) || []).map(f => f.name));
  // keywords in recent captions on @artstoheartsproject that no longer lead anywhere
  let posts = []; try { const pg = await readJSON('review/pages.json'); const main = ((pg && pg.pages) || []).find(p => p.username === 'artstoheartsproject');
    if (main) posts = (((await readJSON('review/page-' + main.id + '.json')) || {}).posts || []).filter(p => Date.now() - new Date(p.ts) < 45 * 864e5); } catch {}
  const usage = {}; for (const p of posts) if (p.kw) (usage[p.kw] = usage[p.kw] || []).push({id: p.id, ts: p.ts, link: p.link, comments: (p.now || {}).comments, cap: String(p.caption || '').split('\n')[0].slice(0, 80)});
  return {keywords: Object.entries(reg).map(([k, v]) => ({keyword: k, ...v, link: utm(v.url, k, v.campaign), posts: usage[k] || []})),
    retired: [...RETIRED, ...EXTRA_RETIRED], studio: (kwf && kwf.keywords) || {}, unknown: Object.entries(usage).filter(([k]) => !reg[k]).map(([k, v]) => ({keyword: k, retired: RETIRED.includes(k) || EXTRA_RETIRED.includes(k), posts: v})),
    library: L, librarySaved: !!LIBX.saved, stats: stats || {days: {}}, fields: FIELDS.map(f => ({field: f, ok: have.has(f)})), manychat: !!(fields && fields.status === 'success'),
    ga: ga && ga.byKeyword ? Object.fromEntries(Object.entries(ga.byKeyword).filter(([k]) => !/^\d+$/.test(k))) : {}, owner: !!process.env.OWNER_PIN};
}
async function checkLinks() {
  const reg = await registry(); const out = {};
  await Promise.all(Object.entries(reg).map(async ([k, v]) => { try { const r = await fetch(v.url, {redirect: 'follow', signal: AbortSignal.timeout(9000), headers: {'User-Agent': 'Mozilla/5.0 (ath-post-studio link check)'}}); out[k] = r.status < 400 ? 'ok' : r.status === 403 || r.status === 429 ? 'unchecked' : 'broken ' + r.status; } catch { out[k] = 'unchecked'; } }));
  return {links: out, at: new Date().toISOString()};
}
const OUR = /(^|\.)(artstoheartsproject\.com|substack\.com)$/i;
async function saveKeyword(b) {
  const k = norm(b.keyword); if (!k || k.length < 3 || k.length > 20) throw new Error('A keyword is 3 to 20 letters or numbers.');
  let host = ''; try { host = new URL(b.url).hostname; } catch { throw new Error('The link is not a full web address.'); }
  if (!OUR.test(host)) throw new Error('Links must go to our own sites (artstoheartsproject.com and its subdomains, or our Substack).');
  const reg = await registry(); if (reg[k] && reg[k].src !== 'ManyChat tab') throw new Error(`${k} is already live from ${reg[k].src}. Pick another keyword.`);
  if (RETIRED.includes(k)) throw new Error(`${k} was used on older posts. Pick a fresh keyword so the numbers stay clean.`);
  const m = (await readJSON('manychat/keywords.json')) || {keywords: {}, retired: []};
  m.keywords[k] = {topic: LIB.opener[b.topic] ? b.topic : 'read', name: String(b.name || '').slice(0, 120) || 'this', url: b.url, campaign: String(b.campaign || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60) || k.toLowerCase(), active: b.active !== false, added: (m.keywords[k] || {}).added || new Date().toISOString()};
  m.retired = (m.retired || []).filter(x => x !== k);
  await writeJSON('manychat/keywords.json', m); await backupDaily('manychat/keywords.json', m); return m;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET' && req.query.admin === 'links') return res.status(200).json(await checkLinks());
    if (req.method === 'GET' && req.query.admin) return res.status(200).json(await admin());
    if (req.method === 'POST') { const a = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (a.admin === 'keyword') { try { return res.status(200).json(await saveKeyword(a)); } catch (e) { return res.status(400).json({error: e.message}); } }
      if (a.admin === 'retire') { const k = norm(a.keyword); const m = (await readJSON('manychat/keywords.json')) || {keywords: {}, retired: []};
        delete m.keywords[k]; if (a.retire !== false) m.retired = [...new Set([...(m.retired || []), k])]; await writeJSON('manychat/keywords.json', m); return res.status(200).json(m); }
      if (a.admin === 'library') { if (!ownerOk(a.pin)) return res.status(403).json({error: 'Only the owner approves the message library.'});
        await writeJSON('manychat/library.json', {lib: a.lib || {}, approved: new Date().toISOString()}); LIBX.at = 0; return res.status(200).json({ok: true, library: await lib()}); }
      if (a.admin === 'flush') { await flush(true); return res.status(200).json({ok: true}); } }
    if (req.method === 'GET' && req.query.setup === 'fields') return res.status(200).json(await setupFields());
    if (req.method === 'GET' && req.query.setup === 'segments') return res.status(200).json(await setupSegments());
    if (req.method === 'GET') { if (!req.query.test) return res.status(200).json({ready: true, keywords: Object.keys(await registry())});
      return res.status(200).json(await answerComment({comment: req.query.test, first_name: 'Test'}, true)); }
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (b.step === 'email') return res.status(200).json(await answerEmail(b));
    return res.status(200).json(await answerComment(b, false));
  } catch (e) { return res.status(200).json({ok: 'no', error: String(e.message || e)}); }
}
