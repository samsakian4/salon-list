// بارکد Code 128 (زیرمجموعه‌ی C، فقط ارقام) — تولید، چاپ برچسب، و اسکن (دوربین یا اسکنر کیبوردی) با پر شدن خودکار فیلدها
// فرمت ۱۴ رقمی: شماره کویل (۴) + ضخامت نهایی (۳) + ضخامت فعلی (۳) + وزن (۴)  — ترتیب را از FMT می‌شود عوض کرد
(()=>{
const BARS=["11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100", "10011001000", "10011000100", "10001100100", "11001001000", "11001000100", "11000100100", "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110", "11001110010", "11001011100", "11001001110", "11011100100", "11001110100", "11101101110", "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010", "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110", "10110001000", "10001101000", "10001100010", "11010001000", "11000101000", "11000100010", "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110", "11101110110", "11010001110", "11000101110", "11011101000", "11011100010", "11011101110", "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010", "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000", "10010000110", "10000101100", "10000100110", "10110010000", "10110000100", "10011010000", "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010", "11000010100", "10001111010", "10100111100", "10010111100", "10010011110", "10111100100", "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110", "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000", "10111100010", "11110101000", "11110100010", "10111011110", "10111101110", "11101011110", "11110101110", "11010000100", "11010010000", "11010011100", "1100011101011"];
const FMT=[['coil',4],['fin',3],['cur',3],['wt',4]];
const LEN=FMT.reduce((a,f)=>a+f[1],0);

// ---------- رمزگذاری ----------
function enc(d){const v=[105];for(let i=0;i<d.length;i+=2)v.push(+d.slice(i,i+2));
  let s=105;for(let i=1;i<v.length;i++)s+=v[i]*i;v.push(s%103,106);return v.map(x=>BARS[x]).join('')}
function svg(code,h){const bits='0'.repeat(10)+enc(code)+'0'.repeat(10);let d='',i=0;
  while(i<bits.length){if(bits[i]==='1'){let j=i;while(bits[j]==='1')j++;d+=`M${i} 0h${j-i}v1h-${j-i}z`;i=j}else i++}
  return `<svg class="bc" viewBox="0 0 ${bits.length} 1" preserveAspectRatio="none" shape-rendering="crispEdges" style="height:${h}"><path d="${d}" fill="#000"/></svg>`}
const pad=(v,n)=>{v=en(String(v==null?'':v)).trim().replace(/\.0+$/,'');return/^\d+$/.test(v)&&v.length<=n?v.padStart(n,'0'):null};
function codeOf(r){const m={coil:r[0],cur:r[1],fin:r[2],wt:r[3]};let s='';for(const[k,n]of FMT){const p=pad(m[k],n);if(p===null)return null;s+=p}return s}
function parse(s){s=en(String(s)).replace(/\D/g,'');if(s.length!==LEN)return null;const o={};let i=0;
  for(const[k,n]of FMT){const p=s.slice(i,i+n);i+=n;o[k]=k==='coil'?p:String(Number(p))}return o}
window.salonBarcode={enc,codeOf,parse,FMT};

// ---------- برچسب‌ها و چاپ ----------
const LAY={p100150:{n:'کاغذ ۱۰۰×۱۵۰ — هر برگه دو برچسب (بالا و پایین، با خط جداکننده)',size:'100mm 150mm',margin:'0',sheet:1},
  a4:{n:'A4 — ۳ ستون',size:'A4 portrait',margin:'8mm',w:'62mm',h:'38mm',bh:'15mm'},
  a5:{n:'A5 — ۲ ستون',size:'A5 portrait',margin:'7mm',w:'64mm',h:'38mm',bh:'15mm'},
  l5030:{n:'برچسب ۵۰×۳۰ میلی‌متر (هر برچسب یک صفحه)',size:'50mm 30mm',margin:'0',w:'50mm',h:'30mm',bh:'11mm',sg:1}};
const KEY='salon-bc';let CFG={lay:'p100150',scope:'all',copies:1};
try{CFG={...CFG,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
if(!LAY[CFG.lay])CFG.lay='p100150';
const num=v=>String(Number(v)||0);
const info=r=>`نهایی ${num(r[2])} · فعلی ${num(r[1])} · وزن ${num(r[3])}`;
function label(r,c,L){return `<div class="bl${L.sg?' sg':''}" style="width:${L.w};height:${L.h}"><div class="bn">${esc(r[0])}</div>${svg(c,L.bh)}<div class="bd">${c}</div><div class="bx">${info(r)}</div></div>`}
// کاغذ ۱۰۰×۱۵۰: یک برچسب بالا، همان برچسب پایین، با خط جداکننده‌ی وسط
function sheet(r,c){const h=`<div class="hf"><div class="bn">${esc(r[0])}</div>${svg(c,'26mm')}<div class="bd">${c}</div><div class="bx">${info(r)}</div></div>`;return `<div class="sh">${h}${h}</div>`}
function collect(){
  const idx=CFG.scope==='filter'?order(true):CFG.scope==='last'?(rows.length?[rows.length-1]:[]):rows.map((_,i)=>i);
  const list=[],skip=[];
  idx.forEach(i=>{const r=rows[i],c=codeOf(r);if(!c){skip.push(r[0]||('ردیف '+(i+1)));return}list.push({r,c})});
  return{list,skip}}
function build(limit){
  const L=LAY[CFG.lay],{list,skip}=collect(),out=[];let total=0;
  list.forEach(({r,c})=>{for(let k=0;k<CFG.copies;k++){total++;if(!limit||out.length<limit)out.push(L.sheet?sheet(r,c):label(r,c,L))}});
  return{html:`<div class="bgrid">${out.join('')}</div>`,total,skip,lim:limit}}
window.setPage=p=>{let s=document.getElementById('pgs');if(!s){s=document.createElement('style');s.id='pgs';document.head.appendChild(s)}
  s.textContent=p?`@media print{@page{size:${p.size};margin:${p.margin}}}`:''};

// ---------- فایل داده برای BarTender (.btw فقط با خود BarTender ساخته می‌شود) ----------
const HEAD=['Coil','Final','Current','Weight','Barcode'];
function dataRows(){const{list,skip}=collect(),out=[];
  list.forEach(({r,c})=>{for(let k=0;k<CFG.copies;k++)out.push([String(r[0]),num(r[2]),num(r[1]),num(r[3]),c])});return{out,skip}}
const stamp=()=>new Date().toISOString().slice(0,10);
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function csvText(rs){return '\ufeff'+[HEAD,...rs].map(r=>r.map(v=>/[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(',')).join('\r\n')+'\r\n'}
async function xlsxBuf(rs){const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Labels');
  ws.addRow(HEAD);rs.forEach(r=>ws.addRow(r));[10,10,10,10,18].forEach((w,i)=>ws.getColumn(i+1).width=w);
  ws.eachRow((row,n)=>row.eachCell(c=>{c.numFmt='@';if(n===1)c.font={bold:true}}));return wb.xlsx.writeBuffer()}
window.salonBarcode.csvText=csvText;window.salonBarcode.xlsxBuf=xlsxBuf;window.salonBarcode.dataRows=dataRows;window.salonBarcode.sheet=sheet;

const P=$('bcp');
const opts=(o,c)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k==c?' selected':''}>${v}</option>`).join('');
function panel(){
  P.innerHTML=`<h3>🏷 چاپ بارکد</h3>
<p class="cap">فرمت بارکد (Code 128، ۱۴ رقم): شماره کویل ۴ رقم + ضخامت نهایی ۳ رقم + ضخامت فعلی ۳ رقم + وزن ۴ رقم. عددهای کوتاه‌تر با صفر پر می‌شوند.</p>
<div class="row"><label class="ctl">کدام ردیف‌ها<select id="bcs">${opts({all:'همه‌ی ردیف‌ها',filter:'فقط ردیف‌های فیلترشده',last:'فقط آخرین ردیف'},CFG.scope)}</select></label>
<label class="ctl">چیدمان<select id="bcl">${opts(Object.fromEntries(Object.entries(LAY).map(([k,v])=>[k,v.n])),CFG.lay)}</select></label>
<label class="ctl">تعداد نسخه (برگه)<input id="bcc" type="number" min="1" max="20" value="${CFG.copies}" inputmode="numeric"></label></div>
<div class="row"><button id="bcpr" class="chip" style="background:var(--ac);color:#fff;border-color:var(--ac)">🖨 چاپ برچسب‌ها</button>
<button id="bcx" class="chip">⬇ داده برای بارتندر (Excel)</button><button id="bcv2" class="chip">⬇ CSV</button></div>
<details class="cap"><summary>راهنمای استفاده در BarTender</summary><ol>
<li>فایل <b>.btw</b> را فقط خود BarTender می‌سازد؛ یک بار قالب را بسازید و ذخیره کنید.</li>
<li>در BarTender: New ← اندازه‌ی صفحه <b>۱۰۰×۱۵۰ میلی‌متر</b>.</li>
<li>Database Connection Setup ← فایل Excel (یا CSV) دانلودشده را اضافه کنید. هر ردیف فایل = یک برگه.</li>
<li>بالای صفحه: متن‌های <b>Coil, Final, Current, Weight</b> و بارکد <b>Code 128</b> (حالت Auto یا Set C) متصل به فیلد <b>Barcode</b>.</li>
<li>همه را کپی کنید و در نیمه‌ی پایین بگذارید، و یک خط افقی وسط صفحه بکشید. ذخیره به‌صورت .btw.</li>
<li>دفعه‌ی بعد فقط فایل داده‌ی تازه را جایگزین کنید و پرینت بگیرید.</li></ol></details>
<p class="cap" id="bcn"></p><div class="prev" id="bcv"></div>`;preview()}
function preview(){const L=LAY[CFG.lay],lim=L.sheet?2:12,b=build(lim),v=$('bcv');
  const unit=L.sheet?'برگه':'برچسب';
  $('bcn').innerHTML=b.total?`${b.total.toLocaleString('en')} ${unit}${b.skip.length?` — <b>${b.skip.length} ردیف ساخته نشد</b> (عدد غیرصحیح یا بیش از تعداد رقم): ${esc(b.skip.slice(0,8).join('، '))}${b.skip.length>8?' …':''}`:''}`:`چیزی برای ساختن نیست${b.skip.length?` — ردیف‌های ردشده: ${esc(b.skip.slice(0,8).join('، '))}`:''}`;
  v.innerHTML=b.html+(b.total>lim?`<p class="cap">… و ${(b.total-lim).toLocaleString('en')} ${unit} دیگر (در پیش‌نمایش فقط ${lim} تای اول)</p>`:'')}
P.addEventListener('change',e=>{const t=e.target;if(t.id==='bcs')CFG.scope=t.value;else if(t.id==='bcl')CFG.lay=t.value;else if(t.id==='bcc')CFG.copies=Math.min(20,Math.max(1,parseInt(t.value)||1));else return;
  try{localStorage.setItem(KEY,JSON.stringify(CFG))}catch(x){}preview()});
P.addEventListener('click',async e=>{const id=(e.target.closest('button')||{}).id;if(!id)return;
  if(id==='bcpr'){const b=build(0);if(!b.total)return alert('چیزی برای چاپ نیست');
    if(b.skip.length&&!confirm(`${b.skip.length} ردیف بارکد نمی‌شود (عدد غیرصحیح یا بیش از تعداد رقم) و چاپ نمی‌شود. ادامه؟`))return;
    const L=LAY[CFG.lay];setPage({size:L.size,margin:L.margin});$('print').innerHTML=b.html;window.print()}
  else if(id==='bcx'||id==='bcv2'){const{out,skip}=dataRows();if(!out.length)return alert('ردیفی برای خروجی نیست');
    if(skip.length&&!confirm(`${skip.length} ردیف بارکد نمی‌شود (عدد غیرصحیح یا بیش از تعداد رقم) و در فایل نمی‌آید. ادامه؟`))return;
    if(id==='bcv2')dl(new Blob([csvText(out)],{type:'text/csv;charset=utf-8'}),`salon-labels-${stamp()}.csv`);
    else{try{dl(new Blob([await xlsxBuf(out)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`salon-labels-${stamp()}.xlsx`)}catch(x){alert('ساخت فایل Excel ممکن نشد؛ از CSV استفاده کنید.')}}
    toast(`✓ ${out.length.toLocaleString('en')} ردیف برای بارتندر`)}});
window.bcOpen=()=>{P.hidden=false;panel();P.scrollIntoView({block:'start'})};
window.bcRefresh=()=>{if(!P.hidden)preview()};
$('bcb').onclick=()=>{if(P.hidden)bcOpen();else P.hidden=true};

// ---------- پر کردن فیلدها از بارکد ----------
function applyScan(s){const p=parse(s);if(!p)return false;
  const same=(a,b)=>Number(a)===Number(b);
  const i=rows.findIndex(r=>same(r[0],p.coil)&&same(r[1],p.cur)&&same(r[2],p.fin)&&same(r[3],p.wt));
  window.scanBlock=Date.now()+600;               // Enter آخر اسکنر نباید ردیف را بدون وضعیت ثبت کند
  if(i>=0){edit=i;fill(rows[i])}else{edit=-1;fill([p.coil,p.cur,p.fin,p.wt,''])}
  render();go(4);
  toast(i>=0?`✓ اسکن شد — ردیف ${i+1} برای ویرایش باز شد؛ وضعیت را انتخاب کنید`:'✓ اسکن شد — وضعیت را انتخاب کنید');
  if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}
  return true}
window.applyScan=applyScan;
// اسکنر بلوتوثی/USB (مثل کیبورد): وقتی ۱۴ رقم در هر فیلد فرم نشست
['coil','cur','fin','wt','wid'].forEach(id=>$(id).addEventListener('input',()=>{const v=en($(id).value);if(/^\d+$/.test(v)&&v.length===LEN)applyScan(v)}));
// اسکنر کیبوردی وقتی هیچ فیلدی فوکوس ندارد
{let buf='',last=0;document.addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))return;
  const t=Date.now();if(t-last>120)buf='';last=t;if(/^\d$/.test(e.key)){buf+=e.key;if(buf.length===LEN){applyScan(buf);buf=''}}})}

// ---------- اسکن با دوربین ----------
const SC=$('scan'),VID=$('sv'),MSG=$('sm');let stream=null,run=false,det=null,zx=null,cv=null;
const loadZX=()=>window.ZXing?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='zxing.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
function scanClose(){run=false;SC.hidden=true;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}VID.srcObject=null}
async function scanOpen(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return alert('این مرورگر دوربین را پشتیبانی نمی‌کند یا صفحه با https باز نشده است. می‌توانید از اسکنر بلوتوثی یا تایپ دستی استفاده کنید.');
  SC.hidden=false;MSG.textContent='در حال باز کردن دوربین…';$('stor').hidden=true;
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}
  catch(e){scanClose();return alert('دسترسی به دوربین داده نشد. در تنظیمات مرورگر برای این سایت اجازه‌ی دوربین را فعال کنید.')}
  VID.srcObject=stream;try{await VID.play()}catch(e){}
  const tr=stream.getVideoTracks()[0],caps=tr.getCapabilities?tr.getCapabilities():{};
  if(caps.torch){let on=false;$('stor').hidden=false;$('stor').onclick=async()=>{on=!on;try{await tr.applyConstraints({advanced:[{torch:on}]})}catch(e){}}}
  det=null;if('BarcodeDetector' in window){try{det=new BarcodeDetector({formats:['code_128']})}catch(e){det=null}}
  if(!det){try{await loadZX()}catch(e){scanClose();return alert('بارگذاری اسکنر ممکن نشد؛ یک بار با اینترنت صفحه را باز کنید.')}
    const h=new Map();h.set(ZXing.DecodeHintType.POSSIBLE_FORMATS,[ZXing.BarcodeFormat.CODE_128]);h.set(ZXing.DecodeHintType.TRY_HARDER,true);
    zx=new ZXing.MultiFormatReader();zx.setHints(h);cv=document.createElement('canvas')}
  MSG.textContent='دوربین را روی بارکد بگیرید';run=true;
  const tick=async()=>{if(!run)return;let val=null;
    try{if(det){const r=await det.detect(VID);for(const b of r){if(parse(b.rawValue)){val=b.rawValue;break}}}
      else if(VID.videoWidth){const k=Math.min(1,900/VID.videoWidth);cv.width=VID.videoWidth*k;cv.height=VID.videoHeight*k;cv.getContext('2d',{willReadFrequently:true}).drawImage(VID,0,0,cv.width,cv.height);
        try{const t=zx.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)))).getText();if(parse(t))val=t}catch(e){}}}catch(e){}
    if(val){scanClose();applyScan(val);return}
    setTimeout(tick,det?100:160)};
  tick()}
window.scanOpen=scanOpen;
$('scb').onclick=scanOpen;$('scx').onclick=scanClose;
})();
