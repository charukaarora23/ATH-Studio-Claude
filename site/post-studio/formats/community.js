/* ATH Post Studio · FORMATS · Content menu (Dec 4 2026, owner: "a big focus is community… show me a few different references").
   One sample per new content type, in the ATH look, for the owner to pick from before any is built as an engine:
   affirmations (poster statements over art: art / studio / artist), collectors, community questions (this-or-that,
   fill the blank, show us your studio), and link-in-bio. Every picture public domain and credited. Local prefix cm. */

const CM_SH = 'text-shadow:0 2px 4px rgba(0,0,0,.35),0 0 40px rgba(0,0,0,.45)';
const cmW = p => { const w = fmWork('art/pd/' + p + '.jpg'); return {path: w.img, title: w.title, artist: w.artist, date: w.date, museum: w.museum}; };
const cmBleed = (w, slot) => `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, w.path)});background-size:cover;background-position:center"></div>`;
const cmShade = a => `<div class="a" style="inset:0;background:rgba(20,9,12,${a})"></div>`;
const cmCred = (w, y, c = 'rgba(255,255,255,.85)') => `<p class="a" style="left:72px;right:72px;top:${y}px;${T_REG};font-size:20px;line-height:1.3;color:${c}">${esc(w.artist || '')}${w.title ? ', ' + fmIt(esc(w.title)) : ''}${w.date ? ', ' + esc(w.date) : ''}</p>`;
const cmTag = (t, c = '#FFFFFF') => `<p class="a cn" style="left:72px;top:64px;color:${c}">${esc(t)}</p>`;
// poster statement over a painting (the @tsz.arts quote look: big white type, bottom-left, the work full bleed)
function cmPoster(w, slot, line, tag){
  const t = `<p style="${T_MED};font-size:${line.length > 60 ? 84 : 100}px;line-height:.98;letter-spacing:-.04em;color:#FFFFFF;${CM_SH}">${stEm(line, FC.pink)}</p>`, h = stH(t, 930);
  return {bg: FC.ink, html: `${cmBleed(w, slot)}${cmShade(.22)}${cmTag(tag)}${ivMono('white', 'right:52px;top:40px;width:112px;height:63px')}<div class="a" style="left:72px;width:930px;top:${1350 - 150 - h}px">${t}</div>${cmCred(w, 1268)}`};
}
function cmMenu(){
  const S = [];
  // 1-3 · affirmations: art, studio, artist
  S.push(cmPoster(cmW('water-lilies/monet-water-lily-pond-87088'), 'cm_1', 'Slow down. **Look again.**', 'For the art lovers'));
  S.push(cmPoster(cmW('vangogh/gogh-the-bedroom-28560'), 'cm_2', 'Your studio doesn’t have to be big. It has to be **yours.**', 'For the studio'));
  S.push(cmPoster(cmW('morisot/morisot-self-portrait-113714'), 'cm_3', 'Make the work **only you** can make.', 'For the artists'));
  // 4 · collectors: a statement poster + 5 · a collector carousel cover
  S.push(cmPoster(cmW('qrc-reading/manet-woman-reading-14591'), 'cm_4', 'You don’t need to be rich to collect art. You need to **love one piece** enough.', 'For new collectors'));
  { const w = cmW('tha-studios/stevens-in-the-studio-437755'), t = `<p style="${T_MED};font-size:96px;line-height:.98;letter-spacing:-.04em;color:#FFFFFF;${CM_SH}">Signs you’re turning into an <span style="${BASK};font-style:italic;font-weight:400;color:${FC.pink}">art collector</span></p>`;
    S.push({bg: FC.ink, html: `${cmBleed(w, 'cm_5')}${cmShade(.25)}${cmTag('Collectors')}${ivMono('white', 'right:52px;top:40px;width:112px;height:63px')}<div class="a" style="left:72px;width:930px;top:760px">${t}</div>${cmCred(w, 1268)}${ivCorners({}, '#FFFFFF', FC.burg).replace(/<p class="a cn"[^>]*>Arts to Hearts Project<\/p>/, '').replace(/<p class="a" style="left:72px;bottom:60px[^>]*>@artstoheartsproject<\/p>/, '')}`}); }
  // 6 · community question (caps statement, Creative Fund wall look)
  S.push(stCaps('What are you **working on** this week?', 'Show us in the comments. We read every one.', 'pink'));
  // 7 · this or that (two works, whole, side by side)
  { const a = cmW('monet/monet-water-lilies-16568'), b = cmW('vangogh/gogh-irises-436528'), box = {w: 450, h: 620};
    const fa = fmFit(bkPic('cm_7a', a.path), box.w, box.h), fb = fmFit(bkPic('cm_7b', b.path), box.w, box.h), top = 420;
    S.push({bg: FC.white, html: `${ivCorners({})}<p class="a" style="left:72px;top:150px;width:936px;${T_MED};font-size:96px;line-height:.98;letter-spacing:-.04em;text-transform:uppercase;color:${FC.ink}">This <span style="${BASK};font-style:italic;font-weight:400;text-transform:none;color:${FC.burg}">or</span> that?</p>
      <div class="a img" data-slot="cm_7a" data-nolabel style="left:${72 + Math.round((box.w - fa.w) / 2)}px;top:${top + Math.round((box.h - fa.h) / 2)}px;width:${fa.w}px;height:${fa.h}px;background:url(${bkPic('cm_7a', a.path)}) center/contain no-repeat"></div>
      <div class="a img" data-slot="cm_7b" data-nolabel style="left:${558 + Math.round((box.w - fb.w) / 2)}px;top:${top + Math.round((box.h - fb.h) / 2)}px;width:${fb.w}px;height:${fb.h}px;background:url(${bkPic('cm_7b', b.path)}) center/contain no-repeat"></div>
      <p class="a c" style="left:72px;width:450px;top:1065px;${T_MED};font-size:44px;color:${FC.ink}">A · Monet</p><p class="a c" style="left:558px;width:450px;top:1065px;${T_MED};font-size:44px;color:${FC.ink}">B · Van Gogh</p>
      <p class="a c" style="left:72px;width:936px;top:1140px;${BASK};font-size:30px;color:rgba(28,19,16,.7)">Which one goes on your wall? Comment A or B.</p>`}); }
  // 8 · fill in the blank (Heart List text look)
  S.push({bg: FC.white, html: `${ivCorners({})}<p class="a" style="left:72px;top:360px;width:936px;${T_MED};font-size:104px;line-height:1.02;letter-spacing:-.04em;color:${FC.ink}">I make art because <span style="display:inline-block;width:330px;border-bottom:8px solid ${FC.burg};transform:translateY(-14px)"></span></p>
    <p class="a" style="left:72px;top:820px;width:860px;${BASK};font-size:42px;line-height:1.4;color:${FC.burg}"><span style="background:${FC.pink}">Finish the sentence in the comments.</span> We’ll share some of our favourites in our stories.</p>`});
  // 9 · show us your studio (UGC: they post, tag us, we feature)
  S.push(cmPoster(cmW('tha-studios/lemoine-the-interior-of-a-woman-painter-s-studio-436875'), 'cm_9', 'Show us your **studio corner.**', 'Community'));
  // 10 · link in bio (newsletter, from the approved one-word reel carousel)
  S.push(fmNewsletter(cmW('monet/monet-the-beach-at-sainte-adresse-14598'), 'cm_10'));
  return S;
}
fmtPost({id: 'cm-menu', format: 'content-menu', title: 'Content menu: pick the new formats', story: true, checks: [{claim: 'Samples only; pictures public domain', status: 'confirmed'}],
  what: '1 Affirmation, art · 2 Affirmation, studio · 3 Affirmation, artist · 4 Collector statement · 5 Collector carousel cover · 6 Community question · 7 This or that · 8 Fill in the blank · 9 Show us your studio (they post, we feature) · 10 Link in bio: newsletter',
  note: 'Samples to choose from. Tell Claude which become engines (suggest → tick → make all).', cap: '', slides: cmMenu});
