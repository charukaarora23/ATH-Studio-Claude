/* ATH Post Studio · GROWTH: the growth engine in one place.
   Plan (weekly planner: goals, mix, volume, post ideas; owner approves) · Review (review.js) · Pages (the page network) ·
   Formats (the format library: references studied and rebuilt in the ATH brand) · ManyChat (keywords, messages, funnel, problems).
   Servers: api/growth.js (pages, formats, plan), api/review.js, api/manychat.js. Shared helpers come from review.js (rvEsc, rvN, rvPin…). */

const GR = {sub: 'plan', pages: null, formats: null, plan: null, week: '', mc: null, links: null, busy: '', open: '', test: null};
const G_SUBS = [['plan', 'Plan'], ['review', 'Review'], ['pages', 'Pages'], ['formats', 'Format library'], ['manychat', 'ManyChat']];
const G_TOPICS = ['opencall', 'book', 'read', 'fund', 'newsletter'];
const G_TOPIC_NAME = {opencall: 'Open call', book: 'Book or magazine', read: 'Article or interview', fund: 'Creative Fund', newsletter: 'Newsletter'};
const G_TAB_SEG = {'Open calls': 'calls', 'Artist interviews': 'interviews', 'ATH Editorial': 'editorial', 'The Heart List': 'heartlist', 'Books': 'books', 'Creative Fund': 'fund', 'Artist tools': 'tools'};
const gEsc = s => rvEsc(s);
async function gApi(url, body){
  const r = await fetch(url, body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {cache: 'no-store'});
  const j = await r.json().catch(() => ({error: 'The server did not answer.'})); if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong.'); return j;
}
function gSay(t){ const e = $('gStatus'); if (e) e.textContent = t || ''; }

// ---------- shell ----------
function growthRender(){
  try { const s = localStorage.getItem('athGrowthSub'); if (s && G_SUBS.some(x => x[0] === s)) GR.sub = s; } catch {}
  const nav = $('gnav'); nav.innerHTML = G_SUBS.map(([k, t]) => `<button data-gsub="${k}" aria-current="${GR.sub === k ? 'page' : 'false'}">${t}</button>`).join('') + '<span class="g-status" id="gStatus" role="status"></span>';
  nav.querySelectorAll('[data-gsub]').forEach(b => b.onclick = () => { GR.sub = b.dataset.gsub; GR.open = ''; try { localStorage.setItem('athGrowthSub', GR.sub); } catch {} growthRender(); window.scrollTo({top: 0}); });
  ['gplan', 'review', 'gpages', 'gformats', 'gmc'].forEach(id => { const el = $(id); if (el) el.hidden = id !== {plan: 'gplan', review: 'review', pages: 'gpages', formats: 'gformats', manychat: 'gmc'}[GR.sub]; });
  if (GR.sub === 'review') return reviewRender();
  if (GR.sub === 'pages') return gPages();
  if (GR.sub === 'formats') return gFormats();
  if (GR.sub === 'manychat') return gMc();
  return gPlan();
}
const gPanel = (inner) => `<div class="rv-scrim" data-gclose="1"></div><aside class="rv-panel" role="dialog"><button class="rv-x" data-gclose="1" aria-label="Close">×</button>${inner}</aside>`;
function gWireClose(el, redraw){ el.querySelectorAll('[data-gclose]').forEach(b => b.onclick = () => { GR.open = ''; redraw(); }); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && GR.open && document.body.dataset.seg === 'growth' && GR.sub !== 'review') { GR.open = ''; growthRender(); } });

// =====================================================================  PAGES
async function gPages(force){
  const el = $('gpages');
  if (!GR.pages || force) { el.innerHTML = '<div class="rv-wrap"><p class="rv-muted">Loading the pages…</p></div>';
    try { GR.pages = await gApi('/api/growth?part=pages'); if (!GR.pages.pages.length) { gSay('Reading every page from Instagram (about a minute)…'); GR.pages = await gApi('/api/growth', {part: 'pages', action: 'sync'}); gSay(''); } }
    catch (e) { el.innerHTML = `<div class="rv-wrap"><p class="rv-err">${gEsc(e.message)}</p></div>`; return; } }
  const d = GR.pages, ps = d.pages, sum = k => ps.reduce((t, p) => t + ((p.n28 || {})[k] || 0), 0);
  const ch = (c, p) => c == null || !p ? '' : `<em class="${c >= p ? 'rv-upt' : 'rv-downt'}">${c >= p ? '+' : ''}${Math.round((c - p) / p * 100)}%</em>`;
  const link = s => s === 'ok' ? '<span class="g-ok">opens</span>' : s === 'broken' ? '<span class="g-bad">broken</span>' : s ? '<span class="rv-muted">not checked</span>' : '<span class="rv-muted">no link</span>';
  el.innerHTML = `<div class="rv-wrap"><div class="rv-head"><div><h1>Pages</h1><p class="rv-muted">Every Instagram page in the network: who it is for, how it is doing, and when it works best. The planner uses this to put each post on the right page.</p></div>
    <div class="rv-ctl"><button class="rv-btn" id="gpSync"${GR.busy ? ' disabled' : ''}>${GR.busy === 'pages' ? 'Reading…' : 'Refresh from Instagram'}</button><span class="rv-muted rv-small">Updated ${rvAgo(d.at)} · refreshes daily</span></div></div>
  <section class="rv-sec"><div class="rv-stats"><div class="rv-stat"><span>Pages connected</span><b>${ps.length}</b>${d.missing.length ? `<em>${d.missing.length} not connected</em>` : ''}</div>
    <div class="rv-stat"><span>Followers</span><b>${rvN(ps.reduce((t, p) => t + (p.followers || 0), 0))}</b></div><div class="rv-stat"><span>Reach, last 28 days</span><b>${rvN(sum('reach'))}</b></div>
    <div class="rv-stat"><span>Accounts engaged</span><b>${rvN(sum('accounts_engaged'))}</b></div><div class="rv-stat"><span>New followers</span><b>${rvN(sum('newFollowers'))}</b></div><div class="rv-stat"><span>Website taps</span><b>${rvN(sum('website_clicks'))}</b></div></div>
    ${d.missing.length ? `<p class="rv-note rv-small" style="margin-top:12px">Not connected yet: ${d.missing.map(u => '@' + gEsc(u)).join(', ')}. In Meta Business Settings → System users → ATHGrowthBot → Assign assets, add these Instagram accounts (and their Facebook pages) with insights access.</p>` : ''}</section>
  <section class="rv-sec"><div class="g-table"><table><thead><tr><th>Page</th><th>Purpose</th><th class="n">Followers</th><th class="n">Reach 28 d</th><th class="n">New followers</th><th class="n">Posts 30 d</th><th class="n">Median post reach</th><th>Best time</th><th>Link</th></tr></thead><tbody>
    ${ps.map(p => `<tr data-gpage="${p.username}"><td><div class="g-pg">${p.pic ? `<img src="${gEsc(p.pic)}" alt="" referrerpolicy="no-referrer">` : '<span></span>'}<div><b>${gEsc(p.name)}</b><a href="https://instagram.com/${gEsc(p.username)}" target="_blank" rel="noopener">@${gEsc(p.username)}</a></div></div></td>
      <td class="g-pur">${p.purpose ? gEsc(p.purpose) : '<span class="rv-muted">Not set</span>'}</td><td class="n">${rvN(p.followers)}</td><td class="n">${rvN((p.n28 || {}).reach)} ${ch((p.n28 || {}).reach, (p.prev28 || {}).reach)}</td>
      <td class="n">${rvN((p.n28 || {}).newFollowers)}</td><td class="n">${p.posts30 ?? '–'}</td><td class="n">${rvN(p.medianReach == null ? null : Math.round(p.medianReach))}</td><td>${(p.bestTimes || [])[0] ? gEsc(p.bestTimes[0].day + ' ' + String(p.bestTimes[0].from).padStart(2, '0') + ':00') : '–'}</td><td>${link(p.link)}</td></tr>`).join('')}</tbody></table></div>
    <p class="rv-muted rv-small">Click a page for its audience, top posts and details. Posts, mix and best times come from the Review's 3 months of posts; best times are in Pakistan time.</p></section></div>${GR.open ? gPagePanel(ps.find(p => p.username === GR.open)) : ''}`;
  $('gpSync').onclick = async () => { GR.busy = 'pages'; gPages(); gSay('Reading every page from Instagram (about a minute)…'); try { GR.pages = await gApi('/api/growth', {part: 'pages', action: 'sync'}); gSay('Pages updated.'); } catch (e) { alert(e.message); gSay(''); } GR.busy = ''; gPages(); };
  el.querySelectorAll('[data-gpage]').forEach(r => r.onclick = e => { if (e.target.closest('a')) return; GR.open = r.dataset.gpage; gPages(); });
  gWireClose(el, () => gPages());
  const sv = $('gpSave'); if (sv) sv.onclick = async () => { const u = GR.open; try { const j = await gApi('/api/growth', {part: 'pages', action: 'meta', username: u, purpose: $('gpPur').value, audience: $('gpAud').value, role: $('gpRole').value});
    Object.assign(GR.pages.pages.find(p => p.username === u), j.meta); gSay('Saved for the team.'); gPages(); } catch (e) { alert(e.message); } };
}
function gPagePanel(p){
  if (!p) return ''; const n = p.n28 || {}, pv = p.prev28 || {};
  const row = (t, k) => `<tr><th>${t}</th><td class="n">${rvN(n[k])}</td><td class="n rv-muted">${rvN(pv[k])}</td></tr>`;
  let dn = null; try { dn = new Intl.DisplayNames(['en'], {type: 'region'}); } catch {}
  const tot = (p.countries || []).reduce((t, c) => t + c[1], 0) || 1;
  return gPanel(`<div class="rv-ptop">${p.pic ? `<img src="${gEsc(p.pic)}" alt="" style="width:90px;border-radius:50%;aspect-ratio:1" referrerpolicy="no-referrer">` : ''}<div><h2 style="margin:0">${gEsc(p.name)}</h2><a href="https://instagram.com/${gEsc(p.username)}" target="_blank" rel="noopener">@${gEsc(p.username)} ↗</a>
    <p class="rv-small">${rvN(p.followers)} followers · ${rvN(p.media)} posts</p></div></div>
  <p class="rv-small" style="white-space:pre-line">${gEsc(p.bio)}</p>${p.website ? `<p class="rv-small">Link: <a href="${gEsc(p.website)}" target="_blank" rel="noopener">${gEsc(p.website)}</a> · ${p.link === 'ok' ? 'opens' : p.link === 'broken' ? '<b class="g-bad">does not open</b>' : 'could not be checked'}</p>` : ''}
  <div class="g-form"><label>Purpose (what this page is for)<textarea id="gpPur" rows="3">${gEsc(p.purpose || '')}</textarea></label>
    <label>Audience<input id="gpAud" value="${gEsc(p.audience || '')}" placeholder="e.g. emerging artists looking for opportunities"></label>
    <label>Role in the network<input id="gpRole" value="${gEsc(p.role || '')}" placeholder="e.g. feeds open-call submissions; reposts from the main page"></label><button class="rv-btn" id="gpSave">Save</button></div>
  <h3 class="g-h3">Last 28 days <span class="rv-muted rv-small">(the 28 days before in grey)</span></h3><table class="rv-table">${row('Reach', 'reach')}${row('Accounts engaged', 'accounts_engaged')}${row('Interactions', 'total_interactions')}${row('Profile visits', 'profile_views')}${row('Website taps', 'website_clicks')}<tr><th>New followers</th><td class="n">${rvN(n.newFollowers)}</td><td></td></tr></table>
  <h3 class="g-h3">Best times to post</h3><p class="rv-small">${(p.bestTimes || []).map(t => `${t.day} ${String(t.from).padStart(2, '0')}:00–${String(t.from + 3).padStart(2, '0')}:00 (median reach ${rvN(t.reach)}, ${t.n} posts)`).join('<br>') || 'Not enough posts yet.'}</p>
  <h3 class="g-h3">Content mix, last 30 days</h3><p class="rv-small">${Object.entries(p.mix || {}).map(([k, v]) => `${v} ${k.toLowerCase()}${v > 1 ? 's' : ''}`).join(' · ') || 'No posts.'}</p>
  <h3 class="g-h3">Where followers live</h3><div class="g-bars">${(p.countries || []).map(c => `<div><span>${gEsc(dn ? dn.of(c[0]) : c[0])}</span><i style="width:${Math.round(c[1] / tot * 100)}%"></i><b>${Math.round(c[1] / tot * 100)}%</b></div>`).join('') || '<p class="rv-muted rv-small">Instagram did not share this.</p>'}</div>
  <h3 class="g-h3">Top posts (3 months)</h3><div class="g-tops">${(p.top || []).map(t => `<a href="${gEsc(t.link)}" target="_blank" rel="noopener">${t.thumb ? `<img src="${gEsc(t.thumb)}" alt="" referrerpolicy="no-referrer">` : ''}<span>${rvN(t.reach)} reach</span><small>${gEsc(t.cap)}</small></a>`).join('') || '<p class="rv-muted rv-small">Open this page in Review to read its posts first.</p>'}</div>`);
}

// =====================================================================  FORMATS
async function gFormats(){
  const el = $('gformats');
  if (!GR.formats) { el.innerHTML = '<div class="rv-wrap"><p class="rv-muted">Loading the format library…</p></div>'; try { GR.formats = await gApi('/api/growth?part=formats'); } catch (e) { el.innerHTML = `<div class="rv-wrap"><p class="rv-err">${gEsc(e.message)}</p></div>`; return; } }
  const fs = GR.formats.formats, st = {idea: 'Idea', approved: 'Approved', built: 'Template built', retired: 'Retired'};
  el.innerHTML = `<div class="rv-wrap"><div class="rv-head"><div><h1>Format library</h1><p class="rv-muted">The references you shared, studied for how they work and rebuilt in the ATH brand, never copied. The planner picks formats from here.</p></div>
    <div class="rv-ctl"><button class="rv-btn" id="gfAdd">Add a format</button></div></div>
  <div class="g-fgrid">${fs.map(f => `<article class="g-fcard" data-gfmt="${f.id}" tabindex="0"><div class="g-fshots">${(f.shots || []).slice(0, 3).map(u => `<img src="${gEsc(u)}" alt="">`).join('') || `<span>${gEsc((f.refs || [])[0] ? f.refs[0].handle : '')}</span>`}</div>
    <div class="g-fbody"><div class="rv-meta"><span class="g-pill g-${f.status || 'idea'}">${st[f.status] || 'Idea'}</span><span class="g-pill">${gEsc(f.pillar || '')}</span><span class="g-pill">${gEsc(f.goal || '')}</span></div>
    <h3>${gEsc(f.name)}</h3>${typeof FMT_POSTS !== 'undefined' && FMT_POSTS.some(p => p.format === f.id) ? `<button class="rv-btn" data-gsee="1" style="margin:4px 0">See the posts →</button>` : '<p class="rv-small rv-muted">No posts made yet.</p>'}<p class="rv-small rv-muted">${(f.refs || []).map(r => `${gEsc(r.handle)} · ${gEsc(r.numbers || '')}`).join('<br>')}</p><p class="rv-small"><b>How it works:</b> ${gEsc(f.how)}</p><p class="rv-small"><b>ATH version:</b> ${gEsc(f.ath)}</p></div></article>`).join('')}</div></div>
  ${GR.open ? gFormatPanel(GR.open === 'new' ? {status: 'idea', refs: [{}]} : fs.find(f => f.id === GR.open)) : ''}`;
  $('gfAdd').onclick = () => { GR.open = 'new'; gFormats(); };
  el.querySelectorAll('[data-gsee]').forEach(b => b.onclick = e => { e.stopPropagation(); setSeg('formats'); });
  el.querySelectorAll('[data-gfmt]').forEach(c => { c.onclick = () => { GR.open = c.dataset.gfmt; gFormats(); }; c.onkeydown = e => { if (e.key === 'Enter') c.onclick(); }; });
  gWireClose(el, () => gFormats());
  const form = $('gfForm'); if (!form) return;
  const shots = [...((fs.find(f => f.id === GR.open) || {}).shots || [])];
  const drawShots = () => { $('gfShots').innerHTML = shots.map((u, i) => `<span><img src="${gEsc(u)}" alt=""><button type="button" data-rm="${i}" aria-label="Remove">×</button></span>`).join(''); $('gfShots').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { shots.splice(+b.dataset.rm, 1); drawShots(); }); };
  drawShots();
  $('gfFile').onchange = async e => { for (const file of e.target.files) { gSay('Uploading screenshot…'); try { const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); }); const small = typeof shrink === 'function' ? await shrink(file) : data; const j = await gApi('/api/upload', {data: small}); shots.push(j.url); drawShots(); gSay(''); } catch (er) { alert('Upload failed: ' + er.message); } } };
  form.onsubmit = async e => { e.preventDefault(); const v = k => form.elements[k].value.trim();
    const format = {id: GR.open === 'new' ? '' : GR.open, name: v('name'), status: v('status'), pillar: v('pillar'), audience: v('audience'), goal: v('goal'), cta: v('cta'), how: v('how'), ath: v('ath'), rights: v('rights'), notes: v('notes'), shots,
      refs: v('refs').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [handle, ...rest] = l.split('·'); const url = (l.match(/https?:\/\/\S+/) || [''])[0]; return {handle: handle.replace(url, '').trim(), numbers: rest.join('·').replace(url, '').trim(), url}; })};
    try { GR.formats = await gApi('/api/growth', {part: 'formats', action: 'save', format}); GR.open = ''; gSay('Format saved for the team.'); gFormats(); } catch (er) { alert(er.message); } };
  const del = $('gfDel'); if (del) del.onclick = async () => { if (!confirm('Delete this format from the library?')) return; GR.formats = await gApi('/api/growth', {part: 'formats', action: 'remove', id: GR.open}); GR.open = ''; gFormats(); };
}
function gFormatPanel(f){
  if (!f) return ''; const opt = (list, v) => list.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
  return gPanel(`<h2 style="margin-top:0">${f.name ? gEsc(f.name) : 'New format'}</h2><form id="gfForm" class="g-form">
  <label>Name<input name="name" value="${gEsc(f.name || '')}" required></label>
  <div class="g-row3"><label>Status<select name="status">${[['idea', 'Idea'], ['approved', 'Approved'], ['built', 'Template built'], ['retired', 'Retired']].map(([k, t]) => `<option value="${k}"${f.status === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Pillar<select name="pillar">${opt(RV_PILLARS, f.pillar)}</select></label><label>Goal<select name="goal">${opt(RV_GOALS, f.goal)}</select></label></div>
  <div class="g-row3"><label>Audience<select name="audience">${opt(RV_AUD, f.audience)}</select></label><label style="grid-column:span 2">Call to action<input name="cta" value="${gEsc(f.cta || '')}" placeholder="Follow promise / Newsletter / Keyword to DM / Question"></label></div>
  <label>References (one per line: @handle · numbers · link)<textarea name="refs" rows="3">${gEsc((f.refs || []).filter(r => r.handle).map(r => [r.handle, r.numbers, r.url].filter(Boolean).join(' · ')).join('\n'))}</textarea></label>
  <label>How it works<textarea name="how" rows="3">${gEsc(f.how || '')}</textarea></label>
  <label>The ATH version<textarea name="ath" rows="3">${gEsc(f.ath || '')}</textarea></label>
  <label>Rights<textarea name="rights" rows="2">${gEsc(f.rights || '')}</textarea></label>
  <label>Notes<textarea name="notes" rows="2">${gEsc(f.notes || '')}</textarea></label>
  <div><b class="rv-small">Screenshots</b><div class="g-shots" id="gfShots"></div><input type="file" id="gfFile" accept="image/*" multiple></div>
  <div class="rv-ract"><button class="rv-btn" type="submit">Save</button>${f.id ? '<button class="rv-link" type="button" id="gfDel">Delete</button>' : ''}</div></form>`);
}

// =====================================================================  PLAN
function gMonday(d){ d = d ? new Date(d + 'T00:00:00') : new Date(); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function gShift(w, n){ const d = new Date(w + 'T00:00:00'); d.setDate(d.getDate() + n * 7); return gMonday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }
async function gPlan(reload){
  const el = $('gplan'); if (!GR.week) GR.week = gMonday();
  if (!GR.plan || reload || GR.plan.week !== GR.week) { el.innerHTML = '<div class="rv-wrap"><p class="rv-muted">Loading the plan…</p></div>'; try { GR.plan = await gApi('/api/growth?part=plan&week=' + GR.week); } catch (e) { el.innerHTML = `<div class="rv-wrap"><p class="rv-err">${gEsc(e.message)}</p></div>`; return; } }
  const P = GR.plan.plan, owner = !!rvPin(), wk = new Date(GR.week + 'T00:00:00');
  const label = wk.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}) + ' – ' + new Date(wk.getTime() + 6 * 864e5).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'});
  const counts = P ? P.posts.reduce((o, s) => (o[s.status] = (o[s.status] || 0) + 1, o), {}) : {};
  const byDay = P ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => [d, P.posts.filter(s => s.day === d)]) : [];
  el.innerHTML = `<div class="rv-wrap"><div class="rv-head"><div><h1>Plan</h1><p class="rv-muted">The studio reads what is live, the numbers and the playbook, and proposes the week: goals, mix, volume and every post. The owner approves; approved ideas get made in their tabs.</p></div>
    <div class="rv-ctl"><button class="rv-link" id="gwPrev" aria-label="Previous week">←</button><b>${label}</b><button class="rv-link" id="gwNext" aria-label="Next week">→</button>${GR.week !== gMonday() ? '<button class="rv-link" id="gwNow">This week</button>' : ''}</div></div>
  <section class="rv-sec g-brief"><label for="gBrief"><b>Your brief for this week</b> <span class="rv-muted rv-small">(optional: what matters, what to push, what to avoid)</span></label>
    <textarea id="gBrief" rows="3" placeholder="e.g. Push Issue 16 before the deadline. Magazine 14 pre-order opens Thursday. More reach posts on the main page; nothing about Christmas products.">${gEsc(P ? P.brief : '')}</textarea>
    <div class="rv-ract"><button class="rv-btn" id="gPropose"${GR.busy || !GR.plan.ai ? ' disabled' : ''}>${GR.busy === 'plan' ? 'Planning the week… (1–2 minutes)' : P ? 'Plan the week again' : 'Plan this week'}</button>${P ? `<span class="rv-muted rv-small">Proposed ${rvAgo(P.at)} · ${P.posts.length} posts${counts.approved ? ` · ${counts.approved} approved` : ''}${counts.made ? ` · ${counts.made} made` : ''}${counts.posted ? ` · ${counts.posted} posted` : ''}</span>` : ''}
    ${P && owner && counts.proposed ? `<button class="rv-btn g-approve" id="gApproveAll">Approve all ${counts.proposed} remaining</button>` : ''}</div></section>
  ${!P ? `<p class="rv-muted">No plan for this week yet. Press "Plan this week": the studio reads the live open calls, book dates, the Creative Fund cycle, every page, the format library, the playbook and the last weeks' results.</p>` : `
  <section class="rv-sec"><h2>Goals this week</h2><div class="g-goals">${P.goals.map(g => `<div class="rv-stat"><span>${gEsc(g.goal)}</span><b class="g-target">${gEsc(g.target)}</b><em>${gEsc(g.measure)}</em><p class="rv-small rv-muted">${gEsc(g.why)}</p></div>`).join('')}</div></section>
  <section class="rv-sec g-two"><div><h2>The mix</h2><p>${gEsc(P.mix)}</p><h2>Volume</h2><p>${gEsc(P.volume)}</p></div><div><h2>What to watch</h2><ul>${P.watch.map(x => `<li>${gEsc(x)}</li>`).join('')}</ul></div></section>
  <section class="rv-sec"><h2>The posts</h2>${byDay.filter(([, a]) => a.length).map(([d, a]) => `<div class="g-day"><h3>${new Date(a[0].date + 'T00:00:00').toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'short'})}</h3>${a.map(gSlot).join('')}</div>`).join('')}</section>`}</div>
  ${GR.open && P ? gSlotPanel(P.posts.find(s => s.id === GR.open)) : ''}`;
  $('gwPrev').onclick = () => { GR.week = gShift(GR.week, -1); gPlan(true); }; $('gwNext').onclick = () => { GR.week = gShift(GR.week, 1); gPlan(true); };
  const now = $('gwNow'); if (now) now.onclick = () => { GR.week = gMonday(); gPlan(true); };
  $('gPropose').onclick = async () => { if (P && !confirm('Plan the week again? The current ideas for this week are replaced (approved ones too).')) return;
    GR.busy = 'plan'; const brief = $('gBrief').value; gPlan(); gSay('Planning the week…');
    try { const w = await gApi('/api/growth', {part: 'plan', action: 'propose', week: GR.week, brief}); GR.plan.plan = w; gSay('The week is planned. Approve, change or drop each idea.'); } catch (e) { alert('Planning failed: ' + e.message); gSay(''); }
    GR.busy = ''; gPlan(); };
  const aa = $('gApproveAll'); if (aa) aa.onclick = () => gPlanAct({action: 'approve', pin: rvPin()});
  el.querySelectorAll('[data-gslot]').forEach(c => c.onclick = e => { if (e.target.closest('button,a')) return; GR.open = c.dataset.gslot; gPlan(); });
  el.querySelectorAll('[data-gact]').forEach(b => b.onclick = () => gSlotAct(b.dataset.id, b.dataset.gact));
  gWireClose(el, () => gPlan());
  const f = $('gsForm'); if (f) f.onsubmit = async e => { e.preventDefault(); const v = k => f.elements[k].value; await gPlanAct({action: 'slot', id: GR.open, patch: {day: v('day'), time: v('time'), page: v('page'), topic: v('topic'), hook: v('hook'), outline: v('outline'), cta: v('cta'), keyword: v('keyword').toUpperCase(), images: v('images'), note: v('note')}}); gSay('Saved.'); };
}
async function gPlanAct(body){ try { GR.plan.plan = await gApi('/api/growth', {part: 'plan', week: GR.week, base: GR.plan.plan, ...body}); } catch (e) { alert(e.message); } gPlan(); }
async function gSlotAct(id, act){
  const s = GR.plan.plan.posts.find(x => x.id === id);
  if (act === 'approve') return gPlanAct({action: 'slot', id, pin: rvPin(), patch: {status: 'approved'}});
  if (act === 'redo') { const note = prompt('What should change? (leave empty for a different idea in the same slot)', ''); if (note === null) return; GR.busy = 'redo'; gSay('Rewriting this idea…');
    try { GR.plan.plan = await gApi('/api/growth', {part: 'plan', action: 'redo', week: GR.week, id, note, base: GR.plan.plan}); gSay('New idea ready.'); } catch (e) { alert(e.message); gSay(''); } GR.busy = ''; return gPlan(); }
  if (act === 'make') { const brief = gBriefText(s); try { await navigator.clipboard.writeText(brief); } catch {} const seg = G_TAB_SEG[s.tab];
    if (s.status === 'approved') await gPlanAct({action: 'slot', id, patch: {status: 'made'}});
    if (seg) { alert(`The brief is copied. Opening ${s.tab}: make the post there, then mark it posted here.`); setSeg(seg); } else alert('The brief is copied. This is a new format: send it to Claude to build the template (the format library has the details).'); return; }
  return gPlanAct({action: 'slot', id, patch: {status: act}});
}
function gBriefText(s){ return `${s.day} ${s.date} ${s.time} PKT · @${s.page}${s.crosspost && s.crosspost.length ? ' (cross-post: ' + s.crosspost.map(x => '@' + x).join(', ') + ')' : ''}
${s.format} · ${s.pillar} · ${s.audience} · goal: ${s.goal}
Topic: ${s.topic}
Hook: ${s.hook}
Outline:\n${(s.outline || []).map((x, i) => `${i + 1}. ${x}`).join('\n')}
Call to action: ${s.cta}${s.keyword ? ' · keyword ' + s.keyword : ''}
Images: ${s.images}
Facts:\n${(s.facts || []).map(f => `- ${f.claim} (source: ${f.source})`).join('\n') || '- none'}
Why: ${s.why}${s.note ? '\nTeam note: ' + s.note : ''}`; }
const G_ST = {proposed: 'Proposed', approved: 'Approved', made: 'Made', posted: 'Posted', dropped: 'Dropped'};
function gSlot(s){
  const owner = !!rvPin();
  return `<article class="g-slot g-s-${s.status}" data-gslot="${s.id}"><div class="g-slot-top"><b>${gEsc(s.time)}</b><span>@${gEsc(s.page)}</span><span class="g-pill g-${s.status}">${G_ST[s.status] || s.status}</span><span class="g-pill">${gEsc(s.format)}</span><span class="g-pill">${gEsc(s.pillar)}</span><span class="g-pill">${gEsc(s.goal)}</span>${s.keyword ? `<span class="g-pill g-kw">${gEsc(s.keyword)}</span>` : ''}</div>
  <p class="g-hook">${gEsc(s.hook)}</p><p class="rv-small">${gEsc(s.topic)} <span class="rv-muted">· made in ${gEsc(s.tab)}</span></p>${(s.flags || []).length ? `<p class="rv-small g-bad">${s.flags.map(gEsc).join(' ')}</p>` : ''}
  <div class="rv-ract">${s.status === 'proposed' ? (owner ? `<button class="rv-btn" data-gact="approve" data-id="${s.id}">Approve</button>` : '<span class="rv-muted rv-small">Waiting for the owner</span>') : ''}
    ${['approved', 'made'].includes(s.status) ? `<button class="rv-btn" data-gact="make" data-id="${s.id}">${s.status === 'made' ? 'Open in studio' : 'Make it'}</button><button class="rv-link" data-gact="posted" data-id="${s.id}">Mark posted</button>` : ''}
    ${s.status !== 'posted' ? `<button class="rv-link" data-gact="redo" data-id="${s.id}">${GR.busy === 'redo' ? 'Rewriting…' : 'Another idea'}</button>` : ''}${s.status !== 'dropped' && s.status !== 'posted' ? `<button class="rv-link" data-gact="dropped" data-id="${s.id}">Drop</button>` : s.status === 'dropped' ? `<button class="rv-link" data-gact="proposed" data-id="${s.id}">Bring back</button>` : ''}</div></article>`;
}
function gSlotPanel(s){
  if (!s) return ''; const pages = (GR.pages && GR.pages.pages || []).map(p => p.username);
  return gPanel(`<div class="rv-meta">${gEsc(s.day)} ${gEsc(s.date)} · <span class="g-pill g-${s.status}">${G_ST[s.status]}</span> ${gEsc(s.format)} · ${gEsc(s.pillar)} · ${gEsc(s.audience)} · ${gEsc(s.goal)}</div>
  <h2 class="g-hook" style="font-size:20px">${gEsc(s.hook)}</h2><p class="rv-small"><b>Why:</b> ${gEsc(s.why)}</p>
  ${(s.facts || []).length ? `<h3 class="g-h3">Facts and sources (check before posting)</h3><ul class="rv-small">${s.facts.map(f => `<li>${gEsc(f.claim)} <span class="rv-muted">— ${gEsc(f.source)}</span></li>`).join('')}</ul>` : ''}
  ${s.crosspost && s.crosspost.length ? `<p class="rv-small"><b>Cross-post to:</b> ${s.crosspost.map(x => '@' + gEsc(x)).join(', ')}</p>` : ''}
  <form id="gsForm" class="g-form"><div class="g-row3"><label>Day<select name="day">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<option${d === s.day ? ' selected' : ''}>${d}</option>`).join('')}</select></label><label>Time (PKT)<input name="time" value="${gEsc(s.time)}"></label>
    <label>Page<input name="page" value="${gEsc(s.page)}" list="gPagesList"><datalist id="gPagesList">${pages.map(u => `<option value="${gEsc(u)}">`).join('')}</datalist></label></div>
  <label>Topic<input name="topic" value="${gEsc(s.topic)}"></label><label>Hook<textarea name="hook" rows="2">${gEsc(s.hook)}</textarea></label>
  <label>Outline (one slide per line)<textarea name="outline" rows="7">${gEsc((s.outline || []).join('\n'))}</textarea></label>
  <div class="g-row3"><label style="grid-column:span 2">Call to action<input name="cta" value="${gEsc(s.cta)}"></label><label>Keyword<input name="keyword" value="${gEsc(s.keyword || '')}"></label></div>
  <label>Images and rights<textarea name="images" rows="2">${gEsc(s.images)}</textarea></label><label>Team note<textarea name="note" rows="2">${gEsc(s.note || '')}</textarea></label>
  <div class="rv-ract"><button class="rv-btn" type="submit">Save changes</button></div></form>`);
}

// =====================================================================  MANYCHAT
async function gMc(reload){
  const el = $('gmc');
  if (!GR.mc || reload) { el.innerHTML = '<div class="rv-wrap"><p class="rv-muted">Loading ManyChat…</p></div>'; try { GR.mc = await gApi('/api/manychat?admin=1'); } catch (e) { el.innerHTML = `<div class="rv-wrap"><p class="rv-err">${gEsc(e.message)}</p></div>`; return; } }
  const M = GR.mc, owner = !!rvPin(), days = Object.keys(M.stats.days || {}).sort(), last30 = days.filter(d => Date.now() - new Date(d) < 30 * 864e5);
  const tot = k => { const o = {}; for (const d of last30) { const x = (M.stats.days[d] || {})[k] || {}; for (const [w, n] of Object.entries(x)) o[w] = (o[w] || 0) + n; } return o; };
  const lastDay = days[days.length - 1], live = lastDay && Date.now() - new Date(lastDay) < 7 * 864e5, fieldsOk = M.fields.filter(f => f.ok).length;
  const L = M.library, lk = GR.links && GR.links.links || {};
  const linkSt = k => !GR.links ? '' : lk[k] === 'ok' ? '<span class="g-ok">opens</span>' : lk[k] && lk[k].startsWith('broken') ? `<span class="g-bad">${gEsc(lk[k])}</span>` : '<span class="rv-muted">not checked</span>';
  const area = (part, topic) => { const v = topic ? L[part][topic] : L[part]; return `<label>${topic ? G_TOPIC_NAME[topic] : ''}<textarea data-lib="${part}" data-topic="${topic || ''}" rows="${Array.isArray(v) ? Math.max(2, v.length) : 2}"${owner ? '' : ' readonly'}>${gEsc(Array.isArray(v) ? v.join('\n') : v)}</textarea></label>`; };
  el.innerHTML = `<div class="rv-wrap"><div class="rv-head"><div><h1>ManyChat</h1><p class="rv-muted">@artstoheartsproject. One master flow in ManyChat asks the studio what to send; everything else (keywords, messages, links, sign-ups) is managed here.</p></div>
    <div class="rv-ctl"><button class="rv-btn" id="gmLinks">Check every link</button><button class="rv-link" id="gmReload">Refresh</button></div></div>
  <section class="rv-sec"><div class="rv-stats">
    <div class="rv-stat"><span>Master flow</span><b>${live ? 'Live' : 'Not live yet'}</b><em>${live ? 'last comment ' + rvAgo(lastDay) : 'No comments have reached the studio yet. The team builds it from the guide.'}</em></div>
    <div class="rv-stat"><span>ManyChat API</span><b>${M.manychat ? 'Connected' : 'Not connected'}</b><em>${fieldsOk}/${M.fields.length} fields ready</em></div>
    <div class="rv-stat"><span>Live keywords</span><b>${M.keywords.length}</b><em>${M.retired.length} retired keywords get a kind fallback</em></div>
    <div class="rv-stat"><span>DMs sent, 30 days</span><b>${rvN(last30.reduce((t, d) => t + Object.values(M.stats.days[d] || {}).reduce((a, x) => a + (x.dms || 0), 0), 0))}</b></div>
    <div class="rv-stat"><span>Emails captured, 30 days</span><b>${rvN(last30.reduce((t, d) => t + Object.values(M.stats.days[d] || {}).reduce((a, x) => a + (x.emails || 0), 0), 0))}</b></div></div>
    ${!live ? '<p class="rv-note rv-small" style="margin-top:12px">To go live, the team builds the one master automation in ManyChat (about 15 minutes): <a href="https://claude.ai/artifact/6gDb4frimd3MUkoYCgUc1s" target="_blank" rel="noopener">the click-by-click guide</a>. Test it with the keyword NEWSLETTER on any post.</p>' : ''}</section>
  ${M.unknown.length ? `<section class="rv-sec"><h2>Problems</h2>${M.unknown.map(u => `<div class="rv-rule"><p class="rv-rtext-ro">${gEsc(u.keyword)} ${u.retired ? 'is an old keyword: people get the fallback (newsletter), not what the post promised.' : 'is in a recent caption but is not set up: people who comment it get nothing.'}</p><p class="rv-small rv-muted">${u.posts.map(p => `<a href="${gEsc(p.link)}" target="_blank" rel="noopener">${new Date(p.ts).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})}</a> · ${gEsc(p.cap)} (${rvN(p.comments)} comments)`).join('<br>')}</p><button class="rv-link" data-gmfix="${gEsc(u.keyword)}">Set it up</button></div>`).join('')}</section>` : ''}
  <section class="rv-sec"><h2>Live keywords</h2><div class="g-table"><table><thead><tr><th>Keyword</th><th>Sends people to</th><th>From</th><th class="n">Comments</th><th class="n">DMs</th><th class="n">Asked twice</th><th class="n">Emails</th><th class="n">Site visits</th><th>Link</th><th></th></tr></thead><tbody>
    ${M.keywords.map(k => { const t = tot(k.keyword), ga = M.ga[k.keyword]; return `<tr><td><b>${gEsc(k.keyword)}</b><br><span class="rv-muted rv-small">${G_TOPIC_NAME[k.topic] || k.topic}</span></td><td class="g-pur">${gEsc(k.name)}<br><a class="rv-small" href="${gEsc(k.link)}" target="_blank" rel="noopener">${gEsc(String(k.url).replace(/^https?:\/\//, '').slice(0, 60))}</a>${k.posts.length ? `<br><span class="rv-small rv-muted">on ${k.posts.length} post${k.posts.length > 1 ? 's' : ''} in 45 days</span>` : ''}</td>
      <td class="rv-small">${gEsc(k.src)}</td><td class="n">${rvN(t.comments || 0)}</td><td class="n">${rvN(t.dms || 0)}</td><td class="n">${rvN(t.repeat || 0)}</td><td class="n">${rvN(t.emails || 0)}</td><td class="n">${ga ? rvN(ga.sessions) : '–'}</td><td>${linkSt(k.keyword)}</td>
      <td>${k.src === 'ManyChat tab' ? `<button class="rv-link" data-gmedit="${gEsc(k.keyword)}">Edit</button><button class="rv-link" data-gmretire="${gEsc(k.keyword)}">Retire</button>` : '<span class="rv-muted rv-small">' + (k.src === 'Call manager' ? 'change it in the Call manager' : 'built in') + '</span>'}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="rv-muted rv-small">Open-call keywords come from the Call manager. Site visits = Google Analytics sessions from Instagram with this keyword in the link (utm_content).</p></section>
  <section class="rv-sec"><h2>${GR.editKw ? 'Edit keyword ' + gEsc(GR.editKw) : 'Add a keyword'}</h2><form id="gmForm" class="g-form g-kwform">${(() => { const k = GR.editKw ? M.studio[GR.editKw] || {} : {}; return `
    <div class="g-row3"><label>Keyword<input name="keyword" value="${gEsc(GR.editKw || GR.fixKw || '')}" placeholder="e.g. ISSUE16" required></label><label>Kind<select name="topic">${G_TOPICS.map(t => `<option value="${t}"${k.topic === t ? ' selected' : ''}>${G_TOPIC_NAME[t]}</option>`).join('')}</select></label><label>Campaign (for the link)<input name="campaign" value="${gEsc(k.campaign || '')}" placeholder="e.g. mag14-preorder"></label></div>
    <label>What it is, as said in the DM ("Thanks for asking about …")<input name="name" value="${gEsc(k.name || '')}" placeholder="e.g. Arts to Hearts Magazine, Issue 14"></label>
    <label>Link (our own sites only)<input name="url" value="${gEsc(k.url || '')}" placeholder="https://shop.artstoheartsproject.com/products/…" required></label>
    <div class="rv-ract"><button class="rv-btn" type="submit">${GR.editKw ? 'Save' : 'Add keyword'}</button>${GR.editKw ? '<button class="rv-link" type="button" id="gmCancel">Cancel</button>' : ''}</div>`; })()}</form></section>
  <section class="rv-sec"><h2>Try a comment</h2><div class="g-row"><input id="gmTest" placeholder="Type a comment, e.g. FUND please!"><button class="rv-btn" id="gmTry">See what they get</button></div>
    ${GR.test ? (GR.test.ok === 'no' ? '<p class="rv-muted">No keyword found: ordinary comments get no DM.</p>' : `<div class="g-dm"><p class="rv-small rv-muted">Public reply under the post</p><div class="g-bub">${gEsc(GR.test.reply)}</div><p class="rv-small rv-muted">DM</p><div class="g-bub">${gEsc(GR.test.opener)}</div><div class="g-btn">${gEsc(GR.test.button)}</div><p class="rv-small rv-muted">After the tap</p><div class="g-bub" style="white-space:pre-line">${gEsc(GR.test.link_text)}\n${gEsc(GR.test.link)}</div><div class="g-bub">${gEsc(GR.test.email_ask)}</div></div>`) : ''}</section>
  <section class="rv-sec"><div class="rv-row"><div><h2>Message library</h2><p class="rv-muted rv-small">One message per line. Each comment gets a random line, so Meta never sees the same text hundreds of times. The first DM has no link; the link comes after the tap. ${M.librarySaved ? 'Approved by the owner.' : 'These are the first drafts: the owner approves them.'}</p></div>
    ${owner ? '<button class="rv-btn" id="gmLib">Approve the library</button>' : '<span class="rv-muted rv-small">Only the owner can change it.</span>'}</div>
    <div class="g-lib"><div><h3 class="g-h3">Public reply under the post</h3>${area('reply')}<h3 class="g-h3">Button</h3>${area('button')}<h3 class="g-h3">Old keywords</h3>${area('retired')}<h3 class="g-h3">After an email</h3>${area('thanks')}</div>
      <div><h3 class="g-h3">First DM (no link) · {first} = first name, {name} = what it is</h3>${G_TOPICS.map(t => area('opener', t)).join('')}</div>
      <div><h3 class="g-h3">With the link</h3>${G_TOPICS.map(t => area('linktext', t)).join('')}<h3 class="g-h3">Email ask</h3>${G_TOPICS.map(t => area('emailask', t)).join('')}</div></div></section></div>`;
  $('gmReload').onclick = () => gMc(true);
  $('gmLinks').onclick = async () => { gSay('Checking every link…'); try { GR.links = await gApi('/api/manychat?admin=links'); gSay('Links checked.'); } catch (e) { alert(e.message); } gMc(); };
  $('gmTry').onclick = async () => { const t = $('gmTest').value.trim(); if (!t) return; try { GR.test = await gApi('/api/manychat?test=' + encodeURIComponent(t)); } catch (e) { alert(e.message); } gMc(); };
  el.querySelectorAll('[data-gmfix]').forEach(b => b.onclick = () => { GR.fixKw = b.dataset.gmfix; GR.editKw = ''; gMc(); $('gmForm').scrollIntoView({behavior: 'smooth'}); });
  el.querySelectorAll('[data-gmedit]').forEach(b => b.onclick = () => { GR.editKw = b.dataset.gmedit; gMc(); $('gmForm').scrollIntoView({behavior: 'smooth'}); });
  el.querySelectorAll('[data-gmretire]').forEach(b => b.onclick = async () => { if (!confirm(`Retire ${b.dataset.gmretire}? People who still comment it get the kind fallback.`)) return; try { await gApi('/api/manychat', {admin: 'retire', keyword: b.dataset.gmretire}); gMc(true); } catch (e) { alert(e.message); } });
  const c = $('gmCancel'); if (c) c.onclick = () => { GR.editKw = ''; gMc(); };
  $('gmForm').onsubmit = async e => { e.preventDefault(); const f = e.target, v = k => f.elements[k].value.trim();
    try { await gApi('/api/manychat', {admin: 'keyword', keyword: v('keyword'), topic: v('topic'), name: v('name'), url: v('url'), campaign: v('campaign')}); GR.editKw = ''; GR.fixKw = ''; gSay('Keyword saved. It works in ManyChat straight away.'); gMc(true); } catch (er) { alert(er.message); } };
  const lb = $('gmLib'); if (lb) lb.onclick = async () => { const out = {}; el.querySelectorAll('[data-lib]').forEach(t => { const part = t.dataset.lib, topic = t.dataset.topic, lines = t.value.split('\n').map(x => x.trim()).filter(Boolean);
      const single = ['emailask'].includes(part); const val = single ? lines.join(' ') : lines; if (topic) { out[part] = out[part] || {}; out[part][topic] = val; } else out[part] = val; });
    const short = Object.entries(out.opener || {}).filter(([, v]) => v.length < 4).map(([k]) => G_TOPIC_NAME[k]);
    if (short.length && !confirm(`These first DMs have fewer than 4 variants: ${short.join(', ')}. Meta prefers variety. Save anyway?`)) return;
    try { await gApi('/api/manychat', {admin: 'library', pin: rvPin(), lib: out}); gSay('Library approved. New DMs use it within a minute.'); gMc(true); } catch (e) { alert(e.message); } };
}
