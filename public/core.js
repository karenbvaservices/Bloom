'use strict';
const STATUSES=['To Do','In Progress','Waiting','Blocked','Done'],PRIOS=['Critical','High','Normal','Low'],REPEATS={none:'Does not repeat',nightly:'Every weeknight (Mon–Fri)',weekly:'Weekly',monthly:'Monthly'};
const ORDER_STATUS=['New','Confirmed','Released','In transit','At warehouse','Shipped','Issue','Closed'];
const DEF={team:['Karen','Jeff','Thresha','Zia'],cats:['Orders','Warehouse','Client','Team','Reports','Admin'],
routines:[['r1','Review urgent emails','start'],['r2','Check shipments','start'],['r3','Check follow-ups due','start'],['r4','Follow up with the team','start'],['r5','Write handover notes','end'],['r6','Set the next top three','end'],['r7','Prepare weekly reports','weekly']].map(a=>({id:a[0],title:a[1],phase:a[2]})),
prefs:{me:'Karen',start:'21:00',end:'06:00',theme:'auto',ny:false,busy:false,hoursSet:false}};

/* ---------- dates: 'YYYY-MM-DD' strings, computed in UTC to avoid device-zone drift ---------- */
const pad=n=>String(n).padStart(2,'0');
const toD=s=>new Date(s+'T00:00:00Z'),fromD=d=>d.toISOString().slice(0,10);
const addDays=(s,n)=>{const d=toD(s);d.setUTCDate(d.getUTCDate()+n);return fromD(d)};
const addMonths=(s,n,day)=>{const d=toD(s),y=d.getUTCFullYear(),m=d.getUTCMonth()+n,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return fromD(new Date(Date.UTC(y,m,Math.min(day||d.getUTCDate(),last))))};
const dow=s=>(toD(s).getUTCDay()+6)%7,monday=s=>addDays(s,-dow(s));
const fmt=(s,o={month:'short',day:'numeric'})=>s?toD(s).toLocaleDateString('en-US',{...o,timeZone:'UTC'}):'';
const mins=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return h*60+m};
function zoned(date,zone){const p={};new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).forEach(x=>p[x.type]=x.value);return{date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`}}
/* Manila is UTC+8 all year */
const manilaInstant=(d,t)=>new Date(Date.parse(d+'T'+(t||'00:00')+':00+08:00'));
const nyLabel=(d,t)=>{const z=zoned(manilaInstant(d,t),'America/New_York');return fmt(z.date)+' '+z.time+' New York'};
const crosses=p=>mins(p.end)<=mins(p.start);
function shiftDate(p,now=new Date()){const z=zoned(now,'Asia/Manila'),m=mins(z.time);return crosses(p)&&m<mins(p.end)+180&&m<mins(p.start)?addDays(z.date,-1):z.date}
/* a time earlier than shift end belongs to the morning after the shift date */
const taskDay=(p,date,time)=>time&&crosses(p)&&mins(time)<mins(p.end)?addDays(date,1):date;

/* ---------- storage: one document per item, private to the signed-in viewer ---------- */
const S={items:{},pending:{},mode:'loading',error:'',key:'bloom:cloud',busy:{},timers:{},seq:0};
const uidGen=k=>k+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function cacheRead(){try{return JSON.parse(localStorage.getItem(S.key)||'{}')}catch(e){return{}}}
function cacheWrite(){try{localStorage.setItem(S.key,JSON.stringify({items:S.items,pending:S.pending}));return true}catch(e){return false}}
function put(o){S.seq++;o={...o,updated:Date.now()};S.items[o.id]=o;S.pending[o.id]='set';S.localOk=cacheWrite();queue(o.id);paintStatus();return o}
function del(id){S.seq++;delete S.items[id];S.pending[id]='del';S.localOk=cacheWrite();queue(id);paintStatus()}
function queue(id){clearTimeout(S.timers[id]);S.timers[id]=setTimeout(()=>push(id),350)}
async function api(method,url,body){const r=await fetch(url,{method,credentials:'same-origin',cache:'no-store',headers:{'x-bloom':'1',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw{status:r.status,message:j.error||'Request failed ('+r.status+')'};return j}
async function push(id){if(S.mode!=='cloud'||S.busy[id]||!S.pending[id])return;S.busy[id]=1;const op=S.pending[id],obj=S.items[id],stamp=obj&&obj.updated;let ok=false;
 try{if(op==='del')await api('DELETE','/api/data?id='+encodeURIComponent(id));else await api('PUT','/api/data',{item:obj});ok=true}
 catch(e){if(e.status===401){S.mode='auth';S.busy[id]=0;S.onChange();return}S.error=e.status?'Not saved: '+e.message:'Offline: kept on this device'}
 S.busy[id]=0;
 if(ok){S.seq++;const same=S.pending[id]===op&&(op==='del'||S.items[id]&&S.items[id].updated===stamp);if(same){delete S.pending[id];if(!Object.keys(S.pending).length)S.error=''}else queue(id);cacheWrite()}
 paintStatus()}
const retry=()=>{S.error='';Object.keys(S.pending).forEach(push);paintStatus()};
function status(){const n=Object.keys(S.pending).length;
 if(S.mode==='loading')return['Loading…'];
 if(S.mode==='local')return[S.localOk===false?'NOT SAVED: export a backup':'Offline: saved on this device only',true];
 if(S.error)return[S.error+' · tap to retry',true];
 if(n)return['Saving…'];return['All changes saved']}
function paintStatus(){const el=document.getElementById('save');if(!el)return;const [t,e]=status();el.textContent=t;el.className='save'+(e?' err':'')}
/* load from the server; a reply that raced with a local write is discarded */
async function sync(){if(S.mode==='auth')return;const seq=S.seq;
 try{const {items}=await api('GET','/api/data');if(seq!==S.seq){if(S.mode!=='cloud')setTimeout(sync,800);return}
  const seen={};items.forEach(x=>{seen[x.id]=1;if(!S.pending[x.id])S.items[x.id]=x});
  for(const k in S.items)if(!seen[k]&&!S.pending[k])delete S.items[k];
  S.mode='cloud';S.error='';cacheWrite();Object.keys(S.pending).forEach(push)}
 catch(e){if(e.status===401)S.mode='auth';else if(e.status&&S.mode==='loading'){S.mode='setup';S.setupError=e.message}else if(S.mode!=='cloud')S.mode='local'}
 S.onChange()}
function connect(onChange){S.onChange=onChange;const c=cacheRead();S.items=c.items||{};S.pending=c.pending||{};sync()}
setInterval(()=>{if(S.mode!=='loading')sync()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.mode!=='loading')sync()});
addEventListener('online',()=>sync());
