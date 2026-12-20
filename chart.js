// نمودار وضعیت سالن داخل اپ — SVG خالص، آفلاین، بدون کتابخانه
// انتخاب وضعیت‌ها، تفکیک (وضعیت / ضخامت نهایی / ضخامت فعلی / هر دو / عرض)، مقایسه‌ی سری‌ها، مقدار (وزن یا تعداد)، نوع نمودار
(()=>{
const P=$('chartp');
const ORDER=['تریم لازم داره','تریم شده','دوبله لازم داره','دوبله شده',''];
const NAME=s=>s||'بدون وضعیت';
const PRESETS=[['همه',ORDER],['فقط تریم',ORDER.slice(0,2)],['فقط دوبله',ORDER.slice(2,4)],['تریم و دوبله (مقایسه)',ORDER.slice(0,4)]];
const G={status:'وضعیت',fin:'ضخامت نهایی',cur:'ضخامت فعلی',curfin:'ضخامت فعلی و نهایی',wid:'عرض'};
const SER={none:'بدون مقایسه (یک سری)',status:'هر وضعیت جدا',type:'تریم در برابر دوبله',dest:'نورد در برابر داپلر'};
const MEAS={wt:'وزن (کیلو)',n:'تعداد کویل'};
const TYPE={bar:'ستونی',line:'خطی'};
const COLOR={'تریم لازم داره':'#fbbf24','تریم شده':'#4ade80','دوبله لازم داره':'#f472b6','دوبله شده':'#60a5fa','بدون وضعیت':'#94a3b8',
  'تریم':'#4ade80','دوبله':'#60a5fa','نورد':'#4ade80','داپلر':'#fbbf24','بدون مقصد':'#94a3b8'};
const PAL=['#4ade80','#60a5fa','#fbbf24','#f472b6','#a78bfa','#fb923c','#34d399'];
const KEY='salon-chart';
const DEF={st:ORDER.slice(),g:'status',s:'none',m:'wt',t:'bar'};
let S;try{S={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){S={...DEF}}
if(!Array.isArray(S.st))S.st=ORDER.slice();
if(!G[S.g])S.g='status';if(!SER[S.s])S.s='none';if(!MEAS[S.m])S.m='wt';if(!TYPE[S.t])S.t='bar';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>(Math.round(v*100)/100).toLocaleString('en');
const nv=x=>(x===''||x==='نامشخص'||x==='؟'||isNaN(Number(x)))?1e12:Number(x);
const wrap=s=>{const out=[];let cur='';s.split(' ').forEach(w=>{if(cur&&(cur+' '+w).length>9){out.push(cur);cur=w}else cur=cur?cur+' '+w:w});if(cur)out.push(cur);return out};
const nice=v=>{const p=10**Math.floor(Math.log10(v)),f=v/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p};

function compute(){
  const sel=new Set(S.st),C=rows.map(cells).filter(c=>sel.has(c[5]));
  const val=c=>S.m==='n'?1:(Number(c[4])||0);
  const gk=c=>S.g==='status'?NAME(c[5]):S.g==='fin'?(c[3]||'نامشخص'):S.g==='cur'?(c[2]||'نامشخص'):S.g==='wid'?(c[7]||'نامشخص'):((c[2]||'؟')+'|'+(c[3]||'؟'));
  const ser=S.g==='status'?'none':S.s;
  const sk=ser==='none'?()=>'all':ser==='status'?c=>NAME(c[5]):ser==='type'?c=>c[5].includes('تریم')?'تریم':c[5].includes('دوبله')?'دوبله':'بدون وضعیت':c=>c[6]||'بدون مقصد';
  const SORD=ser==='status'?ORDER.map(NAME):ser==='type'?['تریم','دوبله','بدون وضعیت']:['نورد','داپلر','بدون مقصد'];
  let cats;
  if(S.g==='status')cats=ORDER.filter(s=>sel.has(s)).map(NAME);
  else{cats=[...new Set(C.map(gk))];
    cats.sort(S.g==='curfin'?(a,b)=>{const[x1,y1]=a.split('|'),[x2,y2]=b.split('|');return nv(x1)-nv(x2)||nv(y1)-nv(y2)}:(a,b)=>nv(a)-nv(b))}
  const names=ser==='none'?['all']:SORD.filter(n=>C.some(c=>sk(c)===n));
  const map=new Map();C.forEach(c=>{const k=gk(c)+'\u0001'+sk(c);map.set(k,(map.get(k)||0)+val(c))});
  const label=k=>{if(S.g==='curfin'){const[a,b]=k.split('|');return['فعلی '+a,'نهایی '+b]}return S.g==='status'?wrap(k):[k]};
  const series=names.map((n,i)=>({name:n==='all'?MEAS[S.m]:n,color:n==='all'?PAL[0]:(COLOR[n]||PAL[i%PAL.length]),
    vals:cats.map(k=>Math.round((map.get(k+'\u0001'+n)||0)*100)/100)}));
  series.forEach(s=>s.total=Math.round(s.vals.reduce((a,b)=>a+b,0)*100)/100);
  return{cats:cats.map(k=>({k,lines:label(k)})),series,rows:C,
    kg:Math.round(C.reduce((a,c)=>a+(Number(c[4])||0),0)*100)/100,perCat:S.g==='status'&&S.t==='bar'};
}

function svg(d){
  const n=d.cats.length,m=d.series.length,ml=10,mr=46,mt=26,ph=200;
  const ml_=Math.max(1,...d.cats.map(c=>c.lines.length)),mb=14+ml_*14;
  const W=Math.max((P.clientWidth||340)-16,ml+mr+n*Math.max(52,m*16+14)),H=mt+ph+mb;
  const gw=(W-ml-mr)/n,x0=W-mr;
  const mx=Math.max(0,...d.series.flatMap(s=>s.vals));
  let top=mx>0?nice(mx):1;if(S.m==='n')top=Math.max(4,Math.ceil(top));
  const y=v=>mt+ph-(v/top)*ph;
  let o=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" direction="ltr" role="img" aria-label="نمودار وضعیت سالن">`;
  for(let i=0;i<=4;i++){const v=top*i/4,yy=y(v);
    o+=`<line class="gl" x1="${ml}" x2="${x0}" y1="${yy}" y2="${yy}"/><text x="${x0+6}" y="${yy+4}" font-size="10" text-anchor="start">${fmt(v)}</text>`}
  const cx=i=>x0-(i+0.5)*gw;
  if(S.t==='bar'){
    const bw=Math.min(30,gw*0.8/m);
    d.series.forEach((s,j)=>s.vals.forEach((v,i)=>{if(!v)return;
      const x=cx(i)+m*bw/2-bw*(j+1),yy=y(v),col=d.perCat?(COLOR[d.cats[i].k]||s.color):s.color;
      o+=`<rect x="${x+1}" y="${yy}" width="${Math.max(2,bw-2)}" height="${mt+ph-yy}" rx="3" fill="${col}"><title>${esc_(s.name)} — ${esc_(d.cats[i].lines.join(' '))}: ${fmt(v)}</title></rect>`;
      const t=fmt(v);if(m===1||t.length*5.6<=bw+12)o+=`<text x="${x+bw/2}" y="${yy-4}" font-size="10" text-anchor="middle">${t}</text>`}));
  }else{
    d.series.forEach(s=>{
      o+=`<polyline fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" points="${s.vals.map((v,i)=>cx(i)+','+y(v)).join(' ')}"/>`;
      s.vals.forEach((v,i)=>{o+=`<circle cx="${cx(i)}" cy="${y(v)}" r="3.5" fill="${s.color}"><title>${esc_(s.name)} — ${esc_(d.cats[i].lines.join(' '))}: ${fmt(v)}</title></circle>`;
        if(v&&(m===1||n*m<=24))o+=`<text x="${cx(i)}" y="${y(v)-8}" font-size="10" text-anchor="middle">${fmt(v)}</text>`})});
  }
  o+=`<line class="gl" x1="${ml}" x2="${x0}" y1="${mt+ph}" y2="${mt+ph}" style="stroke-width:1.5"/>`;
  d.cats.forEach((c,i)=>c.lines.forEach((t,k)=>{o+=`<text x="${cx(i)}" y="${mt+ph+16+k*14}" font-size="11" text-anchor="middle">${esc_(t)}</text>`}));
  return o+'</svg>';
}

function draw(){
  const sel=new Set(S.st),same=a=>a.length===S.st.length&&a.every(x=>sel.has(x));
  const d=compute(),sOff=S.g==='status';
  const opt=(o,cur)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${v}</option>`).join('');
  let h=`<h3>📊 نمودار وضعیت سالن</h3>
<div class="row">${PRESETS.map((p,i)=>`<button class="chip" data-pre="${i}" aria-pressed="${same(p[1])}">${p[0]}</button>`).join('')}</div>
<div class="row">${ORDER.map((s,i)=>`<button class="chip" data-st="${i}" aria-pressed="${sel.has(s)}">${NAME(s)}</button>`).join('')}</div>
<div class="row"><label class="ctl">به تفکیک<select data-k="g">${opt(G,S.g)}</select></label>
<label class="ctl">مقایسه‌ی سری‌ها<select data-k="s"${sOff?' disabled':''}>${opt(SER,sOff?'none':S.s)}</select></label></div>
<div class="row"><label class="ctl">مقدار<select data-k="m">${opt(MEAS,S.m)}</select></label>
<label class="ctl">نوع نمودار<select data-k="t">${opt(TYPE,S.t)}</select></label></div>`;
  if(!S.st.length)return P.innerHTML=h+'<p class="cap">حداقل یک وضعیت را انتخاب کنید.</p>';
  if(!d.rows.length)return P.innerHTML=h+'<p class="cap">برای وضعیت‌های انتخاب‌شده کویلی ثبت نشده است.</p>';
  h+=`<p class="cap">${MEAS[S.m]} به تفکیک ${G[S.g]}${sOff||S.s==='none'?'':' — '+SER[S.s]}</p>`;
  if(d.series.length>1||(d.series[0]&&d.series[0].name!==MEAS[S.m]))h+=`<div class="lg">${d.series.map(s=>`<span><i style="background:${s.color}"></i>${esc_(s.name)}: ${fmt(s.total)}</span>`).join('')}</div>`;
  h+=`<div class="sv">${svg(d)}</div><p class="cap">جمع: ${fmt(d.kg)} کیلو در ${d.rows.length.toLocaleString('en')} کویل${sOff&&S.t==='bar'?'':''}</p>`;
  P.innerHTML=h;
}

P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pre!==undefined){const p=PRESETS[b.dataset.pre];S.st=p[1].slice();
    if(b.dataset.pre==='3'){S.s='type';if(S.g==='status')S.g='fin'}}
  else if(b.dataset.st!==undefined){const s=ORDER[b.dataset.st],i=S.st.indexOf(s);if(i<0)S.st.push(s);else S.st.splice(i,1)}
  else return;
  save();draw()});
P.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;S[k]=e.target.value;
  if(k==='g'&&S.g==='status')S.s='none';save();draw()});

window.chartOpen=()=>{P.hidden=false;draw();P.scrollIntoView({block:'start'})};
window.chartRefresh=()=>{if(!P.hidden)draw()};
$('chbtn').onclick=()=>{if(P.hidden)chartOpen();else P.hidden=true};
})();
