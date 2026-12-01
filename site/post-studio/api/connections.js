// Growth engine, phase 1: which outside services the studio can reach with the keys saved in Vercel.
// GET /api/connections -> { flodesk:{ok, ...}, manychat:{...}, meta:{...}, ga4:{...}, anthropic:{...} }
// Never returns a key or any personal data: only ok / why / a name or a count.
import { googleToken, GA_SCOPE, gaIds } from './_google.js';
const UA = 'ath-post-studio (growth engine)';

async function get(url, headers) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: ctl.signal });
    let body = null; try { body = await r.json(); } catch (e) { /* not json */ }
    return { status: r.status, body };
  } catch (e) { return { status: 0, body: null, error: String(e && e.name || e) }; }
  finally { clearTimeout(t); }
}

async function flodesk() {
  const k = process.env.FLODESK_API_KEY; if (!k) return { ok: false, why: 'FLODESK_API_KEY not set' };
  const r = await get('https://api.flodesk.com/v1/segments?per_page=1', { Authorization: 'Basic ' + Buffer.from(k + ':').toString('base64') });
  if (r.status !== 200) return { ok: false, why: 'Flodesk answered ' + (r.status || r.error) };
  const m = r.body && r.body.meta; return { ok: true, segments: m ? (m.total_items ?? m.total ?? null) : null };
}

async function manychat() {
  const k = process.env.MANYCHAT_API_KEY; if (!k) return { ok: false, why: 'MANYCHAT_API_KEY not set' };
  const r = await get('https://api.manychat.com/fb/page/getInfo', { Authorization: 'Bearer ' + k });
  if (r.status !== 200 || !r.body || r.body.status !== 'success') return { ok: false, why: 'ManyChat answered ' + (r.status || r.error) };
  const d = r.body.data || {}; return { ok: true, page: d.name || null, pro: d.is_pro ?? null };
}

async function meta() {
  const k = process.env.META_SYSTEM_TOKEN; if (!k) return { ok: false, why: 'META_SYSTEM_TOKEN not set yet' };
  const r = await get('https://graph.facebook.com/v21.0/me/accounts?fields=name,instagram_business_account{username}&limit=100', { Authorization: 'Bearer ' + k });
  if (r.status !== 200) return { ok: false, why: 'Meta answered ' + (r.status || r.error) + (r.body && r.body.error ? ': ' + r.body.error.message : '') };
  const ig = (r.body.data || []).map(p => p.instagram_business_account && p.instagram_business_account.username).filter(Boolean);
  return { ok: true, pages: (r.body.data || []).length, instagram: ig };
}

async function ga4() {
  const ids = gaIds(); if (!ids.length) return { ok: false, why: 'GA4_PROPERTY_IDS not set yet' };
  let tok; try { tok = await googleToken(GA_SCOPE); } catch (e) { return { ok: false, why: String(e.message || e) }; }
  const H = { Authorization: 'Bearer ' + tok };
  const props = await Promise.all(ids.map(async id => {
    const a = await get('https://analyticsadmin.googleapis.com/v1beta/properties/' + id, H);
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
    let users = null, why = '';
    try {
      const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + id + ':runReport', { method: 'POST', signal: ctl.signal, headers: { ...H, 'Content-Type': 'application/json' },
        body: JSON.stringify({ dateRanges: [{ startDate: '28daysAgo', endDate: 'yesterday' }], metrics: [{ name: 'activeUsers' }, { name: 'sessions' }] }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { const v = (j.rows && j.rows[0] && j.rows[0].metricValues) || []; users = { activeUsers28d: Number(v[0] && v[0].value || 0), sessions28d: Number(v[1] && v[1].value || 0) }; }
      else why = 'Data API ' + r.status + (j.error ? ': ' + j.error.message : '');
    } catch (e) { why = String(e.name || e); } finally { clearTimeout(t); }
    return { id, name: a.status === 200 && a.body ? a.body.displayName : null, ok: !!users, ...(users || {}), ...(why ? { why } : {}), ...(a.status !== 200 ? { admin: 'Admin API ' + a.status + (a.body && a.body.error ? ': ' + a.body.error.message : '') } : {}) };
  }));
  return { ok: props.every(p => p.ok), properties: props };
}

async function anthropic() {
  const k = process.env.ANTHROPIC_API_KEY; if (!k) return { ok: false, why: 'ANTHROPIC_API_KEY not set yet' };
  const r = await get('https://api.anthropic.com/v1/models?limit=1', { 'x-api-key': k, 'anthropic-version': '2023-06-01' });
  return r.status === 200 ? { ok: true } : { ok: false, why: 'Anthropic answered ' + (r.status || r.error) };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const [a, b, c, d, e] = await Promise.all([flodesk(), manychat(), meta(), ga4(), anthropic()]);
  res.status(200).json({ checked: new Date().toISOString(), flodesk: a, manychat: b, meta: c, ga4: d, anthropic: e });
}
