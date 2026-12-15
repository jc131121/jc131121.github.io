(()=>{'use strict';const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const guide=$('#v17-guide');if(guide){const items=[['01','임종 직후','사망진단서 또는 시체검안서 발급 절차를 확인하고, 고인 이송과 안치를 준비합니다.','../guide/first-steps/index.html'],['02','장례식장 선택','가족과 조문객 규모를 고려해 빈소·위치·시설 사용료를 비교합니다.','../guide/funeral-hall-choice/index.html'],['03','입관 및 장례 진행','장례지도사와 입관 일정, 가족 준비사항을 확인합니다.','../guide/funeral-timeline/index.html'],['04','발인과 화장','발인시간과 화장 예약시간, 이동 동선을 함께 확인합니다.','../guide/cremation/index.html'],['05','장지 및 이후 절차','봉안·자연장·매장 등 선택과 관련 비용을 확인합니다.','../guide/burial/index.html']];let i=0;const panel=$('.v17-panel',guide),bar=$('.v17-progress span',guide),status=$$('.v17-actions [aria-live]',guide).slice(-1)[0];function draw(){const a=items[i];panel.innerHTML='<div class="v17-number">STEP '+a[0]+' / 05</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p><a class="more" href="'+a[3]+'">자세히 보기 →</a>';bar.style.width=((i+1)/items.length*100)+'%';if(status)status.textContent=(i+1)+' / '+items.length;$$('[data-step]',guide).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}$$('[data-step]',guide).forEach((b,j)=>b.addEventListener('click',()=>{i=j;draw()}));$('[data-guide-prev]',guide).addEventListener('click',()=>{i=(i+items.length-1)%items.length;draw()});$('[data-guide-next]',guide).addEventListener('click',()=>{i=(i+1)%items.length;draw()});draw();}
const promises=$('#v17-promises');if(promises){$$('.v17-promise',promises).forEach((b,i)=>{b.addEventListener('click',()=>{$$('.v17-promise',promises).forEach((x,j)=>{const on=i===j&&x.getAttribute('aria-expanded')!=='true';x.setAttribute('aria-expanded',String(on));$('small',x).hidden=!on;});});$('small',b).hidden=i!==0;b.setAttribute('aria-expanded',String(i===0));});}
const lens=$('#v17-lens');if(lens){const texts=[['상조서비스 비용','상품에 포함된 인력·차량·물품 등 서비스 금액입니다. 장례식장 시설료와 음식비, 화장·장지 비용은 별도입니다.'],['장례식장 비용','빈소·안치·입관·음식·관리비 등 시설에서 발생하는 비용입니다. 상품 포함 여부를 확인해 중복 계산하지 않습니다.'],['화장·장지 비용','화장장 이용료와 봉안·자연장·매장 등 장지 비용은 조건과 선택에 따라 달라집니다.']];const out=$('.v17-lens-result',lens);$$('button',lens).forEach((b,i)=>b.addEventListener('click',()=>{$$('button',lens).forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));out.innerHTML='<strong>'+texts[i][0]+'</strong><p>'+texts[i][1]+'</p>';out.style.animation='none';void out.offsetWidth;out.style.animation='';}));}
const tabs = $$('#v17-products [role=tab]');
function selectTab(current) {
  tabs.forEach(tab => {
    const active = tab === current;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const offsets = {ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i};
    if (!(event.key in offsets)) return;
    event.preventDefault();
    const next = tabs[(i + offsets[event.key] + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });
});
const search=$('#v17-hall-search');if(search){const input=$('input',search),out=$('.v17-results',search),count=$('[aria-live]',search),buttons=$$('.v19-region',search);let region='전체',timer;function draw(){const q=input.value.trim().replace(/\s+/g,'').toLowerCase();const a=$$('a[data-name]',out);let n=0;a.forEach(x=>{const show=(region==='전체'||x.dataset.region===region)&&(x.dataset.name+' '+x.dataset.region).toLowerCase().replace(/\s+/g,'').includes(q);x.hidden=!show;if(show)n++;});count.textContent=n+'개 장례식장 검색 결과';}buttons.forEach(b=>b.addEventListener('click',()=>{region=b.dataset.region;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()}));input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(draw,90)});draw();}
})();