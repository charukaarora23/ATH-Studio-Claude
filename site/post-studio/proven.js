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

const pvKick = (top, c = 'c') => `<p class="a ${c}" style="${c === 'c' ? 'left:60px;right:60px' : 'left:74px;right:120px'};top:${top}px;font:600 34px/1 'ATH Tight',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff;text-shadow:0 1px 12px rgba(0,0,0,.25)">Open call for artists</p>`;
const pvOff = () => pvOffer().replace(/<br>/g, ' ').replace(/<\/?em>/g, '');
const pvMid = (n, size, lh) => Math.round(520 - n * size * lh / 2);
const PV = {
  // flat call colour, one plain sentence in big Inter Tight (the 144K "We need your art in magazine" post, without hand lettering)
  ask(o){ const n = o.head.split('<br>').length, sz = o.size || 128, top = o.top || pvMid(n, sz, 1);
    return {bg: pvC(), html:`${pvTop(o.tag)}
      ${pvKick(top - 90)}
      <p class="a c" style="left:70px;right:70px;top:${top}px;font:800 ${sz}px/1.04 'ATH Tight',sans-serif;letter-spacing:-.028em;color:#fff">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:930px;font:400 60px/1.02 'ATH Tight',sans-serif;letter-spacing:-.03em;color:#fff">${pvMag() ? `${pvSeries()}, ${pvName()}` : `${pvSeries() ? pvSeries() + ': ' : ''}${pvName()}`}</p>
      <p class="a" style="left:74px;right:160px;top:${pvMag() ? 1060 : 1060}px;font:400 30px/1.3 'ATH Tight',sans-serif;color:#fff">${pvOff()}</p>
      ${pvBox(1170)}`}; },
  // a painting full bleed, the identity line in big caps (Calling All Female Artists · Monet OPEN CALL)
  art(o){ const n = o.head.split('<br>').length, sz = o.size || 150, top = o.top || pvMid(n, sz, .98);
    return {bg: INK, html:`<div class="a img" data-nolabel style="inset:0;background-image:url(${o.img});background-position:${o.pos || 'center'}"></div>
      <div class="a" style="inset:0;background:rgba(20,9,12,${o.dark || .3})"></div>
      ${pvTop(o.tag)}
      ${pvKick(top - 80)}
      <p class="a c" style="left:50px;right:50px;top:${top}px;font:400 ${sz}px/.98 Anton,'ATH Tight',sans-serif;text-transform:uppercase;letter-spacing:.005em;color:#FBF4F6;text-shadow:0 2px 24px rgba(0,0,0,.4)">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:915px;font:400 64px/1.02 'ATH Tight',sans-serif;letter-spacing:-.03em;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.4)">${pvMag() ? `${pvSeries()}, ${pvName()}` : pvName()}</p>
      <p class="a" style="left:74px;right:160px;top:${pvMag() ? 1065 : 995}px;font:400 30px/1.3 'ATH Tight',sans-serif;color:#fff;text-shadow:0 1px 12px rgba(0,0,0,.5)">${pvOff()}</p>
      ${pvBox(1160)}`}; },
  // flat call colour, big condensed caps (Submissions are open · Last 72 Hours!)
  open(o){ const n = o.head.split('<br>').length, sz = o.size || 170, top = o.top || pvMid(n, sz, .98) - 40;
    return {bg: pvC(), html:`${pvTop(o.tag)}
      ${pvKick(top - 80)}
      <p class="a c" style="left:50px;right:50px;top:${top}px;font:400 ${sz}px/.98 Anton,'ATH Tight',sans-serif;text-transform:uppercase;color:#FBEFF3">${o.head}</p>
      <p class="a" style="left:74px;right:120px;top:880px;font:400 84px/1 'ATH Tight',sans-serif;letter-spacing:-.035em;color:#fff">${pvMag() ? `${pvSeries()},<br>${pvName()}` : `${pvSeries() ? pvSeries() + ':<br>' : ''}${pvName()}`}</p>
      <p class="a" style="left:74px;right:160px;top:1075px;font:400 28px/1.3 'ATH Tight',sans-serif;color:#fff">${pvOff()}</p>
      ${pvBox(1170)}`}; },
};

// each post's cover: the searched words (open call, call for artists, submissions, get published, win $500, calling all ___ artists),
// the call's own subject, an exact time tag. Magazine and book calls get their own lines.
const pvT = () => /^open$/i.test(state.theme || '') || !state.theme ? '' : String(state.theme).toLowerCase() + ' ';   // "garden "
const pvWhere = () => pvMag() ? 'our 4th anniversary issue' : 'a hardcover art book';
const PV_PLAN = {
  'What you can submit':           {t:'art', head:() => `Calling all<br>${pvWho()}`},
  'Inside the book':               {t:'ask', head:() => pvMag() ? `We need<br>your art in<br>Issue ${esc(state.edition || '')}` : `We need<br>your ${pvT()}art<br>in our book`},
  'Your questions, answered':      {t:'ask', head:() => `No gallery?<br>You can still<br>apply`},
  'Published artists':             {t:'art', head:() => pvMag() ? `Get published<br>in the magazine` : `Get published<br>in a hardcover<br>art book`, own:1, dark:.45, size:130},
  'Photograph your art for print': {t:'ask', head:() => `Submit with<br>a phone photo`},
  'Halfway: the call at a glance': {t:'open', head:() => `Submissions<br>are open`},
  'From submission to print':      {t:'art', head:() => pvMag() ? `From your<br>studio to<br>the magazine` : `From your<br>studio to<br>the book`, own:1, dark:.45, size:130},
  'How selection works':           {t:'ask', head:() => `Every entry<br>is seen by<br>the jury`},
  'Prepare your submission':       {t:'open', head:() => `Call for<br>artists`},
  'One week left':                 {t:'art', head:() => `Calling all<br>${pvWho()}`},
  'Five mistakes to avoid':        {t:'ask', head:() => `5 mistakes<br>that cost<br>artists a place`, size:118},
  'Why artists apply':             {t:'ask', head:() => `Win ${esc(state.prize || '$500')}<br>and get<br>published`},
  '48 hours: last questions':      {t:'open', head:() => `Last 48 hours<br>to submit`, size:150},
  'Last day':                      {t:'art', head:() => `Last call for<br>${pvWho()}`},
};

(() => { const base = monthPosts;
  monthPosts = function(){ const list = base(); if (state.coverSet !== 'proven') return list;
    let artN = 0;
    return list.map((p, i) => { const c = PV_PLAN[p.title]; if (!c) return p;
      const myArt = c.t === 'art' ? artN++ : -1;
      return {...p, slides: () => { const s = p.slides(); if (!s.length) return s; const old = s[0];
        const left = typeof planLeft === 'function' ? planLeft(i, p) : p.left;
        const tag = left >= 14 && c.t !== 'open' ? 'Submissions open' : pvTag(left);
        let img = (old.html.match(/background-image:url\(([^)]+)\)/) || [])[1], pos = 'center 35%';
        if (c.t === 'art' && !c.own && /garden/i.test(state.name || '')) { const a = PV_ART_GARDEN[myArt % PV_ART_GARDEN.length]; img = a[0]; pos = a[2]; }
        s[0] = {...PV[c.t]({...c, head: c.head(), tag, img: img || state.images.imgCover, pos}), title: old.title || 'cover', cv: 1, pv: 1};
        return s; }}; }); };
})();

// covers changed again: clear the old cover's saved text edits once per call (positions no longer match)
function pvMigrate(){ if (state.coverSet !== 'proven' || state.pv2) return; const titles = Object.keys(PV_PLAN);
  ['texts', 'moves', 'pos'].forEach(k => { const o = state[k]; if (!o) return; Object.keys(o).forEach(key => { if (titles.some(t => key.includes('|' + t + '|0|') || key.startsWith(t + '|0|'))) delete o[key]; }); });
  state.pv2 = 1; }
