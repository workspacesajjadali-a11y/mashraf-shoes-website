/* Haji dialogue bank, Pakistani Urdu. PRIVATE STAGING — no audio regenerated.
 * Display text is conventional Urdu. Pronunciation overrides apply only to TTS input.
 * Each generated conversation owns its own used-ID set; no tracking/storage/network.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MASHajiDialogue=api;})(globalThis,function(){
'use strict';
const groups={
 greeting:[
 ['السلام علیکم جی! حاجی حاضر ہے، آج کس کے لیے جوتے دیکھنے ہیں؟','Assalam-o-alaikum ji! Haji hazir hai, aaj kis ke liye jootay dekhne hain?'],
 ['جی آیاں نوں! آرام سے بتائیں، آپ کی پسند کیا ہے؟','Ji aayan nu! Aaram se batayein, aap ki pasand kya hai?'],
 ['خوش آمدید! پہلے بتائیں، مردوں، خواتین یا بچوں کے لیے دیکھنا ہے؟','Khush aamdeed! Pehle batayein, mardon, khawateen ya bachon ke liye dekhna hai?'],
 ['واہ جی واہ، پھر ملاقات ہو گئی! آج کیا دیکھنا پسند کریں گے؟','Wah ji wah, phir mulaqat ho gayi! Aaj kya dekhna pasand karein ge?'],
 ['حاجی حاضر ہے جی۔ پہلے آپ کی ضرورت سمجھ لیتے ہیں۔','Haji hazir hai ji. Pehle aap ki zaroorat samajh lete hain.'],
 ['بسم اللہ جی! چلیں دیکھتے ہیں آپ کو کس طرز کے جوتے پسند ہیں۔','Bismillah ji! Chalein dekhte hain aap ko kis tarz ke jootay pasand hain.']
 ],
 men:[
 ['استاد جی، سادہ اور صاف انداز کی بھی اپنی ہی بات ہے۔','Ustaad ji, saada aur saaf andaaz ki bhi apni hi baat hai.'],
 ['واہ بھائی جی، انتخاب آپ کا ہے، حاجی بس مشورہ دے گا۔','Wah bhai ji, intikhab aap ka hai, Haji bas mashwara de ga.'],
 ['یہ انداز شلوار قمیض کے ساتھ بھی اچھا لگ سکتا ہے۔','Yeh andaaz shalwar kameez ke saath bhi achha lag sakta hai.'],
 ['بھائی جان، فیشن کے ساتھ اپنے پاؤں کا آرام بھی دیکھ لیجیے گا۔','Bhai jaan, fashion ke saath apne paaon ka aaram bhi dekh lijiyega.'],
 ['اگر آپ کو سادہ لک پسند ہے تو اس طرح کے انداز پر غور کریں۔','Agar aap ko saada look pasand hai to is tarah ke andaaz par ghaur karein.'],
 ['کمال کی بات یہ ہے کہ پسند اور ضرورت دونوں آپ ہی بہتر جانتے ہیں۔','Kamaal ki baat yeh hai ke pasand aur zaroorat dono aap hi behtar jaante hain.'],
 ['بھائی جی، کپڑوں کے ساتھ ملتا جلتا رنگ سوچ لیجیے، پھر انتخاب آسان ہو گا۔','Bhai ji, kapron ke saath milta julta rang soch lijiyega, phir intikhab aasaan hoga.'],
 ['مزہ تب ہے جب اسٹائل بھی پسند آئے اور فٹ بھی ٹھیک ہو۔','Maza tab hai jab style bhi pasand aaye aur fit bhi theek ho.']
 ],
 women:[
 ['آپ کی پسند اچھی ہے جی، آرام سے رنگوں کا موازنہ کر لیجیے۔','Aap ki pasand achhi hai ji, aaram se rangon ka muqabla kar lijiyega.'],
 ['یہ انداز سادہ کرتی کے ساتھ بھی پیارا لگ سکتا ہے۔','Yeh andaaz saada kurti ke saath bhi pyara lag sakta hai.'],
 ['رنگ کپڑوں سے مل جائے تو اچھی جوڑی بن سکتی ہے۔','Rang kapron se mil jaye to achhi jori ban sakti hai.'],
 ['آپ جیسے انداز پسند کرتی ہیں، ویسے ہی مزید انتخاب دیکھ لیتے ہیں۔','Aap jaise andaaz pasand karti hain, waise hi mazeed intikhab dekh lete hain.'],
 ['واہ جی، ذرا سامنے کی تصویر اور پھر فٹ بھی دیکھ لیجیے گا۔','Wah ji, zara saamne ki tasveer aur phir fit bhi dekh lijiyega.'],
 ['اگر سادہ لباس ہے تو پسند کا ایک نمایاں رنگ خوب جچ سکتا ہے۔','Agar saada libaas hai to pasand ka aik numayan rang khoob jach sakta hai.'],
 ['حاجی کا مشورہ ہے، تقریب اور روزمرہ کی ضرورت الگ الگ سوچ لیجیے۔','Haji ka mashwara hai, taqreeb aur rozmarra ki zaroorat alag alag soch lijiyega.'],
 ['جوتے آپ کی پسند کے ہونے چاہییں، میری پسند کی کوئی پابندی نہیں۔','Jootay aap ki pasand ke hone chahiyein, meri pasand ki koi pabandi nahin.']
 ],
 kids:[
 ['ننھے مہمان کے لیے رنگ بھی دیکھ لیں اور فٹ بھی ضرور جانچ لیں۔','Nannhe mehmaan ke liye rang bhi dekh lein aur fit bhi zaroor jaanch lein.'],
 ['بچے کی پسند پوچھ لیجیے، کہیں حاجی اور آپ ہی فیصلہ نہ کر بیٹھیں!','Bachay ki pasand pooch lijiyega, kahin Haji aur aap hi faisla na kar baithein!'],
 ['بچوں کے پاؤں کی موجودہ لمبائی دیکھنا بہتر رہتا ہے۔','Bachon ke paaon ki mojooda lambai dekhna behtar rehta hai.'],
 ['اگر روزمرہ کے لیے ہیں تو بچے کے چلنے پھرنے کی ضرورت کو سامنے رکھیں۔','Agar rozmarra ke liye hain to bachay ke chalne phirne ki zaroorat ko saamne rakhein.'],
 ['ارے واہ، ننھے صاحب یا صاحبہ کی پسند بھی تو سننی چاہیے!','Arey wah, nannhe sahib ya sahiba ki pasand bhi to sunni chahiye!'],
 ['اس رنگ کے ساتھ سادہ کپڑے بھی اچھے لگ سکتے ہیں۔','Is rang ke saath saada kapray bhi achhe lag sakte hain.'],
 ['چھوٹو سے کہا ہے بچوں والے ڈبے الگ رکھنا، پھر بھی فٹ آپ ہی دیکھیں گے جی!','Chhotu se kaha hai bachon walay dabbe alag rakhna, phir bhi fit aap hi dekhein ge ji!'],
 ['اگر سائز کا شک ہے تو جلدی نہ کریں، پہلے صحیح پیمائش دیکھ لیں۔','Agar size ka shak hai to jaldi na karein, pehle sahi paimaish dekh lein.']
 ],
 product:[
 ['واہ جی واہ! تصویر غور سے دیکھیں، ڈبہ حاجی کھولے گا، فیصلہ آپ کریں گے۔','Wah ji wah! Tasveer ghaur se dekhein, dabba Haji khole ga, faisla aap karein ge.'],
 ['چھوٹو کو دوسرا ڈبہ لانے کو کہا، وہ خود ہی فیشن دیکھنے لگ گیا!','Chhotu ko doosra dabba laane ko kaha, woh khud hi fashion dekhne lag gaya!'],
 ['اگر پسند نہ آئے تو حاجی کو غصہ نہیں آئے گا، دوسرے انداز بھی دیکھ لیتے ہیں۔','Agar pasand na aaye to Haji ko gussa nahin aaye ga, doosre andaaz bhi dekh lete hain.'],
 ['مذاق اپنی جگہ، اصل فیصلہ تصویر، قیمت اور فٹ دیکھ کر کیجیے گا۔','Mazaaq apni jagah, asal faisla tasveer, qeemat aur fit dekh kar kijiye ga.'],
 ['ایک ڈبے پر دل آ جائے تو بھی دو چار مزید انداز دیکھ لینے میں کیا حرج ہے؟','Aik dabbe par dil aa jaye to bhi do chaar mazeed andaaz dekhne mein kya harj hai?'],
 ['حاجی کی دکان میں جلدی نہیں جی، آرام سے تصویر دیکھیں۔','Haji ki dukaan mein jaldi nahin ji, aaram se tasveer dekhein.'],
 ['یہ تو صرف مشورہ ہے جی، پسند نہ آئے تو ہم اگلا انداز دیکھیں گے۔','Yeh to sirf mashwara hai ji, pasand na aaye to hum agla andaaz dekhein ge.'],
 ['چھوٹو کہتا ہے پہلے رنگ بتائیں، میں کہتا ہوں پہلے پسند پوچھو!','Chhotu kehta hai pehle rang batayein, main kehta hoon pehle pasand poochho!'],
 ['کھسہ پسند کرتے ہیں تو اس کی کڑھائی کی تصویر بھی غور سے دیکھیں۔','Khussa pasand karte hain to is ki karhai ki tasveer bhi ghaur se dekhein.',['khussa']],
 ['شوق بھی رہے اور بجٹ بھی سلامت، یہی تو سمجھ داری ہے جی۔','Shauq bhi rahe aur budget bhi salamat, yehi to samajhdaari hai ji.'],
 ['اگلی تصویر دیکھ لیتے ہیں، ہو سکتا ہے وہ آپ کے لباس سے زیادہ ملے۔','Agli tasveer dekh lete hain, ho sakta hai woh aap ke libaas se zyada mile.'],
 ['حاجی کے مشورے مفت ہیں جی، باقی درج قیمت سامنے ہے!','Haji ke mashwaray muft hain ji, baaqi darj qeemat saamne hai!']
 ],
 budget:[
 ['زیادہ سے زیادہ کتنے روپے تک دیکھنا چاہیں گے؟','Zyada se zyada kitne rupay tak dekhna chahein ge?'],
 ['آپ بجٹ بتا دیں، ہم اسی کے اندر درج انتخاب دیکھ لیتے ہیں۔','Aap budget bata dein, hum usi ke andar darj intikhab dekh lete hain.'],
 ['حاجی کو رقم بتانے میں جھجکیں نہیں جی، کم قیمت والے انتخاب بھی دیکھ سکتے ہیں۔','Haji ko raqam batane mein jhijhkein nahin ji, kam qeemat walay intikhab bhi dekh sakte hain.'],
 ['شوق اپنی جگہ، بجٹ اپنی جگہ! آپ کس حد تک خریدنا چاہیں گے؟','Shauq apni jagah, budget apni jagah! Aap kis hadd tak khareedna chahein ge?']
 ],
 size:[
 ['آپ کا سائز کیا ہے؟ اگر معلوم نہیں تو پاؤں کی لمبائی دیکھ لیتے ہیں۔','Aap ka size kya hai? Agar maloom nahin to paaon ki lambai dekh lete hain.'],
 ['سائز نمبر کے ساتھ یہ بھی بتا دیں کہ یورپی ہے یا یو کے والا۔','Size number ke saath yeh bhi bata dein ke European hai ya UK wala.'],
 ['فٹ اہم ہے جی۔ آپ کا عام سائز بتائیں، اصل چارٹ سے بھی تصدیق کریں گے۔','Fit aham hai ji. Aap ka aam size batayein, asal chart se bhi tasdeeq karein ge.'],
 ['سائز نہ معلوم ہو تو کوئی بات نہیں، پہلے پیمائش کر لیجیے۔','Size na maloom ho to koi baat nahin, pehle paimaish kar lijiyega.']
 ],
 color:[
 ['کون سا رنگ دیکھنا پسند کریں گے جی؟','Kaun sa rang dekhna pasand karein ge ji?'],
 ['آپ کے کپڑوں کے ساتھ کون سا رنگ ملے گا؟ پسند کا رنگ بتائیں۔','Aap ke kapron ke saath kaun sa rang mile ga? Pasand ka rang batayein.'],
 ['اگر کوئی خاص رنگ نہیں سوچا تو موجودہ رنگوں سے آغاز کرتے ہیں۔','Agar koi khaas rang nahin socha to mojooda rangon se aaghaaz karte hain.'],
 ['رنگ آپ بتائیں، حاجی درج انتخاب سامنے کر دے گا۔','Rang aap batayein, Haji darj intikhab saamne kar de ga.']
 ],
 closing:[
 ['چائے پی کے جائیے گا جی! آج کے لیے آپ کا بہت شکریہ۔','Chai pee ke jaiyega ji! Aaj ke liye aap ka bohat shukriya.'],
 ['اجازت دیجیے، حاجی حاضر رہے گا اگر دوبارہ مشورہ چاہیے۔','Ijazat dijiye, Haji hazir rahe ga agar dobara mashwara chahiye.'],
 ['جاتے جاتے مالک سے کہہ دیجیے حاجی کی سیلری بھی دیکھ لیں! مذاق کر رہا ہوں جی، اللہ حافظ۔','Jaatay jaatay maalik se keh dijiyega Haji ki salary bhi dekh lein! Mazaaq kar raha hoon ji, Allah Hafiz.'],
 ['آپ کا وقت دینے کا شکریہ جی۔ پسند اور فٹ دونوں کا خیال رکھیے، اللہ حافظ۔','Aap ka waqt dene ka shukriya ji. Pasand aur fit dono ka khayal rakhiye, Allah Hafiz.']
 ]
};
const lines=Object.freeze(Object.entries(groups).flatMap(([group,rows])=>rows.map(([text,roman,types],i)=>Object.freeze({id:group+'-'+String(i+1).padStart(2,'0'),group,text,roman,types:types?Object.freeze(types):null,audio:'dialogue/'+group+'-'+String(i+1).padStart(2,'0')+'.mp3'}))));
/* User-editable phonetic lexicon; deliberately not applied to display text or existing MP3s. */
const pronunciation=Object.freeze([
 {display:'کھسہ',spoken:'کھُسّہ',note:'KHU-ssa, not khissa'},
 {display:'کھسے',spoken:'کھُسّے',note:'KHU-ssay'},
 {display:'مذاق',spoken:'مَزاق',note:'ma-zaaq, not bazaq'},
 {display:'غصہ',spoken:'گُھسسا',note:'Exact user-provided TTS input for gussa; conventional Urdu display unchanged'}
]);
function spokenText(value,language='ur'){
 let s=String(value??'');if(language==='en')return s;
 return s.replace(/کھ(?:ُ)?س(?:ّ)?ہ|\bkhussa\b/gi,'کھُسّہ')
 .replace(/کھ(?:ُ)?س(?:ّ)?ے|\bkhussay\b/gi,'کھُسّے')
 .replace(/م(?:َ)?ذ(?:َ)?اق|\bmazaa?q\b/gi,'مَزاق')
 .replace(/غ(?:ُ)?ص(?:ّ)?ہ|\bguss?a\b/gi,'گُھسسا');
}
function createSession(random=Math.random){
 const used=new Set();
 return Object.freeze({
  pick(group,opts={}){
   const lang=opts.lang||'ur';if(lang==='en')return null;
   const eligible=lines.filter(l=>l.group===group&&!used.has(l.id)&&(!l.types||l.types.includes(opts.type))&&(!opts.onlyId||l.id===opts.onlyId)&&(!opts.excludeIds||!opts.excludeIds.includes(l.id)));
   if(!eligible.length)return null;
   const r=Number(random()),i=Math.min(eligible.length-1,Math.max(0,Math.floor((Number.isFinite(r)?r:0)*eligible.length)));
   const item=eligible[i];used.add(item.id);
   return Object.freeze({...item,display:lang==='roman'?item.roman:item.text,spoken:spokenText(item.text,'ur')});
  },
  usedCount:()=>used.size,
  // Call only when a truly new conversation is opened, never on category/size/filter changes.
  usedIds:()=>Object.freeze([...used])
 });
}
return Object.freeze({lines,pronunciation,spokenText,createSession});
});
