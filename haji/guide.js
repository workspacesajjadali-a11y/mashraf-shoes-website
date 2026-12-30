(() => {
'use strict';
// Optional local-only help for a shopper who explicitly chose a product in Haji.
// No order placement, cart mutation, address reads, data export, auth changes or API calls.
const KEY='mas_haji_journey_v1',TTL=45*60*1000;
const validId=v=>Number.isSafeInteger(v)&&v>0;
function readJourney(){try{const j=JSON.parse(sessionStorage.getItem(KEY)||'null');return j&&validId(j.id)&&Number.isFinite(j.at)&&Date.now()-j.at>=0&&Date.now()-j.at<TTL?j:null;}catch{return null;}}
function clear(){try{sessionStorage.removeItem(KEY);}catch{}}
const job=readJourney();if(!job)return;
const path=location.pathname.replace(/\/$/,'').split('/').pop().replace(/\.html$/,'');
if(!['product-view','cart','checkout','order-confirmed'].includes(path))return;
if(path==='product-view'&&Number(new URLSearchParams(location.search).get('id'))!==job.id)return;
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt)node.textContent=txt;return node;};
const shell=el('aside','mas-haji-guide');shell.setAttribute('aria-label','Haji shopping guide');
const row=el('div','mas-haji-guide-top'),badge=el('span','mas-haji-guide-badge','حاجی'),speaker=el('button','mas-haji-guide-small','🔊'),close=el('button','mas-haji-guide-small','×');
speaker.type=close.type='button';speaker.setAttribute('aria-label','Hear Haji instructions');close.setAttribute('aria-label','Close Haji shopping guide');
row.append(badge,speaker,close);const copy=el('p','mas-haji-guide-copy');copy.dir='rtl';copy.setAttribute('role','status');copy.setAttribute('aria-live','polite');
const actions=el('div','mas-haji-guide-actions');shell.append(row,copy,actions);document.body.append(shell);
let current='',speech=null,announced=new Set(),closed=false;
function cancelOwn(){try{if(speech&&window.speechSynthesis&&window.speechSynthesis.speaking)window.speechSynthesis.cancel();}catch{}speech=null;}
function speak(text,userGesture=false){
 if(closed||!text||(!userGesture&&announced.has(text)))return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const voices=window.speechSynthesis.getVoices().filter(v=>v.localService===true&&/^ur(?:-|$)/i.test(v.lang));
 const voice=voices.find(v=>/\bmale\b|\bali\b|\basad\b|\bfahad\b/i.test(v.name))||voices[0];
 if(!voice){speaker.title='Urdu voice unavailable; instruction stays visible';return;}
 if(!userGesture)announced.add(text);cancelOwn();try{const u=new SpeechSynthesisUtterance(text);u.lang=voice.lang;u.voice=voice;u.rate=.98;speech=u;window.speechSynthesis.speak(u);}catch{}
}
function button(label,fn){const b=el('button','mas-haji-guide-btn',label);b.type='button';b.addEventListener('click',fn);return b;}
function link(label,href){const a=el('a','mas-haji-guide-btn',label);a.href=href;return a;}
function show(text,buttons=[]){if(closed)return;const changed=current!==text;current=text;copy.textContent=text;actions.replaceChildren(...buttons);if(changed)speak(text);}
function cartHasSelected(){try{const items=typeof window.getCart==='function'?window.getCart():JSON.parse(localStorage.getItem('mashraf_cart')||'[]');return Array.isArray(items)&&items.some(i=>Number(i.productId)===job.id&&Number(i.qty)>0);}catch{return false;}}
function anyCart(){try{return (typeof window.getCart==='function'?window.getCart():JSON.parse(localStorage.getItem('mashraf_cart')||'[]')).length>0;}catch{return false;}}
speaker.addEventListener('click',()=>speak(current,true));close.addEventListener('click',()=>{closed=true;cancelOwn();clear();shell.remove();});
window.addEventListener('pagehide',cancelOwn,{once:true});
if(path==='product-view'){
 function showProduct(){if(cartHasSelected())show('آپ کا جوڑا کارٹ میں موجود ہے۔ اب کارٹ کھولیں، پھر چیک آؤٹ کریں۔',[link('کارٹ کھولیں','cart')]);else show('پسند کا رنگ اور سائز دیکھ لیں، پھر نیچے Add to Cart دبائیں۔',[]);}
 showProduct();document.addEventListener('mas:cart-added',showProduct);window.addEventListener('storage',showProduct);
}
if(path==='cart'){
 function showCart(){if(anyCart())show('کارٹ میں اپنے جوڑے اور رقم دیکھ لیں۔ سب درست ہے تو Checkout دبائیں۔',[link('چیک آؤٹ','checkout')]);else show('کارٹ ابھی خالی ہے۔ آپ دوبارہ اپنی پسند کا جوڑا منتخب کر سکتے ہیں۔',[link('دکان پر جائیں','index')]);}
 showCart();document.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('#cartItems button'))setTimeout(showCart,0);});window.addEventListener('storage',showCart);
}
if(path==='checkout'){
 const form=document.getElementById('checkoutForm');
 function showCheckout(){if(!form)return;const ready=!form.querySelector('[required]:invalid');if(ready)show('تمام تفصیل ایک بار چیک کر لیں۔ سب درست ہے تو خود Place Order دبائیں۔',[]);else show('اب اپنا نام، فون اور مکمل ڈیلیوری ایڈریس درج کریں۔ ای میل بھی دے دیں تو اسی ای میل سے اکاؤنٹ میں آرڈر دیکھ سکیں گے۔',[]);}
 showCheckout();form?.addEventListener('input',showCheckout);form?.addEventListener('change',showCheckout);
}
if(path==='order-confirmed'){
 const id=new URLSearchParams(location.search).get('id')||'';
 const idOK=/^MAS-[A-Za-z0-9-]{3,40}$/.test(id);
 let receipt=false;try{const r=JSON.parse(sessionStorage.getItem('mas_order_motion_receipt')||'null');receipt=!!(r&&r.id===id&&Number.isFinite(r.at)&&Date.now()-r.at<600000&&Date.now()>=r.at);}catch{}
 const track=link('آرڈر ٹریک کریں','track-order'),account=link('میرا اکاؤنٹ','account'),opts=[];
 if(idOK)opts.push(button('آرڈر نمبر کاپی کریں',async()=>{try{await navigator.clipboard.writeText(id);copy.textContent='آرڈر نمبر کاپی ہو گیا۔ آپ اسے ٹریک کر سکتے ہیں۔';}catch{const n=document.getElementById('orderIdDisplay');if(n){const range=document.createRange();range.selectNodeContents(n);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);}copy.textContent='آرڈر نمبر منتخب ہے، اسے دستی طور پر کاپی کر لیں۔';}}));
 opts.push(track,account);
 show((receipt?'آپ کا آرڈر محفوظ ہو گیا۔ ':'یہاں دکھایا گیا آرڈر نمبر ٹریک کر کے تصدیق کر لیں۔ ')+(idOK?'اپنا آرڈر نمبر کاپی کر لیں۔ ':'')+'اسی ای میل سے اکاؤنٹ بنائیں یا لاگ اِن کریں تو محفوظ شدہ آرڈرز کی معلومات دیکھ سکیں گے۔',opts);
}
})();
