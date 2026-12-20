const $=id=>document.getElementById(id), F=['coil','cur','fin','wt'], FW=['coil','cur','fin','wt','wid'], W='دوبله لازم داره', seg=$('trim');
let rows=[], edit=-1, step=0, trim='';
// چند لیست: [{name,date,rows}] و شماره لیست فعال
let lists=[],cur=0;
try{const d=JSON.parse(localStorage.getItem('salon-lists'));
  if(d){lists=d.lists;cur=d.cur}
  else lists=[{name:'لیست ۱',date:new Date().toLocaleDateString('fa-IR'),rows:JSON.parse(localStorage.getItem('salon'))||[]}];
}catch(e){}
if(!lists[cur]){cur=0;if(!lists.length)lists=[{name:'لیست ۱',date:new Date().toLocaleDateString('fa-IR'),rows:[]}]}
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
lists.forEach(l=>{l.id=l.id||uid();if(l.ts==null)l.ts=l.rows.length?Date.now():0});
rows=lists[cur].rows;
const persist=()=>{try{lists.forEach(l=>{l.id=l.id||uid()});lists[cur].rows=rows;localStorage.setItem('salon-lists',JSON.stringify({lists,cur}))}catch(e){alert('ذخیره نشد! همین الان خروجی اکسل بگیرید.')}};
const save=()=>{lists[cur].ts=Date.now();persist();if(window.syncSoon)syncSoon()};
const en=s=>s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').trim();
// فقط برای فیلدهای عددی: جداکننده هزارگان حذف و «/» یا «,» اعشاری به نقطه تبدیل می‌شود (شماره کویل دست نمی‌خورد)
const enn=s=>{s=en(s).replace(/[٬،\s]/g,'');if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');return s.replace(/[,\/]/g,'.')};
const isNum=v=>v===''||/^(\d+\.?\d*|\.\d+)$/.test(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function go(i){step=i;seg.classList.toggle('on',i===4);
  if(i<4){$(F[i]).focus();show()}else if(i===5){$('wid').focus();show()}else{document.activeElement.blur();seg.scrollIntoView({block:'center'})}}
// فرم همیشه بالای کیبورد دیده شود
const show=()=>setTimeout(()=>$('form').scrollIntoView({block:'start'}),300);
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(FW.includes(document.activeElement.id))show()});
function setTrim(v){trim=v;[...seg.children].forEach(b=>b.classList.toggle('sel',b.dataset.v===v&&v!==''));
  const on=v===W;$('widl').hidden=!on;if(!on)$('wid').value=''}
function render(){
  filters();
  $('rows').innerHTML=order().map(i=>{const r=rows[i];return `<tr data-i="${i}"><td>${i+1}</td>${[0,1,2,3,4,5].map(k=>`<td>${esc(r[k]||'')}</td>`).join('')}<td><button>ویرایش</button><button data-del>حذف</button></td></tr>`}).join('');
  $('lname').textContent=`${lists[cur].name} — ${lists[cur].date}`;
  $('title').textContent=edit<0?`ردیف ${rows.length+1}`:`ویرایش ردیف ${edit+1}`;
  if(window.updStats)updStats();
  if(window.chartRefresh)chartRefresh();
  if(window.bcRefresh)bcRefresh();
}
function fill(r){F.forEach((f,i)=>$(f).value=r[i]||'');setTrim(r[4]||'');$('wid').value=r[5]||''}
let tt;
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),1500)}
function commit(){
  const r=[en($('coil').value),...['cur','fin','wt'].map(f=>enn($(f).value)),trim];
  if(trim===W)r.push(enn($('wid').value));
  if(!r[0]){alert('شماره کویل خالی است');return go(0)}
  const bad=[[1,'ضخامت فعلی',1],[2,'ضخامت نهایی',2],[3,'وزن',3],[5,'عرض',5]].find(([k])=>r[k]!==undefined&&!isNum(r[k]));
  if(bad){alert(`«${bad[1]}» باید عدد باشد (مثلاً 1200 یا 2.5)`);return go(bad[2])}
  // هشدار فقط وقتی که همه‌ی فیلدها (کویل، ضخامت‌ها، وزن، وضعیت، عرض) دقیقاً برابر باشند؛ هم‌شماره با وزن/مشخصات متفاوت مجاز است
  const same=(p,q)=>(p||'')===(q||'')||(isNum(p||'')&&isNum(q||'')&&p!==''&&q!==''&&Number(p)===Number(q));
  const dup=rows.findIndex((x,i)=>i!==edit&&x[0]===r[0]&&same(x[1],r[1])&&same(x[2],r[2])&&same(x[3],r[3])&&(x[4]||'')===(r[4]||'')&&same(x[5],r[5]));
  if(dup>=0&&!confirm(`این کویل با همین مشخصات دقیقاً در ردیف ${dup+1} ثبت شده. دوباره ثبت شود؟`))return go(0);
  const n=edit<0?rows.push(r):(rows[edit]=r,edit+1);toast(`✓ ردیف ${n} ثبت شد`); edit=-1; save(); fill([]); render(); go(0);
}
const next=()=>step<4?go(step+1):step===4&&trim===W?go(5):commit();
FW.forEach((f,i)=>{const st=f==='wid'?5:i;$(f).onfocus=()=>{step=st;seg.classList.remove('on');show()};
  $(f).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(Date.now()<(window.scanBlock||0))return;next()}}});
// دکمه‌ها نباید کیبورد را ببندند
['next','prev'].forEach(id=>$(id).onpointerdown=e=>e.preventDefault());
$('next').onclick=next; $('prev').onclick=()=>go(Math.max(0,step-1));
// «دوبله لازم داره» فیلد «عرض» را باز می‌کند و مستقیم روی آن می‌رود؛ بقیه‌ی وضعیت‌ها مثل قبل فوری ثبت می‌شوند
seg.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(trim===b.dataset.v){setTrim('');return}
  setTrim(b.dataset.v);if(b.dataset.v===W)go(5);else commit()};
$('rows').onclick=e=>{const tr=e.target.closest('tr');if(!tr)return;const i=+tr.dataset.i;
  if(e.target.matches('[data-del]')){if(confirm(`ردیف ${i+1} حذف شود؟`)){rows.splice(i,1);edit=-1;save();fill([]);render()}}
  else{edit=i;fill(rows[i]);render();go(0)}};
$('clr').onclick=()=>{if(confirm('کل لیست پاک شود؟ قابل برگشت نیست. اول خروجی اکسل بگیرید.')){rows=[];edit=-1;save();fill([]);render()}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
