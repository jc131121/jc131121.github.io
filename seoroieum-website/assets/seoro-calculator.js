(()=>{'use strict';const root=document.getElementById('iro-calculator');if(!root)return;const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('ko-KR')+'원';const hallData=window.SEORO_HALLS||{};const halls=Object.fromEntries(Object.entries(hallData).map(([k,v])=>[k,v.name]));halls.other='다른 장례식장';let guests=50,pkg=990000;let lastGuests=50;const group=(id,cb)=>$(id).querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{cb(+b.dataset.value);$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()}));
let previousPackage = null;
function selectPackage(price) {
  if ((pkg === 690000) !== (price === 690000)) $('iro-facility').value = '';
  pkg = price;
  for (const button of $('iro-packages').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.value) === price));
  }
}
group('iro-guests', count => {
  guests = count;
  if (count === 150 || count === 200) {
    if (previousPackage === null) previousPackage = pkg;
    selectPackage(1980000);
  } else if (previousPackage !== null) {
    selectPackage(previousPackage);
    previousPackage = null;
  }
});
group('iro-packages', price => {
  previousPackage = null;
  selectPackage(price);
});
['iro-hall','iro-flower','iro-facility','iro-extra','iro-burial'].forEach(id=>$(id).addEventListener('input',update));const val=id=>{let x=$(id).value;return x===''?null:Math.max(0,+x||0)};let lastHall='';function update(){let hall=$('iro-hall').value,noRoom=pkg===690000,roomSelect=$('iro-room-choice');if(lastHall!==hall){$('iro-facility').value='';delete roomSelect.dataset.chosen;lastHall=hall}if(lastGuests!==guests){delete roomSelect.dataset.chosen;lastGuests=guests}let data=hallData[hall],auto=!!data;root.classList.toggle('iro-no-room',noRoom);$('iro-flower').parentElement.hidden=noRoom;$('iro-step-2').hidden=noRoom;roomSelect.innerHTML='';if(auto&&!noRoom){let label=document.createElement('label');label.className='iro-select-label';label.htmlFor='iro-room';label.textContent='빈소 선택 · 평수 기준 추천(실제 수용인원 확인 필요)';let select=document.createElement('select');select.id='iro-room';data.rooms.forEach(([name,area,price],i)=>select.add(new Option(name+' · '+(area?area+'평 · ':'')+'24시간 '+fmt(price),String(i))));let target=guests<=30?25:guests<=50?40:guests<=100?65:guests<=150?85:guests<=200?110:140;let recommended=data.rooms.findIndex(r=>r[1]>=target&&r[1]>0);if(recommended<0)recommended=data.rooms.findIndex(r=>r[1]>0);if(recommended<0)recommended=0;select.value=String(roomSelect.dataset.chosen??recommended);select.addEventListener('change',()=>{roomSelect.dataset.chosen=select.value;update()});roomSelect.append(label,select)}else delete roomSelect.dataset.chosen;let roomIndex=roomSelect.querySelector('select')?+roomSelect.querySelector('select').value:0;let facilityAuto=auto&&!noRoom&&Number.isFinite(data.storage)&&Number.isFinite(data.coffin)?(data.rooms[roomIndex][2]*2+data.storage*2+data.coffin):null;let manual=val('iro-facility'),facility=manual??facilityAuto;let flower=noRoom?0:+$('iro-flower').value,food=(noRoom||!guests)?0:Math.max(guests,50)*30000,extra=val('iro-extra'),burial=val('iro-burial');
// 사용자 제공 장례식장별 청소·관리·폐기물 비용: 호실과 정산 단위에 따라 계산.
let selectedRoom=auto&&!noRoom?data.rooms[roomIndex][0]:'';
let feeItems=[],estimatedFee=false;
if(auto&&!noRoom){
 let eligible=(data.fees||[]).filter(f=>f.required!==false&&(!f.rooms||!f.rooms.length||f.rooms.includes(selectedRoom)));
 if(!eligible.some(f=>f.category==='관리·청소비')){
   eligible.push({label:'관리·청소비(미확인 · 3일장 임시 추정)',amount:120000,period:'once',category:'관리·청소비',estimate:true});
 }
 feeItems=eligible.map(f=>({...f,total:f.amount*(f.period==='day'?2:1)}));
 estimatedFee=feeItems.some(f=>f.estimate||f.label.includes('임시 추정'));
}
let conditionalFees=auto&&!noRoom?(data.fees||[]).filter(f=>f.required===false&&(!f.rooms||!f.rooms.length||f.rooms.includes(selectedRoom))):[];
let feeTotal=feeItems.reduce((a,f)=>a+f.total,0);
let known=pkg+food+flower+(facility??0) +feeTotal+(extra??0)+(burial??0);
let missing=(facility===null||estimatedFee||(!auto&&!noRoom))||burial===null;let name=halls[hall]||'장례식장 미선택';$('iro-context').textContent=name+(noRoom?' · 69 무빈소장':' · 예상 조문객 '+guests+'명');
$('iro-duration-note').hidden=noRoom;
$('iro-hall-hint').textContent=noRoom?'무빈소 진행 가능 여부는 시설에 문의하세요. 안치·입관·관리비는 확인한 견적을 아래에서 직접 입력해 주세요.':auto?'시설 자료 기준 빈소 '+data.rooms.length+'개, 안치 '+(data.storage===null?'요금 확인 필요':fmt(data.storage)+'/24시간')+', 입관실 '+(data.coffin===null?'요금 확인 필요':fmt(data.coffin)+'/회')+'. 최신 요금 재확인 필요.':'시설별 요금 검증 전이므로 임의의 시설료를 넣지 않습니다.';let rows=noRoom?[
['69 무빈소장',fmt(pkg),'상조서비스 가격',false],
['안치·입관 등 시설료',facility===null?'확인 필요':fmt(facility),'장례식장 별도 견적을 직접 입력하세요.',facility===null],
['기타 장례식장 비용',extra===null?'미입력':fmt(extra),'시설 견적에 빠진 비용만 입력하세요.',false],
['화장·장지 비용',burial===null?'별도 · 확인 필요':fmt(burial),'이용 시설별 별도 비용',burial===null]
]:[
['상조상품',fmt(pkg),'선택한 상조서비스 상품 가격',false],
['빈소·안치·입관 시설료',facility===null?'확인 필요':fmt(facility),auto?'빈소 48시간·안치 48시간·입관실 1회(확인된 항목만 합산)':'장례식장별 요금 확인 필요',facility===null],
['음식비',fmt(food),!guests?'조문객 없음 · 식사비 미반영':'1인 30,000원 × '+Math.max(guests,50)+'인분'+(guests<50?' (최소 기본 주문 50인분 적용)':'')+' · 예상 계산 기준',false],
['제단 꽃 장식',flower?fmt(flower):'미선택','선택 예산이며 실제 장례식장 요금과 다를 수 있음',false],
['관리·청소·폐기물 등 시설별 추가비',auto?fmt(feeTotal):'확인 필요',auto?(feeItems.map(f=>f.label+' '+fmt(f.total)).join(' · ')+(estimatedFee?' · 일부는 3일장 120,000원 임시 추정':'') ):'장례식장 선택 시 확인 가능한 항목을 계산합니다',!auto||estimatedFee],
['기타 비용 직접 입력',extra===null?'미입력':fmt(extra),conditionalFees.length?'조건부 비용(기본 미합산): '+conditionalFees.map(f=>f.label+' '+fmt(f.amount)).join(' · ')+' · 발생 시 직접 입력':'수시료·현장수습비 등 실제 발생 시 별도로 입력(기본 합산하지 않음)',false],
['화장·장지 비용',burial===null?'별도 · 확인 필요':fmt(burial),'모든 상품에서 별도 비용',burial===null]
];$('iro-rows').replaceChildren();rows.forEach(([title,value,note,pending])=>{let row=document.createElement('div');row.className='iro-row';let l=document.createElement('span');l.textContent=title;let sm=document.createElement('small');sm.textContent=note;l.append(sm);let r=document.createElement('strong');r.textContent=value;if(pending)r.className='pending';row.append(l,r);$('iro-rows').append(row)});let totalEl=$('iro-known');let old=Number(totalEl.dataset.amount||0),diff=known-old;totalEl.dataset.amount=String(known);if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.abs(diff)>0){if(totalEl._raf)cancelAnimationFrame(totalEl._raf);let start=performance.now();let tick=t=>{let p=Math.min(1,(t-start)/420);totalEl.textContent=fmt(Math.round(old+diff*(1-Math.pow(1-p,3))));if(p<1)totalEl._raf=requestAnimationFrame(tick)};totalEl._raf=requestAnimationFrame(tick)}else totalEl.textContent=fmt(known);root.dispatchEvent(new CustomEvent('seoro:cost-updated',{detail:{package:pkg,facility,food,flower,extra:(extra??0)+feeTotal,feeTotal,feeItems,estimatedFee,burial,total:known,noRoom,missing}}));$('iro-warning').textContent=missing?'⚠ 일부 금액은 임시 추정이거나 미확인 상태입니다. 실제 시설 요금과 화장·장지 비용을 별도로 확인하세요.':'장례식장 공개자료와 시설별 관리비 기준의 예상금액입니다. 실제 청구금액은 이용 조건에 따라 달라집니다.'}const params=new URLSearchParams(location.search);
const chosenPackage=Number(params.get('package'))*10000;
for(const button of $('iro-packages').querySelectorAll('button')){
 if(Number(button.dataset.value)===chosenPackage)pkg=chosenPackage;
}
for(const button of $('iro-packages').querySelectorAll('button')){
 button.setAttribute('aria-pressed',String(Number(button.dataset.value)===pkg));
}
let q=params.get('hall');if(q&&[...$('iro-hall').options].some(o=>o.value===q))$('iro-hall').value=q;update();})();