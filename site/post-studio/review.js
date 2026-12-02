/* ATH Post Studio · REVIEW (growth engine, phase 2).
   Every Instagram post of the pages in the Meta Business, with its numbers at about 48 hours and 7 days, compared with the
   page's own medians; Claude's review of a post; the team's notes; and the playbook: rules Claude proposes from the numbers
   and only the owner approves. Server: api/review.js (shared files in Blob under review/). */

const RV = {tab: 'today', page: '', pages: [], rules: [], reports: [], ga: null, data: null, loaded: false, busy: '', open: '', filter: {type: 'all', sort: 'new', q: ''}, ai: false, ownerSet: false};
const RV_PILLARS = ['Programmes', 'Viral / reach', 'Engagement', 'Statement', 'Collectors', 'Readers & recommendations', 'Artist wins', 'Behind the scenes'];
const RV_AUD = ['Artists', 'Collectors', 'Readers', 'Art lovers'];
const RV_GOALS = ['Reach', 'Open-call submissions', 'Book sales', 'Email sign-ups', 'DMs', 'Website traffic'];
const RV_COLS = [['reach', 'Reach'], ['likes', 'Likes'], ['comments', 'Comments'], ['saves', 'Saves'], ['shares', 'Shares'], ['follows', 'Follows']];
const rvEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const rvN = v => typeof v === 'number' ? (v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : v >= 10000 ? (v / 1000).toFixed(v >= 100000 ? 0 : 1) + 'K' : v.toLocaleString('en-GB')) : '–';
const rvPin = () => { try { return localStorage.getItem('athOwnerPin') || ''; } catch { return ''; } };
const rvWho = () => { try { return localStorage.getItem('athReviewName') || ''; } catch { return ''; } };
const rvBest = p => p.d7 || p.now || {};
const rvDate = ts => new Date(ts).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
const rvAgo = ts => { if (!ts) return 'never'; const m = (Date.now() - new Date(ts)) / 6e4; return m < 2 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
const rvFirst = c => { const t = String(c || '').split('\n').map(x => x.trim()).filter(Boolean)[0] || '(no caption)'; return t.length > 140 ? t.slice(0, 137) + '…' : t; };

function rvSay(t){ RV.msg = t; const e = $('rvStatus'); if (e) e.textContent = t; }
async function rvApi(body){
  const r = await fetch('/api/review', body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {});
  const j = await r.json().catch(() => ({error: 'The server did not answer.'})); if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong.'); return j;
}
async function rvGet(q){ const r = await fetch('/api/review' + (q || ''), {cache: 'no-store'}); const j = await r.json().catch(() => ({error: 'The server did not answer.'})); if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong.'); return j; }

// ---------- numbers ----------
function rvMed(arr){ const v = arr.filter(x => typeof x === 'number').sort((a, b) => a - b); if (!v.length) return null; const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; }
function rvMedians(){ const ps = (RV.data && RV.data.posts || []).filter(p => Date.now() - new Date(p.ts) > 2 * 864e5); const out = {};
  for (const t of ['all', 'Reel', 'Carousel', 'Photo', 'Video']) { const s = ps.filter(p => t === 'all' || p.type === t); out[t] = {n: s.length}; for (const [k] of RV_COLS) out[t][k] = rvMed(s.map(p => rvBest(p)[k])); } return out; }
function rvRatio(p, m){ const base = (m[p.type] && m[p.type].n >= 4 ? m[p.type] : m.all) || {}; const v = rvBest(p).reach; return typeof v === 'number' && base.reach ? v / base.reach : null; }
function rvBadge(r){ if (r == null) return ''; const t = r >= 1.15 ? 'up' : r <= .7 ? 'down' : 'mid'; return `<span class="rv-badge rv-${t}" title="Reach compared with the page's median for this format">${r >= 10 ? Math.round(r) : r.toFixed(1)}× median</span>`; }

// ---------- load ----------
async function reviewRender(){
  const el = $('review'); if (!el) return;
  if (!RV.loaded) { el.innerHTML = `<div class="rv-wrap"><p class="rv-muted">Loading the Review…</p></div>`;
    try { const j = await rvGet(''); Object.assign(RV, {pages: j.pages || [], rules: j.rules || [], rulesW: j.rulesW || 0, reports: j.reports || [], ga: j.ga, ai: j.ai, ownerSet: j.owner, loaded: true});
      let pg = ''; try { pg = localStorage.getItem('athReviewPage') || ''; } catch {} RV.page = RV.pages.some(p => p.id === pg) ? pg : (RV.pages[0] || {}).id || '';
      if (RV.page) await rvLoadPage();
    } catch (e) { el.innerHTML = `<div class="rv-wrap"><p class="rv-err">The Review could not load: ${rvEsc(e.message)}</p></div>`; return; } }
  rvDraw();
}
async function rvLoadPage(){ RV.data = null; try { RV.data = await rvGet('?page=' + encodeURIComponent(RV.page)); } catch (e) { RV.data = {posts: [], notes: {}, reviews: {}, error: e.message}; }
  if (!(RV.data.posts || []).length && !RV.data.error) await rvSync(true, true); }
async function rvSync(full, quiet){
  const pg = RV.pages.find(p => p.id === RV.page); RV.busy = 'sync'; rvDraw(); rvSay(`Reading @${pg ? pg.username : ''} from Instagram${full ? ' (last 3 months, about a minute)' : ''}…`);
  try { const j = await rvApi({action: 'sync', page: RV.page, full: !!full}); RV.data = {...(RV.data || {}), ...j, notes: (RV.data && RV.data.notes) || {}, reviews: (RV.data && RV.data.reviews) || {}}; if (j.ga) RV.ga = j.ga;
    if (pg) pg.synced = j.synced; rvSay(`Up to date: ${j.posts.length} posts from @${pg ? pg.username : ''}.`); }
  catch (e) { rvSay('Sync failed: ' + e.message); if (!quiet) alert('Sync failed: ' + e.message); }
  RV.busy = ''; rvDraw(); }

// ---------- draw ----------
function rvDraw(){
  const el = $('review'); if (!el) return; const pg = RV.pages.find(p => p.id === RV.page) || {};
  const waiting = RV.rules.filter(r => r.status === 'proposed').length;
  const tabs = [['today', 'Today'], ['posts', 'Posts'], ['playbook', 'Playbook' + (waiting ? ` <i>${waiting}</i>` : '')], ['reports', 'Reports']];
  el.innerHTML = `<div class="rv-wrap">
  <div class="rv-head"><div><h1>Review</h1><p class="rv-muted">Every post's numbers at 48 hours and 7 days, what worked and why, and the rules we keep.</p></div>
    <div class="rv-ctl"><select id="rvPage" aria-label="Instagram page">${RV.pages.map(p => `<option value="${p.id}"${p.id === RV.page ? ' selected' : ''}>@${rvEsc(p.username)} · ${rvN(p.followers)}</option>`).join('')}</select>
    <button class="rv-btn" id="rvSync"${RV.busy ? ' disabled' : ''}>${RV.busy === 'sync' ? 'Reading…' : 'Sync now'}</button>
    <span class="rv-muted rv-small">Synced ${rvAgo((RV.data && RV.data.synced) || pg.synced)}</span>
    <button class="rv-link" id="rvOwner">${rvPin() ? 'Owner ✓' : 'Owner'}</button></div></div>
  <p class="rv-status" id="rvStatus" role="status">${rvEsc(RV.msg || '')}</p>
  <nav class="rv-tabs">${tabs.map(([k, t]) => `<button data-rvtab="${k}" aria-current="${RV.tab === k ? 'page' : 'false'}">${t}</button>`).join('')}</nav>
  <div id="rvBody">${RV.data && RV.data.error ? `<p class="rv-err">${rvEsc(RV.data.error)}</p>` : !RV.data ? '<p class="rv-muted">Loading posts…</p>' : RV.tab === 'today' ? rvToday() : RV.tab === 'posts' ? rvPosts() : RV.tab === 'playbook' ? rvPlaybook() : rvReports()}</div>
  </div>${RV.open ? rvPanel() : ''}`;
  rvWire();
}

function rvCard(p, m){
  const b = rvBest(p), n = (RV.data.notes || {})[p.id] || {}, r = (RV.data.reviews || {})[p.id];
  return `<article class="rv-card" data-open="${p.id}" tabindex="0">
    <div class="rv-thumb">${p.thumb ? `<img src="${rvEsc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="rv-type">${p.type}</span></div>
    <div class="rv-cbody"><div class="rv-meta">${rvDate(p.ts)} ${rvBadge(rvRatio(p, m))}${r ? '<span class="rv-dot" title="Reviewed">Reviewed</span>' : ''}${(n.notes || []).length ? `<span class="rv-dot">${n.notes.length} note${n.notes.length > 1 ? 's' : ''}</span>` : ''}</div>
    <p class="rv-cap">${rvEsc(rvFirst(p.caption))}</p>
    <div class="rv-nums">${RV_COLS.slice(0, 5).map(([k, t]) => `<span><b>${rvN(b[k])}</b>${t}</span>`).join('')}</div></div></article>`;
}

function rvToday(){
  const ps = RV.data.posts || [], m = rvMedians(), now = Date.now(), d = 864e5;
  const wk = ps.filter(p => now - new Date(p.ts) < 7 * d), prev = ps.filter(p => now - new Date(p.ts) >= 7 * d && now - new Date(p.ts) < 14 * d);
  const sum = (a, k) => a.reduce((s, p) => s + (rvBest(p)[k] || 0), 0);
  const delta = (a, b) => !b ? '' : `<em class="${a >= b ? 'rv-upt' : 'rv-downt'}">${a >= b ? '+' : ''}${Math.round((a - b) / b * 100)}% vs the week before</em>`;
  const stat = (t, k) => `<div class="rv-stat"><span>${t}</span><b>${rvN(sum(wk, k))}</b>${delta(sum(wk, k), sum(prev, k))}</div>`;
  const yest = ps.filter(p => now - new Date(p.ts) < 1.5 * d);
  const snap = ps.filter(p => (p.h48 && now - new Date(p.h48.at) < d) || (p.d7 && !p.d7.late && now - new Date(p.d7.at) < d));
  const ranked = ps.filter(p => now - new Date(p.ts) >= 2 * d && now - new Date(p.ts) < 16 * d).map(p => [p, rvRatio(p, m)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
  const waiting = RV.rules.filter(r => r.status === 'proposed').length;
  const list = (arr, empty) => arr.length ? `<div class="rv-grid">${arr.map(p => rvCard(p, m)).join('')}</div>` : `<p class="rv-muted">${empty}</p>`;
  return `<section class="rv-sec"><h2>The last 7 days</h2><div class="rv-stats"><div class="rv-stat"><span>Posts</span><b>${wk.length}</b>${prev.length ? `<em>${prev.length} the week before</em>` : ''}</div>${stat('Reach', 'reach')}${stat('Shares', 'shares')}${stat('Saves', 'saves')}${stat('Comments', 'comments')}${stat('New follows', 'follows')}</div>
    <p class="rv-muted rv-small">Page medians (last 3 months, per post): reach ${rvN(Math.round(m.all.reach || 0))} · shares ${rvN(Math.round(m.all.shares || 0))} · saves ${rvN(Math.round(m.all.saves || 0))} · comments ${rvN(Math.round(m.all.comments || 0))}.</p></section>
  ${waiting ? `<section class="rv-sec rv-note"><b>${waiting} rule${waiting > 1 ? 's' : ''} waiting for the owner's approval.</b> <button class="rv-link" data-rvtab="playbook">Open the playbook →</button></section>` : ''}
  <section class="rv-sec"><h2>Best of the last two weeks</h2>${list(ranked.slice(0, 4).map(x => x[0]), 'Nothing older than 48 hours yet.')}</section>
  <section class="rv-sec"><h2>Weakest of the last two weeks</h2>${list(ranked.slice(-3).reverse().map(x => x[0]).filter(p => !ranked.slice(0, 4).some(x => x[0] === p)), 'Not enough posts yet.')}</section>
  <section class="rv-sec"><h2>Posted since yesterday</h2>${list(yest, 'Nothing posted since yesterday.')}</section>
  <section class="rv-sec"><h2>Just reached 48 hours or 7 days</h2>${list(snap, 'No new 48-hour or 7-day numbers today. They are read every 4 hours.')}</section>`;
}

function rvPosts(){
  const f = RV.filter, m = rvMedians(); let ps = (RV.data.posts || []).slice();
  if (f.type !== 'all') ps = ps.filter(p => p.type === f.type);
  if (f.q) { const q = f.q.toLowerCase(); ps = ps.filter(p => p.caption.toLowerCase().includes(q) || (p.kw || '').toLowerCase() === q); }
  const key = f.sort; if (key === 'ratio') ps.sort((a, b) => (rvRatio(b, m) ?? -1) - (rvRatio(a, m) ?? -1)); else if (key !== 'new') ps.sort((a, b) => (rvBest(b)[key] ?? -1) - (rvBest(a)[key] ?? -1));
  return `<div class="rv-filters"><select id="rvType">${['all', 'Reel', 'Carousel', 'Photo', 'Video'].map(t => `<option value="${t}"${f.type === t ? ' selected' : ''}>${t === 'all' ? 'All formats' : t + 's'}</option>`).join('')}</select>
    <select id="rvSort">${[['new', 'Newest first'], ['ratio', 'Best against the median'], ['reach', 'Most reach'], ['shares', 'Most shares'], ['saves', 'Most saves'], ['comments', 'Most comments'], ['follows', 'Most follows']].map(([k, t]) => `<option value="${k}"${f.sort === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <input id="rvQ" placeholder="Search captions or a keyword" value="${rvEsc(f.q)}"><span class="rv-muted rv-small">${ps.length} posts · numbers at 7 days where we have them, else today's</span>
    <button class="rv-link" id="rvFull">Read the last 3 months again</button></div>
    <div class="rv-grid">${ps.map(p => rvCard(p, m)).join('') || '<p class="rv-muted">No posts.</p>'}</div>`;
}

function rvPanel(){
  const p = (RV.data.posts || []).find(x => x.id === RV.open); if (!p) return '';
  const m = rvMedians(), n = (RV.data.notes || {})[p.id] || {}, r = (RV.data.reviews || {})[p.id], tg = n.tags || {};
  const base = (m[p.type] && m[p.type].n >= 4 ? m[p.type] : m.all) || {};
  const row = (t, s) => s ? `<tr><th>${t}${s.late ? ' <i title="Read later than 7 days, so these are lifetime numbers">(late)</i>' : ''}</th>${RV_COLS.map(([k]) => `<td>${rvN(s[k])}</td>`).join('')}</tr>` : '';
  const ga = p.kw && RV.ga && RV.ga.byKeyword && RV.ga.byKeyword[p.kw];
  const sel = (k, list) => `<label>${k[0].toUpperCase() + k.slice(1)}<select data-tag="${k}"><option value="">–</option>${list.map(x => `<option${tg[k] === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
  const li = a => (a || []).map(x => `<li>${rvEsc(x)}</li>`).join('');
  return `<div class="rv-scrim" data-close="1"></div><aside class="rv-panel" role="dialog" aria-label="Post review">
  <button class="rv-x" data-close="1" aria-label="Close">×</button>
  <div class="rv-ptop">${p.thumb ? `<img src="${rvEsc(p.thumb)}" alt="" referrerpolicy="no-referrer">` : ''}<div><div class="rv-meta">${p.type} · ${new Date(p.ts).toLocaleString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})} ${rvBadge(rvRatio(p, m))}</div>
    <a href="${rvEsc(p.link)}" target="_blank" rel="noopener">Open on Instagram ↗</a>${p.kw ? `<p class="rv-small">Keyword <b>${rvEsc(p.kw)}</b>${ga ? ` · ${rvN(ga.sessions)} website visits from DMs (Google Analytics)` : ''}</p>` : ''}</div></div>
  <table class="rv-table"><tr><th></th>${RV_COLS.map(([, t]) => `<th>${t}</th>`).join('')}</tr>${row('48 hours', p.h48)}${row('7 days', p.d7)}${row('Now', p.now)}<tr class="rv-medrow"><th>Page median</th>${RV_COLS.map(([k]) => `<td>${rvN(base[k] == null ? null : Math.round(base[k]))}</td>`).join('')}</tr></table>
  ${!p.h48 ? '<p class="rv-muted rv-small">No 48-hour numbers: the post was already older than 3 days when the studio first read it.</p>' : ''}
  <div class="rv-tags">${sel('pillar', RV_PILLARS)}${sel('audience', RV_AUD)}${sel('goal', RV_GOALS)}</div>
  <section class="rv-review"><h3>The studio's review</h3>${r ? `<p class="rv-verdict">${rvEsc(r.verdict)}</p>
    <div class="rv-cols"><div><h4>What worked</h4><ul>${li(r.worked)}</ul></div><div><h4>What held it back</h4><ul>${li(r.didnt)}</ul></div></div>
    <h4>Why</h4><p>${rvEsc(r.why)}</p><h4>Next time</h4><ul>${li(r.next)}</ul><p class="rv-muted rv-small">Reviewed ${rvAgo(r.at)}. <button class="rv-link" id="rvReview">Review again</button></p>`
    : `<p class="rv-muted">Claude reads the post, its cover and its numbers against the page and says what worked and why.</p><button class="rv-btn" id="rvReview"${RV.busy ? ' disabled' : ''}>${RV.busy === 'review' ? 'Reviewing… (about 20 seconds)' : 'Review this post'}</button>`}</section>
  <section class="rv-notes"><h3>Team notes</h3>${(n.notes || []).map(x => `<div class="rv-n"><b>${rvEsc(x.by)}</b> <span class="rv-muted rv-small">${rvAgo(x.at)}</span><p>${rvEsc(x.text)}</p></div>`).join('') || '<p class="rv-muted rv-small">No notes yet.</p>'}
    <div class="rv-add"><input id="rvWho" placeholder="Your name" value="${rvEsc(rvWho())}"><textarea id="rvNote" rows="3" placeholder="What did you notice? (e.g. the cover was too dark, people asked about the price in comments)"></textarea><button class="rv-btn" id="rvAddNote">Add note</button></div></section>
  <details class="rv-capfull"><summary>Full caption</summary><p>${rvEsc(p.caption).replace(/\n/g, '<br>')}</p></details></aside>`;
}

function rvPlaybook(){
  const owner = !!rvPin(), byId = Object.fromEntries((RV.data.posts || []).map(p => [p.id, p]));
  const prop = RV.rules.filter(r => r.status === 'proposed'), ok = RV.rules.filter(r => r.status === 'approved'), no = RV.rules.filter(r => r.status === 'rejected');
  const ev = r => (r.evidence || []).map(id => byId[id]).filter(Boolean).slice(0, 6).map(p => `<button class="rv-ev" data-open="${p.id}" title="${rvEsc(rvFirst(p.caption))}">${p.thumb ? `<img src="${rvEsc(p.thumb)}" alt="" referrerpolicy="no-referrer">` : ''}<span>${rvN(rvBest(p).reach)}</span></button>`).join('');
  const effect = r => { if (!r.approved) return ''; const t = new Date(r.approved).getTime(), ps = RV.data.posts || [];
    const after = ps.filter(p => new Date(p.ts) > t && Date.now() - new Date(p.ts) > 2 * 864e5), before = ps.filter(p => new Date(p.ts) <= t);
    if (!after.length) return '<span class="rv-muted rv-small">No posts since approval yet.</span>';
    const a = rvMed(after.map(p => rvBest(p).reach)), b = rvMed(before.map(p => rvBest(p).reach));
    return `<span class="rv-small">Since approval on @${rvEsc((RV.pages.find(p => p.id === RV.page) || {}).username || '')}: ${after.length} posts, median reach ${rvN(Math.round(a || 0))} (before: ${rvN(Math.round(b || 0))}).</span>`; };
  const card = (r, kind) => `<div class="rv-rule rv-${kind}" data-rule="${r.id}">
    ${owner && kind !== 'rejected' ? `<textarea class="rv-rtext" rows="2">${rvEsc(r.rule)}</textarea>` : `<p class="rv-rtext-ro">${rvEsc(r.rule)}</p>`}
    <p class="rv-small"><b>Applies to:</b> ${rvEsc(r.scope)}${r.page ? ` · from @${rvEsc(r.page)}` : ''}${r.confidence ? ` · ${rvEsc(r.confidence)} confidence` : ''}</p>
    <p class="rv-small rv-muted">${rvEsc(r.why)}</p>${ev(r) ? `<div class="rv-evs">${ev(r)}</div>` : ''}
    ${kind === 'approved' ? `<p>${effect(r)}</p>` : ''}
    <div class="rv-ract">${owner ? (kind === 'proposed' ? `<button class="rv-btn" data-ra="approved">Approve</button><button class="rv-link" data-ra="rejected">Reject</button><button class="rv-link" data-ra="save">Save wording</button>`
      : kind === 'approved' ? `<label class="rv-sw"><input type="checkbox" data-ra="on"${r.on !== false ? ' checked' : ''}> ${r.on !== false ? 'On' : 'Off'}</label><button class="rv-link" data-ra="save">Save wording</button><span class="rv-muted rv-small">Approved ${rvDate(r.approved)}</span>`
      : `<button class="rv-link" data-ra="proposed">Reconsider</button>`) : kind === 'proposed' ? '<span class="rv-muted rv-small">Waiting for the owner.</span>' : ''}</div></div>`;
  return `<section class="rv-sec"><div class="rv-row"><div><h2>The playbook</h2><p class="rv-muted">Approved rules are followed by the planner, the copywriter, the designer and the ManyChat agent for every upcoming post. Only the owner approves${RV.ownerSet ? '' : ' (no owner PIN is set in Vercel yet)'}.</p></div>
    <button class="rv-btn" id="rvPropose"${RV.busy || !RV.ai ? ' disabled' : ''}>${RV.busy === 'propose' ? 'Reading 3 months of posts… (about a minute)' : 'Find new rules in the last 3 months'}</button></div></section>
  <section class="rv-sec"><h2>Waiting for approval${prop.length ? ` (${prop.length})` : ''}</h2>${prop.map(r => card(r, 'proposed')).join('') || '<p class="rv-muted">Nothing waiting. Press "Find new rules" to have Claude read the page\'s posts.</p>'}</section>
  <section class="rv-sec"><h2>In the playbook${ok.length ? ` (${ok.length})` : ''}</h2>${ok.map(r => card(r, 'approved')).join('') || '<p class="rv-muted">No rules approved yet.</p>'}
    ${owner ? `<div class="rv-add rv-addrule"><textarea id="rvNewRule" rows="2" placeholder="Add a rule yourself, e.g. Never post two text-heavy carousels in a row."></textarea><input id="rvNewScope" placeholder="Applies to (e.g. All posts, Carousels, Captions)"><button class="rv-btn" id="rvAddRule">Add to the playbook</button></div>` : ''}</section>
  ${no.length ? `<details class="rv-sec"><summary>Rejected (${no.length})</summary>${no.map(r => card(r, 'rejected')).join('')}</details>` : ''}`;
}

function rvReports(){
  const pg = (RV.pages.find(p => p.id === RV.page) || {}).username; const reps = RV.reports.filter(r => !pg || r.page === pg);
  const li = a => (a || []).map(x => `<li>${rvEsc(x)}</li>`).join('');
  return `<section class="rv-sec"><div class="rv-row"><div><h2>Reports</h2><p class="rv-muted">Each report reads the page's last 3 months: how it is doing, what worked, what did not, and changes for the coming week. New rules it finds go to the playbook for approval.</p></div>
    <button class="rv-btn" id="rvPropose"${RV.busy || !RV.ai ? ' disabled' : ''}>${RV.busy === 'propose' ? 'Writing… (about a minute)' : 'Write this week\'s report'}</button></div></section>
  ${reps.map(r => `<section class="rv-sec rv-report"><h3>${new Date(r.at).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})} · @${rvEsc(r.page)} · ${r.posts} posts</h3><p>${rvEsc(r.summary)}</p>
    <div class="rv-cols"><div><h4>What worked</h4><ul>${li(r.worked)}</ul></div><div><h4>What did not</h4><ul>${li(r.didnt)}</ul></div></div><h4>For the coming week</h4><ul>${li(r.next_week)}</ul></section>`).join('') || '<p class="rv-muted">No reports for this page yet.</p>'}`;
}

// ---------- actions ----------
function rvWire(){
  const el = $('review');
  el.querySelectorAll('[data-rvtab]').forEach(b => b.onclick = () => { RV.tab = b.dataset.rvtab; rvDraw(); });
  const pg = $('rvPage'); if (pg) pg.onchange = async () => { RV.page = pg.value; try { localStorage.setItem('athReviewPage', RV.page); } catch {} RV.data = null; rvDraw(); await rvLoadPage(); rvDraw(); };
  const s = $('rvSync'); if (s) s.onclick = () => rvSync(false);
  const full = $('rvFull'); if (full) full.onclick = () => rvSync(true);
  el.querySelectorAll('[data-open]').forEach(c => { c.onclick = () => { RV.open = c.dataset.open; rvDraw(); }; c.onkeydown = e => { if (e.key === 'Enter') c.onclick(); }; });
  el.querySelectorAll('[data-close]').forEach(c => c.onclick = () => { RV.open = ''; rvDraw(); });
  const ty = $('rvType'); if (ty) ty.onchange = () => { RV.filter.type = ty.value; rvDraw(); };
  const so = $('rvSort'); if (so) so.onchange = () => { RV.filter.sort = so.value; rvDraw(); };
  const q = $('rvQ'); if (q) q.oninput = () => { RV.filter.q = q.value; clearTimeout(rvWire.t); rvWire.t = setTimeout(() => { rvDraw(); const n = $('rvQ'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 350); };
  const ow = $('rvOwner'); if (ow) ow.onclick = rvOwnerLogin;
  const rv = $('rvReview'); if (rv) rv.onclick = async () => { RV.busy = 'review'; rvDraw(); rvSay('Claude is reviewing the post…');
    try { const j = await rvApi({action: 'review', page: RV.page, id: RV.open}); RV.data.reviews[RV.open] = j.review; const n = RV.data.notes[RV.open] = RV.data.notes[RV.open] || {}; if (!n.tags) n.tags = j.tags; rvSay('Review ready.'); }
    catch (e) { alert('The review failed: ' + e.message); rvSay(''); } RV.busy = ''; rvDraw(); };
  const an = $('rvAddNote'); if (an) an.onclick = async () => { const who = $('rvWho').value.trim(), text = $('rvNote').value.trim(); if (!text) return;
    try { localStorage.setItem('athReviewName', who); } catch {}
    try { const j = await rvApi({action: 'note', page: RV.page, id: RV.open, by: who || 'Team', text}); RV.data.notes[RV.open] = j.item; rvDraw(); rvSay('Note saved for the team.'); } catch (e) { alert(e.message); } };
  el.querySelectorAll('[data-tag]').forEach(s => s.onchange = async () => { try { const j = await rvApi({action: 'tags', page: RV.page, id: RV.open, tags: {[s.dataset.tag]: s.value}}); RV.data.notes[RV.open] = j.item; rvSay('Saved.'); } catch (e) { alert(e.message); } });
  const pr = $('rvPropose'); if (pr) pr.onclick = async () => { RV.busy = 'propose'; rvDraw(); rvSay('Claude is reading the last 3 months of posts…');
    try { const j = await rvApi({action: 'propose', page: RV.page, base: {_w: RV.rulesW, rules: RV.rules}}); RV.rules = j.rules; RV.rulesW = j.rulesW || RV.rulesW; RV.reports = [j.report, ...RV.reports]; rvSay('Done: new rules are waiting in the playbook, and the report is under Reports.'); }
    catch (e) { alert('That did not work: ' + e.message); rvSay(''); } RV.busy = ''; rvDraw(); };
  el.querySelectorAll('.rv-rule [data-ra]').forEach(b => { const box = b.closest('.rv-rule'), id = box.dataset.rule;
    const go = async extra => { try { const j = await rvApi({action: 'rule', pin: rvPin(), id, ...extra, base: {_w: RV.rulesW, rules: RV.rules}}); RV.rules = j.rules; RV.rulesW = j.rulesW || RV.rulesW; rvDraw(); rvSay('Playbook updated.'); } catch (e) { alert(e.message); if (/owner/i.test(e.message)) { try { localStorage.removeItem('athOwnerPin'); } catch {} rvDraw(); } } };
    if (b.dataset.ra === 'on') b.onchange = () => go({on: b.checked});
    else b.onclick = () => { const t = box.querySelector('.rv-rtext'); const text = t ? t.value : undefined; go(b.dataset.ra === 'save' ? {text} : {status: b.dataset.ra, text}); }; });
  const ar = $('rvAddRule'); if (ar) ar.onclick = async () => { const text = $('rvNewRule').value.trim(); if (!text) return;
    try { const j = await rvApi({action: 'addrule', pin: rvPin(), text, scope: $('rvNewScope').value.trim() || 'All posts', base: {_w: RV.rulesW, rules: RV.rules}}); RV.rules = j.rules; RV.rulesW = j.rulesW || RV.rulesW; rvDraw(); rvSay('Rule added to the playbook.'); } catch (e) { alert(e.message); } };
}
async function rvOwnerLogin(){
  if (rvPin()) { if (confirm('Sign out as the owner on this browser?')) { try { localStorage.removeItem('athOwnerPin'); } catch {} rvDraw(); } return; }
  const pin = prompt('Owner PIN (only the owner approves playbook rules):'); if (!pin) return;
  try { const j = await rvApi({action: 'owner', pin}); if (!j.ok) { alert('That PIN is not right.'); return; } localStorage.setItem('athOwnerPin', pin); rvSay('Signed in as the owner on this browser.'); rvDraw(); } catch (e) { alert(e.message); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && RV.open && document.body.dataset.seg === 'growth' && GR.sub === 'review') { RV.open = ''; rvDraw(); } });
