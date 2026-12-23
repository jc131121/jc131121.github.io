(()=>{
 const el=id=>document.getElementById(id), input=el('hall-find');
 if(!input)return;
 const clean=v=>v.normalize('NFC').toLowerCase().replace(/\s+/g,'');
 const prefix=el('global-results')?'':(document.querySelector('main h1').textContent.split(' ')[0]+' ');
 const list=Array.from(document.querySelectorAll('li[data-venue]'),card=>[card,clean(prefix+card.dataset.venue)]);
 const region=el('districts'),global=el('global-results'),notice=el('closed-info');
 function draw(){
  const q=clean(input.value), words=input.value.trim().split(/\s+/).map(clean);
  if(global) global.hidden=!q;
  let n=0;
  for(const [card,text] of list){
   const hit=!q||text.includes(q)||words.every(w=>text.includes(w));
   card.hidden=!hit;
   if(hit)n++;
  }
  const closedMatch=notice&&q&&words.every(w=>clean('인천 남동구 가천대 길병원장례식장 가천대학교길병원').includes(w));
  if(notice)notice.hidden=!!q&&!closedMatch;
  region.hidden=!!q;
  el('matches').textContent=(q?'검색 결과 ':'등록된 장례식장 ')+n+'곳'+(closedMatch?' · 운영 안내 1건':'');
  el('no-match').hidden=!!n||!!closedMatch;
 }
 input.addEventListener('input',draw);
 el('clear-find').addEventListener('click',()=>{input.value='';draw();input.focus()});
 window.addEventListener('pageshow',draw);draw();
})();
