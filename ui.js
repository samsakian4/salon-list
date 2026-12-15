function view(k){
  document.body.classList.toggle('home',k==='home');
  if(k==='xl'||k==='pr'){document.body.classList.add('home');return $(k).click()}
  if(k==='home'){$('arch').hidden=true;return scrollTo(0,0)}
  if(k==='old'){$('arch').hidden=false;archive();return $('arch').scrollIntoView()}
  if(k==='filter'){$('flt').open=true;return $('flt').scrollIntoView()}
  if(k==='table')return $('rows').closest('.wrap').scrollIntoView();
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
