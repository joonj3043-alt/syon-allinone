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
const phone=f.querySelector('input[name="phone"]');
if(phone)phone.addEventListener('input',()=>{const pos=phone.selectionStart??phone.value.length;const count=phone.value.slice(0,pos).replace(/\D/g,'').length;const d=phone.value.replace(/\D/g,'').slice(0,11);const formatted=[d.slice(0,3),d.slice(3,7),d.slice(7)].filter(Boolean).join('-');phone.value=formatted;let cursor=0,seen=0;while(cursor<formatted.length&&seen<count){if(/\d/.test(formatted[cursor]))seen++;cursor++;}phone.setSelectionRange(cursor,cursor);});
const customerName=f.querySelector('input[name="name"]');if(customerName)customerName.addEventListener('blur',()=>{customerName.value=customerName.value.trim().replace(/\s+/g,' ');});
const state=f.querySelector('#form-state'), btn=f.querySelector('button[type="submit"]');
const prior=btn.textContent;
const ready=()=>{if(!btn.dataset.busy)btn.disabled=false;};
window.syonTurnstileReady=ready;
window.syonTurnstileExpired=()=>{btn.disabled=true;state.textContent='보안 인증을 다시 진행해 주세요.';};
window.syonTurnstileError=()=>{btn.disabled=true;state.textContent='보안 인증을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';};
f.addEventListener('submit',async e=>{
 e.preventDefault(); if(btn.disabled||btn.dataset.busy)return;
 state.textContent=''; if(!f.reportValidity())return;
 const data=new FormData(f), digits=String(data.get('phone')||'').replace(/\D/g,'');
 if(String(data.get('name')||'').trim()!=='테스트 고객'||digits!=='01000000001'||['notes','area','model'].some(k=>String(data.get(k)||'').trim())){state.textContent='연동 테스트 중입니다. 이름은 테스트 고객, 연락처는 010-0000-0001, 자유 입력란은 비워 주세요.';return;}
 if(data.get('bot-field')||data.get('privacy_consent')!=='동의')return;
 if(location.origin!=='https://syonallinone.com'){state.textContent='공식 HTTPS 홈페이지에서만 테스트할 수 있습니다.';return;}
 const token=String(data.get('cf-turnstile-response')||'');
 if(!token){state.textContent='보안 인증을 완료해 주세요.';return;}
 const type=data.get('service_type'), item=data.get('join_type')||data.get('service');
 const memo=[['희망 통신사',data.get('carrier')],['희망 기종',data.get('model')],['설치 지역',data.get('area')],['문의 내용',data.get('notes')]].filter(([,v])=>String(v||'').trim()).map(([k,v])=>`${k}: ${String(v).trim()}`).join(' / ');
 btn.dataset.busy='1';btn.disabled=true;btn.textContent='전송 중…';
 try{
  const r=await fetch('https://xkbtncgeukvdxrrzdzyb.supabase.co/functions/v1/submit-consult',{method:'POST',headers:{apikey:'sb_publishable_tsrxvbNV2HYO3ln2fQ8b7A_M6fAmVhe','Content-Type':'application/json'},body:JSON.stringify({name:'테스트 고객',phone:digits,type,item,memo,consent:true,token}),signal:AbortSignal.timeout(20000)});
  const result=await r.json().catch(()=>null);
  if(!r.ok||result?.success!==true||result?.mode==='test'){
   const reason=r.status===401?'서버 JWT 인증 설정 확인 필요':r.status===403?'서버 보안 인증 실패':r.status===400?'입력 정보 또는 중복 접수 확인':r.status>=500?'서버 저장 설정 확인 필요':'응답 형식 확인 필요';
   const error=new Error(`테스트 접수 실패 (${r.status}: ${reason}).`);error.safe=true;throw error;
  } location.href='/thanks/';
 }catch(err){state.textContent=(err?.safe?err.message:'테스트 접수 실패 (네트워크 또는 응답 시간 초과).')+' 보안 인증을 다시 진행해 주세요.';delete btn.dataset.busy;btn.textContent=prior;btn.disabled=true;window.turnstile?.reset();}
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
