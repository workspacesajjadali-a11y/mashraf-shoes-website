/* Accurate UK/US/EU size guide + foot-length finder. Gender-aware. */
(function(){
  var WOMEN={uk:[2,3,4,5,6,7,8,9,10],us:[4.5,5.5,6.5,7.5,8.5,9.5,10.5,11.5,12.5],eu:[35,36,37,38,39,40,41,42,43],cm:[21.6,22.2,22.9,23.5,24.1,24.8,25.4,26.0,26.7]};
  var MEN={uk:[5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11],us:[6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12],eu:[38,38.5,39,40,41,41.5,42,42.5,43,44,44.5,45,46],cm:[24.1,24.4,24.8,25.1,25.4,25.7,26.0,26.4,26.7,27.1,27.4,27.7,28.0]};
  var KIDS={uk:[5,6,7,8,9,10,11,12,13,1,2,3,4,5,6,7],us:[6,7,8,9,10,11,12,13,1,2,3,4,5,6,7,8],eu:[21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36],cm:[12.7,13.3,14.0,14.6,15.2,15.9,16.5,17.1,17.8,18.4,19.1,19.7,20.3,21.0,21.6,22.2]};
  function gender(){
    var p=(location.pathname.toLowerCase());
    if(/kid|girl|boy|teen|child/.test(p)) return 'kids';
    if(/women|ladies|lady|bridal/.test(p)) return 'women';
    if(/men|loafer|chappal|peshawari/.test(p)) return 'men';
    return 'women';
  }
  window.ShoesSizeGuide={
    tables:{women:WOMEN,men:MEN,kids:KIDS},
    byFoot:function(cm,g){ g=g||gender(); var t=this.tables[g]; var bi=0,bd=1e9; t.cm.forEach(function(c,i){var d=Math.abs(c-cm);if(d<bd){bd=d;bi=i;}}); return {uk:t.uk[bi],us:t.us[bi],eu:t.eu[bi],cm:t.cm[bi],gender:g}; }
  };
  function renderTable(){
    var table=document.querySelector('table.size-table');
    if(!table) return;
    var g=gender(), t=window.ShoesSizeGuide.tables[g];
    var html='<tr><th>UK</th><th>US</th><th>EU</th><th>Foot (cm)</th></tr>';
    for(var i=0;i<t.uk.length;i++){
      html+='<tr><td>'+t.uk[i]+'</td><td>'+t.us[i]+'</td><td>'+t.eu[i]+'</td><td>'+t.cm[i]+'</td></tr>';
    }
    table.innerHTML=html;
  }
  if(document.readyState!=='loading') renderTable(); else document.addEventListener('DOMContentLoaded',renderTable);
  window.findSize=function(){
    var input=document.getElementById('footCm');
    var result=document.getElementById('sizeResult');
    if(!input||!result) return;
    var cm=parseFloat(input.value);
    if(!cm||cm<12||cm>32){ result.textContent='Please enter your foot length in cm (12–32).'; return; }
    var g=gender(), r=window.ShoesSizeGuide.byFoot(cm,g);
    result.innerHTML='For a <strong>'+cm+' cm</strong> foot ('+g+'): <strong>UK '+r.uk+' · US '+r.us+' · EU '+r.eu+'</strong>. If between sizes or wide feet, size up.';
    var table=document.querySelector('table.size-table');
    if(table) table.querySelectorAll('tr').forEach(function(tr){tr.style.background='';});
  };
})();
