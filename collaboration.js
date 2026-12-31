(function(){'use strict';
const form=document.getElementById('intakeForm');if(!form)return;
const mode=document.body.dataset.intake, btn=document.getElementById('intakeSubmit'), feedback=document.getElementById('intakeFeedback');
const menu=document.querySelector('.menu-btn'),nav=document.querySelector('.nav-links');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav?.classList.toggle('open',open)});
let requestId=crypto.randomUUID?.()||('req-'+Date.now()+'-'+Math.random().toString(36).slice(2));
function summary(){document.querySelectorAll('[data-summary]').forEach(el=>el.textContent=form.elements[el.dataset.summary]?.value||'—')}
form.addEventListener('input',summary);form.addEventListener('change',summary);summary();
function message(text,success=false){feedback.textContent=text;feedback.hidden=false;feedback.classList.toggle('success',success);feedback.scrollIntoView({behavior:'smooth',block:'nearest'})}
form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity()||btn.disabled)return;
const data=Object.fromEntries(new FormData(form));data.action='intake';data.kind=mode;data.requestId=requestId;
btn.disabled=true;const old=btn.textContent;btn.textContent='Mengirim pengajuan…';feedback.hidden=true;const started=performance.now();
try{const url=window.VH_CONFIG?.apiUrl;if(!url)throw new Error('Layanan pengajuan belum tersedia.');
const response=await fetch(url,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',redirect:'follow'});
const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||'Pengajuan belum dapat diproses.');
message('Pengajuan diterima dan tersimpan. Nomor referensi: '+result.reference+'. Simpan nomor ini sebagai bukti pengajuan.',true);
form.reset();summary();requestId=crypto.randomUUID?.()||('req-'+Date.now()+'-'+Math.random().toString(36).slice(2));window.VH_SPEED?.api('intake',performance.now()-started,'network');
}catch(err){message('Pengajuan belum terkonfirmasi. Coba kembali; data form tetap tersedia. '+(err instanceof TypeError?'Periksa koneksi internet.':err.message));window.VH_SPEED?.api('intake',performance.now()-started,'error')}
finally{btn.disabled=false;btn.textContent=old}});
window.VH_SPEED?.ready('Form pengajuan siap');
})();
