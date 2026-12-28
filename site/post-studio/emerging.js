// 100 Emerging Artists of 2027 (open call, Dec 11 2026): the owner's approved template (Variation 7 → 18) as a call in the studio.
// Calls with style:'emerging' get their own 15 feed posts + 4 single graphics in this look:
// three colours only (dark purple, mauve, light pink, white text), Instrument Serif titles + Inter Tight, ATH PROJECT monogram top-left,
// OPEN CALL FOR ARTISTS top-right, the comment trigger at the bottom, a credit on every artwork. Facts only from the owner's 2027 details PDF.
// No book mockups (real photoshoots only), no Sonia Borrell quote (owner Dec 11), no fee, keyword 100.

const EM = {P:'#2A1530', M:'#8E6B94', K:'#FAD2E1', W:'#FFFFFF'};
(() => { const st = document.createElement('style'); st.textContent = `
.em-root{position:absolute;inset:0}.em-root p{margin:0}
.em-root .em-is{font-family:"IS",serif;font-weight:400;letter-spacing:-.01em}
.em-root .em-lab{font:500 20px/1 "ATH Tight",sans-serif;letter-spacing:.2em;text-transform:uppercase}
.em-root .em-pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;font:500 32px/1 "ATH Tight",sans-serif;padding:22px 36px;white-space:nowrap}
.em-root .em-cr{font:400 19px/1.3 "ATH Tight",sans-serif}.em-root .em-cr i{font-family:"IS",serif;font-size:22px}
.em-root .em-art{background-size:contain;background-repeat:no-repeat;background-position:center}`; document.head.appendChild(st); })();

const emKW = () => (typeof KW === 'function' ? KW() : state.keyword) || '100';
const EMART = n => `art/emerging/e${n}.jpg`, EMHEAD = n => `art/emerging/h${n}.jpg`, EMSH = f => `art/emerging/${f}.jpg`;
const EMCR = {'002':['January, ruminations, pullas and torttis','Ajita Roy'], '003':['La Espera','Alejandra Caicedo'], '005':['Chien à la touche rouge','Alessandra Nunziante'],
  '006':['Sea Muse','Alessandra Russo'], '008':['Fragile Power','Alyona Siergieieva'], '009':['Weightless Trust','Anastasiia Gladkova'], '012':['Guided','Annalena Ouwens'],
  '013':['Will and Desire','Augustina Droze'], '020':['Voyage in Gold','Catarina Diaz'], '024':['Moth Girl | Reflection','Christine Deschenes']};
const emCredit = (n, col, pos) => `<p class="a em-cr" style="${CR_HIDE}${pos};color:${col}"><i>${EMCR[n][0]}</i> · ${EMCR[n][1]}</p>`;
const emT = g => g === EM.K ? {fg:EM.P, logo:'plum', pb:EM.P, pf:EM.K, line:'rgba(42,21,48,.2)'}
  : g === EM.M ? {fg:EM.W, logo:'white', pb:EM.P, pf:EM.K, line:'rgba(255,255,255,.35)'}
  : {fg:EM.K, logo:'pink', pb:EM.K, pf:EM.P, line:'rgba(250,210,225,.25)'};
const emIT = 'font-family:\'ATH Tight\',sans-serif';
// the frame on every slide (covers carry the trigger as a corner button instead of the bottom line)
const emFrame = (g, photo, cover) => { const t = emT(g), c = photo ? EM.W : t.fg, sh = photo ? 'text-shadow:0 1px 10px rgba(0,0,0,.45);' : '';
  return `<img class="a" src="brand/monogram-${photo ? 'white' : t.logo}.svg" style="left:60px;top:46px;height:58px;z-index:9" alt="ATH">
  <p class="a em-lab" style="right:60px;top:66px;color:${c};${sh}z-index:9">Open call for artists</p>
  ${cover ? `<div class="a" style="left:60px;bottom:44px;z-index:9"><span class="em-pill" style="background:${EM.K};color:${EM.P};font-size:26px;padding:15px 28px">Comment ${emKW()} to apply →</span></div>`
  : `<p class="a" style="left:60px;bottom:52px;font:400 23px/1 'ATH Tight',sans-serif;color:${t.fg};z-index:9">Comment <b style="font-weight:600;letter-spacing:.04em">${emKW()}</b> below to apply and find out more</p>
  <p class="a" style="right:60px;bottom:48px;font:400 30px/1 'ATH Tight',sans-serif;color:${t.fg};z-index:9">→</p>`}`; };
const emSlide = (g, inner, photo, cover) => ({bg: g, html: `<div class="em-root">${inner}${emFrame(g, photo, cover)}</div>`});
const emRow = (t, items) => items.map(([h, d]) => `<div style="border-top:2px solid ${t.line};padding:22px 0 24px"><p style="font:500 34px/1.2 'ATH Tight',sans-serif;color:${t.fg}">${h}</p>${d ? `<p style="margin-top:8px;font:400 25px/1.4 'ATH Tight',sans-serif;color:${t.fg};opacity:.8">${d}</p>` : ''}</div>`).join('');
const emHead = (t, kick, h, top = 170) => `${kick ? `<p class="a em-lab" style="left:72px;top:${top}px;color:${t.fg};opacity:.8">${kick}</p>` : ''}<p class="a em-is" style="left:72px;right:72px;top:${kick ? top + 42 : top}px;font-size:84px;line-height:1;color:${t.fg}">${h}</p>`;
const emDate = () => 'Deadline 25 January 2027';

// ---------- slide templates ----------
const EMS = {
  // full-bleed artwork cover, even plum layer, big Instrument Serif title, corner button
  cover: o => emSlide(EM.P, `
    <div class="a" data-nolabel style="inset:0;background:url(${EMART(o.art)}) ${o.pos || 'center 30%'}/cover"></div>
    <div class="a" style="inset:0;background:rgba(30,14,36,${o.ov || .6})"></div>
    <p class="a em-is" style="left:60px;right:60px;top:${o.kTop || 250}px;text-align:center;font-size:64px;font-style:italic;color:${EM.K};text-shadow:0 2px 18px rgba(15,6,20,.75)">${o.kick}</p>
    <p class="a em-is" style="left:50px;right:50px;top:${o.top || 335}px;text-align:center;font-size:${o.size || 176}px;line-height:.92;letter-spacing:-.02em;color:${EM.W};text-shadow:0 3px 34px rgba(15,6,20,.85)">${o.head}</p>
    <p class="a" style="left:60px;right:60px;top:${o.subTop || 850}px;text-align:center;font:400 32px/1.3 'ATH Tight',sans-serif;color:${EM.W};text-shadow:0 1px 16px rgba(15,6,20,.95)">${o.sub}</p>
    ${emCredit(o.art, EM.W, 'right:60px;bottom:60px;text-shadow:0 1px 8px rgba(0,0,0,.6)')}`, true, true),
  // countdown cover: the number is the headline
  count: o => emSlide(EM.P, `
    <div class="a" data-nolabel style="inset:0;background:url(${EMART(o.art)}) ${o.pos || 'center 30%'}/cover"></div>
    <div class="a" style="inset:0;background:rgba(30,14,36,.64)"></div>
    <p class="a em-is" style="left:60px;right:60px;top:230px;text-align:center;font-size:64px;font-style:italic;color:${EM.K};text-shadow:0 2px 18px rgba(15,6,20,.75)">${o.kick}</p>
    <p class="a em-is" style="left:0;right:0;top:300px;text-align:center;font-size:420px;line-height:.9;letter-spacing:-.03em;color:${EM.W};text-shadow:0 3px 34px rgba(15,6,20,.85)">${o.n}</p>
    <p class="a em-is" style="left:60px;right:60px;top:690px;text-align:center;font-size:96px;line-height:1;color:${EM.W};text-shadow:0 3px 30px rgba(15,6,20,.85)">${o.unit}</p>
    <p class="a" style="left:60px;right:60px;top:850px;text-align:center;font:400 32px/1.3 'ATH Tight',sans-serif;color:${EM.W};text-shadow:0 1px 16px rgba(15,6,20,.95)">${o.sub}</p>
    ${emCredit(o.art, EM.W, 'right:60px;bottom:60px;text-shadow:0 1px 8px rgba(0,0,0,.6)')}`, true, true),
  about: g => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'About the book', 'A book that records <i>who’s next</i>')}
    <div class="a" data-nolabel style="left:72px;top:440px;width:420px;height:620px;border-radius:14px;background:url(${EMSH('shoot26_65855')}) center/cover"></div>
    <div class="a" style="left:530px;right:72px;top:440px;color:${t.fg}">
      <p style="font:400 31px/1.42 'ATH Tight',sans-serif">100 Emerging Artists is an international publishing and curatorial project by Arts to Hearts Project, founded in 2024.</p>
      <p style="margin-top:26px;font:400 31px/1.42 'ATH Tight',sans-serif">Every year, one book brings together <b style="font-weight:600">100 artists from around the world</b>, chosen for the individuality of their work, not their following.</p>
    </div>
    <p class="a em-cr" style="left:72px;top:1076px;color:${t.fg}">100 Emerging Artists of 2026, third edition</p>`); },
  books: g => { const t = emT(g), sh = {2024:'shoot24_charuka-book1343', 2025:'shoot25_26147', 2026:'shoot26_cover'}; return emSlide(g, `
    <p class="a em-is" style="left:60px;right:60px;top:170px;text-align:center;font-size:92px;line-height:1;color:${t.fg}">Three editions in print.<br><i>The fourth starts now.</i></p>
    <div class="a" style="left:72px;right:72px;top:450px;display:flex;gap:24px">${[2024, 2025, 2026].map(y => `<div style="flex:1"><div data-nolabel style="height:420px;border-radius:14px;background:url(${EMSH(sh[y])}) center/cover"></div><p style="margin-top:16px;font:400 26px/1.3 'ATH Tight',sans-serif;color:${t.fg}">${y}<br><span style="opacity:.7">${{2024:'First edition', 2025:'Second edition', 2026:'Third edition'}[y]}</span></p></div>`).join('')}</div>
    <div class="a" style="left:0;right:0;top:1060px;text-align:center"><span class="em-pill" style="background:${t.pb};color:${t.pf}">2027 · the fourth book is open</span></div>`); },
  inside: g => { const t = emT(g); return emSlide(g, `
    <p class="a em-is" style="left:72px;right:72px;top:170px;font-size:84px;line-height:1;color:${t.fg}">Inside the <i>2026 book</i></p>
    <p class="a" style="left:72px;right:72px;top:270px;font:400 28px/1.4 'ATH Tight',sans-serif;color:${t.fg};opacity:.85">Every selected artist receives a two-page feature: their artwork, their name and their story, in print.</p>
    <div class="a" data-nolabel style="left:72px;top:380px;width:455px;height:690px;border-radius:14px;background:url(${EMSH('shoot26_65859')}) center/cover"></div>
    <div class="a" data-nolabel style="left:553px;top:380px;width:455px;height:690px;border-radius:14px;background:url(${EMSH('shoot26_65860')}) center/cover"></div>
    <p class="a em-cr" style="${CR_HIDE}left:72px;top:1090px;color:${t.fg}">Eleonora Cianfermi and Jo Crane in <i>100 Emerging Artists of 2026</i></p>`); },
  why: g => { const t = emT(g); return emSlide(g, `
    <p class="a em-lab" style="left:0;right:0;top:300px;text-align:center;color:${t.fg};opacity:.85">Why a book</p>
    <p class="a em-is" style="left:70px;right:70px;top:360px;text-align:center;font-size:104px;line-height:1;color:${t.fg}">A post lasts a day.<br><i>A book stays.</i></p>
    <p class="a" style="left:130px;right:130px;top:650px;text-align:center;font:400 32px/1.45 'ATH Tight',sans-serif;color:${t.fg};opacity:.9">Your work, documented in a professionally produced book: something to revisit, share and keep as part of your professional journey.</p>`); },
  curators: g => { const t = emT(g); return emSlide(g, `
    <p class="a em-is" style="left:72px;right:72px;top:170px;font-size:88px;line-height:1;color:${t.fg}">Our past <i>curators</i></p>
    <div class="a" style="left:72px;right:72px;top:330px">${[['2024','Kristin Hjellegjerde','Founder, Kristin Hjellegjerde Gallery · London, Berlin, West Palm Beach'],['2025','Eliza Ali','Founder and Editor in Chief, ART SHE SAYS'],['2026','Sonia Borrell','Art collector and curator, founder of the Tryson Collection']].map(([y, n, r]) => `<div style="border-top:2px solid ${t.line};padding:30px 0 36px"><p class="em-lab" style="margin-bottom:14px;color:${t.fg};opacity:.85">${y} edition</p><p class="em-is" style="font-size:80px;line-height:1;color:${t.fg}">${n}</p><p style="margin-top:12px;font:400 24px/1.35 'ATH Tight',sans-serif;color:${t.fg};opacity:.75">${r}</p></div>`).join('')}</div>`); },
  winner26: g => { const t = emT(g); return emSlide(g, `
    <p class="a em-lab" style="left:72px;top:170px;color:${t.fg};opacity:.85">2026 · USD 1,000 award winner</p>
    <p class="a em-is" style="left:72px;right:72px;top:210px;font-size:96px;line-height:1;color:${t.fg}">Augustina Droze</p>
    <div class="a em-art" data-nolabel style="left:72px;right:72px;top:360px;height:640px;background-image:url(${EMART('013')})"></div>
    ${emCredit('013', t.fg, 'left:72px;top:1018px')}
    <div class="a" data-nolabel style="left:72px;top:1080px;width:100px;height:100px;border-radius:50%;background:url(${EMHEAD('013')}) center/cover"></div>
    <p class="a" style="left:196px;top:1098px;font:400 24px/1.35 'ATH Tight',sans-serif;color:${t.fg}">Read her interview in the 2026 book:<br><i style="font-family:IS;font-size:30px">I Am the Lion and the Rabbit in My Own Story</i></p>`); },
  winner25: g => { const t = emT(g); return emSlide(g, `
    <p class="a em-lab" style="left:72px;top:170px;color:${t.fg};opacity:.85">2025 · Award winner</p>
    <p class="a em-is" style="left:72px;right:72px;top:210px;font-size:96px;line-height:1;color:${t.fg}">Shaina Kasztelan</p>
    <div class="a em-art" data-nolabel style="left:72px;right:72px;top:360px;height:640px;background-image:url(art/emerging/w25a.jpg)"></div>
    <p class="a em-cr" style="${CR_HIDE}left:72px;top:1018px;color:${t.fg}"><i>This Is My Happy Place</i> · Shaina Kasztelan · mixed media assemblage, 2024</p>
    <div class="a" data-nolabel style="left:72px;top:1080px;width:100px;height:100px;border-radius:50%;background:url(art/emerging/hw25.jpg) center/cover"></div>
    <p class="a" style="left:196px;right:72px;top:1098px;font:400 24px/1.35 'ATH Tight',sans-serif;color:${t.fg}">From her interview in the 2025 book:<br><i style="font-family:IS;font-size:30px">“My work is intended to provoke a visceral response.”</i></p>`); },
  artists: g => { const t = emT(g), f = [['002','Ajita Roy'],['003','Alejandra Caicedo'],['004','Aleksandra Dziadzio'],['006','Alessandra Russo'],['009','Anastasiia Gladkova'],['011','Anna Sobkowiak'],['014','Ava Reynolds'],['017','Bijal Ghelani'],['022','Cheyenne Davis'],['023','Christina Bruce'],['027','D.J. Horton'],['028','Dan McGarrah']];
    return emSlide(g, `
    <p class="a em-is" style="left:72px;right:72px;top:170px;font-size:84px;line-height:1;color:${t.fg}">Meet some of our <i>2026 artists</i></p>
    <div class="a" style="left:72px;right:72px;top:340px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px 22px">${f.map(([n, nm]) => `<div><div data-nolabel style="aspect-ratio:1;border-radius:16px;background:url(${EMHEAD(n)}) center 25%/cover"></div><p style="margin-top:10px;font:400 19px/1.2 'ATH Tight',sans-serif;color:${t.fg}">${nm}</p></div>`).join('')}</div>`); },
  // one artwork whole, big, with its credit
  plate: (g, n, kick, line) => { const t = emT(g); return emSlide(g, `
    <p class="a em-lab" style="left:72px;top:170px;color:${t.fg};opacity:.85">${kick}</p>
    ${line ? `<p class="a em-is" style="left:72px;right:72px;top:212px;font-size:64px;line-height:1.02;color:${t.fg}">${line}</p>` : ''}
    <div class="a em-art" data-nolabel style="left:72px;right:72px;top:${line ? 360 : 230}px;bottom:200px;background-image:url(${EMART(n)})"></div>
    ${emCredit(n, t.fg, 'left:72px;right:72px;bottom:150px;text-align:center')}`); },
  theme: (g, n = '020') => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'The theme', 'Open. <i>Bring the work that feels closest to you.</i>')}
    <p class="a" style="left:72px;right:440px;top:500px;font:400 29px/1.45 'ATH Tight',sans-serif;color:${t.fg}">A personal experience, a subject you have explored for years, or a new direction you have just found.</p>
    <p class="a" style="left:72px;right:440px;top:720px;font:400 29px/1.45 'ATH Tight',sans-serif;color:${t.fg}">Work from your existing collection is welcome.</p>
    <div class="a em-art" data-nolabel style="left:680px;right:72px;top:470px;height:560px;background-image:url(${EMART(n)})"></div>
    ${emCredit(n, t.fg, 'left:680px;right:60px;top:1046px')}`); },
  discover: g => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'What we hope to discover', 'Work that <i>is you</i>')}
    <div class="a" style="left:72px;right:72px;top:420px">${emRow(t, [['Your own voice', 'A genuine sense of what you care about and how you work.'], ['Your current practice', 'What you are exploring now, and where your work is going.'], ['A personal perspective', 'Your experiences, observations and way of seeing the world.'], ['Originality and intention', 'Thought in the concept, the making and the medium.'], ['Work you are proud of', 'The piece you would want to see in print.']])}</div>`); },
  prizes: g => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'Three award winners', 'First prize: <i>USD 500</i>')}
    <div class="a" style="left:72px;right:72px;top:420px">${emRow(t, [['A custom glass trophy and a 4-page feature in the book', ''], ['An exclusive interview on the Arts to Hearts website', ''], ['An Artsy listing and a website feature', ''], ['Promotion to our 200,000+ followers, and a newsletter feature', '']])}</div>
    <p class="a" style="left:72px;right:72px;top:1000px;font:400 27px/1.45 'ATH Tight',sans-serif;color:${t.fg};opacity:.85">Second and third prize winners receive all of the above, without the cash award.</p>`); },
  every: g => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'If you are selected', 'Two pages that are <i>yours</i>')}
    <div class="a" style="left:72px;right:72px;top:430px">${emRow(t, [['A two-page feature in 100 Emerging Artists of 2027', 'Your artwork, your name and your story, in print.'], ['An official Certificate of Selection', 'Recognising your place in the fourth edition.'], ['A Participation Certificate for every applicant', 'Everyone who applies is acknowledged.']])}</div>`); },
  elig: g => { const t = emT(g); return emSlide(g, `
    ${emHead(t, 'Who can apply', 'Eligibility')}
    <p class="a em-is" style="left:72px;right:72px;top:310px;font-size:52px;font-style:italic;line-height:1;color:${t.fg}">Every medium. Every country.</p>
    <p class="a" style="left:72px;right:72px;top:420px;font:400 30px/1.5 'ATH Tight',sans-serif;color:${t.fg}">Painting, sculpture, photography, installation, digital media, mixed media, performance, textile, conceptual work and more.</p>
    <div class="a" style="left:72px;right:72px;top:620px">${emRow(t, [['Artists based anywhere in the world', ''], ['All genders, 18 and over', ''], ['No degree, exhibition history or gallery needed', ''], ['Original work only. No AI-generated work', '']])}</div>`); },
  // a list slide: title + rows
  list: (g, kick, head, rows, top = 420) => { const t = emT(g); return emSlide(g, `${emHead(t, kick, head)}<div class="a" style="left:72px;right:72px;top:${top}px">${emRow(t, rows)}</div>`); },
  // a question and its answer
  qa: (g, q, a) => { const t = emT(g); return emSlide(g, `
    <div class="a" style="left:72px;right:110px;top:330px">
      <p class="em-lab" style="color:${t.fg};opacity:.8">Your question</p>
      <p class="em-is" style="margin-top:28px;font-size:96px;line-height:1.02;color:${t.fg}">${q}</p>
      <p style="margin-top:56px;padding-top:36px;border-top:2px solid ${t.line};font:400 34px/1.45 'ATH Tight',sans-serif;color:${t.fg}">${a}</p>
    </div>`); },
  // one big statement in the middle
  say: (g, kick, line, sub) => { const t = emT(g); return emSlide(g, `
    <p class="a em-lab" style="left:0;right:0;top:330px;text-align:center;color:${t.fg};opacity:.85">${kick}</p>
    <p class="a em-is" style="left:80px;right:80px;top:390px;text-align:center;font-size:100px;line-height:1.02;color:${t.fg}">${line}</p>
    ${sub ? `<p class="a" style="left:130px;right:130px;top:720px;text-align:center;font:400 32px/1.45 'ATH Tight',sans-serif;color:${t.fg};opacity:.9">${sub}</p>` : ''}`); },
  // numbered steps
  steps: (g, kick, head, items) => { const t = emT(g); return emSlide(g, `${emHead(t, kick, head)}
    <div class="a" style="left:72px;right:72px;top:420px">${items.map((x, i) => `<div style="display:flex;gap:30px;align-items:baseline;border-top:2px solid ${t.line};padding:22px 0 24px"><span class="em-is" style="font-size:60px;line-height:1;color:${t.fg};min-width:44px">${i + 1}</span><div><p style="font:500 34px/1.2 'ATH Tight',sans-serif;color:${t.fg}">${x[0]}</p>${x[1] ? `<p style="margin-top:8px;font:400 25px/1.4 'ATH Tight',sans-serif;color:${t.fg};opacity:.8">${x[1]}</p>` : ''}</div></div>`).join('')}</div>`); },
  apply: (g, line) => { const t = emT(g); return emSlide(g, `
    <p class="a em-is" style="left:60px;right:60px;top:220px;text-align:center;font-size:96px;line-height:1;color:${t.fg}">${line || 'Be one of the<br><i>100 Emerging Artists</i><br>of 2027'}</p>
    <div class="a" style="left:0;right:0;top:600px;display:flex;flex-direction:column;align-items:center;gap:20px">
      <span class="em-pill" style="background:${t.pb};color:${t.pf};font-size:40px;padding:26px 44px">Comment ${emKW()} below</span>
      <span class="em-pill" style="border:2px solid ${t.fg};color:${t.fg}">We send you the link by DM</span>
      <span class="em-pill" style="border:2px solid ${t.fg};color:${t.fg}">Submit your work</span>
    </div>
    <p class="a" style="left:0;right:0;top:960px;text-align:center;font:500 32px/1.4 'ATH Tight',sans-serif;color:${t.fg}">Deadline: 25 January 2027<br><span style="font-weight:400;opacity:.8">Or apply through the link in bio</span></p>`); },
};
const { P: eP, M: eM, K: eK } = EM;
const EM_TITLE = '100 Emerging<br>Artists<br>of 2027';

// ---------- captions ----------
const emTags = () => (state.hashtags || '#100EmergingArtists #CallForArtists #OpenCall #EmergingArtists #ArtBook #CallForArtists2027 #ArtsToHeartsProject').trim();
const emCap = body => `${body}

Comment “${emKW()}” and we’ll send you the link, or apply through the link in bio.
Deadline: 25 January 2027.

${emTags()}`;

// ---------- the month ----------
const EM_POSTS = () => [
 {left:30, title:'Launch', kind:'Carousel', slides:() => [
   EMS.cover({art:'003', kick:'We are looking for', head:EM_TITLE, sub:'The fourth book in our series · Deadline 25 January 2027', ov:.64}),
   EMS.about(eK), EMS.books(eP), EMS.inside(eK), EMS.why(eM), EMS.curators(eP), EMS.winner26(eK), EMS.winner25(eP), EMS.artists(eK), EMS.theme(eM), EMS.discover(eP), EMS.prizes(eK), EMS.every(eP), EMS.elig(eK), EMS.apply(eP)],
  caption:() => emCap(`Open call for artists: 100 Emerging Artists of 2027. We are looking for 100 emerging artists from around the world for the fourth edition of our book.

Every selected artist receives a two-page feature in print and an official Certificate of Selection. Three award winners: the first prize is USD 500, a custom glass trophy and a 4-page feature in the book.

The theme is Open: bring the work that feels closest to you. Every medium, every country, 18 and over. No degree, exhibition history or gallery needed.`)},

 {left:28, title:'What you can submit', kind:'Carousel · theme', slides:() => [
   EMS.cover({art:'020', kick:'The theme for 2027', head:'Open', size:260, top:380, sub:'Bring the work that feels closest to you · Deadline 25 January 2027'}),
   EMS.theme(eK, '006'),
   EMS.list(eP, 'Any medium', 'Every way of <i>making</i>', [['Painting and drawing', ''], ['Sculpture and installation', ''], ['Photography and digital media', ''], ['Mixed media and textile', ''], ['Performance and conceptual work', '']]),
   EMS.plate(eK, '009', 'From the 2026 edition', 'A personal experience'),
   EMS.plate(eM, '005', 'From the 2026 edition', 'A subject explored for years'),
   EMS.plate(eK, '024', 'From the 2026 edition', 'Work you already made is welcome'),
   EMS.apply(eP)],
  caption:() => emCap(`What can you submit to 100 Emerging Artists of 2027? The theme is Open.

A personal experience, a subject you have explored for years, or a new direction you have just found. Work from your existing collection is welcome.

Painting, sculpture, photography, installation, digital media, mixed media, performance, textile, conceptual work and more. Original work only, no AI.`)},

 {left:26, title:'Inside the book', kind:'Carousel · proof', slides:() => [
   EMS.cover({art:'013', ov:.7, kick:'Inside the 2026 book', head:'Two pages<br>that are<br>yours', size:170, sub:'What every selected artist receives · Deadline 25 January 2027'}),
   EMS.inside(eP), EMS.about(eK), EMS.books(eP), EMS.every(eK), EMS.apply(eP)],
  caption:() => emCap(`A look inside 100 Emerging Artists of 2026, the third edition.

Every selected artist receives a two-page feature: their artwork, their name and their story, in print. Applications are now open for the fourth book.`)},

 {left:24, title:'Your questions, answered', kind:'Carousel · questions', slides:() => [
   EMS.cover({art:'012', kick:'Your questions', head:'Answered', size:220, top:400, sub:'100 Emerging Artists of 2027 · Deadline 25 January 2027'}),
   EMS.qa(eK, 'Do I need a degree or a gallery?', 'No. No degree, exhibition history or gallery representation is needed.'),
   EMS.qa(eP, 'Can I send work I already made?', 'Yes. Work from your existing collection is welcome.'),
   EMS.qa(eM, 'Is there a theme?', 'The theme is Open. Bring the work that feels closest to you.'),
   EMS.qa(eK, 'Who can apply?', 'Artists based anywhere in the world, of all genders, aged 18 and over. Every medium.'),
   EMS.qa(eP, 'Can I use AI?', 'No. Original work only. AI-generated work is not eligible.'),
   EMS.apply(eK)],
  caption:() => emCap(`Your questions about 100 Emerging Artists of 2027:

Do I need a degree or a gallery? No.
Can I send work I already made? Yes.
Is there a theme? Open.
Who can apply? Artists anywhere in the world, all genders, 18+.
Can I use AI? No, original work only.`)},

 {left:21, title:'Published artists', kind:'Carousel · proof', slides:() => [
   EMS.cover({art:'008', kick:'From our past editions', head:'Artists<br>we have<br>published', size:170, sub:'Three books, hundreds of artists · Deadline 25 January 2027'}),
   EMS.artists(eK), EMS.winner26(eP), EMS.winner25(eK), EMS.plate(eP, '009', 'From the 2026 edition'), EMS.plate(eK, '002', 'From the 2026 edition'), EMS.apply(eP)],
  caption:() => emCap(`Meet some of the artists we have published in 100 Emerging Artists, and our award winners: Augustina Droze (2026) and Shaina Kasztelan (2025).

The fourth book is open now.`)},

 {left:18, title:'Photograph your art for print', kind:'Carousel · education', slides:() => [
   EMS.cover({art:'005', kick:'Before you submit', head:'Photograph<br>your work<br>for print', size:170, sub:'Five steps, any phone. Save this.'}),
   EMS.steps(eK, 'Photo tips', 'Your phone <i>is enough</i>', [['Use daylight.', 'Near a window, out of direct sun. Avoid flash and yellow indoor light.'], ['Shoot straight on.', 'Camera parallel to the work, centred, so nothing looks tilted.'], ['Fill the frame.', 'Crop to the artwork only. No walls, easels or hands.'], ['Keep true colour.', 'No filters. Compare the photo to the artwork.'], ['Send it large.', 'The highest resolution you have. Print needs detail.']]),
   EMS.plate(eP, '006', 'What the jury should see', 'The work, nothing else'),
   EMS.apply(eK, 'Photos ready?<br><i>Submit them.</i>')],
  caption:() => emCap(`How to photograph your work for 100 Emerging Artists of 2027:

1. Daylight, near a window, no flash
2. Straight on, centred
3. Crop to the artwork only
4. No filters
5. Send it large

Save this for your submission.`)},

 {left:15, title:'Halfway: the call at a glance', kind:'Carousel · the brief', slides:() => [
   EMS.cover({art:'024', kick:'Halfway there', head:EM_TITLE, sub:'The call at a glance · Deadline 25 January 2027'}),
   EMS.list(eK, 'At a glance', 'The call in <i>one page</i>', [['Deadline', '25 January 2027'], ['Theme', 'Open. Existing work welcome.'], ['Selected', '100 artists, a two-page feature each'], ['Awards', 'Three winners. First prize USD 500'], ['Who', 'Every medium, every country, 18 and over']]),
   EMS.prizes(eP), EMS.elig(eK), EMS.apply(eP)],
  caption:() => emCap(`Halfway through the call. 100 Emerging Artists of 2027 at a glance:

Deadline: 25 January 2027
Theme: Open, existing work welcome
100 artists selected, a two-page feature each
Three awards, first prize USD 500
Every medium, every country, 18+`)},

 {left:13, title:'From submission to print', kind:'Carousel · artist story', slides:() => [
   EMS.cover({art:'009', kick:'Step by step', head:'From your<br>studio<br>to print', size:170, sub:'How 100 Emerging Artists comes together'}),
   EMS.steps(eK, 'Step by step', 'How it <i>works</i>', [[`Comment ${emKW()}.`, 'We send you the link by DM, or use the link in bio.'], ['Submit your work.', 'Before 25 January 2027.'], ['The jury reviews every entry.', 'Looking for work that is you.'], ['100 artists are selected.', 'Each receives a Certificate of Selection.'], ['Your two pages go to print.', 'Your artwork, your name and your story.']]),
   EMS.inside(eP), EMS.apply(eK)],
  caption:() => emCap(`From submission to print, step by step:

1. Comment “${emKW()}” for the link
2. Submit your work before 25 January 2027
3. The jury reviews every entry
4. 100 artists are selected
5. Your two pages go to print`)},

 {left:11, title:'How selection works', kind:'Carousel · trust', slides:() => [
   EMS.cover({art:'002', kick:'How we select', head:'Your work,<br>not your<br>following', size:170, sub:'What the jury looks for · Deadline 25 January 2027'}),
   EMS.say(eK, 'How we choose', 'Chosen for <i>the individuality of their work</i>', 'Every year, one book brings together 100 artists from around the world, chosen for the individuality of their work, not their following.'),
   EMS.discover(eP), EMS.curators(eK), EMS.apply(eP)],
  caption:() => emCap(`How selection works for 100 Emerging Artists of 2027.

We choose 100 artists for the individuality of their work, not their following. We hope to discover your own voice, your current practice, a personal perspective, originality and intention, and work you are proud of.`)},

 {left:9, title:'Prepare your submission', kind:'Carousel · checklist', slides:() => [
   EMS.count({art:'006', kick:'Get ready', n:'9', unit:'days left', sub:'100 Emerging Artists of 2027 · Deadline 25 January 2027'}),
   EMS.list(eK, 'Before you submit', 'Your <i>checklist</i>', [['Choose your strongest work', ''], ['Photograph it in daylight, straight on', ''], ['Note title, medium and size', ''], ['Add your name and country', ''], [`Comment ${emKW()} for the link`, '']]),
   EMS.discover(eP), EMS.apply(eK)],
  caption:() => emCap(`9 days left. What to get ready for 100 Emerging Artists of 2027:

☐ Choose your strongest work
☐ Photograph it in daylight
☐ Note title, medium and size
☐ Add your name and country`)},

 {left:7, title:'One week left', kind:'Carousel · countdown', slides:() => [
   EMS.count({art:'003', kick:'One week left', n:'7', unit:'days left', sub:'100 Emerging Artists of 2027 · Deadline 25 January 2027'}),
   EMS.every(eK), EMS.prizes(eP), EMS.books(eK), EMS.apply(eP, 'One week to<br><i>apply</i>')],
  caption:() => emCap(`One week left to apply to 100 Emerging Artists of 2027.

Every selected artist receives a two-page feature in print and a Certificate of Selection. Three award winners, first prize USD 500.`)},

 {left:6, title:'Five mistakes to avoid', kind:'Carousel · education', slides:() => [
   EMS.cover({art:'012', kick:'Before you submit', head:'Five<br>mistakes<br>to avoid', size:170, sub:'All easy to fix before the deadline'}),
   EMS.steps(eK, 'Avoid this', 'Easy to <i>fix</i>', [['A blurry or tilted photo.', 'The jury can only judge what they can see.'], ['Filters and editing.', 'If the colours are wrong, the work is misread.'], ['Work without your voice.', 'Send work that shows who you are.'], ['Holding back your best work.', 'Send the piece you are proudest of.'], ['Waiting for the last day.', 'Give yourself time to check.']]),
   EMS.apply(eP)],
  caption:() => emCap(`Five mistakes we see in submissions:

1. A blurry or tilted photo
2. Filters and editing
3. Work without your voice
4. Holding back your best work
5. Waiting for the last day`)},

 {left:4, title:'Why artists apply', kind:'Carousel · value', slides:() => [
   EMS.cover({art:'020', kick:'Why artists apply', head:'A post lasts<br>a day. <i>A book<br>stays.</i>', size:150, sub:'100 Emerging Artists of 2027 · Deadline 25 January 2027'}),
   EMS.why(eK), EMS.every(eP), EMS.prizes(eK), EMS.winner26(eP), EMS.apply(eK)],
  caption:() => emCap(`Why artists apply to 100 Emerging Artists.

A post lasts a day. A book stays: your work, documented in a professionally produced book, something to revisit, share and keep as part of your professional journey.`)},

 {left:2, title:'48 hours: last questions', kind:'Carousel · questions', slides:() => [
   EMS.count({art:'024', kick:'Last 48 hours', n:'48', unit:'hours left', sub:'100 Emerging Artists of 2027 · Deadline 25 January 2027'}),
   EMS.qa(eK, 'Can I send work I already made?', 'Yes. Work from your existing collection is welcome.'),
   EMS.qa(eP, 'Do I need a gallery?', 'No. No degree, exhibition history or gallery representation is needed.'),
   EMS.qa(eM, 'What if I am not selected?', 'Every applicant receives a Participation Certificate.'),
   EMS.apply(eK)],
  caption:() => emCap(`Last 48 hours to apply to 100 Emerging Artists of 2027.

Existing work is welcome. No gallery or degree needed. Every applicant receives a Participation Certificate.`)},

 {left:0, title:'Last day', kind:'Carousel · last call', slides:() => [
   EMS.cover({art:'013', kick:'Last call', head:EM_TITLE, sub:'Applications close today · 25 January 2027', ov:.7}),
   EMS.every(eK), EMS.prizes(eP), EMS.apply(eK, 'Last day to<br><i>apply</i>')],
  caption:() => emCap(`Last day. Applications for 100 Emerging Artists of 2027 close today, 25 January 2027.`)},
];
const EM_SINGLES = () => [
 {left:26, title:'Get published', kind:'Single', slides:() => [EMS.cover({art:'009', kick:'Get published in', head:EM_TITLE, sub:'A two-page feature in print · Deadline 25 January 2027'})], caption:() => emCap('Get published in 100 Emerging Artists of 2027: a two-page feature in print for every selected artist.')},
 {left:20, title:'At a glance', kind:'Single', slides:() => [EMS.list(eP, 'At a glance', '100 Emerging Artists <i>of 2027</i>', [['Deadline', '25 January 2027'], ['Theme', 'Open. Existing work welcome.'], ['Selected', '100 artists, a two-page feature each'], ['Awards', 'Three winners. First prize USD 500'], ['Who', 'Every medium, every country, 18 and over']], 360)], caption:() => emCap('100 Emerging Artists of 2027, at a glance.')},
 {left:16, title:'The theme', kind:'Single', slides:() => [EMS.theme(eK)], caption:() => emCap('The theme for 2027 is Open. Bring the work that feels closest to you.')},
 {left:0, title:'Final hours', kind:'Single · last call', slides:() => [EMS.count({art:'003', kick:'Final hours', n:'12', unit:'hours left', sub:'100 Emerging Artists of 2027 · closes today'})], caption:() => emCap('Final hours to apply to 100 Emerging Artists of 2027.')},
];

(() => { const mp = monthPosts, sp = singlePosts;
  monthPosts = function(){ return state.style === 'emerging' ? EM_POSTS() : mp(); };
  singlePosts = function(){ return state.style === 'emerging' ? EM_SINGLES() : sp(); };
})();
