'use strict';
(()=>{
 const panel=document.querySelector('#map-panel'),toggle=document.querySelector('#map-toggle'),close=document.querySelector('#map-close'),status=document.querySelector('#map-status'),note=document.querySelector('#map-note'),legend=document.querySelector('#map-legend');
 let map=null,layer=null,visible=PLACES,base=PLACES.find(p=>p.id===6),markers=[];
 const colors={'Restaurace u moře':'#087b78','Zahradní a tematické':'#568133','Chrámy a příroda':'#b77a16','Zábava':'#8850af','Večerní zábava':'#ba426b','Adrenalin a akce':'#c75421','Trhy a večer':'#a66e24','V okolí věže':'#327c66','Volitelný výlet':'#427dbe'};
 const make=(tag,txt)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;return a;};
 const coords=p=>[p.lat,p.lon];
 const has=p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon);
 function jumpTo(el){if(!el)return;const bar=document.querySelector('.toolbar');const y=el.getBoundingClientRect().top+window.scrollY-bar.offsetHeight-12;window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 function ext(label,url){const a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 function popup(p){const box=make('div');box.className='map-popup';box.append(make('strong',p.name),make('p',p.cat+' · '+p.area));if(p.mapLabel)box.append(make('p',p.mapLabel));if(p.km!=null)box.append(make('p',p.id===6?'Výchozí bod':p.km.toLocaleString('cs-CZ')+' km · cca '+p.mins+' min autem'+(p.routeLabel?' · '+p.routeLabel:'')));else if(p.id===7)box.append(make('p','Výlet lodí'));
 const a=make('button','Zobrazit kartu');a.type='button';a.onclick=()=>jumpTo(document.querySelector('#place-'+p.id));
 if(document.querySelector('#place-'+p.id))box.append(a);box.append(ext('Google Maps','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((p.routeQuery||p.q)+', Thailand')));return box;}
 function draw(){if(!map)return;layer.clearLayers();markers=[];const list=visible.filter(has);status.textContent=list.length+' z '+visible.length+' vybraných míst na mapě';let bounds=[];
 if(has(base)){let m=L.circleMarker(coords(base),{radius:10,color:'#fff',weight:3,fillColor:'#133e43',fillOpacity:1}).addTo(layer).bindTooltip('Pattaya Park Tower – výchozí bod');m.bindPopup(popup(base));bounds.push(coords(base));}
 for(const p of list){if(p.id===6)continue;const m=L.circleMarker(coords(p),{radius:8,color:'#fff',weight:2,fillColor:colors[p.cat]||'#087b78',fillOpacity:1}).addTo(layer);m.bindPopup(popup(p));m.bindTooltip(p.name,{direction:'top'});markers.push(m);bounds.push(coords(p));}
 legend.replaceChildren(...[...new Set(list.map(p=>p.cat))].map(c=>{const el=make('span',c),dot=make('i');dot.style.background=colors[c]||'#087b78';el.prepend(dot);return el;}));
 if(bounds.length>1)map.fitBounds(bounds,{padding:[22,22],maxZoom:15,animate:false});else if(bounds.length)map.setView(bounds[0],14);
 }
 function init(){if(map)return true;if(typeof L==='undefined'){note.textContent='Mapu se nepodařilo načíst. Jednotlivé odkazy na Google Maps v kartách zůstávají dostupné.';return false;}
 map=L.map('places-map',{scrollWheelZoom:false,keyboard:true,zoomControl:true}).setView(coords(base),12);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});let failed=0;tiles.on('tileerror',()=>{if(++failed>3)note.textContent='Mapový podklad se nepodařilo načíst; body a odkazy zůstávají dostupné.';});tiles.addTo(map);layer=L.layerGroup().addTo(map);return true;}
 function show(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Skrýt mapu':'Mapa';if(open){if(init()){map.invalidateSize();draw();}requestAnimationFrame(()=>jumpTo(panel));}else toggle.focus({preventScroll:true});}
 toggle.onclick=()=>show(panel.hidden);close.onclick=()=>show(false);
 window.addEventListener('pattaya-results',e=>{visible=e.detail;if(!panel.hidden)draw();});
 visible=Array.from(document.querySelectorAll('.place[data-id]')).map(el=>PLACES.find(p=>p.id===Number(el.dataset.id))).filter(Boolean);
})();
