import { paidOn, OFF_MSG } from './_paid.js';
import { STORY } from './_story.js';
// Growth engine, phase 2: the Review tab.
// Reads every post of the Instagram pages in the Meta Business (META_SYSTEM_TOKEN), keeps each post's numbers at about
// 48 hours and at 7 days, the team's notes, Claude's review of a post, and the playbook rules (only the owner approves).
//
// GET  /api/review                         -> {pages, rules, reports, ga}            (no store operations: public reads)
// GET  /api/review?page=<igId>             -> {page, posts, notes, reviews}
// GET  /api/review?playbook=1              -> approved rules only (for the planner, copywriter, designer, ManyChat agent)
// GET  /api/review?cron=1                  -> Vercel cron: refresh every page's recent posts (snapshots)
// POST {action:'sync', page, full}         -> read the page's posts from Instagram (full = last 90 days)
// POST {action:'note', page, id, by, text} -> add a team note        POST {action:'tags', page, id, tags}
// POST {action:'review', page, id}         -> Claude reviews one post
// POST {action:'propose', page}            -> Claude reads the last 3 months and proposes rules + a report
// POST {action:'rule', pin, id, status|text|on} -> owner only: approve / reject / edit / switch off a rule
// POST {action:'owner', pin}               -> checks the owner PIN
import Anthropic from '@anthropic-ai/sdk';
import { readJSON, writeJSON, backupDaily } from './_store.js';
import { googleToken, GA_SCOPE, gaIds } from './_google.js';

const G = 'https://graph.facebook.com/v22.0/';
const DAY = 864e5, HOUR = 36e5;
const P = {pages: 'review/pages.json', rules: 'review/rules.json', reports: 'review/reports.json', ga: 'review/ga.json',
  posts: id => `review/page-${id}.json`, notes: id => `review/notes-${id}.json`, reviews: id => `review/reviews-${id}.json`};
const PILLARS = ['Programmes', 'Viral / reach', 'Engagement', 'Statement', 'Collectors', 'Readers & recommendations', 'Artist wins', 'Behind the scenes'];
const AUDIENCES = ['Artists', 'Collectors', 'Readers', 'Art lovers'];
const GOALS = ['Reach', 'Open-call submissions', 'Book sales', 'Email sign-ups', 'DMs', 'Website traffic'];

async function gget(path){
  const tok = process.env.META_SYSTEM_TOKEN; if (!tok) throw new Error('META_SYSTEM_TOKEN is not set in Vercel.');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(path.startsWith('http') ? path : G + path, {headers: {Authorization: 'Bearer ' + tok}, signal: ctl.signal});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('Meta answered ' + r.status)); e.code = j.error && j.error.code; throw e; }
    return j;
  } finally { clearTimeout(t); }
}
// a missing file is empty; any other read error stops the request so a save never overwrites data it could not read
const read = async (p, empty) => (await readJSON(p)) ?? empty;

// ---------- pages ----------
async function loadPages(){
  const j = await gget('me/accounts?fields=name,instagram_business_account{id,username,name,followers_count,media_count,profile_picture_url}&limit=100');
  const old = await read(P.pages, {pages: []}); const byId = Object.fromEntries((old.pages || []).map(p => [p.id, p]));
  const pages = (j.data || []).map(p => p.instagram_business_account).filter(a => a && !['charukaarorastudio', 'modernmaharani', 'athfoundation', 'athinfluencer', 'artistswrite'].includes(a.username)).map(a => ({...(byId[a.id] || {}),
    id: a.id, username: a.username, name: a.name || a.username, followers: a.followers_count, posts: a.media_count, pic: a.profile_picture_url}));
  pages.sort((a, b) => (b.username === 'artstoheartsproject') - (a.username === 'artstoheartsproject') || (b.followers || 0) - (a.followers || 0));
  return {pages, at: new Date().toISOString()};
}

// ---------- posts + insights ----------
const MEDIA_F = 'id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count,thumbnail_url,media_url';
const SETS = {
  FEED: ['reach', 'saved', 'shares', 'views', 'total_interactions', 'follows', 'profile_visits'],
  REELS: ['reach', 'saved', 'shares', 'views', 'total_interactions', 'ig_reels_avg_watch_time'],
  SAFE: ['reach', 'saved', 'shares', 'total_interactions']};
async function insights(m){
  const sets = [m.media_product_type === 'REELS' ? SETS.REELS : SETS.FEED, SETS.SAFE];
  for (const s of sets) {
    try { const j = await gget(`${m.id}/insights?metric=${s.join(',')}`);
      const o = {}; for (const d of j.data || []) { const v = d.values && d.values[0] ? d.values[0].value : d.total_value && d.total_value.value; o[d.name === 'saved' ? 'saves' : d.name] = typeof v === 'number' ? v : null; }
      return o; } catch (e) { /* try the smaller set */ }
  }
  return {};
}
async function pool(items, n, fn){ const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({length: Math.min(n, items.length)}, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }

const kwOf = cap => { const m = String(cap || '').match(/\b(?:comment|type|dm us|send us)\s+(?:the\s+word\s+)?["“'‘]?([A-Za-z0-9]{3,20})["”'’]?/i); return m ? m[1].toUpperCase() : ''; };

async function syncPage(page, full, lazy){
  const old = await read(P.posts(page.id), {posts: []}); const byId = Object.fromEntries((old.posts || []).map(p => [p.id, p]));
  const since = Date.now() - (full || !old.posts || !old.posts.length ? 92 : 10) * DAY, far = Date.now() - 92 * DAY;
  // the listing always goes back 3 months (cheap) so older posts get fresh picture links (Instagram's expire after a few days);
  // insights are read only for posts newer than `since`
  let url = `${page.id}/media?fields=${MEDIA_F}&limit=50`, list = [];
  for (let k = 0; k < 10 && url; k++) {
    const j = await gget(url); const got = j.data || []; list.push(...got);
    if (!got.length || new Date(got[got.length - 1].timestamp).getTime() < far) break;
    url = j.paging && j.paging.next;
  }
  for (const m of list) { const p = byId[m.id]; if (p && new Date(m.timestamp).getTime() < since) p.thumb = m.thumbnail_url || m.media_url || p.thumb; }
  list = list.filter(m => new Date(m.timestamp).getTime() >= since);
  const now = Date.now(); let changed = !old.synced || now - new Date(old.synced).getTime() > DAY;
  await pool(list, 8, async m => {
    const ins = await insights(m); const ageH = (now - new Date(m.timestamp).getTime()) / HOUR;
    const cur = {likes: m.like_count ?? null, comments: m.comments_count ?? null, ...ins, at: new Date(now).toISOString(), ageH: Math.round(ageH)};
    const p = byId[m.id] || {id: m.id};
    Object.assign(p, {type: m.media_product_type === 'REELS' ? 'Reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'Carousel' : m.media_type === 'VIDEO' ? 'Video' : 'Photo',
      caption: m.caption || '', link: m.permalink, ts: m.timestamp, thumb: m.thumbnail_url || m.media_url || '', kw: kwOf(m.caption), now: cur});
    if (!byId[m.id]) changed = true;
    if (!p.h48 && ageH >= 44 && ageH <= 72) { p.h48 = cur; changed = true; }
    if (!p.d7 && ageH >= 164) { p.d7 = {...cur, late: ageH > 216}; changed = true; }
    byId[m.id] = p;
  });
  const posts = Object.values(byId).filter(p => new Date(p.ts).getTime() >= now - 120 * DAY).sort((a, b) => new Date(b.ts) - new Date(a.ts));
  const data = {page: page.id, username: page.username, synced: new Date(now).toISOString(), posts};
  // the cron saves only when a post is new or a 48 h / 7 day snapshot was taken (or once a day), to keep store operations low
  if (lazy && !changed) return {...old, skipped: true};
  await writeJSON(P.posts(page.id), data); return data;
}

// ---------- Google Analytics: website sessions per DM keyword (utm_content) ----------
async function syncGA(){
  const ids = gaIds(); if (!ids.length) return null;
  const tok = await googleToken(GA_SCOPE); const by = {};
  for (const id of ids) {
    const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${id}:runReport`, {method: 'POST', headers: {Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json'},
      body: JSON.stringify({dateRanges: [{startDate: '90daysAgo', endDate: 'today'}], dimensions: [{name: 'sessionManualAdContent'}, {name: 'sessionSource'}], metrics: [{name: 'sessions'}, {name: 'keyEvents'}], limit: 500})});
    const j = await r.json().catch(() => ({})); if (!r.ok) continue;
    for (const row of j.rows || []) { const [c, s] = row.dimensionValues.map(d => d.value); if (!/instagram|^ig$/i.test(s) || !c || c === '(not set)') continue;
      const k = c.toUpperCase(); by[k] = by[k] || {sessions: 0, conversions: 0}; by[k].sessions += Number(row.metricValues[0].value || 0); by[k].conversions += Number(row.metricValues[1].value || 0); }
  }
  const data = {at: new Date().toISOString(), byKeyword: by}; await writeJSON(P.ga, data); return data;
}

// ---------- comparisons ----------
const med = a => { const v = a.filter(x => typeof x === 'number').sort((x, y) => x - y); if (!v.length) return null; const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
const best = p => p.d7 || p.now || {};
function medians(posts){ const out = {}; for (const t of ['all', 'Reel', 'Carousel', 'Photo']) { const ps = posts.filter(p => t === 'all' || p.type === t);
  out[t] = {n: ps.length}; for (const k of ['reach', 'likes', 'comments', 'saves', 'shares', 'follows', 'views']) out[t][k] = med(ps.map(p => best(p)[k])); } return out; }

// ---------- Claude ----------
const BRAND = `Arts to Hearts Project (ATH) publishes art books and magazines featuring hundreds of artists, runs open calls for artists, a monthly $500 Creative Fund grant, artist interviews, editorials and "The Heart List". Goals: reach and followers, open-call submissions, book sales, newsletter sign-ups (artstoheartsproject.com/ath-newsletter), DMs via comment keywords, website traffic.
Agreed rules: the outcome wins over style rules; public-domain or our own artists' images only, always credited; never mention an application fee; never give exact artist or applicant counts; warm, plain, human voice with no AI tone; one clear action per post.
Pillars: ${PILLARS.join(', ')}. Audiences: ${AUDIENCES.join(', ')}. Goals: ${GOALS.join(', ')}.`;
const SYS_REVIEW = `You are the senior social media strategist at Arts to Hearts Project reviewing one Instagram post with its real numbers. Be specific and honest, judge against the page's own medians, and explain causes you can actually see (hook, first slide/cover image, format, caption, timing, call to action, keyword). Do not invent numbers. Also judge the post against the storytelling standard below (cold open, open loops, emotion, the reason to share) and say concretely how the story could have held people longer. Plain English, short sentences, no hype words.\n\n${STORY}\n\n${BRAND}`;
const SYS_RULES = `You are the senior social media strategist at Arts to Hearts Project. You read the last months of posts on one Instagram page with their real numbers and find patterns that should change how upcoming posts are made. Propose only rules the data supports, each concrete enough that a designer or copywriter can follow it, with its scope and the post ids behind it. Learn from the past without copying it: the team was not doing everything right. Never propose anything that breaks the agreed rules. Plain English, no hype words.\n\n${BRAND}`;
const enumS = a => ({type: 'string', enum: a});
const RV_SCHEMA = {type: 'object', additionalProperties: false, required: ['pillar', 'audience', 'goal', 'verdict', 'worked', 'didnt', 'why', 'next'], properties: {
  pillar: enumS(PILLARS), audience: enumS(AUDIENCES), goal: enumS(GOALS),
  verdict: {type: 'string', description: 'One sentence: how the post did against the page median and the one main reason'},
  worked: {type: 'array', items: {type: 'string'}, description: 'Up to 3 specific things that worked'},
  didnt: {type: 'array', items: {type: 'string'}, description: 'Up to 3 specific things that held it back'},
  why: {type: 'string', description: 'Two or three sentences on the cause, tied to the numbers'},
  next: {type: 'array', items: {type: 'string'}, description: 'Up to 3 concrete changes for the next similar post'}}};
const RULES_SCHEMA = {type: 'object', additionalProperties: false, required: ['summary', 'worked', 'didnt', 'next_week', 'rules'], properties: {
  summary: {type: 'string', description: 'Three or four sentences: how the page is doing and the biggest lesson'},
  worked: {type: 'array', items: {type: 'string'}}, didnt: {type: 'array', items: {type: 'string'}},
  next_week: {type: 'array', items: {type: 'string'}, description: 'Up to 5 concrete changes for the coming week'},
  rules: {type: 'array', description: '3 to 7 proposed playbook rules', items: {type: 'object', additionalProperties: false, required: ['rule', 'scope', 'why', 'evidence', 'confidence'], properties: {
    rule: {type: 'string', description: 'The rule as an instruction, one sentence'},
    scope: {type: 'string', description: 'Where it applies: All posts, a pillar, a format, captions only, covers only, or a page'},
    why: {type: 'string', description: 'The numbers behind it, one or two sentences'},
    evidence: {type: 'array', items: {type: 'string'}, description: 'Post ids that show the pattern'},
    confidence: enumS(['high', 'medium', 'low'])}}}}};
async function ask(system, content, schema, max = 3000){
  if (!paidOn('review')) throw new Error(OFF_MSG);
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set in Vercel.');
  const client = new Anthropic();
  const r = await client.messages.create({model: 'claude-sonnet-5-5', max_tokens: max, output_config: {effort: 'medium', format: {type: 'json_schema', schema}}, system, messages: [{role: 'user', content}]});
  if (r.stop_reason === 'refusal') throw new Error('Claude declined to review this.');
  return JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
const num = v => typeof v === 'number' ? v : '-';
const line = p => { const b = best(p); return `${p.id} | ${p.ts.slice(0, 10)} ${new Date(p.ts).toUTCString().slice(0, 3)} ${p.ts.slice(11, 16)}UTC | ${p.type} | reach ${num(b.reach)} likes ${num(b.likes)} comments ${num(b.comments)} saves ${num(b.saves)} shares ${num(b.shares)} follows ${num(b.follows)} | kw ${p.kw || '-'} | ${p.caption.replace(/\s+/g, ' ').slice(0, 160)}`; };

async function reviewPost(page, id){
  const data = await read(P.posts(page.id), {posts: []}); const p = (data.posts || []).find(x => x.id === id); if (!p) throw new Error('Post not found. Sync the page first.');
  const rules = await read(P.rules, {rules: []}); const ok = (rules.rules || []).filter(r => r.status === 'approved' && r.on !== false);
  const m = medians(data.posts); const sorted = [...data.posts].sort((a, b) => (best(b).reach || 0) - (best(a).reach || 0));
  const text = `Page @${page.username} (${page.followers || '?'} followers).
Page medians over the last months (all posts): ${JSON.stringify(m.all)}
Medians for ${p.type}s: ${JSON.stringify(m[p.type] || {})}
Top posts on the page:\n${sorted.slice(0, 4).map(line).join('\n')}
Weakest posts:\n${sorted.slice(-3).map(line).join('\n')}
${ok.length ? 'Approved playbook rules:\n' + ok.map(r => '- ' + r.rule).join('\n') : ''}

THE POST TO REVIEW
Type: ${p.type}. Posted ${p.ts} (UTC). Keyword: ${p.kw || 'none'}.
Numbers at about 48 hours: ${JSON.stringify(p.h48 || 'not captured')}
Numbers at 7 days: ${JSON.stringify(p.d7 || 'not yet')}
Numbers now: ${JSON.stringify(p.now)}
Caption:\n${p.caption.slice(0, 2200)}`;
  const content = [{type: 'text', text}];
  if (p.thumb) content.unshift({type: 'image', source: {type: 'url', url: p.thumb}});
  let out; try { out = await ask(SYS_REVIEW, content, RV_SCHEMA); } catch (e) { if (!p.thumb) throw e; out = await ask(SYS_REVIEW, [{type: 'text', text: text + '\n(The cover image could not be loaded.)'}], RV_SCHEMA); }
  const all = await read(P.reviews(page.id), {}); all[id] = {...out, at: new Date().toISOString()}; await writeJSON(P.reviews(page.id), all);
  const notes = await read(P.notes(page.id), {}); const n = notes[id] || {}; if (!n.tags) { n.tags = {pillar: out.pillar, audience: out.audience, goal: out.goal, by: 'studio'}; notes[id] = n; await writeJSON(P.notes(page.id), notes); }
  return {review: all[id], tags: n.tags};
}

async function propose(page, base){
  const data = await read(P.posts(page.id), {posts: []}); if (!(data.posts || []).length) throw new Error('Sync the page first.');
  const posts = data.posts.filter(p => Date.now() - new Date(p.ts).getTime() >= 2 * DAY).slice(0, 160);
  const rules = withBase(await read(P.rules, {rules: []}), base); const notes = await read(P.notes(page.id), {});
  const teamNotes = Object.entries(notes).flatMap(([id, n]) => (n.notes || []).map(x => `${id}: ${x.text}`)).slice(-40);
  const text = `Page @${page.username} (${page.followers || '?'} followers). ${posts.length} posts, newest first.
Medians: ${JSON.stringify(medians(posts))}
Posts (id | date weekday time | type | numbers at 7 days or now | keyword | caption start):
${posts.map(line).join('\n')}
${teamNotes.length ? '\nTeam notes on posts:\n' + teamNotes.join('\n') : ''}
${(rules.rules || []).length ? '\nRules already in the playbook or already decided (do not repeat these):\n' + rules.rules.map(r => `- [${r.status}] ${r.rule}`).join('\n') : ''}`;
  const out = await ask(SYS_RULES, [{type: 'text', text}], RULES_SCHEMA, 6000);
  const stamp = new Date().toISOString();
  const add = out.rules.map((r, i) => ({...r, id: 'r' + Date.now().toString(36) + i, page: page.username, status: 'proposed', proposed: stamp}));
  rules.rules = [...(rules.rules || []), ...add]; await writeJSON(P.rules, rules); await backupDaily(P.rules, rules);
  const reps = await read(P.reports, {reports: []});
  reps.reports = [{id: 'w' + Date.now().toString(36), page: page.username, kind: 'review', at: stamp, posts: posts.length, summary: out.summary, worked: out.worked, didnt: out.didnt, next_week: out.next_week}, ...(reps.reports || [])].slice(0, 60);
  await writeJSON(P.reports, reps);
  return {rules: rules.rules, rulesW: rules._w, report: reps.reports[0]};
}

// ---------- handler ----------
// the browser sends back the newest rules it holds; a newer copy there wins over a cached server read
const withBase = (r, b) => (b && b.base && Array.isArray(b.base.rules) && (b.base._w || 0) > (r._w || 0)) ? {...r, rules: b.base.rules, _w: b.base._w} : r;
const ownerOk = pin => !!process.env.OWNER_PIN && String(pin || '').trim() === String(process.env.OWNER_PIN).trim();
async function body(req){ if (req.body && typeof req.body === 'object') return req.body; let s = ''; for await (const c of req) s += c; try { return JSON.parse(s || '{}'); } catch { return {}; } }
async function pageOf(id){ const pg = await read(P.pages, {pages: []}); let p = (pg.pages || []).find(x => x.id === id);
  if (!p) { const fresh = await loadPages(); await writeJSON(P.pages, fresh); p = fresh.pages.find(x => x.id === id); }
  if (!p) throw new Error('That Instagram page is not in the Meta Business.'); return p; }

export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');
  try {
    const q = req.query || {};
    if (req.method === 'GET' && !q.run) {
      if (q.cron) {
        if (!/vercel-cron/i.test(req.headers['user-agent'] || '') && !ownerOk(q.pin)) return res.status(403).json({error: 'cron only'});
        const pg = await loadPages(); const done = [];
        for (const p of pg.pages) { try { const d = await syncPage(p, false, true); done.push([p.username, d.skipped ? 'no change' : d.posts.length]); } catch (e) { done.push([p.username, 'error: ' + e.message]); } }
        try { await syncGA(); } catch (e) { done.push(['ga', e.message]); }
        return res.status(200).json({ok: true, done});
      }
      if (q.playbook) { const r = await read(P.rules, {rules: []}); return res.status(200).json({rules: (r.rules || []).filter(x => x.status === 'approved' && x.on !== false).map(({rule, scope, why, approved}) => ({rule, scope, why, approved}))}); }
      if (q.page) {
        const [posts, notes, reviews] = await Promise.all([read(P.posts(q.page), {posts: []}), read(P.notes(q.page), {}), read(P.reviews(q.page), {})]);
        return res.status(200).json({...posts, notes, reviews});
      }
      let pages = await read(P.pages, null);
      if (!pages) { pages = await loadPages(); await writeJSON(P.pages, pages); }
      const [rules, reports, ga] = await Promise.all([read(P.rules, {rules: []}), read(P.reports, {reports: []}), read(P.ga, null)]);
      return res.status(200).json({pages: pages.pages, pagesAt: pages.at, rules: rules.rules || [], rulesW: rules._w || 0, reports: reports.reports || [], ga, owner: !!process.env.OWNER_PIN, ai: !!process.env.ANTHROPIC_API_KEY});
    }
    // owner-only GET form of the actions (lets the owner or Claude run a review or the day-one rules from a link)
    const viaGet = req.method === 'GET' && q.run && ownerOk(q.pin);
    if (req.method !== 'POST' && !viaGet) return res.status(405).json({error: 'method not allowed'});
    const b = viaGet ? {action: q.run, page: q.page, id: q.id, full: !!q.full, pin: q.pin, ...(q.status ? {status: q.status} : {}), ...(q.text ? {text: q.text} : {}), ...(q.on ? {on: q.on === 'true'} : {}), ...(q.remove ? {remove: true} : {})} : await body(req);
    if (b.action === 'owner') return res.status(200).json({ok: ownerOk(b.pin)});
    if (b.action === 'pages') { const pg = await loadPages(); await writeJSON(P.pages, pg); return res.status(200).json(pg); }
    if (b.action === 'sync') { const p = await pageOf(b.page); const d = await syncPage(p, !!b.full);
      let ga = null; if (p.username === 'artstoheartsproject') ga = await syncGA().catch(() => null);
      const pg = await read(P.pages, {pages: []}); const me = (pg.pages || []).find(x => x.id === p.id); if (me) { me.synced = d.synced; await writeJSON(P.pages, pg); }
      return res.status(200).json({...d, ga}); }
    if (b.action === 'note' || b.action === 'tags' || b.action === 'unnote') {
      if (!b.page || !b.id) return res.status(400).json({error: 'page and id needed'});
      const notes = await read(P.notes(b.page), {}); const n = notes[b.id] = notes[b.id] || {};
      if (b.action === 'note') { const t = String(b.text || '').trim().slice(0, 1500); if (!t) return res.status(400).json({error: 'empty note'});
        n.notes = [...(n.notes || []), {id: 'n' + Date.now().toString(36), by: String(b.by || 'Team').slice(0, 40), text: t, at: new Date().toISOString()}]; }
      if (b.action === 'unnote') n.notes = (n.notes || []).filter(x => x.id !== b.note);
      if (b.action === 'tags') n.tags = {...(n.tags || {}), ...Object.fromEntries(Object.entries(b.tags || {}).filter(([k]) => ['pillar', 'audience', 'goal'].includes(k))), by: 'team'};
      await writeJSON(P.notes(b.page), notes); await backupDaily(P.notes(b.page), notes); return res.status(200).json({ok: true, item: n});
    }
    if (b.action === 'review') { const p = await pageOf(b.page); return res.status(200).json(await reviewPost(p, b.id)); }
    if (b.action === 'propose') { const p = await pageOf(b.page); return res.status(200).json(await propose(p, b)); }
    if (b.action === 'rule') {
      if (!ownerOk(b.pin)) return res.status(403).json({error: 'Only the owner can change playbook rules.'});
      const r = withBase(await read(P.rules, {rules: []}), b); const x = (r.rules || []).find(y => y.id === b.id); if (!x) return res.status(404).json({error: 'rule not found'});
      if (b.status && ['approved', 'rejected', 'proposed'].includes(b.status)) { x.status = b.status; if (b.status === 'approved') { x.approved = new Date().toISOString(); x.on = true; } }
      if (typeof b.text === 'string' && b.text.trim()) x.rule = b.text.trim().slice(0, 400);
      if (typeof b.scope === 'string' && b.scope.trim()) x.scope = b.scope.trim().slice(0, 120);
      if (typeof b.on === 'boolean') x.on = b.on;
      if (b.remove) r.rules = r.rules.filter(y => y.id !== b.id);
      await writeJSON(P.rules, r); await backupDaily(P.rules, r); return res.status(200).json({ok: true, rules: r.rules, rulesW: r._w});
    }
    if (b.action === 'addrule') {
      if (!ownerOk(b.pin)) return res.status(403).json({error: 'Only the owner can add playbook rules.'});
      const t = String(b.text || '').trim(); if (!t) return res.status(400).json({error: 'empty rule'});
      const r = withBase(await read(P.rules, {rules: []}), b); r.rules = [...(r.rules || []), {id: 'r' + Date.now().toString(36), rule: t.slice(0, 400), scope: String(b.scope || 'All posts').slice(0, 120), why: String(b.why || 'Added by the owner.').slice(0, 400), evidence: [], confidence: 'high', page: '', status: 'approved', on: true, proposed: new Date().toISOString(), approved: new Date().toISOString()}];
      await writeJSON(P.rules, r); return res.status(200).json({ok: true, rules: r.rules, rulesW: r._w});
    }
    return res.status(400).json({error: 'unknown action'});
  } catch (e) { return res.status(500).json({error: String(e.message || e)}); }
}
