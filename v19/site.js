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
 'Original V19 bench files · 32 mm spacing',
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
 'Original straight strip · 32 mm spacing',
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

/* Transverse section at C, Y = 16.30 mm. All coordinates in mm, same
   scale on both axes. Only the outer envelope of the M3#1808 scan is
   traced. The fill below it is schematic and conveys no bone thickness.
   The strip and housing are always shown with zero viewer lift. */
function stripSection(step,pocket,curve){
 const profile=skull?.baseProfile;
 curve=step&&curve&&!!profile;
 const station=step?3.7:1.05;
 // Top intersections with the rendered triangle mesh, left to right.
 const left='M-23.5 -2.778 -21.4308 -2.393 -19.272 -2.1103 -15.8872 -1.6434 -14.3499 -1.4958 -13.2 -1.3346';
 const mid=' -12.9777 -1.3034 -10.6105 -1.1379 -7.2866 -.9728 -4.6646 -1.267 -3.1009 -1.3339 -.2086 -1.2536 3.3428 -1.257 4.1664 -1.2524 5.9124 -1.1872 11.2409 -1.0809 13.2 -1.1627';
 const right=' 15.4187 -1.2554 18.011 -1.3626 19.1377 -1.3962 21.4393 -2.0286 22.1597 -2.2405 23.0713 -3.132 23.5 -3.506';
 // Only the small crest on the left reaches the lower lid at this section.
 let cut=step?' -13.2 -3.7 13.2 -3.7 13.2 -1.1627':mid.replace(' -7.2866 -.9728',' -8.8404 -1.05 -6.5986 -1.05');
 let rim=step?'M-13.2 -1.3346V-3.7H13.2V-1.1627':'M-8.8404 -1.05H-6.5986';
 let insert='';
 if(curve){
  const pts=(width,fn)=>Array.from({length:97},(_,i)=>{
   const x=width*(i/48-1);return x.toFixed(4)+' '+fn(x).toFixed(4)
  }).join(' ');
  // Sample the actual 3D base in the same plane as strip C.
  const rolled=x=>profile.underFace(x,16.3);
  const floor=pts(13.20,x=>profile.pocketFace(x,16.3));
  cut=' '+floor+' 13.2 -1.1627';
  rim='M-13.2 -1.3346 '+cut;
  const upper=pts(-12.45,x=>profile.topFace(x,16.3));
  insert='<path d="M'+pts(12.45,rolled)+' L'+upper+' Z" fill="#568bd7" stroke="#325d99" stroke-width=".1"/>';
 }
 const surface=left+(pocket?cut:mid)+right;
 const tub=step
   ?'M-12.57 14.62H-11.57V4.2H-12.57Z M11.57 14.62H12.57V4.2H11.57Z M-12.57 3.7V.65A.65 .65 0 0 1 -11.92 0H11.92A.65 .65 0 0 1 12.57 .65V3.7H11.57V1.485H9.2V1H-9.2V1.485H-11.57V3.7Z'
   :'M-12.57 1.5V15.22A.65 .65 0 0 0 -11.92 15.87H11.92A.65 .65 0 0 0 12.57 15.22V1.5H11.57V14.385H9.2V14.87H-9.2V14.385H-11.57V1.5Z';
 const lid=step?'M-12.57 15.62H12.57V14.62H11.42V13.62H10.42V14.62H-10.42V13.62H-11.42V14.62H-12.57Z':'M-12.57 0H12.57V.9H-12.57Z';
 const title=(step?'Step':'Flat')+' side down at strip C, '+(pocket?'pocket concept with original surface dashed':'uncut surface')+'. Box lowered. '+(curve?'Curved base shown. ':'')+'Electronics omitted.';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 130" width="100%" style="display:block" role="img" aria-label="${title}">
 <g transform="translate(150 ${curve?(pocket?86:93):100}) scale(${curve?(pocket?'5.42 -5.42':'4.83 -4.83'):'6 -6'})" stroke-linejoin="round">
 <path d="${surface}V-11H-23.5Z" fill="#f0e2c9"/>
 <path d="${surface}" fill="none" stroke="#987b53" stroke-width=".18"/>
 <g transform="translate(0 ${pocket?-station:curve?profile.lift:0})">
 ${insert}
 <rect x="-11.57" y="${step?1:1.5}" width="23.14" height="${step?13.62:13.37}" fill="#eaf3f8"/>
 <path d="${tub}" fill="#215b80"/>
 <path d="${lid}" fill="#afd1e6" stroke="#306486" stroke-width=".12"/>
 <path transform="translate(0 ${station})" fill="#ffbe43" stroke="#a0680c" stroke-width=".11" d="M-22.57 0H-19.5V.23963L-20.5 1.39H-22.57Z M-16.5 0H-6.23V.4H-13C-13.8 .4 -14.6 1.39 -15.4 1.39H-15.5L-16.5 .23963Z M-4.43 0H4.43V.4H-4.43Z M6.23 0H16.5V.23963L15.5 1.39H15.4C14.6 1.39 13.8 .4 13 .4H6.23Z M19.5 0H22.57V1.39H20.5L19.5 .23963Z"/>
 </g>
 ${pocket?`<path d="M-13.2 -1.3346${mid}" stroke="#875c32" stroke-width=".2" stroke-dasharray=".72 .46" fill="none"/><path d="${rim}" fill="none" stroke="#00847b" stroke-width=".34"/>`:''}
 </g></svg>`;
}

let skull,skloading,surface='scan',startView='iso',detailed=false;
function skullNotes(){
 const step=variant==='step',pocket=surface!=='scan',empty=surface==='empty';
 $('step-base-option').hidden=!step;
 $('sk-curve').disabled=!step;
 const curve=step&&$('sk-curve').checked;
 const face=curve?'The blue base follows the reference scan beneath the step. The lid stays flat.':step?'The lid faces out.':'The original flat lid faces the skull.';
 const note=curve?(pocket?'Teal shows the matching pocket.':'The wings remain straight.') :pocket?(step?'The projecting step fits inside the illustrated recess. A and B sit 1 mm above C.':'Only part of the scan reaches the flat lid, so the pocket follows an irregular outline.'):(step?'The projecting step holds the shoulder above the scan.':'The skull curves away from the strip ends.');
 $('sk-face').textContent=face+' '+note;
 $('screw-demo').href='?view=skull&angle=screw&v='+variant;
 $('sk-exits').textContent=step?'Exit centers sit 10.42 mm above the shoulder.':'Exit centers sit 1.50 mm above the lid.';
 $('sk-section-plot').innerHTML=stripSection(step,pocket,curve);
 $('sk-section-text').innerHTML=pocket?'<b>Teal marks the pocket.</b> Dashes trace the uncut surface. Strip C aligns with the top of the scan. Gaps remain at the holes.':'Both outer holes sit above the uncut surface. Choose <b>Pocket concept</b> to compare the lowered position.';
 $('sk-tag').hidden=!pocket&&!curve;
 $('sk-tag').textContent=empty?'Illustrative pocket':pocket?(curve?'Pocket + curved base':'Pocket concept'):'Curved base concept';
 if(skull){skull.setVariant(variant);skull.concept(surface,curve)}
}
function skFile(src){return new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.onload=resolve;s.onerror=reject;s.src='v19/skull/'+src+'.js?pad=1';document.head.appendChild(s)
})}
function skSync(){
 const empty=surface==='empty',bare=$('sk-bare').checked&&!empty;
 for(const el of all('[data-surface]'))press(el,el.dataset.surface===surface);
 $('sk-stage').classList.toggle('is-empty',empty);
 for(const part of ['tub','lid','dummy'])skull?.show(part,!bare);
 skull?.show('guides',detailed&&$('sk-lines').checked&&!empty);
 $('review-pocket').hidden=surface!=='pocket';
 skull?.show('probes',$('sk-probes').checked&&!bare&&!empty);
 $('sk-probes').disabled=bare||empty;
 $('sk-lines').disabled=$('sk-bare').disabled=empty;
 for(const b of all('[data-sk]'))b.disabled=empty&&['side','end','under'].includes(b.dataset.sk);
 skullNotes()
}
// The overview moves all six examples. The detail isolates the near wing of C. The slider controls
// translation only. Its end point is head contact with the reference cone in the pad.
const seatRange=$('screw-depth'),seatAction=$('screw-action'),moveAll=$('move-six');
let motion=0,seatTarget=100;
function stopMotion(){
 if(motion)cancelAnimationFrame(motion);
 motion=0
}
function showSeat(value,fast=false){
 seatRange.value=value;progress(seatRange);
 const n=+seatRange.value;
 const label=n===100?'Seated':n<36?'Above hole':'In hole';
 $('screw-status').textContent=label;
 seatRange.setAttribute('aria-valuetext',label+', '+n+'%');
 seatAction.textContent=motion?'Pause':seatTarget?'Seat screw':'Lift screw';
 moveAll.textContent=motion?'Pause':seatTarget?'Seat screws':'Lift screws';
 skull?.hardware(!detailed,startView==='screw',n/100,fast)
}
function setSeat(n){
 stopMotion();
 seatTarget=n>=100?0:100;
 showSeat(n)
}
seatRange.oninput=()=>{stopMotion();seatTarget=+seatRange.value===100?0:100;showSeat(seatRange.value,true)};
seatRange.onchange=()=>save(false);
moveAll.onclick=seatAction.onclick=()=>{
 const orig=+seatRange.value;
 if(motion){stopMotion();showSeat(orig);save(false);return}
 const distance=seatTarget-orig;
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(250,Math.abs(distance)*17);
 const start=performance.now();
 function tick(now){
  const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
  if(t===1){setSeat(seatTarget);save(false);return}
  showSeat(orig+distance*t*t*(3-2*t),true);
  motion=requestAnimationFrame(tick)
 }
 motion=requestAnimationFrame(tick)
};

function skView(name,initialSeat){
 const same=startView===name;
 stopMotion();
 startView=name;
 $('screw-controls').hidden=name!=='screw'||detailed;
 $('review-probes').hidden=name==='screw';
 $('pad-link').hidden=name!=='screw'||detailed;
 $('sk-stage').classList.toggle('bench-focus',name==='screw'&&!detailed);
 $('review-title').textContent=name==='screw'&&!detailed?'Screw seat · Bench view':'Sheep skull mount';
 $('review-silver').textContent=name==='screw'?'Screw':'Screws';
 $('review-silver').hidden=surface==='pocket';
 moveAll.hidden=name!=='iso'||detailed;
 if(!detailed&&(name==='screw'||name==='iso'))setSeat(initialSeat??(same?+seatRange.value:name==='iso'?100:0));
 else skull?.hardware(!detailed&&surface==='scan',false,1);
 all('[data-review]').forEach(b=>press(b,b.dataset.review===name));
 if(name==='under'&&$('sk-bare').checked){$('sk-bare').checked=false;skSync()}
 if(name==='end'){$('sk-bare').checked=false;$('sk-probes').checked=true;skSync()}
 skull?.whole(name==='whole');skull?.preset(name==='whole'?'iso':name==='iso'&&!detailed?'assembly':name)
}
function skLift(n){
 $('sk-lift').value=n;progress($('sk-lift'));skull?.explode(n);
 $('sk-height').value=+(n*.18).toFixed(1)+' mm';press($('sk-rest'),+n===0);press($('sk-up'),+n===100);
 $('sk-rest').textContent=surface==='scan'?'Rest position':'Lower box'
}
function skChoose(mode,lift){
 const was=surface;surface=mode;
 $('sk-bare').checked=false;
 skSync();
 skLift(lift??(mode==='scan'?0:mode==='empty'?+$('sk-lift').value:was==='empty'?0:70));
 skView(mode==='empty'?'inset':mode==='pocket'?'reveal':'iso');
 save(false)
}
// Presentation presets always show the enclosure, plates and probe tails together.
function present(view){
 surface=view==='reveal'?'pocket':'scan';
 $('sk-bare').checked=false;$('sk-probes').checked=true;$('sk-curve').checked=true;
 skSync();skLift(surface==='pocket'?70:0);skView(view,view==='iso'?100:0)
}
all('[data-review]').forEach(b=>b.onclick=()=>{present(b.dataset.review);save(false)});
$('review-reset').onclick=()=>{skView(startView);save(false)};
$('show-details').onclick=()=>{
 detailed=true;
 if(startView==='screw'||startView==='iso')skView('iso');
 else skull?.hardware(false,false,1);
 skSync();route('skull');save(true);$('show-presentation').focus({preventScroll:true})
};
$('show-presentation').onclick=()=>{
 detailed=false;
 present(surface==='scan'?(startView==='whole'?'whole':'iso'):'reveal');
 route('skull');save(true);$('show-details').focus({preventScroll:true})
};
async function skullStart(){
 if(skull){skull.redraw();return}
 if(skloading)return;
 skloading=true;
 try{
  await Promise.all([skFile('ovine'),skFile('mount')]);
  if(!window.ovineMesh?.v?.length||!window.mountSkull)throw Error('Model unavailable');
  skull=window.mountSkull($('sk-cad'),({view,ppm,whole,underside})=>{
   const preset=whole?'whole':['reveal','inset','assembly'].includes(view)?'iso':view;
   all('[data-sk]').forEach(b=>press(b,preset===b.dataset.sk));
   if(view==='free'&&startView==='under'){startView='free';save(false)}
   // The orthographic renderer reports CSS pixels per mm after zoom and resize.
   const limit=Math.min($('sk-field').clientWidth*.25,detailed?116:136);
   const mm=[.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000].filter(n=>n*ppm<=limit).pop()||.05;
   const bar=$('review-scale');
   bar.hidden=false;bar.style.setProperty('--span',mm*ppm+'px');
   $('sk-scale').style.width=mm*ppm+'px';
   const label=mm+' mm';
   for(const el of [bar,$('sk-scale')])if(el.firstElementChild.textContent!==label)el.firstElementChild.textContent=label;
   $('sk-hidden').hidden=!underside
  });
  $('sk-loading').hidden=true;
  skSync();skView(startView);skLift(+$('sk-lift').value);
 }catch(err){$('sk-loading').innerHTML='The 3D model could not load. <a href="v19/downloads/V19_Skull_Interface.pdf?wing=10">Open the comparison PDF</a>.'}
 finally{skloading=false}
}
all('[data-sk]').forEach(b=>b.onclick=()=>{
 skView(surface==='empty'&&b.dataset.sk==='iso'?'inset':b.dataset.sk);
 save(false)
});
all('[data-surface]').forEach(b=>b.onclick=()=>{if(surface!==b.dataset.surface)skChoose(b.dataset.surface)});
all('[data-sk-demo]').forEach(b=>b.onclick=()=>{
 if(b.dataset.skDemo==='step')$('sk-curve').checked=true;
 setVersion(b.dataset.skDemo);$('sk-probes').checked=true;skChoose('pocket',70);
 $('skull').scrollIntoView({block:'start'})
});
$('sk-return').onclick=()=>skChoose('pocket',0);
$('sk-curve').onchange=()=>{skSync();if($('sk-curve').checked&&startView==='whole')skView('under');save(false)};
$('sk-lines').onchange=$('sk-probes').onchange=skSync;
$('sk-bare').onchange=()=>{skSync();skView($('sk-bare').checked?'top':'iso');save(false)};
$('sk-up').onclick=()=>{skLift(100);save(false)};$('sk-rest').onclick=()=>{skLift(0);save(false)};
$('sk-lift').oninput=e=>skLift(+e.target.value);
$('sk-lift').onchange=()=>save(false);
$('sk-minus').onclick=()=>skull?.zoom(.8);$('sk-plus').onclick=()=>skull?.zoom(1.25);
$('sk-fit').onclick=()=>skull?.fit();
$('sk-reset').onclick=()=>{
 surface='scan';$('sk-lines').checked=$('sk-probes').checked=true;$('sk-bare').checked=false;$('sk-curve').checked=true;skull?.reset();skSync();skLift(0);skView('whole');save(false)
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
 u.searchParams.set('view',tab);
 if(tab==='drawings'&&page)u.searchParams.set('sheet',page);
 // Preserve explicit flat links when step side down is the default.
 if(variant==='flat')u.searchParams.set('v','flat');
 else if(tab==='model')u.searchParams.set('v','pocket');
 else if(tab==='skull')u.searchParams.set('v','step');
 if(tab==='skull'){
  if(surface!=='scan')u.searchParams.set('surface',surface);
  if(detailed)u.searchParams.set('details','1');
  if(variant==='step'&&!$('sk-curve').checked)u.searchParams.set('curve','0');
  if(startView==='screw'&&!detailed){
   u.searchParams.set('angle','screw');
   if(+seatRange.value)u.searchParams.set('seat',seatRange.value)
  }
  if(startView==='whole')u.searchParams.set('angle','whole');
  if(startView==='iso'&&surface==='scan'){
   u.searchParams.set('angle','iso');
   if(!detailed&&+seatRange.value!==100)u.searchParams.set('seat',seatRange.value)
  }
  if(startView==='under'&&surface!=='empty')u.searchParams.set('angle','under');
  if(surface!=='empty'&&+$('sk-lift').value!==(surface==='pocket'?70:0))u.searchParams.set('lift',$('sk-lift').value)
 }
 return u
}
function save(push){
 if(location.protocol!=='file:')history[push?'pushState':'replaceState']({},'',urlFor(screen));
 all('nav a').forEach(a=>a.href=urlFor(a.dataset.go));
}
function route(tab,n){
 screen=screens.includes(tab)?tab:'model';
 if(screen!=='skull')stopMotion();
 document.body.classList.toggle('presenting',screen==='skull'&&!detailed);
 document.body.classList.toggle('engineering',screen==='skull'&&detailed);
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
 const q=new URLSearchParams(location.search),v=q.get('v')==='flat'?'flat':'step';
 if(!screen||variant!==v)setVersion(v);
 // Bare site links open the presentation. Preserve existing bench model links.
 const target=q.get('view')||(q.has('v')?'model':'skull');
 if(target==='skull'){
  surface=['pocket','empty'].includes(q.get('surface'))?q.get('surface'):'scan';
  detailed=q.get('details')==='1'||['#sk-compare','#sk-risd'].includes(location.hash)||
    surface==='empty'||q.get('angle')==='under'||q.has('lift')||(v==='step'&&q.get('curve')==='0');
  $('sk-curve').checked=v!=='step'||q.get('curve')!=='0';$('sk-bare').checked=false;
  if(!detailed)$('sk-probes').checked=true;
  const n=q.has('lift')?+q.get('lift'):NaN;
  skSync();skLift(Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):surface==='pocket'?70:0);
  const angle=q.get('angle');
  if(!detailed&&surface==='scan'&&angle!=='whole'){
   const detail=angle==='screw',fallback=detail?0:100;
   const position=q.has('seat')?+q.get('seat'):fallback;
   skView(detail?'screw':'iso',Number.isFinite(position)?Math.min(100,Math.max(0,Math.round(position))):fallback)
  }else skView(surface==='empty'?'inset':angle==='under'?'under':surface==='pocket'?'reveal':angle==='whole'?'whole':'iso');
 }
 if(v==='flat'&&q.has('curve')&&location.protocol!=='file:'){
   const clean=new URL(location.href);clean.searchParams.delete('curve');history.replaceState({},'',clean)
  }
 route(target,q.get('sheet')||0);
 all('nav a').forEach(a=>a.href=urlFor(a.dataset.go));
 if(screen==='skull'&&['#sk-compare','#sk-risd'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView({block:'start'});
 if(screen==='downloads'&&['#kit','#viewer'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView({block:'center'})
}
window.addEventListener('popstate',load);load()
})();
