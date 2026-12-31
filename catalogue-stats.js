/* Mirrors the verified API metadata without a second request (API.meta is coalesced). */
(function(){
 const targets=[...document.querySelectorAll('[data-vh-count]')];if(!targets.length||!window.VH_API)return;
 const fmt=new Intl.NumberFormat('id-ID');
 window.VH_API.meta().then(meta=>{
   const count={total:Number(meta.total),categories:meta.categories?.length,locations:meta.locations?.filter(x=>String(x).toLowerCase()!=='online').length};
   for(const el of targets){const n=count[el.dataset.vhCount];if(Number.isFinite(n)&&n>=0){el.textContent=fmt.format(n);el.dataset.verified='true';el.title='Jumlah dari metadata katalog Google Apps Script'}}
 }).catch(()=>{for(const el of targets){el.title='Jumlah terakhir diketahui; metadata sementara tidak tersedia';el.dataset.verified='false'}});
})();
