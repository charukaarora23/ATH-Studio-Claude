// Renders the template slides (both designs) for every fetched interview that has not been rendered yet.
// Usage: node render_templates.js   (run after fetch_interviews.py, from this folder)
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const HERE=__dirname;
const STUDIO=path.resolve(HERE,'..','index.html');
const STATE=path.join(HERE,'state.json');
const OUT=path.join(HERE,'out'),EXP=path.join(HERE,'exports');
const state=JSON.parse(fs.readFileSync(STATE,'utf8'));
state.rendered=state.rendered||[];
const exe=fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined;
(async()=>{
  const hasParts=s=>{try{return Array.isArray(JSON.parse(fs.readFileSync(path.join(OUT,s,'bundle.json'),'utf8')).parts);}catch(e){return false;}};
  const todo=fs.readdirSync(OUT).filter(s=>fs.existsSync(path.join(OUT,s,'bundle.json'))&&hasParts(s)&&!state.rendered.includes(s));
  if(!todo.length){console.log('nothing new to render');return;}
  const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
  for(const slug of todo){
    const b=JSON.parse(fs.readFileSync(path.join(OUT,slug,'bundle.json'),'utf8'));
    for(const p of b.parts)if(p.t==='img')p.data='data:image/jpeg;base64,'+fs.readFileSync(path.join(HERE,p.file)).toString('base64');
    const page=await browser.newPage({viewport:{width:1200,height:1400}});
    await page.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
    await page.goto('file://'+STUDIO,{waitUntil:'load'});
    await page.waitForTimeout(800);
    const res=await page.evaluate(bundle=>ivBundleRender(bundle),b);
    for(const design of Object.keys(res.designs)){
      const dir=path.join(EXP,slug,design);fs.mkdirSync(dir,{recursive:true});
      const slides=res.designs[design];
      for(let i=0;i<slides.length;i++){
        await page.evaluate(html=>{let d=document.getElementById('shot');if(!d){d=document.createElement('div');d.id='shot';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#000';document.body.append(d);}d.innerHTML=html;},slides[i]);
        await page.waitForTimeout(150);
        await (await page.$('#shot .ivt')).screenshot({path:path.join(dir,`slide-${String(i+1).padStart(2,'0')}.png`)});
      }
    }
    fs.writeFileSync(path.join(EXP,slug,'caption.txt'),`${res.caption}\n\n${b.link}\n`);
    fs.writeFileSync(path.join(EXP,slug,'check.txt'),res.verify.join('\n')+'\n');
    state.rendered.push(slug);
    await page.close();
    console.log('rendered',slug);
  }
  await browser.close();
  fs.writeFileSync(STATE,JSON.stringify(state,null,1));
})().catch(e=>{console.error(e);process.exit(1);});
