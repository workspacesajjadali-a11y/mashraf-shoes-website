(() => {
'use strict';
// Optional local-only help for a shopper who explicitly chose a product in Haji.
// No order placement, cart mutation, address reads, data export, auth changes or API calls.
const KEY='mas_haji_journey_v1',TTL=45*60*1000;
const validId=v=>Number.isSafeInteger(v)&&v>0;
function readJourney(){try{const j=JSON.parse(sessionStorage.getItem(KEY)||'null');return j&&validId(j.id)&&Number.isFinite(j.at)&&Date.now()-j.at>=0&&Date.now()-j.at<TTL?j:null;}catch{return null;}}
function clear(){try{sessionStorage.removeItem(KEY);sessionStorage.setItem('mas_haji_follow_v3','off');}catch{}}
const oldJob=readJourney();
const path=location.pathname.replace(/\/$/,'').split('/').pop().replace(/\.html$/,'');
const productPage=/^product-[a-z0-9-]+$/.test(path);
if(!productPage&&!['cart','checkout','order-confirmed'].includes(path))return;
try{if(sessionStorage.getItem('mas_haji_follow_v3')==='off'||(!oldJob&&sessionStorage.getItem('mas_haji_follow_v3')!=='on'))return;}catch{return;}
const routeId=Number(new URLSearchParams(location.search).get('id'));
const job={id:productPage?(validId(routeId)?routeId:null):oldJob?.id||null,intent:oldJob?.id===routeId?oldJob.intent:'view'};

const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt)node.textContent=txt;return node;};
const shell=el('aside','mas-haji-guide');shell.setAttribute('aria-label','Haji shopping guide');
const row=el('div','mas-haji-guide-top'),badge=el('span','mas-haji-guide-badge','حاجی'),speaker=el('button','mas-haji-guide-small','🔊'),close=el('button','mas-haji-guide-small','×');
speaker.type=close.type='button';speaker.setAttribute('aria-label','Hear Haji instructions');close.setAttribute('aria-label','Close Haji shopping guide');
const avatar=el('span','mas-haji-guide-avatar');avatar.innerHTML="<svg viewBox=\"0 0 160 205\" role=\"img\" aria-label=\"Illustrated young adult male shopkeeper wearing an M Ashraf Shoes branded shirt\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"skin\" x2=\".9\" y2=\"1\"><stop stop-color=\"#f6c69c\"/><stop offset=\"1\" stop-color=\"#d99067\"/></linearGradient><linearGradient id=\"shirt\" x2=\"1\" y2=\"1\"><stop stop-color=\"#276343\"/><stop offset=\"1\" stop-color=\"#153f2d\"/></linearGradient><linearGradient id=\"hair\" x2=\".6\" y2=\"1\"><stop stop-color=\"#342e2a\"/><stop offset=\"1\" stop-color=\"#171b19\"/></linearGradient></defs><circle cx=\"80\" cy=\"94\" r=\"66\" fill=\"#e8f0e1\"/><circle class=\"voice-ring\" cx=\"80\" cy=\"94\" r=\"70\" fill=\"none\" stroke=\"#6d9a72\" stroke-width=\"2\"/>\n <path d=\"M25 194c3-37 19-54 43-60h24c24 7 40 25 43 60l-7 7H32Z\" fill=\"url(#shirt)\"/><path d=\"M67 122h26v23l-13 12-13-12z\" fill=\"#d99470\"/><path d=\"m68 140 12 17-14 13-10-25 12-5zm24 0-12 17 14 13 10-25-12-5z\" fill=\"#3c7654\"/><path d=\"M80 157v43\" stroke=\"#133d2a\" stroke-width=\"1.6\"/><circle cx=\"80\" cy=\"179\" r=\"1.4\" fill=\"#acc5a9\"/><circle cx=\"80\" cy=\"192\" r=\"1.4\" fill=\"#acc5a9\"/>\n <ellipse cx=\"44\" cy=\"90\" rx=\"8\" ry=\"13\" fill=\"#d89167\"/><ellipse cx=\"116\" cy=\"90\" rx=\"8\" ry=\"13\" fill=\"#d89167\"/><path d=\"M46 65c0-28 15-42 34-42s35 16 35 42v29c0 30-18 47-35 47S46 124 46 94Z\" fill=\"url(#skin)\" stroke=\"#b87a5a\" stroke-width=\".8\"/><path d=\"M43 69c-4-24 6-43 25-47 5-12 27-12 44 2 11 9 13 30 5 44l-7-17c-14 0-25-3-35-9-8 10-20 15-26 17l-3 19Z\" fill=\"url(#hair)\"/><path d=\"M51 53c-3 8-3 14-4 19M63 35c15-9 32-10 46 1\" fill=\"none\" stroke=\"#50473d\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\n <path d=\"M56 78q9-6 18-1m12 0q10-5 18 1\" fill=\"none\" stroke=\"#4c3023\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><ellipse cx=\"66\" cy=\"86\" rx=\"5.5\" ry=\"4\" fill=\"#fff\"/><ellipse cx=\"94\" cy=\"86\" rx=\"5.5\" ry=\"4\" fill=\"#fff\"/><circle cx=\"66\" cy=\"86\" r=\"2.7\" fill=\"#3c332c\"/><circle cx=\"94\" cy=\"86\" r=\"2.7\" fill=\"#3c332c\"/><circle cx=\"67\" cy=\"85\" r=\".75\" fill=\"#fff\"/><circle cx=\"95\" cy=\"85\" r=\".75\" fill=\"#fff\"/><path d=\"M80 86 76 101q4 3 8 0\" fill=\"none\" stroke=\"#bc795d\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>\n <path d=\"M65 113q15 12 30 0-14 17-30 0Z\" fill=\"#87472f\" opacity=\".45\"/><path class=\"mouth-rest\" d=\"M67 113q13 7 26 0\" fill=\"none\" stroke=\"#773f31\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><ellipse class=\"mouth-open\" cx=\"80\" cy=\"116\" rx=\"10\" ry=\"5\" fill=\"#77342e\"/><path d=\"M75 129q5 2 10 0\" stroke=\"#c08065\" fill=\"none\" stroke-linecap=\"round\"/>\n <rect x=\"31\" y=\"168\" width=\"93\" height=\"24\" rx=\"5\" fill=\"#eaf0de\" stroke=\"#c8d6bb\"/><text x=\"77.5\" y=\"178.1\" text-anchor=\"middle\" fill=\"#174c35\" font-family=\"Arial,sans-serif\" font-weight=\"800\" font-size=\"11.2\">M Ashraf</text><text x=\"77.5\" y=\"188.3\" text-anchor=\"middle\" fill=\"#174c35\" font-family=\"Arial,sans-serif\" font-weight=\"800\" font-size=\"10.5\">Shoes</text></svg>";row.append(avatar,badge,speaker,close);const copy=el('p','mas-haji-guide-copy');copy.dir='rtl';copy.setAttribute('role','status');copy.setAttribute('aria-live','polite');
const actions=el('div','mas-haji-guide-actions');shell.append(row,copy,actions);document.body.append(shell);
let current='',currentClip=null,announced=new Set(),closed=false,spokenProduct=null,productAudio=null,productTimer=null;
const GENERAL_PRODUCT_CLIP='dialogue/product-04.mp3',THANKS_CLIP='dialogue/closing-04.mp3';
speaker.hidden=true;speaker.disabled=true;speaker.setAttribute('aria-label','Hear Haji’s recorded voice');
const fingerprints={"1":["Diamante Strap Sandals",1300,["Grey","Maroon","Multicolor (Black Sole)","Multicolor (Pink Sole)","Mustard","Pink","Silver (Black Sole)","White"]],"2":["Braided Toe-Ring Sandals",999,["Black","Red","White"]],"3":["Embellished Strap Flat Sandals",1999,["Black","Brown","Dark Brown"]],"4":["Men's Perforated Cross-Strap Casual Sandals",1499,["Black","Brown"]],"5":["Men's Peshawari Chappal – Traditional Pakistani Sandal",2199,["Black","Brown"]],"6":["Men's Premium Luxury-Style Loafers",2499,["Black","Brown"]],"7":["Colorful Embroidered Kids Khussa for Girls",799,["Multicolor"]],"8":["Men's Horsebit Buckle Loafers",2499,["Black","Brown"]],"9":["Men's Black Horsebit Tassel Loafers",2499,["Black"]],"10":["Men's Brown Casual Chappal",1499,["Brown"]],"11":["Faux-Fur Slide Sandals with Gold Emblem",1099,["Baby Pink","Black","Blue","Brown","Grey","Maroon","White"]],"12":["Medicated Comfort Slippers for Men",1499,["Tan"]],"13":["Ladies Comfort Slippers with Thick PU Sole",1599,["Beige"]],"14":["Men's Comfort Strap Sandals with PU Sole",1799,["Black","Dark Brown","Tan"]],"15":["Men's Cargo Sandals",1699,["Black","Tan"]],"16":["Jali Wala Khussa Floral",1799,["Black","Green","Light Yellow","Red"]],"17":["Kids' Cargo Sandals",1399,["Black","Tan"]],"18":["Men's Brown Criss-Cross Casual Sandal",1199,["Black","Brown"]],"19":["Red & Golden Stone Embellished Bridal Sandal",999,["Red"]],"20":["Green & Golden Embroidered Ladies Khussa",1499,["Mehndi Green","Red","Yellow"]],"21":["Grey Kids & Teens Casual Slide Chappal",700,["Green","Grey"]],"22":["Stone & Bead Embroidered Ladies Khussa",1099,["Black","Golden","White"]],"23":["Green Embroidered Kids Girls Khussa",800,["Green"]],"24":["Men's Royal Mocha Textured Buckle Loafers",2500,["Dark Chocolate Brown"]],"25":["Women's Maroon Golden Buckle Loafer Mules",1400,["Maroon"]],"26":["Women's Silver Glitter Golden Leaf Block Heel Pumps",1450,["Silver Grey"]],"27":["Women's Black Crystal Buckle Pointed Toe Flats",1299,["Black"]],"28":["Women's Tan Brown Golden Tip Pointed Toe Flats",1350,["Tan Brown"]],"29":["Women's Dark Green Golden Triangle Buckle Flats",1450,["Dark Green"]],"30":["Women's Black Rose Pearl Bow Pointed Toe Flats",1350,["Black"]],"31":["Men's Black & Red Mesh Lace-Up Sneakers",2399,["Black"]],"32":["Women's Mocha Brown Golden Emblem Loafers",1499,["Dark Brown"]]};
function listedProduct(){if(!productPage||!validId(routeId))return null;return (Array.isArray(window.products)?window.products:[]).find(x=>Number(x.id)===routeId)||null;}
function productFacts(){const p=listedProduct();if(!p)return '';const colors=[...new Set((Array.isArray(p.variants)?p.variants:[]).map(v=>String(v.color||'').trim()).filter(Boolean))];return colors.length?'درج رنگ: '+colors.join('، ')+'۔ ':'';}
function exactProductClip(p){const fp=fingerprints[p?.id];const colors=(Array.isArray(p?.variants)?p.variants:[]).map(v=>String(v.color||'')).sort();return p&&fp&&fp[0]===p.name&&fp[1]===Number(p.price)&&JSON.stringify(fp[2])===JSON.stringify(colors)?'product-'+p.id+'.mp3':null;}
function cancelOwn(){if(productAudio){const a=productAudio;productAudio=null;a.onended=a.onerror=null;try{a.pause();}catch{}}}
function updateReplay(clip){currentClip=clip||null;speaker.hidden=!currentClip;speaker.disabled=!currentClip;const label=currentClip?'Hear Haji’s recorded voice':'This instruction is shown in text';speaker.title=label;speaker.setAttribute('aria-label',label);}
function playClip(clip,after=()=>{}){if(closed||!clip){after();return;}cancelOwn();let a;
 try{a=new Audio('haji/'+clip);}catch{after();return;}productAudio=a;
 const finish=()=>{if(productAudio!==a||closed)return;productAudio=null;a.onended=a.onerror=null;after();};
 a.onended=finish;a.onerror=finish;try{a.play()?.catch(finish);}catch{finish();}
}
function playProductBanter(p,after){const clip={men:'men-maska.mp3',women:'women-maska.mp3',kids:'kids-maska-v5.mp3'}[p?.category];if(!clip||closed||cartHasSelected()){after();return;}playClip(clip,after);}
function playVerifiedProduct(p,after){const clip=exactProductClip(p);if(!clip||spokenProduct===p.id){after();return false;}spokenProduct=p.id;playClip(clip,()=>playProductBanter(p,after));return true;}
function announceClip(clip){if(closed||!clip||announced.has(clip))return;announced.add(clip);playClip(clip);}
function button(label,fn){const b=el('button','mas-haji-guide-btn',label);b.type='button';b.addEventListener('click',fn);return b;}
function link(label,href){const a=el('a','mas-haji-guide-btn',label);a.href=href;return a;}
function show(text,buttons=[],clip=null,auto=true){if(closed)return;const changed=current!==text;const clipChanged=currentClip!==clip;if(clipChanged&&productAudio)cancelOwn();current=text;copy.textContent=text;actions.replaceChildren(...buttons);updateReplay(clip);if(changed&&auto)announceClip(clip);}
function cartHasSelected(){try{const items=typeof window.getCart==='function'?window.getCart():JSON.parse(localStorage.getItem('mashraf_cart')||'[]');return Array.isArray(items)&&items.some(i=>Number(i.productId)===job.id&&Number(i.qty)>0);}catch{return false;}}
function anyCart(){try{return (typeof window.getCart==='function'?window.getCart():JSON.parse(localStorage.getItem('mashraf_cart')||'[]')).length>0;}catch{return false;}}
speaker.addEventListener('click',()=>{if(currentClip)playClip(currentClip);});close.addEventListener('click',()=>{closed=true;cancelOwn();clear();shell.remove();});
window.addEventListener('pagehide',()=>{if(productTimer)clearTimeout(productTimer);cancelOwn();},{once:true});
if(productPage){
 let initialVoice=true,addedHere=false;
 function nudgeAdd(){const btn=document.getElementById('addBtn');if(btn){btn.scrollIntoView({behavior:'smooth',block:'center'});btn.focus({preventScroll:true});}}
 function showProduct(){
  if(closed)return;
  if(addedHere||cartHasSelected()){cancelOwn();show('واہ جی، بہترین انتخاب! جوڑا کارٹ میں ہے۔ اگر فیصلہ کر لیا ہے تو کارٹ کھولیں۔',[link('فیصلہ ہو گیا · کارٹ','cart')]);return;}
  const facts=productFacts();
  const text='واہ جی، آپ نے اچھی ورائٹی منتخب کی ہے۔ '+facts+'اپنا رنگ اور سائز منتخب کریں، پھر اصل Add to Cart بٹن دبائیں۔';
  const product=listedProduct();const clip=exactProductClip(product)||GENERAL_PRODUCT_CLIP;
  show(text,[button('Add to Cart کہاں ہے؟',nudgeAdd)],clip,false);
  function playInitial(p){if(closed||cartHasSelected())return;if(p&&exactProductClip(p)){playVerifiedProduct(p,()=>{});}else announceClip(GENERAL_PRODUCT_CLIP);}
  if(initialVoice){initialVoice=false;if(product)playInitial(product);else productTimer=setTimeout(()=>{productTimer=null;if(closed||cartHasSelected())return;const p=listedProduct();if(p)showProduct();playInitial(p);},900);}
 }
 showProduct();if(job.intent==='cart'){const btn=document.getElementById('addBtn');if(btn&&!btn.disabled)nudgeAdd();else actions.querySelector('button')?.focus({preventScroll:true});}
 document.addEventListener('mas:cart-added',()=>{addedHere=true;showProduct();});window.addEventListener('storage',showProduct);window.addEventListener('mas-haji-catalog-change',showProduct);
}
if(path==='cart'){
 function showCart(){if(anyCart())show('چلیے، اب جوڑے اور رقم چیک کر لیں۔ فیصلہ ہو گیا ہو تو Checkout دبائیں۔',[link('آرڈر کرنے کے لیے چیک آؤٹ','checkout')]);else show('کارٹ ابھی خالی ہے۔ آپ دوبارہ اپنی پسند کا جوڑا منتخب کر سکتے ہیں۔',[link('دکان پر جائیں','index')]);}
 showCart();document.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('#cartItems button'))setTimeout(showCart,0);});window.addEventListener('storage',showCart);
}
if(path==='checkout'){
 const form=document.getElementById('checkoutForm');
 function showCheckout(){if(!form)return;const ready=!form.querySelector('[required]:invalid');if(ready)show('ڈیلیوری چارج اور آخری رقم دیکھ لیں۔ پتہ درست ہے تو خود Place Order دبائیں۔',[]);else show('اب اپنا نام، فون، شہر اور مکمل ڈیلیوری ایڈریس درج کریں۔ ادائیگی اور ڈیلیوری کی اصل تفصیل نیچے دیکھیں۔',[]);}
 showCheckout();form?.addEventListener('input',showCheckout);form?.addEventListener('change',showCheckout);
}
if(path==='order-confirmed'){
 const id=new URLSearchParams(location.search).get('id')||'';
 const idOK=/^MAS-[A-Za-z0-9-]{3,40}$/.test(id);
 let receipt=false;try{const r=JSON.parse(sessionStorage.getItem('mas_order_motion_receipt')||'null');receipt=!!(r&&r.id===id&&Number.isFinite(r.at)&&Date.now()-r.at<600000&&Date.now()>=r.at);}catch{}
 const track=link('آرڈر ٹریک کریں','track-order'),account=link('میرا اکاؤنٹ','account'),opts=[];
 if(idOK)opts.push(button('آرڈر نمبر کاپی کریں',async()=>{try{await navigator.clipboard.writeText(id);copy.textContent='آرڈر نمبر کاپی ہو گیا۔ آپ اسے ٹریک کر سکتے ہیں۔';}catch{const n=document.getElementById('orderIdDisplay');if(n){const range=document.createRange();range.selectNodeContents(n);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);}copy.textContent='آرڈر نمبر منتخب ہے، اسے دستی طور پر کاپی کر لیں۔';}}));
 opts.push(track,account);
 show((receipt?'آپ کا آرڈر محفوظ ہو گیا۔ ':'یہاں دکھایا گیا آرڈر نمبر ٹریک کر کے تصدیق کر لیں۔ ')+(idOK?'اپنا آرڈر نمبر کاپی کر لیں۔ ':'')+'اسی ای میل سے اکاؤنٹ بنائیں یا لاگ اِن کریں تو محفوظ شدہ آرڈرز کی معلومات دیکھ سکیں گے۔',opts,receipt?THANKS_CLIP:null);
}
})();
