(()=>{ 'use strict';
const form=document.querySelector('#rental-selection');if(!form)return;
const industry=document.querySelector('#rental-industry'), checks=[...form.querySelectorAll('input[name="product"]')], count=document.querySelector('#rental-count'), feedback=document.querySelector('#rental-feedback');
const selected=()=>checks.filter(c=>c.checked).map(c=>c.value);
const refresh=()=>{count.textContent=selected().length+'개 상품 선택';feedback.textContent='';};
const go=()=>{refresh();document.querySelector('#rental-consult').scrollIntoView({block:'start'});};
checks.forEach(c=>c.addEventListener('change',refresh));industry.addEventListener('change',refresh);
document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>{checks.find(c=>c.value===b.dataset.product).checked=true;go();}));
document.querySelectorAll('[data-industry]').forEach(b=>b.addEventListener('click',()=>{industry.value=b.dataset.industry;const recommended=b.dataset.items.split('|');checks.forEach(c=>{if(recommended.includes(c.value))c.checked=true;});go();}));
function message(){const items=selected();if(!items.length){feedback.textContent='문의 상품을 한 개 이상 선택해 주세요.';return null;}return '[우리통신마트 렌탈 상담]\n업종: '+(industry.value||'개인 / 미선택')+'\n문의 상품: '+items.join(', ')+'\n상담 요청드립니다.';}
form.addEventListener('submit',e=>{e.preventDefault();const msg=message();if(!msg)return;const target=(window.SION_CONFIG?.smsPhoneNumber||'01049685078').replace(/[^0-9+]/g,'');const sep=/iPad|iPhone|iPod/i.test(navigator.userAgent)?'&':'?';feedback.textContent='문자 앱에서 내용을 확인한 후 직접 전송해 주세요.';location.href='sms:'+target+sep+'body='+encodeURIComponent(msg);});
document.querySelector('#rental-copy').addEventListener('click',async()=>{const msg=message();if(!msg)return;try{await navigator.clipboard.writeText(msg);feedback.textContent='문의 내용을 복사했습니다.';}catch{const field=document.createElement('textarea');field.value=msg;field.readOnly=true;feedback.replaceChildren(field);field.select();}});
})();
