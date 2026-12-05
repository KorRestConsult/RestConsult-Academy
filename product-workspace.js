/* Independent, local product sandbox. Uses the existing Academy engine. */
(function(){
 'use strict';
 const seedVersion=1;
 const people=[
  {id:'e1',name:'Алексей Воронов',role:'Официант',pin:'1111',active:true,attestations:[]},
  {id:'e2',name:'Анна Морозова',role:'Официант',pin:'2222',active:true,attestations:[]},
  {id:'e3',name:'Максим Орлов',role:'Бармен',pin:'3333',active:true,attestations:[]},
  {id:'e4',name:'Софья Лебедева',role:'Официант',pin:'4444',active:true,attestations:[]}
 ].map(e=>({...e,phone:'',tg:'',start:'2026-12-01',photo:''}));
 if(state.productSeedVersion!==seedVersion){
  state={...initial(),productSeedVersion:seedVersion,employees:people,managerPin:'0000',auth:null,role:null,route:'roles',filter:'Все',assignedTests:[],testResults:[],practiceHistory:[],testAssignmentSchemaVersion:2,compactDemo:false};
  save();
 }
 state.compactDemo=false;
 localStorage.setItem('ra-tour:optout','1');
 window.RAOnboarding?.skip();
 const knowledge=[
  ['Концепция','ЛИПА — вымышленный городской ресторан современной европейской кухни. Наш стиль: спокойный, внимательный сервис без навязчивости.'],
  ['Встреча гостя','Поприветствуйте гостя, уточните бронь или предпочтения по столу, проводите к месту и предложите меню.'],
  ['Приём заказа','Уточните пожелания, последовательность подачи и ограничения по составу. Повторите заказ перед отправкой на кухню.'],
  ['Знание меню','Рекомендация: основной ингредиент, текстура, вкус, подача и уместная пара. Не придумывайте отсутствующие сведения.'],
  ['Аллергены','При сообщении об аллергии уточните состав и риск перекрёстного контакта у ответственного сотрудника кухни. Не обещайте отсутствие аллергена без проверки.'],
  ['Работа с замечаниями','Выслушайте гостя, уточните проблему, сообщите управляющему, согласуйте решение и вернитесь к гостю с ответом.'],
  ['Завершение визита','Уточните, всё ли понравилось, своевременно принесите счёт и поблагодарите гостя за визит.']
 ];
 window.lipaKnowledge=function(){
  if(!['manager','staff'].includes(state.auth))return;
  const staff=state.auth==='staff',id=current()?.id;
  const checked=staff?(state.lipaKnowledgeRead?.[id]||[]):[];
  const html='<div class="modal-head"><div><div class="kicker">ЛИПА · База знаний</div><h2>Стандарты ресторана</h2><p>Учебная редакция для проверки методологии</p></div><button class="closebtn" onclick="closeModal()">×</button></div><div class="lipa-knowledge">'+knowledge.map((k,i)=>'<div class="fact wide"><span>'+esc(k[0])+'</span><b>'+esc(k[1])+'</b>'+(staff?'<div style="margin-top:8px"><label><input type="checkbox" '+(checked.includes(i)?'checked':'')+' onchange="lipaRead('+i+',this.checked)"> Изучено</label></div>':'')+'</div>').join('')+'</div>';
  openModal(html);
 };
 window.lipaRead=function(i,on){
  if(state.auth!=='staff'||!Number.isInteger(i)||i<0||i>=knowledge.length)return;
  state.lipaKnowledgeRead ||= {};
  const id=current().id,s=new Set(state.lipaKnowledgeRead[id]||[]);
  if(on)s.add(i);else s.delete(i);
  state.lipaKnowledgeRead[id]=[...s];save();
 };
 const section=()=>'<section class="section section-lined"><div class="section-title"><span>•</span><div><h2>База знаний</h2><p>Концепция и стандарты обслуживания ресторана</p></div></div><button class="card area-card" onclick="lipaKnowledge()"><div class="area-top"><div><span class="badge">Учебные материалы</span><h3>Стандарты ЛИПА</h3></div><b>→</b></div></button></section>';
 const previousStaff=staffHome;staffHome=function(){return previousStaff.apply(this,arguments)+section()};
 const previousManager=managerHome;managerHome=function(){return previousManager.apply(this,arguments)+section()};
 roleCards=function(){
  const roles=[['Управляющий','Команда · аттестации · контроль'],['Официант','Меню · тренировки · стандарты'],['Бармен','Бар · обучение · задания']];
  return '<section class="managerhero role-intro"><div class="kicker">KORREST AI · Учебный ресторан</div><h1>ЛИПА</h1><p>Самостоятельная работа в академии ресторана.</p><div class="notice lipa-workspace-note">Вымышленное заведение. Все материалы и результаты в этом кабинете учебные; изменения сохраняются только в вашем браузере.</div><div class="lipa-role-links"><a class="ghost" href="./">К демонстрации</a></div></section><section class="section role-section"><div class="role-grid">'+roles.map((r,i)=>'<button class="role-card" onclick="openRole('+esc(JSON.stringify(r[0]))+')"><span class="role-no">0'+(i+1)+'</span><div><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></div><span class="role-arrow">→</span></button>').join('')+'</div></section>';
 };
 openRole=function(role){
  if(!['Управляющий','Официант','Бармен'].includes(role))return;
  closeModal();state.auth=null;state.role=role;state.compactDemo=false;state.demoHandoff=null;state.studyAssignmentId=null;state.resumeStudyAssignmentId=null;state.slowSelfQuiz=null;
  state.route=role==='Управляющий'?'manager-pin':'staff-select';save();render();
 };
 selectStaff=function(id){
  const employee=activeEmployees().find(e=>e.id===id&&e.role===state.role);
  if(!employee)return;state.currentEmployee=id;state.auth=null;state.route='staff-pin';save();render();
 };
 const previousCard=menuCard;
 menuCard=function(x){
  if(x.photo)return previousCard(x);
  return '<button class="menu-card lipa-menu-card" onclick="openMenu(\''+esc(x.id)+'\')"><div class="photo"><span class="lipa-menu-mark" aria-hidden="true">Л</span><span class="tag">'+esc(x.block)+'</span></div><div class="menubody"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><div class="menumeta"><span>'+esc(x.price)+'</span><span>'+esc(x.weight||x.volume||'')+'</span></div></div></button>';
 };
 window.RASalesIntro={show:()=>location.assign('./'),hide:()=>{}};
 // Prevent a demonstration reset from wiping this workspace.
 window.restartAcademyTour=()=>location.assign('./');
 save();render();
})();
