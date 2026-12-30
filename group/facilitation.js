// Shared preparation and live facilitation for every activity. Keep the three reviewed guides intact.
const reviewedGuideIds=['i1','ig056','e006'];
const replayScenes=[
 {s:'Two people are setting up a board game. One asks the other to put the cards “over there.” The cards end up in the wrong spot.',a:'No, that’s not where they go!',b:'Well, that’s what you told me!',q:'Freeze! What could either person say or do differently?',example:'A: “Sorry, I wasn’t clear. Put the cards beside the board.” B: “Oh, got it. Here?”'},
 {s:'Two friends are meeting at the gym. Each thought the other was bringing a ball. Neither brought one.',a:'I thought you were bringing the ball.',b:'I thought you were!',q:'Freeze! What could they try now?',example:'“Looks like we both thought that. Want to see if there’s one we can borrow?”'},
 {s:'Two people are making a poster. One starts drawing while the other is explaining the idea.',a:'Wait, I wasn’t finished explaining!',b:'I thought we were ready to start.',q:'Freeze! How could they restart the conversation?',example:'“Sorry, go ahead. Show me what you mean.” Then wait.'},
 {s:'At home, two people need the same table. One is spreading out a puzzle while the other is trying to do homework.',a:'Hey, I need some room for my homework.',b:'I’ve already started my puzzle.',q:'Freeze! What could they ask or offer?',example:'“Can we each use half, or do you need more space?”'},
 {s:'Two coworkers share supplies. One puts the tape away while the other is still using it.',a:'Where did the tape go? I still need it.',b:'Oh, I thought you were finished.',q:'Freeze! Try a response that helps them continue.',example:'“No worries, can you show me where it is?”'}
];
let pilotMode='prepare',pilotStage='play',pilotStep=0,sceneIndex=0,riceDemoOpen=false,expandedLiveTools=new Set();
function resetPilot(){pilotMode='prepare';pilotStage='play';pilotStep=0;sceneIndex=0;riceDemoOpen=false;expandedLiveTools.clear()}
function pilotSteps(a){
 const v=selectedAdapt(a);if(v)return v.steps.map((doing,i)=>({title:['Set up','Play','Finish'][i],say:i===0?v.cue:'',doing}));
 if(a.id==='i1')return [
  {title:'Invite the group',say:'Let’s send a signal around the circle. You can clap, pat your knees, rub your fingers, wave, watch or pass.',doing:'Sit or stand in a circle. Choose a direction and model the signal with a neighbour.'},
  {title:'Pass the signal',say:'When it reaches you, send it to the person next to you.',doing:'Keep the signal moving around the circle. Find a comfortable rhythm. If it stalls, simply start again.'},
  {title:'Play with the rhythm',say:'Want to try a different signal or change direction?',doing:'Try a new signal, slow down or speed up if the group wants. No elimination.'},
  {title:'End the round',say:'One last signal, then we’ll stop.',doing:'Agree on a final signal or quiet pause. Thank everyone, including those who watched.'}
 ];
 if(a.id==='ig056')return [
  {title:'Invite two players',say:'Let’s act out a little mix-up, pause, then try a different response. You can act, suggest an idea, watch or pass.',doing:'Choose two willing players or model both roles. Agree that “Freeze” means pause. Keep the situation fictional.'},
  {title:'Play the mix-up',say:'Try these two opening lines, then freeze.',doing:'Choose a situation below. Give each player their role. Keep this first round brief and neutral.',scene:true},
  {title:'Replay with a change',say:'What’s one thing either person could say or do differently?',doing:'Invite a suggestion and replay from the freeze point. Let the players try their own words. Come out of role when done.',scene:true}
 ];
 if(a.id==='e006')return [
  {title:'Set up and practise',say:'One person finds the objects and the other gives clues. You can ask questions, look, watch or stop at any time.',doing:'Use approved materials and the tabletop partition with eyes open. Choose a guide and finder. Staff model one easy clue before starting.'},
  {title:'Try a rushed clue',say:'Try the left. Quickly.',doing:'Staff model a neutral but rushed instruction. Never shout, criticise or pressure anyone. Observing is enough.'},
  {title:'Try a vague clue',say:'Maybe somewhere over there?',doing:'Staff model a vague instruction. Keep target counts comparable. The finder can ask questions, pause or skip.'},
  {title:'Try a clear clue',say:'Try the near-left side. Take your time. Tell me if you need another clue.',doing:'Give one specific direction at a time and wait for a response. Let the finder ask for clarification. Swap roles only if wanted.'},
  {title:'Close the activity',say:'Thanks for trying those different ways of communicating.',doing:'Collect and count all materials. If the group wants, compare the clues or practise asking for one clear instruction at a time.'}
 ];
 return standardSteps(a);
}
function pilotTip(a){
 const tip=a.tip||batch2Profile(a)?.tip||(a.id==='e006'?'Model the communication styles yourself. Keep the focus on the clues, not on judging a person.':a.adventure?'Let the players shape the story. If the group is enjoying the scene, there is no need to introduce another twist.':coachProfiles[coachById[a.id]||coachCollection[a.collection]||'warmup']?.[3]||'');
 return tip?(facilitatorMode==='guided'?'<aside class="pilot-tip"><b>Coach Sue tip</b><p>'+h(tip)+'</p></aside>':'<details class="pilot-tip"><summary>Facilitation tip</summary><p>'+h(tip)+'</p></details>'):'';
}
function pilotDemonstration(a){
 if(comics[a.id])return comicMarkup(a,false);
 if(a.demo)return demoMarkup(a).replace('class="extra-panel" open','class="extra-panel rice-guide"'+(riceDemoOpen?' open':''));
 return '';
}
function scenarioMarkup(){
 const s=replayScenes[sceneIndex];
 return '<section class="live-panel live-scenario"><h3>Situation</h3><p>'+h(s.s)+'</p><p><b>Person A:</b> '+h(s.a)+'</p><p><b>Person B:</b> '+h(s.b)+'</p>'+(pilotStep===2?'<details><summary>Example if they get stuck</summary><p>'+h(s.example)+'</p></details>':'')+'<div class="live-actions"><button class="outline" data-pilot-action="share">Show situation on screen</button><button class="outline" data-pilot-action="next-scene">Next situation</button></div></section>';
}
function runPilot(a){
 const steps=pilotSteps(a);pilotStep=Math.min(pilotStep,steps.length-1);const p=steps[pilotStep],v=selectedAdapt(a);
 if(pilotStage==='reflect')return '<section class="live-panel"><h3>Optional debrief</h3><ul>'+a.debrief.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><p>Invite responses or a pass. Skip if it doesn’t fit today.</p><div class="live-actions"><button class="primary" data-pilot-action="finish">End activity</button><button class="outline" data-pilot-action="play">Back to playing</button></div>'+presentationMarkup(a)+'</section>';
 if(pilotStage==='finish')return '<section class="live-panel"><h3>Activity complete</h3><p>Thank everyone for joining in however they chose, and reset the space.</p><div class="live-actions"><button class="primary" id="close-pilot">Close activity</button><button class="outline" data-pilot-action="restart">Play again</button></div></section>';
 if(v)return '<section class="live-panel"><p class="meta">'+h(v.title)+' · Step '+(pilotStep+1)+' of '+steps.length+'</p><h3>'+h(p.title)+'</h3>'+(p.say?'<b>What to say</b><p class="say-line">'+h(p.say)+'</p>':'')+'<b>What to do</b><p>'+h(p.doing)+'</p>'+liveNavigation(steps)+'</section>'+participationMarkup(a)+coachHelpMarkup(a)+presentationMarkup(a)+'<div class="live-actions"><button class="outline" data-pilot-action="finish">End activity</button><button class="outline" data-pilot-action="reflect">Optional debrief</button></div>';
 if(a.adventure)return adventureRun(a);
 if(!reviewedGuideIds.includes(a.id))return standardRun(a,steps,p);
 return '<section class="live-panel"><p class="pilot-step-count">Step '+(pilotStep+1)+' of '+steps.length+'</p><h3>'+h(p.title)+'</h3><b>What to say</b><p class="say-line">“'+h(p.say)+'”</p><b>What to do</b><p>'+h(p.doing)+'</p><div class="pilot-nav"><button class="outline" data-pilot-action="back" '+(pilotStep===0?'disabled':'')+'>Back</button>'+(pilotStep<steps.length-1?'<button class="primary" data-pilot-action="next">Next step</button>':'<button class="primary" data-pilot-action="finish">End activity</button>')+'</div></section>'+(p.scene?scenarioMarkup():'')+pilotTip(a)+participationMarkup(a)+coachHelpMarkup(a)+presentationMarkup(a)+(a.id==='i1'?liveTools(a):'')+'<div class="live-actions">'+(pilotStep<steps.length-1?'<button class="outline" data-pilot-action="finish">End activity</button>':'')+'<button class="outline" data-pilot-action="reflect">Optional debrief</button></div>';
}
function renderPilot(a){
 if(unavailableAdventure(a)){$('detail-content').innerHTML='<span class="pill">Coming soon</span><h2>'+h(a.title)+'</h2><p>This adventure is still in development and cannot be opened or facilitated yet. Your saved session entries and favourites remain intact. Use The Lost Signal or another available activity for now.</p>'+favouriteButton(a.id);return;}
 const prep=pilotMode==='prepare';
 const planningLink=a.adventureLink?'<div class="extra-panel"><h3>Ready to play</h3><p>This is a session-planning entry. Play the adventure in the Improv Playground; your Group session remains open in this tab.</p><a class="primary" href="'+h(a.adventureLink)+'" target="_blank" rel="noopener">Open updated adventure in a new tab</a></div>':'';
 const header='<span class="pill" style="--tone:'+tone(a)+'">'+h(a.type)+'</span><h2>'+h(a.title)+'</h2><p class="meta">'+a.time+' min · '+a.min+'–'+a.max+' people · '+h(guideMaterials(a)==='None'?'No equipment':guideMaterials(a))+'</p><p class="pilot-context">'+h(a.mission)+'</p>'+(a.attribution?'<p class="meta">'+h(a.attribution)+'</p>':'')+'<div class="pilot-tabs" role="group" aria-label="Activity view"><button data-pilot-mode="prepare" aria-pressed="'+prep+'">Prepare</button><button data-pilot-mode="run" aria-pressed="'+!prep+'">Facilitate</button></div>';
 const v=selectedAdapt(a);const prepHtml=v?'<section class="live-panel"><h3>Selected version</h3>'+adaptationDetail(a,v)+(a.review?'<p class="prep-caution">Check local program approval before use.</p>':'')+'</section><button class="primary pilot-start" data-pilot-mode="run">Start facilitating</button>'+participationMarkup(a)+'<details class="extra-panel"><summary>Original instructions and setup</summary>'+preparationMarkup(a)+'<ol>'+a.steps.map(x=>'<li>'+h(x)+'</li>').join('')+'</ol>'+pilotDemonstration(a)+optionalVisual(a,false)+'</details>'+detailModeMarkup()+coachHelpMarkup(a):reviewedGuideIds.includes(a.id)?'<section class="live-panel">'+(a.prep?preparationMarkup(a):'<h3>Get ready</h3><p>No equipment. '+(a.id==='i1'?'Sit or stand in a loose circle.':'Arrange a comfortable space for two volunteers or a staff-led demonstration.')+'</p>')+'<h3>How to play</h3><ol>'+pilotSteps(a).map(x=>'<li>'+h(x.doing)+'</li>').join('')+'</ol><p><b>Participation choices:</b> Join, observe or pass. '+h(a.adapt.join(' '))+'</p></section><details class="extra-panel"><summary>Complete instructions</summary><ol>'+a.steps.map(x=>'<li>'+h(x)+'</li>').join('')+'</ol></details>'+pilotDemonstration(a)+'<button class="primary pilot-start" data-pilot-mode="run">Start facilitating</button>'+pilotTip(a)+participationMarkup(a)+detailModeMarkup()+coachHelpMarkup(a)+((a.variations?.length||a.challenges?.length)?'<details class="extra-panel"><summary>Variations & challenges</summary><ul>'+[...(a.variations||[]),...(a.challenges||[])].map(x=>'<li>'+h(x)+'</li>').join('')+'</ul></details>':''):standardPrep(a);
 $('detail-content').innerHTML=header+planningLink+(prep?prepHtml:runPilot(a))+'<div class="live-actions"><button class="outline" data-add="'+a.id+'" '+((plan.includes(a.id)||fixed(a.id))?'disabled':'')+'>'+(fixed(a.id)?'Fixed ritual':plan.includes(a.id)?'Added to session':'Add to session')+'</button>'+favouriteButton(a.id)+'</div>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||!active)return;
 if(b.dataset.pilotMode){pilotMode=b.dataset.pilotMode;pilotStage='play';renderDetail();$('detail-content').scrollTop=0;return;}
 if(b.dataset.pilotAction){
  const action=b.dataset.pilotAction;
  if(action==='share'){const s=replayScenes[sceneIndex];showGroupContent(active.title,'Situation',s.s,'Person A: '+s.a+'\nPerson B: '+s.b+(pilotStep===2?'\n'+s.q:''));return}
  if(action==='next-scene'){sceneIndex=(sceneIndex+1)%replayScenes.length;pilotStep=1;renderDetail();return}
  if(action==='next'||action==='back'){pilotStep=Math.max(0,Math.min(pilotSteps(active).length-1,pilotStep+(action==='next'?1:-1)));pilotStage='play';}
  else if(action==='restart'){pilotStep=0;pilotStage='play';if(active.adventure)labState=null;}
  else if(action==='finish'){pilotStage='finish';if(timerOwner===active.id)resetTimer();}
  else pilotStage=action;
  renderDetail();$('detail-content').scrollTop=0;
 }
 if(b.id==='close-pilot')$('detail').close();
});

// Keep the actual activity instructions as the source of truth. Only add a
// spoken invitation or example when it helps; never invent game rules.
const stepLabels={
 i0:['Choose a setup','Start the story','Add an idea','Keep it going','End the story','Try an everyday example'],
 i4:['Agree on a signal','Choose the secret task','Begin the search','Build the action','Reveal the task','Try another round'],
 ig016:['Choose the object','Mime the object','Invite a guess','Swap roles'],
 ig078:['Introduce the game','Model a clue','Draw a situation','Practise checking in','Replay','Close the round'],
 ig080:['Explain the game','Model a choice','Offer choices','Play a situation','Try another option'],
 ig082:['Introduce personal space','Model the exchange','Choose roles','Practise a situation','Switch or replay','Practise a repair','Optional closing practice'],
 ig084:['Model two viewpoints','Draw a situation','Check what you heard','Find a next step','Replay or change roles'],
 e017:['Explain support','Build the support map','Model the branches','Describe helpful support','Choose support for a situation','Practise asking','Find a backup','Optional close'],
 i13:['Get ready','Build the tower','Test the design','Try a change'],
 e001:['Set up the cups','Model the tool safely','Work together','Reset if needed','Try another strategy']
};
const spokenInvites={
 i0:'Let’s build a silly story together. Start with “Yes, and…” and add one thing. You can pass.',
 i4:'We’ll guess a secret action using a positive signal. You can ask for a hint or stop whenever you want.',
 ig016:'Imagine an object in your hands. Show us how you use it without actually holding it.',
 e001:'Let’s see if we can move the cups together. We can pause and reset whenever we need to.',
 i13:'Let’s build a tower that stands on its own. We can try different ideas.',
 ig078:'We’re going to be detectives, but we can’t read minds. Let’s look for clues and think of different possibilities.'
};
function standardSteps(a){
 return a.steps.map((doing,i)=>({
  title:stepLabels[a.id]?.[i]|| (i===0?'Get started':i===a.steps.length-1?'Last step':''),
  say:i===0?(spokenInvites[a.id]||''):'',
  doing
 }));
}
function liveTools(a){
 const markup=toolMarkup(a);if(!markup)return '';
 return markup.replace('class="extra-panel" open','class="extra-panel live-tool"'+(expandedLiveTools.has('activity')?' open':''));
}
function optionalVisual(a,expanded=false){
 if(a.id==='ig080')return '<details class="extra-panel live-example" '+(expanded?'open':'')+'><summary>Choices for the game</summary><ul>'+calmChoices.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul>'+visualPracticeMarkup(a)+'</details>';
 return visualPracticeMarkup(a,expanded).replace('See how · Worked example','Worked example');
}
function standardPrep(a){
 const equip=a.equipment==='None'?'No equipment needed.':a.equipment;
 const setup=a.prep?preparationMarkup(a):'<h3>Get ready</h3><p>'+h(equip)+' Choose a comfortable space and offer roles or a way to pass.</p>';
 const variations=[...(a.variations||[]),...(a.challenges||[])];
 return '<section class="live-panel">'+setup+'<h3>How to play</h3><ol>'+a.steps.map(x=>'<li>'+h(x)+'</li>').join('')+'</ol><p><b>Participation choices:</b> Join, observe or pass. '+h(a.adapt.join(' '))+'</p></section>'+pilotDemonstration(a)+optionalVisual(a,false)+'<button class="primary pilot-start" data-pilot-mode="run">Start facilitating</button>'+pilotTip(a)+participationMarkup(a)+detailModeMarkup()+coachHelpMarkup(a)+(variations.length?'<details class="extra-panel"><summary>Variations & challenges</summary><ul>'+variations.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul></details>':'');
}
function liveNavigation(steps){
 return '<div class="pilot-nav"><button class="outline" data-pilot-action="back" '+(pilotStep===0?'disabled':'')+'>Back</button>'+(pilotStep<steps.length-1?'<button class="primary" data-pilot-action="next">Next step</button>':'<button class="primary" data-pilot-action="finish">End activity</button>')+'</div>';
}
function liveFooter(a,early=true){
 return pilotTip(a)+participationMarkup(a)+coachHelpMarkup(a)+presentationMarkup(a)+liveTools(a)+'<details class="extra-panel"><summary>Participation choices</summary><p>Join, observe, change roles or pass. '+h(a.adapt.join(' '))+'</p></details><div class="live-actions">'+(early?'<button class="outline" data-pilot-action="finish">End activity</button>':'')+(a.debrief?.length?'<button class="outline" data-pilot-action="reflect">Optional debrief</button>':'')+'</div>';
}
function promptIsNeeded(a,p){
 // Put the generator beside the instruction that calls for it; still offer
 // it from any other step. No generated answer is shown to the audience.
 return /\b(draw|choose|pick|generate|new|another|use|give|read|offer)\b.{0,75}\b(prompt|situation|scene|topic|object|character|word|idea|setting|challenge|mission|scenario)\b|prompt generator|prompt deck/i.test(p.doing);
}
function standardRun(a,steps,p){
 const prompt=gamePromptMarkup(a);
 const showPrompt=prompt&&promptIsNeeded(a,p);
 const isSupport=a.id==='e017'&&[1,2,4,5,6].includes(pilotStep);
 const isCalm=a.id==='ig080'&&[2,3,4].includes(pilotStep);
 const worked=optionalVisual(a,isSupport||isCalm);
 return '<section class="live-panel"><p class="pilot-step-count">Step '+(pilotStep+1)+' of '+steps.length+'</p>'+(p.title?'<h3>'+h(p.title)+'</h3>':'')+(p.say?'<b>What to say</b><p class="say-line">“'+h(p.say)+'”</p>':'')+'<b>What to do</b><p>'+h(p.doing)+'</p></section>'+
 (worked||'')+(prompt?(showPrompt?prompt:'<details class="extra-panel"><summary>'+(isPracticeDeck(a.id)?'Practice situations':'Prompt generator')+'</summary>'+prompt+'</details>'):'')+'<div class="guide-navigation">'+liveNavigation(steps)+'</div>'+
 liveFooter(a,pilotStep<steps.length-1);
}
function adventureRun(a){
 // The mission engine is the live guide for adventure cards, not a second
 // set of competing numbered steps.
 const intro=!labState?'<section class="live-panel"><h3>Get the story started</h3><p>'+h(a.steps[0])+'</p><p>Invite people to act, narrate, suggest ideas, observe or pass. The equipment and story are imaginary.</p></section>':'';
 return intro+adventureMarkup(a)+'<details class="extra-panel"><summary>How to lead the adventure</summary><ol>'+a.steps.map(x=>'<li>'+h(x)+'</li>').join('')+'</ol></details>'+liveFooter(a,true);
}
document.addEventListener('toggle',e=>{
 const target=e.target;
 if(target.matches?.('.rice-guide'))riceDemoOpen=target.open;
 if(target.matches?.('.live-tool')){if(target.open)expandedLiveTools.add('activity');else expandedLiveTools.delete('activity');}
},true);
