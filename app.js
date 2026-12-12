'use strict';
const $=s=>document.querySelector(s), E=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cat='Vše',fav=new Set(read('pattaya-favorites-v1',[]));
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const map=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.q+', Thailand');
const route=p=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent('Pattaya Park Tower, Thailand')+'&destination='+encodeURIComponent((p.routeQuery||p.q)+', Thailand')+'&travelmode=driving';
function link(label,url){let a=E('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function card(p){const a=E('article','place');a.dataset.category=p.cat;a.dataset.id=String(p.id);a.id='place-'+p.id;if(p.photo){const f=E('figure','photo-wrap'),img=E('img');img.src=p.photo.path;img.alt=p.name;img.loading='lazy';const c=E('figcaption','credit');appendPhotoCredit(c,p.photo);let fallback=false;if(p.photo.external)img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{if(p.photo.external&&p.video&&!fallback){fallback=true;img.src='https://i.ytimg.com/vi/'+p.video+'/hqdefault.jpg';img.alt='Náhradní náhled videa: '+p.name;c.replaceChildren(link('Náhradní náhled videa · YouTube','https://www.youtube.com/watch?v='+p.video));}else{f.replaceChildren(E('p','credit','Fotografii se nepodařilo načíst. '),link('Zobrazit na mapě',map(p)));}});const zoom=E('button','photo-open');zoom.type='button';zoom.onclick=()=>openPhoto(fallback?{...p,photo:null,extraPhoto:null,photos:[],videoPreview:true}:p,0,zoom);zoom.setAttribute('aria-label','Zvětšit fotografii: '+p.name);zoom.append(img);f.append(zoom,c);if(p.extraPhoto||(p.photos||[]).length){const extra=E('figcaption','credit');const more=E('button','photo-more','Další snímek');more.type='button';more.onclick=()=>openPhoto(p,1,more);extra.append(more);if(p.extraPhoto){extra.append(document.createTextNode(' · '));appendPhotoCredit(extra,p.extraPhoto);}f.append(extra)}a.append(f)}else if(p.videoPreview){const f=E('figure','photo-wrap video-preview'),aVideo=E('button','photo-open'),img=E('img');img.src='https://i.ytimg.com/vi/'+p.video+'/hqdefault.jpg';img.alt='Náhled videa: '+p.name;img.loading='lazy';img.referrerPolicy='no-referrer';const c=E('figcaption','credit');c.append(link('▶ Náhled videa · YouTube','https://www.youtube.com/watch?v='+p.video));img.addEventListener('error',()=>{aVideo.replaceChildren(E('span','credit','Náhled není dostupný – video lze otevřít v detailu'))});aVideo.type='button';aVideo.onclick=()=>openPhoto(p,0,aVideo);aVideo.append(img,E('span','playmark','▶'));aVideo.setAttribute('aria-label','Zvětšit náhled videa: '+p.name);f.append(aVideo,c);a.append(f)}
const b=E('div','content'),meta=E('div','meta');meta.append(E('span','',p.cat+' · '+p.area));const heart=E('button','favbtn',fav.has(p.id)?'♥':'♡');heart.type='button';heart.setAttribute('aria-label',(fav.has(p.id)?'Odebrat z oblíbených: ':'Přidat do oblíbených: ')+p.name);heart.setAttribute('aria-pressed',String(fav.has(p.id)));heart.onclick=()=>{fav.has(p.id)?fav.delete(p.id):fav.add(p.id);save('pattaya-favorites-v1',[...fav]);if($('#fav').checked)render();else{heart.textContent=fav.has(p.id)?'♥':'♡';heart.setAttribute('aria-pressed',String(fav.has(p.id)));heart.setAttribute('aria-label',(fav.has(p.id)?'Odebrat z oblíbených: ':'Přidat do oblíbených: ')+p.name)}};meta.append(heart);b.append(meta,E('h2','',p.name));if(p.originalName)b.append(E('p','original-name',p.originalName));if(p.top)b.append(E('span','tip','NÁŠ TIP · jedinečné prostředí'));b.append(E('p','desc',p.desc));
const d=E('div','data');d.append(E('p','rating',p.rating!==null?'★ '+p.rating.toLocaleString('cs-CZ')+'/5'+(p.ratingCount?' · '+p.ratingCount.toLocaleString('cs-CZ')+' recenzí':' · návštěvnické hodnocení'):'Hodnocení: viz recenze v mapách'));d.append(E('p','',p.km!==null?(p.km===0?'Výchozí bod':p.km.toLocaleString('cs-CZ')+' km · cca '+p.mins+' min autem'+(p.routeLabel?' · '+p.routeLabel:'')):p.id===7?'Ostrov · doprava lodí':p.airKm!=null?'Cca '+p.airKm.toLocaleString('cs-CZ')+' km vzdušnou čarou':'Vzdálenost: vypočítá navigace'));d.append(E('p','',p.fee));b.append(d);if(!p.photo&&!p.videoPreview)b.append(E('p','missing','Fotografie nejsou součástí webu; otevřete galerii v mapách.'));const links=E('div','links');links.append(link('Mapa, fotky a recenze',map(p)),link('Trasa',route(p)));if(p.video)links.append(link('Video z místa','https://www.youtube.com/watch?v='+p.video));if(p.gallery)links.append(link('Fotogalerie místa',p.gallery));if(p.web)links.append(link('Web / ceny',p.web));if(p.source&&p.source!==p.web)links.append(link('Zdroj ceny',p.source));if(p.ratingSource)links.append(link('Zdroj hodnocení',p.ratingSource));b.append(links);a.append(b);return a}
function render(){const q=normalize($('#search').value.trim());let arr=PLACES.filter(p=>(cat==='Vše'||p.cat===cat)&&(!$('#top').checked||p.top)&&(!$('#fav').checked||fav.has(p.id))&&normalize([p.name,p.originalName||'',p.q,p.area,p.cat,p.desc].join(' ')).includes(q));const sort=$('#sort').value;const asc=k=>(a,b)=>(a[k]??Infinity)-(b[k]??Infinity)||a.id-b.id;if(sort==='distance')arr.sort(asc('km'));if(sort==='price')arr.sort(asc('price'));if(sort==='rating')arr.sort((a,b)=>(b.rating??-1)-(a.rating??-1)||a.id-b.id);if(sort==='name')arr.sort((a,b)=>a.name.localeCompare(b.name,'cs'));if(sort==='default')arr.sort((a,b)=>Number(b.top)-Number(a.top)||a.id-b.id);$('#count').textContent=arr.length+' z '+PLACES.length+' míst';const active=Boolean(q||$('#top').checked||$('#fav').checked||sort!=='default');$('#filter-toggle').textContent=active?'Filtry •':'Filtry';$('#clear-filters').hidden=!active;$('#list').replaceChildren(...(arr.length?arr.map(card):[E('p','empty','Žádná místa neodpovídají výběru.')]));window.dispatchEvent(new CustomEvent('pattaya-results',{detail:arr}));}
const toolbar=$('.toolbar'),list=$('#list');
const categories=['Vše',...new Set(PLACES.map(p=>p.cat))];
function revealResults(){const visiblePanel=$('#map-panel');const section=visiblePanel&&!visiblePanel.hidden?visiblePanel:list;const target=section.getBoundingClientRect().top+window.scrollY-toolbar.offsetHeight-12;if(window.scrollY>target+20)window.scrollTo({top:Math.max(0,target),behavior:'instant'});}
function updateResults(){render();revealResults();}
function chooseCategory(c){cat=c;for(const x of $('#cats').children){const active=x.dataset.category===c;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));}$('#category-select').value=c;updateResults();}
for(const c of categories){let b=E('button','chip'+(c===cat?' active':''),c);b.dataset.category=c;b.type='button';b.setAttribute('aria-pressed',String(c===cat));b.onclick=()=>chooseCategory(c);$('#cats').append(b);let option=E('option','',c==='Vše'?'Všechny kategorie':c);option.value=c;$('#category-select').append(option);}
$('#category-select').addEventListener('change',e=>chooseCategory(e.target.value));
for(const id of ['search','top','fav','sort'])$('#'+id).addEventListener(id==='search'?'input':'change',updateResults);
$('#filter-toggle').onclick=()=>{let panel=$('#filter-panel');panel.hidden=!panel.hidden;$('#filter-toggle').setAttribute('aria-expanded',String(!panel.hidden));};
$('#clear-filters').onclick=()=>{$('#search').value='';$('#top').checked=false;$('#fav').checked=false;$('#sort').value='default';updateResults();};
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
