(()=>{
'use strict';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#i-'+name+'"/></svg>';
const press=(e,yes)=>e.setAttribute('aria-pressed',String(yes));
const current=(e,yes)=>yes?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current');
const progress=e=>e.style.setProperty('--progress',100*e.value/e.max+'%');
all('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const screens=['model','drawings','skull','dogbone','downloads'];
let screen='',variant='flat',page=0,ratio=1,model;
const layers=[['tub','Housing','#184d6e'],['lid','Flat lid','#bfdced'],['strips','Mounting strips','#f2b64f'],['dummy','Board & cable dummy','#379978']];
const controls=layers.map(([id,label,color])=>{
 const btn=document.createElement('button');btn.className='part';btn.innerHTML='<span class="dot" style="background:'+color+'"></span>'+label+'<i></i>';btn.dataset.layer=id;
 btn.onclick=()=>reveal(btn,btn.getAttribute('aria-pressed')!=='true');
 $('parts').appendChild(btn);return btn;
});
function reveal(btn,on){press(btn,on);btn.querySelector('i').innerHTML=icon(on?'eye':'hide');model?.show(btn.dataset.layer,on);$('empty').hidden=controls.some(b=>b.getAttribute('aria-pressed')==='true')}
$('all').onclick=$('restore').onclick=()=>controls.forEach(b=>reveal(b,true));
function travel(){
 const step=variant==='step',n=+$('travel').value,gap=(step?35:196)-n;
 progress($('travel'));$('motion').value=(n/1000).toFixed(3)+' mm';
 $('gap').textContent=(gap<0?'−':'')+(Math.abs(gap)/1000).toFixed(3)+' mm';
 $('gap').classList.toggle('conflict',gap<=0);
 $('reason').textContent=gap<0?'Modeled overlap. Stop and check the fit.':gap===0?'The two surfaces touch at this displacement.':step?'Strip C can touch the board within the slot travel. Check with the dummy first.':'The new lid stops leave 0.046 mm after the full modeled travel.';
}
function setVersion(v){
 variant=v;skullNotes();const step=v==='step',n=step?14:12;
 all('[data-v]').forEach(b=>press(b,b.dataset.v===v));model?.setVariant(v);
 $('directStep').href='v19/downloads/V19_'+v+'_bench.step?wing=10';
 $('directStep').textContent=step?'Stepped STEP':'Flat STEP';
 $('hgt').textContent=step?'15.62':'15.87';
 $('dimnote').textContent=step?'Housing in mm. Each wing extends 10 mm. The step projects 3.70 mm below the shoulder.':'Housing in mm. With both 10 mm wings, the strip spans 45.14 mm.';
 $('feature').textContent=step?'Strip C to ASIC 2':'Strip A to HDMI';
 $('check').classList.toggle('warning',step);
 $('critical').textContent='Drawing '+n;$('critical').href='?view=drawings&sheet='+n;$('critical').dataset.sheet=n;
 $('travel').max=step?250:150;$('travel').value=0;
 $('motionNote').textContent=step?'The model allows 0.10 mm of strip travel and 0.15 mm of board travel. A negative gap indicates interference.':'The model allows 0.05 mm of strip travel and 0.10 mm of board travel. This check excludes tilt and manufacturing variation.';
 travel()
}
$('travel').oninput=travel;
function mount(){
 if(model){model.redraw();return}
 model=window.mountModel($('cad'),({view,ppm})=>{
  all('[data-view]').forEach(b=>press(b,view===b.dataset.view));
  const mm=[.05,.1,.2,.5,1,2,5,10,20,50,100].filter(n=>n*ppm<Math.min($('field').clientWidth*.23,118)).pop()||.05;
  $('scale').style.width=mm*ppm+'px';$('scale').firstElementChild.textContent=mm+' mm'
 });
 $('all').click();setVersion(variant)
}
all('[data-view]').forEach(b=>b.onclick=()=>model.preset(b.dataset.view));
all('[data-v]').forEach(b=>b.onclick=()=>{setVersion(b.dataset.v);save(false)});
$('zin').onclick=()=>model.zoom(1.25);$('zout').onclick=()=>model.zoom(.8);$('fit').onclick=()=>model.fit();
function split(n){$('amount').value=n;progress($('amount'));press($('joined'),n===0);press($('apart'),n===100);model.explode(n)}
$('amount').oninput=e=>split(+e.target.value);$('apart').onclick=()=>split(100);$('joined').onclick=()=>split(0);
$('reset').onclick=()=>{model.reset();split(0);$('all').click();$('travel').value=0;travel()};
function expand(on){
 $('stage').classList.toggle('full',on);$('expand').querySelector('i').innerHTML=icon(on?'collapse':'expand');
 $('expand').title=on?'Exit expanded view':'Expand model';$('expand').setAttribute('aria-label',$('expand').title);model?.redraw()
}
$('expand').onclick=()=>expand(!$('stage').classList.contains('full'));
const nav=titles.map((t,n)=>{
 const cat={1:'Enclosure',4:'Cable entry',8:'Mounting strips',15:'Supports & lid',19:'Probe exits',23:'Footprint & print'}[n];
 if(cat){const h=document.createElement('b');h.className='group';h.textContent=cat;$('sheets').appendChild(h)}
 const btn=document.createElement('button');const num=n===0?'—':String(n).padStart(2,'0');
 btn.innerHTML='<span>'+num+'</span>'+t;btn.onclick=()=>show(n);
 $('sheets').appendChild(btn);$('sheetSelect').add(new Option(num+'   '+t,n));return btn
});
const box=$('paperArea'),paper=$('paper');
function scale(n){
 if(screen!=='drawings')return;
 const old=ratio;ratio=Math.min(8,Math.max(1,n));
 const w=box.clientWidth,h=box.clientHeight,r=box.getBoundingClientRect(),p=paper.getBoundingClientRect();
 const fx=(r.left+w/2-p.left)/p.width,fy=(r.top+h/2-p.top)/p.height;
 const s=getComputedStyle(box),a=parseFloat(s.paddingLeft),b=parseFloat(s.paddingTop);
 const width=Math.min(w-2*a-2,(h-b-parseFloat(s.paddingBottom)-2)*1040/720);
 paper.style.width=Math.max(1,Math.floor(width*ratio))+'px';
 $('smaller').disabled=ratio<=1;$('bigger').disabled=ratio>=8;
 if(ratio===1){box.scrollLeft=box.scrollTop=0}
 else if(old!==ratio){box.scrollLeft=Math.max(0,fx*paper.offsetWidth+a-w/2);box.scrollTop=Math.max(0,fy*paper.offsetHeight+b-h/2)}
}
function show(n,commit=true){
 page=Math.max(0,Math.min(24,parseInt(n,10)||0));
 const src='v19/drawings/'+String(page).padStart(2,'0')+'.svg?wing=10';
 $('diagram').src=src;$('diagram').alt='V19 · '+titles[page];$('dlpage').href=src;$('dlpage').download='V19_'+page+'_'+titles[page].replaceAll(' ','_')+'.svg';
 $('pagecount').textContent='Page '+(page+1)+' / 25';$('prev').disabled=page===0;$('next').disabled=page===24;
 $('sheetSelect').value=page;nav.forEach((b,i)=>current(b,page===i));
 const holder=$('sheets'),btn=nav[page],y=btn.getBoundingClientRect().top-holder.getBoundingClientRect().top;
 if(y<0||y+btn.offsetHeight>holder.clientHeight)holder.scrollTop+=y-holder.clientHeight/2;
 $('targets').replaceChildren(...links[page].map(([to,x,y,w,h])=>{
   const b=document.createElement('button');b.title=titles[to];b.setAttribute('aria-label','Open '+titles[to]);
   Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=()=>show(to);return b;
 }));
 scale(1);if(commit)save(false)
}
$('prev').onclick=()=>show(page-1);$('next').onclick=()=>show(page+1);$('sheetSelect').onchange=e=>show(e.target.value);
$('smaller').onclick=()=>scale(ratio/1.45);$('bigger').onclick=()=>scale(ratio*1.45);$('fitpage').onclick=()=>scale(1);
window.addEventListener('resize',()=>scale(ratio));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('stage').classList.contains('full'))expand(false);
 if(screen!=='drawings'||e.target===$('sheetSelect'))return;
 if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();show(page+(e.key==='PageUp'?-1:1))}
});
const list=[
 'Project files',
 ['Complete V19 kit','10 mm wings, CAD, plates, drawings and offline viewer','Backend_Box_V19_Kit.zip','56.3 MB'],
 ['Section drawings','23 paired drawings, overview and print layout','Backend_Box_V19_Drawings.pdf','1.5 MB'],
 ['Offline 3D viewer','Open locally in a browser, with both models and all drawings','Backend_Box_V19_Viewer.html','12.6 MB'],
 ['Sheep skull interface','Flat and stepped views, mounting strips and probe exits','V19_Skull_Interface.pdf','1.1 MB'],
 'Print plates',
 ['Both versions','12 parts on a single plate','Backend_Box_V19_Both.3mf','446 KB'],
 ['Flat side down','6 parts with a connected board and cable dummy','V19_flat.3mf','214 KB'],
 ['Step side down','6 parts for fit comparison','V19_step.3mf','232 KB'],
 'Bench assemblies',
 ['Flat side down','Housing, lid, strips and dummy','V19_flat_bench.step','1.3 MB'],
 ['Step side down','Housing, lid, strips and dummy','V19_step_bench.step','1.3 MB'],
 'Dogbone',
 ['Supplier package','45.14 mm strip, DXF, PDF, STEP and quote request','V19_Dogbone.zip','59 KB'],
 ['Mounting strip drawing','Hole locations and finished dimensions','V19_Dogbone.pdf','53 KB'],
 ['Cut profile','Full size in millimeters','V19_Dogbone.dxf','16 KB'],
 ['Solid model','Nominal thickness of 0.40 mm','V19_Dogbone.step','31 KB']];
for(const row of list){
 if(typeof row==='string'){const h=document.createElement('h2');h.textContent=row;$('files').append(h);continue}
 const [name,sub,file,size]=row,a=document.createElement('a');
 a.className='download';
 if(file==='Backend_Box_V19_Kit.zip'||file==='Backend_Box_V19_Viewer.html'){
   a.dataset.bundle=a.id=file.endsWith('.zip')?'kit':'viewer';
 }else{a.href='v19/downloads/'+file+'?wing=10';a.download=file}
 a.innerHTML='<em>'+file.split('.').pop().toUpperCase()+'</em><div>'+name+'<small>'+sub+'</small></div><small>'+size+'</small><i>'+icon('get')+'</i>';
 $('files').append(a)
}
// The two large downloads are stored in pieces. Verify the full file before saving it.
const bundles={"Backend_Box_V19_Kit.zip": [["kit-00.bin", "kit-01.bin", "kit-02.bin", "kit-03.bin", "kit-04.bin", "kit-05.bin", "kit-06.bin", "kit-07.bin", "kit-08.bin", "kit-09.bin", "kit-10.bin", "kit-11.bin", "kit-12.bin", "kit-13.bin", "kit-14.bin", "kit-15.bin", "kit-16.bin", "kit-17.bin", "kit-18.bin", "kit-19.bin", "kit-20.bin", "kit-21.bin", "kit-22.bin", "kit-23.bin", "kit-24.bin", "kit-25.bin", "kit-26.bin", "kit-27.bin", "kit-28.bin"], "6a23ec9abe14a749a1ba6b6a64779349f7c57f026dc9a75d1b815dd087a5ac2e", 56336505], "Backend_Box_V19_Viewer.html": [["viewer-00.bin", "viewer-01.bin", "viewer-02.bin", "viewer-03.bin", "viewer-04.bin", "viewer-05.bin", "viewer-06.bin"], "a523049f6b7b861a6dc7ebd9a97211f772b8d66718da17e2d05ed99cf8ebc7d1", 12643207]};
const transfers=new Set();
const namedFiles={kit:'Backend_Box_V19_Kit.zip',viewer:'Backend_Box_V19_Viewer.html'};
async function downloadBundle(tag){
 if(transfers.has(tag))return;
 transfers.add(tag);
 const file=namedFiles[tag],[paths,digest,total]=bundles[file],chunks=new Array(paths.length);
 const panel=$('transfer'),label=$('transferText');
 panel.hidden=false;
 const description=tag==='kit'?'CAD kit':'Offline viewer';
 const update=txt=>label.textContent=description+' · '+txt;
 let loaded=0;update('0%');
 try{
  for(let i=0;i<paths.length;i+=4){
   await Promise.all(paths.slice(i,i+4).map(async(p,j)=>{
    const r=await fetch('v19/downloads/data/'+p+'?build='+digest.slice(0,12));
    if(!r.ok)throw Error('Part unavailable');
    const buf=await r.arrayBuffer();
    chunks[i+j]=buf;loaded+=buf.byteLength;
    update(Math.min(100,Math.round(100*loaded/total))+'%')
   }))
  }
  const blob=new Blob(chunks,{type:tag==='kit'?'application/zip':'text/html'});
  if(blob.size!==total)throw Error('Length mismatch');
  if(window.crypto?.subtle){
   const h=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
   if([...new Uint8Array(h)].map(n=>n.toString(16).padStart(2,'0')).join('')!==digest)throw Error('Checksum mismatch')
  }
  const anchor=document.createElement('a');anchor.href=URL.createObjectURL(blob);anchor.download=file;
  document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
  update('Download started');
  setTimeout(()=>{if(!transfers.size&&label.textContent===description+' · Download started')panel.hidden=true},2800)
 }catch(e){update('Download failed. Please retry.')}
 finally{transfers.delete(tag)}
}
$('dismiss').onclick=()=>$('transfer').hidden=true;
for(const a of all('[data-bundle]')){
 const tag=a.dataset.bundle;
 a.href='?view=downloads#'+tag;
 a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();downloadBundle(tag)
 })
}

let skull,skloading;
function skullNotes(){
 const step=variant==='step';
 $('sk-face').textContent=step?'The lid faces out. On the uncut scan, the step holds the shoulder up.':'The flat lid faces the skull. Curvature leaves space under the strip ends.';
 $('sk-exits').textContent=step?'Exit centers sit 10.42 mm above the housing shoulder.':'Exit centers sit 1.50 mm above the lid face.';
 if(skull)skull.setVariant(variant);
}
function skFile(src){return new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.onload=resolve;s.onerror=reject;s.src='v19/skull/'+src+'.js?wing=10';document.head.appendChild(s)
})}
function skSync(){
 const bare=$('sk-bare').checked;
 for(const part of ['tub','lid','dummy'])skull?.show(part,!bare);
 skull?.show('guides',$('sk-lines').checked);
 skull?.show('probes',$('sk-probes').checked&&!bare);
 $('sk-probes').disabled=bare
}
function skView(name){
 if(name==='end'){$('sk-bare').checked=false;$('sk-probes').checked=true;skSync()}
 skull?.whole(name==='whole');skull?.preset(name==='whole'?'iso':name)
}
function skLift(n){
 $('sk-lift').value=n;progress($('sk-lift'));skull?.explode(n);
 $('sk-height').value=+(n*.18).toFixed(1)+' mm';press($('sk-rest'),+n===0);press($('sk-up'),+n===100)
}
async function skullStart(){
 if(skull){skull.redraw();return}
 if(skloading)return;
 skloading=true;
 try{
  await Promise.all([skFile('ovine'),skFile('mount')]);
  if(!window.ovineMesh?.v?.length||!window.mountSkull)throw Error('Model unavailable');
  skull=window.mountSkull($('sk-cad'),({view,ppm,whole,underside})=>{
   all('[data-sk]').forEach(b=>press(b,whole?b.dataset.sk==='whole':b.dataset.sk===view));
   const mm=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(n=>n*ppm<Math.min($('sk-field').clientWidth*.235,116)).pop()||.1;
   $('sk-scale').style.width=mm*ppm+'px';$('sk-scale').firstElementChild.textContent=mm+' mm';
   $('sk-hidden').hidden=!underside
  });
  $('sk-loading').hidden=true;
  skull.setVariant(variant);skView($('sk-bare').checked?'top':'whole');skSync();skLift(+$('sk-lift').value);
 }catch(err){$('sk-loading').innerHTML='The 3D model could not load. <a href="v19/downloads/V19_Skull_Interface.pdf?wing=10">Open the comparison PDF</a>.'}
 finally{skloading=false}
}
all('[data-sk]').forEach(b=>b.onclick=()=>skView(b.dataset.sk));
$('sk-lines').onchange=$('sk-probes').onchange=skSync;
$('sk-bare').onchange=()=>{skSync();skView($('sk-bare').checked?'top':'iso')};
$('sk-up').onclick=()=>skLift(100);$('sk-rest').onclick=()=>skLift(0);
$('sk-lift').oninput=e=>skLift(+e.target.value);
$('sk-minus').onclick=()=>skull?.zoom(.8);$('sk-plus').onclick=()=>skull?.zoom(1.25);
$('sk-fit').onclick=()=>skull?.fit();
$('sk-reset').onclick=()=>{
 $('sk-lines').checked=$('sk-probes').checked=true;$('sk-bare').checked=false;skull?.reset();skSync();skLift(0);skView('whole')
};
$('sk-max').onclick=()=>{
 const on=$('sk-stage').classList.toggle('full'),b=$('sk-max');b.innerHTML=icon(on?'collapse':'expand');b.title=on?'Exit expanded view':'Expand skull view';b.setAttribute('aria-label',b.title);skull?.redraw()
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sk-stage').classList.contains('full'))$('sk-max').click()});
$('sk-risd-btn').onclick=()=>{
 const box=$('sk-reference'),img=box.querySelector('img'),old=box.querySelector('iframe');
 if(old){old.remove();img.hidden=false;$('sk-risd-btn').textContent='Load RISD viewer';return}
 const frame=document.createElement('iframe');
 frame.title='RISD Nature Lab · Sheep Cranium 36.99';frame.allow='fullscreen; xr-spatial-tracking';frame.allowFullscreen=true;
 frame.src='https://sketchfab.com/models/9c5119ed83414d5db68462b5e5344dd9/embed';
 img.hidden=true;box.append(frame);$('sk-risd-btn').textContent='Close RISD viewer'
};
for(const a of all('#skull a[href^="#sk-"]'))a.onclick=e=>{
 e.preventDefault();$(a.getAttribute('href').slice(1)).scrollIntoView({block:'start'})
};
skullNotes();

function urlFor(tab){
 const u=new URL(location.href);u.search='';u.hash='';
 if(tab!=='model')u.searchParams.set('view',tab);
 if(tab==='drawings'&&page)u.searchParams.set('sheet',page);
 if(variant==='step')u.searchParams.set('v','pocket');return u
}
function save(push){
 if(location.protocol!=='file:')history[push?'pushState':'replaceState']({},'',urlFor(screen));
 all('nav a').forEach(a=>a.href=urlFor(a.dataset.go));
}
function route(tab,n){
 screen=screens.includes(tab)?tab:'model';
 for(const id of screens)$(id).hidden=id!==screen;
 all('nav a').forEach(a=>current(a,a.dataset.go===screen));
 document.title='Backend Box V19 · '+({'model':'3D model',drawings:'Drawings',skull:'Sheep skull interface',dogbone:'Dogbone',downloads:'Downloads'})[screen];
 if(screen==='skull')skullStart();
 if(screen!=='skull'&&$('sk-reference').querySelector('iframe'))$('sk-risd-btn').click();
 if(screen!=='skull'&&$('sk-stage').classList.contains('full'))$('sk-max').click();
 if(screen==='model')mount();
 if(screen==='drawings')show(n??page,false);
 window.scrollTo(0,0)
}
all('[data-go]').forEach(a=>a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 e.preventDefault();route(a.dataset.go,a.dataset.sheet);save(true)
}));
function load(){
 const q=new URLSearchParams(location.search),v=['step','pocket'].includes(q.get('v'))?'step':'flat';
 if(variant!==v)setVersion(v);route(q.get('view'),q.get('sheet')||0);
 all('nav a').forEach(a=>a.href=urlFor(a.dataset.go));
 if(screen==='downloads'&&['#kit','#viewer'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView({block:'center'})
}
window.addEventListener('popstate',load);load()
})();
