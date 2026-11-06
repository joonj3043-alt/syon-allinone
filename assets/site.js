(()=>{'use strict';
const kakaoUrl=(window.SION_CONFIG?.kakaoChatUrl||'').trim();
let dialog;
function showKakao(){if(kakaoUrl&&/^https:\/\/pf\.kakao\.com\//.test(kakaoUrl)){window.open(kakaoUrl,'_blank','noopener,noreferrer');return;}
if(!dialog){dialog=document.createElement('dialog');dialog.className='kakao-dialog';dialog.innerHTML='<div class="kakao-dialog-inner"><h2>카카오톡 상담 연결 준비 중</h2><p>관리자가 카카오톡 채널 주소를 등록하면 이 버튼에서 바로 상담할 수 있어요.</p><button class="pill" type="button" data-close-kakao>닫기</button></div>';document.body.append(dialog);dialog.querySelector('[data-close-kakao]').addEventListener('click',()=>dialog.close());}
dialog.showModal();}
document.querySelectorAll('.kakao-trigger').forEach(el=>el.addEventListener('click',showKakao));
const smsPhone=(window.SION_CONFIG?.smsPhoneNumber||'').replace(/[^0-9+]/g,'');
let smsDialog;
function showSms(){if(smsPhone){window.location.href='sms:'+smsPhone;return;}
if(!smsDialog){smsDialog=document.createElement('dialog');smsDialog.className='kakao-dialog';smsDialog.innerHTML='<div class="kakao-dialog-inner"><h2>문자 문의 연결 준비 중</h2><p>문자 상담번호가 등록되면 여기서 문자 앱을 열 수 있어요.</p><button class="pill" type="button">닫기</button></div>';document.body.append(smsDialog);smsDialog.querySelector('button').addEventListener('click',()=>smsDialog.close());}smsDialog.showModal();}
document.querySelectorAll('.sms-trigger').forEach(el=>el.addEventListener('click',showSms));

const f=document.querySelector('#application-form')||document.querySelector('#consult-form');if(!f)return;
const category=document.querySelector('#category');if(category)document.querySelectorAll('[data-category]').forEach(el=>el.addEventListener('click',()=>{category.value=el.dataset.category}));
const phone=f.querySelector('input[name="phone"]');if(phone)phone.addEventListener('input',()=>{let d=phone.value.replace(/\D/g,'').slice(0,11);phone.value=d.length>7?d.replace(/^(\d{3})(\d{3,4})(\d{4})$/,'$1-$2-$3'):d;});
f.addEventListener('submit',async e=>{e.preventDefault();const state=f.querySelector('#form-state');const btn=f.querySelector('button[type="submit"]');const prior=btn.textContent;state.textContent='';if(!f.reportValidity())return;
const digits=phone.value.replace(/\D/g,'');if(!/^01[016789]\d{7,8}$/.test(digits)){state.textContent='연락처를 정확히 입력해 주세요.';phone.focus();return;}
if(location.protocol==='file:'){state.textContent='미리보기에서는 실제 접수가 되지 않습니다. Netlify에 배포하고 접수 기능을 검증한 후 사용해 주세요.';return;}
btn.disabled=true;btn.textContent='전송 중…';try{const data=new FormData(f);data.set('phone',digits);const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});if(!r.ok)throw new Error('HTTP '+r.status);location.href='./thanks.html';}catch(err){state.textContent='접수에 실패했습니다. 잠시 후 다시 시도해 주세요.';btn.disabled=false;btn.textContent=prior;}
});})();

// 메인 맞춤형 상담: 사용자가 확인하고 전송하는 문자 앱 연결
(()=>{
 const form=document.getElementById('sms-consult-form'); if(!form)return;
 const tel=form.querySelector('input[name="phone"]');
 tel.addEventListener('input',()=>{const d=tel.value.replace(/\D/g,'').slice(0,11);tel.value=d.length===11?d.replace(/^(\d{3})(\d{4})(\d{4})$/,'$1-$2-$3'):d.length===10?d.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1-$2-$3'):d;});
 form.addEventListener('submit',e=>{
  e.preventDefault(); const state=document.getElementById('form-state'); state.textContent='';
  if(!form.reportValidity())return;
  const digits=tel.value.replace(/\D/g,'');
  if(!/^01[016789]\d{7,8}$/.test(digits)){state.textContent='휴대폰 번호를 확인해 주세요.';tel.focus();return;}
  const target=(window.SION_CONFIG?.smsPhoneNumber||'').replace(/[^0-9+]/g,'');
  if(!target){state.textContent='문자 상담번호가 아직 등록되지 않았습니다. 오른쪽 아래 카카오톡 상담을 이용해 주세요.';return;}
  const item=form.elements.category.value;const customer=form.elements.name.value.trim();
  const message=`[시온올인원 맞춤형 상담]\n문의 상품: ${item}\n이름: ${customer}\n연락처: ${tel.value}\n\n상담 요청드립니다.`;
  const sep=/iPad|iPhone|iPod/i.test(navigator.userAgent)?'&':'?';
  window.location.href=`sms:${target}${sep}body=${encodeURIComponent(message)}`;
  state.textContent='문자 앱이 열리면 내용을 확인한 후 전송해 주세요. 문자가 자동 발송되지는 않습니다.';
 });
})();
