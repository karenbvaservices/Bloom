'use strict';
const $=s=>document.querySelector(s);
const sprig=(n,c='')=>`<img class="sprig ${c}" src="img/${n}.png" alt="">`;
let toastTimer;
function toast(msg,undo){const t=$('#toast');t.textContent=msg;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();t.textContent='';render()};t.append(b)}clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',undo?8000:3500)}
function render(){
 if(S.mode==='loading')return;if(S.mode==='auth'||S.mode==='setup')return gate();
 const p=prefs(),z=zoned(new Date(),'Asia/Manila'),ny=zoned(new Date(),'America/New_York'),d=sdate();
 document.documentElement.dataset.theme=p.theme;
 const nav=(k,l)=>`<button data-act="view" data-v="${k}" class="${ui.view===k?'on':''}" ${ui.view===k?'aria-current="page"':''}>${icon(NICON[k])}<span>${l}</span></button>`;
 const sx=$('.kanban')?.scrollLeft||0,hx=$('.hwrap')?.scrollLeft||0,title=ui.view==='shift'?`<span class="desk">Your year to bloom, ${esc(p.me)}</span><span class="phone">My day</span>`:NAV[ui.view];
 $('#app').innerHTML=`<div class="shell"><aside>${sprig('blossom')}<div class="brand">Bloom · 2027</div><div class="tag">A little progress, every day<br>Karen's Work Planner</div>${Object.entries(NAV).map(([k,l])=>nav(k,l)).join('')}${sprig('lavender','low')}</aside>
 <main>${sprig('olive','corner')}${ui.view==='shift'?sprig('blossom','phonesprig'):''}<header><div><h1>${title}</h1><div>${fmt(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</div><div class="mute" id="clock">${z.time} Manila${p.ny?' · '+ny.time+' New York':''}</div></div>
 <div class="tools"><button class="busy" data-act="busy" role="switch" aria-checked="${p.busy}"><span><b>⚡ Busy mode</b><small>Small steps count</small></span><i></i></button><details class="shiftchip"><summary>☾ Night shift</summary><div>${p.start}–${p.end} Manila${p.hoursSet?'':' (placeholder)'}<br>${btn('Change hours','view','data-v="settings"')}</div></details>${btn(p.theme==='dark'?'☀ Light':'☾ Dark','theme')}<button id="save" class="save" data-act="retry"></button></div></header>
 ${S.mode==='local'?'<div class="banner">The server is not reachable. Changes stay on this device and are sent when it returns.</div>':''}${V[ui.view]()}</main></div>
 <button class="pri fab" data-act="new" data-kind="task">+ Add task</button>
 <nav class="bottom">${nav('shift','My day')}${nav('calendar','Calendar')}<button class="pri" data-act="new" data-kind="task" aria-label="Add task">+</button>${nav('goals','Goals')}<button data-act="more" class="${['shift','calendar','goals'].includes(ui.view)?'':'on'}">${icon('more')}<span>More</span></button></nav>`;
 const kb=$('.kanban');if(kb)kb.scrollLeft=sx;const hw=$('.hwrap');if(hw)hw.scrollLeft=hx;paintStatus()}
function gate(){M=null;$('#modal').innerHTML='';
 if($('#login'))return;
 $('#app').innerHTML=S.mode==='setup'?`<div class="card gate">${sprig('blossom')}<h1>Setup needed</h1><p>${esc(S.setupError)}</p><p class="mute">See README.md, then redeploy and reload.</p></div>`:`<form class="card gate" id="login">${sprig('blossom')}<h1>Bloom</h1><p class="mute">Karen's Work Planner</p><label class="field"><span>Password</span><input type="password" id="pw" autocomplete="current-password" required></label><p class="mute" id="loginerr" role="alert"></p><button class="pri" type="submit">Sign in</button></form>`}
const typing=()=>{const a=document.activeElement;return a&&a.closest&&a.closest('#app')&&a.matches('textarea,input[type=password],input[type=text],input[type=search],input[type=date],input[type=time],select')};
function go(v){ui.view=NAV[v]?v:'shift';try{history.replaceState(null,'','#'+ui.view)}catch(e){}render();scrollTo(0,0)}

/* ---------- dialogs ---------- */
let M=null;
const opt=(v,l,c)=>`<option value="${esc(v)}" ${v===c?'selected':''}>${esc(l)}</option>`;
const opts=(a,c)=>(c&&!a.includes(c)?[c,...a]:a).map(x=>opt(x,x,c));
function fields(kind,o){const t=['','—'];
 const F={task:[['title','Task title','text'],['assignee','Assignee','select',[opt('','Unassigned',o.assignee),...opts(setting('team'),o.assignee)]],['priority','Priority','select',opts(PRIOS,o.priority)],['status','Status','select',opts(STATUSES,o.status)],['category','Category','select',[opt('','None',o.category),...opts(setting('cats'),o.category)]],['due','Deadline (shift date)','date'],['time','Time, Manila (optional)','time'],['repeat','Repeats','select',Object.entries(REPEATS).map(([k,v])=>opt(k,v,o.repeat))],['followUp','Next follow-up','date'],['delegatedOn','Delegated on','date'],['clientId','Related order','select',[opt('','None',o.clientId),...all('client').map(c=>opt(c.id,(c.client||'?')+' · '+(c.ref||'?'),o.clientId))]],['next','Next action','text'],['blockers','Blockers','text'],['update','Latest update','text'],['notes','Notes','area'],['subs','Subtasks','subs'],['links','Links, one per line (Label | https://…)','area']],
 client:[['client','Client name','text'],['ref','SO / INV reference','text'],['sku','SKU','text'],['qty','Quantity','number'],['wh','Warehouse','select',[opt('','Choose',o.wh),opt('CA','CA',o.wh),opt('NC','NC',o.wh)]],['status','Status','select',opts(ORDER_STATUS,o.status)],['followUp','Follow-up date','date'],['next','Next action','text'],['notes','Notes','area'],['links','Links to Cin7, portals, Sheets (one per line)','area']],
 note:[['title','Meeting title','text'],['date','Date','date'],['body','Notes','area'],['decisions','Decisions','area']],
 goal:[['title','Goal','text'],['area','Area','select',[opt('work','Work',o.area),opt('personal','Personal',o.area)]],['period','Period','select',[opt('week','Week',o.period),opt('quarter','Quarter',o.period)]],['week','Week of (if weekly)','date'],['quarter','Quarter (if quarterly)','select',opts(['Q1','Q2','Q3','Q4'],o.quarter)],['subs','Milestones','subs']],
 personal:[['title','To-do','text']],
 habit:[['title','Habit','text'],['icon','Icon','select',Object.entries(HICON).map(([k,v])=>opt(k,v,o.icon))]],
 vision:[['title','Label','text']],
 routine:[['title','Routine','text'],['phase','When','select',[opt('start','Start of shift',o.phase),opt('end','End of shift',o.phase),opt('weekly','Weekly',o.phase)]]],
 name:[['title','Name','text']]};return F[kind]}
const subRow=s=>`<div class="sub"><input type="checkbox" ${s.d?'checked':''} aria-label="Done"><input type="text" value="${esc(s.t)}" aria-label="Item"><button type="button" class="sm" data-act="sub-del" aria-label="Remove item">✕</button></div>`;
const LABEL={task:'task',client:'order',note:'meeting note',goal:'goal',personal:'to-do',habit:'habit',vision:'vision tile',routine:'routine',name:'name'};
function openForm(kind,o,onSave){M={kind,o:{...o},onSave,dirty:false};
 const body=fields(kind,o).map(([k,l,type,op])=>{const v=esc(o[k]??'');
  if(type==='subs')return`<div class="field"><span>${l}</span><div id="subs">${(o.subs||[]).map(subRow).join('')}</div><button type="button" class="sm" data-act="sub-add">+ Add</button></div>`;
  const inner=type==='select'?`<select name="${k}">${op.join('')}</select>`:type==='area'?`<textarea name="${k}">${v}</textarea>`:`<input name="${k}" type="${type}" value="${v}" ${type==='number'?'min="0"':''}>`;
  return`<label class="field"><span>${l}</span>${inner}</label>`}).join('');
 const existing=o.id&&S.items[o.id];
 $('#modal').innerHTML=`<form class="dialog" role="dialog" aria-modal="true"><h2>${existing||o.existing?'Edit':'New'} ${LABEL[kind]}</h2><div class="${kind==='task'||kind==='client'?'two':''}">${body}</div>${kind==='vision'?'<label class="field"><span>Your own photo (optional)</span><input type="file" id="vimg" accept="image/*"></label>'+btn('Use the original picture','vreset','type="button"'):''}<div class="mute" id="formerr"></div>
 <div class="actions">${existing?btn('Delete','delete','type="button"','danger')+(kind==='task'?btn(o.archived?'Unarchive':'Archive','archive','type="button"',''):''):''}${btn('Cancel','close','type="button"','')}<button class="pri" type="submit">Save</button></div></form>`;
 $('#modal input[name],#modal textarea')?.focus()}
function readForm(){const o={...M.o},f=$('#modal form');fields(M.kind,o).forEach(([k,,type])=>{if(type!=='subs')o[k]=f.elements.namedItem(k).value.trim()});
 if($('#subs'))o.subs=[...$('#subs').children].map(r=>({d:r.children[0].checked,t:r.children[1].value.trim()})).filter(s=>s.t);return o}
function closeForm(){M=null;$('#modal').innerHTML=''}
function ask(msg,yes,fn){M={kind:'confirm',fn};$('#modal').innerHTML=`<div class="dialog" role="alertdialog"><p>${esc(msg)}</p><div class="actions">${btn('Cancel','close','','')}${btn(esc(yes),'yes','','pri')}</div></div>`}

/* ---------- task logic ---------- */
function nextDate(t){const d=t.due;if(t.repeat==='weekly')return addDays(d,7);if(t.repeat==='monthly')return addMonths(d,1,t.anchor);let n=addDays(d,1);while(dow(n)>4)n=addDays(n,1);return n}
function saveTask(t){const p=prefs(),old=S.items[t.id];
 if(t.status==='Done'){if(!t.completedOn)t.completedOn=sdate()}else t.completedOn='';
 if(t.assignee&&t.assignee!==p.me&&!t.delegatedOn)t.delegatedOn=sdate();
 if(t.repeat&&t.repeat!=='none'){if(!t.due)t.due=sdate();if(!old||old.due!==t.due||!t.anchor)t.anchor=+t.due.slice(8);t.series=t.series||t.id}
 put(t);
 if(t.status==='Done'&&t.repeat&&t.repeat!=='none'&&(!old||old.status!=='Done')){const due=nextDate(t),id=t.series+'~'+due;
  if(!S.items[id])put({...t,id,due,status:'To Do',completedOn:'',top:false,archived:false,followUp:'',update:'',blockers:'',subs:(t.subs||[]).map(s=>({...s,d:false}))})}}
function change(id,patch,msg){const before=S.items[id];if(!before)return;const next={...before,...patch};if(next.kind==='task')saveTask(next);else put(next);render();if(msg)toast(msg,()=>put(before))}
function newItem(kind,data={}){const p=prefs(),base={id:uidGen(kind),kind};
 const def={task:{assignee:data.assignee??p.me,priority:'Normal',status:'To Do',repeat:'none',due:sdate(),subs:[],category:''},client:{status:'New',wh:''},note:{date:sdate()},goal:{area:'work',period:'week',week:monday(sdate()),quarter:'Q1',subs:[]},personal:{done:false},habit:{icon:'leaf',days:{}}}[kind];
 const o={...base,...def,...data};
 openForm(kind,o,n=>{if(!(n.title||n.client||n.ref))return'Enter a '+(kind==='client'?'client name or SO/INV':'title')+' first.';if(n.kind==='goal')n.week=monday(n.week||sdate());if(kind==='task')saveTask(n);else put(n)})}
function editItem(id){const o=S.items[id];if(!o)return;openForm(o.kind,o,n=>{if(!(n.title||n.client||n.ref))return'A name or title is required.';if(n.kind==='goal')n.week=monday(n.week||sdate());if(n.kind==='task')saveTask(n);else put(n)})}
const saveSetting=(k,v)=>put({id:'set-'+k,kind:'setting',v});
const setPref=(k,v)=>saveSetting('prefs',{...prefs(),[k]:v});

/* ---------- editable lists (team, categories) ---------- */
function listForm(k,old){openForm('name',{title:old||'',existing:!!old},n=>{const v=n.title,a=[...setting(k)];if(!v)return'Enter a name.';if(v!==old&&a.includes(v))return'That name already exists.';
 if(old){a[a.indexOf(old)]=v;retag(k,old,v)}else a.push(v);saveSetting(k,a)})}
function retag(k,from,to){const f=k==='team'?'assignee':'category';all('task').filter(t=>t[f]===from).forEach(t=>put({...t,[f]:to}));if(k==='team'&&prefs().me===from&&to)setPref('me',to)}

/* ---------- demo ---------- */
function loadDemo(){const d=sdate(),m=(kind,n,o)=>put({id:'demo-'+n,kind,demo:true,...o});
 m('client','c1',{client:'Demo Client A',ref:'SO-DEMO-1',sku:'DEMO-SKU',qty:'24',wh:'NC',status:'In transit',next:'Confirm arrival',followUp:d});
 [['Confirm demo shipment arrival','Karen','Critical','To Do',0],['Send demo order update','Zia','High','Waiting',-1],['Count demo stock','Jeff','Normal','Blocked',2],['Draft demo weekly report','Karen','Normal','In Progress',4]].forEach(([title,assignee,priority,status,o],i)=>m('task','t'+i,{title,assignee,priority,status,due:addDays(d,o),followUp:i===1?d:'',blockers:i===2?'Demo blocker':'',next:'Demo next action',repeat:'none',subs:[],category:'Orders',clientId:i<2?'demo-c1':''}));
 [['h1','Water','drop',3],['h2','Read','book',3],['h3','Move','run',2]].forEach(([n,title,ic,k])=>m('habit',n,{title,icon:ic,days:Object.fromEntries(Array.from({length:k},(_,i)=>[addDays(d,-i),true]))}));
 m('goal','g1',{title:'Demo weekly goal',area:'work',period:'week',week:monday(d),subs:[{t:'First milestone',d:true},{t:'Second milestone',d:false}]})}

/* ---------- backup ---------- */
function exportData(){const data=JSON.stringify({app:'bloom',version:1,exported:new Date().toISOString(),items:Object.values(S.items)},null,1),u=URL.createObjectURL(new Blob([data],{type:'application/json'})),l=document.createElement('a');
 l.href=u;l.download='bloom-backup-'+zoned(new Date(),'Asia/Manila').date+'.json';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Backup downloaded')}
const KINDS=['task','client','note','goal','personal','setting','shift','week','report','habit','mood','vision'];
function importData(text){let j;try{j=JSON.parse(text)}catch(e){return toast('That file is not a Bloom backup')}
 const items=j&&j.app==='bloom'&&Array.isArray(j.items)?j.items.filter(x=>x&&typeof x.id==='string'&&/^[\w.~:@+-]{1,150}$/.test(x.id)&&KINDS.includes(x.kind)&&(x.subs===undefined||Array.isArray(x.subs))):[];
 if(!items.length)return toast('No Bloom entries found in that file');
 ask(`Import ${items.length} entries? Entries with the same ID are replaced. Nothing else is removed.`,'Import',()=>{items.forEach(put);toast('Imported '+items.length+' entries')})}

/* ---------- events ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.matches('input,select'))return;const a=b.dataset.act,id=b.dataset.id,o=id&&S.items[id];
 if(a==='view'){if(M)closeForm();go(b.dataset.v)}
 else if(a==='more'){M={kind:'menu'};$('#modal').innerHTML=`<div class="dialog">${Object.entries(NAV).map(([k,l])=>`<p>${btn(l,'view',`data-v="${k}" style="width:100%"`,'')}</p>`).join('')}<div class="actions">${btn('Close','close','','')}</div></div>`}
 else if(a==='new'){const d=b.dataset,data={};if(d.due)data.due=d.due;if(d.assignee)data.assignee=d.assignee;if(d.client)data.clientId=d.client;if(d.note)data.noteId=d.note;if(d.area)data.area=d.area;newItem(d.kind,data)}
 else if(a==='edit')editItem(id)
 else if(a==='close'){if(M&&M.dirty&&!M.asking){M.asking=true;$('#formerr').textContent='You have unsaved changes. Tap Cancel again to discard them.'}else closeForm()}
 else if(a==='yes'){const fn=M.fn;closeForm();fn();render()}
 else if(a==='sub-add'){$('#subs').insertAdjacentHTML('beforeend',subRow({t:'',d:false}));$('#subs').lastElementChild.children[1].focus();M.dirty=true}
 else if(a==='sub-del'){b.parentElement.remove();M.dirty=true}
 else if(a==='delete'){const it=S.items[M.o.id];closeForm();if(it.source==='zoho'){saveTask({...it,archived:true,top:false});render();return toast('Zoho tasks are archived, not deleted, so they stay away',()=>put(it))}ask('Delete “'+(it.title||it.client||it.ref)+'”?','Delete',()=>{del(it.id);toast('Deleted',()=>put(it))})}
 else if(a==='archive'){const n=readForm();closeForm();const before=S.items[n.id];saveTask({...n,archived:!n.archived,top:false});render();toast(n.archived?'Unarchived':'Archived',()=>put(before))}
 else if(a==='pin'){if(!o.top&&tasks().filter(t=>open(t)&&t.top).length>=3)return toast('Three tasks are already pinned. Unpin one first.');change(id,{top:!o.top})}
 else if(a==='busy'){setPref('busy',!prefs().busy);if(prefs().busy)go('shift');else render()}
 else if(a==='theme'){const dark=prefs().theme==='dark'||(prefs().theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);setPref('theme',dark?'light':'dark');render()}
 else if(a==='retry'){retry();sync()}
 else if(a==='hv'){ui.hv=b.dataset.v;render()}
 else if(a==='hab'){const day=b.dataset.d;change(id,{days:{...o.days,[day]:!(o.days||{})[day]}})}
 else if(a==='starter'){[['1','Water','drop'],['2','Read','book'],['3','Move','run']].forEach(([n,title,ic])=>put({id:'habit-start'+n,kind:'habit',title,icon:ic,days:{}}));render()}
 else if(a==='mood'){const k='mood-'+sdate();put({id:k,kind:'mood',v:+b.dataset.n});render()}
 else if(a==='stripday'){ui.cur=b.dataset.d;ui.cv='day';go('calendar')}
 else if(a==='vision'){const cur=S.items[id]||{id,kind:'vision'};openForm('vision',{...cur,title:b.dataset.l,existing:true},n=>{if(!n.title)return'Enter a label.';put({id,kind:'vision',label:n.title,img:M.o.img||''})});const del_=$('#modal [data-act=delete]');if(del_)del_.remove()}
 else if(a==='vreset'){M.o.img='';M.dirty=true;$('#vimg').value='';$('#formerr').textContent='The original picture will be used after you save.'}
 else if(a==='logout'){if(Object.keys(S.pending).length)return toast('Some changes are not saved yet. Wait, or export a backup first.');try{await api('POST','/api/logout')}catch(err){return toast('Could not sign out. Check your connection.')}S.items={};Z.mail=[];Z.last=0;Z.configured=null;try{localStorage.removeItem(S.key)}catch(err){}S.mode='auth';render()}
 else if(a==='tv'){ui.tv=b.dataset.v;render()}
 else if(a==='cv'){ui.cv=b.dataset.v;render()}
 else if(a==='gt'){ui.gt=b.dataset.v;render()}
 else if(a==='step'){const n=+b.dataset.n,c=calCur();ui.cur=ui.cv==='month'?addMonths(c.slice(0,8)+'01',n):addDays(c,n*(ui.cv==='week'?7:1));render()}
 else if(a==='goto'){ui.cur=b.dataset.d;render()}
 else if(a==='day'){ui.cur=b.dataset.d;ui.cv='day';render()}
 else if(a==='plus'){change(id,{due:addDays(o.due,1)},'Rescheduled to '+fmt(addDays(o.due,1)))}
 else if(a==='clear'){ui.q='';ui.f={assignee:'',status:'',priority:'',category:'',archived:false};render()}
 else if(a==='fudone'){change(id,{followUp:''},'Follow-up cleared')}
 else if(a==='list-add')listForm(b.dataset.k)
 else if(a==='list-rename')listForm(b.dataset.k,b.dataset.n)
 else if(a==='list-remove'){const k=b.dataset.k,n=b.dataset.n;if(k==='team'&&n===prefs().me)return toast('Choose a different name for yourself in Settings first.');ask(`Remove “${n}”? Its tasks become ${k==='team'?'unassigned':'uncategorised'}.`,'Remove',()=>{const before=setting(k),had=all('task').filter(t=>t[k==='team'?'assignee':'category']===n);saveSetting(k,before.filter(x=>x!==n));retag(k,n,'');toast('Removed',()=>{saveSetting(k,before);had.forEach(put)})})}
 else if(a==='routine'){const r=setting('routines').find(x=>x.id===id);openForm('routine',r?{...r,rid:r.id,id:undefined,existing:true}:{title:'',phase:'start'},n=>{if(!n.title)return'Enter the routine.';const list=setting('routines'),item={id:n.rid||uidGen('r'),title:n.title,phase:n.phase};saveSetting('routines',n.rid?list.map(x=>x.id===n.rid?item:x):[...list,item])})}
 else if(a==='routine-del'){const before=setting('routines');ask('Remove this routine?','Remove',()=>{saveSetting('routines',before.filter(x=>x.id!==id));toast('Removed',()=>saveSetting('routines',before))})}
 else if(a==='report'){const w=b.dataset.w,key='report-'+w,write=()=>{const before=S.items[key];put({id:key,kind:'report',text:makeReport(w)});render();if(before)toast('Report regenerated',()=>put(before))};S.items[key]&&S.items[key].text?ask('Replace your edited report with a fresh one?','Regenerate',write):write()}
 else if(a==='copy'){const t=$('#report');if(!t.value)return toast('Generate the report first.');try{await navigator.clipboard.writeText(t.value);toast('Report copied')}catch(err){t.select();toast('Text selected. Copy it from your keyboard or menu.')}}
 else if(a==='export')exportData()
 else if(a==='import')$('#file').click()
 else if(a==='demo'){loadDemo();render();toast('Demo data loaded')}
 else if(a==='demo-del'){const d=Object.values(S.items).filter(x=>x.demo);if(!d.length)return toast('There is no demo data.');ask(`Remove ${d.length} demo entries?`,'Remove',()=>{d.forEach(x=>del(x.id));toast('Demo data removed',()=>d.forEach(put))})}
});
document.addEventListener('submit',async e=>{e.preventDefault();
 if(e.target.id==='login'){const err=$('#loginerr');err.textContent='Signing in…';try{await api('POST','/api/login',{password:$('#pw').value});document.activeElement.blur();S.mode='loading';$('#app').innerHTML='<p class="boot">Loading your planner…</p>';sync()}catch(x){err.textContent=x.status?x.message:'Cannot reach the server.'}return}
 if(!M||!M.onSave)return;const err=M.onSave(readForm());if(err){$('#formerr').textContent=err;return}closeForm();render();toast(S.mode==='cloud'?'Saving…':'Saved on this device')});
document.addEventListener('change',e=>{const t=e.target,a=t.dataset.act,id=t.dataset.id;
 if(t.id==='vimg'&&t.files[0]){const img=new Image(),u=URL.createObjectURL(t.files[0]);img.onload=()=>{const k=Math.min(1,600/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);if(M){M.o.img=cv.toDataURL('image/jpeg',.8);M.dirty=true;$('#formerr').textContent='Photo ready. Tap Save.'}};img.onerror=()=>{if(M)$('#formerr').textContent='That picture could not be read.'};img.src=u;return}
 if(t.closest('#modal'))return;
 if(a==='done'){const o=S.items[id];change(id,{status:t.checked?'Done':'To Do'},t.checked?'Completed':'Reopened')}
 else if(a==='status')change(id,{status:t.value},'Moved to '+t.value)
 else if((a==='move')&&t.value)change(id,{due:t.value},'Rescheduled to '+fmt(t.value))
 else if(a==='fudate')change(id,{followUp:t.value},'Follow-up updated')
 else if(a==='tick'){const k=t.dataset.key,o=S.items[k]||{id:k,kind:k.split('-')[0]};put({...o,done:{...o.done,[id]:t.checked}})}
 else if(a==='milestone'){const g=S.items[id];change(id,{subs:g.subs.map((s,i)=>i===+t.dataset.i?{...s,d:t.checked}:s)})}
 else if(a==='pdone')change(id,{done:t.checked})
 else if(a==='habday'){const o=S.items[id];change(id,{days:{...o.days,[sdate()]:t.checked}})}
 else if(t.dataset.filter){ui.f[t.dataset.filter]=t.type==='checkbox'?t.checked:t.value;$('#results').innerHTML=results()}
 else if(t.dataset.pref){const k=t.dataset.pref,v=t.type==='checkbox'?t.checked:t.value;if(!v&&t.type==='time')return;saveSetting('prefs',{...prefs(),[k]:v,...(k==='start'||k==='end'?{hoursSet:true}:{})});t.blur();render()}
 else if(t.id==='rweek'&&t.value){ui.rw=monday(t.value);t.blur();render()}
 else if(t.id==='file'&&t.files[0]){t.files[0].text().then(importData);t.value=''}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.closest('#modal')){if(M)M.dirty=true;return}
 if(t.id==='search'){ui.q=t.value;$('#results').innerHTML=results()}
 else if(t.dataset.text){const k=t.dataset.text,o=S.items[k]||{id:k,kind:k.split('-')[0]};put({...o,[t.dataset.field]:t.value})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M)document.querySelector('#modal [data-act=close]')?.click()});
let dragId=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest?.('[data-drag]');if(!el)return;dragId=el.dataset.drag;e.dataTransfer.setData('text/plain',dragId)});
const zone=e=>e.target.closest?.('[data-drop],[data-status]');
document.addEventListener('dragover',e=>{const z=zone(e);if(z&&dragId){e.preventDefault();z.classList.add('over')}});
document.addEventListener('dragleave',e=>zone(e)?.classList.remove('over'));
document.addEventListener('drop',e=>{const z=zone(e);if(!z||!dragId)return;e.preventDefault();const id=dragId;dragId=null;
 if(z.dataset.status)change(id,{status:z.dataset.status},'Moved to '+z.dataset.status);else change(id,{due:z.dataset.drop},'Rescheduled to '+fmt(z.dataset.drop))});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(NAV[v]&&v!==ui.view)go(v)});
const refresh=()=>{if(!typing()||S.mode==='auth')render();else paintStatus();if(S.mode==='cloud')setTimeout(zohoSync,0)};
setInterval(()=>{if(!['cloud','local'].includes(S.mode))return;const d=sdate(),c=$('#clock');if(!typing()&&!M)render();else if(c){const p=prefs();c.textContent=zoned(new Date(),'Asia/Manila').time+' Manila'+(p.ny?' · '+zoned(new Date(),'America/New_York').time+' New York':'')}
 tasks().filter(t=>open(t)&&t.due===d&&t.time===zoned(new Date(),'Asia/Manila').time).forEach(t=>toast('Due now: '+t.title))},60000);
ui.view=NAV[location.hash.slice(1)]?location.hash.slice(1):'shift';
connect(refresh);
