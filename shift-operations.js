(function(){
const lists=window.RAShiftLists,roles={hall:'Зал',bar:'Бар'};
const role=()=>state.auth==='manager'?'hall':current()?.role==='Бармен'?'bar':'hall';
const book=()=>{state.shiftChecks ||= {};const d=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());return state.shiftChecks[d] ||= {}};
const highlights={hall:[[0,1],[0,2],[0,6],[0,12],[1,6],[2,6]],bar:[[0,2],[0,4],[0,6],[0,8],[1,7],[2,7]]};
const allRows=k=>lists[k].sections.flatMap((s,i)=>s.items.map((x,j)=>({id:k+'-'+i+'-'+j,x,i,j})));
const visibleRows=k=>state.compactDemo?highlights[k].map(([i,j])=>({id:k+'-'+i+'-'+j,x:lists[k].sections[i].items[j],i,j})):allRows(k);
const items=k=>visibleRows(k).map(r=>r.id);
const count=k=>items(k).filter(id=>book()[id]).length+'/'+items(k).length;
const tile=(a,b,c,d)=>'<button class="ra-ops-tile" onclick="'+d+'"><span>'+a+'</span><strong>'+b+'</strong><small>'+c+'</small></button>';
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const sales={e1:{amount:46600,checks:20,plan:60000},e2:{amount:69800,checks:30,plan:90000},e4:{amount:70000,checks:30,plan:90000}};
const personal=e=>sales[e?.id]||null;
const personalRows=d=>d?rows([['Личные продажи',money(d.amount)],['Личный план',money(d.plan)],['Выполнение плана',Math.round(d.amount/d.plan*100)+'%'],['Средний чек',money(Math.round(d.amount/d.checks))],['Количество чеков',String(d.checks)]]):'<p>Нет демонстрационных данных по сотруднику.</p>';
function panel(){
const manager=state.auth==='manager';
return '<section class="ra-ops section"><h2>Рабочая смена</h2><div class="ra-ops-grid">'+(manager?tile('Выручка','186 400 ₽','Демо · сегодня','raOpsFinance()')+tile('План продаж','78%','Демо · план 240 000 ₽','raOpsFinance()')+tile('Чек-листы','Зал '+count('hall'),state.compactDemo?'Контроль стандартов':'Бар '+count('bar'),'raOpsChecks()')+tile('График команды','Смены','Демо','raOpsSchedule()'):tile('Чек-лист',count(role()),roles[role()]+' · сегодня','raOpsChecks()')+tile('Мой график','Месяц','Смены и часы · демо','raOpsSchedule()')+tile('Мои продажи',personal(current())?money(personal(current()).amount):'—','Демо · за смену','raOpsFinance()')+tile('Начислено',current().id==='e1'?'28 500 ₽':'—','Демо · за месяц','raOpsFinance()'))+'</div></section>';
}
function modal(title,body){openModal('<div class="modal-head"><div><div class="kicker">Рабочая смена · демо</div><h2>'+title+'</h2></div><button class="closebtn" onclick="closeModal()">×</button></div>'+body)}
const allowed=k=>!!roles[k]&&(state.auth==='manager'||state.auth==='staff'&&role()===k);
const writable=k=>allowed(k)&&state.auth==='staff';
window.raOpsChecks=function(k=state.auth==='manager'?'hall':role()){
if(!allowed(k))return;
let h=state.auth==='manager'?Object.keys(roles).map(r=>'<button class="ghost" data-shift-role="'+r+'">'+roles[r]+' '+count(r)+'</button>').join(' '):'';
h+='<h3>'+roles[k]+' · '+count(k)+'</h3>';
const row=({id,x})=>{const v=book()[id];return '<label class="ra-check-item"><input type="checkbox" data-shift-id="'+id+'" '+(v?'checked ':'')+(writable(k)?'':'disabled')+'><span>'+esc(x.text)+(x.time?'<small>'+esc(x.time)+'</small>':'')+(x.note?'<small>'+esc(x.note)+'</small>':'')+(v?'<small>'+esc(v.name)+' · '+esc(v.time)+'</small>':'')+'</span></label>'};
h+=state.compactDemo?'<p>Пример ключевых задач смены.</p><div class="ra-check-phase">'+visibleRows(k).map(row).join('')+'</div>':lists[k].sections.map((s,i)=>'<details class="ra-check-phase" '+(i===0?'open':'')+'><summary>'+esc(s.title)+'</summary>'+allRows(k).filter(r=>r.i===i).map(row).join('')+'</details>').join('');
modal('Чек-листы',h);
const m=document.getElementById('modal');
m.querySelectorAll('[data-shift-role]').forEach(b=>b.onclick=()=>raOpsChecks(b.dataset.shiftRole));
m.querySelectorAll('[data-shift-id]').forEach(b=>b.onchange=()=>{if(!writable(k))return;const id=b.dataset.shiftId,top=m.scrollTop,opened=[...m.querySelectorAll('details')].map(d=>d.open);if(b.checked)book()[id]={name:state.auth==='manager'?'Управляющий':current().name,time:new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'}).format(new Date())};else delete book()[id];save();render();raOpsChecks(k);[...m.querySelectorAll('details')].forEach((d,i)=>d.open=opened[i]);m.scrollTop=top});
};
const rows=xs=>xs.map(x=>'<div class="ra-ops-row"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join('');
window.raOpsFinance=function(){
 if(state.auth==='manager'){
 const team=Object.keys(sales).map(id=>({e:state.employees.find(e=>e.id===id),d:sales[id]})).filter(x=>x.e);
 const revenue=team.reduce((sum,x)=>sum+x.d.amount,0),checks=team.reduce((sum,x)=>sum+x.d.checks,0),plan=team.reduce((sum,x)=>sum+x.d.plan,0);
 return modal('Продажи ресторана','<p>Демонстрационные данные · интеграция с iiko не подключена.</p>'+rows([['Выручка',money(revenue)],['План',money(plan)],['Выполнение',Math.round(revenue/plan*100)+'%'],['Средний чек',money(Math.round(revenue/checks))],['Количество чеков',String(checks)],['Кухня','125 000 ₽'],['Бар','61 400 ₽']])+'<h3>Личные продажи сотрудников</h3>'+team.map(({e,d})=>'<div class="ra-ops-row"><span><b>'+esc(e.name)+'</b><small style="display:block">Средний чек '+money(Math.round(d.amount/d.checks))+' · '+d.checks+' чеков</small></span><b>'+money(d.amount)+'</b></div>').join(''))
 }
 if(state.auth==='staff'){
 const d=personal(current());
 return modal('Мои продажи и начисления','<p>Демонстрационные данные · интеграция с iiko не подключена.</p><h3>Моя смена</h3>'+personalRows(d)+'<h3>Начисления за месяц</h3>'+(current().id==='e1'?rows([['За месяц','28 500 ₽'],['Оклад / часы','24 000 ₽'],['Бонусы','4 500 ₽']]):'<p>Нет демонстрационных данных по начислениям.</p>'))
 }
};
function scheduleMonth(offset=0){
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
 const [year,month]=now.split('-').map(Number),first=new Date(Date.UTC(year,month-1+offset,1)),y=first.getUTCFullYear(),m=first.getUTCMonth();
 const total=new Date(Date.UTC(y,m+1,0)).getUTCDate(),pad=(first.getUTCDay()+6)%7;
 const title=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).format(first);
 let shifts=0,hours=0;
 const days=Array.from({length:total},(_,i)=>{
  const d=i+1,cycle=(d-1)%4,h=cycle===0?12:cycle===1?14:0;
  if(h){shifts++;hours+=h}
  const iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  return '<div class="ra-month-day '+(h?'working':'rest')+(iso===now?' today':'')+'" aria-label="'+d+' '+(h?h+' часов':'выходной')+'"><b>'+d+'</b><span>'+(h?h+' ч':'—')+'</span></div>'
 }).join('');
 modal('Мой график','<section class="ra-month-schedule"><p>Демонстрационный график · данные не подключены к учётной системе.</p><div class="ra-month-head"><button class="ghost" aria-label="Предыдущий месяц" onclick="raOpsSchedule('+ (offset-1) +')">‹</button><h3>'+esc(title)+'</h3><button class="ghost" aria-label="Следующий месяц" onclick="raOpsSchedule('+ (offset+1) +')">›</button></div><div class="ra-month-summary"><div><span>Рабочие смены</span><strong>'+shifts+'</strong></div><div><span>Часов за месяц</span><strong>'+hours+'</strong></div></div><div class="ra-month-grid">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<div class="ra-month-week">'+d+'</div>').join('')+'<div class="ra-month-empty"></div>'.repeat(pad)+days+'</div><p class="ra-month-legend"><span>●</span> Рабочая смена · часы &nbsp; — Выходной</p></section>');
}
// Manager-only static monthly calendar. Reuse the current roster's demonstration hours.
function teamMonth(offset=0,filter='all',employeeId=''){
 if(state.auth!=='manager')return;
 offset=Math.max(-120,Math.min(120,Math.trunc(Number(offset)||0)));
 if(!['all','hall','bar'].includes(filter))filter='all';
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
 const [year,month]=now.split('-').map(Number),first=new Date(Date.UTC(year,month-1+offset,1)),y=first.getUTCFullYear(),m=first.getUTCMonth();
 const days=new Date(Date.UTC(y,m+1,0)).getUTCDate(),pad=(first.getUTCDay()+6)%7;
 const title=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).format(first);
 const employees=activeEmployees();
 const visible=employees.filter(e=>filter==='all'||e.role===(filter==='hall'?'Официант':'Бармен'));
 const person=visible.find(e=>e.id===employeeId)||null;
 const selected=person?[person]:visible;
 const shift=(e,d)=>{const cycle=(d-1+Math.max(0,employees.findIndex(x=>x.id===e.id)))%4;return cycle===0?12:cycle===1?14:0};
 const dateKey=d=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 let shifts=0,hours=0;
 const model=Array.from({length:days},(_,i)=>{
  const d=i+1,working=selected.map(e=>({e,h:shift(e,d)})).filter(x=>x.h);
  const h=working.reduce((sum,x)=>sum+x.h,0);shifts+=working.length;hours+=h;
  return {d,working,h};
 });
 const colorMode=selected.length<=1?'personal':filter==='all'&&new Set(selected.map(e=>e.role)).size>1?'department':'staffing';
 const lightShift=working=>colorMode==='department'?new Set(working.map(x=>x.e.role)).size===1:colorMode==='staffing'&&working.length===1;
 const cells=model.map(({d,working,h})=>{
  const label=person?(h?h+' ч':'Выходной'):(working.length?working.length+' чел. · '+h+' ч':'Нет смен');
  return '<button type="button" data-tm-day="'+d+'" class="ra-month-day '+(h?(lightShift(working)?'working ra-tm-light-shift':'working'):'rest')+(dateKey(d)===now?' today':'')+'" aria-label="'+esc(d+' '+title+' · '+label)+'" aria-pressed="false"><b>'+d+'</b><span>'+(person?(h?h+' ч':'—'):(working.length?working.length+' чел.':'—'))+'</span>'+(!person&&working.length?'<small>'+h+' ч</small>':'')+'</button>';
 }).join('');
 const filters=[['all','Все'],['hall','Официанты'],['bar','Бармены']].map(([key,label])=>'<button type="button" class="ra-tm-filter '+(key===filter?'on':'')+'" aria-pressed="'+(key===filter)+'" data-tm-filter="'+key+'">'+label+'</button>').join('');
 const options='<option value="">'+(filter==='all'?'Вся команда':'Все выбранной должности')+'</option>'+visible.map(e=>'<option value="'+esc(e.id)+'"'+(person?.id===e.id?' selected':'')+'>'+esc(e.name)+' · '+esc(e.role)+'</option>').join('');
 const prev=offset<=-120?' disabled':'',next=offset>=120?' disabled':'';
 const grid=selected.length?'<div class="ra-month-grid ra-tm-calendar-grid">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<div class="ra-month-week">'+d+'</div>').join('')+'<div class="ra-month-empty" aria-hidden="true"></div>'.repeat(pad)+cells+'</div><p class="ra-tm-hint">'+(person?'Зелёный — рабочая смена, светлый — выходной.':'В каждой дате — сотрудники на смене и их общие часы.')+' Нажмите на день, чтобы посмотреть подробнее.</p><div class="ra-tm-day-detail" hidden aria-live="polite"></div>':'<div class="empty">Нет сотрудников выбранной должности</div>';
 const legend=colorMode==='department'?'<span><i class="working"></i> Несколько подразделений</span><span><i class="light-shift"></i> Одно подразделение</span>':colorMode==='staffing'?'<span><i class="working"></i> 2+ сотрудника</span><span><i class="light-shift"></i> 1 сотрудник</span>':'<span><i class="working"></i> Смена</span>';
 const content='<section class="ra-team-month ra-tm-static"><div class="ra-tm-head"><div class="ra-tm-month"><button class="ghost" type="button" aria-label="Предыдущий месяц" data-tm-offset="'+(offset-1)+'"'+prev+'>‹</button><h3>'+esc(title)+'</h3><button class="ghost" type="button" aria-label="Следующий месяц" data-tm-offset="'+(offset+1)+'"'+next+'>›</button></div><div class="ra-tm-filters" aria-label="Должность">'+filters+'</div><div class="ra-tm-person"><label for="raTmEmployee">График сотрудника</label><select id="raTmEmployee">'+options+'</select></div><div class="ra-tm-summary"><div><span>Сотрудники</span><strong>'+selected.length+'</strong></div><div><span>Смены всего</span><strong>'+shifts+'</strong></div><div><span>Часы всего</span><strong>'+hours+'</strong></div></div></div>'+grid+'<div class="ra-tm-legend">'+legend+'<span><i class="rest"></i>Выходной</span><span><i class="today"></i>Сегодня</span></div><p class="ra-tm-demo">Демонстрационные данные · iiko не подключена.</p></section>';
 modal('График команды',content);
 const panel=document.getElementById('modal')?.querySelector('.ra-tm-static');
 if(!panel)return;
 panel.querySelectorAll('[data-tm-offset]').forEach(b=>b.onclick=()=>teamMonth(Number(b.dataset.tmOffset),filter,person?.id||''));
 panel.querySelectorAll('[data-tm-filter]').forEach(b=>b.onclick=()=>teamMonth(offset,b.dataset.tmFilter,''));
 panel.querySelector('#raTmEmployee').onchange=e=>teamMonth(offset,filter,e.target.value);
 panel.querySelectorAll('[data-tm-day]').forEach(b=>b.onclick=()=>{
  const day=model[Number(b.dataset.tmDay)-1],detail=panel.querySelector('.ra-tm-day-detail');
  if(!day||!detail)return;
  panel.querySelectorAll('[data-tm-day]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const list=day.working.map(({e,h})=>'<div><span>'+esc(e.name)+'</span><b>'+h+' ч</b></div>').join('');
  detail.innerHTML='<h4>'+esc(day.d+' '+new Intl.DateTimeFormat('ru-RU',{day:undefined,month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(y,m,day.d))))+'</h4>'+(list||'<p>Выходной · нет рабочих смен</p>');
  detail.hidden=false;
 });
}
window.raOpsSchedule=(offset=0,filter='all',employeeId='')=>state.auth==='manager'?(state.compactDemo?modal('График команды','<p>Демо-данные · iiko не подключена.</p>'+rows(activeEmployees().map((e,i)=>[e.name,i===1?'Выходной':'12:00–23:00']))):teamMonth(offset,filter,employeeId)):scheduleMonth(Number(offset)||0);
const base=render;render=function(){base();if(state.auth&&state.route==='home')document.getElementById('root').insertAdjacentHTML('beforeend',panel())};
const restart=window.restartAcademyTour;window.restartAcademyTour=function(){state.shiftChecks={};return restart.apply(this,arguments)};
render();
})();