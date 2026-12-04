import { paidOn, OFF_MSG } from './_paid.js';
import { STORY } from './_story.js';
// Growth engine: Pages, Format library and the weekly Planner (the Review lives in api/review.js, ManyChat in api/manychat.js).
//
// GET  /api/growth?part=pages            -> {at, pages:[...], missing:[usernames not in the Meta Business]}
// POST {part:'pages', action:'sync'}      -> reads every page's profile + 28-day account numbers from Instagram
// POST {part:'pages', action:'meta', username, purpose, audience, role}
// GET  /api/growth?part=formats          -> {formats}
// POST {part:'formats', action:'save', format} | {action:'remove', id}
// GET  /api/growth?part=plan&week=YYYY-MM-DD   -> {week, plan, weeks:[...]}
// POST {part:'plan', action:'propose', week, brief}    -> Claude proposes the week (goals, mix, volume, posts)
// POST {part:'plan', action:'slot', week, id, patch}   -> team edits a post idea / marks it made
// POST {part:'plan', action:'redo', week, id, note}    -> Claude rewrites one post idea
// POST {part:'plan', action:'approve', week, pin, ids?} -> owner approves the week (or some ideas)
// GET  /api/growth?cron=pages            -> Vercel cron (daily)
import Anthropic from '@anthropic-ai/sdk';
import { readJSON, writeJSON, backupDaily } from './_store.js';
import { SEED } from './_pages-seed.js';

const G = 'https://graph.facebook.com/v22.0/', DAY = 864e5;
const F = {pages: 'growth/pages.json', meta: 'growth/pages-meta.json', formats: 'growth/formats.json', plans: 'growth/plans.json'};
const read = async (p, empty) => (await readJSON(p)) ?? empty;
const ownerOk = pin => !!process.env.OWNER_PIN && String(pin || '').trim() === String(process.env.OWNER_PIN).trim();
const PILLARS = ['Programmes', 'Viral / reach', 'Engagement', 'Statement', 'Collectors', 'Readers & recommendations', 'Artist wins', 'Behind the scenes'];
const AUDIENCES = ['Artists', 'Collectors', 'Readers', 'Art lovers'];
const GOALS = ['Reach', 'Open-call submissions', 'Book sales', 'Email sign-ups', 'DMs', 'Website traffic'];
const TABS = ['Open calls', 'Artist interviews', 'ATH Editorial', 'The Heart List', 'Books', 'Creative Fund', 'Artist tools', 'New format'];
// left out of the network, as in the Command Center (personal or inactive pages)
const LEFT_OUT = ['charukaarorastudio', 'modernmaharani', 'athfoundation', 'athinfluencer', 'artistswrite'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

async function gget(path){
  const tok = process.env.META_SYSTEM_TOKEN; if (!tok) throw new Error('META_SYSTEM_TOKEN is not set in Vercel.');
  const r = await fetch(G + path, {headers: {Authorization: 'Bearer ' + tok}, signal: AbortSignal.timeout(20000)});
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || ('Meta answered ' + r.status)); return j;
}
const tryG = async p => { try { return await gget(p); } catch (e) { return {error: e.message}; } };

// ---------------- Pages ----------------
const med = a => { const v = a.filter(x => typeof x === 'number').sort((x, y) => x - y); if (!v.length) return null; const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
const best = p => p.d7 || p.now || {};
async function linkOk(url){
  if (!url) return null;
  try { const r = await fetch(url, {redirect: 'follow', signal: AbortSignal.timeout(9000), headers: {'User-Agent': 'Mozilla/5.0 (ath-post-studio link check)'}}); return r.status < 400 ? 'ok' : r.status === 403 || r.status === 429 ? 'unchecked' : 'broken'; }
  catch { return 'unchecked'; }
}
async function total(id, metric, since, until){
  const j = await tryG(`${id}/insights?metric=${metric}&period=day&metric_type=total_value&since=${since}&until=${until}`);
  const d = (j.data || [])[0]; return d && d.total_value ? d.total_value.value : null;
}
async function syncPages(){
  const acc = await gget('me/accounts?fields=instagram_business_account{id,username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url}&limit=100');
  const now = Math.floor(Date.now() / 1000), s1 = now - 28 * 86400, s0 = now - 56 * 86400;
  const list = (acc.data || []).map(p => p.instagram_business_account).filter(a => a && !LEFT_OUT.includes(a.username));
  const pages = await Promise.all(list.map(async a => {
    const metrics = ['reach', 'accounts_engaged', 'total_interactions', 'profile_views', 'website_clicks'];
    const cur = {}, prev = {};
    await Promise.all(metrics.map(async m => { cur[m] = await total(a.id, m, s1, now); prev[m] = await total(a.id, m, s0, s1); }));
    const fc = await tryG(`${a.id}/insights?metric=follower_count&period=day&since=${s1}&until=${now}`);
    const newFollowers = ((fc.data || [])[0] || {}).values ? fc.data[0].values.reduce((t, v) => t + (v.value || 0), 0) : null;
    const geo = await tryG(`${a.id}/insights?metric=follower_demographics&period=lifetime&metric_type=total_value&breakdown=country&timeframe=this_month`);
    const res = (((geo.data || [])[0] || {}).total_value || {}).breakdowns; const rows = res && res[0] && res[0].results || [];
    const countries = rows.map(r => [r.dimension_values[0], r.value]).sort((x, y) => y[1] - x[1]).slice(0, 6);
    // from the Review's post file: mix, medians, top posts, best time
    let posts = []; try { posts = ((await readJSON(`review/page-${a.id}.json`)) || {}).posts || []; } catch {}
    const p30 = posts.filter(p => Date.now() - new Date(p.ts) < 30 * DAY), old = posts.filter(p => Date.now() - new Date(p.ts) > 2 * DAY);
    const mix = {}; for (const p of p30) mix[p.type] = (mix[p.type] || 0) + 1;
    const top = [...old].sort((x, y) => (best(y).reach || 0) - (best(x).reach || 0)).slice(0, 4).map(p => ({id: p.id, thumb: p.thumb, link: p.link, reach: best(p).reach, cap: String(p.caption || '').split('\n')[0].slice(0, 90), type: p.type}));
    const slots = {}; for (const p of old) { const d = new Date(new Date(p.ts).toLocaleString('en-US', {timeZone: 'Asia/Karachi'})); const k = d.getDay() + '|' + Math.floor(d.getHours() / 3); (slots[k] = slots[k] || []).push(best(p).reach || 0); }
    const bestTimes = Object.entries(slots).filter(([, v]) => v.length >= 2).map(([k, v]) => { const [dd, h] = k.split('|').map(Number); return {day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dd], from: h * 3, reach: Math.round(med(v)), n: v.length}; }).sort((x, y) => y.reach - x.reach).slice(0, 3);
    return {id: a.id, username: a.username, name: a.name || a.username, bio: a.biography || '', website: a.website || '', pic: a.profile_picture_url || '', followers: a.followers_count, following: a.follows_count, media: a.media_count,
      n28: {...cur, newFollowers}, prev28: prev, countries, posts30: p30.length, mix, medianReach: med(old.map(p => best(p).reach)), top, bestTimes, link: await linkOk(a.website)};
  }));
  pages.sort((x, y) => (y.followers || 0) - (x.followers || 0));
  const out = {at: new Date().toISOString(), pages}; await writeJSON(F.pages, out); return out;
}
async function getPages(){
  const [d, meta] = await Promise.all([read(F.pages, {pages: []}), read(F.meta, {})]);
  const pages = (d.pages || []).map(p => ({...p, ...(SEED[p.username] ? {purpose: SEED[p.username].purpose, tagline: SEED[p.username].tagline} : {}), ...(meta[p.username] || {})}));
  const have = new Set(pages.map(p => p.username));
  return {at: d.at, pages, missing: Object.keys(SEED).filter(u => !have.has(u))};
}

// ---------------- Format library ----------------
const FORMATS = [
  {id: 'one-word-reel', name: 'One-word reel', refs: [{handle: '@artlegado', numbers: 'MONET · 2,540 likes, 311 shares, 264 saves'}], how: 'One word fixed on screen over a fast run of paintings, music, about 5 seconds.', ath: 'Artist names, colours, seasons or subjects over public-domain paintings; also our own artists\' names over their work. Export the MP4 without music and add the audio in Instagram.', rights: 'Public domain or our artists\' work only, credited in the caption.', pillar: 'Viral / reach', audience: 'Art lovers', goal: 'Reach', cta: 'Follow promise', status: 'idea'},
  {id: 'themed-artists', name: 'Themed artists carousel', refs: [{handle: '@tsz.arts', numbers: 'Studios · 2,772 likes, 284 shares'}], how: 'A quote as the thesis, one framed photo per artist, a wide mix of artists, one soft ask at the end.', ath: '"Artists and their ___" (studios, cats, gardens, hands) with public-domain material plus our artists\' own photos; the end card invites people to the newsletter.', rights: 'Public-domain photos or our artists\' own photos, each credited.', pillar: 'Viral / reach', audience: 'Art lovers', goal: 'Email sign-ups', cta: 'Newsletter', status: 'idea'},
  {id: 'buyer-profile', name: 'Buyer profile / running sentence', refs: [{handle: '@theartquotient', numbers: 'Gen Z buyers · 674 likes, 408 shares'}], how: 'A question hook, one insight, then one sentence carried across several artworks, closing warmly.', ath: 'Collector education that also serves artists (who buys art now, what first-time buyers look for); every artwork whole and credited.', rights: 'Our artists\' work, whole, credited.', pillar: 'Collectors', audience: 'Collectors', goal: 'Reach', cta: 'Warm sign-off', status: 'idea'},
  {id: 'own-words', name: 'Lessons in their own words', refs: [{handle: '@erichendrikx', numbers: 'Rick Rubin · 11.1K likes, 5,606 shares'}], how: 'A short takeaway headline plus a word-for-word quote, a new portrait on each slide, a follow promise at the end.', ath: 'Van Gogh\'s letters with his self-portraits (public domain); our artists\' interview answers from the books, word for word.', rights: 'Public-domain portraits; our artists\' photos with permission; quotes word for word with source.', pillar: 'Statement', audience: 'Artists', goal: 'Reach', cta: 'Follow promise', status: 'idea'},
  {id: 'identity', name: 'Identity: no degree / never too late', refs: [{handle: '@art_storefronts', numbers: 'No art school · 4,574 likes, 92 comments, 1,030 shares'}], how: 'One true sentence per artist laid over their work.', ath: '"No degree needed" and "never too late" with public-domain artists plus our own artists; bridges to the open calls.', rights: 'Public domain + our artists, facts source-checked.', pillar: 'Engagement', audience: 'Artists', goal: 'Open-call submissions', cta: 'Keyword to DM', status: 'idea'},
  {id: 'one-subject', name: 'One subject, many hands', refs: [{handle: '@biografiadaarte', numbers: 'Flowers · 26.4K likes, 2,422 reposts'}], how: 'Three detail strips per artist with the name in the middle, no other words.', ath: 'Flowers, windows, the sea, night; labelled public-domain details; close with "Which would you hang at home?"', rights: 'Labelled details of public-domain paintings only. Our artists\' work always whole.', pillar: 'Viral / reach', audience: 'Art lovers', goal: 'Reach', cta: 'Question for comments', status: 'idea'},
  {id: 'manifesto', name: 'Manifesto chant', refs: [{handle: '@noirohio', numbers: '154K likes, 25K reposts, 35.6K shares'}], how: 'One image, one short line per slide, a stance people repost.', ath: '"Buy from a living artist" and other honest ATH beliefs, tied to the season.', rights: 'Our own images or public domain.', pillar: 'Statement', audience: 'Art lovers', goal: 'Reach', cta: 'Repost', status: 'idea'},
  {id: 'quiet-rec', name: 'Quiet recommendation', refs: [{handle: '@counterprintbooks', numbers: 'Art Cure · 1,487 likes, 212 shares'}], how: 'The real object in hand, a caption led by the benefit to the reader.', ath: 'Our books (photoshoot after arrival, mockups from pre-order) and other people\'s books, films and series for creative people.', rights: 'Our own photos; other titles named and credited.', pillar: 'Readers & recommendations', audience: 'Readers', goal: 'Book sales', cta: 'Keyword to DM', status: 'idea'},
];
async function getFormats(){ const d = await read(F.formats, null); if (d) return d; const seeded = {formats: FORMATS.map(f => ({...f, added: new Date().toISOString()}))}; await writeJSON(F.formats, seeded); return seeded; }

// ---------------- Planner ----------------
function monday(s){ const d = s ? new Date(s + 'T00:00:00Z') : new Date(); const k = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - k); return d.toISOString().slice(0, 10); }
const dayOf = (week, i) => { const d = new Date(week + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); };
function fundCycle(week){ // 15th to 15th, announced on the 23rd
  const d = new Date(week + 'T00:00:00Z'); const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
  const open = day >= 15 ? new Date(Date.UTC(y, m, 15)) : new Date(Date.UTC(y, m - 1, 15)); const close = new Date(Date.UTC(open.getUTCFullYear(), open.getUTCMonth() + 1, 15));
  const ann = new Date(Date.UTC(close.getUTCFullYear(), close.getUTCMonth(), 23));
  return `ATH Creative Fund ($500, one artist a month, keyword FUND): current cycle ${open.toISOString().slice(0, 10)} to ${close.toISOString().slice(0, 10)} 11:59 PM; next recipient announced ${ann.toISOString().slice(0, 10)}.`;
}
async function context(week){
  const [calls, lib, rules, reports, pages, formats, mc, ga] = await Promise.all([read('calls/calls.json', {calls: []}), read('books/library.json', {books: []}).catch(() => ({books: []})), read('review/rules.json', {rules: []}), read('review/reports.json', {reports: []}), getPages(), getFormats(), read('manychat/keywords.json', {keywords: {}}), read('review/ga.json', null)]);
  const wk = new Date(week + 'T00:00:00Z').getTime();
  const liveCalls = (calls.calls || []).filter(c => !c.archived).map(c => { const f = c.f || {}; return `- ${[f.series, f.name].filter(Boolean).join(' ')}: opens ${f.opens || '?'}, deadline ${f.deadline || '?'}, keyword ${f.keyword || 'none'}, link ${f.link || '-'}, style ${f.style || '-'}`; }).filter(l => { const m = l.match(/deadline (\d{4}-\d{2}-\d{2})/); return !m || new Date(m[1]).getTime() > wk - 3 * DAY; });
  const books = (lib.books || []).filter(b => Object.values(b.dates || {}).some(Boolean)).map(b => `- ${b.name} (${b.status || 'status ?'}): ${Object.entries(b.dates || {}).filter(([, v]) => v).map(([k, v]) => k + ' ' + v).join(', ')}${b.shop && b.shop.url ? ', shop ' + b.shop.url : ''}${b.keyword ? ', keyword ' + b.keyword : ''}`).slice(0, 25);
  const ok = (rules.rules || []).filter(r => r.status === 'approved' && r.on !== false).map(r => `- ${r.rule} (${r.scope})`);
  const rep = (reports.reports || [])[0];
  const pg = pages.pages.map(p => `- @${p.username} · ${p.followers} followers · 28-day reach ${p.n28 && p.n28.reach != null ? p.n28.reach : '?'} · median post reach ${p.medianReach != null ? Math.round(p.medianReach) : '?'} · ${p.posts30} posts in 30 days · best times ${(p.bestTimes || []).map(t => t.day + ' ' + t.from + ':00').join(', ') || '?'} · purpose: ${p.purpose || '?'}`);
  let recent = []; try { const main = pages.pages.find(p => p.username === 'artstoheartsproject'); const d = main && await readJSON(`review/page-${main.id}.json`);
    recent = ((d && d.posts) || []).filter(p => Date.now() - new Date(p.ts) < 21 * DAY).map(p => `- ${p.ts.slice(0, 10)} ${p.type} reach ${best(p).reach ?? '?'} shares ${best(p).shares ?? '?'} kw ${p.kw || '-'}: ${String(p.caption).split('\n')[0].slice(0, 110)}`); } catch {}
  const fm = formats.formats.map(f => `- ${f.name} [${f.status}] (${f.pillar}, ${f.goal}): ${f.how} ATH version: ${f.ath} Rights: ${f.rights}`);
  const kws = [...Object.keys(mc.keywords || {}), 'FUND', 'NEWSLETTER', ...(calls.calls || []).filter(c => !c.archived).map(c => (c.f || {}).keyword).filter(Boolean)].map(k => String(k).toUpperCase());
  const today = new Date().toISOString().slice(0, 10);
  return {kws: [...new Set(kws)], text: `WEEK: Monday ${week} to Sunday ${dayOf(week, 6)}. Times are Pakistan time (PKT). TODAY is ${today}: plan no posts on days before today.

LIVE OPEN CALLS:\n${liveCalls.join('\n') || '- none'}

BOOKS WITH DATES (call, selected, pre-order, print, ships):\n${books.join('\n') || '- none'}

${fundCycle(week)}

PAGES (our Instagram network):\n${pg.join('\n')}

FORMAT LIBRARY:\n${fm.join('\n')}

APPROVED PLAYBOOK RULES (follow these):\n${ok.join('\n') || '- none yet'}

LATEST REVIEW of @artstoheartsproject:\n${rep ? rep.summary + '\nWorked: ' + rep.worked.join(' | ') + '\nDid not: ' + rep.didnt.join(' | ') + '\nNext: ' + rep.next_week.join(' | ') : '- none yet'}

LAST 3 WEEKS ON @artstoheartsproject (avoid repeating):\n${recent.join('\n') || '- none'}

KEYWORDS ALREADY IN USE (a new keyword must not clash with these; reuse one only for the same thing): ${[...new Set(kws)].join(', ')}
${ga && ga.byKeyword ? 'Website visits from Instagram by utm_content (last 90 days): ' + Object.entries(ga.byKeyword).filter(([k]) => !/^\d+$/.test(k)).map(([k, v]) => k + ' ' + v.sessions).join(', ') : ''}`};
}
const BRAND = `Arts to Hearts Project (ATH) publishes art books and magazines with hundreds of artists, runs open calls, a monthly $500 Creative Fund, artist interviews, editorials and The Heart List, across a network of Instagram pages. Business goals: reach and followers, open-call submissions, book sales, newsletter sign-ups (artstoheartsproject.com/ath-newsletter; Substack substack.com/@artstoheartsproject is the content home), DMs via comment keywords, website traffic.
Agreed rules: the outcome wins over style rules (numbers in hooks are fine if they work); images are public domain or our own artists' work only, always credited and tagged (no copyrighted photos of famous people); labelled details of public-domain paintings are allowed in viral posts, our artists' work always whole; a few credited reposts are fine; recommendations of books, films and series are allowed; every fact must have a source; never mention an application fee; never give exact artist or applicant counts; warm, plain, human voice, no AI tone, no listicle voice; one clear action per post; one keyword per post or campaign (short, easy to type, tied to the post).
Pillars: ${PILLARS.join(', ')}. Audiences: ${AUDIENCES.join(', ')}.`;
const SYS_PLAN = `You are the head of social for Arts to Hearts Project and you plan one week of Instagram posts across the ATH page network. Read the situation (live open calls and deadlines, book phases, the Creative Fund cycle, the season and calendar moments, last results, approved playbook rules) and propose: the week's goals (each measurable), the mix and the posting volume (decided by the data, not a fixed number), and every post. Programme posts slot in alongside reach, engagement, statement, collector and reader posts. Never two text-heavy posts in a row on the same page; include at least one forwardable knowledge post and one statement tied to the moment, if the numbers support them. Use the format library where it fits. Put each post on the page whose purpose and audience fit it, and say when to cross-post so the big pages feed the small ones. Each post must be concrete enough that the team can make it: topic, hook (the actual first line), a slide-by-slide outline, the call to action and keyword, the images it needs with their rights, and the facts with their sources. Do not invent facts: if a fact needs checking, say where to check it. Every hook and outline must follow the storytelling standard below: the hook is a cold open in a scene, the outline is a story with open loops and a held-back reveal, and each post names its audience, target emotion and why people would share it.\n\n${STORY}\n\n${BRAND}`;
const slotSchema = {type: 'object', additionalProperties: false, required: ['day', 'time', 'page', 'crosspost', 'pillar', 'audience', 'goal', 'format', 'tab', 'topic', 'hook', 'outline', 'cta', 'keyword', 'images', 'facts', 'why'], properties: {
  day: {type: 'string', enum: DAYS}, time: {type: 'string', description: 'HH:MM in Pakistan time'}, page: {type: 'string', description: 'Instagram username without @'},
  crosspost: {type: 'array', items: {type: 'string'}, description: 'Other usernames to share it to, or empty'},
  pillar: {type: 'string', enum: PILLARS}, audience: {type: 'string', enum: AUDIENCES}, goal: {type: 'string', enum: GOALS},
  format: {type: 'string', description: 'A format from the library by name, or Carousel / Reel / Single image for programme posts'},
  tab: {type: 'string', enum: TABS, description: 'Which studio tab makes it'},
  topic: {type: 'string'}, hook: {type: 'string', description: 'The first line / cover text, exactly'},
  outline: {type: 'array', items: {type: 'string'}, description: 'One line per slide or beat'},
  cta: {type: 'string'}, keyword: {type: 'string', description: 'Comment keyword in capitals, or empty if the post has no keyword'},
  images: {type: 'string', description: 'What images and where they come from, with rights'},
  facts: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['claim', 'source'], properties: {claim: {type: 'string'}, source: {type: 'string'}}}},
  why: {type: 'string', description: 'Why this post, this week, on this page, in one or two sentences tied to the numbers or the calendar'}}};
const PLAN_SCHEMA = {type: 'object', additionalProperties: false, required: ['goals', 'mix', 'volume', 'posts', 'watch'], properties: {
  goals: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['goal', 'target', 'measure', 'why'], properties: {goal: {type: 'string'}, target: {type: 'string'}, measure: {type: 'string'}, why: {type: 'string'}}}},
  mix: {type: 'string', description: 'The week\'s mix in two or three sentences'}, volume: {type: 'string', description: 'How many posts on which pages and why'},
  posts: {type: 'array', items: slotSchema}, watch: {type: 'array', items: {type: 'string'}, description: 'What to watch this week'}}};
async function ask(system, text, schema, max){
  if (!paidOn('plan')) throw new Error(OFF_MSG);
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set in Vercel.');
  const r = await new Anthropic().messages.create({model: 'claude-sonnet-5-5', max_tokens: max, output_config: {effort: 'medium', format: {type: 'json_schema', schema}}, system, messages: [{role: 'user', content: [{type: 'text', text}]}]});
  if (r.stop_reason === 'refusal') throw new Error('Claude declined.');
  if (r.stop_reason === 'max_tokens') throw new Error('The plan was too long to finish. Try again with a shorter brief.');
  return JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
function clashes(plan, kws){
  const live = new Set(kws), seen = {};
  for (const s of plan.posts) { const k = String(s.keyword || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); s.keyword = k; s.flags = [];
    if (!k) continue; if (seen[k] && seen[k] !== s.topic) s.flags.push(`Keyword ${k} is used by another post this week.`); seen[k] = seen[k] || s.topic;
    if (live.has(k)) s.flags.push(`Keyword ${k} is already live: fine only if this post sends people to the same place.`); }
}
async function propose(week, brief){
  const ctx = await context(week);
  const out = await ask(SYS_PLAN, ctx.text + (brief ? `\n\nTHE OWNER'S BRIEF FOR THIS WEEK (follow it):\n${brief}` : ''), PLAN_SCHEMA, 16000);
  out.posts.forEach((s, i) => { s.id = 's' + Date.now().toString(36) + i; s.status = 'proposed'; s.date = dayOf(week, DAYS.indexOf(s.day)); });
  out.posts.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); clashes(out, ctx.kws);
  const all = await read(F.plans, {weeks: {}}); const prev = all.weeks[week];
  all.weeks[week] = {...out, week, wv: Date.now(), brief: brief || '', status: 'proposed', at: new Date().toISOString(), history: prev ? [...(prev.history || []), {at: prev.at, posts: prev.posts.length}].slice(-5) : []};
  await writeJSON(F.plans, all); await backupDaily(F.plans, all); return all.weeks[week];
}
// the browser sends back the newest copy of the week it holds (b.base, stamped wv); it wins over an older cached read
function weekBase(all, week, base){ const cur = all.weeks[week]; if (base && base.posts && (base.wv || 0) > ((cur && cur.wv) || 0)) all.weeks[week] = base; }
async function redo(week, id, note, base){
  const all = await read(F.plans, {weeks: {}}); weekBase(all, week, base); const w = all.weeks[week]; if (!w) throw new Error('No plan for that week.');
  const i = w.posts.findIndex(s => s.id === id); if (i < 0) throw new Error('Post idea not found.');
  const ctx = await context(week);
  const others = w.posts.filter(s => s.id !== id).map(s => `- ${s.day} ${s.time} @${s.page} ${s.format}: ${s.topic}`).join('\n');
  const one = await ask(SYS_PLAN, `${ctx.text}\n\nTHE REST OF THIS WEEK'S PLAN (keep the balance):\n${others}\n\nREPLACE THIS POST IDEA:\n${JSON.stringify(w.posts[i])}\n${note ? 'The team says: ' + note : 'Give a better or different idea for the same slot.'}`, {type: 'object', additionalProperties: false, required: ['post'], properties: {post: slotSchema}}, 5000);
  const s = {...one.post, id, status: 'proposed', date: dayOf(week, DAYS.indexOf(one.post.day)), redone: (w.posts[i].redone || 0) + 1};
  w.posts[i] = s; clashes(w, ctx.kws); w.wv = Date.now(); await writeJSON(F.plans, all); return w;
}

// ---------------- handler ----------------
async function body(req){ if (req.body && typeof req.body === 'object') return req.body; let s = ''; for await (const c of req) s += c; try { return JSON.parse(s || '{}'); } catch { return {}; } }
export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');
  try {
    const q = req.query || {};
    if (req.method === 'GET') {
      if (q.cron === 'pages') { if (!/vercel-cron/i.test(req.headers['user-agent'] || '') && !ownerOk(q.pin)) return res.status(403).json({error: 'cron only'}); const d = await syncPages(); return res.status(200).json({ok: true, pages: d.pages.length}); }
      if (q.run && ownerOk(q.pin) && q.part === 'plan' && q.run === 'propose') return res.status(200).json(await propose(monday(q.week), q.brief || ''));
      if (q.part === 'pages') return res.status(200).json(await getPages());
      if (q.part === 'formats') return res.status(200).json(await getFormats());
      if (q.part === 'plan') { const all = await read(F.plans, {weeks: {}}); const week = monday(q.week); return res.status(200).json({week, plan: all.weeks[week] || null, weeks: Object.keys(all.weeks).sort().reverse(), ai: !!process.env.ANTHROPIC_API_KEY}); }
      return res.status(400).json({error: 'part needed'});
    }
    if (req.method !== 'POST') return res.status(405).json({error: 'method not allowed'});
    const b = await body(req);
    if (b.part === 'pages') {
      if (b.action === 'sync') { await syncPages(); return res.status(200).json(await getPages()); }
      if (b.action === 'meta') { const m = await read(F.meta, {}); const u = String(b.username || ''); if (!u) return res.status(400).json({error: 'username needed'});
        m[u] = {...(m[u] || {}), ...Object.fromEntries(['purpose', 'audience', 'role', 'notes'].filter(k => typeof b[k] === 'string').map(k => [k, b[k].slice(0, 1200)]))}; await writeJSON(F.meta, m); return res.status(200).json({ok: true, meta: m[u]}); }
    }
    if (b.part === 'formats') {
      const d = await getFormats();
      if (b.action === 'save') { const f = b.format || {}; if (!String(f.name || '').trim()) return res.status(400).json({error: 'A format needs a name.'});
        f.id = f.id || String(f.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36).slice(-4);
        const i = d.formats.findIndex(x => x.id === f.id); f.updated = new Date().toISOString(); if (i >= 0) d.formats[i] = {...d.formats[i], ...f}; else d.formats.push({...f, added: f.updated});
        await writeJSON(F.formats, d); await backupDaily(F.formats, d); return res.status(200).json(d); }
      if (b.action === 'remove') { d.formats = d.formats.filter(x => x.id !== b.id); await writeJSON(F.formats, d); return res.status(200).json(d); }
    }
    if (b.part === 'plan') {
      const week = monday(b.week);
      if (b.action === 'propose') return res.status(200).json(await propose(week, String(b.brief || '').slice(0, 3000)));
      if (b.action === 'redo') return res.status(200).json(await redo(week, b.id, String(b.note || '').slice(0, 800), b.base));
      const all = await read(F.plans, {weeks: {}}); weekBase(all, week, b.base); const w = all.weeks[week]; if (!w) return res.status(404).json({error: 'No plan for that week yet.'}); w.wv = Date.now();
      if (b.action === 'slot') { const s = w.posts.find(x => x.id === b.id); if (!s) return res.status(404).json({error: 'not found'});
        const allow = ['day', 'time', 'page', 'topic', 'hook', 'cta', 'keyword', 'format', 'tab', 'images', 'note', 'outline']; const p = b.patch || {};
        for (const k of allow) if (k in p) s[k] = k === 'outline' ? (Array.isArray(p[k]) ? p[k] : String(p[k]).split('\n')).filter(Boolean) : String(p[k]).slice(0, 2000);
        if (p.status && ['proposed', 'dropped', 'made', 'posted'].includes(p.status)) s.status = p.status;
        if (p.status === 'approved') { if (!ownerOk(b.pin)) return res.status(403).json({error: 'Only the owner approves post ideas.'}); s.status = 'approved'; }
        if ('day' in p) s.date = dayOf(week, Math.max(0, DAYS.indexOf(s.day)));
        await writeJSON(F.plans, all); return res.status(200).json(w); }
      if (b.action === 'approve') { if (!ownerOk(b.pin)) return res.status(403).json({error: 'Only the owner approves the week.'});
        for (const s of w.posts) if (s.status === 'proposed' && (!b.ids || b.ids.includes(s.id))) s.status = 'approved';
        w.status = 'approved'; w.approved = new Date().toISOString(); await writeJSON(F.plans, all); await backupDaily(F.plans, all); return res.status(200).json(w); }
      if (b.action === 'note') { w.ownerNote = String(b.note || '').slice(0, 2000); await writeJSON(F.plans, all); return res.status(200).json(w); }
    }
    return res.status(400).json({error: 'unknown request'});
  } catch (e) { return res.status(500).json({error: String(e.message || e)}); }
}
