(()=>{'use strict';const root=document.getElementById('iro-calculator');if(!root)return;const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('ko-KR')+'원';const estimate=n=>n>0?'약 '+fmt(n):fmt(n);
const seoul=window.SEORO_SEOUL||{}, local=window.SEORO_HALLS||{}, gyeonggi=window.SEORO_GG||{}
const hallData=Object.assign(Object.create(null),local,seoul,gyeonggi)
const region=$('iro-region'), venue=$('iro-hall'), original=venue.innerHTML
// Fee category is provided by the family. Never infer it from product or location.
let area='unsure'
const areaKeys=['local','outside','unsure']
for(const k of areaKeys)$('iro-'+k).addEventListener('click',()=>{
 if(!hallData[venue.value]?.areaRates||pkg===690000||k===area)return
 area=k
 $('iro-facility').value=''
 update()
})
function clearSite(){
 area='unsure'
 for(const key of ['iro-facility','iro-extra','iro-burial']) $(key).value=''
 delete $('iro-room-choice').dataset.chosen
}
function setRegion(next,preselect=''){
 const code=['incheon','seoul','gyeonggi'].includes(next)?next:''
 region.value=code
 clearSite()
 venue.disabled=!code
 venue.innerHTML=code==='incheon'?original:''
 let desc='서울·인천·경기 중 장례를 치를 지역을 골라 주세요.'
 if(code==='seoul'||code==='gyeonggi'){
  const dataset=code==='seoul'?seoul:gyeonggi
  desc=code==='gyeonggi'?'경기 184곳 · 1일 또는 24시간 빈소료를 고르세요. 요금이 불확실한 곳은 직접 입력할 수 있습니다.':'서울 55곳 · 호실별 24시간 빈소 사용료를 확인하세요. 안치실·입관실 등은 별도입니다.'
  venue.add(new Option('장례식장을 선택해 주세요',''))
  let group
  for(const [key,data] of Object.entries(dataset)){
   if(!group||group.label!==data.regionName){group=document.createElement('optgroup');group.label=data.regionName;venue.append(group)}
   group.append(new Option(data.name+(data.noPackage?' · 상조 이용 불가':data.areaRates?' · 관내/관외':data.rooms.length?"":" · 직접 입력"),key))
  }
  venue.add(new Option('목록에 없는 장례식장','other'))
 }else if(code==='incheon'){
  desc='인천 30곳 · 등록된 시설료를 기준으로 계산합니다. 최신 요금은 이용 전에 확인해 주세요.'
 }else if(typeof Option!=='undefined') venue.add(new Option('먼저 지역을 선택해 주세요',''))
 $('iro-region-info').textContent=desc
 venue.value=(preselect&&[...venue.options].some(o=>o.value===preselect)?preselect:'')
 const nav=$('iro-directory')
 nav.href=code==='gyeonggi'?'/funeral-halls/gyeonggi/':code==='incheon'?'../../funeral-halls/incheon/index.html':code==='seoul'?'/funeral-halls/seoul/' :'/funeral-halls/'
 nav.textContent=code==='gyeonggi'?'경기 장례식장 찾기 ↗':code==='seoul'?'서울 장례식장 찾기 ↗':code==='incheon'?'인천 장례식장 찾기 ↗' :'장례식장 찾기 ↗'
 update()
}
region.addEventListener('change',()=>setRegion(region.value))
const halls=Object.fromEntries(Object.entries(hallData).map(([k,v])=>[k,v.name]));halls.other='다른 장례식장';let guests=50,pkg=990000;let lastGuests=50;const group=(id,cb)=>$(id).querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{cb(+b.dataset.value);$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()}));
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
  if (hallData[venue.value]?.noPackage) return;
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
['iro-hall','iro-flower','iro-facility','iro-extra','iro-burial'].forEach(id=>$(id).addEventListener('input',update));const val=id=>{
 const el=$(id), x=el.value.trim()
 const invalid=!!el.validity?.badInput||(x!==''&&(!/^\d+$/.test(x)||Number(x)>9999999999))
 el.setCustomValidity?.(invalid?'0원부터 9,999,999,999원까지 숫자로 입력해 주세요.':'')
 el.setAttribute('aria-invalid',String(invalid))
 return invalid||x===''?null:Number(x)
}
let planBeforeRestriction=null,lastHall='';function update(){let hall=$('iro-hall').value,noPackage=!!hallData[hall]?.noPackage,noRoom=!noPackage&&pkg===690000,roomSelect=$('iro-room-choice');if(lastHall!==hall){clearSite();
if(noPackage||hallData[lastHall]?.noPackage){
 if(!noPackage&&hallData[lastHall]?.noPackage&&planBeforeRestriction!==null){
  const previous=planBeforeRestriction;planBeforeRestriction=null
  previousPackage=previous.saved
  if(guests!==previous.guests){
   if(guests===150||guests===200){previousPackage=previous.saved??previous.price;selectPackage(1980000)}
   else {selectPackage(previous.saved??previous.price);previousPackage=null}
  }else selectPackage(previous.price)
 }
 if(noPackage)planBeforeRestriction={guests,price:pkg,saved:previousPackage}
}
lastHall=hall;if(hall==='other')$('iro-more').open=true}if(lastGuests!==guests){if(!hallData[hall]?.seoul&&!hallData[hall]?.gg) delete roomSelect.dataset.chosen;lastGuests=guests}let data=hallData[hall],auto=!!data;root.classList.toggle('iro-no-room',noRoom);$('iro-flower').parentElement.hidden=noRoom;$('iro-step-2').hidden=noRoom;roomSelect.innerHTML='';
$('iro-step-3').hidden=noPackage
const appliedPackage=noPackage?0:pkg
const isGg=!!data?.gg
const rentOnly=!!data?.seoul||isGg
const zones=isGg&&!noRoom?data.areaRates:null
if(!zones)area='unsure'
$('iro-area').hidden=!zones
const areaName=area==='local'?'관내':area==='outside'?'관외':'아직 모름'
if(zones){
 for(const k of areaKeys)$('iro-'+k).setAttribute('aria-pressed',String(k===area))
 // Stable room indexes retain the same room when the family compares categories.
 data={...data,rooms:zones.map(([label,size,inside,outside])=>[label,size,area==='local'?inside:area==='outside'?outside:null,null,'1일'])}
}
const directOnly=isGg&&!zones&&!data.rooms.length
const rateUnit=(isGg?'1일 또는 24시간':'24시간')
if(directOnly&&venue.dataset.opened!==hall)$('iro-more').open=true
venue.dataset.opened=hall
// Do not infer a room when none of the floor areas are known.
const unknownSize=auto&&!noRoom&&!rentOnly&&data.rooms.length>0&&!data.rooms.some(r=>r[1]>0)
let roomIndex=-1
if(auto&&!noRoom&&!directOnly){
 let label=document.createElement('label')
 label.className='iro-select-label';label.htmlFor='iro-room'
 label.textContent=unknownSize?'평수 미확인 · 빈소를 직접 선택해 주세요':zones?'빈소 선택 · 하루 사용료':rentOnly?'빈소 선택 · '+rateUnit+' 사용료':'빈소 선택 · 평수 기준 추천(실제 수용인원 확인 필요)'
 let select=document.createElement('select');select.id='iro-room'
 if(rentOnly||unknownSize)select.add(new Option('호실을 선택해 주세요',''))
 data.rooms.forEach(([name,area,price],i)=>select.add(new Option(name+' · '+(area?area+'평 · ':'')+(isGg&&data.rooms[i][3]?data.rooms[i][3]+' · ':'')+(zones&&price===null?(area==='unsure'?'요금 비교':'직접 입력'):(data.rooms[i][4]||'24시간')+' '+(data.rooms[i][5]?estimate(price):fmt(price))),String(i))))
 let target=guests<=30?25:guests<=50?40:guests<=100?65:guests<=150?85:guests<=200?110:140
 let recommended=data.rooms.findIndex(r=>r[1]>=target&&r[1]>0)
 if(hall==='incheon-sarang-hospital'){
  // Keep the same example as the Incheon calculator, independent of array order.
  const example=guests<=40?'특2호':guests<=56?'특1호':'101호'
  recommended=data.rooms.findIndex(r=>r[0]===example)
  label.textContent='빈소 예시 · 수용 인원은 시설에 확인해 주세요'
 }
 if(recommended<0&&!rentOnly&&!unknownSize){
  const largest=Math.max(...data.rooms.map(r=>Number(r[1])||0))
  recommended=data.rooms.findIndex(r=>r[1]===largest)
  label.textContent='큰 빈소 예시 · 수용 인원은 시설에 확인해 주세요'
 }
 if(recommended<0)recommended=0
 let choice=roomSelect.dataset.chosen??(rentOnly||unknownSize?'':String(recommended))
 if(choice!==''&&data.rooms[choice])roomIndex=Number(choice)
 select.value=roomIndex>=0?String(roomIndex):''
 select.addEventListener('change',()=>{
   roomSelect.dataset.chosen=select.value
   $('iro-facility').value=''
   $('iro-extra').value=''
   update()
 })
 roomSelect.append(label,select)
}else delete roomSelect.dataset.chosen
const selected=roomIndex>=0?data.rooms[roomIndex]:null
const room=zones&&selected?.[2]==null?null:selected
const areaPending=zones&&selected&&!room
if(zones){
 const pair=zones[roomIndex]
 const compare=pair?'하루 관내 '+fmt(pair[2])+' · 관외 '+(pair[3]===null?'확인 필요':fmt(pair[3]))+'. ':''
 $('iro-area-note').textContent=compare+data.areaHelp
 if(areaPending&&area!=='unsure')$('iro-more').open=true
}else $('iro-area-note').textContent=''
const manual=val('iro-facility')
const facilityAuto=!room?null:rentOnly?room[2]*2:Number.isFinite(data.storage)&&Number.isFinite(data.coffin)?room[2]*2+data.storage*2+data.coffin:null
const facility=manual??facilityAuto
const rent=$('iro-rent')
rent.hidden=!room||!rentOnly
rent.textContent=rent.hidden?'':(zones?areaName+' · ':'')+room[0]+' · '+(room[1]?room[1]+'평 · ':'')+(room[3]?(isGg?room[3]:room[3]+'석')+' · ':'')+(room[5]?'시간당 '+fmt(room[5])+' × 24 · ':'')+(room[4]||'24시간')+' '+(room[5]?estimate(room[2]):fmt(room[2]))+(room[4]==='1일'?' · 2일 예시 ':' · 48시간 예시 ')+estimate(room[2]*2)+(manual!==null?' (합계에는 직접 입력한 시설료만 반영)':'')+((hall==='seoul-013'&&room[0]==='203호')||(hall==='seoul-052'&&room[0]==='7호실')?' · 요금 재확인 필요':'')
$('iro-manual-label').textContent=noRoom?'안치·입관 등 시설 견적 직접 입력':directOnly?'장례식장 시설료 견적 직접 입력 (원)':rentOnly?'시설료 전체 견적 (입력하면 자동 계산한 빈소료를 대체합니다)':auto?'시설료 직접 입력 (빈소·안치·입관 자동 계산값 대체)':'시설료 견적 직접 입력 (원)'
let flower=noRoom?0:+$('iro-flower').value,food=(noRoom||!guests)?0:Math.max(guests,50)*30000,extra=val('iro-extra'),burial=val('iro-burial');
// 사용자 제공 장례식장별 청소·관리·폐기물 비용: 호실과 정산 단위에 따라 계산.
let selectedRoom=room?room[0]:'';
let feeItems=[],estimatedFee=false;
if(auto&&!noRoom&&!rentOnly){
 let eligible=(data.fees||[]).filter(f=>f.required!==false&&(!f.rooms||!f.rooms.length||f.rooms.includes(selectedRoom)));
 if(hall!=='incheon-sarang-hospital'&&!eligible.some(f=>f.category==='관리·청소비')){
   eligible.push({label:'관리·청소비(미확인 · 3일장 임시 추정)',amount:120000,period:'once',category:'관리·청소비',estimate:true});
 }
 feeItems=eligible.map(f=>({...f,total:f.amount*(f.period==='day'?2:1)}));
 estimatedFee=feeItems.some(f=>f.estimate||f.label.includes('임시 추정'));
}
let conditionalFees=auto&&!noRoom?(data.fees||[]).filter(f=>f.required===false&&(!f.rooms||!f.rooms.length||f.rooms.includes(selectedRoom))):[];
let feeTotal=feeItems.reduce((a,f)=>a+f.total,0);
let known=appliedPackage+food+flower+(facility??0) +feeTotal+(extra??0)+(burial??0);
let missing=hall==='incheon-sarang-hospital'||rentOnly||region.value==="gyeonggi"||(facility===null||estimatedFee||(!auto&&!noRoom))||burial===null;let name=region.value==='gyeonggi'&&hall==='other'?'경기 · 직접 입력':halls[hall]||'장례식장 미선택';$('iro-context').textContent=name+(zones?' · '+(area==='unsure'?'지역 요금 미선택':areaName):'')+(noRoom?' · 69 무빈소장':' · 예상 조문객 '+guests+'명');
$('iro-duration-note').hidden=noRoom||manual!==null||directOnly||hall==='other'||!!(zones&&!room);
$('iro-guest-package-note').hidden=noPackage;
$('iro-staff-guide').hidden=noPackage||noRoom||guests!==100;
$('iro-198-hint').hidden=noPackage||pkg!==1980000;
$('iro-hall-hint').textContent=noRoom?'무빈소 진행 가능 여부는 시설에 문의하세요. 안치·입관·관리비는 확인한 견적을 아래에서 직접 입력해 주세요.':directOnly?'이곳은 일일 요금 또는 적용 조건 확인이 필요합니다. 아래에서 받은 견적을 직접 입력해 주세요.':rentOnly?'빈소료만 2일 예시로 계산합니다. 안치·입관·관리비는 별도이며 확인한 금액만 기타 비용에 입력하세요.':auto?'시설 자료 기준 빈소 '+data.rooms.length+'개, 안치 '+(data.storage===null?'요금 확인 필요':fmt(data.storage)+'/24시간')+', 입관실 '+(data.coffin===null?'요금 확인 필요':fmt(data.coffin)+'/회')+'. 최신 요금 재확인 필요.':'시설별 요금 검증 전이므로 임의의 시설료를 넣지 않습니다.';if(unknownSize&&!room&&manual===null)$('iro-hall-hint').textContent='호실을 고르기 전에는 빈소·안치·입관 시설료를 합계에서 제외합니다.';if(auto&&!noRoom&&data.roomReview)$('iro-hall-hint').textContent+=' '+data.roomReview;if(noPackage)$('iro-hall-hint').textContent=data.notice;else if(isGg&&data.notice&&(!noRoom||directOnly))$('iro-hall-hint').textContent+=' '+data.notice;if(zones){
 const guide=manual!==null?'직접 입력한 시설료만 합계에 반영합니다.':area==='unsure'?'관내·관외를 선택하기 전에는 빈소료가 합계에서 빠집니다.':areaPending?'선택하신 빈소의 요금을 확인 중입니다. 시설 견적을 직접 입력해 주세요.':!room?'빈소를 선택하면 이틀 사용료를 계산합니다.':areaName+' 빈소료 이틀 기준입니다. 안치·입관·관리비는 별도입니다.'
 $('iro-hall-hint').textContent=guide
}
// Wrap existing labels without changing their content or using markup from inputs.
function keepFees(el){
 if(!el||el.hidden||!el.textContent)return
 const parts=el.textContent.split(/((?:24시간|1일|시간당|48시간 예시|2일 예시|1인) (?:약 )?[\d,]+원|안치실과 입관실 별도|장례식장 요금과 다를 수 있음|예상 계산 기준|선택한 상조서비스 상품 가격|직접 입력해 주세요\.|직접 입력할 수 있습니다\.|[\d,]+인분|예상 조문객 \d+명|상조비 제외|별도 확인이 필요합니다\.|\(기본 합산하지 않음\))/g)
 if(parts.length===1)return
 const frag=document.createDocumentFragment()
 parts.forEach((text,i)=>{
  if(i%2===0){frag.appendChild(document.createTextNode(text));return}
  const phrase=document.createElement('span')
  phrase.className='kr-unit'
  phrase.textContent=text
  frag.appendChild(phrase)
 })
 el.textContent=''
 el.appendChild(frag)
}
keepFees(rent)
keepFees($('iro-region-info'))
keepFees($('iro-hall-hint'))

let rows=noRoom?[
['69 무빈소장',fmt(pkg),'상조서비스 가격',false],
['안치·입관 등 시설료',facility===null?'확인 필요':estimate(facility),'장례식장 별도 견적을 직접 입력하세요.',facility===null],
['기타 장례식장 비용',extra===null?'미입력':estimate(extra),'시설 견적에 빠진 비용만 입력하세요.',false],
['화장·장지 비용',burial===null?'별도 · 확인 필요':estimate(burial),'이용 시설별 별도 비용',burial===null]
]:[
noPackage?['상조상품','이용 불가','상조비 제외 · 장례식장 자체 진행 요금은 별도로 확인하세요.',true]:['상조상품',fmt(pkg),'선택한 상조서비스 상품 가격',false],
[manual!==null?'시설료 직접 입력':zones&&area!=='unsure'?areaName+' 빈소 사용료':rentOnly?'빈소 사용료':'빈소·안치·입관 시설료',facility===null?'확인 필요':estimate(facility),manual!==null?'직접 입력한 금액으로 자동 계산값을 대체했습니다.':zones&&!room?$('iro-hall-hint').textContent:directOnly?'장례식장에 시설 견적을 확인해 주세요.':rentOnly?'빈소 2일 예시 · 안치실과 입관실 별도':auto?'빈소 48시간·안치 48시간·입관실 1회(확인된 항목만 합산)':'장례식장별 요금 확인 필요',facility===null],
['음식비',estimate(food),!guests?'조문객 없음 · 식사비 미반영':'1인 약 30,000원 × '+Math.max(guests,50)+'인분'+(guests<50?' (50인분 가정, 최소 주문량은 시설별 확인)':'')+' · 예상 계산 기준',false],
['제단 꽃 장식',flower?estimate(flower):'미선택','선택 예산이며 실제 장례식장 요금과 다를 수 있음',false],
hall==='incheon-sarang-hospital'?['관리비·염습료 등','별도 확인','염습료 1회 35만원은 적용 여부를 확인해 주세요. 염습료와 미확인 청소·관리비는 합계에서 제외합니다.',true]:['관리·청소·폐기물 등 시설별 추가비',auto&&!rentOnly?estimate(feeTotal):'확인 필요',rentOnly?'관리·청소비 등은 별도 확인이 필요합니다.':auto?(feeItems.map(f=>f.label+' '+estimate(f.total)).join(' · ')+(estimatedFee?' · 일부는 3일장 약 120,000원 임시 추정':'') ):'장례식장 선택 시 확인 가능한 항목을 계산합니다',!auto||rentOnly||estimatedFee],
['기타 비용 직접 입력',extra===null?'미입력':estimate(extra),conditionalFees.length?'조건부 비용(기본 미합산): '+conditionalFees.map(f=>f.label+' '+fmt(f.amount)).join(' · ')+' · 발생 시 직접 입력':'수시료·현장수습비 등 실제 발생 시 별도로 입력(기본 합산하지 않음)',false],
['화장·장지 비용',burial===null?'별도 · 확인 필요':estimate(burial),noPackage?'이용 시설별 별도 비용':'모든 상품에서 별도 비용',burial===null]
];$('iro-rows').textContent='';rows.forEach(([title,value,note,pending])=>{let row=document.createElement('div');row.className='iro-row';let l=document.createElement('span');l.textContent=title;let sm=document.createElement('small');sm.textContent=note;keepFees(sm);l.append(sm);let r=document.createElement('strong');r.textContent=value;if(pending)r.className='pending';row.append(l,r);$('iro-rows').append(row)});let totalEl=$('iro-known');if(totalEl._raf)cancelAnimationFrame(totalEl._raf);let old=Number(totalEl.dataset.amount||0),diff=known-old;totalEl.dataset.amount=String(known);if(region.value==='incheon'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.abs(diff)>0){if(totalEl._raf)cancelAnimationFrame(totalEl._raf);let start=performance.now();let tick=t=>{let p=Math.min(1,(t-start)/420);totalEl.textContent=estimate(Math.round(old+diff*(1-Math.pow(1-p,3))));if(p<1)totalEl._raf=requestAnimationFrame(tick)};totalEl._raf=requestAnimationFrame(tick)}else totalEl.textContent=estimate(known);root.dispatchEvent(new CustomEvent('seoro:cost-updated',{detail:{package:appliedPackage,noPackage,facility,food,flower,extra:(extra??0)+feeTotal,feeTotal,feeItems,estimatedFee,burial,total:known,noRoom,missing}}));const invalid=['iro-facility','iro-extra','iro-burial'].some(id=>$(id).getAttribute?.('aria-invalid')==='true')
$('iro-warning').textContent=invalid?'입력 오류가 있어 해당 금액을 제외했습니다. 0원부터 9,999,999,999원까지 정수로 입력해 주세요.':noPackage?'상조비는 포함하지 않습니다. 장례식장 자체 진행 비용을 확인하세요.':directOnly&&facility===null&&!noRoom?'시설료가 빠진 금액입니다. 장례식장 견적을 받으면 직접 입력해 주세요.':zones&&facility===null?'빈소료가 빠진 금액입니다. 지역 기준과 빈소를 선택하거나 시설 견적을 직접 입력해 주세요.':rentOnly&&!noRoom?'확인되지 않은 항목은 합계에서 제외합니다. 안치·입관·관리비와 화장·장지 비용을 확인하세요.':region.value==='gyeonggi'?'경기 시설료는 직접 입력한 경우에만 포함됩니다. 별도 비용을 확인하세요.':missing?'⚠ 일부 금액은 임시 추정이거나 미확인 상태입니다. 실제 시설 요금과 화장·장지 비용을 별도로 확인하세요.':'장례식장 공개자료와 시설별 관리비 기준의 예상금액입니다. 실제 청구금액은 이용 조건에 따라 달라집니다.'}const params=new URLSearchParams(location.search);
const chosenPackage=Number(params.get('package'))*10000;
for(const button of $('iro-packages').querySelectorAll('button')){
 if(Number(button.dataset.value)===chosenPackage)pkg=chosenPackage;
}
for(const button of $('iro-packages').querySelectorAll('button')){
 button.setAttribute('aria-pressed',String(Number(button.dataset.value)===pkg));
}
const q=params.get('hall')
setRegion(q==='gachon-gil-hospital'?'incheon':q==='gg-182'||Object.prototype.hasOwnProperty.call(gyeonggi,q)?'gyeonggi':Object.prototype.hasOwnProperty.call(seoul,q)?'seoul':Object.prototype.hasOwnProperty.call(local,q)||q==='other'?'incheon':params.get('region'),q)
if(q==='gachon-gil-hospital'){
 $('iro-region-info').textContent='가천대 길병원장례식장 · 운영 중단 안내가 있어 비용 계산에서 제외했습니다. 방문 전 운영 여부를 확인해 주세요.'
}
if(q==='gg-182'){
 $('iro-region-info').textContent='국립암센터에서는 현재 장례식장을 운영하지 않습니다. 다른 장례식장을 선택해 주세요.'
 venue.addEventListener('change',()=>{if(region.value==='gyeonggi')$('iro-region-info').textContent='경기 184곳 · 호실별 사용료를 확인해 주세요.'},{once:true})
}
})();