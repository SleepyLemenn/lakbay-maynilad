const $=id=>document.getElementById(id);
const wall='M87 738 104 713 226 624 239 594 247 555 285 549 388 455 376 430 454 355 530 183 550 160 581 182 887 222 919 220 935 246 1107 397 1124 400 1120 471 1101 478 1095 690 1116 707 1112 754 1056 753 1045 730 722 732 706 757 675 770 642 755 628 729 357 720 353 735 252 762 228 750 94 751Z';
const specs=[
 ['M248 740 228 627',''],['M425 720 380 453','Santa Clara St.'],['M485 725 436 439 475 350','Andres Soriano Ave.'],['M556 726 503 435','Sto. Tomas St.'],['M631 721 558 326','Beaterio St.'],['M691 723 612 284','Anda St.'],['M775 728 688 210','Real St.'],['M885 726 780 218','San Francisco St.'],['M960 726 920 265','Victoria St.'],['M1045 725 992 318','Recoletos St.'],['M473 419 1087 314','Solana St.'],['M553 338 1000 265','Legazpi St.'],['M455 486 1088 370','Magallanes St.'],['M430 549 1118 423','Cabildo St.'],['M353 625 1141 483','General Luna St.'],['M421 688 1127 538','Arzobispo St.'],['M752 715 1106 649','Santa Lucia St.'],['M862 639 1104 595','Basco St.']
];
function drawMap(){
 const roads=specs.map(([d,name],i)=>`<path id="road${i}" d="${d}"/>`).join('');
 const labels=specs.map(([,name],i)=>name?`<text><textPath href="#road${i}" startOffset="${i<10?25:48}%">${name}</textPath></text>`:'').join('');
 const blocks=Array.from({length:84},(_,i)=>{const row=Math.floor(i/12),col=i%12,x=315+col*68,y=219+row*72;return `<rect x="${x}" y="${y}" width="${27+i%5*6}" height="${24+i%4*7}" rx="3" fill="${i%7===0?'#cbd3af':'#ded2b9'}" transform="rotate(-10 ${x} ${y})"/>`;}).join('');
 $('drawing').innerHTML=`<defs><clipPath id="city-clip"><path d="${wall}"/></clipPath><pattern id="grain" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="4" r=".8" fill="#80765a" opacity=".19"/><circle cx="8" cy="9" r=".6" fill="#80765a" opacity=".17"/></pattern></defs><rect width="1450" height="1000" fill="#e4e5ce"/><path d="M0 0H505C470 150 447 269 374 367S311 521 230 593 91 699 45 825H0Z" fill="#acc8bf"/><path d="M23 796C85 660 261 609 304 498S461 260 482 90" fill="none" stroke="#c7dbd2" stroke-width="3"/><path d="M57 789Q380 839 590 818T1181 804L1230 244Q1130 126 867 135L602 113" fill="none" stroke="#fbf5e8" stroke-width="14"/><path d="${wall}" fill="#ede3cd"/><g clip-path="url(#city-clip)">${blocks}<g fill="#c6d0a7" stroke="#a8b390" stroke-width="2"><path d="M102 727 222 652 233 740 104 743Z"/><path d="M270 675 394 645 403 684 281 713Z"/><path d="M478 572 507 567 518 613 485 620Z"/><path d="M996 684 1091 667 1090 718 1001 732Z"/></g><g fill="none" stroke="#c8bda6" stroke-width="13">${roads}</g><g fill="none" stroke="#fff9e9" stroke-width="9">${specs.map((_,i)=>`<use href="#road${i}"/>`).join('')}</g><g fill="#554d3e" font-size="13" font-weight="600" paint-order="stroke" stroke="#faf4e4" stroke-width="3">${labels}</g></g><rect width="1450" height="1000" fill="url(#grain)" pointer-events="none"/><path d="${wall}" fill="none" stroke="#70644e" stroke-width="10" stroke-linejoin="round"/><path d="${wall}" fill="none" stroke="#aa9977" stroke-width="3" stroke-linejoin="round"/><path d="M686 174 689 151 723 128 751 151 749 177 M1135 551 1146 551 1170 581 1145 610 1135 610" fill="none" stroke="#70644e" stroke-width="10"/><circle cx="1082" cy="720" r="20" fill="none" stroke="#70644e" stroke-width="8"/><text x="158" y="430" transform="rotate(-53 158 430)" class="river">PASIG RIVER</text><text x="720" y="790" class="street">BONIFACIO DRIVE</text><g transform="translate(1050 180) rotate(-42)"><path d="M0 -21 10 16 0 9 -10 16Z" fill="#34483b"/><text y="-29" text-anchor="middle" fill="#34483b" font-size="16" font-weight="bold">N</text></g>`;
}
let category=-1, selected=null, scale=1, dx=0,dy=0,lastFocus,drag;
function loadAttractions(){return places}
function visible(){return loadAttractions().filter(p=>category<0||p.category===category)}
function renderView(){$('world').setAttribute('transform',`translate(${dx} ${dy}) scale(${scale})`);$('markers').style.setProperty('--inverse',1/scale);document.querySelectorAll('.marker-core').forEach(m=>m.setAttribute('transform',`scale(${1/scale})`));}
function createMarkers(){
 $('markers').innerHTML=visible().map(p=>`<g class="marker ${selected===p.id?'selected':''}" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.name}" aria-pressed="${selected===p.id}" transform="translate(${p.x} ${p.y})"><title>${p.name}</title><g class="marker-core"><circle r="24" fill="transparent"/><circle class="pin" r="15" fill="${categories[p.category][1]}"/><text y="1">${categories[p.category][2]}</text></g></g>`).join('');
 $('markers').querySelectorAll('.marker').forEach(m=>{const open=()=>activate(+m.dataset.id,false);m.addEventListener('click',open);m.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();open()}})});
 $('count').textContent=`${visible().length} places`;renderView();
}
function imageMarkup(p){
 const fallback=`<span class="image-fallback" aria-hidden="true"><svg viewBox="0 0 120 90"><path d="M8 72H112M19 72V33H36V22H48V33H72V22H84V33H101V72M46 72V57a14 14 0 0 1 28 0v15M28 46v12m64-12v12" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>`;
 return `<div class="photo">${fallback}<img ${p.id===0?'src="/assets/fort.png"':'data-photo="'+p.id+'" hidden'} alt="${p.id===0?'Illustration of the Fort Santiago gate':p.name}" loading="lazy"></div>`;
}
const photoCache=new Map();
function connectPhotos(root){
 root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.hidden=true));
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;observer.unobserve(target);
  const img=target.querySelector('[data-photo]');const p=places[+img.dataset.photo];
  if(!photoCache.has(p.id))photoCache.set(p.id,fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(p.article.replaceAll(' ','_'))}`).then(r=>r.ok?r.json():null).then(d=>d?.thumbnail?.source).catch(()=>null));
  photoCache.get(p.id).then(url=>{if(url){img.onload=()=>img.hidden=false;img.src=url}});
 }));
 root.querySelectorAll('.photo:has([data-photo])').forEach(el=>observer.observe(el));
}
function showAttractionDetails(p){
 $('detail-content').innerHTML=`${imageMarkup(p)}<div class="detail-body"><p class="eyebrow">${categories[p.category][0]}</p><h2 id="detail-title">${p.name}</h2><p>${p.intro}</p><h3>History & significance</h3><p>${p.history}</p><h3>Look closer</h3><p>${p.fact}</p><h3>Location</h3><p>${p.address} <small>(approximate on map)</small></p><p><a href="${p.source}" target="_blank" rel="noopener">Heritage reference ↗</a> · <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(p.article.replaceAll(' ','_'))}" target="_blank" rel="noopener">Image reference ↗</a>${p.id===0?' · Displayed image is an illustration.':''}</p></div>`;
 $('details').showModal();connectPhotos($('detail-content'));$('close').focus();
}
function filterAttractions(value){category=Number(value);selected=null;$('category').value=category;document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.category===category));createMarkers();searchAttractions();}
function searchAttractions(){
 const term=$('search').value.toLowerCase().trim();
 const matches=term?visible().filter(p=>p.name.toLowerCase().includes(term)):[];
 $('results').hidden=!term;
 $('results').innerHTML=matches.length?matches.map(p=>`<button data-result="${p.id}">${p.name}</button>`).join(''):'<p>No matching landmarks. Try another name or category.</p>';
 return matches;
}
function zoomToAttraction(p){scale=2;dx=625-p.x*scale;dy=455-p.y*scale;renderView()}
function activate(id,focusMap=true){
 const p=places[id];lastFocus=document.activeElement;if(category>=0&&category!==p.category)filterAttractions(-1);
 selected=id;if(focusMap){$('map').scrollIntoView();zoomToAttraction(p)}
 $('results').hidden=true;createMarkers();showAttractionDetails(p);
}
function zoom(factor){const next=Math.max(.8,Math.min(4,scale*factor));dx=625-(625-dx)*next/scale;dy=455-(455-dy)*next/scale;scale=next;renderView()}
function zoomIn(){zoom(1.25)}
function zoomOut(){zoom(.8)}
function resetMapView(){dx=dy=0;scale=1;$('search').value='';filterAttractions(-1)}
function discoverRandomAttraction(){const pool=visible().filter(p=>p.id!==selected);const options=pool.length?pool:visible();activate(options[Math.floor(Math.random()*options.length)].id)}
function initializeMap(){
 drawMap();
 const filters=[['All attractions','#34483b','◈'],...categories];
 $('filters').innerHTML=filters.map(([name,color,icon],i)=>`<button data-category="${i-1}"><span class="dot" style="background:${color}">${icon}</span>${name}</button>`).join('');
 $('category').innerHTML=filters.map(([name],i)=>`<option value="${i-1}">${name}</option>`).join('');
 $('cards').innerHTML=loadAttractions().map(p=>`<article class="card">${imageMarkup(p)}<div class="card-body"><p class="eyebrow">${categories[p.category][0]}</p><h3>${p.name}</h3><p>${p.intro}</p><button data-explore="${p.id}">Explore <span aria-hidden="true">↗</span></button></div></article>`).join('');
 connectPhotos($('cards'));filterAttractions(-1);
 $('filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b)filterAttractions(b.dataset.category)});
 $('category').addEventListener('change',e=>filterAttractions(e.target.value));
 $('search').addEventListener('input',searchAttractions);
 $('search-form').addEventListener('submit',e=>{e.preventDefault();const [p]=searchAttractions();if(p)activate(p.id)});
 $('results').addEventListener('click',e=>{const b=e.target.closest('[data-result]');if(b)activate(+b.dataset.result)});
 $('cards').addEventListener('click',e=>{const b=e.target.closest('[data-explore]');if(b)activate(+b.dataset.explore)});
 $('cards').addEventListener('mouseover',e=>e.target.closest('.card')?.classList.add('hovered'));
 $('cards').addEventListener('mouseout',e=>{const card=e.target.closest('.card');if(card&&!card.contains(e.relatedTarget))card.classList.remove('hovered')});
 document.querySelector('nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a){document.querySelectorAll('nav a').forEach(link=>link.removeAttribute('aria-current'));a.setAttribute('aria-current','location')}});
 [['zoom-in',zoomIn],['zoom-out',zoomOut],['reset',resetMapView],['random',discoverRandomAttraction],['close',()=>$('details').close()]].forEach(([id,fn])=>$(id).addEventListener('click',fn));
 $('details').addEventListener('close',()=>{if(lastFocus?.isConnected&&!lastFocus.closest('#results'))lastFocus.focus({preventScroll:true});else ($('markers').querySelector('.selected')||$('viewport')).focus({preventScroll:true})});
 const viewport=$('viewport');
 viewport.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.marker'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging')});
 viewport.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const ratio=$('atlas').getScreenCTM()?.a||1;dx+=(e.clientX-drag.x)/ratio;dy+=(e.clientY-drag.y)/ratio;drag.x=e.clientX;drag.y=e.clientY;renderView()});
 ['pointerup','pointercancel','lostpointercapture'].forEach(name=>viewport.addEventListener(name,()=>{drag=null;viewport.classList.remove('dragging')}));
 viewport.addEventListener('keydown',e=>{const steps={ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowUp:[0,45],ArrowDown:[0,-45]};if(steps[e.key]){e.preventDefault();dx+=steps[e.key][0];dy+=steps[e.key][1];renderView()}else if(['+','=','-'].includes(e.key)){e.preventDefault();e.key==='-'?zoomOut():zoomIn()}});
}
initializeMap();
