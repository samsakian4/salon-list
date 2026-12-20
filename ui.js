function view(k){
  if(k==='imp')return $('impf').click();
  document.body.classList.toggle('home',k==='home');
  if(k==='xl'||k==='pr'){document.body.classList.add('home');return $(k).click()}
  if(k==='home'){$('arch').hidden=true;return scrollTo(0,0)}
  if(k==='old'){$('arch').hidden=false;archive();return $('arch').scrollIntoView()}
  if(k==='filter'){$('flt').open=true;return $('flt').scrollIntoView()}
  if(k==='table')return $('rows').closest('.wrap').scrollIntoView();
  if(k==='chart')return chartOpen();
  if(k==='scan')return scanOpen();
  if(k==='bc')return bcOpen();
  go(0);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)view(b.dataset.go)});
function updStats(){
  const c=rows.map(cells),n=v=>v.toLocaleString('fa-IR');
  const w=f=>n(c.filter(f).reduce((a,r)=>a+(Number(r[4])||0),0));
  $('s0').textContent=n(c.length);$('s1').textContent=w(()=>true);
  $('s2').textContent=w(r=>r[6]==='نورد');$('s3').textContent=w(r=>r[6]==='داپلر');$('s4').textContent=today();
}
updStats();

// ورود لیست از فایل اکسل (فرمت‌های قدیمی و جدید)
const OK=['تریم شده','دوبله شده','تریم لازم داره','دوبله لازم داره'];
const txt=v=>{if(v==null)return'';if(typeof v==='object')v=v.result??v.text??(v.richText?v.richText.map(t=>t.text).join(''):'');return en(String(v))};
$('impf').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const wb=new ExcelJS.Workbook();await wb.xlsx.load(await f.arrayBuffer());
    const ws=wb.getWorksheet('لیست')||wb.worksheets[0];
    let hr=0,col={};
    ws.eachRow((r,n)=>{if(hr)return;const h=r.values.map(txt);if(h.some(x=>x.includes('شماره کویل'))){hr=n;
      h.forEach((x,i)=>{if(x.includes('شماره کویل'))col.coil=i;else if(x.includes('فعلی'))col.cur=i;else if(x.includes('نهایی'))col.fin=i;else if(x.startsWith('وزن'))col.wt=i;else if(x.includes('عرض'))col.wid=i;else if(x.includes('وضعیت')||x.includes('تریم'))col.st=i})}});
    if(!hr)return alert('ستون «شماره کویل» در فایل پیدا نشد');
    const out=[];let odd=0;
    ws.eachRow((r,n)=>{if(n<=hr)return;const v=r.values,g=k=>col[k]?txt(v[col[k]]):'';
      if(!g('coil'))return;let s=g('st');if(s&&!OK.includes(s)){odd++;s=''}
      out.push([g('coil'),g('cur'),g('fin'),g('wt'),s,...(s===W&&g('wid')?[g('wid')]:[])])});
    if(!out.length)return alert('ردیفی در فایل پیدا نشد');
    const name=prompt('نام لیست واردشده:',f.name.replace(/\.xlsx$/i,''));if(name===null)return;
    lists.push({name:name.trim()||'لیست واردشده',date:new Date().toLocaleDateString('fa-IR'),rows:out,ts:Date.now()});
    open_(lists.length-1);
    toast(`✓ ${out.length} کویل وارد شد`);
    if(odd)alert(`${odd} ردیف وضعیتی داشت که با گزینه‌های فعلی نمی‌خواند (مثلاً «شده» یا «نشده») و خالی وارد شد.`);
  }catch(err){alert('خواندن فایل ممکن نشد. فایل باید .xlsx باشد.')}
};
