const FIXC={"503366ff":[31.219089,121.456688],"d5d94154":[31.22017,121.459167],"ebe2d706":[31.221529,121.456748],"df31158e":[31.220817,121.457876],"96112538":[31.221088,121.461487],"45608132":[31.21914,121.45645],"e6597f8d":[31.221083,121.454092],"2876cdfc":[31.218648,121.464637],"0d54bcd7":[31.220076,121.457957],"ea777eb8":[31.218489,121.457988],"e9701d0a":[31.209009,121.457838],"4aaca704":[31.213357,121.446995],"8e08d1b4":[31.209689,121.457488],"0b521207":[31.211725,121.455737],"7ca5b81a":[31.209315,121.457467],"8be2e35d":[31.220904,121.470897],"c5486edd":[31.22069,121.470403],"26486f71":[31.221857,121.470226],"d154d8b7":[31.221917,121.470426],"11f2a66d":[31.221787,121.470386],"410ba727":[31.220291,121.44619],"df37c8c5":[31.229468,121.448383],"e044ac3b":[31.224237,121.475815],"d3d945ec":[31.210195,121.423495],"00b5deac":[31.219832,121.44816],"faf41139":[31.210195,121.423495],"b8766c9b":[31.230379,121.458917],"c96c247a":[31.230373,121.458696],"a26fa0a1":[31.23097,121.458506],"5710ccec":[31.163216,121.462175],"bd3eeda6":[31.219077,121.447931],"a3286fd6":[31.219077,121.447931],"888cae02":[31.22313,121.45318],"8ca5e582":[31.221222,121.470878],"ce67f58b":[31.23097,121.458506]};const _jp=JSON.parse;JSON.parse=function(s,r){const o=_jp.call(this,s,r);(function w(x){if(x&&typeof x==='object'){if(typeof x.id==='string'&&FIXC[x.id]&&'lat' in x){x.lat=FIXC[x.id][0];x.lng=FIXC[x.id][1]}for(const k in x)w(x[k])}})(o);return o};(function(){
const SALT='wiI9M7uOIHagt4505eO4vA==',ITER=200000,KK='trip-k1';
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ub64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=document.body.dataset.root||'./';
let D=null;

async function keyFromPw(pw){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(SALT),iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},true,['decrypt']);
}
async function dec(key){
  const raw=b64(document.getElementById('d').textContent.trim());
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},key,raw.slice(12));
  return JSON.parse(new TextDecoder().decode(pt));
}
const HK=(location.hash.match(/k=([A-Za-z0-9_-]+)/)||[])[1];
let HASH=HK?'#k='+HK:'';
function linkHash(root){if(!HASH)return;(root||document).querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h&&!/^(https?:|mailto:|#)/.test(h)&&!h.includes('#'))a.setAttribute('href',h+HASH)})}
async function boot(){
  let saved=HK?HK.replace(/-/g,'+').replace(/_/g,'/'):null;
  if(!saved){try{saved=localStorage.getItem(KK)}catch(e){}}
  if(saved){try{const k=await crypto.subtle.importKey('raw',b64(saved),'AES-GCM',true,['decrypt']);D=await dec(k);try{localStorage.setItem(KK,saved)}catch(_){};
    if(!HASH){HASH='#k='+saved.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');try{history.replaceState(null,'',location.pathname+HASH)}catch(_){}}return render()}catch(e){try{localStorage.removeItem(KK)}catch(_){}}}
  gate();
}
async function _unused(){
  let saved=null;
  if(saved){try{const k=await crypto.subtle.importKey('raw',b64(saved),'AES-GCM',true,['decrypt']);D=await dec(k);return render()}catch(e){try{localStorage.removeItem(KK)}catch(_){}}}
  gate();
}
function gate(){
  document.getElementById('app').innerHTML=`<div id="gate"><h1>—</h1><form><input type="password" autocomplete="current-password" placeholder="Пароль" autofocus><button>Открыть</button><div class="err"></div></form></div>`;
  const f=document.querySelector('#gate form');
  f.onsubmit=async e=>{e.preventDefault();const pw=f.querySelector('input').value;f.querySelector('.err').textContent='…';
    try{const k=await keyFromPw(pw);D=await dec(k);const raw=ub64(await crypto.subtle.exportKey('raw',k));try{localStorage.setItem(KK,raw)}catch(_){}
      HASH='#k='+raw.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');try{history.replaceState(null,'',location.pathname+HASH)}catch(_){};render()}
    catch(_){f.querySelector('.err').textContent='Не тот пароль'}};
}

/* map */
function km(a,b,c,d){const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
function walk(k){return k<1?Math.round(k*1000/10)*10+' м · '+Math.max(1,Math.round(k*13))+' мин':k.toFixed(1)+' км · '+Math.round(k*13)+' мин'}
let STY=null;
async function style(){if(STY)return JSON.parse(JSON.stringify(STY));const base=new URL(R,location.href).href;
  const s=await (await fetch(R+'style.json?v=1796059681',{cache:'no-cache'})).json();s.sources.omt.tiles=[base+'tiles/{z}/{x}/{y}.pbf'];s.glyphs=base+'fonts/{fontstack}/{range}.pbf';STY=s;return JSON.parse(JSON.stringify(s))}
async function mkMap(el,o){const m=new maplibregl.Map(Object.assign({container:el,style:await style(),attributionControl:{compact:true},minZoom:9,maxZoom:18,dragRotate:false,pitchWithRotate:false},o||{}));m.touchZoomRotate.disableRotation();m.addControl(new maplibregl.GeolocateControl({positionOptions:{enableHighAccuracy:true},trackUserLocation:true,showAccuracyCircle:true}),'top-right');
  await new Promise(r=>m.on('load',r));return m}
function pinEl(html,cls,href){const e=document.createElement(href?'a':'div');e.className=cls;e.innerHTML=html;if(href)e.setAttribute('href',href+HASH);return e}
function pin(m,p,html,cls,href){return new maplibregl.Marker({element:pinEl(html,cls,href)}).setLngLat([p.lng,p.lat]).addTo(m)}
function zonesLayer(m,zones,cur){
  const fc={type:'FeatureCollection',features:[]};
  zones.forEach(z=>z.polys.forEach(pg=>fc.features.push({type:'Feature',properties:{n:z.n,cur:z.n===cur?1:0},geometry:{type:'Polygon',coordinates:[[...pg.map(v=>[v[1],v[0]]),[pg[0][1],pg[0][0]]]]}})));
  m.addSource('zones',{type:'geojson',data:fc});
  m.addLayer({id:'zfill',type:'fill',source:'zones',paint:{'fill-color':['case',['==',['get','cur'],1],'#CC2229','#000'],'fill-opacity':['case',['==',['get','cur'],1],.07,cur?.02:.05]}});
  m.addLayer({id:'zline',type:'line',source:'zones',paint:{'line-color':['case',['==',['get','cur'],1],'#CC2229','#000'],'line-width':['case',['==',['get','cur'],1],2,1.2],'line-dasharray':[2,1.5],'line-opacity':['case',['==',['get','cur'],1],1,cur?.35:.8]}});
}
function fit(m,pts,pad){if(!pts.length)return;const b=new maplibregl.LngLatBounds();pts.forEach(p=>b.extend([p.lng,p.lat]));m.fitBounds(b,{padding:pad||40,maxZoom:16,duration:0})}
let ME=null;
function locate(m,cb){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>{ME={lat:p.coords.latitude,lng:p.coords.longitude};if(m)pin(m,ME,'я','pin me');cb&&cb()},()=>{},{enableHighAccuracy:true,timeout:8000})}

/* links */
const amap=p=>`https://uri.amap.com/marker?position=${p.lng},${p.lat}&name=${encodeURIComponent(p.cn||p.name)}&coordinate=wgs84&callnative=1`;
const amapGo=p=>`https://uri.amap.com/navigation?to=${p.lng},${p.lat},${encodeURIComponent(p.cn||p.name)}&mode=walk&coordinate=wgs84&callnative=1`;
const gmap=p=>`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
const img=(p,cls)=>p.ph?`<img src="${R}img/${p.ph}" loading="lazy" alt="">`:`<div style="height:100%;display:flex;align-items:center;justify-content:center;font-weight:800;font-stretch:60%;font-size:30px;color:var(--red)">${esc((p.name||'?')[0])}</div>`;
const stTag=(s,m)=>(s==='maybe'?'<span class="t">под вопросом</span>':'')+(m?'<span class="t r">из брифа</span>':'');

function card(p,n,link){return`<a class="card ${p.s}" href="${link}" data-cat="${esc(p.cat)}" data-s="${p.s}"><div class="im">${img(p)}${n?`<span class="nb ${p.s}">${n}</span>`:''}</div><div><h4>${esc(p.name)}</h4><div class="w">${esc(p.what)}</div><div class="tags"><span class="t k">${esc(p.cat)}</span>${stTag(p.s,p.m)}</div>${p._k!=null?`<div class="dist">${walk(p._k)}</div>`:''}</div></a>`}

function render(){
  document.title=D.title;setTimeout(()=>linkHash(),0);
  if(D.type==='index')return rIndex();
  if(D.type==='zone')return rZone();
  if(D.type==='place')return rPlace();
  if(D.type==='memo')return rMemo();
}

function rIndex(){
  const app=document.getElementById('app');
  app.innerHTML=`<div class="wrap"><header class="top"><div class="cap">${esc(D.sub)}</div><h1>${esc(D.title)}</h1></header>
  ${D.sos?`<a class="sosbtn" href="${D.sos}">SOS · памятка, адрес отеля, разговорник →</a>`:''}
  <div class="search"><input placeholder="Поиск по названию" id="q"></div>
  <div id="res"></div>
  <div class="map" id="m"></div>
  <section><h2>Районы</h2>${D.zones.map(z=>`<a class="zrow" href="${z.href}"><span class="dot">${z.n}</span><div><h3>${esc(z.name)}</h3><div class="en">${esc(z.en||'')}</div>${z.about?`<div class="ab">${esc(z.about)}</div>`:''}<p>${esc(z.lead||'')}</p>${z.fromHotel?`<div class="cap" style="color:var(--red);margin-bottom:6px">${esc(z.fromHotel)}</div>`:''}<div class="counts">${z.counts.map(c=>`<span><b>${c[1]}</b> ${esc(c[0])}</span>`).join('')}</div></div><div class="ph">${z.ph?`<img src="${R}img/${z.ph}" loading="lazy">`:''}</div></a>`).join('')}</section>
  <div class="foot">${D.total} мест · «да» и «под вопросом» из отбора</div></div>`;
  mkMap('m').then(m=>{zonesLayer(m,D.zones,0);
    m.addSource('pts',{type:'geojson',data:{type:'FeatureCollection',features:D.pts.map(p=>({type:'Feature',properties:{s:p.s},geometry:{type:'Point',coordinates:[p.lng,p.lat]}}))}});
    m.addLayer({id:'pts',type:'circle',source:'pts',paint:{'circle-radius':3,'circle-color':'#000','circle-opacity':['case',['==',['get','s'],'maybe'],.35,.8]}});
    D.zones.forEach(z=>{if(z.c&&z.polys.length)pin(m,{lat:z.c[0],lng:z.c[1]},z.n,'zn',z.href)});
    pin(m,D.hotel,'H','pin me');
    fit(m,D.zones.filter(z=>z.polys.length).map(z=>({lat:z.c[0],lng:z.c[1]})),50)});
  const q=document.getElementById('q'),res=document.getElementById('res');
  q.oninput=()=>{const v=q.value.trim().toLowerCase();if(v.length<2){res.innerHTML='';return}
    const l=D.pts.filter(p=>(p.name+' '+(p.cn||'')+' '+p.cat).toLowerCase().includes(v)).slice(0,30);
    res.innerHTML=l.length?l.map(p=>card(p,0,p.href)).join(''):'<div class="empty">Ничего</div>';linkHash(res)};
}

function rZone(){
  const app=document.getElementById('app');
  const cats=[...new Set(D.items.map(p=>p.cat))];
  app.innerHTML=`<div class="wrap"><div class="back"><a href="${R}">← ${esc(D.city)}</a><span class="cap">Район ${D.n}</span></div>
  <div class="ztitle"><span class="dot" style="vertical-align:8px;margin-right:8px">${D.n}</span>${esc(D.name)}</div>
  ${D.en?`<div class="cap">${esc(D.en)}</div>`:''}
  ${D.about?`<div class="ab" style="font-size:17px;margin-top:8px">${esc(D.about)}</div>`:''}
  ${D.lead?`<p class="lead">${esc(D.lead)}</p>`:''}${D.why?`<div class="why">${esc(D.why)}</div>`:''}
  ${D.fromHotel?`<div class="cap" style="color:var(--red)">${esc(D.fromHotel)}</div>`:''}
  <div class="zstick"><div class="map" id="m"></div></div>
  <div class="toggles"><button class="tg" id="near">Рядом со мной</button><button class="tg" data-s="yes" aria-pressed="false">Только «да»</button></div>
  <div class="chips"><button class="chip" data-c="" aria-pressed="true">Всё<span>${D.items.length}</span></button>${cats.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="false">${esc(c)}<span>${D.items.filter(p=>p.cat===c).length}</span></button>`).join('')}</div>
  <div id="list"></div>
  ${D.lite&&D.lite.length?`<details class="msec"><summary>Ещё в районе · ${D.lite.length}</summary><div class="note">Не из отбора — просто что тут есть.</div>${[...new Set(D.lite.map(e=>e.cat))].map(c=>`<div class="gh" style="font-size:18px">${esc(c)}</div>${D.lite.filter(e=>e.cat===c).map(e=>`<div class="lite"><b>${esc(e.name)}</b>${e.dates?` <span class="t r">${esc(e.dates)}</span>`:''}<div>${esc(e.w)}</div><div class="la">${esc(e.addr)}${e.note?` · ${esc(e.note)}`:''}</div><div class="la"><a href="${amap({lat:e.lat,lng:e.lng,name:e.name})}" target="_blank" rel="noopener">Amap</a>${(e.src||[]).map((u,i)=>` · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">источник ${i+1}</a>`).join('')}</div></div>`).join('')}`).join('')}</details>`:''}
  <section><h2 style="font-size:24px">Соседние районы</h2>${D.nb.map(z=>`<a class="zrow" href="${z.href}"><span class="dot">${z.n}</span><div><h3 style="font-size:22px">${esc(z.name)}</h3><div class="en">${esc(z.d)}</div></div><div></div></a>`).join('')}</section></div>`;
const ORD2={"2":[16,11,18,20,4,13,14,0,19,1,2,5,3,10,9,7,8,15,17,12,21,22,6],"3":[11,40,5,34,41,33,17,46,12,8,3,6,9,0,25,10,13,1,35,15,4,19,22,24,20,31,26,32,21,2,36,27,23,28,42,18,38,39,48,30,29,44,16,7,14,45,43,37,47],"4":[12,30,28,29,41,26,42,16,6,35,8,40,34,13,17,43,31,7,23,25,38,9,5,10,3,39,44,22,24,4,0,2,27,14,20,45,33,18,19,37,32,36,1,46,15,11,21],"5":[20,61,65,28,31,36,15,8,14,0,13,58,11,7,60,64,47,23,26,16,48,59,35,1,12,33,5,42,34,22,38,54,52,41,25,27,24,62,45,3,9,17,32,56,10,51,50,19,49,63,37,57,2,55,29,21,46,18,43,44,4,53,6,39,40,30],"6":[5,6,4,21,10,24,0,13,9,2,23,7,22,11,14,3,12,17,15,19,18,16,1,25,20,8],"7":[0,11,36,8,21,5,10,22,16,19,1,20,24,26,25,27,2,9,15,3,34,33,6,31,17,30,12,4,23,29,35,32,28,18,7,13,14],"8":[3,1,16,17,13,2,18,9,19,23,14,15,27,8,22,6,10,21,26,29,24,25,12,7,11,28,5,4,20,0],"9":[0,11,16,13,1,8,7,15,4,6,10,12,9,5,14,2,3],"10":[0,4,2,1,3,5],"11":[8,5,3,2,4,7,6,0,1]};if(ORD2[D.n]&&ORD2[D.n].length===D.items.length)D.items=ORD2[D.n].map(i=>D.items[i]);const ORD={1:["bd737b8d","e6597f8d","bd3eeda6","7d0428d5","6097350c","171d5742","a3286fd6","54b35836","6b3abc7e","457fd242","9d4389b2","964e61db","6f4bd542","dbd37b69","386304c6","95608c2f","bde55fab","cd1bccdb","526dcd72","72c2c39c","0e7b0225","926200f3","973fbfcd","5d045b70","9192aa63","888cae02","63b2549c","ebe2d706","2a85164b","d1fb15ca","df31158e","0d54bcd7","ea777eb8","22d3b428","d5810e9e","b3e30cc8","503366ff","45608132","d5d94154","288255f8","0d23e88c","96112538","77f67b8d","0da9ed24","a373c25d","346679b9","117f94b7","03cb3c6c","53a7d5aa","bc106547","0ce9dad7","2876cdfc"]};if(ORD[D.n]){const o=ORD[D.n];D.items.sort((a,b)=>(o.indexOf(a.id)+1||999)-(o.indexOf(b.id)+1||999))}  let m=null;const mk={};D.items.forEach((p,i)=>p._n=i+1);
  mkMap('m').then(mm=>{m=mm;zonesLayer(m,D.zones,D.n);
    D.zones.forEach(z=>{if(z.n!==D.n&&z.polys.length)pin(m,{lat:z.c[0],lng:z.c[1]},z.n,'zn ghost',z.href)});
    if(D.lite&&D.lite.length){m.addSource('lite',{type:'geojson',data:{type:'FeatureCollection',features:D.lite.map(e=>({type:'Feature',properties:{},geometry:{type:'Point',coordinates:[e.lng,e.lat]}}))}});
      m.addLayer({id:'lite',type:'circle',source:'lite',paint:{'circle-radius':3.5,'circle-color':'#fff','circle-stroke-color':'#9A988F','circle-stroke-width':1.5}})}
    D.items.forEach((p,i)=>{mk[i]=pin(m,p,i+1,'pin '+p.s,p.href)});
    pin(m,D.hotel,'H','pin me');
    fit(m,D.items,30);draw()});
  let cat='',onlyYes=false,sortNear=false;
  const draw=()=>{let l=D.items.filter(p=>(!cat||p.cat===cat)&&(!onlyYes||p.s==='yes'));
    if(sortNear&&ME){l.forEach(p=>p._k=km(ME.lat,ME.lng,p.lat,p.lng));l=[...l].sort((a,b)=>a._k-b._k)}
    D.items.forEach((p,i)=>{const on=l.includes(p);if(mk[i])mk[i].getElement().style.opacity=on?1:.15});
    document.getElementById('list').innerHTML=l.length?l.map(p=>card(p,p._n,p.href)).join(''):'<div class="empty">Пусто</div>';linkHash(document.getElementById('list'))};
  document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{cat=c.dataset.c;document.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===c));draw()});
  document.querySelector('[data-s]').onclick=e=>{onlyYes=!onlyYes;e.currentTarget.setAttribute('aria-pressed',onlyYes);draw()};
  document.getElementById('near').onclick=e=>{sortNear=!sortNear;e.currentTarget.setAttribute('aria-pressed',sortNear);if(sortNear&&!ME)locate(m,draw);else draw()};
  draw();
}

function rPlace(){
  const p=D.p,app=document.getElementById('app');
  app.innerHTML=`<div class="wrap"><div class="back"><a href="${D.zhref}">← ${esc(D.zname)}</a><span class="cap">${esc(p.cat)}</span></div>
  ${p.ph?`<div class="gal"><img src="${R}img/${p.ph}" alt=""></div>`:''}
  <div class="pt">${esc(p.name)}</div>
  <div class="tags"><span class="t k">${esc(p.cat)}</span>${stTag(p.s,p.m)}</div>
  <p class="lead">${esc(p.what)}</p>
  ${p.why?`<div class="why">${esc(p.why)}</div>`:''}
  <div class="acts"><a class="btn p" href="${amapGo(p)}" target="_blank" rel="noopener">Маршрут</a><a class="btn" href="${amap(p)}" target="_blank" rel="noopener">Amap</a><a class="btn" href="${gmap(p)}" target="_blank" rel="noopener">Google</a></div>
  ${p.addr?`<div class="kv"><span class="cap">Адрес</span>${esc(p.addr)}</div>`:''}
  ${p.hours?`<div class="kv"><span class="cap">Часы</span>${esc(p.hours)}</div>`:''}
  <div class="kv"><span class="cap">Где</span>${esc(p.area)}</div>
  <div class="map smap" id="m"></div>
  ${p.facts&&p.facts.length?`<div class="kv"><span class="cap">Факты</span><ul class="facts">${p.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`:''}
  ${p.src&&p.src.length?`<div class="kv src"><span class="cap">Источники</span>${p.src.map(s=>`<div><a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a></div>`).join('')}</div>`:''}
  ${D.near.length?`<section class="near"><h2 style="font-size:24px">Рядом</h2>${D.near.map(q=>card(q,0,q.href)).join('')}</section>`:''}
  </div>`;
  mkMap('m',{center:[p.lng,p.lat],zoom:15.5,cooperativeGestures:true}).then(m=>{
    D.near.forEach(q=>pin(m,q,'','pin '+q.s,q.href));pin(m,p,'','pin me')});
}
function rMemo(){
  const app=document.getElementById('app');
  const groups=[...new Set(D.phrases.map(p=>p.g))];
  const big=(cn,ru,py)=>{const o=document.getElementById('fs');o.innerHTML=`<div class="fsin"><div class="fscn">${cn}</div>${py?`<div class="fspy">${esc(py)}</div>`:''}<div class="fsru">${esc(ru)}</div><div class="fsx">нажми, чтобы закрыть</div></div>`;o.hidden=false};
  app.innerHTML=`<div class="wrap"><div class="back"><a href="${R}">← Шанхай</a><span class="cap">SOS · Китай</span></div>
  <div class="hcn" id="hcn">${D.hotel_cn}</div>
  <div class="acts" style="grid-template-columns:1fr 1fr"><a class="btn p" href="tel:+862154037658">Позвонить в отель</a><button class="btn" id="showaddr">Показать таксисту</button></div>
  <div class="sosgrid">${D.quick.map(q=>`<a href="tel:${q[1]}"><b>${esc(q[0])}</b><span>${esc(q[2])}</span></a>`).join('')}</div>
  <section><h2>Разговорник</h2><div class="note">Нажми на фразу — китайский откроется на весь экран, чтобы показать собеседнику.</div>
  <div class="chips">${groups.map((g,i)=>`<button class="chip" data-g="${esc(g)}" aria-pressed="${i===0}">${esc(g)}</button>`).join('')}</div>
  <div id="ph"></div></section>
  ${D.sections.map((s,i)=>`<details class="msec" ${i===0?'open':''}><summary>${esc(s.t)}</summary>${s.h?`<div class="md">${s.h}</div>`:''}${s.items?s.items.map(it=>`<details class="sub"><summary>${esc(it.t)}</summary><div class="md">${it.h}</div></details>`).join(''):''}</details>`).join('')}
  <div class="foot">Версия памятки ${esc(D.ver||'')}</div></div><div id="fs" hidden></div>`;
  let g=groups[0];
  const draw=()=>{document.getElementById('ph').innerHTML=D.phrases.map((p,i)=>p.g!==g?'':`<button class="phc" data-i="${i}"><div class="pru">${esc(p.ru)}</div><div class="pcn">${p.cn}</div>${p.py?`<div class="ppy">${esc(p.py)}</div>`:''}</button>`).join('');
    document.querySelectorAll('.phc').forEach(b=>b.onclick=()=>{const p=D.phrases[+b.dataset.i];big(p.cn,p.ru,p.py)})};
  document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{g=c.dataset.g;document.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===c));draw()});
  document.getElementById('showaddr').onclick=()=>big(D.hotel_cn,'Отвезите, пожалуйста, по этому адресу — наш отель','');
  document.getElementById('hcn').onclick=()=>big(D.hotel_cn,'Наш отель','');
  document.getElementById('fs').onclick=e=>{e.currentTarget.hidden=true};
  draw();
}
boot();
})();

;(function(){const F={"45608132":[31.2205,121.45966],"d5d94154":[31.22018,121.45706],"503366ff":[31.22015,121.45695],"0d23e88c":[31.22032,121.45775],"53a7d5aa":[31.2213,121.4654],"96112538":[31.2217,121.4618]};const p=JSON.parse;JSON.parse=function(s,r){const o=p.call(this,s,r);(function w(x){if(x&&typeof x==='object'){if(typeof x.id==='string'&&F[x.id]&&'lat' in x){x.lat=F[x.id][0];x.lng=F[x.id][1]}for(const k in x)w(x[k])}})(o);return o}})();
