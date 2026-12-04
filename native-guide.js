(function(){
const guided=()=>!!state.compactDemo;
const handoffKey='ra-guide-waiter-active';
function rememberHandoff(){try{sessionStorage.setItem(handoffKey,'1')}catch(e){}}
function clearHandoff(){try{sessionStorage.removeItem(handoffKey)}catch(e){}}
function recoverHandoff(){
 if(localStorage.getItem('ra-tour:optout')==='1'&&!state.compactDemo){clearHandoff();return}
 if(!['staff-pin','home','learn','assigned-test','assigned-test-result','assigned-attestation','assigned-attestation-result','slow-self-quiz'].includes(state.route)||!(state.auth==='staff'||state.route==='staff-pin'))return;
 try{if(sessionStorage.getItem(handoffKey)==='1'&&!state.guideStaffDone&&!state.compactDemo){state.compactDemo=true;state.compactVersion=9;state.guideManagerDone=true;save()}}catch(e){}
}
const task=k=>state.assignedTests.find(t=>t.employeeId==='e1'&&t.assignmentType===k);
const modal=()=>document.getElementById('modalWrap').classList.contains('open');
const step=(sel,title,desc,n)=>({sel,title,desc,n});
function currentStep(){
 const id=state.currentEmployee||'e1',t=state.assignedTests.find(x=>x.employeeId===id&&x.assignedByManager&&x.itemId&&x.assignmentType==='training'&&x.block==='Салаты')||(state.auth==='staff'?state.assignedTests.find(x=>x.employeeId===id&&x.workflowPreparation&&x.block==='Салаты'):null),a=state.assignedTests.find(x=>x.employeeId===id&&x.assignmentType==='attestation'&&x.block==='Салаты'),m=modal(),r=state.route;
 if(r==='roles'){
  if(state.guideManagerDone&&!state.guideStaffDone)return step('.role-card:nth-child(2)','Теперь вы — официант','Задание уже сохранено. Войдите в персональный кабинет и увидите работу системы глазами сотрудника.',1);
  return step('.role-card:first-child','Начнём с управляющего','Вы — управляющий ресторана. Посмотрите, как контролировать продажи, знания команды и стандарты смены. Откройте кабинет.',1)
 }
 if(r==='manager-pin')return step('.pin-keypad','Доступ управляющего','Введите демонстрационный PIN: 0000. Управление доступно только после входа.',1);
 if(r==='staff-select')return step('.staff-select-card[onclick*="e1"]','Выберите сотрудника','Личный кабинет хранит задания, знания и рабочий график.',1);
 if(r==='staff-pin')return step('.pin-keypad','Персональный вход','Введите демонстрационный PIN: '+(current().pin||'1111')+'. Официант не видит управление командой.',1);
 if(state.auth==='manager'){
  if(!state.guideSales)return m?step('#modal .closebtn','Коммерческие показатели','От выручки ресторана до личного результата каждого официанта. План, средний чек и продажи помогают выявлять точки роста и оценивать эффект обучения.',2):step('.ra-ops-tile[onclick="raOpsFinance()"]','Управление продажами','Управляющий видит выручку ресторана и личные продажи каждого сотрудника: обучение становится инструментом управления коммерческим результатом.',2);
  if(!state.guideManagerCheck){
   if(m){
    const bar=document.querySelector('#modal [data-shift-role="bar"]');
    if(bar&&!state.guideCheckedBar)return step('#modal [data-shift-role="bar"]','Контроль бара','Управляющий видит выполнение чек-листа каждого подразделения.',3);
    return step('#modal .closebtn','Единый контроль','Готовность подразделений и история выполнения в одном месте. Закройте чек-листы.',3)
   }
   if(r==='employee-detail')return step('.backline button','Команда','Вернитесь к обзору команды.',3);
   return step('.ra-ops-tile[onclick="raOpsChecks()"]','Чек-листы подразделений','Контроль готовности зала и бара: видно, что выполнено, кем и когда.',3)
  }
  if(!t){
   if(m&&document.querySelector('#modal .ra-dish-choice'))return step('#modal .ra-dish-choice','Выберите салат','Назначьте сотруднику тест по одному конкретному блюду из списка.',6);
   if(r!=='employee-detail')return step('.employee-compact[data-employee-id="e1"]','Рейтинг команды','Общий уровень виден сразу. Откройте сотрудника и найдите раздел, требующий обучения.',4);
   if(!document.querySelector('[data-demo-salads].open'))return step('[data-demo-salads] .knowledge-row','Диагностика знаний','Откройте раздел «Салаты». Управляющий видит знания по каждому разделу.',5);
   return step('[data-demo-salads] button[onclick^="raChooseDish"]','Назначение теста','Нажмите «Тест по блюду» и выберите один салат. Сотрудник получит задание именно по этой позиции.',6)
  }
  if(state.assignedTests.some(x=>x.requestStatus==='requested'))return step('[data-request-assign]','Запрос на аттестацию','Официант изучил весь раздел и подтвердил готовность. Назначьте итоговую проверку.',6);
  if(state.assignedTests.some(x=>x.assignmentType==='attestation'&&x.status==='submitted'))return m?step('[data-review-accept]','Подтверждение','Оцените практические навыки и подтвердите аттестацию. Только после этого меняется рейтинг.',6):step('[data-review-open]','Результат получен','Управляющий принимает или отклоняет результат.',6);
  return step('#roleBtn','Сценарий управляющего завершён','Вы назначили тест по блюду «'+(t.itemName||t.block)+'». Перейдите в кабинет официанта, чтобы увидеть это же задание.',6)
 }
 if(state.auth==='staff'){
  if(r==='slow-self-quiz'&&window.raAssignedStudyResume?.()){const q=state.slowSelfQuiz;return step('.quiz-shell',q?.itemId?'Тест по блюду':'Тест по разделу','После проверки вернитесь к списку назначенных блюд. Самостоятельная тренировка не заменяет назначенный тест.',3)}
  if(r==='learn'&&state.studyAssignmentId&&!m)return step('.ra-assigned-menu','Выберите блюдо для изучения','Откройте любую позицию. Изучите её и вернитесь к списку. Для закрепления знаний можно пройти тест по блюду. Когда все позиции изучены, доступен тест по разделу.',3);
  if(m&&state.studyAssignmentId)return step('#modal .ra-study-actions .primary','Обучение продажам','Фото, цена, выход, состав, вкусные слова и скрипт. Изучайте меню так, чтобы уверенно рекомендовать гостю.',3);
  if(r==='assigned-test')return state.activeQuiz?.feedbackShown?step('.quiz-card .primary','Разбор ответа','Система объясняет ответ. Учебный тест не меняет рейтинг.',3):step('.quiz-options','Проверка знаний','Ответьте на вопрос по изученному материалу.',3);
  if(r==='assigned-test-result')return step('.quiz-result .primary','Результат тренировки',t?.score===100?'Результат виден управляющему. Теперь можно отправить запрос на аттестацию.':'Результат виден управляющему. Для запроса аттестации нужно 100%. Вернитесь в кабинет и продолжите знакомство с системой.',3);
  if(r==='assigned-attestation')return state.activeAttestation?.answers?.[state.activeAttestation.index]!==undefined?step('.attestation-next','Аттестация','Продолжите итоговую проверку.',3):step('.quiz-options','Аттестация','Ответьте без подсказок. Рейтинг изменится после подтверждения управляющим.',3);
  if(r==='assigned-attestation-result')return step('.attestation-result .primary','Результат отправлен','Управляющий увидит результат. Ваш рейтинг пока не изменился.',3);
  if(!state.guideRatingSeen)return step('.scorebox','Мой рейтинг','У каждого сотрудника своя история аттестаций. Тренировки помогают подготовиться, но официальный рейтинг меняется только после подтверждения управляющим.',2);
  if(a&&['new','opened'].includes(a.status))return step('.attestation-card .ra-assignment-actions .primary','Назначена аттестация','Пройдите проверку уже изученного раздела.',3);
  if(t&&!state.guideTrainingAttempt&&t.status!=='done')return t.materialReviewed?step('[data-prep-quiz],.assigned-test .ra-assignment-actions .primary','Тест по салатам','Материал изучен. Пройдите тренировочную проверку.',3):step('.assigned-test .ra-assignment-actions .ghost','Задание от управляющего','Это то самое задание, которое вы только что назначили управляющим: «'+(t.itemName||t.block)+'». Откройте материал.',3);
  if(!state.guideAssignmentPreview&&t?.score===100&&!t.requestStatus&&document.querySelector('[data-prep-request]'))return step('[data-prep-request]','Готов к аттестации','Вы сдали тренировочный тест на 100%. Нажмите кнопку готовности: управляющий получит запрос и назначит итоговую аттестацию. До подтверждения рейтинг не меняется.',4);
  if(r==='slow-self-quiz'){
    const q=state.slowSelfQuiz;
    if(q&&q.index<q.questions.length)return q.answered?step('.quiz-card .primary','Разбор ответа','После каждого ответа видны объяснения. Можно повторить тест сколько угодно раз.',4):step('.quiz-options','Самостоятельная проверка',q.itemId?'Вопросы только по выбранному блюду.':'Вопросы охватывают все блюда раздела.',4);
    if(q?.itemId)return step('[data-self-block]','От блюда к разделу','Уверены в знаниях? Проверьте весь раздел, не открывая каждую карточку.',4);
    if(document.querySelector('[data-self-request]'))return step('[data-self-request]','Готов к аттестации','Тренировка на 100% позволяет заявить о готовности управляющему.',4);
    return step('[data-self-return]','Результат раздела','Вернитесь в базу знаний. При необходимости повторите проверку.',4);
   }
  if(!state.guideSelfSeen){
   if(r==='learn'&&state.learnArea==='kitchen'){
    if(m)return step('#modal .ra-study-actions .primary','Вся информация о блюде','Изучите фото, описание, выход, цену, состав, вкусные слова и рекомендации. Затем проверьте именно это блюдо.',4);
    return step('#menuBlock .menu-card','База знаний заведения','Выберите любое блюдо самостоятельно. Назначение от управляющего для этого не требуется.',4)
   }
   if(r==='learn')return step('.head button[onclick="go(\'home\')"]','Личный кабинет','Вернитесь к базе знаний кухни.',4);
   return step('.area-card[onclick*="kitchen"] .area-top h3','Свободное обучение','Кухню и бар можно изучать самостоятельно, без задания управляющего. Откройте кухню для примера.',4)
  }
  if(r==='learn')return step('.head button[onclick="go(\'home\')"]','Личный кабинет','Вернитесь в кабинет и посмотрите другие инструменты сотрудника.',4);
  if(!state.guideHall)return m?step('#modal input[data-shift-id]','Интерактивный чек-лист','Отметьте выполненную задачу. Управляющий сразу увидит сотрудника и время.',5):step('.ra-ops-tile[onclick="raOpsChecks()"]','Рабочая смена','Вместо устных напоминаний — персональный список задач смены. Откройте чек-лист и отметьте одну выполненную задачу.',5);
  if(m&&!state.guideHallClosed)return step('#modal .closebtn','Задача выполнена','Отметка сохранена и видна управляющему.',5);
  if(!state.guideSchedule)return m?step('#modal .closebtn','График','Демо расписания. При интеграции данные поступают из системы учёта.',6):step('.ra-ops-tile[onclick="raOpsSchedule()"]','Мой график','Сотрудник видит расписание смен в одном кабинете. Посмотрите график, затем завершите демонстрацию.',6);
  return step('.scorebox','Демонстрация завершена','Управляющий назначает обучение и видит результат. Официант развивает знания, готовится к аттестации и соблюдает стандарты смены. Все инструменты доступны в свободном режиме.',6)
 }
 return null
}
let target=null,card=null,spot=null,frame=0,lastKey='',reveal=false;
// History records actual presentation checkpoints, including steps on the same screen.
// Only guide flags and navigation are restored; employee records, scores and checklists remain intact.
const guideHistoryKey='ra-guide-checkpoints-v2';
const guideFlags=['guideSales','guideManagerCheck','guideCheckedBar','guideRatingSeen','guideTrainingAttempt','guideAssignmentPreview','guideSelfSeen','guideBarSeen','guideHall','guideHallClosed','guideSchedule','guideManagerDone'];
let views=[],restoring=false;
try{const saved=JSON.parse(sessionStorage.getItem(guideHistoryKey)||'[]');if(Array.isArray(saved))views=saved.slice(-40)}catch(e){}
function saveViews(){try{sessionStorage.setItem(guideHistoryKey,JSON.stringify(views.slice(-40)))}catch(e){}}
function resetViews(){views=[];saveViews()}
const view=(s)=>({route:state.route,auth:state.auth,role:state.role,currentEmployee:state.currentEmployee,learnArea:state.learnArea,expandedKnowledgeKey:state.expandedKnowledgeKey,step:s.n,sel:s.sel,title:s.title,flags:Object.fromEntries(guideFlags.map(k=>[k,!!state[k]]))});
const viewKey=v=>[v.route,v.auth,v.role,v.currentEmployee,v.step,v.sel,v.title].join('|');
function remember(s){
 if(restoring||modal()||!['home','employee-detail','roles','manager-pin','staff-pin','staff-select'].includes(state.route))return;
 const v=view(s);
 if(viewKey(v)!==viewKey(views.at(-1)||{})){views.push(v);views=views.slice(-40);saveViews()}
}
function restoreGuideFlags(v){for(const k of guideFlags)if(typeof v.flags?.[k]==='boolean')state[k]=v.flags[k]}
function backDashboard(){
 const s=currentStep();if(!s)return false;
 const now=view(s);
 const sameContext=v=>v.auth===now.auth&&v.role===now.role&&v.currentEmployee===now.currentEmployee&&['home','employee-detail'].includes(v.route);
 let index=views.length-1;
 while(index>=0&&viewKey(views[index])===viewKey(now))index--;
 while(index>=0&&(!sameContext(views[index])||viewKey(views[index])===viewKey(now)))index--;
 let prev=index>=0?views[index]:null;
 // A visitor who refreshed mid-tour may not have an earlier checkpoint yet.
 if(!prev&&state.route==='home'){
  const flags={...now.flags};
  if(state.auth==='manager'&&s.n===3){flags.guideSales=false;prev={...now,flags}}
  else if(state.auth==='manager'&&s.n===4){flags.guideManagerCheck=false;flags.guideCheckedBar=false;prev={...now,flags}}
  else if(state.auth==='staff'&&s.n===6&&state.guideSchedule){flags.guideSchedule=false;prev={...now,flags}}
  else if(state.auth==='staff'&&s.n===6){flags.guideHall=false;flags.guideHallClosed=false;prev={...now,flags}}
  else if(state.auth==='staff'&&s.n===5){flags.guideSelfSeen=false;flags.guideBarSeen=false;prev={...now,flags}}
  else if(state.auth==='staff'&&s.n===4){flags.guideRatingSeen=false;prev={...now,flags}}
 }
 if(!prev){
  // First screen after PIN: return to the real PIN screen, not an inert Back button.
  let p=views.length-1;
  while(p>=0&&viewKey(views[p])===viewKey(now))p--;
  if(p>=0&&views[p].route!=='roles'){index=p;prev=views[p]}
  else if(state.route==='home'&&s.n===2)prev={...now,route:state.auth==='manager'?'manager-pin':'staff-pin',auth:null};
  else if(state.route==='employee-detail')prev={...now,route:'home'};
 }
 if(!prev)return false;
 if(index>=0)views=views.slice(0,index+1);else resetViews();
 restoring=true;
 restoreGuideFlags(prev);
 for(const k of ['route','auth','role','currentEmployee','learnArea','expandedKnowledgeKey'])state[k]=prev[k];
 lastKey='';reveal=true;save();render();restoring=false;saveViews();schedule();return true
}
// Rewind only the unfinished attempt, so repeat answers cannot inflate a score.
function rewindSelfQuestion(q){
 if(!q||!Array.isArray(q.questions)||!Array.isArray(q.answers))return false;
 if(q.index<=0&&!q.answered)return false;
 const index=q.answered&&q.index<q.questions.length?q.index:Math.max(0,Math.min(q.index-1,q.questions.length-1));
 q.index=index;q.answers=q.answers.slice(0,index);q.answered=false;
 q.score=q.answers.reduce((n,v,i)=>n+(v===q.questions[i]?.correctIndex?1:0),0);
 return true
}
function goBack(){
 if(modal()&&state.studyAssignmentId&&document.querySelector('#modal .ra-study-facts')){closeModal();schedule();return}
 if(modal()&&learningSurface()){
  const v=views.at(-1);
  if(['home','employee-detail'].includes(state.route)&&v&&v.route===state.route&&v.auth===state.auth&&v.currentEmployee===state.currentEmployee)restoreGuideFlags(v);
  closeModal();save();lastKey='';reveal=true;schedule();return
 }
 if(modal()){const t=state.assignedTests.find(x=>x.id===state.studyAssignmentId);if(t){const img=document.querySelector('#modal .ra-study-actions button');const match=img?.getAttribute('onclick')?.match(/markStudyItemAndNext\('([^']+)'\)/);const items=STOCK[t.area].filter(x=>x.block===t.block&&(!t.itemId||x.id===t.itemId));const i=items.findIndex(x=>x.id===match?.[1]);if(i>0){openMenu(items[i-1].id);return}state.studyAssignmentId=null;closeModal();state.route='home';save();render();return}closeModal();return}
 if(state.route==='slow-self-quiz'){
  const q=state.slowSelfQuiz;
  if(rewindSelfQuestion(q)){lastKey='';reveal=true;save();render();(window.raScrollPage||window.scrollTo.bind(window))({top:0,behavior:'auto'});return}
  const item=q?.itemId;raSelfReturn();if(item&&state.route==='learn')openMenu(item);return
 }
 if(state.route==='learn'&&state.studyAssignmentId){raStudyListBack();return}
 if(state.route==='assigned-test'&&state.activeQuiz?.index>0){state.activeQuiz.index--;state.activeQuiz.feedbackShown=state.activeQuiz.answers[state.activeQuiz.index]!==undefined;save();render();return}
 if(state.route==='assigned-attestation'&&state.activeAttestation?.index>0){state.activeAttestation.index--;save();render();return}
 if(state.route==='roles'){window.RASalesIntro?.show();return}
 if(['assigned-test','assigned-test-result','assigned-attestation','assigned-attestation-result','learn'].includes(state.route)){state.route='home';state.studyAssignmentId=null;save();render();return}
 if(['home','employee-detail'].includes(state.route)){if(backDashboard())return;if(state.auth==='manager'||state.auth==='staff'){state.route=state.auth==='manager'?'manager-pin':'staff-pin';state.auth=null;lastKey='';reveal=true;save();render()}return}
 // Login screens can go back to an actually visited screen, never a fabricated start.
 let i=views.length-1;while(i>=0&&views[i].route===state.route)i--;
 const prev=views[i];if(!prev){if(pinModeRoute()||state.route==='staff-select'){state.auth=null;state.route='roles';save();render()}return}
 views=views.slice(0,i+1);restoring=true;
 for(const k of ['route','auth','role','currentEmployee','learnArea','expandedKnowledgeKey'])state[k]=prev[k];
 restoreGuideFlags(prev);state.studyAssignmentId=null;lastKey='';reveal=true;save();render();restoring=false;saveViews();schedule()
}
function clear(keepArrow=false){if(!keepArrow)window.RAPencil?.hide();target?.classList.remove('ra-native-target','ra-mobile-check-focus');target?.style.removeProperty('--ra-guide-radius');document.getElementById('root')?.classList.remove('ra-mobile-guide-space');target=null;card?.remove();card=null;spot?.remove();spot=null}
function unlockFreeMode(){
 document.body.classList.add('ra-free-navigation');
 document.documentElement.classList.remove('ra-tour-lock','ra-intro-lock','ra-guided','ra-native-guided','ra-guide-reading','ra-staff-reading','ra-guide-pin');
 document.body.classList.remove('ra-tour-lock','ra-intro-lock','ra-guided','ra-native-guided','ra-guide-reading','ra-staff-reading','ra-guide-pin');
 document.getElementById('root')?.classList.remove('ra-mobile-guide-space');
 document.querySelectorAll('.ra-native-target,.ra-mobile-check-focus,.ra-staff-focus,.ra-long-arrow-target,.ra-next-action').forEach(e=>{
  e.classList.remove('ra-native-target','ra-mobile-check-focus','ra-staff-focus','ra-long-arrow-target','ra-next-action');e.style.removeProperty('--ra-guide-radius')
 });
 document.querySelectorAll('.ra-learning-note,.ra-reading-footer,.ra-local-cue,.ra-staff-pointer,.ra-reading-arrow').forEach(n=>n.remove());
 document.getElementById('raTour')?.classList.remove('show');
 document.getElementById('raProductIntro')?.classList.remove('show');
 const nav=document.getElementById('nav');if(nav){nav.removeAttribute('inert');nav.removeAttribute('aria-hidden');nav.style.removeProperty('pointer-events');nav.style.removeProperty('visibility')}
}
function finish(){
 resetViews();clearHandoff();
 state.compactDemo=false;state.guideStaffDone=true;state.demoHandoff=null;
 localStorage.setItem('ra-tour:optout','1');
 // Only transient navigation is cleared. Completed tests, assignments and shift records are retained.
 state.studyAssignmentId=null;state.resumeStudyAssignmentId=null;
 if(state.slowSelfQuiz?.guidedDishPreview)state.slowSelfQuiz=null;
 if(state.auth==='staff'||state.auth==='manager')state.route='home';
 window.RAOnboarding?.skip();window.RASalesIntro?.hide();
 if(modal())closeModal();
 clearReadingRail();clear();unlockFreeMode();save();render();unlockFreeMode();
 (window.raScrollPage||window.scrollTo.bind(window))({top:0,behavior:'auto'});
}
function launch(){window.RASalesIntro?.show();schedule()}
// Scroll the actual scrolling container and cancel competing smooth navigation.
const priorScroll=window.raScrollPage;
window.raScrollPage=function(opts){return priorScroll?priorScroll(guided()?{...opts,behavior:'auto'}:opts):window.scrollTo(guided()?{...opts,behavior:'auto'}:opts)};
function moveIntoSafeArea(el,top,bottom){
 const r=el.getBoundingClientRect();
 if(r.top>=top&&r.bottom<=bottom)return false;
 const desired=top+Math.max(0,(bottom-top-r.height)/2);
 let delta=r.top-desired;
 for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
  if(!/auto|scroll/.test(getComputedStyle(p).overflowY)||p.scrollHeight<=p.clientHeight+1)continue;
  const old=p.scrollTop;p.scrollTop=old+delta;delta-=p.scrollTop-old;
  if(Math.abs(delta)<1)return true;
 }
 const root=document.scrollingElement;
 if(root&&Math.abs(delta)>1)root.scrollTop+=delta;
 return true
}
// Reading and answering are real work, not navigation targets.
function learningSurface(){
 if(modal()){const p=document.getElementById('modal');if(p.querySelector('.ra-ops-row,.ra-check-phase,.ra-study-facts,.ra-month-schedule,[data-training-read]'))return p}
 if(state.auth!=='staff')return null;
 if(!modal()&&state.route==='learn'&&state.studyAssignmentId)return document.querySelector('.ra-assigned-menu');
 if(!modal()&&state.route==='learn')return document.getElementById('menuBlock');
 if(['assigned-test','assigned-test-result','assigned-attestation','assigned-attestation-result','slow-self-quiz'].includes(state.route))return document.querySelector('.quiz-shell')||document.querySelector('.official-attestation');
 return null
}
// Staff uses the same green/gold language as the manager, but an in-flow guide
// never obscures training materials. One local arrow per actionable screen.
// A single continuous arrow, anchored in the scrollable document itself.
function clearReadingRail(){
 document.querySelectorAll('.ra-reading-rail').forEach(e=>e.classList.remove('ra-reading-rail'));
 document.querySelectorAll('.ra-reading-arrow').forEach(e=>e.remove());
}
function readingRail(surface,note,action){
 document.querySelectorAll('.ra-reading-rail').forEach(e=>{if(e!==surface)e.classList.remove('ra-reading-rail')});
 surface.classList.add('ra-reading-rail');
 let svg=surface.querySelector(':scope > .ra-reading-arrow');
 if(!svg){
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','ra-reading-arrow');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path class="ra-rail-shaft" pathLength="1"/><path class="ra-rail-head" pathLength="1"/>';
  surface.append(svg);
 }
 const m=surface.getBoundingClientRect(),a=note.getBoundingClientRect(),b=action.getBoundingClientRect();
 const ox=m.left+surface.clientLeft,oy=m.top+surface.clientTop-surface.scrollTop;
 const w=surface.clientWidth,rail=w-12;
 const x1=Math.min(rail-6,a.right-ox+2),y1=a.bottom-oy-10;
 const x2=Math.min(rail-9,b.right-ox-5),y2=b.top-oy+Math.min(12,b.height*.3);
 const bend=Math.max(16,Math.min(44,(y2-y1)*.18)),mid=(y1+y2)/2;
 const d='M '+x1+' '+y1+' C '+(rail-8)+' '+(y1+2)+' '+rail+' '+(y1+bend*.6)+' '+rail+' '+(y1+bend)+' C '+(rail+3)+' '+(mid-bend)+' '+(rail-4)+' '+(mid+bend)+' '+rail+' '+(y2-bend)+' Q '+rail+' '+(y2-10)+' '+x2+' '+y2;
 const head='M '+(x2+4)+' '+(y2-15)+' Q '+(x2+1)+' '+(y2-6)+' '+x2+' '+y2+' Q '+(x2+8)+' '+(y2-1)+' '+(x2+15)+' '+(y2+1);
 svg.setAttribute('viewBox','0 0 '+w+' '+Math.ceil(y2+10));
 svg.style.width=w+'px';svg.style.height=Math.ceil(y2+10)+'px';
 svg.querySelector('.ra-rail-shaft').setAttribute('d',d);
 svg.querySelector('.ra-rail-head').setAttribute('d',head);
}
function staffLearningNote(surface,s){
 clear();
 document.body.classList.add('ra-guide-reading','ra-staff-reading');
 const list=surface.matches('.ra-assigned-menu,#menuBlock'),isModal=surface.id==='modal',studying=!!surface.querySelector('.ra-study-facts'),checks=!!surface.querySelector('.ra-check-phase'),report=!!surface.querySelector('.ra-ops-row,.ra-month-schedule'),mini=!!surface.querySelector('[data-training-read]'),result=!!surface.querySelector('.quiz-result,.attestation-result');
 const manager=state.auth==='manager';
 const assigned=!!state.studyAssignmentId,returnAssignment=!!window.raAssignedStudyResume?.(),blockReady=surface.querySelector('[data-study-block-test]:not(:disabled)');
 const nextDish=surface.querySelector('.ra-dish-row[data-unread="1"] .ra-dish-open');
 const nextQuestion=[...surface.querySelectorAll('.quiz-card .primary:not(:disabled),.attestation-next:not(:disabled)')].find(e=>e.getClientRects().length);
 const area=state.learnArea==='bar'?'напиток':'блюдо';
 const guidedDish=state.route==='slow-self-quiz'&&state.slowSelfQuiz?.guidedDishPreview;
 const singleDish=assigned&&!!window.raGuideDishPreview?.(state.assignedTests.find(t=>t.id===state.studyAssignmentId));
 let title=s.title,desc=s.desc,action=null,group=null;
 if(list){
  if(singleDish){title='Задание управляющего';desc='Управляющий назначил один салат. В списке видны все позиции, а выделено именно назначенное блюдо. Откройте его и подготовьтесь к тесту.';action=surface.querySelector('[data-demo-assigned-dish]')||surface.querySelector('.ra-dish-open')}
  else if(assigned&&blockReady){title='Материал изучен';desc='Все позиции изучены. Теперь пройдите назначенный тест по разделу. Отдельные тренировки можно повторять.';action=blockReady}
  else{title=assigned?'Изучите назначенный раздел':'Самостоятельное обучение';desc=assigned?'Управляющий назначил весь раздел. Откройте любое блюдо: здесь есть всё для уверенной рекомендации гостю. Затем отметьте изучение или проверьте себя.':'Кухня и бар доступны без назначения. Официант сам выбирает позиции или проверяет знания целого раздела. Продолжите демонстрацию.';action=nextDish||surface.querySelector('.ra-dish-open')}
 }else if(studying&&singleDish){title='Подготовьтесь к тесту';desc='Внимательно изучите состав блюда, потому что впереди тест. Изучите скрипт продажи, цену, выход и вкусные слова. Прокрутите карточку вниз и ответьте на пять вопросов.';action=surface.querySelector('.ra-study-actions .primary')}
 else if(studying){title='Изучите в своём темпе';desc='Здесь не просто состав: официант учится объяснять вкус и уверенно рекомендовать блюдо гостю. Прочитайте карточку, затем вернитесь к списку или проверьте себя.';action=surface.querySelector('.ra-study-actions .primary')}
 else if(checks){title='Контроль стандартов';desc=manager?'Шесть ключевых задач показывают, как управляющий контролирует зал и бар. В обычном режиме доступны полные чек-листы.':state.guideHall?'Задача отмечена. Управляющий видит факт выполнения. Прокрутите чек-лист вниз до кнопки «Продолжить».':'Отметьте выполненную задачу. Управляющий увидит сотрудника и время. Можно раскрыть любой раздел чек-листа.'}
 else if(mini){title='Подготовка к тренингу';action=surface.querySelector('[data-training-read]')}
 else if(result){title='Результат обучения';
  if(guidedDish){title='Отличный результат';desc='Управляющий увидит результат по назначенному блюду с пометкой «демо с подсказками». Рейтинг не меняется. Продолжим знакомство с кабинетом.';action=surface.querySelector('[data-demo-dish-next]')}
  else if(returnAssignment){desc='Результат личной тренировки сохранён. Вернитесь к списку назначенных блюд, чтобы завершить задание.';action=surface.querySelector('[data-self-return]')}
  else if(state.route==='slow-self-quiz'){desc=state.slowSelfQuiz?.itemId?'Можно повторить тест, проверить весь раздел или вернуться к меню. Когда будете готовы, продолжите демонстрацию.':s.desc;action=surface.querySelector('[data-self-request]')||surface.querySelector('[data-self-return]')}
  else action=surface.querySelector('.quiz-result .primary,.attestation-result .primary');
 }else if(!report){
  if(nextQuestion){title=guidedDish?'Верно!':'Разбор ответа';desc='Прочитайте объяснение и перейдите к следующему вопросу.';action=nextQuestion}
  else if(guidedDish){title='Вопрос '+(state.slowSelfQuiz.index+1)+' из 5';desc='В демонстрации мы подсказываем правильный ответ. Нажмите выделенный вариант.';action=surface.querySelector('[data-demo-correct]')}
  else{title='Проверка знаний';desc=state.route==='assigned-attestation'?'Выберите ответ самостоятельно. Рейтинг изменится после подтверждения управляющим.':'Прочитайте вопрос и выберите один ответ. Тренировка не меняет официальный рейтинг.';group=surface.querySelector('.quiz-options')}
 }
 let note=surface.querySelector(':scope > .ra-learning-note');
 if(!note){
  note=document.createElement('aside');note.className='ra-learning-note ra-staff-note';
  note.innerHTML='<div class="ra-staff-meta"><span></span><button type="button" data-learning-back>Назад</button><button type="button" data-learning-quit>Выйти</button></div><h3></h3><p></p><div class="ra-staff-actions"></div>';
  const anchor=isModal?surface.querySelector('.modal-head'):surface.querySelector('.quiz-top');
  if(anchor&&anchor.parentElement===surface)anchor.after(note);else if(list&&assigned&&surface.querySelector('.ra-study-progress'))surface.querySelector('.ra-study-progress').after(note);else surface.prepend(note);
  note.querySelector('[data-learning-back]').onclick=goBack;note.querySelector('[data-learning-quit]').onclick=finish;
 }
 note.querySelector('.ra-staff-meta span').textContent=(manager?'Управляющий':'Официант')+' · '+s.n+' / 6';
 if(report)desc=s.desc+' Прокрутите отчёт вниз до кнопки «Продолжить».';
 note.querySelector('h3').textContent=title;note.querySelector('p').textContent=desc;
 const actions=note.querySelector('.ra-staff-actions');
 const previewReady=returnAssignment&&state.route==='slow-self-quiz'&&(state.slowSelfQuiz?.answered||state.slowSelfQuiz?.index>0);
 const optionalNext=(list&&!assigned)||(result&&state.route==='slow-self-quiz'&&!returnAssignment);
 const shortPreview=previewReady&&!result&&!guidedDish;
 const completedExample=returnAssignment&&result&&!guidedDish;
 const canSkipAssignment=list&&assigned&&!singleDish&&!blockReady&&(state.assignmentStudyProgress?.[state.studyAssignmentId]?.reviewedIds||[]).length>0;
 if(shortPreview||completedExample||canSkipAssignment){
  desc+=(shortPreview||completedExample?' Для запроса на аттестацию нужно изучить весь раздел и сдать назначенный тест на 100%.':' Для запроса аттестации необходимо изучить все позиции и пройти тест раздела на 100%.');
  note.querySelector('p').textContent=desc+' Если продолжите сейчас, задание останется незавершённым.';
 }

 if(optionalNext){
  let next=actions.querySelector('button');
  if(!next){next=document.createElement('button');next.className='primary';actions.append(next)}
  if(list){next.dataset.guideMenuNext='1';delete next.dataset.guideQuizNext}else{next.dataset.guideQuizNext='1';delete next.dataset.guideMenuNext}next.textContent='Продолжить демонстрацию';
  next.onclick=()=>{state.guideSelfSeen=true;state.guideBarSeen=true;state.slowSelfQuiz=null;state.studyAssignmentId=null;state.route='home';save();render();(window.raScrollPage||window.scrollTo.bind(window))({top:0,behavior:'auto'})};
  if(list&&!assigned)action=next;
 }else if(shortPreview||completedExample||canSkipAssignment){
  let next=actions.querySelector('[data-guide-preview-next]');
  if(!next){actions.replaceChildren();next=document.createElement('button');next.className='primary';next.dataset.guidePreviewNext='1';actions.append(next)}
  next.textContent='Далее по демонстрации';
  next.onclick=()=>{
   state.guideAssignmentPreview=true;state.guideTrainingAttempt=true;state.resumeStudyAssignmentId=null;state.slowSelfQuiz=null;state.studyAssignmentId=null;state.route='home';save();render();(window.raScrollPage||window.scrollTo.bind(window))({top:0,behavior:'auto'})
  };
 }else if(actions.childElementCount)actions.replaceChildren();
 if(report||checks){
  let footer=surface.querySelector('.ra-reading-footer');
  if(!footer){footer=document.createElement('div');footer.className='ra-reading-footer';footer.innerHTML='<button type="button" class="primary" data-report-continue>Продолжить</button>';surface.append(footer);footer.querySelector('button').onclick=()=>surface.querySelector('.closebtn')?.click()}
  const b=footer.querySelector('button');b.disabled=checks&&!manager&&!state.guideHall;
  action=checks&&manager&&!state.guideCheckedBar?surface.querySelector('[data-shift-role=bar]')||b:checks&&!manager&&!state.guideHall?surface.querySelector('input[data-shift-id]:not(:checked):not(:disabled)')?.closest('label'):b;
 }
 // All earlier markers are cleared, including those in closed modals.
 if(list&&assigned&&blockReady){
  const footer=blockReady.closest('.ra-assignment-footer');
  if(footer&&note.nextElementSibling!==footer){note.after(footer);requestAnimationFrame(()=>{if(footer.isConnected)footer.scrollIntoView({block:'nearest',behavior:'auto'})})}
 }
 const focus=action||group;
 const longPointer=isModal&&!!action&&((studying&&singleDish)||action.matches('[data-report-continue]'));
 if(!longPointer)clearReadingRail();
 document.querySelectorAll('.ra-long-arrow-target').forEach(e=>{if(e!==focus||!longPointer)e.classList.remove('ra-long-arrow-target')});
 document.querySelectorAll('.ra-staff-focus').forEach(e=>{if(e!==focus)e.classList.remove('ra-staff-focus')});
 document.querySelectorAll('.ra-local-cue,.ra-staff-pointer').forEach(e=>{if(e.parentElement!==focus)e.remove()});
 if(focus){
  const newlyFocused=!focus.classList.contains('ra-staff-focus');
  focus.classList.add('ra-staff-focus');focus.classList.toggle('ra-long-arrow-target',longPointer);
  // The whole answer group is framed, never a specific option.
  if(longPointer){focus.querySelector(':scope > .ra-staff-pointer')?.remove();readingRail(surface,note,focus)}
  else if(action&&!focus.matches('input,select,textarea')&&!focus.querySelector(':scope > .ra-staff-pointer')){
   const pointer=document.createElement('span');pointer.className='ra-staff-pointer';pointer.setAttribute('aria-hidden','true');
   pointer.innerHTML='<svg viewBox="0 0 44 35"><path pathLength="1" d="M 3 3 C 24 3 31 12 34 29 M 24 21 L 34 29 L 41 18"/></svg>';
   focus.append(pointer)
  }
  if(guidedDish&&!result&&newlyFocused)requestAnimationFrame(()=>{if(focus.isConnected){const r=focus.getBoundingClientRect(),vv=window.visualViewport;if(r.bottom>(vv?.height||innerHeight)-16)focus.scrollIntoView({block:'nearest',behavior:'auto'})}});
 }
}
function learningNote(surface,s){staffLearningNote(surface,s)}
function place(){
frame=0;recoverHandoff();document.body.classList.toggle('ra-free-navigation',!guided());document.body.classList.toggle('ra-native-guided',guided());
const readingSurface=guided()?learningSurface():null;document.body.classList.toggle('ra-guide-reading',!!readingSurface);document.body.classList.toggle('ra-staff-reading',!!readingSurface&&state.auth==='staff');
if(!readingSurface){clearReadingRail();document.querySelectorAll('.ra-learning-note,.ra-reading-footer,.ra-local-cue,.ra-staff-pointer').forEach(n=>n.remove());document.querySelectorAll('.ra-staff-focus,.ra-long-arrow-target').forEach(n=>n.classList.remove('ra-staff-focus','ra-long-arrow-target'))}
const pinMode=['manager-pin','staff-pin'].includes(state.route);document.body.classList.toggle('ra-guide-pin',guided()&&pinMode);document.documentElement.style.setProperty('--ra-visible-height',(window.visualViewport?.height||innerHeight)+'px');
if(document.getElementById('raProductIntro')?.classList.contains('show')){clear(true);const intro=document.getElementById('raProductIntro');window.RAPencil?.point(intro.querySelector('.ra-intro-categories'),intro.querySelector('[data-start]'),'intro');return}
if(!guided()){clear();unlockFreeMode();document.querySelectorAll('.role-card').forEach(b=>{b.disabled=false;b.removeAttribute('aria-disabled')});const root=document.getElementById('root');if(root&&!document.getElementById('raDemoLaunch')){const b=document.createElement('button');b.id='raDemoLaunch';b.className='primary';b.textContent='Начать демонстрацию';b.onclick=launch;root.prepend(b)}return}
document.getElementById('raDemoLaunch')?.remove();
let s=currentStep();if(!s){clear();return}
remember(s);
if(readingSurface){document.querySelectorAll('.ra-learning-note').forEach(n=>{if(!readingSurface.contains(n))n.remove()});learningNote(readingSurface,s);return}
if(modal()&&!s.sel.startsWith('#modal')&&!s.sel.startsWith('[data-review-accept]')&&!s.sel.startsWith('[data-training-read]'))s=step('#modal .closebtn','Вернуться к демонстрации','Закройте это окно и продолжите по выделенной кнопке.',s.n);
if(state.route==='roles'){document.querySelectorAll('.role-card').forEach((b,i)=>{const enabled=i===(state.guideManagerDone?1:0);b.disabled=!enabled;b.setAttribute('aria-disabled',String(!enabled))})}
let el=[...document.querySelectorAll(s.sel)].find(e=>e.getBoundingClientRect().width>0&&!e.disabled);
if(!el&&state.auth==='staff'&&state.route==='home'&&!state.guideTrainingAttempt&&s.n===3){state.guideTrainingAttempt=true;save();s=currentStep();el=[...document.querySelectorAll(s.sel)].find(e=>e.getBoundingClientRect().width>0&&!e.disabled)}
if(!el){clear();if(!card){card=document.createElement('aside');card.id='raNativeGuide';document.body.append(card);card.style.left='16px';card.style.top='90px';card.innerHTML='<div class="ra-native-meta"><span>Демонстрация</span><button data-back>Назад</button><button data-quit>Выйти</button></div><h3>Продолжить</h3><p>Вернитесь к предыдущему экрану, чтобы продолжить обучение.</p>';card.querySelector('[data-back]').onclick=goBack;card.querySelector('[data-quit]').onclick=finish}return}
const mobileViewport=matchMedia('(max-width:767px)').matches;
const mobileAction=mobileViewport&&!modal()&&!pinMode&&state.route!=='roles';
if(mobileAction&&el.matches('.area-top h3'))el=el.closest('.area-top')||el;
document.getElementById('root')?.classList.toggle('ra-mobile-guide-space',mobileAction);
const key=s.sel+'|'+s.title;
if(target!==el){
 target?.classList.remove('ra-native-target','ra-mobile-check-focus');target?.style.removeProperty('--ra-guide-radius');
 target=el;
 el.style.setProperty('--ra-guide-radius',getComputedStyle(el).borderRadius||'10px');
 el.classList.add('ra-native-target');reveal=true
}
const mobileChecks=mobileAction;
el.classList.toggle('ra-mobile-check-focus',mobileAction);
if(key!==lastKey){lastKey=key;reveal=true}
if(!card){card=document.createElement('aside');card.id='raNativeGuide';document.body.append(card)}
const chapter=state.auth==='manager'||state.route==='manager-pin'||(state.route==='roles'&&!state.guideManagerDone)?'Управляющий':'Официант';const max=6;
if(card.dataset.key!==key){card.dataset.key=key;card.innerHTML='<div class="ra-native-meta"><span>'+chapter+' · '+s.n+' / '+max+'</span><button data-back>Назад</button><button data-quit>Выйти</button></div><h3>'+s.title+'</h3><p>'+s.desc+'</p>'+(state.auth==='staff'&&s.n===6&&state.guideSchedule?'<button class="primary" data-finish>Завершить</button>':state.auth==='staff'&&s.n===2&&!state.guideRatingSeen?'<button class="primary" data-rating-next>Продолжить</button>':'');card.querySelector('[data-quit]').onclick=finish;card.querySelector('[data-back]').onclick=goBack;const f=card.querySelector('[data-finish]');if(f)f.onclick=()=>{state.guideStaffDone=true;finish()};const rn=card.querySelector('[data-rating-next]');if(rn)rn.onclick=()=>{state.guideRatingSeen=true;save();schedule()}}
// Keep the highlighted control inside the actual usable viewport, above the fixed navigation.
const vv=window.visualViewport;
const viewportTop=vv?.offsetTop||0;
const viewportBottom=viewportTop+(vv?.height||innerHeight);
const nav=document.getElementById('nav'),topbar=document.querySelector('.top');
const nr=nav?.getBoundingClientRect(),tr=topbar?.getBoundingClientRect();
const bottomNav=!modal()&&nr&&nr.height>0&&nr.width>nr.height*1.5&&nr.top>viewportTop+(viewportBottom-viewportTop)*.5;
const safeTop=modal()?viewportTop+14:Math.max(viewportTop+14,(tr?.bottom||0)+12);
const rootRect=mobileAction&&document.getElementById('root')?.contains(el)?document.getElementById('root').getBoundingClientRect():null;
const safeBottom=Math.min(bottomNav?Math.min(viewportBottom-16,nr.top-16):viewportBottom-16,rootRect?rootRect.bottom-12:Infinity);
if(reveal){
 reveal=false;
 const reading=modal()&&el.closest('.ra-study-actions');
 if(!reading){
  const scrollTarget=pinMode?document.getElementById('pinPanel')||el:el;
  if(mobileChecks){
   // Leave enough room for both the green explanation and the target.
   const h=card.offsetHeight, available=safeBottom-safeTop;
   const bandTop=available>h+scrollTarget.getBoundingClientRect().height+32?safeTop+h+24:safeTop;
   moveIntoSafeArea(scrollTarget,bandTop,safeBottom);
   requestAnimationFrame(schedule);setTimeout(schedule,100);setTimeout(schedule,350);
  }else if(moveIntoSafeArea(scrollTarget,safeTop,safeBottom)){
   requestAnimationFrame(schedule);
  }
 }
}
const report=modal()&&el.matches('#modal .closebtn'),dishPicker=modal()&&state.auth==='manager'&&el.matches('.ra-dish-choice'),panel=report||dishPicker?document.getElementById('modal'):pinMode?document.getElementById('pinPanel'):null;
const g=el.matches('.area-top h3')?44:innerWidth>=768?120:82,vh=modal()?viewportBottom:Math.min(viewportBottom,safeBottom),vw=innerWidth;
let panelRect=panel?.getBoundingClientRect();
const side=panelRect?Math.max(panelRect.left-g-16,vw-panelRect.right-g-16):0;
const inline=!!panel&&(dishPicker||side<235);
card.classList.toggle('ra-guide-inline',inline);
if(inline){if(card.parentElement!==panel)panel.prepend(card);card.style.width='';card.style.left='';card.style.top=''}
else{if(card.parentElement!==document.body)document.body.append(card);card.style.width=panelRect?Math.min(330,side)+'px':''}
const r=el.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const roles=state.route==='roles',choice=roles?document.querySelector('.role-grid')?.getBoundingClientRect():null;
const bounds=panel?.getBoundingClientRect()||choice||r;
const cx=clamp(r.left+(r.width-w)/2,12,vw-w-12),cy=clamp(r.top+(r.height-h)/2,safeTop,Math.max(safeTop,vh-h-12));
const candidates=[{x:cx,y:bounds.bottom+g},{x:cx,y:bounds.top-h-g},{x:bounds.right+g,y:cy},{x:bounds.left-w-g,y:cy}];
const fits=c=>c.x>=12&&c.y>=safeTop&&c.x+w<=vw-12&&c.y+h<=vh-12;
let pos=candidates.find(fits);
if(!pos){const compact=[{x:cx,y:bounds.bottom+36},{x:cx,y:bounds.top-h-36},{x:bounds.right+36,y:cy},{x:bounds.left-w-36,y:cy}];pos=compact.find(fits)}
if(!pos){
 const overlap=c=>Math.max(0,Math.min(c.x+w,bounds.right)-Math.max(c.x,bounds.left))*Math.max(0,Math.min(c.y+h,bounds.bottom)-Math.max(c.y,bounds.top));
 pos=candidates.map(c=>({x:clamp(c.x,12,vw-w-12),y:clamp(c.y,safeTop,Math.max(safeTop,vh-h-12))})).sort((a,b)=>overlap(a)-overlap(b))[0]
}
if(!inline){
 card.style.left=pos.x+'px';card.style.top=pos.y+'px';
 if(mobileAction){
  const actual=card.getBoundingClientRect();
  if(Math.abs(actual.left-pos.x)>1)card.style.left=(pos.x+pos.x-actual.left)+'px';
  if(Math.abs(actual.top-pos.y)>1)card.style.top=(pos.y+pos.y-actual.top)+'px';
 }
}
if(!spot){spot=document.createElement('div');spot.id='raNativeSpot';spot.setAttribute('aria-hidden','true');document.body.append(spot)}
// Every mobile spotlight uses one viewport shade; the gold frame belongs to the real element.
if(mobileViewport){
 if(spot.parentElement!==document.body)document.body.append(spot);
 spot.classList.add('ra-mobile-check-spot');
 spot.style.display='block';
 const focusEl=pinMode?document.getElementById('pinPanel')||el:panel||el;
 const bounds=focusEl.getBoundingClientRect();
 const ns='http://www.w3.org/2000/svg';
 let svg=spot.firstElementChild;
 if(!svg){svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','none');const path=document.createElementNS(ns,'path');path.setAttribute('fill','#151e18');path.setAttribute('fill-opacity','.44');path.setAttribute('fill-rule','evenodd');svg.append(path);spot.append(svg)}
 const sr=svg.getBoundingClientRect(),W=sr.width,H=sr.height,X=sr.left,Y=sr.top;
 let L=Math.max(X+2,bounds.left-2),T=Math.max(Y+2,bounds.top-2),R=Math.min(X+W-2,bounds.right+2),B=Math.min(Y+H-2,bounds.bottom+2);
 if(rootRect){L=Math.max(L,rootRect.left);R=Math.min(R,rootRect.right);T=Math.max(T,rootRect.top);B=Math.min(B,rootRect.bottom)}
 if(W>0&&H>0){
  svg.setAttribute('viewBox',[X,Y,W,H].join(' '));
  const radius=Math.max(0,Math.min((parseFloat(getComputedStyle(focusEl).borderTopLeftRadius)||0)+2,(R-L)/2,(B-T)/2));
  const outer='M'+X+' '+Y+' H'+(X+W)+' V'+(Y+H)+' H'+X+' Z';
  const hole=R>L&&B>T?` M${L+radius} ${T} H${R-radius} Q${R} ${T} ${R} ${T+radius} V${B-radius} Q${R} ${B} ${R-radius} ${B} H${L+radius} Q${L} ${B} ${L} ${B-radius} V${T+radius} Q${L} ${T} ${L+radius} ${T} Z`:'';
  svg.querySelector('path').setAttribute('d',outer+hole);
  let frame=svg.querySelector('[data-gold-frame]');
  if(!frame){frame=document.createElementNS(ns,'path');frame.setAttribute('data-gold-frame','');frame.setAttribute('fill','none');frame.setAttribute('stroke','#bc9a57');frame.setAttribute('stroke-width','3');frame.setAttribute('stroke-linejoin','round');svg.append(frame)}
  frame.setAttribute('d',hole);
  el.classList.add('ra-mobile-check-focus');
 }
}else{
 if(spot.parentElement!==document.body)document.body.append(spot);
 if(spot.classList.contains('ra-mobile-check-spot'))spot.replaceChildren();
 spot.classList.remove('ra-mobile-check-spot');
const focus=pinMode?document.getElementById('pinPanel').getBoundingClientRect():panel?.getBoundingClientRect()||r;
let l=Math.max(4,focus.left-6),t=Math.max(modal()?4:safeTop,focus.top-6),right=Math.min(vw-4,focus.right+6),bottom=Math.min(vh-4,focus.bottom+6);
for(let p=panel?panel.parentElement:el.parentElement;p&&p!==document.body;p=p.parentElement){
 const c=getComputedStyle(p),v=p.getBoundingClientRect();
 if(/auto|scroll|hidden|clip/.test(c.overflowY)){t=Math.max(t,v.top);bottom=Math.min(bottom,v.bottom)}
 if(/auto|scroll|hidden|clip/.test(c.overflowX)){l=Math.max(l,v.left);right=Math.min(right,v.right)}
}
spot.style.display=right>l&&bottom>t?'block':'none';
Object.assign(spot.style,{left:l+'px',top:t+'px',width:Math.max(0,right-l)+'px',height:Math.max(0,bottom-t)+'px'});
spot.style.borderRadius=Math.min(18,Math.max(7,r.height/4))+'px';
}
let arrowTarget=card.querySelector('[data-finish],[data-rating-next]')||el;
if(el.matches('.pin-keypad')){
 const pin=state.route==='manager-pin'?(state.managerPin||'0000'):(current().pin||'1111');
 const digit=pin[pinBuffer.length];
 if(digit)arrowTarget=[...el.querySelectorAll('.pin-key')].find(b=>b.querySelector('strong')?.textContent===digit)||el;
}
if(el.matches('input[type="checkbox"]'))arrowTarget=el;
if(card.contains(arrowTarget)||el.matches('.quiz-options')){window.RAPencil?.hide();return}
const arrowSource=card;
const quizIndex=state.route==='slow-self-quiz'?state.slowSelfQuiz?.index:state.route==='assigned-attestation'?state.activeAttestation?.index:state.route==='assigned-test'?state.activeQuiz?.index:'';
const arrowKey=[key,state.route,quizIndex,pinBuffer.length,el.getAttribute('onclick')||'',arrowTarget.getAttribute('onclick')||'',state.studyAssignmentId?document.querySelector('#modal h2')?.textContent||'':''].join('|');
const ar=arrowTarget.getBoundingClientRect(),centerX=ar.left+ar.width/2,centerY=ar.top+ar.height/2;
const obstruction=document.elementFromPoint(centerX,centerY);
if((obstruction&&arrowTarget.contains(obstruction))||arrowTarget.contains(card)||card.contains(arrowTarget)){
 window.RAPencil?.point(arrowSource,arrowTarget,arrowKey)
}else window.RAPencil?.hide();



}
function pinModeRoute(){return ['manager-pin','staff-pin'].includes(state.route)}
function rSelfResult(e){return state.route==='slow-self-quiz'&&state.slowSelfQuiz&&!state.slowSelfQuiz.itemId&&state.slowSelfQuiz.index>=state.slowSelfQuiz.questions.length&&e.target.closest('[data-self-request],[data-self-return]')}
function schedule(){if(!frame)frame=requestAnimationFrame(place)}
// Native navigation has its own touch/click path after the demo. No guide gate or stale inline target.
// Manager shortcuts reuse the existing sections and reports.
window.raManagerNavSection=function(section){
 if(state.auth!=='manager'||guided())return;
 const selector=section==='archive'?'#archiveBox':section==='training'?'.ra-workflow-manager':null;
 if(!selector)return;
 if(state.route!=='home')go('home');
 const node=document.querySelector(selector);
 if(node){node.scrollIntoView({block:'start',behavior:'auto'});return}
 if(section==='training')showToast('Пока нет заданий и запросов на аттестацию');
};
function freeNavAction(action,button,event){
 if(state.auth==='manager'){
  if(action==="go('home')"){go('home');return true}
  if(action==="raOpsFinance()"){window.raOpsFinance();return true}
  if(action==="raOpsChecks()"){window.raOpsChecks();return true}
  if(action==="raOpsSchedule()"){window.raOpsSchedule();return true}
  if(action==="raManagerNavSection('training')"){window.raManagerNavSection('training');return true}
  if(action==="raManagerNavSection('archive')"){window.raManagerNavSection('archive');return true}
  if(action==="openEmployeeForm()"){openEmployeeForm();return true}
 }
 if(state.auth==='staff'){
  if(action==="go('home')"){go('home');return true}
  if(action==="state.learnArea='kitchen';go('learn')"){state.learnArea='kitchen';go('learn');return true}
  if(action==="state.learnArea='bar';go('learn')"){state.learnArea='bar';go('learn');return true}
  if(action==="raOpsChecks()"){window.raOpsChecks();return true}
  if(action==="raOpsSchedule()"){window.raOpsSchedule();return true}
 }
 if(action==='goRoles()'){goRoles();return true}
 if(typeof button.onclick==='function'){button.onclick.call(button,event);return true}
 return false
}
let freeNavTouch=null;
function handleFreeNav(event){
 const button=event.target?.closest?.('#nav button');
 if(!button||button.disabled||guided()||!state.auth||modal()||document.getElementById('raProductIntro')?.classList.contains('show')||document.getElementById('korrestAbout')?.classList.contains('show'))return;
 const action=button.getAttribute('onclick')||'';
 if(!action)return;
 if(event.type==='click'&&freeNavTouch?.action===action&&Date.now()-freeNavTouch.time<450){event.preventDefault();event.stopImmediatePropagation();return}
 if(event.type==='touchend'){
  if(event.changedTouches?.length!==1)return;
  freeNavTouch={action,time:Date.now()};
 }
 event.preventDefault();event.stopImmediatePropagation();
 clearHandoff();unlockFreeMode();
 freeNavAction(action,button,event);
}
document.addEventListener('touchend',handleFreeNav,{capture:true,passive:false});
document.addEventListener('click',handleFreeNav,true);
document.addEventListener('click',e=>{
if(e.target.closest('.tour-launch')){e.preventDefault();e.stopImmediatePropagation();launch();return}
if(!guided()||document.getElementById('raProductIntro')?.classList.contains('show'))return;
const guideBack=e.target.closest('#raNativeGuide [data-back],.ra-learning-note [data-learning-back]');
if(guideBack){e.preventDefault();e.stopImmediatePropagation();goBack();return}
const guideQuit=e.target.closest('#raNativeGuide [data-quit],.ra-learning-note [data-learning-quit]');
if(guideQuit){e.preventDefault();e.stopImmediatePropagation();finish();return}
if(e.target.closest('#raNativeGuide,.ra-learning-note'))return;
const surface=learningSurface();
const allowed=(target?.isConnected&&(target.contains(e.target)||(target.matches('.area-top,.area-top h3')&&target.closest('.area-card')?.contains(e.target))))||(surface&&surface.contains(e.target));
const modalClose=modal()&&e.target.closest('#modal .closebtn');
const pinBack=pinModeRoute()&&e.target.closest('.pin-back');
const menuChoice=state.route==='learn'&&!modal()&&e.target.closest('.toolbar .chip,#menuBlock .menu-card,#menuBlock [data-self-block],#menuBlock [data-dish-test],.head button,.ra-assigned-menu button');
const dishChoice=state.auth==='manager'&&modal()&&e.target.closest('#modal .ra-dish-choice');
if(!allowed&&!modalClose&&!pinBack&&!menuChoice&&!dishChoice){e.preventDefault();e.stopImmediatePropagation();return}
const s=currentStep();if(!s)return;
const m=modal(),close=e.target.closest('#modal .closebtn'),mgr=state.auth==='manager',staff=state.auth==='staff';
if(mgr&&s.n===2&&m&&close)state.guideSales=true;
if(mgr&&s.n===3&&e.target.closest('[data-shift-role="bar"]'))state.guideCheckedBar=true;
if(mgr&&s.n===3&&m&&close)state.guideManagerCheck=true;
if(mgr&&e.target.closest('#roleBtn')&&state.assignedTests.some(t=>t.employeeId==='e1'&&t.block==='Салаты'&&t.assignedByManager)){state.guideManagerDone=true;rememberHandoff()}
if(state.route==='roles'&&e.target.closest('.role-card:nth-child(2)')&&state.guideManagerDone)rememberHandoff();
if(staff&&state.route==='assigned-test-result'&&e.target.closest('.quiz-result .primary'))state.guideTrainingAttempt=true;
if(staff&&rSelfResult(e)&&!window.raAssignedStudyResume?.()){if(state.learnArea==='bar')state.guideBarSeen=true;else state.guideSelfSeen=true}
if(staff&&s.n===4&&m&&close&&state.learnArea==='bar'&&!state.studyAssignmentId)state.guideBarSeen=true;


if(staff&&s.n===5&&e.target.matches('#modal input[data-shift-id]'))state.guideHall=!!document.querySelector('#modal input[data-shift-id]:checked');
if(staff&&s.n===5&&m&&close&&state.guideHall)state.guideHallClosed=true;
if(staff&&s.n===6&&m&&close)state.guideSchedule=true;

save();setTimeout(schedule,30)
},true);
window.addEventListener('pageshow',()=>{schedule();setTimeout(schedule,180)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){schedule();setTimeout(schedule,180)}});
window.addEventListener('ra-intro-change',schedule);window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);
// In free mode nav is normal navigation, not a continuation of an assignment screen.
const freeGo=go;
go=function(route){
 if(!guided()&&(route==='home'||route==='learn')){state.studyAssignmentId=null;state.resumeStudyAssignmentId=null;clearHandoff();unlockFreeMode()}
 return freeGo.apply(this,arguments)
};
const ae=activeEmployees;activeEmployees=function(){return ae().filter(e=>!guided()||e.role!=='Бармен')};
const base=render;render=function(){recoverHandoff();base();schedule()};
const om=openModal,cm=closeModal;openModal=function(){clearReadingRail();om.apply(this,arguments);schedule()};closeModal=function(){clearReadingRail();cm.apply(this,arguments);schedule()};
const reset=window.restartAcademyTour;
window.restartAcademyTour=async function(){clearHandoff();state.compactDemo=true;state.compactVersion=9;resetViews();state.shiftChecks={};state.miniTrainingRead={};['guideSales','guideHall','guideHallClosed','guideManagerCheck','guideCheckedBar','guideCheckedManager','guideManagerDone','guideStaffDone','guideRatingSeen','guideTrainingAttempt','guideAssignmentPreview','guideSelfSeen','guideBarSeen','guideMini','guideSchedule','guidePay'].forEach(k=>state[k]=false);lastKey='';await reset();schedule()};
if(state.compactDemo&&state.compactVersion!==9){state.compactDemo=false;save()}
render();
})();
