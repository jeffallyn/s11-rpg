
const STORAGE_PREFIX = "s11_day1_";
function pageKey(name){ return STORAGE_PREFIX + location.pathname + "::" + name; }
function saveField(el){ if(el.name) localStorage.setItem(pageKey(el.name), el.value); }
function restoreFields(){ document.querySelectorAll('input[name], textarea[name]').forEach(el=>{ const v=localStorage.getItem(pageKey(el.name)); if(v!==null) el.value=v; el.addEventListener('input',()=>saveField(el)); }); }
function meterKey(id){return pageKey('meter_' + id)}
function buildMeter(container){
  const id=container.dataset.id; const max=parseInt(container.dataset.max||'10'); const def=parseInt(container.dataset.default||'0'); const type=container.dataset.type||'setting';
  const saved=localStorage.getItem(meterKey(id)); let current=saved===null?def:parseInt(saved,10); if(!Number.isFinite(current)) current=def; current=Math.max(0,Math.min(max,current));
  const value=container.querySelector('.value'); const dots=container.querySelector('.dots'); dots.innerHTML='';
  function setVal(n){current=Math.max(0,Math.min(max,n)); localStorage.setItem(meterKey(id),String(current)); if(value) value.textContent=current+'/'+max; [...dots.children].forEach((b,i)=>b.className='dot '+(i<current?'active ':'')+type);}
  for(let i=1;i<=max;i++){const b=document.createElement('button'); b.type='button'; b.className='dot'; b.title=i; b.addEventListener('click',()=>{ b.classList.contains('active') ? setVal(i-1) : setVal(i); }); dots.appendChild(b);} setVal(current);
}
function exportData(){
  const data={page:location.pathname, savedAt:new Date().toISOString(), fields:{}, meters:{}};
  document.querySelectorAll('input[name], textarea[name]').forEach(el=>data.fields[el.name]=el.value);
  document.querySelectorAll('[data-meter]').forEach(m=>data.meters[m.dataset.id]=localStorage.getItem(meterKey(m.dataset.id))||m.dataset.default||'0');
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(document.body.dataset.filename||'station11-save')+'.json'; a.click(); URL.revokeObjectURL(a.href);
}
function importData(ev){const file=ev.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload=()=>{try{const data=JSON.parse(reader.result); Object.entries(data.fields||{}).forEach(([k,v])=>localStorage.setItem(pageKey(k),v)); Object.entries(data.meters||{}).forEach(([k,v])=>localStorage.setItem(meterKey(k),v)); location.reload();}catch(e){alert('That save file did not import.');}}; reader.readAsText(file);}
function clearPage(){ if(!confirm('Clear saved work on this page only?')) return; Object.keys(localStorage).filter(k=>k.startsWith(STORAGE_PREFIX+location.pathname)).forEach(k=>localStorage.removeItem(k)); location.reload(); }
document.addEventListener('DOMContentLoaded',()=>{restoreFields(); document.querySelectorAll('[data-meter]').forEach(buildMeter);});
