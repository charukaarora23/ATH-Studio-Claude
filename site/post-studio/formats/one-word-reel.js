/* ATH Post Studio · FORMATS · One-word reel (format id 'one-word-reel'). Reference: @artlegado "MONET" (a video): one word fixed
   on screen over a fast run of one painter's works, about 5 s (2,540 likes, 311 shares, 264 saves).
   Translated inside the ATH guide:
   - the word stays in the same place, same size, on every beat (Inter Tight Medium caps, big-figure range, tight tracking)
   - the paintings are shown WHOLE on the reel's one surface (most are landscape: a 9:16 cover crop would cut them in half),
     each in the same window under the word, with a small credit; the cut lands on the beat (~0.4 s), the music is added in Instagram
   - ends on a 2-second card (guide, Motion): the monogram, one question for comments, the follow promise
   - three reels, three words: MONET (Black, White word), VAN GOGH (Black, Rose word), SNOW (Night, Rose word: December, many painters)
   Beats are frames() 1080x1920; the MP4 is encoded from the rendered beats (art/reels/<id>.mp4). Everything local is prefixed owr. */

const OWR_DIR = 'art/pd/';
const owrW = (path, title, artist) => { const w = fmWork(OWR_DIR + path + '.jpg'); return {...w, ...(title ? {title} : {}), ...(artist ? {artist} : {})}; };
const OWR_G = {black: {bg: FC.black, brand: FC.white, mono: 'white', head: FC.white, sub: 'rgba(255,255,255,.72)'},
  night: {bg: FC.night, brand: FC.pink, mono: 'peony', head: FC.rose, sub: FC.pink}};
// one beat: brand line, the word (fixed), the painting whole in the same window, its credit
function owrBeat(id, n, g, word, wc, fs, w){
  const slot = `fm_${id}_${n}`, u = bkPic(slot, w.img), b = fmFit(u, 936, 900);
  const x = Math.round(72 + (936 - b.w) / 2), y = 620;   // top edge fixed under the word, so only the painting changes on the cut
  return {bg: g.bg, label: n === 1 ? 'Beat 1 · reel cover' : 'Beat ' + n, html: `${fmBrand(g.brand, 262)}
    <p class="a" style="left:66px;top:326px;width:1000px;${T_MED};font-size:${fs}px;line-height:.85;letter-spacing:-.06em;text-transform:uppercase;white-space:nowrap;color:${wc}">${esc(word)}</p>
    ${ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)}
    <div class="a" style="left:${x}px;width:${Math.max(b.w, 600)}px;top:${y + b.h + 24}px">${fmCredit(w, true)}</div>`};
}
// the 2-second end card: monogram top centre, one question, the follow promise
function owrEnd(g, head, sub){
  return {bg: g.bg, label: 'End card (2 s)', html: `${fmMonoEnd(g.mono, 330)}
    <div class="a" style="left:110px;right:110px;top:560px;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:44px">
      <p style="${BASK};font-size:68px;line-height:1.2;color:${g.head === FC.white ? FC.white : FC.rose}">${head}</p>
      <div style="width:120px;border-top:2px solid ${FC.rose}"></div>
      <p style="${T_REG};font-size:36px;line-height:1.42;color:${g.sub}">${sub}</p></div>
    <p class="a c" style="left:0;right:0;top:1500px;${T_REG};font-size:28px;letter-spacing:.04em;color:${g.sub}">@artstoheartsproject</p>`};
}
const owrCap = (lead, works, audio, tags) => `${lead}\n\nWhich one stopped you? Tell us in the comments, and follow for more painters, one word at a time.\n\nAll public domain, with thanks to the museums that share them openly:\n${fmCapCredit(works)}\n\nAudio to add in Instagram: ${audio}\n\n${tags}`;
const owrNote = 'Paintings are public domain (Art Institute of Chicago, The Met). Add the music in Instagram (the MP4 has no audio). Beats ~0.4 s, end card 2 s.';

/* ---------- 1 · MONET (Black, White word) ---------- */
(() => {
  const id = 'owr-monet', g = OWR_G.black, M = p => owrW('monet/' + p);
  const W = [M('monet-water-lily-pond-87088'), M('monet-poppy-field-giverny-4783'), M('monet-houses-of-parliament-london-16584'), M('monet-cliff-walk-at-pourville-14620'),
    M('monet-stacks-of-wheat-end-of-day-autumn-14624'), M('monet-arrival-of-the-normandy-train-gare-saint-lazare-16571'), M('monet-bordighera-81537'), M('monet-branch-of-the-seine-near-giverny-mist-16564'),
    M('monet-the-beach-at-sainte-adresse-14598'), M('monet-rocks-at-port-goulphar-belle-le-20545'), owrW('osm-snow/monet-stacks-of-wheat-sunset-snow-effect-81545'), M('monet-the-artist-s-house-at-argenteuil-16554'),
    owrW('osm-flowers/monet-irises-4887'), M('monet-water-lilies-16568')];
  fmtPost({id, format: 'one-word-reel', title: 'MONET', video: `art/reels/${id}.mp4`,
    what: 'Reel, Black. MONET fixed in White over 14 of his paintings, each whole, ~0.4 s a beat (lilies, poppies, London fog, haystacks, the sea), then a 2-second question card.',
    note: owrNote,
    cap: owrCap('MONET. Fourteen paintings, one word.', W, 'a soft piano or ambient track from the Instagram library, cut on the beat (search "piano" or "Clair de Lune" for a public-domain classical piece).', '#ClaudeMonet #Monet #Impressionism #ArtHistory #ArtsToHeartsProject'),
    frames(){ return [...W.map((w, i) => owrBeat(id, i + 1, g, 'Monet', FC.white, 250, w)), owrEnd(g, 'Which one stopped&nbsp;you?', 'Follow for more painters, one word at a time.')]; }});
})();

/* ---------- 2 · VAN GOGH (Black, Rose word) ---------- */
(() => {
  const id = 'owr-vangogh', g = OWR_G.black, V = (p, t) => owrW('vangogh/gogh-' + p, t);
  const W = [V('self-portrait-with-a-straw-hat-obverse-the-potato-peele-436532', 'Self-Portrait with a Straw Hat'), V('irises-436528'), V('wheat-field-with-cypresses-436535'), V('the-bedroom-28560'),
    V('sunflowers-436524'), V('l-arl-sienne-madame-joseph-michel-ginoux-marie-julien-1-436529', "L'Arlésienne: Madame Joseph-Michel Ginoux"), V('cypresses-437980'), V('fishing-in-spring-the-pont-de-clichy-asni-res-109314'),
    V('oleanders-436530'), V('la-berceuse-woman-rocking-a-cradle-augustine-alix-pelli-437984', 'La Berceuse (Woman Rocking a Cradle)'), V('olive-trees-437998'), V('shoes-436533'), V('the-flowering-orchard-436527'), V('self-portrait-80607')];
  fmtPost({id, format: 'one-word-reel', title: 'VAN GOGH', video: `art/reels/${id}.mp4`,
    what: 'Reel, Black. VAN GOGH fixed in Rose over 14 of his paintings, each whole, ~0.4 s a beat, opening and closing on his self-portraits, then a 2-second question card.',
    note: owrNote,
    cap: owrCap('VAN GOGH. Fourteen paintings, one name.', W, 'a quiet string or piano piece from the Instagram library, cut on the beat.', '#VanGogh #VincentVanGogh #PostImpressionism #ArtHistory #ArtsToHeartsProject'),
    frames(){ return [...W.map((w, i) => owrBeat(id, i + 1, g, 'Van Gogh', FC.rose, 196, w)), owrEnd(g, 'Which one stopped&nbsp;you?', 'Follow for more painters, one word at a time.')]; }});
})();

/* ---------- 3 · SNOW (Night, Rose word): December, many painters ---------- */
(() => {
  const id = 'owr-snow', g = OWR_G.night, S = (p, t) => owrW('osm-snow/' + p, t);
  const W = [S('monet-stacks-of-wheat-sunset-snow-effect-81545'), S('hiroshige-kanbara-evening-snow-kanbara-yoru-no-yuki-from-the-25613', 'Kanbara: Evening Snow'), S('pissarro-snow-at-louveciennes-45838'),
    S('twachtman-icebound-72801'), S('hiroshige-snow-at-akabane-bridge-in-shiba-shiba-akabane-no-y-10932', 'Snow at Akabane Bridge in Shiba'), S('monet-sandvika-norway-86998'), S('bellows-love-of-winter-109780'),
    S('hokusai-cranes-on-snow-covered-pine-21720', 'Cranes on Snow-Covered Pine'), S('pissarro-rabbit-warren-at-pontoise-snow-20530'), S('sargent-mannequin-in-the-snow-12131'),
    S('hiroshige-snow-at-benzaiten-shrine-in-inokashira-pond-inokas-19040', 'Snow at Benzaiten Shrine in Inokashira Pond'), S('farge-snow-field-morning-roxbury-62393'), S('monet-stack-of-wheat-snow-effect-overcast-day-16560')];
  fmtPost({id, format: 'one-word-reel', title: 'SNOW', video: `art/reels/${id}.mp4`,
    what: 'Reel, Night (December). SNOW fixed in Rose over 13 snow paintings and prints by Monet, Hiroshige, Pissarro, Twachtman, Bellows, Hokusai, Sargent and La Farge, each whole, then a 2-second question card.',
    note: owrNote,
    cap: owrCap('SNOW. Eight painters, one word, for December.', W, 'a gentle winter piano piece from the Instagram library (or Satie\'s "Gymnopédie No. 1"), cut on the beat.', '#SnowPainting #WinterArt #ArtHistory #Hiroshige #ArtsToHeartsProject'),
    frames(){ return [...W.map((w, i) => owrBeat(id, i + 1, g, 'Snow', FC.rose, 250, w)), owrEnd(g, 'Which one stopped&nbsp;you?', 'Follow for more painters, one word at a time.')]; }});
})();
