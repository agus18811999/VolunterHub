/**
 * VolunteerHub v3 — Google Apps Script Web App (public demo catalogue only)
 * The Google Sheet stays private. Only explicitly whitelisted DEMO records are returned.
 * Deploy as a Web app, execute as owner, access Anyone if permitted; copy URL ending /exec.
 * Checkout/payment remains disabled. CSR and partner submissions are write-only to private tabs.
 */
const VH_DB_ID = '1c7QO9vSnqv--uEf4wVpN43rhOXyn-Kk-Ve8Z49hst6g';
const VH_VERSION = '3.6.0';
const VH_TTL = 300;
const VH_FIELDS = ['id','title','category','location','region','mode','duration','price','featured','status','organizer','schedule','description','objective','activities','requirements','inclusions','exclusions','safety','photo1','photo2','demo'];
const VH_CAT_FIELDS = ['id','name','label','icon','bg','ink','activities','description','count'];
const VH_SUMMARY = ['id','title','category','location','region','mode','duration','price','featured','status','photo1','photo2','demo'];
function vhDb_(){return SpreadsheetApp.openById(VH_DB_ID);}
function vhBool_(v){return v===true||String(v).toLowerCase()==='true'||v===1;}
function vhRow_(r,fields){const o={};fields.forEach((k,i)=>o[k]=r[i]);return o;}
function vhProgram_(r){const p=vhRow_(r,VH_FIELDS);p.id=String(p.id);p.category=String(p.category);p.duration=Number(p.duration);p.price=Number(p.price);p.featured=vhBool_(p.featured);p.demo=vhBool_(p.demo);return p;}
function vhAllowed_(p){return /^VH-[0-9]{4}$/.test(p.id)&&/^cat-(?:[1-9]|1[0-9]|20)$/.test(p.category)&&p.demo===true&&p.status==='DEMO'&&[1,2,3,4,7].includes(p.duration)&&Number.isFinite(p.price)&&p.price>=0;}
function vhPick_(p){const o={};VH_SUMMARY.forEach(k=>o[k]=p[k]);return o;}
function vhCache_(){return CacheService.getScriptCache();}
function vhKeys_(){return Array.from({length:10},(_,i)=>'vh3b:index:'+i);}
function vhReadIndex_(){
 const cache=vhCache_(),keys=vhKeys_(),cached=cache.getAll(keys);
 if(keys.every(k=>cached[k])){try{return keys.reduce((a,k)=>a.concat(JSON.parse(cached[k])),[]);}catch(_){}}
 const sh=vhDb_().getSheetByName('Programs');if(!sh)throw new Error('Programs sheet missing');
 const n=sh.getLastRow()-1;if(n<1)return [];if(n>5000)throw new Error('Catalogue limit exceeded');
 const raw=sh.getRange(2,1,n,VH_FIELDS.length).getValues(),index=raw.map(vhProgram_).filter(vhAllowed_).map(vhPick_);
 const slices={};const size=Math.ceil(index.length/keys.length)||1;keys.forEach((k,i)=>slices[k]=JSON.stringify(index.slice(i*size,(i+1)*size)));try{cache.putAll(slices,VH_TTL)}catch(_){}
 return index;
}
function vhMeta_(){
 const cache=vhCache_(),v=cache.get('vh3b:meta');if(v){try{return JSON.parse(v)}catch(_){}}
 const sh=vhDb_().getSheetByName('Categories');if(!sh)throw new Error('Categories sheet missing');
 const n=sh.getLastRow()-1,rows=n>0?sh.getRange(2,1,n,VH_CAT_FIELDS.length).getValues():[];
 const index=vhReadIndex_();const cats=rows.map(r=>vhRow_(r,VH_CAT_FIELDS)).filter(c=>/^cat-(?:[1-9]|1[0-9]|20)$/.test(String(c.id))).map(c=>({...c,activities:String(c.activities).split(' | '),count:index.filter(p=>p.category===String(c.id)).length}));
 const meta={name:'VolunteerHub',version:VH_VERSION,demo:true,source:'google-apps-script',categories:cats,locations:[...new Set(index.map(p=>p.location))],featured:index.filter(p=>p.featured).map(p=>p.id),total:index.length};
 try{cache.put('vh3b:meta',JSON.stringify(meta),VH_TTL)}catch(_){}
 return meta;
}
function vhDetail_(id){if(!/^VH-[0-9]{4}$/.test(String(id)))return null;const key='vh3b:detail:'+id,v=vhCache_().get(key);if(v){try{return JSON.parse(v)}catch(_){}}
 const sh=vhDb_().getSheetByName('Programs'),n=sh.getLastRow()-1;if(n<1)return null;
 const cell=sh.getRange(2,1,n,1).createTextFinder(String(id)).matchEntireCell(true).findNext();if(!cell)return null;
 const p=vhProgram_(sh.getRange(cell.getRow(),1,1,VH_FIELDS.length).getValues()[0]);if(!vhAllowed_(p))return null;
 try{vhCache_().put(key,JSON.stringify(p),VH_TTL)}catch(_){}return p;
}
function vhFilter_(p){
 const text=String(p.q||'').slice(0,160).toLowerCase().trim(),cat=String(p.category||''),loc=String(p.location||''),mode=String(p.mode||''),reg=String(p.region||''),dur=String(p.duration||''),cost=String(p.cost||'');
 const budget=p.budget!==undefined&&p.budget!==''?Math.max(0,Number(p.budget)):Infinity;
 const saved=String(p.saved||'').split(',').filter(x=>/^VH-[0-9]{4}$/.test(x)).slice(0,1000);
 const onlySaved=String(p.onlySaved)==='1',featured=String(p.featured)==='1';
 let r=vhReadIndex_().filter(x=>(!text||[x.title,x.location,x.category,x.mode].join(' ').toLowerCase().includes(text))&&(!cat||x.category===cat)&&(!loc||x.location===loc)&&(!mode||x.mode===mode)&&(!reg||x.region===reg)&&(!dur||x.duration===Number(dur))&&(!cost||cost==='free'&&x.price===0||cost==='under'&&x.price>0&&x.price<500000||cost==='over'&&x.price>=500000)&&x.price<=budget&&(!featured||x.featured)&&(!onlySaved||saved.includes(x.id)));
 const order=String(p.sort||'default');if(order==='low')r.sort((a,b)=>a.price-b.price);else if(order==='high')r.sort((a,b)=>b.price-a.price);else if(order==='az')r.sort((a,b)=>a.title.localeCompare(b.title));else if(order==='new')r.sort((a,b)=>b.id.localeCompare(a.id));else if(!cat)r.sort((a,b)=>(Number(a.id.slice(3))-1)%50-(Number(b.id.slice(3))-1)%50||a.id.localeCompare(b.id));
 const size=Math.max(1,Math.min(50,Number(p.size)||25)),pages=Math.max(1,Math.ceil(r.length/size)),page=Math.max(1,Math.min(pages,Number(p.page)||1));
 return {items:r.slice((page-1)*size,page*size),total:r.length,page,pages};
}
function doGet(e){const p=e&&e.parameter||{},action=String(p.action||'health');let result;
 try{switch(action){case'health':result={ok:true,version:VH_VERSION,source:'google-apps-script',demo:true};break;case'meta':result={ok:true,data:vhMeta_()};break;case'list':result={ok:true,data:vhFilter_(p)};break;case'featured':result={ok:true,data:vhReadIndex_().filter(x=>x.featured).slice(0,20)};break;case'detail':const x=vhDetail_(String(p.id||''));result=x?{ok:true,data:x}:{ok:false,error:'Program tidak ditemukan'};break;default:result={ok:false,error:'Action tidak tersedia'};}}
 catch(err){console.error(err);result={ok:false,error:'API belum dapat memproses permintaan. Coba lagi.'};}
 return vhResponse_(result,p.callback);
}
function vhResponse_(data,callback){const json=JSON.stringify(data).replace(/</g,'\\u003c');if(callback&&/^vhcb_[A-Za-z0-9_]{1,70}$/.test(String(callback)))return ContentService.createTextOutput(String(callback)+'('+json+');').setMimeType(ContentService.MimeType.JAVASCRIPT);return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);}
const VH_INTAKE_FIELDS=['organization','orgType','sector','website','city','province','contact','role','email','phone','collabType','focus','programTitle','location','delivery','startDate','duration','participants','budget','objective','activities','beneficiaries','resource','timeline','proposal','notes'];
function vhSafeText_(v){return /^[=+\-@\t\r]/.test(v)?"'"+v:v;}
function vhIntake_(p){
 if(p.websiteConfirm||!['csr','partnership'].includes(p.kind)||p.consent!=='on'||! /^[A-Za-z0-9-]{12,100}$/.test(String(p.requestId||'')))return {ok:false,error:'Pengajuan tidak valid.'};
 const required=['organization','orgType','sector','city','province','contact','role','email','collabType','focus','programTitle','location','delivery','duration','budget','objective','activities','resource','timeline'];
 let values={};for(const k of VH_INTAKE_FIELDS){const v=String(p[k]||'').trim();if(v.length>(['objective','activities','beneficiaries','notes'].includes(k)?2500:180))return {ok:false,error:'Informasi terlalu panjang.'};values[k]=v;}
 if(required.some(k=>!values[k])||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))return {ok:false,error:'Lengkapi semua kolom wajib dan email yang valid.'};
 for(const k of ['website','proposal'])if(values[k]&&!/^https?:\/\//i.test(values[k]))return {ok:false,error:'Tautan tidak valid.'};
 if(values.participants&&(!/^\d+$/.test(values.participants)||Number(values.participants)<1||Number(values.participants)>100000))return {ok:false,error:'Jumlah peserta tidak valid.'};
 const lock=LockService.getScriptLock();if(!lock.tryLock(7000))return {ok:false,error:'Layanan sedang sibuk. Coba kembali.'};
 try{const db=vhDb_(),tab=p.kind==='csr'?'CSR Applications':'Partnership Applications',sh=db.getSheetByName(tab);if(!sh)throw new Error('Intake tab missing');
 const n=sh.getLastRow();if(n>1){const existing=sh.getRange(2,3,n-1,1).createTextFinder(String(p.requestId)).matchEntireCell(true).findNext();if(existing)return {ok:true,reference:sh.getRange(existing.getRow(),2).getDisplayValue()};}
 const cache=vhCache_(),day=Utilities.formatDate(new Date(),'Asia/Jakarta','yyyyMMdd'),key='vh-intake:'+day,count=Number(cache.get(key)||0);if(count>=100)return {ok:false,error:'Kuota pengajuan sementara penuh. Coba besok.'};
 const ref=(p.kind==='csr'?'CSR':'PART')+'-'+day+'-'+Utilities.getUuid().slice(0,8).toUpperCase();
 sh.appendRow([new Date(),ref,String(p.requestId),'NEW',...VH_INTAKE_FIELDS.map(k=>vhSafeText_(values[k]))]);SpreadsheetApp.flush();cache.put(key,String(count+1),21600);return {ok:true,reference:ref};
 }finally{lock.releaseLock();}
}
function doPost(e){try{const raw=e&&e.postData&&e.postData.contents||'';if(!raw||raw.length>30000)return vhResponse_({ok:false,error:'Permintaan tidak valid.'});const p=JSON.parse(raw);if(p.action!=='intake')return vhResponse_({ok:false,error:'Action tidak tersedia.'});return vhResponse_(vhIntake_(p));}catch(err){console.error(err);return vhResponse_({ok:false,error:'Pengajuan belum dapat diproses. Coba lagi.'});}}
function setupIntake(){const db=vhDb_(),headers=['submittedAt','reference','requestId','status',...VH_INTAKE_FIELDS];['CSR Applications','Partnership Applications'].forEach(name=>{let sh=db.getSheetByName(name);if(!sh){sh=db.insertSheet(name);if(sh.getMaxColumns()<headers.length)sh.insertColumnsAfter(sh.getMaxColumns(),headers.length-sh.getMaxColumns());sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold').setBackground('#7842c4').setFontColor('#ffffff');sh.setFrozenRows(1);sh.setTabColor('#9b65df');sh.setColumnWidths(1,headers.length,160);sh.getRange('A:A').setNumberFormat('dd MMM yyyy HH:mm:ss');}});return {ok:true,tabs:2};}

function refreshCatalogue(){const keys=vhKeys_();keys.push('vh3b:meta');for(let i=1;i<=1000;i++)keys.push('vh3b:detail:VH-'+String(i).padStart(4,'0'));const cache=vhCache_();for(let i=0;i<keys.length;i+=100)cache.removeAll(keys.slice(i,i+100));return {status:'Cache refreshed',total:vhReadIndex_().length};}
function testVolunteerHub(){const m=vhMeta_(),list=vhFilter_({page:1,size:25}),p=vhDetail_('VH-0001');return {categories:m.categories.length,programs:m.total,page:list.items.length,detail:p&&p.id,version:VH_VERSION};}
