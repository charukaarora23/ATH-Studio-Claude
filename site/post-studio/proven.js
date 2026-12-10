// "Proven" open-call covers (Dec 10 2026), built from the posts that worked on Instagram (owner's screenshots, collab posts with @opencallforartists_):
//   We need your art in magazine (flat blue, hand lettering)        144K views · 505 comments · 1,679 sends
//   Calling All Female Artists (big caps over a painting, Last 12 h)  63K · 383 · 407
//   Submissions are open (flat purple, big caps, Last 72 Hours!)      67K · 369 · 1,075 sends
//   Garden OPEN CALL brush over a Monet                               40K · 253
// versus the label headlines over busy art ("Open Call for Artists 2026", "Call for Submissions") at 149–200 comments.
// What they share: one short, human line readable at thumbnail size; an exact time tag top left ("Last 72 Hours!", not "Ending soon");
// the ATH mark top right; the offer in one line at the foot; the keyword as the action ("Comment 'GARDEN' below").
// Three covers, used only by calls with coverSet:'proven' (Garden Edition, Issue 16): PV.ask (call colour + one plain sentence in Inter Tight; hand lettering rejected by the owner Dec 10),
// PV.art (identity line in big caps over a whole-bleed painting), PV.open (call colour + big condensed caps). Slides after the cover are unchanged.

const PV_ART_GARDEN = [   // public-domain gardens (Art Institute of Chicago / Met), credited in the caption
  ['art/pd/pairs/morisot-woman-in-a-garden-153798-2000.jpg', 'Woman in a Garden, Berthe Morisot, 1882–83', 'center 30%'],
  ['art/pd/tha-x/monet-the-artist-s-house-at-argenteuil-16554.jpg', 'The Artist’s House at Argenteuil, Claude Monet, 1873', 'center 50%'],
  ['art/pd/vangogh/gogh-the-poet-s-garden-14586.jpg', 'The Poet’s Garden, Vincent van Gogh, 1888', 'center 50%'],
  ['art/pd/monet/monet-poppy-field-giverny-4783.jpg', 'Poppy Field (Giverny), Claude Monet, 1890–91', 'center 50%'],
  ['art/pd/osm-flowers/redon-bouquet-of-flowers-437379.jpg', 'Bouquet of Flowers, Odilon Redon, ca. 1900–1905', 'center 40%'],
  ['art/pd/monet/monet-water-lilies-16568.jpg', 'Water Lilies, Claude Monet, 1906', 'center 50%'],
  ['art/pd/osm-flowers/elder-bouquet-of-flowers-in-an-earthenware-vase-64029.jpg', 'Bouquet of Flowers in an Earthenware Vase, Jan Brueghel the Elder, c. 1610', 'center 40%'],
];
const pvC = () => state.pvColour || state.colour;   // the call colour (Issue 16 posted in Cobalt)
const pvMag = () => /magazine/i.test(state.series || '');
const pvWho = () => state.callingWho || (/wom[ae]n/i.test(`${state.name} ${state.who}`) ? 'female artists' : pvMag() || /^open$/i.test(state.theme || '') || !state.theme ? 'artists' : `${String(state.theme).toLowerCase()} artists`);
const pvName = () => pvMag() ? `Issue ${esc(state.edition || '')}` : esc(state.name || '');
const pvSeries = () => pvMag() ? 'Arts to Hearts Magazine' : esc(state.series || '');
const pvOffer = () => state.pvOffer || (pvMag() ? `${esc(state.selected)} artists in our <em>${esc(state.editionLabel || 'next issue')}</em>, chosen by the jury.<br>One of them wins ${esc(state.prize || '$500')}.` : `Win ${esc(state.prize || '$500')}${state.prizeExtra ? ' plus ' + esc(state.prizeExtra) : ''}.`);
const pvTag = (left) => left > 2 ? `${left} days left!` : left === 2 ? 'Last 48 Hours!' : left === 1 ? 'Last 24 Hours!' : 'Last 12 Hours!';
const pvKey = () => KW();
// the corners every proven cover shares
const pvTop = (tag, col = WHITE) => `<p class="a" style="left:74px;top:96px;font:500 38px/1 'ATH Tight',sans-serif;letter-spacing:-.01em;color:${col}">${tag}</p>
  <img class="a" src="brand/monogram-white.svg" style="right:72px;top:84px;height:64px" alt="ATH">`;
// keyword as the action: a white box (proven on Garden/WAA) or the Pink pill (proven on Issue 16)
const pvBox = (top) => `<div class="a" style="left:74px;top:${top}px"><span style="display:inline-block;background:#fff;color:${INK};font:500 40px/1.15 'ATH Tight',sans-serif;padding:6px 14px 8px">Comment ‘<b style="font-weight:700">${pvKey()}</b>’ below</span>
  <p style="font:400 26px/1 'ATH Tight',sans-serif;color:#fff;margin:12px 0 0 2px;opacity:.92">Or find the link in bio</p></div>`;
const pvPill = (top) => `<div class="a" style="left:74px;top:${top}px"><span style="display:inline-flex;align-items:center;gap:12px;height:68px;padding:0 34px;border-radius:999px;background:${PEONY};color:${BURG};font:500 30px/1 'ATH Tight',sans-serif">Comment <b style="font-weight:700;letter-spacing:.03em">${pvKey()}</b> →</span></div>`;

const pvKick = (top) => `<p class="a c" style="left:60px;right:60px;top:${top}px;font:600 34px/1 'ATH Tight',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff;text-shadow:0 1px 12px rgba(0,0,0,.3)">Open call for artists</p>`;
const PV_SCALE = .76;   // owner Dec 10: cover type was too big
const pvMid = (n, size, lh) => Math.max(250, Math.round(470 - n * size * lh / 2));
// what a selected artist really gets: read from the call's own fields (benefits, prize), never invented
const pvVals = () => { if (state.pvVals) return state.pvVals.split('\n').filter(Boolean);
  const v = [], ben = String(state.benefits || ''), has = re => re.test(ben);
  if (pvMag()) { v.push('A two-page feature with your interview');
    if (has(/Amazon/i)) v.push('Sold on Amazon and Barnes & Noble');
    const sub = ben.match(/([\d,]+K?\+)[^\n]*subscribers|Promotion to ([\d,]+\+)/i); if (sub) v.push(`Promoted to ${sub[1] || sub[2]} subscribers`);
    if (has(/certificate/i)) v.push('An official certificate'); }
  else { v.push(`Published in a hardcover art book`);
    if (has(/Amazon/i)) v.push('Sold on Amazon and Barnes & Noble');
    if (has(/Certificate/i)) v.push('A certificate for your CV');
    const f = ben.match(/([\d,]+K\+) followers · ([\d,]+K\+) email/); if (f) v.push(`Shared with ${f[1]} followers and ${f[2]} email subscribers`);
    if (has(/collectors/i)) v.push('Introduced to collectors, galleries and curators'); }
  v.push(`Win ${state.prize || '$500'}${!pvMag() && state.prizeExtra ? ' + ' + state.prizeExtra : ''}`);
  return v.map(esc); };
// three values under the call name; each post starts the list somewhere else, so every cover shows something new
const pvList = (top, k, shadow) => { const v = pvVals(), rows = [0, 1, 2].map(j => v[(k + j) % v.length]);
  return `<div class="a" style="left:74px;right:90px;top:${top}px;color:#fff;font:500 34px/1.2 'ATH Tight',sans-serif;letter-spacing:-.01em${shadow ? ';text-shadow:0 1px 14px rgba(0,0,0,.55)' : ''}">${rows.map(r => `<div style="display:flex;gap:16px;align-items:baseline;margin:0 0 14px"><span style="flex:none;font-weight:700;color:${PEONY}">✓</span><span>${r}</span></div>`).join('')}</div>`; };
const pvCall = () => pvMag() ? `${pvSeries()}, ${pvName()}` : `${pvSeries() ? pvSeries() + ': ' : ''}${pvName()}`;
const PV = {
  // flat call colour, one concrete value as a plain sentence (the 144K "We need your art in magazine" post)
  ask(o){ const n = o.head.split('<br>').length, sz = Math.round((o.size || 120) * PV_SCALE), top = o.top || pvMid(n, sz, 1.04);
    return {bg: pvC(), html:`${pvTop(o.tag)}
      ${pvKick(top - 90)}
      <p class="a c" style="left:70px;right:70px;top:${top}px;font:800 ${sz}px/1.04 'ATH Tight',sans-serif;letter-spacing:-.028em;color:#fff">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:800px;font:600 44px/1.05 'ATH Tight',sans-serif;letter-spacing:-.025em;color:#fff">${pvCall()}</p>
      ${pvList(880, o.k)}
      ${pvBox(1150)}`}; },
  // a painting full bleed, the identity line in big caps (Calling All Female Artists · Monet OPEN CALL)
  art(o){ const n = o.head.split('<br>').length, sz = Math.round(((typeof o.size === 'function' ? o.size() : o.size) || 140) * PV_SCALE), top = o.top || pvMid(n, sz, .98);
    return {bg: INK, html:`<div class="a img" data-nolabel style="inset:0;background-image:url(${o.img});background-position:${o.pos || 'center'}"></div>
      <div class="a" style="inset:0;background:rgba(20,9,12,${o.dark || .36})"></div>
      ${pvTop(o.tag)}
      ${pvKick(top - 80)}
      <p class="a c" style="left:50px;right:50px;top:${top}px;font:400 ${sz}px/.98 Anton,'ATH Tight',sans-serif;text-transform:uppercase;letter-spacing:.005em;color:#FBF4F6;text-shadow:0 2px 24px rgba(0,0,0,.4)">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:800px;font:600 44px/1.05 'ATH Tight',sans-serif;letter-spacing:-.025em;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.5)">${pvCall()}</p>
      ${pvList(880, o.k, 1)}
      ${pvBox(1150)}`}; },
  // flat call colour, big condensed caps (Submissions are open · Last 72 Hours!)
  open(o){ const n = o.head.split('<br>').length, sz = Math.round((o.size || 160) * PV_SCALE), top = o.top || pvMid(n, sz, .98);
    return {bg: pvC(), html:`${pvTop(o.tag)}
      ${pvKick(top - 80)}
      <p class="a c" style="left:50px;right:50px;top:${top}px;font:400 ${sz}px/.98 Anton,'ATH Tight',sans-serif;text-transform:uppercase;color:#FBEFF3">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:800px;font:600 44px/1.05 'ATH Tight',sans-serif;letter-spacing:-.025em;color:#fff">${pvCall()}</p>
      ${pvList(880, o.k)}
      ${pvBox(1150)}`}; },
};

// each post's cover leads with one real thing the artist gets (or the doubt it clears), in the words people search
const pvT = () => /^open$/i.test(state.theme || '') || !state.theme ? '' : String(state.theme).toLowerCase() + ' ';
const pvBen = re => String(state.benefits || '').match(re);
const PV_PLAN = {
  'What you can submit':           {t:'art', size:() => pvMag() ? 108 : 0, head:() => pvMag() ? `Calling all artists<br>who have<br>started over` : `Calling all<br>${pvWho()}`, end:() => pvMag() ? 'Which one is<br>your work?' : 'Which one is<br>your garden?'},
  'Inside the book':               {t:'ask', head:() => pvMag() ? `Two pages<br>in print: your art<br>and your words` : `Your ${pvT()}art<br>in a hardcover<br>book`, end:() => pvMag() ? 'Want your<br>two pages?' : 'Want your<br>page?'},
  'Your questions, answered':      {t:'ask', head:() => `Self-taught?<br>You can still<br>get published`, end:() => 'Another question?<br>Ask below.'},
  'Published artists':             {t:'art', head:() => pvMag() ? `Get published<br>in the magazine` : `Get published<br>in a hardcover<br>art book`, own:1, dark:.5, size:126, end:() => 'Tag an artist who<br>belongs here.'},
  'Photograph your art for print': {t:'ask', head:() => `Get published<br>from a<br>phone photo`, end:() => 'Photo ready?'},
  'Halfway: the call at a glance': {t:'open', head:() => `Submissions<br>are open`, end:() => 'Send this to an<br>artist who’d fit.'},
  'From submission to print':      {t:'art', head:() => `Sold on Amazon<br>and Barnes<br>& Noble`, own:1, dark:.5, size:126, end:() => 'Your work,<br>in print.'},
  'How selection works':           {t:'ask', head:() => `What the<br>jury looks for`, end:() => 'Send your<br>strongest work.'},
  'Prepare your submission':       {t:'open', head:() => `One artwork<br>is enough<br>to apply`, size:140, end:() => 'Get your<br>piece ready.'},
  'One week left':                 {t:'art', head:() => pvMag() ? `Calling<br>all artists` : `Calling all<br>${pvWho()}`, end:() => 'One week<br>to apply.'},
  'Five mistakes to avoid':        {t:'ask', head:() => `5 reasons a<br>good entry gets<br>passed over`, size:112, end:() => 'All easy<br>to fix.'},
  'Why artists apply':             {t:'ask', head:() => `A juried<br>credit for<br>your CV`, end:() => 'Make it<br>count.'},
  '48 hours: last questions':      {t:'open', head:() => `Last 48 hours<br>to get published`, size:132, end:() => 'Your last<br>chance.'},
  'Last day':                      {t:'art', head:() => pvMag() ? `Last call<br>for artists` : `Last call for<br>${pvWho()}`, end:() => 'Apply today.'},
};
// posts that need real photos (book spreads, past artists, an artist's story): when the call has none,
// they become value posts built only from the call's own facts, so nothing is held back as "Not ready"
const PV_ICONS = ['book', 'star', 'grid', 'people', 'eye', 'check'];
const pvNum = (i, icon, head, text) => ({...T.num({icon, n:'', head, text: text || '', tr: i.tr, ground: i.g}), auto: undefined});
const PV_FILL = {
  'Inside the book': () => String(state.benefits || '').split('\n').filter(Boolean).slice(0, 5).map((l, j) => { const [h, t] = l.split('|').map(x => x.trim());
    return pvNum({tr: 'If selected', g: j % 2 ? 'ink' : 'cream'}, PV_ICONS[j % PV_ICONS.length], esc(h) + '.', esc(t || '')); }),
  'Published artists': () => { const shelf = String(state.shelf || '').split(',').map(x => x.trim()).filter(Boolean);
    return [
      pvNum({tr: 'Past ' + esc(state.seriesNoun || 'editions')}, 'book', `${esc(state.editions || '')} ${esc(state.seriesNoun || 'editions')} in print.`, shelf.length ? `Past themes include ${esc(shelf.slice(0, 6).join(', '))}.` : ''),
      pvNum({tr: 'Past ' + esc(state.seriesNoun || 'editions'), g: 'ink'}, 'people', 'More than a thousand artists published.', 'Every one of them started with one submission.'),
      pvNum({tr: 'Recognition'}, 'star', `Win ${esc(state.prize || '$500')}.`, `${state.prizeExtra ? 'Plus ' + esc(state.prizeExtra) + '.' : ''}${state.runners ? ' Runners-up: ' + esc(state.runners) : ''}`),
      pvNum({tr: 'Who can apply', g: 'ink'}, 'check', 'No gallery needed.', esc(state.elig || '')),
    ]; },
  'From submission to print': () => [
    pvNum({tr: 'Step by step'}, 'check', 'You submit.', `Before ${dateLong()}. Comment “${KW()}” and we’ll send you the link.`),
    pvNum({tr: 'Step by step', g: 'ink'}, 'eye', 'The jury reviews every entry.', esc(state.juryLooks || '')),
    pvNum({tr: 'Step by step'}, 'people', `${esc(state.selected)} artists are selected.`, 'Chosen to work together as one collection.'),
    pvNum({tr: 'Step by step', g: 'ink'}, 'book', 'Your work goes to print.', esc(state.bookText || '')),
    pvNum({tr: 'Step by step'}, 'grid', 'Sold worldwide.', `Through ${esc(state.distribution || 'Amazon and Barnes & Noble')}.`),
  ],
};
const pvNeedsPhoto = s => s.slice(1).some(x => x && /class="(?:[^"]*\s)?(?:ph|gap)(?:\s[^"]*)?"/.test(x.html || ''));

// slides several posts share: shown once, then hidden (keeps each post its own)
const PV_ONCE = [['brief', /at a glance|What you need to know/], ['next', /What happens after you submit/], ['theme', /What fits/], ['howto', /in three steps/]];
const PV_KEEP_HOWTO = ['Halfway: the call at a glance', 'Last day'];

(() => { const base = monthPosts;
  monthPosts = function(){ const list = base(); if (state.coverSet !== 'proven') return list;
    let artN = 0, k = 0; const seen = {};
    // which repeated slide each post keeps: the first post that has it (howto only in two posts)
    const owner = {}; list.forEach(p => { if (!PV_PLAN[p.title]) return; let s; try { s = p.slides(); } catch (e) { return; }
      s.forEach(x => PV_ONCE.forEach(([key, re]) => { if (re.test(x.html || '') && !owner[key] && key !== 'howto') owner[key] = p.title; })); });
    return list.map((p, i) => { const c = PV_PLAN[p.title]; if (!c) return p;
      const myArt = c.t === 'art' ? artN++ : -1, myK = k++;
      return {...p, slides: () => { let s = p.slides(); if (!s.length) return s; const old = s[0];
        const filled = PV_FILL[p.title] && pvNeedsPhoto(s); if (filled) s = [s[0], ...PV_FILL[p.title](), s[s.length - 1]];
        const left = typeof planLeft === 'function' ? planLeft(i, p) : p.left;
        const tag = left >= 14 && c.t !== 'open' ? 'Submissions open' : pvTag(left);
        let img = (old.html.match(/background-image:url\(([^)]+)\)/) || [])[1], pos = 'center 35%';
        if (c.t === 'art' && (!c.own || !img || filled) && /garden/i.test(state.name || '')) { const a = PV_ART_GARDEN[myArt % PV_ART_GARDEN.length]; img = a[0]; pos = a[2]; }
        s[0] = {...PV[c.t]({...c, head: c.head(), tag, img: img || state.images.imgCover, pos, k: myK}), title: old.title || 'cover', cv: 1, pv: 1};
        let shown = s.filter(x => x && !x.auto).length;   // never hide below 5 slides (cover + 3 + end)
        for (let j = 1; j < s.length; j++) { const x = s[j]; if (!x || !x.html) continue;
          PV_ONCE.forEach(([key, re]) => { if (!re.test(x.html) || s[j].auto || shown <= 5) return;
            if (key === 'howto' ? !PV_KEEP_HOWTO.includes(p.title) : owner[key] !== p.title) { s[j] = {...x, auto: 'dup'}; shown--; } });
          // no "01–05" counters (no AI markers)
          s[j] = {...s[j], html: s[j].html.replace(/(letter-spacing:-\.0[67]em;line-height:\.8\d?;color:[^"]*">)\d\d(<\/p>)/, '$1$2')}; }
        // the last slide says what this post was for
        const L = s.length - 1; if (c.end && /Apply via link in bio|Closes /.test(s[L].html || '') && typeof T !== 'undefined') s[L] = {...T.cta({head: c.end()}), title: s[L].title};
        return s; }}; }); };
})();

// covers changed again: clear the old cover's saved text edits once per call (positions no longer match)
function pvMigrate(){ if (state.coverSet !== 'proven' || state.pv3) return; const titles = Object.keys(PV_PLAN);
  ['texts', 'moves', 'pos'].forEach(k => { const o = state[k]; if (!o) return; Object.keys(o).forEach(key => { if (titles.some(t => key.includes('|' + t + '|0|') || key.startsWith(t + '|0|'))) delete o[key]; }); });
  state.pv3 = 1; }
