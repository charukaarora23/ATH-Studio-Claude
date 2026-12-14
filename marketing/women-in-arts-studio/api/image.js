// Passes a photo from womeninartsnetwork.com to the studio, with the CORS header the browser needs.
// GET /api/image?url=https://womeninartsnetwork.com/wp-content/uploads/...
// Only the site's own uploads are served.
const MAX_BYTES = 6 * 1024 * 1024;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    const url = new URL(req.url, 'https://x.invalid').searchParams.get('url') || '';
    if (!/^https:\/\/womeninartsnetwork\.com\/wp-content\/uploads\/[^\s]+\.(jpe?g|png|webp|gif)$/i.test(url)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Only photos from womeninartsnetwork.com can be loaded.' }));
    }
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (WIAN studio image tool)' } });
    if (!r.ok) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Photo not found (' + r.status + ').' }));
    }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) {
      res.statusCode = 413;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Photo is too large.' }));
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(buf);
  } catch (e) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: String(e.message || e) }));
  }
};
