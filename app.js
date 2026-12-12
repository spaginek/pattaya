'use strict';
const $=s=>document.querySelector(s), E=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cat='Vše',quick='',fav=new Set(read('pattaya-favorites-v1',[]));
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const map=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.q+', Thailand');
const route=p=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent('Pattaya Park Tower, Thailand')+'&destination='+encodeURIComponent((p.routeQuery||p.q)+', Thailand')+'&travelmode=driving';
function link(label,url){let a=E('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const quickOptions=[['near','Nejblíže ubytování','Do 5 km po silnici','⌖'],['sunset','Západy slunce','Výhledy a moře','☀'],['family','Zábava s dětmi','Rodinné tipy','♡'],['free','Vstup zdarma','Běžná návštěva','✓'],['rain','Když prší','Převážně uvnitř','☂'],['evening','Kam večer','Večerní atmosféra','☾']];
function cardPhotos(p){
 const f=E('figure','photo-wrap'),stage=E('div','card-photo-stage'),zoom=E('button','photo-open'),img=E('img'),c=E('figcaption','credit');
 const slides=[p.photo,p.extraPhoto,...(p.photos||[])].filter(Boolean);
 let index=0, fallback=false, start=null, suppressUntil=0;
 zoom.type='button';zoom.setAttribute('aria-label','Zvětšit fotografii: '+p.name);img.loading='lazy';img.alt=p.name;
 img.referrerPolicy='no-referrer';zoom.append(img);stage.append(zoom);
 const count=E('span','card-photo-count');count.setAttribute('aria-live','polite');
 function show(){
  fallback=false;img.hidden=false;c.replaceChildren();let x=slides[index];if(!x)return;
  img.alt=p.name+' – fotografie '+(index+1);img.src=x.path;appendPhotoCredit(c,x);count.textContent=(index+1)+' / '+slides.length;
 }
 function move(delta){index=(index+delta+slides.length)%slides.length;show();}
 zoom.onclick=()=>{if(Date.now()<suppressUntil)return;if(fallback)openPhoto({...p,photo:null,extraPhoto:null,photos:[],videoPreview:true},0,zoom);else openPhoto(p,index,zoom);};
 img.addEventListener('error',()=>{
  if(p.video&&!fallback&&navigator.onLine){fallback=true;img.src='https://i.ytimg.com/vi/'+p.video+'/hqdefault.jpg';img.alt='Náhradní náhled videa: '+p.name;c.replaceChildren(link('Náhradní náhled videa · YouTube','https://www.youtube.com/watch?v='+p.video));}
  else {img.hidden=true;c.replaceChildren(E('span','','Fotografie nyní není dostupná.'));if(p.video)c.append(document.createTextNode(' '),link('Video','https://www.youtube.com/watch?v='+p.video));}
 });
 if(slides.length>1){
  for(const [delta,label,cls,glyph] of [[-1,'Předchozí snímek','card-prev','‹'],[1,'Další snímek','card-next','›']]){
   const b=E('button','card-arrow '+cls,glyph);b.type='button';b.setAttribute('aria-label',label+': '+p.name);b.onclick=()=>move(delta);stage.append(b);
  }
  stage.append(count);
  zoom.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
  zoom.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){suppressUntil=Date.now()+500;move(dx<0?1:-1);}},{passive:true});
  zoom.addEventListener('touchcancel',()=>{start=null;},{passive:true});
 }
 f.append(stage,c);if(slides.length)show();return f;
}
function datum(label,value,cls=''){const row=E('div','datum '+cls);row.append(E('span','datum-label',label),E('span','datum-value',value));return row;}
function syncFav(){const t=$('#fav-toggle');t.setAttribute('aria-pressed',String($('#fav').checked));t.querySelector('span').textContent=$('#fav').checked?'♥':'♡';$('#fav-count').textContent=String(fav.size);}
function card(p){
 const a=E('article','place');a.dataset.category=p.cat;a.dataset.id=String(p.id);a.id='place-'+p.id;
 a.append(cardPhotos(p));
 const b=E('div','content'),meta=E('div','meta');meta.append(E('span','',p.cat+' · '+p.area));
 const heart=E('button','favbtn');heart.type='button';
 function paintHeart(){heart.textContent=fav.has(p.id)?'♥':'♡';heart.setAttribute('aria-pressed',String(fav.has(p.id)));heart.setAttribute('aria-label',(fav.has(p.id)?'Odebrat z oblíbených: ':'Přidat do oblíbených: ')+p.name);}
 paintHeart();heart.onclick=()=>{fav.has(p.id)?fav.delete(p.id):fav.add(p.id);save('pattaya-favorites-v1',[...fav]);syncFav();if($('#fav').checked)render();else paintHeart();};
 meta.append(heart);b.append(meta,E('h2','',p.name));if(p.originalName)b.append(E('p','original-name',p.originalName));if(p.top)b.append(E('span','tip','NÁŠ TIP · jedinečné prostředí'));b.append(E('p','desc',p.desc));
 const d=E('div','data');
 d.append(datum('Hodnocení',p.rating!=null?'★ '+p.rating.toLocaleString('cs-CZ')+'/5'+(p.ratingCount?' · '+p.ratingCount.toLocaleString('cs-CZ')+' recenzí':''):'Viz recenze v mapách','rating'));
 d.append(datum('Od věže',p.km!=null?(p.km===0?'Výchozí bod':p.km.toLocaleString('cs-CZ')+' km · cca '+p.mins+' min autem'+(p.routeLabel?' · '+p.routeLabel:'')):p.id===7?'Ostrov · doprava lodí':p.airKm!=null?'Cca '+p.airKm.toLocaleString('cs-CZ')+' km vzdušnou čarou':'Vypočítá navigace'));
 d.append(datum('Cena / vstupné',p.fee));
 if(p.visitEstimate)d.append(datum('Na návštěvu',p.visitEstimate+' · odhad'));
 if(p.familyNote)d.append(datum('Pro koho',p.familyNote));
 b.append(d);
 const links=E('div','links');links.append(link('Mapa, fotky a recenze',map(p)),link('Trasa',route(p)));if(p.video)links.append(link('Video z místa','https://www.youtube.com/watch?v='+p.video));
 const share=E('button','share-place','Sdílet místo');share.type='button';share.onclick=()=>sharePlace(p);links.append(share);b.append(links);
 const more=E('details','source-details'),summary=E('summary','','Další odkazy a zdroje'),sources=E('div','source-links');
 if(p.gallery)sources.append(link('Fotogalerie místa',p.gallery));if(p.web)sources.append(link('Web / ceny',p.web));if(p.source&&p.source!==p.web)sources.append(link('Zdroj ceny',p.source));if(p.ratingSource)sources.append(link('Zdroj hodnocení',p.ratingSource));
 if(sources.childElementCount){more.append(summary,sources);b.append(more);}
 a.append(b);return a;
}
function sharePlace(p){
 const url='https://spaginek.github.io/pattaya/#place-'+p.id;
 const fallback=()=>{$('#share-place').textContent=p.name;$('#share-url').value=url;$('#share-status').textContent='';$('#share-dialog').showModal();};
 if(navigator.share){navigator.share({title:p.name,text:p.name+' · Pattaya & okolí',url}).catch(e=>{if(e.name!=='AbortError')fallback();});}else fallback();
}
function render(){const q=normalize($('#search').value.trim());let arr=PLACES.filter(p=>(!quick||p.quickTags.includes(quick))&&(cat==='Vše'||p.cat===cat)&&(!$('#top').checked||p.top)&&(!$('#fav').checked||fav.has(p.id))&&normalize([p.name,p.originalName||'',p.q,p.area,p.cat,p.desc].join(' ')).includes(q));const sort=$('#sort').value;const asc=k=>(a,b)=>(a[k]??Infinity)-(b[k]??Infinity)||a.id-b.id;if(sort==='distance')arr.sort(asc('km'));if(sort==='price')arr.sort(asc('price'));if(sort==='rating')arr.sort((a,b)=>(b.rating??-1)-(a.rating??-1)||a.id-b.id);if(sort==='name')arr.sort((a,b)=>a.name.localeCompare(b.name,'cs'));if(sort==='default')arr.sort((a,b)=>Number(b.top)-Number(a.top)||a.id-b.id);$('#count').textContent=arr.length+' z '+PLACES.length+' míst';const active=Boolean(q||$('#top').checked||$('#fav').checked||sort!=='default'||quick);syncFav();$('#quick-active').hidden=!quick;$('#quick-label').textContent=quick?quickOptions.find(x=>x[0]===quick)[1]:'';for(const btn of $('#quick-picks').children)btn.setAttribute('aria-pressed',String(btn.dataset.quick===quick));$('#filter-toggle').textContent=active?'Filtry •':'Filtry';$('#clear-filters').hidden=!active;$('#list').replaceChildren(...(arr.length?arr.map(card):[E('p','empty','Žádná místa neodpovídají výběru.')]));window.dispatchEvent(new CustomEvent('pattaya-results',{detail:arr}));}
const toolbar=$('.toolbar'),list=$('#list');
const categories=['Vše',...new Set(PLACES.map(p=>p.cat))];
function revealResults(){const visiblePanel=$('#map-panel');const section=visiblePanel&&!visiblePanel.hidden?visiblePanel:list;const target=section.getBoundingClientRect().top+window.scrollY-toolbar.offsetHeight-12;if(window.scrollY>target+20)window.scrollTo({top:Math.max(0,target),behavior:'instant'});}
function updateResults(){render();revealResults();}
function chooseCategory(c){cat=c;for(const x of $('#cats').children){const active=x.dataset.category===c;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));}$('#category-select').value=c;updateResults();}
for(const c of categories){let b=E('button','chip'+(c===cat?' active':''),c);b.dataset.category=c;b.type='button';b.setAttribute('aria-pressed',String(c===cat));b.onclick=()=>chooseCategory(c);$('#cats').append(b);let option=E('option','',c==='Vše'?'Všechny kategorie':c);option.value=c;$('#category-select').append(option);}
$('#category-select').addEventListener('change',e=>chooseCategory(e.target.value));
for(const [id,title,sub,icon] of quickOptions){const b=E('button','quick-choice');b.type='button';b.dataset.quick=id;b.setAttribute('aria-pressed','false');const text=E('span','quick-text');text.append(E('strong','',title),E('small','',sub));const glyph=E('span','quick-glyph',icon);glyph.setAttribute('aria-hidden','true');b.append(glyph,text);b.onclick=()=>{quick=quick===id?'':id;chooseCategory('Vše');if(quick){window.scrollTo({top:Math.max(0,toolbar.getBoundingClientRect().top+scrollY-4),behavior:'instant'});}};$('#quick-picks').append(b);}
$('#quick-clear').onclick=()=>{quick='';updateResults();};
$('#fav-toggle').onclick=()=>{$('#fav').checked=!$('#fav').checked;updateResults();};

for(const id of ['search','top','fav','sort'])$('#'+id).addEventListener(id==='search'?'input':'change',updateResults);
$('#filter-toggle').onclick=()=>{let panel=$('#filter-panel');panel.hidden=!panel.hidden;$('#filter-toggle').setAttribute('aria-expanded',String(!panel.hidden));};
$('#clear-filters').onclick=()=>{quick='';$('#search').value='';$('#top').checked=false;$('#fav').checked=false;$('#sort').value='default';updateResults();};
function goTop(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
$('#back-top').onclick=goTop;$('#footer-top').onclick=goTop;
function syncScroll(){$('#back-top').hidden=window.scrollY<450; }
window.addEventListener('scroll',syncScroll,{passive:true});syncScroll();
let theme=read('pattaya-theme-v1',null)||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');function setTheme(){document.documentElement.dataset.theme=theme;save('pattaya-theme-v1',theme)}$('#theme').onclick=()=>{theme=theme==='dark'?'light':'dark';setTheme()};setTheme();render();

const photoDialog=$('#photo-dialog');
let photoPlace=null,photoItems=[],photoIndex=0,photoTrigger=null,photoScroll=0,previousOverflow='',swipeStart=null;
function photoSlides(p){
 const slides=[p.photo,p.extraPhoto,...(p.photos||[])].filter(Boolean).map(x=>({...x,src:x.path,kind:'photo'}));
 if((p.videoPreview||p.photo?.external)&&p.video)slides.push({src:'https://i.ytimg.com/vi/'+p.video+'/hqdefault.jpg',kind:'video'});
 return slides;
}
function showPhoto(){
 const x=photoItems[photoIndex];if(!x)return;
 $('#photo-title').textContent=photoPlace.name;
 $('#photo-original').textContent=photoPlace.originalName||'';
 const img=$('#photo-large');img.hidden=false;img.alt=photoPlace.name+(x.kind==='video'?' – náhled videa':' – fotografie');
 img.referrerPolicy='no-referrer';$('#photo-error').hidden=true;img.src=x.src;
 $('#photo-count').textContent=(photoIndex+1)+' / '+photoItems.length+(x.kind==='video'?' · náhled videa':' · fotografie');
 const credit=$('#photo-credit');credit.replaceChildren();
 if(x.credit)appendPhotoCredit(credit,x);
 if(x.kind==='video')credit.textContent='Náhled z YouTube';
 $('#photo-prev').hidden=photoItems.length<2;$('#photo-next').hidden=photoItems.length<2;
 const v=$('#photo-video');v.hidden=!photoPlace.video;if(photoPlace.video)v.href='https://www.youtube.com/watch?v='+photoPlace.video;
}
function openPhoto(p,i,trigger){
 photoItems=photoSlides(p);if(!photoItems.length)return;photoPlace=p;photoIndex=Math.min(i,photoItems.length-1);photoTrigger=trigger;photoScroll=window.scrollY;
 previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';showPhoto();photoDialog.showModal();
 $('#photo-close').focus({preventScroll:true});
}
function movePhoto(delta){if(photoItems.length<2)return;photoIndex=(photoIndex+delta+photoItems.length)%photoItems.length;showPhoto();}
$('#photo-close').onclick=()=>photoDialog.close();
$('#photo-prev').onclick=()=>movePhoto(-1);$('#photo-next').onclick=()=>movePhoto(1);
photoDialog.addEventListener('click',e=>{if(e.target===photoDialog)photoDialog.close();});
photoDialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;window.scrollTo({top:photoScroll,behavior:'instant'});if(photoTrigger&&photoTrigger.isConnected)photoTrigger.focus({preventScroll:true});photoTrigger=null;});
photoDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1);}if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1);}});
$('#photo-large').addEventListener('touchstart',e=>{if(e.touches.length===1)swipeStart=[e.touches[0].clientX,e.touches[0].clientY];else swipeStart=null;},{passive:true});
$('#photo-large').addEventListener('touchend',e=>{if(!swipeStart)return;const t=e.changedTouches[0],dx=t.clientX-swipeStart[0],dy=t.clientY-swipeStart[1];swipeStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)movePhoto(dx<0?1:-1);},{passive:true});

$('#photo-large').addEventListener('error',()=>{const x=photoItems[photoIndex];if(x?.external&&photoPlace?.video){const n=photoItems.findIndex(z=>z.kind==='video');if(n>=0&&n!==photoIndex){photoIndex=n;showPhoto();return;}}$('#photo-large').hidden=true;$('#photo-error').hidden=false;});

function appendPhotoCredit(el,x){
 if(x.external){el.append(document.createTextNode('Externí fotografie · '),link(x.credit||'Zdroj',x.source));return;}
 el.append(document.createTextNode(x.credit+(x.original?' · originál · ':' · zmenšeno · ')),link(x.license,x.licenseUrl),document.createTextNode(' · '),link('Zdroj',x.source));
}

$('#share-close').onclick=()=>$('#share-dialog').close();
$('#share-dialog').addEventListener('click',e=>{if(e.target===$('#share-dialog'))$('#share-dialog').close();});
$('#share-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#share-url').value);$('#share-status').textContent='Odkaz zkopírován.';}catch{$('#share-url').focus();$('#share-url').select();$('#share-status').textContent='Označený odkaz zkopírujte ručně.';}};
function followHash(){
 const m=location.hash.match(/^#place-(\d+)$/);if(!m||!PLACES.some(p=>p.id===Number(m[1])))return;
 quick='';$('#search').value='';$('#top').checked=false;$('#fav').checked=false;$('#sort').value='default';chooseCategory('Vše');
 requestAnimationFrame(()=>{const el=document.getElementById('place-'+m[1]);if(el){const y=el.getBoundingClientRect().top+scrollY-toolbar.offsetHeight-12;window.scrollTo({top:Math.max(0,y),behavior:'instant'});}});
}
window.addEventListener('hashchange',followHash);if(location.hash)followHash();
function syncOnline(){$('#offline-note').hidden=navigator.onLine;}
window.addEventListener('online',()=>{syncOnline();render();});window.addEventListener('offline',syncOnline);syncOnline();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
