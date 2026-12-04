// The ATH signature voice (ElevenLabs) for reel voiceovers.
// GET  /api/voice                    -> {ok, voice}            the chosen signature voice + settings (studio/voice.json)
// GET  /api/voice?shortlist=1        -> {voices:[...]}          warm British female narrators to listen to (free previews)
// POST /api/voice {say, voice?, prev?, next?} -> {url, cached}  one voiceover line as MP3, cached in Blob (voice/<hash>.mp3)
// POST /api/voice {choose:{voice_id, public_owner_id?, name, preview_url}, pin} -> {voice}   owner sets the signature voice
// POST /api/voice {settings:{stability, similarity, style, speed}, pin} -> {voice}
// Key: ELEVENLABS_API_KEY (Vercel env, Production). Never in chat or the sheet.
import { put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { readJSON, writeJSON, blobUrl } from './_store.js';

const EL = 'https://api.elevenlabs.io/v1';
const PATH = 'studio/voice.json';
const MODEL = 'eleven_multilingual_v2';            // the most natural long-form narration model
const DEF = {stability: .38, similarity: .8, style: .32, speed: .97};   // warm and lively (Dec 2: the owner found the steadier settings robotic)

const key = () => process.env.ELEVENLABS_API_KEY || '';
const hdr = () => ({'xi-api-key': key(), 'Content-Type': 'application/json'});
async function el(path, opt = {}){
  const r = await fetch(EL + path, {...opt, headers: {...hdr(), ...(opt.headers || {})}});
  if (!r.ok) { const t = await r.text().catch(() => ''); throw new Error(`ElevenLabs ${r.status}: ${t.slice(0, 300)}`); }
  return r;
}
const owner = pin => process.env.OWNER_PIN && String(pin || '') === String(process.env.OWNER_PIN);

async function shortlist(){
  const out = [], seen = new Set();
  const add = v => { if (!v.voice_id || seen.has(v.voice_id)) return; seen.add(v.voice_id); out.push(v); };
  // 1) the public voice library: British, female, made for storytelling, most used first
  for (const q of ['use_cases=narrative_story', 'use_cases=conversational', 'descriptives=calm']) {
    try { const j = await (await el(`/shared-voices?page_size=40&gender=female&language=en&accent=british&sort=usage_character_count_1y&${q}`)).json();
      (j.voices || []).forEach(v => add({voice_id: v.voice_id, public_owner_id: v.public_owner_id, name: v.name, preview_url: v.preview_url,
        about: [v.age, v.descriptive, v.use_case].filter(Boolean).join(' · ').replace(/_/g, ' '), description: (v.description || '').slice(0, 220),
        used: v.usage_character_count_1y || 0, library: 'public'})); } catch (e) { if (!out.length && /401|403/.test(e.message)) throw e; }
  }
  // 2) voices already in the account (premade British women such as Alice and Lily)
  try { const j = await (await el('/voices')).json();
    (j.voices || []).filter(v => /british|english|uk/i.test((v.labels || {}).accent || '') && /female|woman/i.test((v.labels || {}).gender || ''))
      .forEach(v => add({voice_id: v.voice_id, name: v.name, preview_url: v.preview_url, about: [(v.labels || {}).age, (v.labels || {}).description, (v.labels || {}).use_case].filter(Boolean).join(' · ').replace(/_/g, ' '),
        description: (v.description || '').slice(0, 220), used: 0, library: 'account'})); } catch {}
  // warm + storytelling first; then the most used
  const txt = v => v.about + ' ' + v.description + ' ' + v.name;
  const score = v => (/warm|soft|calm|gentle|soothing|velvet|storytell|narrat/i.test(txt(v)) ? 1e13 : 0) - (/enthusias|upbeat|energetic|casual|children|bright|corporate|customer/i.test(txt(v)) ? 2e13 : 0) + (v.used || 0);
  out.sort((a, b) => score(b) - score(a));
  // voices already in the account work on every plan (library voices need a paid ElevenLabs plan): list them first
  const mine = out.filter(v => v.library === 'account'), lib = out.filter(v => v.library !== 'account');
  return [...mine.map(v => ({...v, about: (v.about ? v.about + ' · ' : '') + 'works on the free plan'})), ...lib.slice(0, 12).map((v, i) => ({...v, pick: i < 3}))];
}

export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');
  try {
    const cfg = (await readJSON(PATH).catch(() => null)) || {};
    if (req.method === 'GET' && !req.query.narrtest) {
      // owner shortcut: ?choose=<account voice id>&name=&pin= (voices already in the ElevenLabs account, e.g. the free-plan Alice/Lily)
      if (req.query.choose) { if (!owner(req.query.pin)) return res.status(403).json({error: 'owner PIN'});
        cfg.voice = {voice_id: String(req.query.choose), name: String(req.query.name || 'voice').slice(0, 80), preview_url: '', at: Date.now()}; await writeJSON(PATH, cfg); return res.status(200).json({voice: cfg.voice}); }
      // ?test=1: speak one short line with the chosen voice (checks the key, the voice and the storage end to end)
      if (req.query.test) { const vid = (cfg.voice || {}).voice_id; if (!vid) return res.status(200).json({error: 'novoice'});
        try { const r = await el(`/text-to-speech/${encodeURIComponent(vid)}?output_format=mp3_44100_128`, {method: 'POST', headers: {Accept: 'audio/mpeg'}, body: JSON.stringify({text: 'Hello from Arts to Hearts.', model_id: MODEL})});
          const buf = Buffer.from(await r.arrayBuffer()); const saved = await put('voice/test.mp3', buf, {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'audio/mpeg'});
          const h = await fetch(saved.url, {method: 'HEAD'}); return res.status(200).json({ok: true, bytes: buf.length, url: saved.url, head: h.status, cors: h.headers.get('access-control-allow-origin')}); }
        catch (e) { return res.status(200).json({error: String(e.message || e)}); } }
      // ?sfx=bed|whoosh|hit: a music bed and transition sounds for the reels (ElevenLabs sound generation), made once and kept
      if (req.query.sfx) { const SFX = {
          bed: {text: 'Soft cinematic underscore, slow mysterious piano notes over warm low strings, gentle and elegant, no drums, seamless loop', duration_seconds: 22, loop: true},
          whoosh: {text: 'Very soft short cinematic whoosh transition, airy, subtle', duration_seconds: 1},
          // one-word reels: music that fits the painter, never the story bed (owner, Dec 4 2026)
          impressionist: {text: 'Gentle solo piano in the style of Debussy and Satie, dreamy, slow, light and airy, French impressionist, soft sustain, no drums, seamless loop', duration_seconds: 30, loop: true, v: 2},
          postimp: {text: 'Warm slow solo cello with soft piano, tender and emotional, late nineteenth century romantic, gentle, no drums, seamless loop', duration_seconds: 30, loop: true, v: 2},
          japan: {text: 'Calm traditional Japanese koto with soft shakuhachi flute, sparse, peaceful, slow, gentle, no drums, seamless loop', duration_seconds: 30, loop: true, v: 2},
          gallery: {text: 'Soft calm ambient piano, slow and spacious, quiet museum mood, gentle, no drums, seamless loop', duration_seconds: 30, loop: true, v: 2},
          hit: {text: 'Soft low cinematic boom with a gentle tail, subtle', duration_seconds: 2}};
        const n = String(req.query.sfx), spec = SFX[n]; if (!spec) return res.status(400).json({error: 'unknown sound'});
        const {v: ver = 1, ...spec0} = spec, path = `sfx/${n}-v${ver}.mp3`, u = blobUrl(path);
        if (u) { const r = await fetch(u, {method: 'HEAD'}).catch(() => null); if (r && r.ok) return res.status(200).json({url: u, cached: true}); }
        if (!key()) return res.status(200).json({error: 'nokey'});
        let r; try { r = await el('/sound-generation', {method: 'POST', headers: {Accept: 'audio/mpeg'}, body: JSON.stringify({...spec0, prompt_influence: .5})}); }
        catch (e) { if (!spec0.loop) throw e; const {loop, ...rest} = spec0; r = await el('/sound-generation', {method: 'POST', headers: {Accept: 'audio/mpeg'}, body: JSON.stringify({...rest, prompt_influence: .5})}); }
        const buf = Buffer.from(await r.arrayBuffer()); const saved = await put(path, buf, {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'audio/mpeg', cacheControlMaxAge: 31536000});
        return res.status(200).json({url: saved.url, cached: false}); }
      if (req.query.shortlist) { if (!key()) return res.status(200).json({error: 'nokey', voices: []}); return res.status(200).json({voices: await shortlist(), voice: cfg.voice || null}); }
      return res.status(200).json({ok: !!key(), voice: cfg.voice || null, settings: {...DEF, ...(cfg.settings || {})}, model: MODEL});
    }
    if (req.method !== 'POST' && !req.query.narrtest) { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({error: 'method not allowed'}); }
    const b = req.method === 'GET' && req.query.narrtest ? {narrate: req.query.lines ? JSON.parse(String(req.query.lines)) : ['In 1911, someone walked out of the Louvre with the Mona Lisa.', 'For more than a day, nobody even noticed.'], speed: req.query.speed} : (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));

    if (b.choose || b.settings) {
      if (!owner(b.pin)) return res.status(403).json({error: 'Only the owner can change the signature voice (PIN).'});
      if (b.choose) { const c = b.choose; let id = c.voice_id;
        // a public library voice must be added to the account before it can speak
        if (c.public_owner_id) { try { const j = await (await el(`/voices/add/${encodeURIComponent(c.public_owner_id)}/${encodeURIComponent(c.voice_id)}`, {method: 'POST', body: JSON.stringify({new_name: 'ATH · ' + String(c.name || 'voice').slice(0, 40)})})).json(); id = j.voice_id || id; }
          catch (e) { if (!/already|exist|voices_write|missing_permissions/i.test(e.message)) throw e; } }   // without Voices: Write the library voice is still saved; speaking it is tried directly
        cfg.voice = {voice_id: id, name: String(c.name || '').slice(0, 80), preview_url: c.preview_url || '', at: Date.now()}; }
      if (b.settings) { const s = b.settings, n = (v, lo, hi, d) => Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d;
        cfg.settings = {stability: n(s.stability, 0, 1, DEF.stability), similarity: n(s.similarity, 0, 1, DEF.similarity), style: n(s.style, 0, 1, DEF.style), speed: n(s.speed, .7, 1.2, DEF.speed)}; }
      await writeJSON(PATH, cfg); return res.status(200).json({voice: cfg.voice, settings: {...DEF, ...(cfg.settings || {})}});
    }

    // a whole narration in ONE take (natural flow, no robotic restarts between beats), with the time of every word,
    // so beats are cut on the voice and subtitles land on the words. {narrate: [line per beat]} -> {url, lines:[{start,end}], words:[{w,s,e}]}
    if (Array.isArray(b.narrate)) {
      if (!key()) return res.status(400).json({error: 'nokey', message: 'Add ELEVENLABS_API_KEY in Vercel (Production) to use the voice.'});
      const lines = b.narrate.map(x => String(x || '').replace(/\s+/g, ' ').trim()).slice(0, 40), text = lines.filter(Boolean).join(' ');
      if (!text) return res.status(400).json({error: 'empty'}); if (text.length > 2400) return res.status(400).json({error: 'too long', message: 'Keep the narration under about 2,400 letters (a minute).'});
      const vid = String(b.voice || (cfg.voice || {}).voice_id || ''); if (!vid) return res.status(400).json({error: 'novoice', message: 'Choose the signature voice first (Formats → The ATH voice).'});
      const st0 = {...DEF, ...(cfg.settings || {})}, st = {...st0, speed: Math.min(1.2, Math.max(.7, st0.speed * (Number(b.speed) || 1)))}, h = createHash('sha1').update(JSON.stringify(['n1', lines, vid, MODEL, st])).digest('hex').slice(0, 24);
      const jpath = `voice/n-${h}.json`, ju = blobUrl(jpath);
      if (ju) { const r = await fetch(ju, {cache: 'no-store'}).catch(() => null); if (r && r.ok) return res.status(200).json({...(await r.json()), cached: true}); }
      const r = await el(`/text-to-speech/${encodeURIComponent(vid)}/with-timestamps?output_format=mp3_44100_128`, {method: 'POST',
        body: JSON.stringify({text, model_id: MODEL, voice_settings: {stability: st.stability, similarity_boost: st.similarity, style: st.style, use_speaker_boost: true, speed: st.speed}})});
      const j = await r.json(), al = j.alignment || j.normalized_alignment || {}, ch = al.characters || [], cs = al.character_start_times_seconds || [], ce = al.character_end_times_seconds || [];
      // words with times
      const words = []; let w = '', ws = 0, we = 0;
      ch.forEach((c, i) => { if (/\s/.test(c)) { if (w) words.push({w, s: ws, e: we}); w = ''; } else { if (!w) ws = cs[i]; w += c; we = ce[i]; } }); if (w) words.push({w, s: ws, e: we});
      // each beat's line -> its first and last word
      let k = 0; const out = lines.map(line => { const n = line ? line.split(' ').length : 0; if (!n) return {start: null, end: null, from: k, to: k};
        const a = words[k], z = words[Math.min(words.length - 1, k + n - 1)]; const o = {start: a ? a.s : 0, end: z ? z.e : 0, from: k, to: k + n}; k += n; return o; });
      const audio = Buffer.from(j.audio_base64 || '', 'base64'); if (audio.length < 500) return res.status(502).json({error: 'empty audio', message: 'ElevenLabs sent back no sound.'});
      const mp = await put(`voice/n-${h}.mp3`, audio, {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'audio/mpeg', cacheControlMaxAge: 31536000});
      const data = {url: mp.url, lines: out, words}; await put(jpath, JSON.stringify(data), {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 31536000});
      return res.status(200).json({...data, cached: false});
    }
    if (b.say) {
      if (!key()) return res.status(400).json({error: 'nokey', message: 'Add ELEVENLABS_API_KEY in Vercel (Production) to use the voice.'});
      const text = String(b.say).replace(/\s+/g, ' ').trim().slice(0, 900); if (!text) return res.status(400).json({error: 'empty'});
      const vid = String(b.voice || (cfg.voice || {}).voice_id || ''); if (!vid) return res.status(400).json({error: 'novoice', message: 'Choose the signature voice first (Formats → Voice).'});
      const st0 = {...DEF, ...(cfg.settings || {})}, st = {...st0, speed: Math.min(1.2, Math.max(.7, st0.speed * (Number(b.speed) || 1)))}, prev = String(b.prev || '').slice(-400), next = String(b.next || '').slice(0, 400);
      const h = createHash('sha1').update(JSON.stringify([text, vid, MODEL, st, prev, next])).digest('hex').slice(0, 24), path = `voice/${h}.mp3`, url = blobUrl(path);
      // already made? (a plain CDN request, not a store operation)
      if (url) { const r = await fetch(url, {method: 'HEAD'}).catch(() => null); if (r && r.ok) return res.status(200).json({url, cached: true}); }
      const r = await el(`/text-to-speech/${encodeURIComponent(vid)}?output_format=mp3_44100_128`, {method: 'POST', headers: {Accept: 'audio/mpeg'},
        body: JSON.stringify({text, model_id: MODEL, previous_text: prev || undefined, next_text: next || undefined,
          voice_settings: {stability: st.stability, similarity_boost: st.similarity, style: st.style, use_speaker_boost: true, speed: st.speed}})});
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 500) return res.status(502).json({error: 'empty audio', message: 'ElevenLabs sent back no sound.'});
      const saved = await put(path, buf, {access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'audio/mpeg', cacheControlMaxAge: 31536000});
      return res.status(200).json({url: saved.url, cached: false});
    }
    return res.status(400).json({error: 'nothing to do'});
  } catch (e) { return res.status(500).json({error: String(e && e.message || e)}); }
}
