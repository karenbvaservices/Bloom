'use strict';
/* Zoho → Bloom, one way. A Zoho field overwrites Bloom only when it changed in Zoho, so your own edits stay. */
const Z={configured:null,busy:false,mail:[],error:'',mailError:'',last:0,partial:false};
function mergeZoho(list){let added=0;
 for(const r of list){const id='zoho-'+r.id,old=S.items[id],seen={title:r.title,due:r.due,priority:r.priority,done:r.done,notes:r.notes,subs:r.subs||null};
  if(!old){if(r.done)continue;added++;saveTask({id,kind:'task',source:'zoho',z:seen,title:r.title,due:r.due,priority:r.priority,status:'To Do',notes:r.notes,subs:r.subs||[],assignee:prefs().me,category:'Zoho',repeat:'none'});continue}
  const was=old.z||{},next={...old,z:{...seen,subs:r.subs||was.subs||null}};let changed=false;
  for(const k of ['title','due','priority','notes'])if(seen[k]!==was[k]){next[k]=seen[k];changed=true}
  if(seen.done!==was.done){next.status=seen.done?'Done':'To Do';changed=true}
  if(r.subs&&JSON.stringify(r.subs)!==JSON.stringify(was.subs)){next.subs=r.subs;changed=true}
  if(changed)saveTask(next)}
 return added}
async function zohoSync(manual){if(Z.busy||S.mode!=='cloud')return;if(!manual&&Date.now()-Z.last<290000)return;Z.busy=true;Z.last=Date.now();
 try{const t=await api('GET','/api/zoho?what=tasks');Z.configured=t.configured;Z.error='';
  if(t.configured){const n=mergeZoho(t.tasks);Z.partial=t.partial;Z.synced=zoned(new Date(),'Asia/Manila').time;if(manual)toast(n?n+' new Zoho tasks':'Zoho ToDos are up to date')}}
 catch(e){Z.error=e.message||'Could not reach Zoho'}
 if(Z.configured!==false){try{const m=await api('GET','/api/zoho?what=mail');Z.configured=m.configured;Z.mail=m.mail||[];Z.mailError=''}catch(e){Z.mailError=e.message||'Could not reach Zoho Mail'}}
 Z.busy=false;if(!typing()&&!M)render()}
function zohoCard(){if(Z.configured===false)return card(icon('book')+' Zoho',empty('Not connected yet. See README.md, “Connect Zoho”.'));
 const rows=Z.mail.map(m=>`<div class="item"><div class="grow"><b>${esc(m.subject)}</b><div class="mute">${esc(m.from)} · ${m.received?esc(fmt(zoned(new Date(m.received),'Asia/Manila').date)):''}</div><div class="mute">${esc(m.summary)}</div>${chip(m.why,'r')}</div>${S.items['mail-'+m.id]?chip('In tasks'):btn('Make task','mailtask',`data-id="${esc(m.id)}"`)}</div>`).join('');
 return card(icon('book')+' Important Zoho mail',`${Z.error?`<div class="banner">ToDos: ${esc(Z.error)}</div>`:''}${Z.mailError?`<div class="banner">Mail: ${esc(Z.mailError)}</div>`:rows||empty(Z.busy||!Z.last?'Checking Zoho…':'No flagged emails in your inbox.')}<p class="mute">${Z.synced?'ToDos synced '+esc(Z.synced)+' Manila. ':''}${Z.partial?'Some subtasks could not be loaded. ':''}Read-only: finishing a task here does not finish it in Zoho.</p><a href="https://mail.zoho.com" target="_blank" rel="noopener">Open Zoho Mail ↗</a>`,btn('Sync now','zsync'))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.act==='zsync'){toast('Syncing Zoho…');zohoSync(true)}
 if(b.dataset.act==='mailtask'){const m=Z.mail.find(x=>x.id===b.dataset.id);if(m)newItem('task',{id:'mail-'+m.id,title:m.subject,next:'Reply to '+m.from,category:'Zoho'})}});
setInterval(()=>{if(!document.hidden)zohoSync()},60000);
