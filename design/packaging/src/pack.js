// ATH book pouch: pillow pack with tear strip + zip lock. Draws SVG packs for the mock scenes.
const W=320,H=420;
const C={cream:'#F9EEE5',ink:'#1C1310',burg:'#850020',red:'#FF0000',sky:'#B7D9FF',peony:'#FAD2E1',lemon:'#FFF3B2',petrol:'#025054',rose:'#FFA1C2'};
const L='../../logo/svg/';
const PACKS={
 dog:{bg:C.burg,fg:C.cream,icon:C.peony,title:C.burg,logo:L+'logo_ballet.svg',t:['101 dogs'],fl:'flavour: good boy energy',cap:'101 ART BOOK · DOG EDITION',no:'01',st:['collect','all 5'],stc:[C.red,C.cream],seed:3},
 faces:{bg:C.lemon,fg:C.ink,icon:C.burg,title:C.lemon,logo:L+'logo_burgundy.svg',t:['faces'],fl:'flavour: main character',cap:'101 ART BOOK · FACES EDITION',no:'02',seed:8},
 mag:{bg:C.peony,fg:C.burg,icon:C.red,title:C.cream,logo:L+'logo_burgundy.svg',t:['the','mag'],fl:'flavour: hot off the press',cap:'ARTS TO HEARTS MAGAZINE · NEW ISSUE',no:'03',st:['fresh','drop'],stc:[C.lemon,C.ink],seed:13},
 big:{bg:C.sky,fg:C.burg,icon:C.cream,title:C.burg,logo:L+'logo_burgundy.svg',t:['big','book'],fl:'flavour: extra artists',cap:'THE BIG BOOK OF ARTISTS',no:'04',st:['101%','art'],stc:[C.red,C.cream],seed:21},
 prize:{bg:C.petrol,fg:C.cream,icon:C.lemon,title:C.petrol,logo:L+'one-colour/logo_white.svg',t:['the','prize'],fl:'flavour: winner winner',cap:'FINE ART PRIZE CATALOGUE',no:'05',seed:34},
};
function outline(torn){
  const y0=torn?60:0; let d=`M0 ${y0+(torn?0:5)}`;
  if(torn){ // hand-torn edge just above the zip
    const ys=[0,2,-1,1,3,0,-2,1,2,0,1,-1,2,0,1,3,0];
    ys.forEach((dy,i)=>{d+=` L${(i+1)*W/ys.length} ${y0+dy}`});
  } else { for(let x=0;x<W;x+=8) d+=` L${x+4} 0 L${x+8} 5`; d+=` L${W} 50 L${W-6} 54 L${W} 58`; }
  d+=` L${W} ${H-5}`;
  for(let x=W;x>0;x-=8) d+=` L${x-4} ${H} L${x-8} ${H-5}`;
  if(!torn) d+=` L0 58 L6 54 L0 50`;
  return d+' Z';
}
function star(cx,cy,n,r1,r2){let p=[];for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=Math.PI*i/n-Math.PI/2;p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1))}return p.join(' ')}
function icon(k,p){
  if(k==='dog') return `<g fill="${p.icon}"><circle cx="64" cy="176" r="40"/><circle cx="64" cy="250" r="40"/><circle cx="256" cy="176" r="40"/><circle cx="256" cy="250" r="40"/><rect x="60" y="166" width="200" height="94"/></g>`;
  if(k==='faces') return `<circle cx="160" cy="214" r="122" fill="${p.icon}"/><ellipse cx="118" cy="150" rx="11" ry="15" fill="${p.title}"/><ellipse cx="202" cy="150" rx="11" ry="15" fill="${p.title}"/><path d="M96 262 Q160 322 224 262" fill="none" stroke="${p.title}" stroke-width="11" stroke-linecap="round"/>`;
  if(k==='mag') return `<path transform="translate(4 68) scale(13)" fill="${p.icon}" d="M12 21s-7-4.5-9.5-9C.8 8.6 2.6 4.5 6.5 4.5c2.2 0 3.6 1.2 4.5 2.6.9-1.4 2.3-2.6 4.5-2.6 3.9 0 5.7 4.1 4 7.5C19 16.5 12 21 12 21z"/>`;
  if(k==='big') return `<polygon fill="${p.icon}" points="${star(160,214,14,132,104)}"/>`;
  return `<polygon fill="${p.icon}" points="118,250 92,352 132,330 156,366 176,262"/><polygon fill="${p.icon}" points="202,250 228,352 188,330 164,366 144,262"/><polygon fill="${p.icon}" points="${star(160,196,22,112,100)}"/>`;
}
const TY={dog:[230],faces:[236],mag:[172,212],big:[204,254],prize:[188,234]};
const TF={dog:[214,46],faces:[176,62],mag:[128,46],big:[150,56],prize:[150,50]};
function front(k,p){
  let s=icon(k,p);
  p.t.forEach((t,i)=>{s+=`<text x="160" y="${TY[k][i]}" text-anchor="middle" font-family="Archivo Black" font-size="${TF[k][1]}" data-fit="${TF[k][0]}" data-max="${TF[k][1]}" fill="${p.title}" letter-spacing="-1">${t}</text>`});
  s+=`<text x="160" y="${k==='prize'?392:366}" text-anchor="middle" font-family="Instrument Serif" font-style="italic" font-size="23" fill="${p.fg}">${p.fl}</text>`;
  if(k!=='prize') s+=`<text x="160" y="388" text-anchor="middle" class="cap" fill="${p.fg}">${p.cap} · BEST BEFORE: NEVER</text>`;
  if(p.st){const [sb,sf]=p.stc; s+=`<g transform="translate(266 156) rotate(14)"><circle r="33" fill="${sb}"/><circle r="28.5" fill="none" stroke="${sf}" stroke-width="1" stroke-dasharray="2 3"/><text text-anchor="middle" y="-1" font-family="Archivo Black" font-size="12.5" fill="${sf}">${p.st[0]}</text><text text-anchor="middle" y="12" font-family="Archivo Black" font-size="12.5" fill="${sf}">${p.st[1]}</text></g>`}
  return s;
}
function back(p){
  const f=p.fg; let y=0;
  const row=(a,b,yy,bold)=>`<text x="34" y="${yy}" font-family="Inter" font-weight="${bold?800:500}" font-size="9.5" fill="${C.ink}">${a}</text><text x="200" y="${yy}" text-anchor="end" font-family="Inter" font-weight="800" font-size="9.5" fill="${C.ink}">${b}</text><rect x="34" y="${yy+4.5}" width="166" height=".7" fill="${C.ink}"/>`;
  let s=`<rect x="24" y="100" width="186" height="196" rx="5" fill="${C.cream}"/>
  <text x="34" y="127" font-family="Archivo Black" font-size="24" fill="${C.ink}" letter-spacing="-.5">Art Facts</text>
  <text x="34" y="140" font-family="Inter" font-weight="500" font-size="8" fill="${C.ink}">Serving size: 1 book (sharing optional)</text>
  <rect x="34" y="146" width="166" height="5" fill="${C.ink}"/>
  ${row('Artists per pack','101',165,1)}${row('Very good dogs','a lot',181)}${row('Gatekeeping','0 g',197)}${row('Algorithms','0 g',213)}${row('Main character energy','100%',229)}${row('Screen time','0 hrs',245)}${row('Coffee table clout','high',261,1)}
  <text x="34" y="276" font-family="Inter" font-weight="500" font-size="6.6" fill="${C.ink}">*Daily values based on a steady diet of</text><text x="34" y="285" font-family="Inter" font-weight="500" font-size="6.6" fill="${C.ink}">looking at art instead of your phone.</text>
  <g transform="translate(262 150) rotate(10)"><circle r="34" fill="${C.red}"/><text text-anchor="middle" y="-6" font-family="Archivo Black" font-size="11" fill="${C.cream}">film the</text><text text-anchor="middle" y="7" font-family="Archivo Black" font-size="11" fill="${C.cream}">unboxing</text><text text-anchor="middle" y="19" font-family="Inter" font-weight="700" font-size="6.5" fill="${C.cream}">we repost</text></g>
  <rect x="232" y="206" width="62" height="62" rx="4" fill="${C.cream}"/>`;
  // fake QR
  let q='';let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
  for(let i=0;i<11;i++)for(let j=0;j<11;j++){const corner=(i<3&&j<3)||(i>7&&j<3)||(i<3&&j>7); if(corner|| rnd()>.52) q+=`<rect x="${238+i*4.6}" y="${212+j*4.6}" width="4.6" height="4.6" fill="${C.ink}"/>`}
  s+=q+`<text x="263" y="280" text-anchor="middle" class="cap" fill="${f}">MEET THE ARTISTS</text>
  <text x="24" y="318" font-family="Instrument Serif" font-style="italic" font-size="19" fill="${f}">ingredients:</text>
  <text x="24" y="333" font-family="Inter" font-weight="500" font-size="8.6" fill="${f}">paper, ink, 101 artists, several very good dogs.</text>
  <text x="24" y="345" font-family="Inter" font-weight="800" font-size="8.6" fill="${f}">may contain: feelings.</text>
  <text x="24" y="371" font-family="Archivo Black" font-size="13" fill="${p.icon}">don't bin the bag.</text>
  <text x="24" y="384" font-family="Inter" font-weight="500" font-size="8.2" fill="${f}">it zips. pencil case, brush roll, snack stash. your call.</text>
  <g fill="${f}">${[2,1,3,1,2,1,1,3,2,1,3,1,2,2,1,3,1,2].map((w,i,a)=>{const x=236+a.slice(0,i).reduce((m,n)=>m+n+1.4,0);return `<rect x="${x.toFixed(1)}" y="352" width="${w}" height="34"/>`}).join('')}</g>`;
  return s;
}
function pack(k,opt={}){
  const p=PACKS[k],torn=opt.torn,id=k+(opt.back?'b':'')+(torn?'t':'');
  const ridge=(y)=>`<rect x="0" y="${y}" width="${W}" height="27" fill="url(#ridge)"/><rect x="0" y="${y}" width="${W}" height="27" fill="#000" opacity=".06"/>`;
  return `<svg class="pack" viewBox="-4 -4 ${W+8} ${H+8}" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="c${id}"><path d="${outline(torn)}"/></clipPath>
  <filter id="f${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.009 0.022" numOctaves="3" seed="${p.seed}"/><feDiffuseLighting surfaceScale="9" diffuseConstant="1.05" lighting-color="#fff"><feDistantLight azimuth="215" elevation="48"/></feDiffuseLighting><feColorMatrix values="1 0 0 0 -.28  0 1 0 0 -.28  0 0 1 0 -.28  0 0 0 1 0"/></filter></defs>
  <g clip-path="url(#c${id})">
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${opt.back?back(p):front(k,p)}
    ${torn?'':`<image href="${p.logo}" x="20" y="92" width="84" height="34" opacity="${opt.back?0:1}"/>`}
    ${torn||opt.back?'':`<text x="300" y="113" text-anchor="end" font-family="Archivo Black" font-size="13" fill="${p.fg}">${p.no}<tspan font-family="Inter" font-weight="700" font-size="8" dx="2">/05</tspan></text>`}
    ${torn?'':`<line x1="0" x2="${W}" y1="54" y2="54" stroke="${p.fg}" stroke-width="1" stroke-dasharray="5 4" opacity=".8"/><text x="18" y="46" class="cap" fill="${p.fg}">✂  TEAR HERE · NO GOING BACK</text><text x="302" y="46" text-anchor="end" class="cap" fill="${p.fg}">RESEALABLE</text>`}
    <rect x="0" y="68" width="${W}" height="3.2" fill="#000" opacity=".22"/><rect x="0" y="71.2" width="${W}" height="1.6" fill="#fff" opacity=".4"/>
    <rect x="0" y="76" width="${W}" height="3.2" fill="#000" opacity=".22"/><rect x="0" y="79.2" width="${W}" height="1.6" fill="#fff" opacity=".4"/>
    ${torn?'':ridge(0)}${ridge(H-27)}
    <rect x="0" y="${H-28}" width="${W}" height="1.2" fill="#000" opacity=".25"/>${torn?'':`<rect x="0" y="27" width="${W}" height="1.2" fill="#000" opacity=".25"/>`}
    <rect x="0" y="${torn?60:27}" width="${W}" height="60" fill="url(#pucker)" opacity=".22"/>
    <rect x="0" y="${H-87}" width="${W}" height="60" fill="url(#pucker)" opacity=".22" transform="rotate(180 ${W/2} ${H-57})"/>
    <rect width="${W}" height="${H}" filter="url(#f${id})" style="mix-blend-mode:soft-light" opacity=".5"/>
    <rect width="${W}" height="${H}" fill="url(#lgH)"/><rect width="${W}" height="${H}" fill="url(#lgV)"/>
  </g></svg>`;
}
const DEFS=`<svg width="0" height="0" style="position:absolute"><defs>
<pattern id="ridge" width="5" height="27" patternUnits="userSpaceOnUse"><rect width="1.4" height="27" fill="#fff" opacity=".3"/><rect x="2.4" width="1.3" height="27" fill="#000" opacity=".16"/></pattern>
<linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<pattern id="pucker" width="23" height="60" patternUnits="userSpaceOnUse"><rect x="3" width="2.5" height="60" fill="url(#pk)" opacity=".5"/><rect x="13" width="4" height="44" fill="#000" opacity=".1"/><rect x="18" width="1.5" height="30" fill="url(#pk)" opacity=".5"/></pattern>
<linearGradient id="lgH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".07" stop-color="#000" stop-opacity=".02"/><stop offset=".2" stop-color="#fff" stop-opacity=".2"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".03"/><stop offset=".94" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="lgV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".1"/><stop offset=".1" stop-color="#fff" stop-opacity=".1"/><stop offset=".22" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset=".95" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient>
</defs></svg>`;
function mount(){
  document.body.insertAdjacentHTML('afterbegin',DEFS);
  document.querySelectorAll('[data-pack]').forEach(el=>{el.innerHTML=pack(el.dataset.pack,{back:el.dataset.side==='back',torn:el.dataset.torn==='1'})});
  return document.fonts.ready.then(()=>{document.querySelectorAll('text[data-fit]').forEach(t=>{const len=t.getComputedTextLength(),fit=+t.dataset.fit,max=+t.dataset.max;t.setAttribute('font-size',Math.min(max*1.6,(+t.getAttribute('font-size'))*fit/len).toFixed(1))});document.body.dataset.ready='1'});
}
