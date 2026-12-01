/* ATH Post Studio · ART HISTORY (a tab of its own).
   Job: art-history discovery carousels where the ORIGINAL painting is the whole slide (full bleed), with only the artist, the title and the year on it.
   First post: "Christmas Through the Eyes of Artists" (7 verified paintings, cover + closing question).
   Look: the studio's house look: Inter Tight Medium headlines, Instrument Serif italic for the artwork title, white type on the painting, the ATH monogram top-right.
   Every text block is its own movable element (drag, click to edit); every painting is a picture slot the team can swap. Edits are saved for the team (api/edits), like Books and the Creative Fund.
   To add a post: add an entry to AH_POSTS with its works and copy; pictures go in art/arthistory/. Verify every title, year and museum before it ships. */

let AHVIEW = null;
const AH_DIR = 'art/arthistory/';
const AH_FT = "font-family:'ATH Tight',sans-serif;font-weight:500";
const AH_IS = "font-family:'IS',serif;font-style:italic;font-weight:400";
const AH_W = '#FFFFFF', AH_SOFT = '#E4ECE0';

// ---------- the works (verified: title, year, museum; scans are public-domain files from Wikimedia Commons) ----------
const AH_XMAS = [
  {key: 'hunters', artist: 'Pieter Bruegel the Elder', title: 'Hunters in the Snow', year: '1565', pos: '22% 50%',
   where: 'Kunsthistorisches Museum, Vienna',
   cap: 'Weary hunters trudge home as villagers skate on frozen ponds below. Bruegel turns winter into shared, everyday life, painted during Europe’s Little Ice Age.'},
  {key: 'glade_jul', artist: 'Viggo Johansen', title: 'Silent Night', alt: '(Glade jul)', year: '1891', pos: '56% 50%',
   where: 'Hirschsprung Collection, Copenhagen',
   cap: 'A family gathers around the candlelit tree. Johansen paints the glow itself: warm light on faces turned inward, the quiet heart of Christmas at home.'},
  {key: 'magpie', artist: 'Claude Monet', title: 'The Magpie', year: '1868–69', pos: '30% 50%',
   where: 'Musée d’Orsay, Paris',
   cap: 'One small bird on a gate, and a whole morning of snow. Monet fills the shadows with blues and violets, a hush of winter light that points toward Impressionism.'},
  {key: 'larsson', artist: 'Carl Larsson', title: 'Christmas Eve', alt: '(Julaftonen)', year: '1904–05', pos: '22% 50%',
   where: '',
   cap: 'A Swedish Christmas table glowing with candlelight, food and family. Larsson celebrates the warmth of home and tradition at its most festive.'},
  {key: 'census', artist: 'Pieter Bruegel the Elder', title: 'The Census at Bethlehem', year: '1566', pos: '55% 50%',
   where: 'Royal Museums of Fine Arts of Belgium, Brussels',
   cap: 'Mary and Joseph arrive, unnoticed, in a snowy Flemish village. Bruegel sets the Nativity in the world he knew: skaters, taxmen, barrels and a low red winter sun.'},
  {key: 'nativity', artist: 'Sandro Botticelli', title: 'Mystic Nativity', year: 'c. 1500', pos: '50% 42%',
   where: 'The National Gallery, London',
   cap: 'Angels dance in a ring above the stable, olive branches in hand, while small devils flee below. Botticelli’s late, deeply personal Nativity is rich in symbols of peace.'},
  {key: 'vangogh', artist: 'Vincent van Gogh', title: 'Landscape with Snow', year: '1888', pos: '26% 50%',
   where: 'Solomon R. Guggenheim Museum, New York (Thannhauser Collection)',
   cap: 'Painted in Arles, a snow-streaked field built from short, rhythmic brushstrokes. Van Gogh makes winter out of bold colour, blues, golds, greens and reds, instead of plain white.'},
];

const AH_POSTS = [
  {id: 'xmas', title: 'Christmas through the eyes of artists', what: 'Seven original paintings of winter and Christmas, Bruegel to Van Gogh. Cover, one painting per slide (artist, title, year), a closing question.',
   works: AH_XMAS, head: 'Christmas Through the Eyes of Artists', sub: 'Masterpieces of winter, snow and the season’s warmth',
   cover: {key: 'hunters', pos: '100% 55%'}, end: {key: 'glade_jul', pos: '62% 45%'},
   ask: 'Which of these paintings is your favorite?', askSub: 'tell us in the comments',
   intro: 'Christmas, through the eyes of artists. ❄️🎄\n\nFrom snowy Flemish villages to candlelit living rooms, seven painters show us how winter and the holiday season looked to them. Swipe through, and tell us your favorite.',
   tags: '#ArtHistory #Christmas #WinterArt #Bruegel #Monet #VanGogh #Botticelli #CarlLarsson #ArtsToHeartsProject',
   pin: 'Which one is your favorite? Tell us in the comments.'},
];

const ahCaption = P => P.intro + '\n\n' + P.works.map((w, i) => `${i + 1} · ${w.title} (${w.artist}, ${w.year})\n${w.cap}`).join('\n\n') + '\n\n💬 ' + P.pin + '\n\n' + P.tags;

// ---------- building blocks ----------
const ahDots = n => `<div class="a" style="left:0;right:0;top:1294px;display:flex;justify-content:center;gap:11px">${Array.from({length: 9}, (_, i) => `<i style="display:block;width:10px;height:10px;border-radius:50%;background:#fff;opacity:${i + 1 === n ? 1 : .38}"></i>`).join('')}</div>`;
const ahMono = () => `<div class="a" style="right:52px;top:36px;width:120px;height:67px;background:url(brand/monogram-white.svg) center/contain no-repeat"></div>`;
const ahArt = (slot, key, pos) => `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, AH_DIR + key + '.jpg')});background-size:cover;background-position:${pos}"></div>`;
const ahSwipe = () => `<p class="a" style="left:0;right:0;top:1226px;text-align:center;${AH_FT};font-size:24px;letter-spacing:.2em;text-transform:uppercase;color:${AH_W}">Swipe &nbsp;&rarr;</p>`;

function ahWork(P, w, j){
  const slot = `bkah_w_${P.id}_${w.key}`;
  return {bg: '#1C1310', title: `arthist-${P.id}-${j + 2}`, html: `${ahArt(slot, w.key, w.pos)}
    <div class="a" style="inset:0;background:linear-gradient(180deg,rgba(0,0,0,.6) 0%,rgba(0,0,0,0) 19%),linear-gradient(0deg,rgba(0,0,0,.82) 0%,rgba(0,0,0,.55) 14%,rgba(0,0,0,.2) 26%,rgba(0,0,0,0) 38%)"></div>
    ${ahMono()}
    <p class="a" style="left:64px;right:270px;top:1110px;${AH_FT};font-size:62px;line-height:1.02;letter-spacing:-.025em;color:${AH_W}">${w.artist}</p>
    <p class="a" style="left:64px;right:64px;top:1186px;${AH_IS};font-size:62px;line-height:1.05;color:${AH_SOFT}">${w.title}${w.alt ? ` <span style="font-size:.66em;opacity:.85">${w.alt}</span>` : ''}</p>
    <p class="a" style="right:64px;top:1124px;text-align:right;${AH_FT};font-size:40px;letter-spacing:.02em;color:${AH_W}">${w.year}</p>
    ${ahDots(j + 2)}`};
}
function ahCover(P){
  const slot = `bkah_c_${P.id}`;
  return {bg: '#1C1310', title: `arthist-${P.id}-1`, html: `${ahArt(slot, P.cover.key, P.cover.pos)}
    <div class="a" style="inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(6,10,9,.72) 0%,rgba(6,10,9,.5) 50%,rgba(6,10,9,.55) 100%),linear-gradient(0deg,rgba(0,0,0,.65) 0%,rgba(0,0,0,0) 30%)"></div>
    ${ahMono()}
    <p class="a" style="left:50px;right:50px;top:470px;text-align:center;${AH_FT};font-size:92px;line-height:1;letter-spacing:-.035em;text-transform:uppercase;color:${AH_W}">${P.head}</p>
    <p class="a" style="left:50px;right:50px;top:760px;text-align:center;${AH_IS};font-size:44px;line-height:1.1;color:${AH_SOFT}">${P.sub}</p>
    ${ahSwipe()}${ahDots(1)}`};
}
function ahEnd(P){
  const slot = `bkah_e_${P.id}`;
  return {bg: '#1C1310', title: `arthist-${P.id}-9`, html: `${ahArt(slot, P.end.key, P.end.pos)}
    <div class="a" style="inset:0;background:linear-gradient(90deg,rgba(6,8,6,.5) 0%,rgba(6,8,6,.28) 60%,rgba(6,8,6,.08) 100%),linear-gradient(0deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 22%)"></div>
    ${ahMono()}
    <p class="a" style="left:64px;right:64px;top:520px;${AH_FT};font-size:76px;line-height:1.02;letter-spacing:-.035em;text-transform:uppercase;color:${AH_W}">${P.ask}</p>
    <p class="a" style="left:64px;right:64px;top:790px;${AH_IS};font-size:46px;line-height:1.1;color:${AH_SOFT}">${P.askSub}</p>
    <p class="a" style="left:64px;top:1226px;${AH_FT};font-size:23px;letter-spacing:.16em;text-transform:uppercase;color:${AH_W}">Save &middot; Share</p>
    <p class="a" style="right:64px;top:1226px;text-align:right;${AH_FT};font-size:23px;letter-spacing:.16em;text-transform:uppercase;color:${AH_W}">@artstoheartsproject</p>
    ${ahDots(9)}`};
}
const ahCarousel = P => [ahCover(P), ...P.works.map((w, j) => ahWork(P, w, j)), ahEnd(P)];

// ---------- the group the dashboard renders ----------
function arthistGroups(){
  const v = AHVIEW; if (!v) return []; const P = AH_POSTS.find(x => x.id === v.id); if (!P) return [];
  const slides = ahCarousel(P);
  return [{book: true, credits: {}, title: `Art history · ${P.title}`, meta: `${slides.length} slides · original paintings, full bleed · artist, title and year on every painting · closes on a question (comments)`, cap: ahCaption(P), pin: P.pin, slides, view: 'arthist:' + P.id, ekey: 'arthist:' + P.id}];
}

// ---------- the left drawer ----------
function arthistRender(){
  const el = document.getElementById('arthist'); if (!el) return;
  el.innerHTML = `<div class="bk-top"><div><h1>Art history</h1><p class="meta">Art-history discovery posts: the original painting is the whole slide, with the artist, the title and the year. Each one opens as a carousel. Click any text to change it, drag any block to move it, click a painting to swap it. Edits are saved for the whole team.</p></div></div>
    <section class="bk-detail"><p class="meta">Every title, year and museum is checked before a post is added. The scans are public-domain files; keep the museum line in the caption when you can.</p>
    <div class="bk-plan">${AH_POSTS.map((p, i) => `<div class="bk-row${AHVIEW && AHVIEW.id === p.id ? ' on' : ''}"><span class="bk-when">${i + 1}</span><div><b>${bkEsc(p.title)}</b><p class="meta">${bkEsc(p.what)}</p></div><button type="button" class="btn ghost" data-ahopen="${p.id}">Open</button></div>`).join('')}</div>
    ${AHVIEW ? '<p class="meta bk-close"><button type="button" class="btn ghost" id="ahclose">Close the post</button></p>' : ''}</section>`;
  el.querySelectorAll('[data-ahopen]').forEach(x => x.onclick = () => { AHVIEW = {id: x.dataset.ahopen}; arthistRender(); render(); const o = document.getElementById('out'); if (o) o.scrollIntoView({behavior: 'smooth'}); });
  const c = el.querySelector('#ahclose'); if (c) c.onclick = () => { arthistClose(); arthistRender(); render(); };
}
function arthistClose(){ if (AHVIEW) AHVIEW = null; }
