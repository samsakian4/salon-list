const HEAD=['ردیف','شماره کویل','ضخامت فعلی','ضخامت نهایی','وزن','وضعیت','مقصد'];
const STATUS=['تریم شده','دوبله شده','تریم لازم داره','دوبله لازم داره',''];
const dest=s=>s.endsWith('شده')?'نورد':s?'داپلر':'';
const cells=(r,i)=>[String(i+1),...r,dest(r[4])];
const flt=Array(7).fill(null); // null = همه
const match=(r,i)=>cells(r,i).every((c,k)=>flt[k]===null||c===flt[k]);
const shown=()=>rows.map((r,i)=>[r,i]).filter(([r,i])=>match(r,i)).map(([r,i])=>cells(r,i));
const num=v=>v!==''&&!isNaN(v)?Number(v):v;
const kg=(list,s)=>Math.round(list.filter(c=>c[5]===s).reduce((a,c)=>a+(Number(c[4])||0),0)*100)/100;
const today=()=>new Date().toLocaleDateString('fa-IR');

function filters(){
  $('filters').innerHTML=HEAD.map((h,k)=>{
    const vals=[...new Set(rows.map((r,i)=>cells(r,i)[k]))].sort((a,b)=>a.localeCompare(b,'fa',{numeric:true}));
    if(flt[k]!==null&&!vals.includes(flt[k]))flt[k]=null;
    return `<label>${h}<select data-k="${k}"><option value="*">همه</option>${vals.map(v=>`<option value="${esc(v)}"${flt[k]===v?' selected':''}>${esc(v)||'(خالی)'}</option>`).join('')}</select></label>`}).join('');
  const l=shown();
  $('sum').textContent=`${l.length} ردیف — جمع وزن: ${l.reduce((a,c)=>a+(Number(c[4])||0),0).toLocaleString('en')} کیلو`;
}
$('filters').onchange=e=>{const v=e.target.value;flt[e.target.dataset.k]=v==='*'?null:v;render()};
$('nof').onclick=()=>{flt.fill(null);render()};

$('pr').onclick=()=>{
  const l=shown(); if(!l.length)return alert('ردیفی برای چاپ نیست');
  const total=l.reduce((a,c)=>a+(Number(c[4])||0),0);
  $('print').innerHTML=`<table><thead><tr><th colspan="7">${esc(lists[cur].name)} — ${lists[cur].date}</th></tr><tr>${HEAD.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${l.map(c=>`<tr>${c.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}<tr><th colspan="4">جمع (${l.length} کویل)</th><th>${total.toLocaleString('en')}</th><th colspan="2">کیلو</th></tr></tbody></table>`;
  window.print();
};

function chart(data){
  const c=document.createElement('canvas');c.width=900;c.height=480;
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,900,480);x.direction='rtl';x.textAlign='right';x.font='26px Tahoma';
  x.fillStyle='#0f172a';x.fillText('وزن کویل‌ها به تفکیک وضعیت (کیلو)',880,45);
  const max=Math.max(1,...data.map(d=>d[1]));
  data.forEach(([n,v],i)=>{const y=85+i*78,w=480*v/max;
    x.fillStyle='#0f172a';x.fillText(n,880,y+32);
    x.fillStyle=n.endsWith('شده')?'#047857':n==='بدون وضعیت'?'#94a3b8':'#d97706';x.fillRect(640-w,y,w,46);
    x.fillStyle='#0f172a';x.fillText(v.toLocaleString('en'),630-w,y+32)});
  return c.toDataURL('image/png');
}
async function workbook(){
  const l=shown(),wb=new ExcelJS.Workbook();
  const page={paperSize:11,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.2,right:.2,top:.3,bottom:.3,header:.1,footer:.1}};
  const style=ws=>ws.eachRow(r=>r.eachCell(c=>{c.alignment={horizontal:'center',vertical:'middle',wrapText:true};c.font={name:'Tahoma',size:10,bold:r.number<3};
    c.border={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}}}));
  const ws=wb.addWorksheet('لیست',{views:[{rightToLeft:true,state:'frozen',ySplit:2}],pageSetup:{...page,printTitlesRow:'1:2'}});
  ws.addRow([`${lists[cur].name} — ${lists[cur].date}`]);ws.mergeCells('A1:G1');ws.addRow(HEAD);
  l.forEach(c=>ws.addRow([Number(c[0]),c[1],num(c[2]),num(c[3]),num(c[4]),c[5],c[6]]));
  [6,13,10,10,10,17,9].forEach((w,i)=>ws.getColumn(i+1).width=w);
  const last=l.length+2;ws.autoFilter=`A2:G${last}`;style(ws);
  const s=wb.addWorksheet('نمودار',{views:[{rightToLeft:true}],pageSetup:page});
  s.addRow(['خلاصه وزن سالن']);s.mergeCells('A1:C1');s.addRow(['وضعیت','وزن (کیلو)','مقصد']);
  const data=STATUS.map(st=>[st||'بدون وضعیت',kg(l,st)]);
  STATUS.forEach((st,i)=>s.addRow([data[i][0],st?{formula:`SUMIF('لیست'!F3:F${last},"${st}",'لیست'!E3:E${last})`,result:data[i][1]}:data[i][1],dest(st)]));
  s.addRow(['جمع تحویل به نورد',{formula:'B3+B4',result:data[0][1]+data[1][1]}]);
  s.addRow(['جمع تحویل به داپلر',{formula:'B5+B6',result:data[2][1]+data[3][1]}]);
  s.columns.forEach(c=>c.width=20);style(s);
  s.addImage(wb.addImage({base64:chart(data),extension:'png'}),{tl:{col:0,row:10},ext:{width:450,height:240}});
  return wb;
}
const ORD=['اولین','دومین','سومین','چهارمین','پنجمین','ششمین','هفتمین','هشتمین','نهمین','دهمین'];
// شماره خروجی هر روز جدا شمرده می‌شود
function fileName(){
  const p={};new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);
  const d=`${p.year}-${p.month}-${p.day}`;let c={};
  try{c=JSON.parse(localStorage.getItem('salon-count'))||{}}catch(e){}
  const n=c.d===d?c.n+1:1;
  try{localStorage.setItem('salon-count',JSON.stringify({d,n}))}catch(e){}
  return `${ORD[n-1]||'شماره '+n} گزارش تاریخ ${d}.xlsx`;
}
function open_(i){cur=i;rows=lists[i].rows;edit=-1;flt.fill(null);save();fill([]);$('arch').hidden=true;render();scrollTo(0,0)}
function archive(){
  $('arch').innerHTML=lists.map((l,i)=>`<div class="item"><button data-open="${i}">${i===cur?'● ':''}${esc(l.name)} — ${l.date} (${l.rows.length} کویل)</button><button data-rm="${i}">حذف</button></div>`).reverse().join('');
}
$('old').onclick=()=>{$('arch').hidden=!$('arch').hidden;archive()};
$('new').onclick=()=>{
  const name=prompt('نام لیست جدید:',`لیست ${(lists.length+1).toLocaleString('fa-IR')}`);
  if(name===null)return;
  lists.push({name:name.trim()||'بدون نام',date:new Date().toLocaleDateString('fa-IR'),rows:[]});open_(lists.length-1);go(0);
};
$('arch').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.open!==undefined)return open_(+b.dataset.open);
  const i=+b.dataset.rm;
  if(!confirm(`«${lists[i].name}» با همه کویل‌هایش حذف شود؟`))return;
  lists.splice(i,1);if(!lists.length)lists.push({name:'لیست ۱',date:new Date().toLocaleDateString('fa-IR'),rows:[]});
  open_(i<cur?cur-1:Math.min(cur,lists.length-1));$('arch').hidden=false;archive();
};
$('xl').onclick=async()=>{
  if(!shown().length)return alert('ردیفی برای خروجی نیست');
  const b=await (await workbook()).xlsx.writeBuffer();
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b]));
  a.download=fileName();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
render();
