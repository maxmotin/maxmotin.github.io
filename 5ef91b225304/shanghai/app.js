(function(){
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
async function boot(){
  let saved=null;try{saved=localStorage.getItem(KK)}catch(e){}
  if(saved){try{const k=await crypto.subtle.importKey('raw',b64(saved),'AES-GCM',true,['decrypt']);D=await dec(k);return render()}catch(e){try{localStorage.removeItem(KK)}catch(_){}}}
  gate();
}
function gate(){
  document.getElementById('app').innerHTML=`<div id="gate"><h1>—</h1><form><input type="password" autocomplete="current-password" placeholder="Пароль" autofocus><button>Открыть</button><div class="err"></div></form></div>`;
  const f=document.querySelector('#gate form');
  f.onsubmit=async e=>{e.preventDefault();const pw=f.querySelector('input').value;f.querySelector('.err').textContent='…';
    try{const k=await keyFromPw(pw);D=await dec(k);try{localStorage.setItem(KK,ub64(await crypto.subtle.exportKey('raw',k)))}catch(_){}render()}
    catch(_){f.querySelector('.err').textContent='Не тот пароль'}};
}

/* coords */
function outChina(lat,lng){return lng<72.004||lng>137.8347||lat<0.8293||lat>55.8271}
function tLat(x,y){let r=-100+2*x+3*y+.2*y*y+.1*x*y+.2*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(y*Math.PI)+40*Math.sin(y/3*Math.PI))*2/3;r+=(160*Math.sin(y/12*Math.PI)+320*Math.sin(y*Math.PI/30))*2/3;return r}
function tLng(x,y){let r=300+x+2*y+.1*x*x+.1*x*y+.1*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(x*Math.PI)+40*Math.sin(x/3*Math.PI))*2/3;r+=(150*Math.sin(x/12*Math.PI)+300*Math.sin(x/30*Math.PI))*2/3;return r}
function gcj(lat,lng){if(outChina(lat,lng))return[lat,lng];const a=6378245,ee=.00669342162296594323;let dLat=tLat(lng-105,lat-35),dLng=tLng(lng-105,lat-35);const rl=lat/180*Math.PI;let m=Math.sin(rl);m=1-ee*m*m;const sm=Math.sqrt(m);dLat=dLat*180/((a*(1-ee))/(m*sm)*Math.PI);dLng=dLng*180/(a/sm*Math.cos(rl)*Math.PI);return[lat+dLat,lng+dLng]}
function km(a,b,c,d){const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
function walk(k){return k<1?Math.round(k*1000/10)*10+' м · '+Math.max(1,Math.round(k*13))+' мин':k.toFixed(1)+' км · '+Math.round(k*13)+' мин'}

/* map */
function mkMap(el,opts){
  const m=L.map(el,Object.assign({zoomControl:false,attributionControl:true},opts||{}));
  L.tileLayer('https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=en&size=1&scl=1&style=7',{subdomains:'1234',maxZoom:19,attribution:'© AutoNavi'}).addTo(m);
  return m}
function pin(m,p,html,cls,onclick){const g=gcj(p.lat,p.lng);const mk=L.marker(g,{icon:L.divIcon({className:'',html:`<div class="${cls}">${html}</div>`,iconSize:[24,24],iconAnchor:[12,12]})}).addTo(m);if(onclick)mk.on('click',onclick);return mk}
let ME=null;
function locate(m,cb){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>{ME={lat:p.coords.latitude,lng:p.coords.longitude};if(m)pin(m,ME,'я','pin me');cb&&cb()},()=>{},{enableHighAccuracy:true,timeout:8000})}

/* links */
const amap=p=>`https://uri.amap.com/marker?position=${p.lng},${p.lat}&name=${encodeURIComponent(p.cn||p.name)}&coordinate=wgs84&callnative=1`;
const amapGo=p=>`https://uri.amap.com/navigation?to=${p.lng},${p.lat},${encodeURIComponent(p.cn||p.name)}&mode=walk&coordinate=wgs84&callnative=1`;
const gmap=p=>`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
const img=(p,cls)=>p.ph?`<img src="${R}img/${p.ph}" loading="lazy" alt="">`:`<div style="height:100%;display:flex;align-items:center;justify-content:center;font-weight:800;font-stretch:60%;font-size:30px;color:var(--red)">${esc((p.name||'?')[0])}</div>`;
const stTag=s=>s==='maybe'?'<span class="t">под вопросом</span>':'';

function card(p,n,link){return`<a class="card ${p.s}" href="${link}" data-cat="${esc(p.cat)}" data-s="${p.s}"><div class="im">${img(p)}${n?`<span class="nb ${p.s}">${n}</span>`:''}</div><div><h4>${esc(p.name)}</h4><div class="w">${esc(p.what)}</div><div class="tags"><span class="t k">${esc(p.cat)}</span>${stTag(p.s)}</div>${p._k!=null?`<div class="dist">${walk(p._k)}</div>`:''}</div></a>`}

function render(){
  document.title=D.title;
  if(D.type==='index')return rIndex();
  if(D.type==='zone')return rZone();
  if(D.type==='place')return rPlace();
}

function rIndex(){
  const app=document.getElementById('app');
  app.innerHTML=`<div class="wrap"><header class="top"><div class="cap">${esc(D.sub)}</div><h1>${esc(D.title)}</h1></header>
  <div class="search"><input placeholder="Поиск по названию" id="q"></div>
  <div id="res"></div>
  <div class="map" id="m"></div>
  <section><h2>Районы</h2>${D.zones.map(z=>`<a class="zrow" href="${z.href}"><span class="dot">${z.n}</span><div><h3>${esc(z.name)}</h3><div class="en">${esc(z.en||'')}</div><p>${esc(z.lead||'')}</p><div class="counts">${z.counts.map(c=>`<span><b>${c[1]}</b> ${esc(c[0])}</span>`).join('')}</div></div><div class="ph">${z.ph?`<img src="${R}img/${z.ph}" loading="lazy">`:''}</div></a>`).join('')}</section>
  <div class="foot">${D.total} мест · «да» и «под вопросом» из отбора</div></div>`;
  const m=mkMap('m');const b=[];
  D.zones.forEach(z=>{if(z.c){const mk=pin(m,{lat:z.c[0],lng:z.c[1]},z.n,'zn',()=>location.href=z.href);b.push(gcj(z.c[0],z.c[1]))}});
  D.pts.forEach(p=>{const g=gcj(p.lat,p.lng);L.circleMarker(g,{radius:3,color:'#000',weight:0,fillOpacity:p.s==='maybe'?.35:.8}).addTo(m)});
  m.fitBounds(L.latLngBounds(b).pad(.15));
  const q=document.getElementById('q'),res=document.getElementById('res');
  q.oninput=()=>{const v=q.value.trim().toLowerCase();if(v.length<2){res.innerHTML='';return}
    const l=D.pts.filter(p=>(p.name+' '+(p.cn||'')+' '+p.cat).toLowerCase().includes(v)).slice(0,30);
    res.innerHTML=l.length?l.map(p=>card(p,0,p.href)).join(''):'<div class="empty">Ничего</div>'};
}

function rZone(){
  const app=document.getElementById('app');
  const cats=[...new Set(D.items.map(p=>p.cat))];
  app.innerHTML=`<div class="wrap"><div class="back"><a href="${R}">← ${esc(D.city)}</a><span class="cap">Район ${D.n}</span></div>
  <div class="ztitle"><span class="dot" style="vertical-align:8px;margin-right:8px">${D.n}</span>${esc(D.name)}</div>
  ${D.en?`<div class="cap">${esc(D.en)}</div>`:''}
  <div class="zstick"><div class="map" id="m"></div></div>
  <div class="toggles"><button class="tg" id="near">Рядом со мной</button><button class="tg" data-s="yes" aria-pressed="false">Только «да»</button></div>
  <div class="chips"><button class="chip" data-c="" aria-pressed="true">Всё<span>${D.items.length}</span></button>${cats.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="false">${esc(c)}<span>${D.items.filter(p=>p.cat===c).length}</span></button>`).join('')}</div>
  <div id="list"></div></div>`;
  const m=mkMap('m');const b=[];const mk={};
  D.items.forEach((p,i)=>{p._n=i+1;mk[i]=pin(m,p,i+1,'pin '+p.s,()=>location.href=p.href);b.push(gcj(p.lat,p.lng))});
  if(b.length)m.fitBounds(L.latLngBounds(b).pad(.1));
  let cat='',onlyYes=false,sortNear=false;
  const draw=()=>{let l=D.items.filter(p=>(!cat||p.cat===cat)&&(!onlyYes||p.s==='yes'));
    if(sortNear&&ME){l.forEach(p=>p._k=km(ME.lat,ME.lng,p.lat,p.lng));l=[...l].sort((a,b)=>a._k-b._k)}
    D.items.forEach((p,i)=>{const on=l.includes(p);mk[i].setOpacity(on?1:.15)});
    document.getElementById('list').innerHTML=l.length?l.map(p=>card(p,p._n,p.href)).join(''):'<div class="empty">Пусто</div>'};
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
  <div class="tags"><span class="t k">${esc(p.cat)}</span>${stTag(p.s)}</div>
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
  const m=mkMap('m',{dragging:!L.Browser.mobile,scrollWheelZoom:false});
  D.near.forEach(q=>pin(m,q,'','pin '+q.s,()=>location.href=q.href));
  const g=gcj(p.lat,p.lng);L.marker(g,{icon:L.divIcon({className:'',html:'<div class="pin me"></div>',iconSize:[26,26],iconAnchor:[13,13]})}).addTo(m);
  m.setView(g,16);
  D.near.forEach(q=>q._k=km(p.lat,p.lng,q.lat,q.lng));
}
boot();
})();
