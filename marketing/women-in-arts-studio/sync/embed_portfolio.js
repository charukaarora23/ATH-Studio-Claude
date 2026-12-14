// Renders one artist bundle with the studio's own template and writes the slide HTML,
// with photos as asset paths (as used for the other artist carousels).
// Usage: node embed_portfolio.js <bundle-dir> <asset-folder-in-studio>
//   e.g. node embed_portfolio.js out/portfolio-jacqueline-claudet-mitterer assets/portfolios/jacqueline-claudet-mitterer
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const HERE=__dirname, STUDIO=path.resolve(HERE,'..','index.html');
const [bdir,asset]=[process.argv[2],process.argv[3]];
const b=JSON.parse(fs.readFileSync(path.join(bdir,'bundle.json'),'utf8'));
const dataOf=f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(HERE,'..',f)).toString('base64');
const srcs={};
const use=(file)=>{const rel=path.posix.join(asset,path.basename(file));const d=dataOf(rel);srcs[d]=rel;return d;};
if(b.cover)b.cover=use(path.join(bdir,'cover.jpg'));
b.artworks=b.artworks.map(a=>({...a,image:a.image?use(path.join(bdir,path.basename(a.image))):null}));
(async()=>{
  const exe=fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined;
  const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
  const page=await browser.newPage();
  await page.route(/cdnjs\.cloudflare\.com|fonts\.g/,r=>r.abort());
  await page.goto('file://'+STUDIO,{waitUntil:'load'});
  await page.waitForTimeout(500);
  const res=await page.evaluate(bundle=>pfBundleRender(bundle),b);
  await browser.close();
  const slides=res.slides.map(h=>Object.entries(srcs).reduce((acc,[d,rel])=>acc.split(d).join(rel),h));
  fs.writeFileSync(path.join(bdir,'slides.json'),JSON.stringify(slides,null,1));
  console.log('slides:',slides.length,'| data URIs left:',slides.filter(h=>h.includes('data:image')).length);
})().catch(e=>{console.error(e);process.exit(1);});
