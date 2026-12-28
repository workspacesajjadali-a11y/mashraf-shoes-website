(() => {
 'use strict';
 const origin=location.origin, base=new URL('./',location.href);
 const safeText=(v,n=180)=>typeof v==='string'?v.trim().slice(0,n):'';
 const safeUrl=(v,photo=false)=>{
  try{if(typeof v!=='string'||!v.trim())return null;const u=new URL(v,base);if(u.protocol!=='https:'&&u.origin!==origin)return null;
   if(photo){if(u.origin===origin&&!u.pathname.startsWith('/images/'))return null;if(u.origin!==origin&&!/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\//i.test(u.href))return null;}
   else if(u.origin!==origin||!/^\/product-(?:view|[a-z0-9-]+)(?:\.html)?$/.test(u.pathname))return null;
   return u.href;
  }catch{return null;}
 };
 const inferType=p=>{
  const n=(p.name||'').toLowerCase(),sub=String(p.content?.specifications?.subcategory||p.subcategory||'').toLowerCase();
  for(const [regex,type] of [[/sneaker|lace-up mesh/,'sneakers'],[/flats?|pump|pointed.toe/,'flats'],[/loafer/,'loafers'],[/khussa/,'khussa'],[/chappal/,'chappal'],[/slipper/,'slippers'],[/sandal|bridal|heel|slide/,'sandals']])if(regex.test(n+' '+sub))return type;
  return 'other';
 };
 const normalizeSystem=v=>{const x=String(v||'').toUpperCase();return x==='EU'?'EU':x==='US'?'US':/^(UK|PK|PK\/UK)$/.test(x)?'PK/UK':null;};
 function project(products,state){
  if(state?.status!=='ready'||!Array.isArray(products))return [];
  const seen=new Set(),out=[];
  for(const p of products){
   const id=Number(p.id),title=safeText(p.name),category=safeText(p.category,20).toLowerCase(),price=Number(p.price);
   if(!Number.isSafeInteger(id)||id<=0||seen.has(id)||!title||!['men','women','kids'].includes(category)||!Number.isFinite(price)||price<0||p.inStock===false)continue;
   const rawUrl=safeUrl(p.pageUrl||'product-view'),u=new URL(rawUrl||'product-view',base);u.searchParams.set('id',String(id));
   const variants=[],colors=new Set();
   for(const v of Array.isArray(p.variants)?p.variants:[]){
    const color=safeText(v.color,80);if(!color||colors.has(color))continue;
    // Storefront offers only listed sizes; never assert stock availability from them.
    const sizes=[...new Set((Array.isArray(v.sizes)?v.sizes:[]).map(Number).filter(n=>Number.isFinite(n)&&n>=0&&n<100))].sort((a,b)=>a-b);
    const system=normalizeSystem(v.system||v.size_system||p.sizeSystem||p.size_system||p.content?.size_system||p.content?.specifications?.size_system);
    const photo=(Array.isArray(v.images)?v.images:[]).map(x=>safeUrl(x,true)).find(Boolean)||null;
    variants.push({color,sizes,system,photo});colors.add(color);
   }
   if(!variants.length)continue;
   seen.add(id);out.push({id,title,category,price,type:inferType(p),url:u.href,variants,stockKnown:Array.isArray(state.dbIds)&&state.dbIds.includes(id)&&typeof p.inStock==='boolean'});
  }
  return out.sort((a,b)=>a.id-b.id);
 }
 const btn=document.createElement('button');btn.type='button';btn.className='mas-haji-launcher';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Talk to Haji, virtual shopkeeper');btn.textContent='Haji · Shopkeeper';document.body.append(btn);
 let frame=null,ready=false,last='',timer=null,playback=null;
 function update(){if(!frame||!ready)return;const state=window.__masHajiCatalogState||{status:'unavailable'};const payload={type:'mas-haji-catalog',status:state.status,products:project(window.products,state)};const key=JSON.stringify(payload);if(key===last)return;last=key;frame.contentWindow.postMessage(payload,origin);}
 function close(){if(playback){const a=playback.audio;try{a.pause();a.currentTime=0;}catch{}delete window.__masHajiPlayback;playback=null;}if(frame){frame.remove();frame=null;}clearInterval(timer);timer=null;last='';ready=false;btn.setAttribute('aria-expanded','false');btn.focus();}
 function open(){if(frame)return;/* The actual user tap unlocks audible playback on mobile Safari. */try{const audio=new Audio(new URL('haji/welcome-v6.mp3',base).href);audio.muted=false;audio.volume=1;let started;try{started=Promise.resolve(audio.play()).then(()=>true,()=>false);}catch{started=Promise.resolve(false);}playback={audio,started};window.__masHajiPlayback=playback;}catch{}frame=document.createElement('iframe');frame.className='mas-haji-frame';frame.title='Haji virtual shopkeeper';frame.allow='microphone; autoplay';frame.src=new URL('haji/widget.html?v=speaker-on-2',base).href;frame.setAttribute('loading','eager');frame.setAttribute('referrerpolicy','same-origin');document.body.append(frame);btn.setAttribute('aria-expanded','true');timer=setInterval(update,1200);}
 btn.addEventListener('click',()=>frame?close():open());
 window.addEventListener('message',e=>{if(e.origin!==origin||!frame||e.source!==frame.contentWindow||!e.data)return;if(e.data.type==='mas-haji-ready'){ready=true;update();}if(e.data.type==='mas-haji-close')close();});
 window.addEventListener('mas-haji-catalog-change',update);
 document.addEventListener('keydown',e=>{if(frame&&e.key==='Escape')close();});
 window.addEventListener('pagehide',()=>{if(frame)close();});
 // Expose only deterministic sanitizer for offline regression tests; no user or admin data is copied.
 if(typeof module==='object'&&module.exports)module.exports={project};
})();
