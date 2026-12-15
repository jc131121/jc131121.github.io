
(()=>{const modal=document.querySelector('#consult-modal');if(!modal)return;const steps=[{q:'현재 어떤 상황이신가요?',options:['미리 장례를 준비하고 있어요','임종이 가까운 상황이에요','지금 장례를 준비해야 해요']},{q:'어떤 정보가 가장 궁금하신가요?',options:['장례비용과 추가비용','상조상품 비교','인천 장례식장','장례 절차와 준비','상담 방법']},{q:'어떤 장례를 생각하고 계신가요?',options:['69 무빈소장','서로 99 가족장','이음 198 일반장','350 프리미엄장','아직 결정하지 못했어요']}];const destinations=['/cost/','/products/','/funeral-halls/incheon/','/guide/','/consult/'];let step=0,answers=[null,null,null],previousFocus;const $=s=>modal.querySelector(s);const prefix=document.body.dataset.root||'./';function render(){let finished=step===steps.length;$('#wizard-progress').textContent=finished?'안내 결과':`${step+1} / ${steps.length}`;$('#wizard-choices').innerHTML='';$('#wizard-result').classList.toggle('hide',!finished);$('#wizard-choices').classList.toggle('hide',finished);$('#wizard-prev').disabled=step===0;$('#wizard-next').textContent=finished?'다시 시작':'다음';if(finished){$('#wizard-title').textContent='관련정보 상담하기';const path=destinations[answers[1]??0];const context=document.body.dataset.consultContext||'';$('#wizard-result').replaceChildren();const para=document.createElement('p');para.textContent=(context?context+' 관련 상담입니다. ':'')+'선택한 장례 상황을 확인하고 상담 방법을 선택하세요. 개인정보는 자동 수집하지 않습니다.';const link=document.createElement('a');link.className='btn sun';link.href=prefix+path.slice(1)+'index.html';link.textContent='관련 정보 확인하기 →';
const cfg=window.SEORO_CONTACT||{},phone=String(cfg.phone||'').replace(/[^0-9+]/g,''),kakao=String(cfg.kakaoChannelUrl||'').trim();
const chosen=steps.map((st,i)=>st.options[answers[i]]||'선택 안 함');
const summary=(context?context+' '+String.fromCharCode(10):'')+'[서로이음상조 상담 요청]\n장례 상황: '+chosen[0]+'\n궁금한 내용: '+chosen[1]+'\n희망 장례: '+chosen[2]+'\n상담을 요청합니다.';
const help=document.createElement('p');help.className='contact-help';help.textContent='선택한 상담 내용을 확인했습니다. 원하시는 방법으로 상담을 요청하세요.';
const actions=document.createElement('div');actions.className='consult-contact-actions';
const kakaoBtn=document.createElement('a');kakaoBtn.className='btn sun';kakaoBtn.textContent='💬 카카오톡으로 상담하기';
if(kakao.startsWith('https://pf.kakao.com/')){kakaoBtn.href=kakao;kakaoBtn.target='_blank';kakaoBtn.rel='noopener noreferrer'}else{kakaoBtn.href='#';kakaoBtn.setAttribute('aria-disabled','true');kakaoBtn.classList.add('contact-pending');kakaoBtn.title='카카오톡 채널 개설 후 연결됩니다';kakaoBtn.addEventListener('click',e=>e.preventDefault())}
const callBtn=document.createElement('a');callBtn.className='btn';callBtn.textContent='📞 전화로 상담하기';
if(phone){callBtn.href='tel:'+phone}else{callBtn.href='#';callBtn.setAttribute('aria-disabled','true');callBtn.classList.add('contact-pending');callBtn.title='전용 상담번호 확인 후 이용할 수 있습니다';callBtn.addEventListener('click',e=>e.preventDefault())}
const smsBtn=document.createElement('a');smsBtn.className='btn';smsBtn.textContent='✉️ 문자로 상담하기';
if(cfg.smsPhone){smsBtn.href='sms:'+cfg.smsPhone+'?body='+encodeURIComponent(summary);smsBtn.title='문자 앱에서 고객이 직접 전송합니다'}else{smsBtn.href='#';smsBtn.setAttribute('aria-disabled','true');smsBtn.classList.add('contact-pending');smsBtn.title='전용 상담번호 확인 후 이용할 수 있습니다';smsBtn.addEventListener('click',e=>e.preventDefault())}
if(!kakao)kakaoBtn.textContent='카카오톡 상담 준비 중';
if(!cfg.smsPhone)smsBtn.textContent='문자 상담 준비 중';
callBtn.textContent='전화 상담 1666-2728';
actions.append(callBtn,kakaoBtn,smsBtn);
const detail=document.createElement('details');detail.className='consult-summary';const heading=document.createElement('summary');heading.textContent='내가 선택한 상담 내용';const pre=document.createElement('p');pre.textContent=summary;detail.append(heading,pre);
const note=document.createElement('p');note.className='contact-help';note.textContent='24시간 전화 상담이 가능합니다. 선택한 사항은 자동 전송되지 않으므로 통화할 때 말씀해 주세요.';
link.className='btn subtle';link.textContent='관련 정보 직접 보기 →';$('#wizard-result').append(help,detail,actions,note,link);
return}$('#wizard-title').textContent=steps[step].q;steps[step].options.forEach((label,i)=>{let b=document.createElement('button');b.type='button';b.className='choice';b.textContent=label;b.setAttribute('aria-pressed',String(answers[step]===i));b.addEventListener('click',()=>{answers[step]=i;render()});$('#wizard-choices').appendChild(b)})}function open(){previousFocus=document.activeElement;modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';step=0;answers=[null,null,null];render();$('#wizard-close').focus()}function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';previousFocus?.focus()}document.querySelectorAll('[data-consult-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();open()}));$('#wizard-close').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(!modal.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='Tab'){let list=[...modal.querySelectorAll('button:not([disabled]),a[href]')].filter(el=>el.offsetParent!==null);if(!list.length)return;let first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});$('#wizard-prev').addEventListener('click',()=>{if(step){step--;render()}});$('#wizard-next').addEventListener('click',()=>{if(step===steps.length){step=0;answers=[null,null,null];render();return}if(answers[step]===null){$('#wizard-choices button')?.focus();return}step++;render()});
const guest=document.getElementById('guests');if(guest){
 const hall=document.getElementById('hall'),pkg=document.getElementById('package'),out=document.getElementById('simple-result');
 const ids=['meal','flowers','hall-fee','other-hall-fee','burial-fee'];
 const names={'incheon-medical-center':'인천의료원장례식장','incheon-family-park':'인천가족공원장례식장','cheonggiwa-gyeyang':'청기와장례식장 계양점','geumgang':'금강장례식장','other':'다른 장례식장'};
 const money=n=>Math.round(n).toLocaleString('ko-KR')+'원';
 const read=id=>{const v=document.getElementById(id).value;return v===''?null:Math.max(0,Number(v)||0)};
 function update(){
  const g=Number(guest.value),p=Number(pkg.value),noRoom=p===690000;
  const food=noRoom?0:Math.max(g,50)*30000;
  const flowers=noRoom?0:Number(document.getElementById('flowers').value);
  const facility=read('hall-fee'),other=read('other-hall-fee'),burial=read('burial-fee');
  const known=p+food+flowers+(facility??0)+(other??0)+(burial??0);
  const missing=[facility,other,burial].some(v=>v===null);
  const row=(label,value,note,unknown)=>'<div class="simple-cost-row"><span>'+label+'<small>'+note+'</small></span><strong'+(unknown?' class="unknown"':'')+'>'+value+'</strong></div>';
  const facilityText=facility===null?'확인 필요':money(facility+(other??0));
  const hallName=names[hall.value]||'장례식장 미선택';
  out.innerHTML='<section class="simple-results"><h2>현재 확인할 수 있는 비용</h2><p class="simple-disclaimer">'+hallName+' · '+g+'명 기준</p>'+row('상조상품',money(p),'선택한 상품의 서비스 비용',false)+row('음식비',noRoom?'해당 없음':money(food),noRoom?'무빈소 상품 선택':'조문객 수에 따른 참고 계산',false)+row('장례식장 시설료',facilityText,'빈소·안치실·입관실 등 / 실제 요금 확인 필요',facility===null)+row('화장·장지 비용',burial===null?'확인 필요':money(burial),'이용 시설과 장지에 따라 다름',burial===null)+'<div class="simple-known"><div>현재 계산에 반영된 금액</div><strong>'+money(known)+'</strong><p>'+(missing?'⚠ 아직 확인되지 않은 비용이 있습니다. 전체 장례비용이 아닙니다.':'입력한 조건에 따른 참고 금액이며 실제 청구액은 다를 수 있습니다.')+'</p></div><p class="simple-disclaimer">음식비는 1인당 가정 금액을 적용한 단순 추정입니다. 실제 주문 수량과 청구 방식에 따라 달라집니다.'+(flowers?' 선택한 제단 꽃 장식 '+money(flowers)+'을 반영했습니다.':'')+'</p></section>';
 }
 const params=new URLSearchParams(location.search),selected=params.get('hall');if(selected&&[...hall.options].some(o=>o.value===selected))hall.value=selected;
 [hall,guest,pkg,...ids.map(id=>document.getElementById(id))].forEach(el=>el.addEventListener('input',update));update();
}
})();

document.querySelectorAll('.menu-toggle').forEach(button=>{
  const menu=document.getElementById('mobile-menu');
  if(!menu)return;
  button.addEventListener('click',()=>{
    const expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.setAttribute('aria-label',expanded?'전체 메뉴 열기':'전체 메뉴 닫기');
    menu.hidden=expanded;
  });
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.hidden=true;button.setAttribute('aria-expanded','false')}));
});


/* 확정된 번호가 설정되면 전체 페이지의 전화 문의 버튼 활성화 */
document.addEventListener('DOMContentLoaded',()=>{
 const cfg=window.SEORO_CONTACT||{}, phone=String(cfg.phone||'').replace(/[^0-9+]/g,'');
 if(!phone)return;
 document.querySelectorAll('[data-phone-pending]').forEach(a=>{
  a.href='tel:'+phone;a.removeAttribute('data-phone-pending');
  a.title='전화 상담 연결';
 });
});
