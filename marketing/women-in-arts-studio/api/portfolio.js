// Reads an artist's profile on womeninartsnetwork.com and returns what the portfolio template needs.
// GET /api/portfolio?url=https://womeninartsnetwork.com/profile/artist/<slug>/
// Returns JSON: name, sub, handle, website, bio, quote, cover, artworks[{title,caption,image}]
// Photos come back as data: URLs so the studio can draw them without cross-origin problems.
const UA = { 'User-Agent': 'Mozilla/5.0 (WIAN studio portfolio tool)' };
const MAX_IMG_BYTES = 2.5 * 1024 * 1024;
const MAX_IMAGES = 8;

function decode(s) {
  return s
    .replace(/&#8217;|&rsquo;/g, '’').replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“').replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

function textLines(html) {
  let h = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<noscript[\s\S]*?<\/noscript>/gi, '');
  const main = h.match(/<main[\s\S]*?<\/main>/i);
  if (main) h = main[0];
  h = h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|section|article|tr|dt|dd|span|a|label|button)>/gi, '\n');
  h = h.replace(/<[^>]+>/g, '');
  return decode(h).split('\n').map(l => l.trim()).filter(Boolean);
}

function between(lines, start, stop) {
  const i = lines.indexOf(start);
  if (i < 0) return [];
  const out = [];
  for (const l of lines.slice(i + 1)) { if (l === stop) break; out.push(l); }
  return out;
}

function sizeOf(text) {
  const m = text.match(/(\d+(?:\.\d+)?\s*[x×]\s*\d+(?:\.\d+)?\s*(?:in|inches|inch|''|"|cm)?)/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

function portfolioWorks(lines) {
  const idx = lines.lastIndexOf('Portfolio');
  if (idx < 0) return [];
  const end = lines.indexOf('Add Series', idx + 1);
  const block = lines.slice(idx + 1, end < 0 ? lines.length : end);
  const works = [];
  for (let i = 0; i < block.length;) {
    const title = block[i];
    if (i + 1 < block.length && block[i + 1].length > 40 && title.length <= 60) {
      works.push({ title, caption: sizeOf(block[i + 1]) });
      i += 2;
    } else i++;
  }
  return works;
}

function galleryImages(html) {
  const seen = new Map();
  for (const m of html.matchAll(/https:\/\/womeninartsnetwork\.com\/wp-content\/uploads\/listing-uploads\/[^"\s')]+\.(?:jpe?g|png)/gi)) {
    const u = m[0];
    const low = u.toLowerCase();
    if (['/logo/', 'headshot', 'screenshot', '-150x150', '-225x300'].some(x => low.includes(x))) continue;
    const base = u.split('/').pop().toLowerCase().replace(/-\d+x\d+(?=\.\w+$)/, '');
    if (!seen.has(base)) seen.set(base, u);
  }
  return [...seen.values()];
}

async function toDataUrl(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > MAX_IMG_BYTES) return null;
  const type = (r.headers.get('content-type') || 'image/jpeg').split(';')[0];
  return `data:${type};base64,${buf.toString('base64')}`;
}

async function build(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error('Profile page not found (' + r.status + ')');
  const html = await r.text();
  const lines = textLines(html);
  const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleM ? decode(titleM[1]).trim() : '';
  const slug = url.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop();
  const name = title.split(' - ')[0].trim() || slug.replace(/-/g, ' ');

  let quote = '', sub = 'Artist';
  const vi = lines.indexOf('Verified listing');
  const NAV = ['About', 'Portfolio', 'Reviews', 'Connect', 'Share', 'Quote', 'Details'];
  if (vi >= 0) {
    if (NAV.includes(lines[vi + 2])) {
      // no tagline on this profile: the line after the name is the location
      if (lines[vi + 1] && !NAV.includes(lines[vi + 1])) sub = 'Artist · ' + lines[vi + 1];
    } else {
      quote = lines[vi + 1] && !NAV.includes(lines[vi + 1]) ? lines[vi + 1] : '';
      if (lines[vi + 2] && !NAV.includes(lines[vi + 2])) sub = 'Artist · ' + lines[vi + 2];
    }
  }

  let handle = '';
  const ig = html.match(/instagram\.com\/([A-Za-z0-9._]+)/i) || html.match(/href="https?:\/\/@([A-Za-z0-9._]+)"/i);
  if (ig) handle = '@' + ig[1].replace(/^\.+|\.+$/g, '');

  let website = '';
  const wl = html.match(/href="(https?:\/\/[^"]+)"[^>]*>\s*Website/i);
  if (wl) website = decode(wl[1]);
  if (!website) {
    for (const m of html.matchAll(/href="(https?:\/\/[^"]+)"/gi)) {
      const w = m[1];
      if (!/@|womeninartsnetwork|share|facebook|instagram|twitter|x\.com|pinterest|linkedin|tumblr|reddit|whatsapp|telegram|vk\.com|mailto|google|wp-json|cdn|tr\?/i.test(w)) { website = decode(w); break; }
    }
  }

  let bioLines = between(lines, 'Artist Bio', 'Artist Statement');
  if (!bioLines.length) bioLines = between(lines, 'Artist Bio', 'Find Me');
  const words = bioLines.join(' ').split(/\s+/).filter(Boolean);
  const bio = words.slice(0, 60).join(' ') + (words.length > 60 ? '…' : '');

  const works = portfolioWorks(lines);
  const images = galleryImages(html).slice(0, MAX_IMAGES);
  const notes = [];
  const datas = [];
  for (const u of images) datas.push(await toDataUrl(u));

  const cover = datas.find(Boolean) || null;
  const artworks = [];
  if (works.length) {
    works.slice(0, 4).forEach((w, i) => artworks.push({ title: w.title, caption: w.caption, image: datas[i] || null }));
  } else {
    notes.push('No Portfolio section on the profile: artworks are the gallery photos. Titles and sizes need adding.');
    datas.filter(Boolean).slice(0, 4).forEach(d => artworks.push({ title: '', caption: '', image: d }));
  }
  if (!handle) notes.push('No Instagram handle on the profile.');
  if (!bio) notes.push('No artist bio found on the profile.');

  return { name, sub, handle, website, bio, quote, cover, artworks, notes };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    const url = new URL(req.url, 'https://x.invalid').searchParams.get('url') || '';
    if (!/^https:\/\/womeninartsnetwork\.com\/profile\/artist\/[^\s]+$/i.test(url)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Paste a profile link from womeninartsnetwork.com/profile/artist/…' }));
    }
    const data = await build(url);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.end(JSON.stringify(data));
  } catch (e) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: String(e.message || e) }));
  }
};
