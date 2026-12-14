// Renders the approved portfolio template for one artist bundle (made by make_portfolio.py).
// Usage: node render_portfolio.js <slug>      e.g.  node render_portfolio.js portfolio-diane-gosselin
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const HERE=__dirname;
const STUDIO=path.resolve(HERE,'..','index.html');
const slug=process.argv[2];
if(!slug){console.error('usage: node render_portfolio.js <slug>');process.exit(1);}
const dir=path.join(HERE,'out',slug);
const b=JSON.parse(fs.readFileSync(path.join(dir,'bundle.json'),'utf8'));
const data=f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(HERE,f)).toString('base64');
if(b.cover)b.cover=data(b.cover);
b.artworks=b.artworks.map(a=>({...a,image:a.image?data(a.image):null}));
const exe=fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined;
(async()=>{
  const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1200,height:1400}});
  await page.route(/cdnjs\.cloudflare\.com|fonts\.g/,r=>r.abort());
  await page.goto('file://'+STUDIO,{waitUntil:'load'});
  await page.waitForTimeout(800);
  const res=await page.evaluate(bundle=>pfBundleRender(bundle),b);
  const out=path.join(HERE,'exports',slug);fs.mkdirSync(out,{recursive:true});
  await page.evaluate(html=>{let d=document.getElementById('shot');if(!d){d=document.createElement('div');d.id='shot';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#000';document.body.append(d);}d.innerHTML=html;},'');
  for(let i=0;i<res.slides.length;i++){
    await page.evaluate(html=>{document.getElementById('shot').innerHTML=html;},res.slides[i]);
    await page.waitForTimeout(150);
    await (await page.$('#shot .pft')).screenshot({path:path.join(out,`slide-${String(i+1).padStart(2,'0')}.png`)});
  }
  fs.copyFileSync(path.join(dir,'check.txt'),path.join(out,'check.txt'));
  fs.writeFileSync(path.join(out,'link.txt'),b.link+'\n');
  await browser.close();
  console.log('rendered',res.slides.length,'slides to',out);
})().catch(e=>{console.error(e);process.exit(1);});
