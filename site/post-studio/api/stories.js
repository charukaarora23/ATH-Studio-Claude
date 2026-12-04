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
import { FORMATS, formatOf } from './_formats.js';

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

// Cheap pipeline (owner, Dec 4 2026: "use the minimum tokens"): Haiku researches with a few web searches,
// Sonnet writes once from those notes with the recipe cached, Haiku checks every line against the notes.
const SYS_WRITE = fmt => [{type: 'text', text: `You write story posts and reels for Arts to Hearts Project (@artstoheartsproject).\n\n${RECIPE}\n\n${STORY}${FORMATS[fmt] && FORMATS[fmt].recipe ? `\n\n${FORMATS[fmt].recipe}\n\nWhere this FORMAT differs from the story recipe above (subject, slide order), the FORMAT wins. The playbook rules always apply: nothing invented, every fact from the notes, public-domain pictures that show exactly what the line says, a different picture on every reel beat, labels that say what we see (never a bare date), no black, the easy friendly question, the end card.` : ''}`, cache_control: {type: 'ephemeral'}}];
async function research(client, topic, notes, fmt){
  const r = await client.messages.create({model: 'claude-haiku-5-5', max_tokens: 5000,
    tools: [{type: 'web_search_20250305', name: 'web_search', max_uses: 4}],
    system: 'You are an art-history researcher. Use web search (museum sites, Britannica, major newspapers, Wikipedia). Report only what the pages say. Be brief.',
    messages: [{role: 'user', content: `Story for an Instagram post: "${topic}".${notes ? ' Editor notes: ' + notes : ''}\nReturn short notes in story order: each fact with the exact supporting sentence and its URL. Include dates, names, places, the untold turn, and which public-domain pictures (exact artwork titles, period photos of the people and places, newspaper pages) show each moment. Flag anything sources disagree on.${FORMATS[fmt] && FORMATS[fmt].research ? ' ' + FORMATS[fmt].research : ''}`}]});
  return r.content.filter(b => b.type === 'text').map(b => b.text).join('\n').slice(0, 16000);
}
async function draftStory(topic, notes, fmt){
  const client = new Anthropic();
  const notesText = await research(client, topic, notes, fmt);
  if (!notesText.trim()) throw new Error('The research came back empty. Try a more specific topic.');
  const r = await client.messages.create({model: 'claude-sonnet-5-5', max_tokens: 9000, output_config: {effort: 'low', format: {type: 'json_schema', schema: SCHEMA}},
    system: SYS_WRITE(fmt),
    messages: [{role: 'user', content: `Topic: ${topic}\n${notes ? 'Editor notes: ' + notes + '\n' : ''}\nRESEARCH NOTES (the ONLY facts you may use; every fact you use goes in "facts" with its url and the exact supporting sentence). Every reel beat except the last needs its OWN picture: give each beat a different image_query, never the same picture twice.\n${notesText}`}]});
  const t = r.content.find(b => b.type === 'text'); if (!t) throw new Error('No script came back.');
  return {d: JSON.parse(t.text), notesText};
}
// every line checked against the research notes by Haiku: unsupported lines come back softened or flagged
const VERIFY = {type: 'object', additionalProperties: false, required: ['checks', 'fixes'], properties: {
  checks: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['claim', 'status', 'url', 'note'], properties: {claim: {type: 'string'}, status: {type: 'string', enum: ['confirmed', 'unconfirmed']}, url: {type: 'string'}, note: {type: 'string'}}}},
  fixes: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['old', 'new'], properties: {old: {type: 'string'}, new: {type: 'string'}}}}}};
async function verify(d, notesText){
  const lines = [...d.slides.flatMap(s => [s.head, s.line]), ...d.beats.flatMap(b => [b.vo, b.text])].filter(Boolean);
  const r = await new Anthropic().messages.create({model: 'claude-haiku-5-5', max_tokens: 4000, output_config: {format: {type: 'json_schema', schema: VERIFY}},
    system: 'You fact-check an Instagram story against research notes. A factual claim is confirmed only if the notes support it with a quoted sentence and URL. For each unsupported claim give a fix: the exact old text and a new text that says only what the notes support (or an empty string to drop it). Do not touch style.',
    messages: [{role: 'user', content: `NOTES:\n${notesText}\n\nLINES:\n${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}`}]});
  const t = r.content.find(b => b.type === 'text'); return t ? JSON.parse(t.text) : {checks: [], fixes: []};
}
// topic suggestions: Haiku, no web search, a few hundred tokens
const SUGGEST = {type: 'object', additionalProperties: false, required: ['topics'], properties: {topics: {type: 'array', items: {type: 'object', additionalProperties: false, required: ['topic', 'hook', 'why'],
  properties: {topic: {type: 'string'}, hook: {type: 'string'}, why: {type: 'string'}}}}}};
async function suggest(n, notes, avoid, fmt){
  const r = await new Anthropic().messages.create({model: 'claude-haiku-5-5', max_tokens: 2500, output_config: {format: {type: 'json_schema', schema: SUGGEST}},
    system: FORMATS[fmt] && FORMATS[fmt].suggest ? `You pick topics for Arts to Hearts Project's Instagram (general public who love art; real facts only, nothing invented; public-domain pictures must exist). ${FORMATS[fmt].suggest}` : 'You pick story topics for Arts to Hearts Project\'s Instagram: real events told as stories for the general public who love art (not artists). Each = a famous artwork, artist or place people already know + a true, little-known turn (a theft, a rescue, a rejection, a hidden detail, a strange journey), with public-domain pictures available (artists who died before 1955, period photos). What worked before: Mona Lisa theft, Klimt\'s The Kiss. Nothing invented.',
    messages: [{role: 'user', content: `Give ${n} fresh topics.${notes ? ' Owner\'s brief: ' + notes : ''}\nAlready done or queued (do not repeat): ${avoid.join('; ') || 'none'}.\nFor each: topic (a precise search phrase), hook (one plain sentence with the famous name), why (one line: why people would share it).`}]});
  const t = r.content.find(b => b.type === 'text'); return t ? JSON.parse(t.text).topics : [];
}
// free museum fallbacks when Commons has nothing that fits: the Met and the Art Institute of Chicago (public domain only)
async function metPic(q, key){
  try { const s = await (await fetch('https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=' + encodeURIComponent(q))).json();
    for (const id of (s.objectIDs || []).slice(0, 6)) { const o = await (await fetch('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id)).json();
      if (!o.isPublicDomain || !o.primaryImageSmall || !fits(q, `${o.title} ${o.artistDisplayName}`)) continue;
      const r = await fetch(o.primaryImage || o.primaryImageSmall); if (!r.ok) continue;
      const saved = await put(`stories/img/${key}.jpg`, Buffer.from(await r.arrayBuffer()), {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg', cacheControlMaxAge: 31536000});
      return {path: 'api/img?u=' + encodeURIComponent(saved.url), title: o.title, artist: o.artistDisplayName || 'Unknown', date: o.objectDate || '', source: 'The Metropolitan Museum of Art', licence: 'Public domain (Met Open Access)', page: o.objectURL || ''}; } } catch {}
  return null;
}
async function aicPic(q, key){
  try { const s = await (await fetch('https://api.artic.edu/api/v1/artworks/search?limit=6&fields=id,title,artist_title,date_display,image_id,is_public_domain&q=' + encodeURIComponent(q))).json();
    for (const o of s.data || []) { if (!o.is_public_domain || !o.image_id || !fits(q, `${o.title} ${o.artist_title}`)) continue;
      const r = await fetch(`https://www.artic.edu/iiif/2/${o.image_id}/full/1280,/0/default.jpg`, {headers: UA}); if (!r.ok) continue;
      const saved = await put(`stories/img/${key}.jpg`, Buffer.from(await r.arrayBuffer()), {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg', cacheControlMaxAge: 31536000});
      return {path: 'api/img?u=' + encodeURIComponent(saved.url), title: o.title, artist: o.artist_title || 'Unknown', date: o.date_display || '', source: 'Art Institute of Chicago', licence: 'Public domain (CC0)', page: `https://www.artic.edu/artworks/${o.id}`}; } } catch {}
  return null;
}
// the playbook's mechanical rules (same as tools/story-check.py), so the dashboard shows what still needs a hand
const BARE = t => !String(t || '').replace(/\*\*/g, '').toLowerCase().replace(/january|february|march|april|may|june|july|august|september|october|november|december|c\.|ca\./g, '').replace(/[\d\s,.\-–/]+/g, '');
function rules(story){
  const out = [], beats = story.beats || [], slides = story.slides || [];
  const words = beats.reduce((n, b) => n + String(b.vo || '').split(/\s+/).filter(Boolean).length, 0);
  if (words < 100 || words > 140) out.push(`Reel voice is ${words} words (needs 100-140).`);
  const seen = {}; beats.forEach((b, i) => { const p = b.image && b.image.path; if (i < beats.length - 1 && !p) out.push(`Reel beat ${i + 1} has no picture.`); if (p) { if (seen[p]) out.push(`Reel beat ${i + 1} repeats the picture of beat ${seen[p]}.`); else seen[p] = i + 1; }
    if (b.text && BARE(b.text)) out.push(`Reel beat ${i + 1}: label "${b.text}" is only a date.`); });
  slides.forEach((s, i) => { if (i && ['caps', 'heart'].includes(s.type) && ['caps', 'heart'].includes(slides[i - 1].type)) out.push(`Slides ${i}-${i + 1}: two text slides in a row.`); });
  (story.checks || []).filter(c => c.status !== 'confirmed').forEach(c => out.push('Unconfirmed: ' + c.claim));
  return out;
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

// ONE-WORD REEL (owner's @artlegado reference): one word over 12-14 real public-domain works, no story, no voice.
// Haiku turns the word into a plan (painter or subject queries, question, caption lead) with no web search; the works come
// straight from the Art Institute of Chicago's open-access search (public domain only), then Commons as a fallback.
const OW_PLAN = {type: 'object', additionalProperties: false, required: ['word', 'artist', 'queries', 'question', 'lead', 'tags', 'mood'], properties: {
  mood: {type: 'string', enum: ['impressionist', 'postimp', 'japan', 'gallery']},
  word: {type: 'string'}, artist: {type: 'string'}, queries: {type: 'array', items: {type: 'string'}}, question: {type: 'string'}, lead: {type: 'string'}, tags: {type: 'string'}}};
async function owPlan(topic, notes){
  const r = await new Anthropic().messages.create({model: 'claude-haiku-5-5', max_tokens: 1500, output_config: {format: {type: 'json_schema', schema: OW_PLAN}},
    system: 'You plan a one-word Instagram reel for Arts to Hearts Project: one word fixed on screen over 14 public-domain paintings shown fast. If the word is a painter, artist = their full name as museums write it (e.g. "Claude Monet") and queries = 16 exact titles of their famous public-domain works, varied subjects. If the word is a subject (SNOW, SEA, BLUE...), artist = "" and queries = 16 exact "Title Artist" pairs by different painters who died before 1955. question = an easy friendly closing question about the works, with ONE **phrase** marked (e.g. "Which one would you **hang at home?**"). lead = the caption\'s first line (searchable, plain). tags = 4-5 hashtags ending with #ArtsToHeartsProject. mood = the music that fits: impressionist (Monet, Renoir, Morisot, Cassatt, Degas, Pissarro, Sisley), postimp (Van Gogh, Gauguin, Cézanne, Munch, Toulouse-Lautrec), japan (Hokusai, Hiroshige, Japanese prints), gallery (anything else). British spelling, no hype.',
    messages: [{role: 'user', content: `Word: ${topic}${notes ? '\nNotes: ' + notes : ''}`}]});
  const t = r.content.find(b => b.type === 'text'); if (!t) throw new Error('No plan came back.'); return JSON.parse(t.text);
}
async function aicArtist(artist, key, n){
  const out = [], seen = new Set();
  try { const s = await (await fetch('https://api.artic.edu/api/v1/artworks/search?limit=80&fields=id,title,artist_title,date_display,image_id,is_public_domain,thumbnail&query[term][is_public_domain]=true&q=' + encodeURIComponent(artist), {headers: UA})).json();
    for (const o of s.data || []) { if (out.length >= n) break; if (!o.is_public_domain || !o.image_id || !String(o.artist_title || '').toLowerCase().includes(artist.toLowerCase().split(' ').pop())) continue;
      const tk = String(o.title || '').toLowerCase().replace(/[^a-z]/g, ''); if (seen.has(tk)) continue;
      const r = await fetch(`https://www.artic.edu/iiif/2/${o.image_id}/full/1280,/0/default.jpg`, {headers: UA}); if (!r.ok) continue; seen.add(tk);
      const saved = await put(`stories/img/${key}-${out.length}.jpg`, Buffer.from(await r.arrayBuffer()), {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg', cacheControlMaxAge: 31536000});
      const th = o.thumbnail || {};
      out.push({path: 'api/img?u=' + encodeURIComponent(saved.url), title: o.title, artist: o.artist_title, date: o.date_display || '', museum: 'Art Institute of Chicago', source: 'Art Institute of Chicago', licence: 'Public domain (CC0)', page: `https://www.artic.edu/artworks/${o.id}`, ...(th.width ? {w: th.width, h: th.height} : {})}); } } catch {}
  return out;
}
async function oneWord(topic, notes){
  const plan = await owPlan(topic, notes), word = String(plan.word || topic).replace(/[^\p{L}\p{N}' -]/gu, '').trim().slice(0, 18) || topic;
  const id = 'oneword-' + slug(word) + '-' + Date.now().toString(36).slice(-4), used = new Set(), paths = new Set();
  let works = plan.artist ? await aicArtist(plan.artist, id, 10) : [];
  for (let i = 0; works.length < 10 && i < (plan.queries || []).length; i++) { const q = plan.queries[i], k = `${id}-q${i}`;
    let im = await aicPic(q, k); if (!im) im = await commonsPic(q, k, used);
    if (im && !paths.has(im.path) && !works.some(w => w.title === im.title && w.artist === im.artist)) { paths.add(im.path); works.push({...im, museum: im.source}); } }
  const problems = works.length < 8 ? [`Only ${works.length} public-domain works found (needs 8+). Try another word.`] : [];
  const credits = works.map(w => `${w.title}, ${w.artist}${w.date ? ', ' + w.date : ''} (${w.museum || w.source}, public domain)`).join('\n');
  return {id, draft: true, format: 'one-word-reel', kind: 'oneword', topic, word, title: word.toUpperCase(), mood: plan.mood || 'gallery',
    question: plan.question || 'Which one would you **hang at home?**', works,
    caption: `${plan.lead || word.toUpperCase() + '. One word, ' + works.length + ' works.'}\n\n${String(plan.question || '').replace(/\*\*/g, '')} Tell us below, and follow for more art, one word at a time.\n\nAll public domain, with thanks to the museums that share them openly:\n${credits}\n\n${plan.tags || '#ArtHistory #ArtsToHeartsProject'}`,
    pin: String(plan.question || 'Which one would you hang at home?').replace(/\*\*/g, '') + ' Tell us the title below.', problems, flags: problems, at: Date.now()};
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
    if (b.suggest) { if (!paidOn('story')) return res.status(400).json({error: OFF_MSG});
      const fmt = formatOf(b.suggest.fmt), mine = x => formatOf(x.format || x.fmt) === fmt;
      const avoid = [...Object.values(st.drafts).filter(mine).map(x => x.title || x.topic), ...(st.suggestions || []).filter(mine).map(x => x.topic), ...(fmt === 'story' ? ['Mona Lisa theft', 'Night Watch', 'The Scream thefts', 'Starry Night', 'Girl with a Pearl Earring', 'Monet Water Lilies'] : [])];
      const got = await suggest(Math.min(20, +b.suggest.n || 10), String(b.suggest.notes || '').slice(0, 800), avoid, fmt);
      st.suggestions = [...got.map(x => ({...x, fmt, at: Date.now()})), ...(st.suggestions || [])].slice(0, 200); await writeJSON(PATH, st); return res.status(200).json({suggestions: st.suggestions}); }
    if (b.dropSuggestion) { st.suggestions = (st.suggestions || []).filter(x => x.topic !== b.dropSuggestion); await writeJSON(PATH, st); return res.status(200).json({suggestions: st.suggestions}); }
    if (b.remove) { delete st.drafts[String(b.remove)]; await writeJSON(PATH, st); return res.status(200).json({ok: true}); }
    if (b.save) { const s = b.save; if (!s.id || !st.drafts[s.id]) return res.status(404).json({error: 'not found'}); st.drafts[s.id] = {...st.drafts[s.id], ...s, at: Date.now()}; await writeJSON(PATH, st); return res.status(200).json({story: st.drafts[s.id]}); }
    if (req.method === 'POSTTEST') b.draft = {topic: String(req.query.draft), notes: ''};
    if (b.draft) {
      if (!paidOn('story')) return res.status(400).json({error: OFF_MSG});
      if (!process.env.ANTHROPIC_API_KEY) return res.status(400).json({error: 'ANTHROPIC_API_KEY is not set in Vercel.'});
      const fmt = formatOf(b.draft.fmt), topic = String(b.draft.topic || '').trim().slice(0, 300), notes = String(b.draft.notes || '').trim().slice(0, 1500); if (!topic) return res.status(400).json({error: 'Give the story a topic.'});
      if (FORMATS[fmt] && FORMATS[fmt].kind === 'oneword') { const story = await oneWord(topic, notes); const st2 = (await readJSON(PATH)) || st; st2.drafts = st2.drafts || {}; st2.drafts[story.id] = story;
        st2.suggestions = (st2.suggestions || []).filter(x => x.topic !== topic); await writeJSON(PATH, st2); return res.status(200).json({story}); }
      const {d, notesText} = await draftStory(topic, notes, fmt), id = (fmt === 'story' ? 'story-new-' : fmt + '-') + slug(d.title || topic) + '-' + Date.now().toString(36).slice(-4), used = new Set();
      let ver = {checks: [], fixes: []}; try { ver = await verify(d, notesText); } catch {}
      const fix = t => { let x = String(t || ''); for (const f of ver.fixes || []) if (f.old && x.includes(f.old)) x = x.replace(f.old, f.new); return x; };
      d.slides.forEach(s => { s.head = fix(s.head); s.line = fix(s.line); }); d.beats.forEach(b => { b.vo = fix(b.vo); }); d.caption = fix(d.caption);
      // pictures: one search per distinct query (same query = same picture), in order
      const cache = {}, usedPaths = new Set(); let n = 0; const pic = async q => { if (!q) return null; if (cache[q] !== undefined) return cache[q]; const k = `${id}-${n++}`;
        let im = await commonsPic(q, k, used); if (!im) im = await metPic(q, k); if (!im) im = await aicPic(q, k); cache[q] = im && !usedPaths.has(im.path) ? im : null; if (cache[q]) usedPaths.add(cache[q].path); return cache[q]; };
      const slides = []; for (const s of d.slides) { const image = ['caps', 'heart', 'end'].includes(s.type) ? null : await pic(s.image_query);
        const type = (!image && ['cover', 'face', 'photo', 'plate'].includes(s.type)) ? 'caps' : s.type;
        slides.push({type, head: s.head, line: s.line, label: s.label, bg: s.bg || undefined, key: s.type === 'end' ? 'FOLLOW' : undefined, image}); }
      const beats = []; for (const x of d.beats) { const image = x.kind === 'text' ? null : await pic(x.image_query);
        beats.push({kind: image ? x.kind : 'text', vo: x.vo, text: x.text, hook: x.hook || undefined, bg: x.bg || (image ? undefined : 'pink'), image}); }
      { const inReel = new Set(beats.map(b => b.image && b.image.path).filter(Boolean)), pool = slides.map(x => x.image).filter(im => im && !inReel.has(im.path));   // a carousel picture not yet in the reel, never a repeat
        beats.forEach((b, k) => { if (!b.image && k < beats.length - 1 && pool.length) { b.image = pool.shift(); b.kind = 'art'; delete b.bg; } }); }
      const story = {id, draft: true, format: fmt, topic, title: d.title, audience: d.audience, emotion: d.emotion, story: d.story, keyword: '',
        caption: d.caption.replace('Picture credits: added by the studio.', 'Picture credits: ' + [...new Set([...slides, ...beats].map(x => x.image).filter(Boolean).map(i => `${i.title}, ${i.artist}${i.date ? ', ' + i.date : ''} (Wikimedia Commons, ${i.licence})`))].join('; ') + '.'),
        pin: d.pin, slides, beats, sources: d.facts, checks: (ver.checks || []).map(c => ({claim: c.claim, source: c.url, url: c.url, status: c.status, note: c.note})), at: Date.now()};
      story.problems = rules(story); story.flags = story.problems.length ? ['Needs a hand: ' + story.problems.join(' ')] : [];
      const st2 = (await readJSON(PATH)) || st; st2.drafts = st2.drafts || {}; st2.drafts[id] = story; st2.suggestions = (st2.suggestions || []).filter(x => x.topic !== topic); await writeJSON(PATH, st2); return res.status(200).json({story});
    }
    return res.status(400).json({error: 'nothing to do'});
  } catch (e) { return res.status(500).json({error: String(e && e.message || e)}); }
}
