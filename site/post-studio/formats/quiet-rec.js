/* ATH Post Studio · FORMATS · Quiet recommendation (format id 'quiet-rec'). Reference: @counterprintbooks "Art Cure" (1,487 likes,
   212 shares): one real object, shown plainly and whole, nothing shouting; the caption leads with what the reader gets from it.
   Translated inside the ATH guide:
   - the held book -> our own magazine covers shown whole as the one object on the slide (swap in a real photo of the issue in hand
     when the team has one: click the picture); no props, no tilt, no shadows
   - benefit first -> every headline says what you get (keep it on the desk, reread, free to read), never "buy now"
   - White with Burgundy moments for our own magazine; Night for the public-domain classics
   Three posts: a back issue to keep (Issue 13 + work from inside it) · four issues worth rereading · old books for creative people.
   Local helpers are prefixed qrc. */

// our artists (Issue 16 preset `artists` lines; pa1..pa6 files are named art-<surname>.jpg)
const QRC_PA = ['art-boisvert', 'art-furlan', 'art-alsharif', 'art-zavidina', 'art-bailey', 'art-amini'];
function qrcArt(n){
  const P = (typeof PRESETS !== 'undefined' && PRESETS['Arts to Hearts Magazine Issue 16']) || {};
  const L = String(P.artists || '').split('\n').map(x => x.trim()).filter(Boolean);
  const [a, rest] = (L[n - 1] || '').split('|').map(x => x.trim()), [t, h] = (rest || '').split('·').map(x => x.trim());
  return {img: `art/issue16/${n <= 6 ? QRC_PA[n - 1] : 'pa' + String(n).padStart(2, '0')}.jpg`, artist: a || '', title: t || '', handle: h || ''};
}
const QRC_ISSUES = {11: 'Rachel Deacon', 12: 'Celia Gallego', 13: 'Troy Brooks', 14: 'John Sloane'};
const qrcIssue = n => ({img: `art/issue16/issue${n}.jpg`, artist: QRC_ISSUES[n], title: `Arts to Hearts Magazine, Issue ${n}`});
const qrcHead = (t, fs, c, o = {}) => `<p style="${T_MED};font-size:${fs}px;line-height:${o.lh || 1.02};letter-spacing:${o.ls || '-.03em'};color:${c};${o.css || ''}">${t}</p>`;
const qrcSup = (t, c, fs = 30) => `<p style="${T_REG};font-size:${fs}px;line-height:1.42;color:${c};max-width:800px">${t}</p>`;
const qrcIt = (t, c) => `<span style="color:${c}">${fmIt(t)}</span>`;
const qrcPill = (t, bg, c) => `<span style="display:inline-flex;align-items:center;height:56px;padding:0 28px;border-radius:999px;background:${bg};color:${c};${T_MED};font-size:24px;letter-spacing:.02em;white-space:nowrap">${t}</span>`;
function qrcWhole(w, slot, box, edge){
  const u = bkPic(slot, w.img), b = fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) * (box.ax ?? .5)), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px${edge ? ';outline:1px solid rgba(28,19,16,.14)' : ''}`, slot)};
}
const QRC_INK2 = 'rgba(28,19,16,.62)';
const qrcNews = 'Comment NEWSLETTER and we\'ll send you the link.';
// a cover in this format: the one object whole on top, the benefit headline under it (no credit on covers; the caption credits)
function qrcCover(bg, w, slot, head, sub, c, c2, brand, mono, edge, h = 780){
  const p = qrcWhole(w, slot, {x: 72, y: 150, w: 936, h, ax: 0, ay: 0}, edge), y = p.y + p.h + 44;
  return {bg, html: `${fmBrand(brand)}${fmMonoCover(mono)}${p.html}
    <div class="a" style="left:72px;width:936px;top:${y}px">${qrcHead(head, 112, c, {lh: .96, ls: '-.035em'})}</div>
    ${sub ? `<div class="a" style="left:72px;width:880px;top:${y + 240}px">${qrcSup(sub, c2, 32)}</div>` : ''}`};
}
// the point: one Baskerville paragraph, centred in the slide's height (left aligned)
const qrcPoint = (bg, html, c, brand, extra = '') => ({bg, html: `${fmBrand(brand)}<div class="a" style="left:72px;width:920px;top:150px;height:1000px;display:flex;flex-direction:column;justify-content:center">
  <p style="${BASK};font-size:68px;line-height:1.2;letter-spacing:-.01em;color:${c}">${html}</p></div>${extra}`});
// our artist's work whole on white, quiet credit under it (BKT.plate look)
const qrcPlate = (w, slot) => ({bg: FC.white, html: `${fmBrand(FC.burg)}${fmPlate(w, slot, {x: 72, y: 150, w: 936, h: 990, anchor: .5})}`});

/* ---------- 1 · A MAGAZINE TO KEEP ON YOUR DESK THIS WINTER (White, Burgundy moments): Issue 13, then work from inside it ---------- */
fmtPost({id: 'qrc-desk', format: 'quiet-rec', keyword: 'NEWSLETTER',
  title: 'A magazine to keep on your desk this winter',
  what: 'White. Issue 13 (cover by Troy Brooks) as the one object, then three works from its pages, whole and credited, and one Burgundy card on why it stays on the desk.',
  note: 'Covers are small files (Issue 13 is 521 px wide): if the team has a photo of the printed issue in hand, swap it in on slide 1 (closer to the reference). Check Issue 13 is still in stock before posting; inside works are Issue 13 artists from the Drive sheet.',
  cap: `A magazine to keep on your desk this winter: Arts to Hearts Magazine, Issue 13. Comment NEWSLETTER and we'll send you our newsletter, with new issues and the artists inside them.\n\nOne page a day is enough. Open it with your coffee, look longer than you would on a screen, and find an artist you want to write to.\n\nCover: Troy Brooks. Inside, among many others:\n${fmCapCredit([qrcArt(4), qrcArt(7), qrcArt(16)])}\n\n#ArtsToHeartsMagazine #ArtMagazine #ContemporaryArt #ArtCollectors #ArtsToHeartsProject`,
  slides(){
    const s = 'fm_qrc-desk_';
    return [
      qrcCover(FC.white, qrcIssue(13), s + '1', `A magazine to keep<br>on your desk<br>${qrcIt('this winter', FC.burg)}`, '', FC.ink, QRC_INK2, FC.burg, 'burgundy', true, 760),
      qrcPoint(FC.white, `Some magazines you read once. This one stays open on the desk, ${fmIt('a page a day,')} all winter.`, FC.ink, FC.burg,
        `<div class="a" style="left:72px;top:1180px">${qrcPill('Arts to Hearts Magazine, Issue 13', FC.burg, FC.white)}</div>`),
      qrcPlate(qrcArt(4), s + '3'),
      qrcPlate(qrcArt(7), s + '4'),
      {bg: FC.white, html: `${fmBrand(FC.burg)}
        <div class="a" style="left:72px;width:936px;top:150px">${qrcHead('Why it stays on the desk', 72, FC.ink)}</div>
        <div class="a" style="left:72px;width:936px;top:300px;height:880px;border-radius:24px;background:${FC.burg}"></div>
        ${['Look longer than you would on a screen.', 'Find an artist you want to follow, write to, or buy from.', 'Open it again in a year. You will see something new.'].map((t, i) =>
          `<div class="a" style="left:136px;width:808px;top:${370 + i * 270}px">${i ? `<div style="width:120px;border-top:2px solid ${FC.pink};margin-bottom:44px;opacity:.6"></div>` : ''}<p style="${BASK};font-size:50px;line-height:1.2;color:${FC.pink}">${t}</p></div>`).join('')}`},
      qrcPlate(qrcArt(16), s + '6'),
      fmEnd({bg: 'white', head: 'New issues, open calls and artists worth knowing, in your inbox.', sub: qrcNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 2 · FOUR ISSUES WORTH REREADING (White): one cover per slide, whole and big, a plain line on what is on it ---------- */
function qrcIssueSlide(n, slot, line){
  const w = qrcIssue(n), p = qrcWhole(w, slot, {x: 72, y: 140, w: 936, h: 960, ax: 0, ay: 0}, true);
  return {bg: FC.white, html: `${fmBrand(FC.burg)}${p.html}
    <div class="a" style="left:72px;width:936px;top:${p.y + p.h + 34}px">${qrcHead(`Issue ${n} ${qrcIt('· ' + esc(QRC_ISSUES[n]), FC.burg)}`, 60, FC.ink)}</div>
    <div class="a" style="left:72px;width:800px;top:${p.y + p.h + 112}px">${qrcSup(line, QRC_INK2)}</div>`};
}
fmtPost({id: 'qrc-reread', format: 'quiet-rec',
  title: 'Four issues worth rereading',
  what: 'White. Issues 11 to 14 of Arts to Hearts Magazine, one cover per slide, whole and big, the cover artist\'s name in Burgundy and one plain line on what the cover shows. Ends on a question.',
  note: 'Check which back issues are in stock before posting. Covers are small files (Issue 12 is 422 px wide and looks soft when big): swap in better scans or photos of the printed issues if the team has them.',
  cap: `Four issues worth rereading. Which one would you pick up first? Tell us in the comments.\n\nA back issue doesn't go out of date. Open one again and you'll find the page you skipped the first time.\n\nArts to Hearts Magazine, Issues 11 to 14. Covers by Rachel Deacon, Celia Gallego, Troy Brooks and John Sloane. Back issues in our shop, link in bio.\n\n#ArtsToHeartsMagazine #ArtMagazine #ContemporaryArt #ArtBooks #ArtsToHeartsProject`,
  slides(){
    const s = 'fm_qrc-reread_';
    return [
      qrcCover(FC.white, qrcIssue(14), s + '1', `Four issues worth ${qrcIt('rereading', FC.burg)}`, 'Arts to Hearts Magazine, Issues 11 to 14.', FC.ink, QRC_INK2, FC.burg, 'burgundy', true),
      qrcPoint(FC.white, `A back issue doesn't go out of date. Open one again and you'll find ${fmIt('the page you skipped')} the first time.`, FC.ink, FC.burg),
      qrcIssueSlide(11, s + '3', 'A woman with a hand mirror, a fox in the grass behind her.'),
      qrcIssueSlide(12, s + '4', 'A face in pieces, wrapped in blue.'),
      qrcIssueSlide(13, s + '5', 'A green dress, a glass of wine, a town asleep outside the window.'),
      qrcIssueSlide(14, s + '6', 'A girl on a swing, a red barn, a black cat in the grass.'),
      fmEnd({bg: 'white', head: 'Which one would you pick up first?', sub: 'Tell us in the comments. Back issues are in our shop, link in bio.'})
    ];
  }});

/* ---------- 3 · OLD BOOKS FOR CREATIVE PEOPLE (Night): public-domain classics, each with a public-domain painting of someone reading ---------- */
const QRC_D = 'art/pd/qrc-reading/';
const QRC_RD = {
  cover: fmWork(QRC_D + 'corot-a-woman-reading-435991.jpg'),
  draw: {...fmWork(QRC_D + 'villers-marie-jos-phine-charlotte-du-val-d-ognes-1786-1868-437903.jpg'), title: 'Marie Joséphine Charlotte du Val d\'Ognes'},
  lady: fmWork(QRC_D + 'half-lengths-a-lady-reading-saint-mary-magdalene-80538.jpg'),
  manet: fmWork(QRC_D + 'manet-woman-reading-14591.jpg'),
  corot: fmWork(QRC_D + 'corot-interrupted-reading-81512.jpg')
};
function qrcBook(w, slot, title, by, line, where){
  const p = qrcWhole(w, slot, {x: 72, y: 140, w: 640, h: 700, ax: 0, ay: 0}), cx = p.x + p.w + 36;
  return {bg: FC.night, html: `${fmBrand(FC.pink)}${p.html}
    <div class="a" style="left:${cx}px;width:${1008 - cx}px;top:${p.y + p.h - 110}px">${fmCredit(w, true)}</div>
    <div class="a" style="left:72px;width:936px;top:900px"><p style="${BASK};font-style:italic;font-size:64px;line-height:1.1;letter-spacing:-.015em;color:${FC.rose}">${title}</p></div>
    <div class="a" style="left:72px;width:936px;top:988px">${qrcHead(by, 32, FC.pink, {ls: '-.01em', lh: 1.3})}</div>
    <div class="a" style="left:72px;width:800px;top:1048px">${qrcSup(line, FC.pink)}</div>
    <div class="a" style="left:72px;top:1176px">${qrcPill(where, FC.rose, FC.night)}</div>`};
}
fmtPost({id: 'qrc-classics', format: 'quiet-rec', keyword: 'NEWSLETTER',
  title: 'Old books for creative people',
  what: 'Night. Four classics about making art (Cennini, Leonardo, Vasari, Van Gogh\'s letters), each beside a public-domain painting of someone reading or drawing; a Rose pill says where to read it free.',
  note: 'Paintings public domain (Met, Art Institute of Chicago); no book covers used. Check before posting: Herringham\'s 1899 Cennini translation on the Internet Archive; Leonardo (Richter) and Vasari (de Vere) on Project Gutenberg; Van Gogh letters at vangoghletters.org.',
  cap: `Old books for creative people, all free to read online. Comment NEWSLETTER and we'll send you our newsletter: one good thing for your practice, in your inbox.\n\nCennini's handbook (around 1400): a working painter's advice, including drawing a little every day.\nLeonardo's notebooks: notes on light, shadow, faces and how to look.\nVasari's Lives of the Artists (1550, 1568): the first big book of artists' lives.\nVan Gogh's letters: colour, money, doubt and the work, mostly to his brother Theo.\n\nSave this for a slow day in the studio.\n\nThe paintings (all public domain):\n${fmCapCredit([QRC_RD.cover, QRC_RD.draw, QRC_RD.lady, QRC_RD.manet, QRC_RD.corot])}\n\n#ArtBooks #ArtHistory #ArtistsOnInstagram #VanGogh #ArtsToHeartsProject`,
  slides(){
    const s = 'fm_qrc-classics_', R = QRC_RD;
    return [
      qrcCover(FC.night, R.cover, s + '1', `Old books for ${qrcIt('creative people', FC.pink)}`, 'Four classics. All free to read online.', FC.rose, FC.pink, FC.pink, 'peony'),
      qrcPoint(FC.night, `Written long before Instagram, and still the best company on ${fmIt('a slow day in the studio.')}`, FC.rose, FC.pink),
      qrcBook(R.draw, s + '3', 'Il Libro dell\'Arte', 'Cennino Cennini, around 1400', 'A working painter\'s handbook: prepare your panel, mix your colours, and draw a little every day.', 'Free · Internet Archive'),
      qrcBook(R.lady, s + '4', 'The Notebooks', 'Leonardo da Vinci, written over about forty years', 'Notes he kept for himself on light, shadow, faces and how to look.', 'Free · Project Gutenberg'),
      qrcBook(R.manet, s + '5', 'Lives of the Artists', 'Giorgio Vasari, 1550 and 1568', 'The first big book of artists\' lives: rivalries, workshops, and how the work got made.', 'Free · Project Gutenberg'),
      qrcBook(R.corot, s + '6', 'The Letters', 'Vincent van Gogh, 1872 to 1890', 'Hundreds of letters, most to his brother Theo, about colour, money, doubt and the work.', 'Free · vangoghletters.org'),
      fmEnd({bg: 'night', head: 'One good thing for your practice, in your inbox.', sub: qrcNews, kw: 'NEWSLETTER'})
    ];
  }});
