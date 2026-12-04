import { paidOn, OFF_MSG } from './_paid.js';
// Stories made in the studio ("New story") + posted-story tracking.
// GET  /api/stories                       -> {drafts:{id:story}, links:{id:{url,at}}}
// GET  /api/stories?results=1             -> {results:{id:{posted, now, h48, d7, median}}}   (from the Review tab's data)
// POST /api/stories {draft:{topic, notes}}-> {story}   researched with web search, written to docs/story-playbook.md, PD pictures
// POST /api/stories {save:story}           -> {story}   (edits to a draft's words)
// POST /api/stories {remove:id}            -> {ok}
// POST /api/stories {link:{id, url}}       -> {links}   (the Instagram post the story went out as; url '' removes it)
// Drafts are NEVER marked fact-checked here: the drawer shows NOT FACT-CHECKED until the independent check is done.
import Anthropic from '@anthropic-ai/sdk';
import { put } from '@vercel/blob';
import { readJSON, writeJSON } from './_store.js';
import { STORY } from './_story.js';

const PATH = 'stories/store.json', MAIN_IG = '17841428460770429';
const UA = {'User-Agent': 'ATHPostStudio/1.0 (art education; artstoheartsproject.com)'};
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'story';
const code = u => (String(u || '').match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/) || [])[1] || '';

// The approved recipe, condensed from docs/story-playbook.md (keep in step with that file)
const RECIPE = `THE APPROVED ATH STORY RECIPE (owner-approved; follow exactly):
- Stories are for the general public who love art, not for artists: a REAL event told as a story (real people, real events, in order, nothing added). No artist pain points, coaching, lessons or 'what this means for your practice'; no invented framings or metaphors (e.g. 'Who is your Theo?'); no questions about the reader's own life or career.
- Topic: a famous work, person or place the audience already knows + an untold turn. Every fact must come from the research notes with a source. Never invent or embellish a detail; if unsure, leave it out.
- Hook: one plain, concrete sentence with the famous keyword. A second line may add a famous name. No clickbait, no "Did you know", no question as the hook.
- Thriller structure with open loops: each slide/beat ends pulling to the next. Reveal held back past the middle. Short, direct lines, one idea per slide.
- Ending: an EASY, friendly question about the story or the work itself that anyone can answer + save/follow. Never a controversial either/or.
- Mark the one emphasised phrase per line with **double asterisks** (rendered as Baskerville italic).
- Carousel 10-12 slides, house types only: cover (first), face (a person's photo: label + name + one line), photo (full-bleed photo: label + bold line), plate (an artwork shown whole: bold head + line), caps (big caps statement + short sub; bg pink|white|burg), heart (Heart List text: two sentences), end (last: head line, key FOLLOW, line '@artstoheartsproject for more stories like this one.'). The easy question goes on a caps slide just before the end card. Never two text-only slides (caps/heart) in a row.
- Reel 9-12 beats, 115-135 voice words in total (under 60 s): kinds photo (full-bleed photo; the first beat also 'hook' = big caps line with one **phrase**) and art (an artwork whole). EVERY beat except the last shows a picture that matches what the voice says at that moment; only the LAST beat is kind text (the easy question). 'text' = a short screen label saying what we are looking at and when ("Letter to Theo, May 1889", "The empty wall at the Louvre"), NEVER a bare date or number. Every beat has 'vo' (spoken, short sentences, max 24 words); the voice is shown as subtitles, so the label never repeats it. Tell the story plainly, in order, so someone who knows nothing can follow: who, where, what happened, then what.
- Every slide/beat with a picture has image_query: a precise Wikimedia Commons search for a PUBLIC-DOMAIN picture that shows EXACTLY what the slide says: the artwork's exact title + artist (e.g. "Self-Portrait with Bandaged Ear Van Gogh"), or a precise period photo ("Yellow House Arles photograph 1888"). Never a generic place or a different work. Labels on a picture must be true of that picture. Use image_kind artwork|photo. If no fitting public-domain picture is likely, make the slide caps/heart instead.
- Caption: line 1 a searchable headline; the story in 2-4 short lines; the easy question; then 'Picture credits: added by the studio.'; 3-5 hashtags. Pin: a warm pinned first comment that starts the conversation around the question.
- British spelling, warm plain English, no hype words, no exact counts about ATH, never an application fee.`;

const SCHEMA = {type: 'object', additionalProperties: false, required: ['title', 'audience', 'story', 'emotion', 'caption', 'pin', 'slides', 'beats', 'facts'],
  properties: {
    title: {type: 'string'}, audience: {type: 'string'}, story: {type: 'string'}, emotion: {type: 'string'}, caption: {type: 'string'}, pin: {type: 'string'},
    slides: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['type', 'head', 'line', 'label', 'bg', 'image_query', 'image_kind'],
      properties: {type: {type: 'string', enum: ['cover', 'face', 'photo', 'plate', 'caps', 'heart', 'end']}, head: {type: 'string'}, line: {type: 'string'}, label: {type: 'string'},
        bg: {type: 'string', enum: ['pink', 'white', 'burg', '']}, image_query: {type: 'string'}, image_kind: {type: 'string', enum: ['artwork', 'photo', '']}}}},
    beats: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['kind', 'vo', 'text', 'hook', 'bg', 'image_query', 'image_kind'],
      properties: {kind: {type: 'string', enum: ['photo', 'art', 'text']}, vo: {type: 'string'}, text: {type: 'string'}, hook: {type: 'string'}, bg: {type: 'string', enum: ['pink', 'white', 'burg', '']},
        image_query: {type: 'string'}, image_kind: {type: 'string', enum: ['artwork', 'photo', '']}}}},
    facts: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['claim', 'url', 'quote'], properties: {claim: {type: 'string'}, url: {type: 'string'}, quote: {type: 'string'}}}}}};

// 1) research with web search (real pages, real sentences), 2) write the script as JSON from those notes only
async function draftStory(topic, notes){
  const client = new Anthropic();
  const research = await client.messages.create({model: 'claude-sonnet-5-5', max_tokens: 12000, output_config: {effort: 'medium'},
    tools: [{type: 'web_search_20260209', name: 'web_search', max_uses: 8}],
    system: 'You are a meticulous art-history researcher. Use web search. Prefer museum sites, Britannica, Smithsonian, major newspapers, the artist\'s letters; Wikipedia only as a lead. Report ONLY what the pages say.',
    messages: [{role: 'user', content: `Research this story for an Instagram post: "${topic}".${notes ? ' Notes from the editor: ' + notes : ''}\nReturn plain notes: the key facts in story order, each with the exact sentence from the page that supports it and its URL. Include dates, names, places, the untold turn, and which well-known public-domain pictures (artwork titles, period photos) illustrate each moment. Flag anything sources disagree on.`}]});
  const notesText = research.content.filter(b => b.type === 'text').map(b => b.text).join('\n').slice(0, 30000);
  if (!notesText.trim()) throw new Error('The research came back empty. Try a more specific topic.');
  const r = await client.messages.create({model: 'claude-sonnet-5-5', max_tokens: 16000, output_config: {effort: 'medium', format: {type: 'json_schema', schema: SCHEMA}},
    system: `You write story posts and reels for Arts to Hearts Project (@artstoheartsproject).\n\n${RECIPE}\n\n${STORY}`,
    messages: [{role: 'user', content: `Topic: ${topic}\n${notes ? 'Editor notes: ' + notes + '\n' : ''}\nRESEARCH NOTES (the ONLY facts you may use; every fact you use goes in "facts" with its url and the exact supporting sentence):\n${notesText}`}]});
  const t = r.content.find(b => b.type === 'text'); if (!t) throw new Error('No script came back.');
  return JSON.parse(t.text);
}

// a public-domain picture from Wikimedia Commons for a query; stored once in Blob, served through our image proxy
const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// Commons metadata carries Wikidata labels in many languages ("Title title QS:P1476,en:..."): keep the plain first part
const clean = t => strip(t).replace(/\s*(title|label|date) QS:.*$/i, '').replace(/^[A-Z][a-z]+:\s+(?=\S)/, '').trim();
// English text when the field holds several languages, else its first part
function one(raw){ raw = String(raw || ''); const en = raw.match(/lang="en"[^>]*>([^<]+)</i); if (en) return clean(en[1]);
  const seg = raw.replace(/<br\s*\/?>/gi, '</p>').split(/<\/(?:span|div|p)>/i).map(strip).filter(Boolean)[0]; return clean(seg || raw); }
// the picture must be about what the query names: most of its key words in the file's title or description
const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'in', 'at', 'by', 'with', 'on', 'to', 'for', 'painting', 'photo', 'photograph', 'portrait', 'public', 'domain']);
const words = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || [];
function fits(q, text){ const k = [...new Set(words(q).filter(w => !STOP.has(w)))]; if (!k.length) return false; const hay = new Set(words(text)); const hit = k.filter(w => hay.has(w)).length; return hit >= Math.max(2, Math.ceil(k.length * .6)) || (k.length === 1 && hit === 1); }
async function commonsPic(q, key, used){
  if (!q) return null;
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1280&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap');
  let j; try { j = await (await fetch(u, {headers: UA})).json(); } catch { return null; }
  const pages = Object.values((j.query || {}).pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  for (const p of pages) {
    const ii = (p.imageinfo || [])[0]; if (!ii || used.has(p.title)) continue; const md = ii.extmetadata || {}, lic = strip((md.LicenseShortName || {}).value) + ' ' + strip((md.License || {}).value);
    if (!/public domain|^pd|\bpd-|cc0/i.test(lic)) continue; if ((ii.width || 0) < 500) continue;
    if (!fits(q, p.title + ' ' + strip((md.ObjectName || {}).value) + ' ' + strip((md.ImageDescription || {}).value).slice(0, 400))) continue;
    const src = ii.thumburl || ii.url; let buf; try { const r = await fetch(src, {headers: UA}); if (!r.ok) continue; buf = Buffer.from(await r.arrayBuffer()); } catch { continue; }
    const ext = /\.png($|\?)/i.test(src) ? 'png' : 'jpg';
    const saved = await put(`stories/img/${key}.${ext}`, buf, {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: ext === 'png' ? 'image/png' : 'image/jpeg', cacheControlMaxAge: 31536000});
    used.add(p.title);
    const w = ii.thumbwidth || ii.width, h = ii.thumbheight || ii.height;
    return {path: 'api/img?u=' + encodeURIComponent(saved.url), title: one((md.ObjectName || {}).value) || p.title.replace(/^File:|\.\w+$/g, '').replace(/_/g, ' '), artist: one((md.Artist || {}).value).slice(0, 80) || 'Unknown',
      date: one((md.DateTimeOriginal || {}).value).slice(0, 40), source: 'Wikimedia Commons', licence: strip((md.LicenseShortName || {}).value) || 'Public domain', page: ii.descriptionurl || '', w, h};
  }
  return null;
}

async function results(links){
  const page = await readJSON(`review/page-${MAIN_IG}.json`).catch(() => null), posts = (page && page.posts) || [];
  const shares = posts.map(p => (p.now || {}).shares || 0).sort((a, b) => a - b), median = shares.length ? shares[Math.floor(shares.length / 2)] : null;
  const out = {};
  for (const [id, l] of Object.entries(links || {})) { const c = code(l.url); const p = c && posts.find(x => code(x.link) === c);
    out[id] = p ? {posted: p.ts || '', now: p.now || null, h48: p.h48 || null, d7: p.d7 || null, median} : {posted: null, median, waiting: true}; }
  return out;
}

export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');
  try {
    const st = (await readJSON(PATH)) || {drafts: {}, links: {}}; st.drafts = st.drafts || {}; st.links = st.links || {};
    // owner asked (Dec 2 2026) to remove the early test draft for good
    const PURGE = ['story-new-van-gogh-s-ear-how-much-was-really-cut-off-kszl'];
    if (PURGE.some(id => st.drafts[id])) { PURGE.forEach(id => { delete st.drafts[id]; delete st.links[id]; }); await writeJSON(PATH, st); }
    if (req.method === 'GET' && req.query.draft && process.env.OWNER_PIN && req.query.pin === process.env.OWNER_PIN) req.method = 'POSTTEST';
    if (req.method === 'GET') { if (req.query.results) return res.status(200).json({results: await results(st.links)}); return res.status(200).json(st); }
    if (req.method !== 'POST' && req.method !== 'POSTTEST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({error: 'method not allowed'}); }
    // owner test from a link: GET ?draft=<topic>&pin=<OWNER_PIN>
    const b = req.method === 'GET' ? {} : (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
    if (b.link) { const id = String(b.link.id || ''), url = String(b.link.url || '').trim(); if (!id) return res.status(400).json({error: 'missing id'});
      if (url && !code(url)) return res.status(400).json({error: 'Paste the Instagram post link (instagram.com/p/… or /reel/…).'});
      if (url) st.links[id] = {url, at: Date.now()}; else delete st.links[id]; await writeJSON(PATH, st); return res.status(200).json({links: st.links}); }
    if (b.remove) { delete st.drafts[String(b.remove)]; await writeJSON(PATH, st); return res.status(200).json({ok: true}); }
    if (b.save) { const s = b.save; if (!s.id || !st.drafts[s.id]) return res.status(404).json({error: 'not found'}); st.drafts[s.id] = {...st.drafts[s.id], ...s, at: Date.now()}; await writeJSON(PATH, st); return res.status(200).json({story: st.drafts[s.id]}); }
    if (req.method === 'POSTTEST') b.draft = {topic: String(req.query.draft), notes: ''};
    if (b.draft) {
      if (!paidOn('story')) return res.status(400).json({error: OFF_MSG});
      if (!process.env.ANTHROPIC_API_KEY) return res.status(400).json({error: 'ANTHROPIC_API_KEY is not set in Vercel.'});
      const topic = String(b.draft.topic || '').trim().slice(0, 300), notes = String(b.draft.notes || '').trim().slice(0, 1500); if (!topic) return res.status(400).json({error: 'Give the story a topic.'});
      const d = await draftStory(topic, notes), id = 'story-new-' + slug(d.title || topic) + '-' + Date.now().toString(36).slice(-4), used = new Set();
      // pictures: one search per distinct query (same query = same picture), in order
      const cache = {}; let n = 0; const pic = async q => { if (!q) return null; if (cache[q] !== undefined) return cache[q]; cache[q] = await commonsPic(q, `${id}-${n++}`, used); return cache[q]; };
      const slides = []; for (const s of d.slides) { const image = ['caps', 'heart', 'end'].includes(s.type) ? null : await pic(s.image_query);
        const type = (!image && ['cover', 'face', 'photo', 'plate'].includes(s.type)) ? 'caps' : s.type;
        slides.push({type, head: s.head, line: s.line, label: s.label, bg: s.bg || undefined, key: s.type === 'end' ? 'FOLLOW' : undefined, image}); }
      const beats = []; for (const x of d.beats) { const image = x.kind === 'text' ? null : await pic(x.image_query);
        beats.push({kind: image ? x.kind : 'text', vo: x.vo, text: x.text, hook: x.hook || undefined, bg: x.bg || (image ? undefined : 'pink'), image}); }
      { const pool = [...beats, ...slides].map(x => x.image).filter(Boolean);   // playbook: every beat but the question shows a picture
        beats.forEach((b, k) => { if (!b.image && k < beats.length - 1 && pool.length) { b.image = pool[k % pool.length]; b.kind = 'art'; delete b.bg; } }); }
      const story = {id, draft: true, topic, title: d.title, audience: d.audience, emotion: d.emotion, story: d.story, keyword: '',
        caption: d.caption.replace('Picture credits: added by the studio.', 'Picture credits: ' + [...new Set([...slides, ...beats].map(x => x.image).filter(Boolean).map(i => `${i.title}, ${i.artist}${i.date ? ', ' + i.date : ''} (Wikimedia Commons, ${i.licence})`))].join('; ') + '.'),
        pin: d.pin, slides, beats, sources: d.facts, checks: [], flags: ['Drafted in the studio from web research. Not fact-checked yet: check every fact against its source before posting.'], at: Date.now()};
      st.drafts[id] = story; await writeJSON(PATH, st); return res.status(200).json({story});
    }
    return res.status(400).json({error: 'nothing to do'});
  } catch (e) { return res.status(500).json({error: String(e && e.message || e)}); }
}
