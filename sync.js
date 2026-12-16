// همگام‌سازی گوشی و دسکتاپ با دیتابیس آنلاین (Supabase)؛ هر لیست جدا و آخرین ویرایش برنده است
const SB='https://vrplzmdyxjxrebinmvms.supabase.co/rest/v1/rpc/',KEY='sb_publishable_DNoGAt0jcyU1qUmn0lnB4w_zYw22J4r';
// کد مشترک داخل خود اپ است؛ همه‌ی دستگاه‌ها خودکار یک لیست مشترک را می‌بینند
const code='salon-GeJnhpIp2Q6A5GpD-jFGg6fi';
try{localStorage.removeItem('salon-code')}catch(e){}
let busy=false,again=false,timer;
let tombs=[];try{tombs=JSON.parse(localStorage.getItem('salon-tombs'))||[]}catch(e){}
function tomb(l){if(!l||!l.id)return;tombs=tombs.filter(t=>t.id!==l.id);tombs.push({id:l.id,name:l.name,date:l.date,ts:Date.now()});try{localStorage.setItem('salon-tombs',JSON.stringify(tombs))}catch(e){}}
const st=m=>{$('syncst').textContent=m};
async function rpc(fn,body){
  const r=await fetch(SB+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error(await r.text());const t=await r.text();return t?JSON.parse(t):null;
}
async function sync(){
  if(!code)return st('☁ همگام‌سازی خاموش است');
  if(busy){again=true;return}
  busy=true;
  try{
    const remote=await rpc('salon_pull',{p_code:code});
    if(edit>=0)return;                       // وسط ویرایش یک ردیف نباید لیست عوض شود
    const curId=lists[cur]&&lists[cur].id,push=[];
    if(lists.length===1&&!lists[0].ts&&!lists[0].rows.length&&remote.some(r=>!r.deleted))lists=[];
    const byId=new Map(lists.map(l=>[l.id,l])),rid=new Set();
    for(const r of remote){
      rid.add(r.id);const l=byId.get(r.id),t=tombs.find(x=>x.id===r.id);
      if(t&&t.ts>=r.ts){if(!r.deleted)push.push({id:r.id,name:r.name,date:r.date,rows:[],ts:t.ts,deleted:true});byId.delete(r.id);continue}
      if(r.deleted){if(l&&l.ts>r.ts)push.push(l);else byId.delete(r.id);continue}
      if(!l||r.ts>l.ts)byId.set(r.id,{id:r.id,name:r.name,date:r.date,rows:r.rows,ts:r.ts});
      else if(l.ts>r.ts)push.push(l);
    }
    for(const l of lists)if(!rid.has(l.id)&&l.ts)push.push(l);
    lists=[...byId.values()];
    if(!lists.length)lists=[{id:uid(),name:'لیست ۱',date:new Date().toLocaleDateString('fa-IR'),rows:[],ts:0}];
    const i=lists.findIndex(l=>l.id===curId);cur=i>=0?i:0;rows=lists[cur].rows;
    persist();render();
    if(!$('arch').hidden)archive();
    if(push.length)await rpc('salon_push',{p_code:code,p_lists:push});
    st('☁ همگام ✓ '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'}));
  }catch(e){st('☁ آفلاین — بعد از اتصال خودکار همگام می‌شود')}
  finally{busy=false;if(again){again=false;syncSoon()}}
}
function syncSoon(){clearTimeout(timer);timer=setTimeout(sync,1200)}
addEventListener('online',syncSoon);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden)sync()},20000);
st('☁ در حال همگام‌سازی…');
sync();
