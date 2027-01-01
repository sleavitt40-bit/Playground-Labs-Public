(() => {
  const dialog = document.getElementById('sue-guide');
  const title = document.getElementById('sue-dialog-title');
  const stepLabel = document.getElementById('sue-step');
  const heading = document.getElementById('sue-heading');
  const content = document.getElementById('sue-content');
  const controls = document.getElementById('sue-controls');
  const returnNote = document.getElementById('sue-return');
  const key = 'playgroundLabs.preview.hub.sue.tour.v1';
  let opener, mode, step = 0;
  const tour = [
    ['Welcome to Playground Labs', 'A free collection of playful activities for families, facilitators, educators and anyone curious about play. Start anywhere, or let me help you find something.'],
    ['Choose what fits your day', 'The playgrounds are organized by what you want to do: explore improv games and themed activities, build or lead group sessions, find activities for regulation and energy, or play together as a family.'],
    ['Open a playground', 'Choose a card and open its app. Each has its own activities and tools. You can return to this hub whenever you want to try something different.'],
    ['Make it your own', 'Adapt an activity to the people, space, time and energy you have. Invite participation, never demand it. Sue’s Tips & Twists offer small ways to change things up.'],
    ['Ready to play?', 'Play for connection, learning, creativity or just because it’s fun. There’s more than one way to play. You can return to this tour whenever you like.']
  ];
  const choices = [
    {id:'improv',label:'Play, laugh or explore an improv activity',name:'Improv Playground',tip:'Start with a familiar warm-up. Try a seated, silent or observer role if that fits the group.'},
    {id:'group',label:'Find activities or build a group session',name:'Group Playground',tip:'Plan for flexibility. A quieter or shorter activity can still be a good session.'},
    {id:'regulation',label:'Find a quiet activity or a movement break',name:'Regulation Playground',tip:'Choose a comfortable pace. It is fine to stop, change an activity or simply take a break.'},
    {id:'family',label:'Find something playful to do together at home or on a visit',name:'Family Playground',tip:'Choose together, keep it low pressure and let everyone participate in their own way.'}
  ];
  function remember() {try {localStorage.setItem(key,'seen');} catch {} returnNote.hidden=false;}
  try {returnNote.hidden=localStorage.getItem(key)!=='seen';} catch {}
  function button(label,fn,primary=false){const b=document.createElement('button');b.type='button';b.className=primary?'primary':'sue-outline';b.textContent=label;b.addEventListener('click',fn);controls.append(b);return b;}
  function paragraph(t){const p=document.createElement('p');p.textContent=t;content.append(p);}
  function renderTour(){
    title.textContent='Come Explore with Sue';stepLabel.textContent='Step '+(step+1)+' of '+tour.length;heading.textContent=tour[step][0];content.replaceChildren();controls.replaceChildren();paragraph(tour[step][1]);
    if(step>0)button('Back',()=>{step--;renderTour();});
    button('Skip tour',()=>{remember();dialog.close();});
    button(step===tour.length-1?'Finish tour':'Next',()=>{if(step===tour.length-1){remember();dialog.close();}else{step++;renderTour();}},true);
    heading.focus();
  }
  function renderChoose(){
    title.textContent='Help me choose';stepLabel.textContent='Find a playground';heading.textContent='What would you like to do?';content.replaceChildren();controls.replaceChildren();
    paragraph('Pick the option that feels closest. This is a suggestion, not a test.');
    const field=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent='Choose your goal';field.append(legend);
    for(const item of choices){const label=document.createElement('label');const input=document.createElement('input');input.type='radio';input.name='sue-goal';input.value=item.id;label.append(input,document.createTextNode(item.label));field.append(label);}
    content.append(field);
    const next=button('Find my playground',()=>{const id=field.querySelector('input:checked')?.value;if(id)renderResult(choices.find(x=>x.id===id));},true);next.disabled=true;field.addEventListener('change',()=>next.disabled=false);
    button('I’ll browse myself',()=>{dialog.close();document.getElementById('playgrounds').scrollIntoView();});
    heading.focus();
  }
  function renderResult(item){
    heading.textContent=item.name;stepLabel.textContent='Sue’s suggestion';content.replaceChildren();controls.replaceChildren();
    const note=document.createElement('div');note.className='sue-result';note.textContent=item.tip;content.append(note);paragraph('You can pick a different playground any time.');
    button('Try another goal',renderChoose);
    button('Show me the playground',()=>{dialog.close();location.hash=item.id;const card=document.getElementById(item.id);card.scrollIntoView();card.querySelector('.launch').focus({preventScroll:true});opener=null;},true);
    heading.focus();
  }
  document.querySelectorAll('[data-sue-open]').forEach(b=>b.addEventListener('click',()=>{opener=b;mode=b.dataset.sueOpen;step=0;dialog.showModal();if(mode==='tour')renderTour();else renderChoose();}));
  dialog.querySelector('[data-sue-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(opener)opener.focus();opener=null;});
})();
