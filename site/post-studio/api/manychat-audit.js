// Growth engine phase 3 (read only): what is set up in ManyChat today. Changes nothing in ManyChat.
// GET /api/manychat-audit -> { page, flows:[{ns,name,folder}], tags:[...], growthTools:[...], customFields:[...], botFields:[...], errors:{} }
const API = 'https://api.manychat.com/fb/page/';
async function mc(path, key) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(API + path, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' }, signal: ctl.signal });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.status !== 'success') return { error: r.status + (j && j.message ? ': ' + j.message : '') };
    return { data: j.data };
  } catch (e) { return { error: String(e.name || e) }; } finally { clearTimeout(t); }
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.MANYCHAT_API_KEY; if (!key) return res.status(200).json({ error: 'MANYCHAT_API_KEY not set' });
  const names = ['getInfo', 'getFlows', 'getTags', 'getGrowthTools', 'getCustomFields', 'getBotFields'];
  const out = await Promise.all(names.map(n => mc(n, key)));
  const by = Object.fromEntries(names.map((n, i) => [n, out[i]]));
  const errors = Object.fromEntries(names.filter(n => by[n].error).map(n => [n, by[n].error]));
  const info = by.getInfo.data || {};
  const fl = by.getFlows.data || {};
  const folders = Object.fromEntries((fl.folders || []).map(f => [f.id, f.name]));
  res.status(200).json({
    checked: new Date().toISOString(),
    page: { name: info.name, pro: info.is_pro, timezone: info.timezone, category: info.category },
    flows: (fl.flows || []).map(f => ({ ns: f.ns, name: f.name, folder: folders[f.folder_id] || null })),
    folders: (fl.folders || []).map(f => f.name),
    tags: (by.getTags.data || []).map(t => t.name),
    growthTools: (by.getGrowthTools.data || []).map(g => ({ id: g.id, name: g.name, type: g.type, status: g.status })),
    customFields: (by.getCustomFields.data || []).map(f => ({ name: f.name, type: f.type })),
    botFields: (by.getBotFields.data || []).map(f => ({ name: f.name, type: f.type, value: f.type === 'text' && String(f.value || '').length < 200 ? f.value : undefined })),
    errors,
  });
}
