const $=id=>document.getElementById(id), F=['coil','cur','fin','wt'], seg=$('trim');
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
const en=s=>s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫\/]/g,'.').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function go(i){step=i;seg.classList.toggle('on',i===4);
  if(i<4){$(F[i]).focus();show()}else{document.activeElement.blur();seg.scrollIntoView({block:'center'})}}
// فرم همیشه بالای کیبورد دیده شود
const show=()=>setTimeout(()=>$('form').scrollIntoView({block:'start'}),300);
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(F.includes(document.activeElement.id))show()});
function setTrim(v){trim=v;[...seg.children].forEach(b=>b.classList.toggle('sel',b.dataset.v===v&&v!==''))}
function render(){
  $('rows').innerHTML=order().map(i=>{const r=rows[i];return `<tr data-i="${i}"><td>${i+1}</td>${r.map(c=>`<td>${esc(c)}</td>`).join('')}<td><button>ویرایش</button><button data-del>حذف</button></td></tr>`}).join('');
  $('lname').textContent=`${lists[cur].name} — ${lists[cur].date}`;
  $('title').textContent=edit<0?`ردیف ${rows.length+1}`:`ویرایش ردیف ${edit+1}`;
  filters();if(window.updStats)updStats();
}
function fill(r){F.forEach((f,i)=>$(f).value=r[i]||'');setTrim(r[4]||'')}
let tt;
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),1500)}
function commit(){
  const r=[...F.map(f=>en($(f).value)),trim];
  if(!r[0]){alert('شماره کویل خالی است');return go(0)}
  const dup=rows.findIndex((x,i)=>x[0]===r[0]&&i!==edit);
  if(dup>=0&&!confirm(`این کویل در ردیف ${dup+1} ثبت شده. دوباره ثبت شود؟`))return go(0);
  const n=edit<0?rows.push(r):(rows[edit]=r,edit+1);toast(`✓ ردیف ${n} ثبت شد`); edit=-1; save(); fill([]); render(); go(0);
}
const next=()=>step<4?go(step+1):commit();
F.forEach((f,i)=>{$(f).onfocus=()=>{step=i;seg.classList.remove('on');show()};
  $(f).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();next()}}});
// دکمه‌ها نباید کیبورد را ببندند
['next','prev'].forEach(id=>$(id).onpointerdown=e=>e.preventDefault());
$('next').onclick=next; $('prev').onclick=()=>go(Math.max(0,step-1));
seg.onclick=e=>{const b=e.target.closest('button');if(b){if(trim===b.dataset.v){setTrim('');return}setTrim(b.dataset.v);commit()}};
$('rows').onclick=e=>{const tr=e.target.closest('tr');if(!tr)return;const i=+tr.dataset.i;
  if(e.target.matches('[data-del]')){if(confirm(`ردیف ${i+1} حذف شود؟`)){rows.splice(i,1);edit=-1;save();fill([]);render()}}
  else{edit=i;fill(rows[i]);render();go(0)}};
$('clr').onclick=()=>{if(confirm('کل لیست پاک شود؟ قابل برگشت نیست. اول خروجی اکسل بگیرید.')){rows=[];edit=-1;save();fill([]);render()}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
