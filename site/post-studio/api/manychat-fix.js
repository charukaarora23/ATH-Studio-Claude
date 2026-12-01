// One-off, owner-approved (1 Dec 2026): replace the e-commerce template bot fields that point at another business,
// create the new tag scheme, remove the two template leftover tags. Fixed actions only, safe to re-run. Removed after use.
// GET /api/manychat-fix?run=cleanup-2026-12-01
const API = 'https://api.manychat.com/fb/page/';
async function post(path, body, key) {
  const r = await fetch(API + path, { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  return { path, body, ok: r.ok && j && j.status === 'success', status: r.status, message: j && (j.message || (j.details && JSON.stringify(j.details))) || undefined };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.query.run === 'cleanup-2026-12-01b') { const key = process.env.MANYCHAT_API_KEY; const steps = []; for (const [n, v] of [['SALE_NAME', 'No sale running'], ['SALE_DISCOUNT', '0'], ['SALE_IMAGE_URL', 'https://shop.artstoheartsproject.com']]) steps.push(await post('setBotFieldByName', { field_name: n, field_value: v }, key)); return res.status(200).json({ ran: new Date().toISOString(), steps }); }
  if (req.query.run !== 'cleanup-2026-12-01') return res.status(400).json({ error: 'fixed one-off action; pass the run id' });
  const key = process.env.MANYCHAT_API_KEY; if (!key) return res.status(200).json({ error: 'MANYCHAT_API_KEY not set' });
  const steps = [];
  const fields = [['STORE_URL', 'https://shop.artstoheartsproject.com'], ['LEAD_MAGNET_URL', 'https://artstoheartsproject.com/ath-newsletter/'], ['LEAD_MAGNET_NAME', 'The ATH newsletter'], ['SALE_NAME', ''], ['SALE_DISCOUNT', ''], ['SALE_IMAGE_URL', '']];
  for (const [n, v] of fields) {
    let s = await post('setBotFieldByName', { field_name: n, field_value: v }, key);
    if (!s.ok && v === '') s = { ...(await post('setBotFieldByName', { field_name: n, field_value: ' ' }, key)), note: 'empty refused, set to a space' };
    steps.push(s);
  }
  for (const t of ['interest:artist', 'interest:collector', 'interest:reader', 'interest:applicant', 'interest:buyer', 'email:captured']) steps.push(await post('createTag', { name: t }, key));
  for (const t of ['Lead Magnet - <<<LEAD MAGNET NAME>>>', 'Out Of Stock-<<PRODUCT NAME>>']) steps.push(await post('removeTagByName', { tag_name: t }, key));
  res.status(200).json({ ran: new Date().toISOString(), steps });
}
