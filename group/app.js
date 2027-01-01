const goals=[{key:'play',name:'Just for fun & play',emoji:'🎭',color:'#f4d9c7'},{key:'connection',name:'Build connection',emoji:'♡',color:'#f0ddeb'},{key:'communication',name:'Practise communication',emoji:'▰',color:'#f8e2b6'},{key:'team',name:'Work together',emoji:'✳',color:'#dcebe1'},{key:'rhythm',name:'Move & find a rhythm',emoji:'♫',color:'#dfe0f7'},{key:'creative',name:'Make & imagine',emoji:'✎',color:'#f8d7c9'},{key:'adventure',name:'Go on an adventure',emoji:'◆',color:'#d4e8eb'},{key:'reflection',name:'Explore strengths & feelings',emoji:'✦',color:'#eae9c8'}];
const $=id=>document.getElementById(id), h=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
let facilitatorMode='guided';
try{if(localStorage.getItem('playgroundLabs.preview.group.facilitatorMode.v4')==='independent')facilitatorMode='independent'}catch{}
function updateMode(){
 document.body.dataset.facilitatorMode=facilitatorMode;
 document.querySelectorAll('button[data-facilitator-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.facilitatorMode===facilitatorMode)));
 $('mode-description').textContent=facilitatorMode==='guided'?'Coach Sue is here when you need her.':'Straight to the activities. Coaching is available on request.';
}
function setFacilitatorMode(mode){
 if(!['guided','independent'].includes(mode)||mode===facilitatorMode)return;
 facilitatorMode=mode;try{localStorage.setItem('playgroundLabs.preview.group.facilitatorMode.v4',mode)}catch{}
 if(mode==='independent'){coachStep=-1;resetCoachHelp()}
 updateMode();
 if($('detail').open){renderDetail();const btn=$('detail').querySelector('[data-facilitator-mode="'+mode+'"]');btn?.focus()}
}
function detailModeMarkup(){return '<div class="detail-mode"><span class="mode-label">Support</span><div class="facilitator-switch" role="group" aria-label="Activity support"><button type="button" data-facilitator-mode="independent" aria-pressed="'+(facilitatorMode==='independent')+'">Independent</button><button type="button" data-facilitator-mode="guided" aria-pressed="'+(facilitatorMode==='guided')+'">Guided</button></div></div>'}
let completedIds=new Set(), lastRecorded='', selected=[], view='home', matches=[], plan=[], active=null, coachStep=-1, libraryLimit=24,suggestionLimit=3;
const ritualActivities=[
{id:'r-arrive',title:'Quiet arrival',type:'Opening ritual',goals:['connection'],time:5,min:1,max:30,energy:'Quiet',equipment:'None',mission:'Begin with a predictable, low-demand pause.',steps:['Welcome everyone with the same brief invitation.','Offer a seated or standing pause. People can look around, listen, stretch gently or simply be present.','Give a clear cue that the next activity is beginning.'],adapt:['No eye contact, talking or stillness required.'],debrief:['Would you like to join in or watch next?'],review:false},
{id:'r-checkout',title:'One-word checkout',type:'Closing ritual',goals:['reflection'],time:5,min:1,max:30,energy:'Quiet',equipment:'None',mission:'Make the end of the group predictable and optional.',steps:['Invite everyone to offer one word, gesture or symbol about the group, or pass.','Give everyone time and avoid asking for explanations.','Thank everyone, including observers, and name what happens next.'],adapt:['Use a gesture, a written word, AAC, or quiet observation.'],debrief:['What will you take with you, if you want to share?'],review:false},
{id:'r-stretch',title:'Quiet stretch & transition',type:'Closing ritual',goals:['rhythm'],time:5,min:1,max:30,energy:'Quiet',equipment:'None',mission:'Offer a predictable quieter ending.',steps:['Invite optional comfortable movements while seated or standing.','Allow quiet observation or stillness.','Thank everyone and announce the next transition.'],adapt:['No required movements or breath patterns.'],debrief:['What helped the group finish comfortably?'],review:false},
{id:'r-thanks',title:'Thank you & reset',type:'Closing ritual',goals:['connection'],time:5,min:1,max:30,energy:'Quiet',equipment:'None',mission:'Close with the same short acknowledgement each time.',steps:['Tell the group the activity is finished.','Say “Thanks for showing up, however you joined in.”','Invite voluntary help resetting the space and explain what happens next.'],adapt:['No response is required.'],debrief:['If you want, notice one thing you enjoyed.'],review:false}];
const get=id=>activities.concat(ritualActivities).find(a=>a.id===id), goal=k=>goals.find(g=>g.key===k), tone=a=>goal(a.goals[0])?.color||'#e7e7d8';
const openingIds=['i1','i2','i9','r-arrive'],closingIds=['r-checkout','r-stretch','r-thanks'];
let routine={mode:'one',opening:'i1',closing:'r-checkout'};
try{const saved=JSON.parse(localStorage.getItem('playgroundLabs.preview.group.routine.v4')||'null');if(saved&&openingIds.includes(saved.opening)&&closingIds.includes(saved.closing))routine={...saved,mode:saved.mode==='recurring'?'recurring':'one'}}catch{}
const recurring=()=>routine.mode==='recurring', fixed=id=>recurring()&&(id===routine.opening||id===routine.closing), ritualMinutes=()=>recurring()?get(routine.opening).time+get(routine.closing).time:0;
function renderRoutine(){document.querySelectorAll('[data-routine-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.routineMode===routine.mode)));$('routine-settings').hidden=!recurring();$('opening').value=routine.opening;$('closing').value=routine.closing;}
function updateRoutine(){plan=plan.filter(id=>!fixed(id));renderRoutine();renderPlan();recommend();renderLibrary()}
const validGoals=keys=>Array.isArray(keys)?[...new Set(keys.filter(k=>goals.some(g=>g.key===k)))]:[];
const goalNames=keys=>validGoals(keys).map(k=>goal(k).name).join(' · ');
const matchingGoals=a=>selected.filter(k=>a.goals.includes(k));
const goalCount=a=>matchingGoals(a).length;
function goalTags(a){const keys=selected.length?matchingGoals(a):a.goals;return keys.length?'<div class="match-tags" aria-label="'+(selected.length?'Selected goals matched':'Activity goals')+'">'+keys.map(k=>'<span style="--tag-tone:'+goal(k).color+'">'+h(goal(k).name)+'</span>').join('')+'</div>':''}
function renderGoals(){
 if(!$('goals').children.length)$('goals').innerHTML=goals.map(g=>'<button class="goal" type="button" data-goal="'+g.key+'" aria-pressed="false" style="--tone:'+g.color+'"><span aria-hidden="true">'+g.emoji+'</span>'+h(g.name)+'<span class="goal-check" aria-hidden="true">✓</span></button>').join('');
 document.querySelectorAll('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',String(selected.includes(b.dataset.goal))));
 $('goal-status').textContent=selected.length?selected.length+' '+(selected.length===1?'goal':'goals')+' selected. Tap again to remove.':'Select one or more goals, or leave them open.';
 $('any').textContent=selected.length?'Clear goals':'Help me choose';
}
function favouriteButton(id){if(!activities.some(a=>a.id===id))return '';const on=toolkit.favourites.includes(id);return '<button class="outline fav-button" data-fav="'+h(id)+'" aria-pressed="'+on+'" aria-label="'+(on?'Remove '+h(get(id).title)+' from favourites':'Save '+h(get(id).title)+' to favourites')+'">'+(on?'★ Saved':'☆ Favourite')+'</button>'}
// Navigation-only pause: preserve all original adventure records, save IDs and direct URLs.
const strandedDiscoveryPaused=true;
const discoverableActivities=()=>activities.filter(a=>!(strandedDiscoveryPaused&&a.adventureLink));
function strandedReadiness(a){return a?.adventureLink?(strandedDiscoveryPaused?"Paused":a.adventureLink.includes("lost-signal/")?"Ready to play":"Coming soon"):""}
function unavailableAdventure(a){return ["Coming soon","Paused"].includes(strandedReadiness(a))}
function unavailableAdventureNotice(a){return strandedReadiness(a)==="Paused"?"Paused. This saved planning entry is preserved; choose another available activity for this session.":"Coming soon. This saved planning entry is preserved; choose an available activity before facilitating."}
function readinessMarkup(a){const state=strandedReadiness(a);return state?'<p class="meta"><b>'+state+'</b></p>':''}
function card(a){return '<article class="card" style="--tone:'+tone(a)+'"><span class="pill">'+h(a.type)+'</span><h3>'+h(a.title)+'</h3>'+readinessMarkup(a)+'<p class="meta">'+a.time+' min · '+a.min+'–'+a.max+' people · '+h(a.energy)+'</p><p>'+h(a.mission)+'</p>'+goalTags(a)+(participationNeed&&participationFits(a,participationNeed)?'<p class="meta b2-match">'+h(needLabel(participationNeed))+'</p>':'')+'<p class="meta">'+(guideMaterials(a)==='None'?'No equipment':h(guideMaterials(a)))+(a.review?' · Program approval check':'')+'</p><div class="card-actions"><button class="primary" data-open="'+a.id+'">'+(unavailableAdventure(a)?'View status':'See how to lead it')+'</button><button class="outline" data-add="'+a.id+'" '+((plan.includes(a.id)||fixed(a.id)||unavailableAdventure(a))?'disabled':'')+'>'+(fixed(a.id)?'Fixed ritual':plan.includes(a.id)?'Added':unavailableAdventure(a)?strandedReadiness(a):'Add to session')+'</button>'+favouriteButton(a.id)+'</div></article>'}
function eligible(a){let n=Number($('size').value), time=Number($('time').value)-ritualMinutes(), energy=$('energy').value, m=$('materials').value;return !unavailableAdventure(a)&&participationFits(a,participationNeed)&&!fixed(a.id)&&a.min<=n&&a.max>=n&&a.time<=time&&(!energy||a.energy===energy)&&activityMaterialFits(a,m)&&(!selected.length||goalCount(a)>0)}
function recommend(scroll=false){
 matches=activities.filter(eligible).sort(rankActivity);
 const top=[], remaining=[...matches];
 while(top.length<3&&remaining.length){
  remaining.sort((a,b)=>goalCount(b)-goalCount(a)||recentRank(a)-recentRank(b)||Number(a.review)-Number(b.review)||Number(top.some(x=>x.type===a.type))-Number(top.some(x=>x.type===b.type))||Number(top.some(x=>x.energy===a.energy))-Number(top.some(x=>x.energy===b.energy))||a.time-b.time);
  top.push(remaining.shift());
 }
 const rest=matches.filter(a=>!top.includes(a)),expanded=suggestionLimit>3;
 $('suggestions').innerHTML='<div class="result-heading"><div><h2>Coach Sue’s top picks</h2>'+(selected.length?'<p class="selected-goal-summary">'+h(goalNames(selected))+'</p>':'')+'<p class="meta">'+matches.length+' matching activities · Based on your goals, group size, time, energy and materials'+(participationNeed?' · '+h(needLabel(participationNeed)):'')+''+(recurring()?' · '+Math.max(0,Number($('time').value)-ritualMinutes())+' min for main activities':'')+'</p></div>'+(matches.length||recurring()?'<button class="outline" id="make-plan">'+(recurring()?'Build recurring session':'Build a starter session')+'</button>':'')+'</div>'+(top.length?'<div class="cards">'+top.map(card).join('')+'</div>'+(rest.length?'<div class="more-row"><button class="outline" id="toggle-matches" aria-expanded="'+expanded+'">'+(expanded?'Hide other matches':'See all '+matches.length+' matching activities')+'</button></div>'+(expanded?'<h3>More matching activities</h3><div class="cards">'+rest.slice(0,suggestionLimit-3).map(card).join('')+'</div>'+(rest.length>suggestionLimit-3?'<div class="more-row"><button class="outline" id="more-suggestions">Show more matching activities</button></div>':''):''):''):'<div class="empty">No activity fits your current filters and selected goals. Try a different goal, time, energy, materials or participation preference. No need to force an activity to fit.</div>');
 if(scroll)$('suggestions').scrollIntoView({block:'start',behavior:'smooth'});
}
const normalizeSearch=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const searchIndex=discoverableActivities().map(a=>({a,title:normalizeSearch([a.title,...(a.aliases||[])].join(' ')),primary:normalizeSearch([a.title,a.collection,a.type,a.source,a.mission,a.equipment==='None'?'no equipment no materials zero equipment equipment free':a.equipment,a.energy,a.move,...(a.aliases||[]),...a.goals.map(g=>goal(g)?.name||g),a.collection==='Stranded missions'?'stranded series survival adventure missions':''].join(' ')),secondary:normalizeSearch([...(a.steps||[]),...(a.adapt||[]),...(a.variations||[]),...(a.debrief||[]),a.tip,batch2Profile(a)?.tip,batch2Profile(a)?.variation].join(' '))}));
function searchActivities(query,type='',collection=''){
 const q=normalizeSearch(query),noEquipment=/\b(?:no equipment|no materials|equipment free|without equipment|without materials)\b/.test(q);
 const words=q.replace(/\b(?:no equipment|no materials|equipment free|without equipment|without materials)\b/g,'').split(' ').filter(Boolean);
 return searchIndex.filter(({a})=>(!type||a.type===type)&&(!collection||a.collection===collection)&&(!noEquipment||activityMaterialFits(a,'None'))&&participationFits(a,participationNeed)).map(row=>({a:row.a,score:words.some(w=>!row.primary.includes(w)&&!row.secondary.includes(w))?-1:(words.length&&row.title.includes(q)?100:0)+words.reduce((n,w)=>n+(row.title.includes(w)?15:row.primary.includes(w)?5:1),0)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).map(x=>x.a);
}
function renderLibrary(){const q=$('search').value.trim(),list=searchActivities(q,$('format').value,$('collection').value);$('all').innerHTML=list.length?list.slice(0,libraryLimit).map(card).join('')+(list.length>libraryLimit?'<div class="more-row"><button class="outline" id="more-library">Show more activities</button></div>':''):'<div class="empty">No activities match. Try a shorter search or change the filters.</div>';$('library-count').textContent='Showing '+Math.min(libraryLimit,list.length)+' of '+list.length+' activities · '+discoverableActivities().length+' total'}

function setView(v,scroll=true){view=v;$('hero').hidden=v!=='home';for(const key of ['home','library','plan','toolkit','prompts'])$(key).hidden=key!==v;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-current',b.dataset.view===v?'page':'false'));if(v==='library')renderLibrary();if(v==='plan')renderPlan();if(v==='home')recommend();if(v==='toolkit')renderToolkit();if(v==='prompts')renderPrompts();if(scroll)$ (v).scrollIntoView({block:'start',behavior:'smooth'})}
function preparationText(a){return a.prep?'Gather: '+a.prep.materials.join('; ')+'. Set up: '+a.prep.setup+(a.review?' Check local program approval before using these materials.':'')+' Alternative: '+a.prep.alternative:'No extra equipment needed. Choose a comfortable space, demonstrate one round and offer a way to observe or pass.'}
function preparationMarkup(a){if(!a.prep)return '';return '<section class="prep-block"><h3>Before you start</h3>'+(a.review?'<p class="prep-caution"><strong>Check with your program first.</strong> Use only permitted materials and an appropriate setup. If they are not available, use the alternative.</p>':'')+'<h4>Gather</h4><ul>'+a.prep.materials.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><h4>Set up the space</h4><p>'+h(a.prep.setup)+'</p><h4>Alternative setup</h4><p>'+h(a.prep.alternative)+'</p></section>'}
function sessionPrepMarkup(ids){const list=ids.map(get).filter(a=>a?.prep||selectedAdapt(a)?.materials!=='None'&&selectedAdapt(a));if(!list.length)return '';return '<details class="session-prep" open><summary>Get your materials ready</summary><p class="meta">Suggested quantities are per person, pair or team where noted. Reuse materials between activities when practical.</p>'+list.map(a=>selectedAdapt(a)?'<div class="session-prep-item"><h3>'+h(a.title)+'</h3><p>'+h(guideMaterials(a)==='None'?'No equipment':guideMaterials(a))+'</p>'+(a.review?'<p class="prep-caution">Check local program approval.</p>':'')+'</div>':'<div class="session-prep-item"><h3>'+h(a.title)+'</h3>'+(a.review?'<p class="prep-caution"><strong>Program approval check</strong></p>':'')+'<ul>'+a.prep.materials.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><p><b>Setup:</b> '+h(a.prep.setup)+'</p><p><b>Alternative:</b> '+h(a.prep.alternative)+'</p></div>').join('')+'</details>'}
function printGuide(a){if(unavailableAdventure(a))return '<div class="print-guide"><p>'+h(unavailableAdventureNotice(a))+'</p></div>';const v=selectedAdapt(a);if(v)return '<div class="print-guide">'+adaptationDetail(a,v)+'<p><b>Optional debrief:</b> '+h(a.debrief.join(' '))+'</p></div>';return '<div class="print-guide"><p><b>Preparation:</b> '+h(preparationText(a))+'</p><ol>'+a.steps.map(x=>'<li>'+h(x)+'</li>').join('')+'</ol><p><b>Participation choices:</b> '+h(a.adapt.join(' '))+' Observe or pass.</p>'+(batch2Profile(a)?'<p><b>Optional variation:</b> '+h(batch2Profile(a).variation)+'</p>':'')+'<p><b>Optional debrief:</b> '+h(a.debrief.join(' '))+'</p></div>'}
function ritualRow(id,phase){const a=get(id),n=Number($('size').value);const warning=n<a.min||n>a.max?' <p class="meta">Adjust to a comfortable size or choose a different ritual. For Pass the Clap, a pair can exchange a quiet signal or observe a staff demonstration.</p>':'';return '<div class="plan-row fixed-row"><div><p class="meta">'+h(phase)+' · Familiar ritual · '+a.time+' min</p><h3>'+h(a.title)+'</h3>'+warning+printGuide(a)+'</div><button data-open="'+a.id+'">Guide</button><button data-view="home">Change ritual</button></div>'}
function renderPlan(){ $('plan-confirmation').hidden=true; $('plan-tools').hidden=!recurring()&&!plan.length;plan=plan.filter(id=>!fixed(id));completedIds=new Set([...completedIds].filter(id=>plan.includes(id)));let mins=plan.reduce((t,id)=>t+get(id).time,0)+ritualMinutes(),count=plan.length+(recurring()?2:0);$('count').textContent=count;$('total').textContent=count?mins+' minutes planned · '+count+(count===1?' activity':' activities')+(mins>Number($('time').value)?' · Over your selected time':' · '+(Number($('time').value)-mins)+' min available for transitions or more play'):'No activities added yet';let body=plan.length?plan.map((id,i)=>{let a=get(id);return '<div class="plan-row"><div><p class="meta">'+(i+1)+'. '+h(a.type)+' · '+a.time+' min'+(a.review?' · Program approval check':'')+'</p><h3>'+h(a.title)+'</h3>'+readinessMarkup(a)+goalTags(a)+(selectedAdapt(a)?'<p class="meta">Version: '+h(selectedAdapt(a).title)+'</p>':'')+'<label class="used-check no-print"><input type="checkbox" data-completed="'+h(id)+'" '+(completedIds.has(id)?'checked':'')+'> Completed</label>'+printGuide(a)+'</div><button data-open="'+a.id+'">Guide</button><button data-move="'+i+'" data-dir="-1" '+(i===0?'disabled':'')+' aria-label="Move activity earlier">↑</button><button data-move="'+i+'" data-dir="1" '+(i===plan.length-1?'disabled':'')+' aria-label="Move activity later">↓</button><button data-replace="'+i+'">Replace</button><button data-remove="'+a.id+'">Remove</button></div>'}).join(''):'<div class="empty"><p>'+(recurring()?'Choose a main activity if you have time. Familiar rituals alone are okay for a short group.':'Pick an activity from the recommendations or the library.')+'</p><button class="primary" data-view="home">Find activities</button></div>';
$('plan-list').innerHTML=sessionGoalSummary()+sessionPrepMarkup(recurring()?[routine.opening,...plan,routine.closing]:plan)+(recurring()?'<div class="session-template"><p class="meta">Recurring group'+(activeGroup&&toolkit.groups.find(g=>g.id===activeGroup)?' · '+h(groupLabel(activeGroup)):'')+' · Keep the routine, change the main activity</p>'+ritualRow(routine.opening,'Opening')+'<h3 class="phase-title">Main activities</h3>'+body+ritualRow(routine.closing,'Closing')+'<button class="outline" id="next-session">Plan the next group</button></div>':body);}
function lockVersion(id){const a=get(id);if(versionsFor(a).length&&!chosenAdaptations[id])chosenAdaptations[id]=selectedAdapt(a)?.key||'original'}
function add(id){if(fixed(id)||unavailableAdventure(get(id)))return;if(!plan.includes(id)){lockVersion(id);plan.push(id)}renderPlan();recommend();renderLibrary();if($('detail').open)renderDetail()}
function plannedGoals(ids){return new Set(ids.flatMap(id=>get(id)?.goals||[]))}
function chooseSession(candidates,existing,budget,rituals=[]){
 const base=[...existing],timeOf=ids=>ids.reduce((n,id)=>n+get(id).time,0);
 if(timeOf(base)>=budget)return base;
 const score=ids=>{
  const all=ids.map(get),covered=plannedGoals([...ids,...rituals]),coveredCount=selected.filter(k=>covered.has(k)).length;
  const types=new Set(all.map(a=>a.type)).size,energies=new Set(all.map(a=>a.energy)).size;
  const themes=new Set(all.flatMap(a=>a.goals)).size;
  return coveredCount*1000+timeOf(ids)*12+types*16+energies*10+themes*3-all.reduce((n,a)=>n+recentRank(a)*12+Number(a.review)*10,0)-ids.length*3;
 };
 let beam=[base],best=base;
 const ranked=[...candidates].sort(rankActivity);
 for(let depth=0;depth<8;depth++){
  const next=new Map();
  for(const ids of beam){
   const left=budget-timeOf(ids);
   for(const a of ranked){
    if(a.time>left||ids.includes(a.id))continue;
    const list=[...ids,a.id],key=[...list].sort().join('|');
    if(!next.has(key))next.set(key,{list,score:score(list)});
   }
  }
  if(!next.size)break;
  const options=[...next.values()].sort((a,b)=>b.score-a.score).slice(0,24);
  beam=options.map(x=>x.list);if(options[0].score>score(best))best=options[0].list;
 }
 if(base.length)return best;
 // A short, approachable opener; varied main play; a quieter finish when available.
 return best.sort((x,y)=>{const phase=a=>a.time<=5&&a.energy==='Active'?0:a.energy==='Quiet'?2:1;return phase(get(x))-phase(get(y))||get(x).time-get(y).time});
}
function buildSession(){
 const budget=Math.max(0,Number($('time').value)-(recurring()?ritualMinutes():5));
 plan=chooseSession(activities.filter(eligible),plan,budget,recurring()?[routine.opening,routine.closing]:[]);plan.forEach(lockVersion);
 setView('plan');
 status('plan-status',recurring()?'Familiar opening and closing included.':'Up to five minutes reserved for transitions or optional reflection. Adjust freely.');
}
function replaceOptions(i){
 const old=get(plan[i]);if(!old)return;
 const others=plan.filter((_,j)=>j!==i),left=Number($('time').value)-ritualMinutes()-others.reduce((n,id)=>n+get(id).time,0);
 const choices=activities.filter(a=>eligible(a)&&a.time<=left&&!plan.includes(a.id)).sort((a,b)=>goalCount(b)-goalCount(a)||Number(others.some(id=>get(id).type===a.type))-Number(others.some(id=>get(id).type===b.type))||Math.abs(a.time-old.time)-Math.abs(b.time-old.time)||rankActivity(a,b));
 const d=$('replace-dialog');$('replace-title').textContent='Replace '+old.title;
 $('replace-options').innerHTML=choices.length?choices.map(a=>'<option value="'+h(a.id)+'">'+h(a.title)+' · '+a.time+' min · '+h(a.type)+'</option>').join(''):'<option value="">No alternatives fit the remaining time and filters</option>';
 $('replace-confirm').disabled=!choices.length;d.dataset.index=i;d.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.replace!==undefined)replaceOptions(Number(b.dataset.replace));if(b.id==='replace-confirm'){const d=$('replace-dialog'),id=$('replace-options').value;if(id&&get(id)){lockVersion(id);plan[Number(d.dataset.index)]=id;d.close();renderPlan();recommend();renderLibrary();}}if(b.id==='replace-cancel')$('replace-dialog').close();});
function sessionGoalSummary(){
 if(!selected.length)return '';
 const covered=plannedGoals([...plan,...(recurring()?[routine.opening,routine.closing]:[])]),yes=selected.filter(k=>covered.has(k)),no=selected.filter(k=>!covered.has(k));
 return '<div class="session-goal-summary"><h3>Session goals</h3>'+(yes.length?'<p><b>Included:</b> '+h(goalNames(yes))+'</p>':'<p>No selected goals are covered yet.</p>')+(no.length?'<p><b>Not yet covered:</b> '+h(goalNames(no))+'. Choose another activity if it fits your group and time.</p>':'<p>All your selected goals are represented in this plan.</p>')+'</div>';
}
function renderDetail(){if(active)renderPilot(active)}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.facilitatorMode){setFacilitatorMode(b.dataset.facilitatorMode);return}if(b.dataset.routineMode){routine.mode=b.dataset.routineMode;if(!recurring()){activeGroup=null;renderGroupPicker();persist();}$('routine-status').textContent='Choose rituals and save them for your next group.';updateRoutine()}if(b.dataset.goal){suggestionLimit=3;selected=selected.includes(b.dataset.goal)?selected.filter(k=>k!==b.dataset.goal):[...selected,b.dataset.goal];renderGoals();recommend();renderLibrary();renderPlan()}if(b.dataset.view)setView(b.dataset.view);if(b.dataset.open){active=get(b.dataset.open);resetPilot();resetExtras();resetCoachHelp();coachStep=-1;renderDetail();$('detail').showModal()}if(b.dataset.add)add(b.dataset.add);if(b.dataset.remove){plan=plan.filter(x=>x!==b.dataset.remove);renderPlan();recommend();renderLibrary()}if(b.dataset.move!==undefined){let i=+b.dataset.move,j=i+Number(b.dataset.dir);if(j>=0&&j<plan.length){[plan[i],plan[j]]=[plan[j],plan[i]];renderPlan()}}switch(b.id){case'save-routine':saveGroup();break;case'next-session':plan=[];completedIds.clear();lastRecorded='';chosenAdaptations={};$('plan-status').textContent='';setView('home');renderPlan();renderLibrary();break;case'any':selected=[];renderGoals();recommend(true);renderLibrary();renderPlan();break;case'make-plan':buildSession();break;case'toggle-matches':suggestionLimit=suggestionLimit>3?3:27;recommend();$('toggle-matches')?.focus();break;case'close':$('detail').close();break;case'start-guide':coachStep=0;renderDetail();break;case'full-instructions':coachStep=-1;renderDetail();$('start-guide')?.focus();break;case'prev':coachStep=Math.max(0,coachStep-1);renderDetail();break;case'next':coachStep++;if(coachStep>=active.steps.length+4)coachStep=-1;renderDetail();break;case'print':openPrintOptions();}});
$('filter').addEventListener('submit',e=>{e.preventDefault();suggestionLimit=3;recommend(true)});$('search').addEventListener('input',()=>{libraryLimit=24;if(view==='library')renderLibrary()});$('global-search').addEventListener('submit',e=>{e.preventDefault();libraryLimit=24;if(view!=='library'){$('format').value='';$('collection').value=''}setView('library',false);$('search').blur()});$('format').addEventListener('change',()=>{libraryLimit=24;renderLibrary()});$('collection').addEventListener('change',()=>{libraryLimit=24;renderLibrary()});['size','time','energy','materials'].forEach(id=>$(id).addEventListener('change',()=>{if($('filter').checkValidity()){suggestionLimit=3;recommend();renderPlan()}}));$('opening').innerHTML=openingIds.map(id=>'<option value="'+id+'">'+h(get(id).title)+'</option>').join('');$('closing').innerHTML=closingIds.map(id=>'<option value="'+id+'">'+h(get(id).title)+'</option>').join('');$('opening').addEventListener('change',()=>{routine.opening=$('opening').value;$('routine-status').textContent='Changes ready to save.';updateRoutine()});$('closing').addEventListener('change',()=>{routine.closing=$('closing').value;$('routine-status').textContent='Changes ready to save.';updateRoutine()});
/* Device-local facilitator toolkit. No participant records. */
const STORE='playgroundLabs.preview.group.toolkit.v4';
const blankToolkit=()=>({groups:[],favourites:[],plans:[],history:[]});
const uid=()=>crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3)|8).toString(16)});

const isId=x=>typeof x==='string'&&(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x));

const mainIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>activities.some(a=>a.id===id)))]:[];
const validRoutine=r=>r&&openingIds.includes(r.opening)&&closingIds.includes(r.closing)?{mode:r.mode==='recurring'?'recurring':'one',opening:r.opening,closing:r.closing}:null;
function cleanSettings(s={}){if(!s||typeof s!=='object')s={};return {size:Math.min(30,Math.max(1,Math.round(Number(s.size)||6))),time:[10,15,20,30,45,60].includes(Number(s.time))?Number(s.time):30,energy:['','Quiet','Active'].includes(s.energy)?s.energy:'',materials:['None','paper','all'].includes(s.materials)?s.materials:'None',goals:validGoals(Array.isArray(s.goals)?s.goals:[s.goal])}}

function sanitize(raw){
 if(!raw||typeof raw!=='object'||!['groups','favourites','plans','history'].every(k=>Array.isArray(raw[k])))throw Error('Not a Group Playground toolkit backup.');
 const t=blankToolkit();
 const normalize=(list,fn)=>{const seen=new Set();return list.slice(0,5000).flatMap(x=>{if(!x||!isId(x.id)||seen.has(x.id))return [];const v=fn(x);if(!v)return [];seen.add(x.id);return [v]})};
 t.groups=normalize(raw.groups,x=>{const r=validRoutine(x.routine);return r?{id:x.id,routine:{...r,mode:'recurring'},settings:cleanSettings(x.settings)}:null});
 t.favourites=mainIds(raw.favourites);
 const session=x=>{const r=validRoutine(x.routine);if(!r)return null;return {id:x.id,groupId:isId(x.groupId)?x.groupId:null,routine:r,settings:cleanSettings(x.settings),activities:mainIds(x.activities).filter(id=>r.mode!=='recurring'||id!==r.opening),...(x.versions&&typeof x.versions==='object'?{versions:cleanVersions(x.versions,x.activities)}:{})}};
 t.plans=normalize(raw.plans,session);t.history=normalize(raw.history,x=>({id:x.id,groupId:isId(x.groupId)?x.groupId:null,activities:mainIds(x.activities)}));return t;
}
let toolkit=blankToolkit(),activeGroup=null,tooltab='groups',storageAvailable=true;
try{const raw=localStorage.getItem(STORE);if(raw){toolkit=sanitize(JSON.parse(raw));localStorage.setItem(STORE,JSON.stringify(toolkit));routine={mode:'one',opening:'i1',closing:'r-checkout'}}else if(recurring()){activeGroup=uid();toolkit.groups.push({id:activeGroup,routine:{...routine},settings:cleanSettings()});localStorage.setItem(STORE,JSON.stringify(toolkit))}const last=localStorage.getItem('playgroundLabs.preview.group.active.v4');if(toolkit.groups.some(g=>g.id===last))activeGroup=last;}catch{storageAvailable=false}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(toolkit));localStorage.setItem('playgroundLabs.preview.group.active.v4',activeGroup||'');storageAvailable=true;return true}catch{storageAvailable=false;return false}}
function status(id,message){$(id).textContent=message}
function saveStatus(id,message){status(id,persist()?message:'Browser storage is unavailable. Changes last only for this visit. Download a backup to keep them.')}
function settings(){return cleanSettings({size:$('size').value,time:$('time').value,energy:$('energy').value,materials:$('materials').value,goals:selected})}
function applySettings(s){s=cleanSettings(s);['size','time','energy','materials'].forEach(k=>$(k).value=s[k]);selected=s.goals;renderGoals()}
function groupLabel(id){const i=toolkit.groups.findIndex(x=>x.id===id);return i<0?'One-time group':'Group '+(i+1)}
function renderGroupPicker(){const g=toolkit.groups.find(x=>x.id===activeGroup);$('saved-group').innerHTML='<option value="">New group</option>'+toolkit.groups.map(x=>'<option value="'+h(x.id)+'">'+h(groupLabel(x.id))+' · '+h(goalNames(x.settings.goals)||get(x.routine.opening).title)+'</option>').join('');$('saved-group').value=g?.id||''}
function selectGroup(id,go=true){const g=toolkit.groups.find(x=>x.id===id);activeGroup=g?.id||null;routine=g?{...g.routine}:{mode:'recurring',opening:'i1',closing:'r-checkout'};plan=[];completedIds.clear();lastRecorded='';chosenAdaptations={};$('plan-status').textContent='';if(g)applySettings(g.settings);renderGroupPicker();updateRoutine();persist();status('routine-status',g?'Saved routine loaded. Choose your main activities.':'Choose opening and closing rituals, then save the routine.');if(go)setView('home')}
function saveGroup(){const existing=toolkit.groups.find(g=>g.id===activeGroup);const g={id:existing?.id||uid(),routine:{...routine,mode:'recurring'},settings:settings()};if(existing)toolkit.groups=toolkit.groups.map(x=>x.id===g.id?g:x);else toolkit.groups.push(g);activeGroup=g.id;renderGroupPicker();saveStatus('routine-status','Saved '+groupLabel(g.id)+' in this browser.');renderPlan();recommend()}
function recentRank(a){if(!activeGroup)return 0;const recent=toolkit.history.filter(x=>x.groupId===activeGroup).slice(-3);return recent.some(x=>x.activities.includes(a.id))?1:0}
function rankActivity(a,b){return goalCount(b)-goalCount(a)||recentRank(a)-recentRank(b)||a.review-b.review||a.time-b.time}
function cleanVersions(versions,ids){return Object.fromEntries(mainIds(ids).flatMap(id=>{const key=versions?.[id];return key==='original'||adaptVersion(get(id),key)?[[id,key]]:[]}))}
function sessionData(){return {id:uid(),groupId:activeGroup,routine:{...routine},settings:settings(),activities:[...plan],versions:Object.fromEntries(plan.filter(id=>versionsFor(get(id)).length).map(id=>[id,selectedAdapt(get(id))?.key||'original']))}}
function planSignature(p){return JSON.stringify([p.groupId||null,p.routine,{...p.settings,goals:[...(p.settings.goals||[])].sort()},p.activities,p.activities.map(id=>p.versions?.[id]||'original')])}
function visibleSave(message,ok=true){status('plan-status','');const el=$('plan-confirmation');el.textContent=message;el.hidden=false;el.classList.toggle('save-error',!ok);}
function saveCurrent(asHistory){
 const item=sessionData();
 if(asHistory){
  const ids=plan.filter(id=>completedIds.has(id));
  if(!ids.length){visibleSave('Tick Completed beside the activities you actually used first.',false);return}
  const prior=toolkit.history.find(x=>x.id===lastRecorded);
  if(prior&&JSON.stringify(prior.activities)===JSON.stringify(ids)){visibleSave('These activities are already marked as used for this session.');return}
  if(prior){prior.activities=ids;}else toolkit.history.push({id:item.id,groupId:item.groupId,activities:ids});
  if(persist()){lastRecorded=prior?.id||item.id;visibleSave('Completed activities recorded. Your original session plan is unchanged.');recommend()}else visibleSave('Could not save to this browser. Download a toolkit backup.',false);
  return;
 }
 if(!plan.length&&!recurring()){visibleSave('Choose at least one activity first.',false);return}
 const existing=toolkit.plans.find(p=>planSignature(p)===planSignature(item));
 if(!existing)toolkit.plans.push(item);
 if(persist())visibleSave(existing?'Already saved as Plan '+(toolkit.plans.indexOf(existing)+1)+'. No duplicate created.':'Saved as Plan '+toolkit.plans.length+' in My toolkit.');
 else visibleSave('Could not save to this browser. Download a toolkit backup.',false);
}

function loadPlan(id){const p=toolkit.plans.find(x=>x.id===id);if(!p)return;activeGroup=toolkit.groups.some(g=>g.id===p.groupId)?p.groupId:null;routine={...p.routine};plan=[...p.activities];completedIds.clear();lastRecorded='';chosenAdaptations=Object.fromEntries(plan.map(id=>[id,p.versions?.[id]||'original']));applySettings(p.settings);renderGroupPicker();updateRoutine();status('plan-status','Saved plan loaded. You can adjust it or save another copy.');setView('plan')}
function sessionTitles(s){return [...(s.routine.mode==='recurring'?[s.routine.opening]:[]),...s.activities,...(s.routine.mode==='recurring'?[s.routine.closing]:[])].map(id=>get(id)?.title).filter(Boolean).join(' · ')}
function renderToolkit(){document.querySelectorAll('[data-tooltab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tooltab===tooltab)));let body='';
 if(tooltab==='groups'){body=toolkit.groups.length?toolkit.groups.map(g=>'<article class="toolkit-item"><div><h3>'+h(groupLabel(g.id))+'</h3><p>'+h(get(g.routine.opening).title)+' · '+h(get(g.routine.closing).title)+'</p><p class="meta">'+h(goalNames(g.settings.goals)||'Any goal')+' · '+g.settings.time+' min · '+g.settings.size+' people</p></div><div class="item-actions"><button class="primary" data-loadgroup="'+h(g.id)+'">Plan group</button><button class="outline" data-delete="groups" data-id="'+h(g.id)+'">Remove</button></div></article>').join(''):'<div class="empty">No saved groups yet. Select New group to create your first recurring routine.</div>'}
 if(tooltab==='favourites'){body=toolkit.favourites.length?'<div class="cards">'+toolkit.favourites.map(id=>card(get(id))).join('')+'</div>':'<div class="empty">Tap Favourite on an activity to keep it here. <button class="outline" data-view="library">Browse activities</button></div>'}
 if(tooltab==='plans'||tooltab==='history'){const isHistory=tooltab==='history',rows=toolkit[tooltab].slice().reverse();body=rows.length?rows.map(x=>'<article class="toolkit-item"><div><h3>'+(isHistory?'Activity set ':'Plan ')+(toolkit[tooltab].findIndex(y=>y.id===x.id)+1)+'</h3><p class="meta">'+h(groupLabel(x.groupId))+'</p><p>'+h(isHistory?x.activities.map(id=>get(id).title).join(' · '):sessionTitles(x))+'</p></div><div class="item-actions">'+(!isHistory?'<button class="primary" data-loadplan="'+h(x.id)+'">Open plan</button>':'')+'<button class="outline" data-delete="'+tooltab+'" data-id="'+h(x.id)+'">Remove</button></div></article>').join(''):'<div class="empty">'+(isHistory?'No activities marked as used yet. After a group, choose Mark activities used in My session.':'No saved session plans yet. Build a session and select Save session plan.')+'</div>'}
 $('toolkit-content').innerHTML=body; if(!storageAvailable)status('toolkit-status','Browser storage is unavailable. Download a backup to preserve changes.')}
function exportToolkit(){const blob=new Blob([JSON.stringify({format:'group-playground-toolkit',version:3,...toolkit},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='group-playground-toolkit-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('toolkit-status','Backup downloaded. Keep it somewhere safe.')}
$('backup-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error('Backup is too large.');const raw=JSON.parse(await f.text());if(raw.format!=='group-playground-toolkit'||![1,2,3].includes(raw.version))throw Error('Choose a Group Playground backup file.');const incoming=sanitize(raw);for(const k of ['groups','plans','history']){const existing=new Set(toolkit[k].map(x=>x.id));toolkit[k].push(...incoming[k].filter(x=>!existing.has(x.id)))}toolkit.favourites=[...new Set([...toolkit.favourites,...incoming.favourites])];renderGroupPicker();renderToolkit();recommend();renderLibrary();saveStatus('toolkit-status','Backup restored. Your existing items were kept.')}catch(err){status('toolkit-status','Could not restore. Choose a valid Group Playground backup file.')}finally{e.target.value=''}});
$('saved-group').addEventListener('change',e=>selectGroup(e.target.value,false));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.fav){const id=b.dataset.fav;if(!activities.some(a=>a.id===id))return;toolkit.favourites=toolkit.favourites.includes(id)?toolkit.favourites.filter(x=>x!==id):[...toolkit.favourites,id];persist();recommend();renderLibrary();if(view==='toolkit')renderToolkit();if($('detail').open)renderDetail();}
 if(b.dataset.tooltab){tooltab=b.dataset.tooltab;renderToolkit()}
 if(b.dataset.loadgroup)selectGroup(b.dataset.loadgroup);
 if(b.dataset.loadplan)loadPlan(b.dataset.loadplan);
 if(b.dataset.delete&&['groups','plans','history'].includes(b.dataset.delete)){const k=b.dataset.delete;if(!confirm('Remove this saved item from your toolkit?'))return;toolkit[k]=toolkit[k].filter(x=>x.id!==b.dataset.id);if(k==='groups'&&activeGroup===b.dataset.id){activeGroup=null;renderGroupPicker();renderPlan()}saveStatus('toolkit-status','Item removed.');renderToolkit();}
 switch(b.id){case'new-group':selectGroup(null);break;case'save-plan':saveCurrent(false);break;case'record-session':saveCurrent(true);break;case'open-saved-plans':tooltab='plans';setView('toolkit');break;case'export-toolkit':exportToolkit();break;case'import-toolkit':$('backup-file').click();break;}
});
if(activeGroup){const g=toolkit.groups.find(x=>x.id===activeGroup);if(g){routine={...g.routine};applySettings(g.settings)}}
$('collection').innerHTML='<option value="">All collections</option>'+[...new Set(discoverableActivities().map(a=>a.collection))].sort().map(c=>'<option>'+h(c)+'</option>').join('');
$('prompt-category').innerHTML=Object.keys(promptDecks).map(k=>'<option>'+h(k)+'</option>').join('');
$('prompt-category').addEventListener('change',()=>{promptCurrent='';renderPrompts()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.gamePrompt&&active?.id===b.dataset.gamePrompt){const value=drawGamePrompt(active.id);$('game-prompt-result').textContent=value;b.textContent=isPracticeDeck(active.id)?'Next situation':'Another prompt';if(isPracticeDeck(active.id))refreshBoundaryExample(active.id,value);const share=$('detail-content').querySelector('[data-display-action=prompt]');if(share)share.disabled=false;}
 if(b.dataset.drawTool){expandedLiveTools.add('activity');let t=b.dataset.drawTool;toolOutputs[t]=pickFrom(activityToolDecks[t]);renderDetail()}
 switch(b.id){case 'more-library':libraryLimit+=24;renderLibrary();break;case 'more-suggestions':suggestionLimit+=12;recommend();break;case 'draw-prompt':promptCurrent='';renderPrompts();break;case 'rice-next':riceDemoOpen=true;ricePage=Math.min(ricePage+1,riceCaptions.length-1);renderDetail();break;case 'rice-back':riceDemoOpen=true;ricePage=Math.max(ricePage-1,0);renderDetail();break;case 'adventure-start':startAdventure();break;case 'adventure-mission':labState.mission=pickFrom(active.adventure.missions);renderDetail();break;case 'adventure-twist':labState.twist=pickFrom(active.adventure.twists);renderDetail();break}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-completed]')){const id=e.target.dataset.completed;if(e.target.checked)completedIds.add(id);else completedIds.delete(id);}});
updateMode();renderGroupPicker();renderRoutine();renderGoals();recommend();renderLibrary();renderPlan();renderToolkit();
