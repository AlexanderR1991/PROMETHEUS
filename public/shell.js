/* PROMETHEUS • browser-only desktop. No shell or native permission calls. */
(() => {
'use strict';
const $ = (s, scope=document) => scope.querySelector(s);
const el = (tag, cls, value) => {
  const e=document.createElement(tag);
  if(cls) e.className=cls;
  if(value!==undefined) e.textContent=value;
  return e;
};
const params = new URLSearchParams(location.search);
const lang = params.get('lang')==='en'?'en':'de';
const t = (de,en) => lang==='en'?en:de;
const root='https://alexanderr1991.github.io/PROMETHEUS/';
const repo='https://github.com/AlexanderR1991/PROMETHEUS';
const handbook='./'+lang+'/vera-os/';
const bar=$('#bar'), stage=$('#stage'), dock=$('#dock'), palette=$('#palette');
const names={studio:t('Werkstatt','Studio'), notes:t('Notizen','Notes'), terminal:'Terminal',
  updates:'Updates',access:t('App-Rechte','Permissions'),lab:t('Labor','Lab'),share:t('Mitbauen','Contribute')};
const paths={
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  studio:'<path d="M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  notes:'<path d="M5 3h14v14l-4 4H5Z M15 21v-4h4M8 8h8M8 12h6"/>',
  terminal:'<path d="m4 6 6 6-6 6M13 18h7"/>',
  updates:'<path d="M20 9a8 8 0 0 0-14-3L4 9m0-5v5h5m-5 6a8 8 0 0 0 14 3l2-3m0 5v-5h-5"/>',
  access:'<path d="M12 2.5c2.5 2 5 3 8 3v6q0 6-8 10-8-4-8-10v-6q4 0 8-3Z"/><path d="m8.6 12 2.4 2.4 4.5-5"/>',
  lab: Array.from({length:6},(_,i)=>'<ellipse cx="12" cy="12" rx="10" ry="3.3" transform="rotate('+i*30+' 12 12)" stroke-width=".8"/>').join(''),
  share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6-4m-6 7 6 4"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  play:'<path d="M7 4v16l12-8Z"/>',
  home:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  plus:'<path d="M12 4v16M4 12h16"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  min:'<path d="M5 12h14"/>',max:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
  go:'<path d="M4 12h16m-7-7 7 7-7 7"/>',ext:'<path d="M5 19 19 5M6 5h13v13"/>',
  undo:'<path d="M4 4v6h6M5 9a8 8 0 1 1 0 7"/>',
};
function icon(key){
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[key]+'</svg>';
}
function button(label, fn, cls='', glyph='', show=true){
  const b=el('button',cls); b.type='button'; b.title=label; b.setAttribute('aria-label',label);
  if(glyph) b.innerHTML=icon(glyph);
  if(show) b.append(el('span','',label));
  b.onclick=fn; return b;
}
function link(title,url){
  const a=el('a','line',title); a.href=url;
  a.target='_blank'; a.rel='noopener noreferrer'; a.insertAdjacentHTML('beforeend',icon('ext')); return a;
}
let timeout;
function toast(message){
  const toast=$('#toast');toast.textContent=message;toast.classList.add('show');
  clearTimeout(timeout);timeout=setTimeout(()=>toast.classList.remove('show'),3500);
}
function get(key){try{return localStorage.getItem('prometheus.'+key)}catch{return null}}
function put(key,value){try{localStorage.setItem('prometheus.'+key,value);return true}catch{return false}}
const ids=Object.keys(names);
const spaces=[], nodes=new Map(), shortcuts=new Map(), pages=new Map();
const workspaceTools=['','',''];
const stack=el('img','stack');
stack.src='stack.svg';
stack.alt=t('QEMU startet Linux. Wayland ist als grafische Schicht vorgeschlagen.',
  'QEMU boots Linux. Wayland is a proposed graphical layer.');
stage.append(stack);
let workspace=0, current='', paused=get('paused')==='yes';
const route=id=>root+(lang==='en'?'?lang=en':'')+'#'+id;
document.documentElement.lang=lang;
stage.setAttribute('aria-label',t('Arbeitsfläche','Desktop'));
dock.setAttribute('aria-label',t('Anwendungen','Applications'));
const brand=button('Singularity',()=>home(),'brand');
brand.title=t('Zur Singularität','Return to the orbit');
brand.insertAdjacentHTML('afterbegin','<img width="40" height="40" alt="" src="singularity.svg">');
const switcher=el('div','switcher');
for(let i=0;i<3;i++){
  const space=button(t('Arbeitsfläche ','Workspace ')+(i+1),()=>switchSpace(i),'space');
  space.lastChild.textContent='0'+(i+1);spaces.push(space);switcher.append(space);
}
const clock=el('time');
const changeLang=button(t('English','Deutsch'),()=>{
  const url=new URL(location.href);url.searchParams.set('lang',t('en','de'));location.assign(url);
},'locale');
changeLang.lastChild.textContent=lang.toUpperCase();
const search=button(t('Apps suchen','Find apps')+' · Ctrl K',launch,'search','search',false);

const project=link('PROMETHEUS',repo);project.className='edition';
search.append(el('kbd','',t('Strg K','Ctrl K')));
const back=button('Orbit',()=>home(),'back','home');
const vera=$('.vera-project',bar);
vera.href='https://alexanderr1991.github.io/Vera/'+lang+'/';
vera.hreflang=lang;
bar.prepend(brand);
bar.append(back,switcher,search,changeLang,clock);
const orbit=$('#orbit'), instruments=$('#instruments');
orbit.setAttribute('aria-label',t('Orbit der Werkzeuge','Tool orbit'));
const details={
  studio:t('Was muss ein gutes Linux können?','What should a good Linux system do?'),
  notes:t('Halte einen Gedanken lokal fest.','Write down an idea locally.'),
  terminal:t('Berechne die Bahnen mit 36 oder 37.','Compute paths with 36 or 37.'),
  updates:t('Probiere einen Fehlstart aus.','Try a failed boot.'),
  access:t('Gib einmalig Zugriff auf Beispieldaten.','Try one-time access to sample data.'),
  lab:t('Prüfe den Rückweg und die App-Rechte.','Test rollback and app permissions.'),
  share:t('Stelle eine Frage oder prüfe einen Vorschlag.','Ask a question or review a proposal.')
};
const core=button(t('Suche öffnen','Open search'),launch,'','search',false);
core.id='core';
orbit.append(core);
const caption=el('span','hint'),readout=el('output','readout');

const controls=el('div','controls');
const play=button('Pause',()=>{
  paused=!paused;
  put('paused',paused?'yes':'no');
  refreshField();
},'motion','pause',false);
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
let graph=null;
function hint(){
  caption.textContent=t('Ziehen zum Drehen · Rad zum Zoomen','Drag to rotate · Scroll to zoom');
  graph?.select(null);
}
const angles=[211,256,309,357,47,104,151];
Object.entries(names).forEach(([id,label],i)=>{
  const angle=angles[i], a=angle*Math.PI/180;
  const n=button(label,()=>openApp(id),'node '+(Math.cos(a)<0?'west':'east'));
  n.removeAttribute('title');n.dataset.launch=id;
  n.style.setProperty('--x',Math.cos(a).toFixed(5));n.style.setProperty('--y',Math.sin(a).toFixed(5));
  const tag=el('span','legend');
  tag.append(el('small','','0'+(i+1)),n.lastChild);
  const mark=el('i','pin');
  n.append(mark,el('i','leader'),tag);
  const show=()=>{caption.textContent=details[id];graph?.select(angle)};
  n.onpointerenter=show;n.onfocus=show;n.onpointerleave=hint;n.onblur=hint;
  nodes.set(id,n);orbit.append(n);
});
const face=el('div','face');
face.append(project,caption);
const guide=button(t('Das OS der Zukunft','The OS of the future'),()=>openApp('studio'),'guide');
guide.insertAdjacentHTML('beforeend',icon('go'));
controls.append(readout,button(t('Verkleinern','Zoom out'),()=>graph?.zoom(-.1),'','min',false),
  button(t('Vergrößern','Zoom in'),()=>graph?.zoom(.1),'','plus',false),
  button(t('Ansicht zurücksetzen','Reset view'),()=>graph?.reset(),'','undo',false),play);
instruments.append(face,guide,controls);
function refreshField(){
  const moving=!paused&&!prefers.matches;
  play.setAttribute('aria-label',moving?t('Anhalten','Pause'):t('Abspielen','Play'));
  play.disabled=prefers.matches;
  play.dataset.moving=String(moving);
  play.title=prefers.matches?t('Bewegung im System deaktiviert','Motion disabled by system'):play.getAttribute('aria-label');
  play.innerHTML=icon(moving?'pause':'play');
  graph?.set(moving&&!current);
}
prefers.addEventListener('change',refreshField);
function tick(){
  const date=new Date();
  clock.textContent=date.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  clock.title=date.toLocaleDateString(lang,{dateStyle:'full'});
}
tick();setInterval(tick,15000);


for(const id of ids){
  const b=button(names[id],()=>openApp(id),'app',id);
  b.dataset.app=id;
  shortcuts.set(id,b);
  dock.append(b);
}
function switchSpace(index){
  workspace=index;
  openApp(workspaceTools[index]);
}
function home(){openApp('')}
function openApp(id,navigate=true){
  if(id&&!Object.hasOwn(names,id))return;
  if(palette.open)palette.close();
  const previous=current;
  current=id;
  if(id)workspaceTools[workspace]=id;
  spaces.forEach((s,j)=>{
    s.setAttribute('aria-pressed',String(j===workspace));
    const app=workspaceTools[j];
    s.classList.toggle('occupied',!!app);
    s.title=t('Arbeitsfläche ','Workspace ')+(j+1)+' · '+(names[app]||'Orbit');
    s.setAttribute('aria-label',s.title);
  });
  document.body.dataset.mode=id?'work':'orbit';
  document.body.dataset.tool=id;
  stack.hidden=id!=='studio';
  document.title=(id?names[id]+' · ':'')+'Singularity · PROMETHEUS';
  if(navigate&&(location.hash!==(id?'#'+id:'')||history.state?.workspace!==workspace)){
    history.pushState({workspace},'',location.pathname+location.search+(id?'#'+id:''));
  }
  if(id&&!pages.has(id)){
    const article=el('article','view win-'+id);
    article.tabIndex=-1;
    article.setAttribute('aria-label',names[id]);
    article.append(el('div','eyebrow','0'+(ids.indexOf(id)+1)+'   /   '+names[id]));
    stage.append(article);
    pages.set(id,article);
    renderApp(id,article);
  }
  for(const [key,p] of pages)p.hidden=key!==id;
  for(const key of ids){
    nodes.get(key).classList.toggle('running',workspaceTools.includes(key));
    if(key===id)shortcuts.get(key).setAttribute('aria-current','page');
    else shortcuts.get(key).removeAttribute('aria-current');
  }
  if(id){
    const focus=id==='terminal'?$('input',pages.get(id)):pages.get(id);
    focus.focus({preventScroll:id!=='terminal'});
  }else if(previous)nodes.get(previous).focus({preventScroll:true});
  if(previous!==id&&!nodes.get(previous)?.matches(':focus-visible'))hint();
  refreshField();
}
function readLink(){
  const hash=location.hash.slice(1);
  const restored=history.state?.workspace;
  if([0,1,2].includes(restored))workspace=restored;
  else history.replaceState({workspace},'');
  // Only known tool IDs are routes. Retired profile links cannot override the horizon.
  if(hash.startsWith('profile=')){
    history.replaceState({workspace},'',location.pathname+location.search);
    toast(t('Die frühere Designauswahl ist entfallen.','The appearance picker has been retired.'));
  }
  openApp(ids.includes(hash)?hash:'',false);
}
function launch(){
  if(palette.open){palette.close();return}
  const input=el('input');input.placeholder=t('App suchen …','Find an app …');
  input.setAttribute('aria-label',input.placeholder);
  const rows=el('div');
  function filter(){
    rows.replaceChildren();
    for(const [id,title] of Object.entries(names))if((id+' '+title+' '+details[id]).toLowerCase().includes(input.value.toLowerCase()))
      rows.append(button(title,()=>{palette.close();openApp(id)},'row',id));
    if(!rows.childElementCount)rows.append(el('p','',t('Keine App gefunden.','No apps found.')));
  }
  input.oninput=filter;input.onkeydown=e=>{if(e.key==='Enter')$('button',rows)?.click()};
  palette.replaceChildren(input,rows,button(t('Schließen','Close'),()=>palette.close(),'quiet','close'));
  palette.setAttribute('aria-label',input.placeholder);filter();palette.showModal();input.focus();
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();launch();return}
  if(palette.open)return;
  if(document.body.dataset.mode==='orbit'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')graph?.orient(e.key==='ArrowLeft'?-.09:.09,0);
    if(e.key==='ArrowDown'||e.key==='ArrowUp')graph?.orient(0,e.key==='ArrowDown'?.05:-.05);
    if(e.key==='+'||e.key==='-')graph?.zoom(e.key==='+'?.07:-.07);
  }else if(e.key==='Escape')home();
  if(e.altKey&&['1','2','3'].includes(e.key)){e.preventDefault();switchSpace(Number(e.key)-1)}
});
function line(text,fn,glyph){
  const b=button(text,fn,'line',glyph);
  b.insertAdjacentHTML('beforeend',icon('go'));return b;
}
function section(label,box){box.append(el('h2','minor',label))}

const proposal=repo+'/blob/main/docs/0001-wayland.md';
const boot=repo+'/blob/main/boot/README.md';
const contribute=repo+'/blob/main/CONTRIBUTING.md';
function intro(box,title,text){
  box.append(el('h1','',title));
  if(text)box.append(el('p','lead',text));
}
function studio(box){
  intro(box,t('Das OS der Zukunft','The OS of the future'),t(
    'Du sollst verstehen, was dein Rechner tut. Du entscheidest über Neustarts und Datenzugriffe. Nach einem Fehler findest du zurück zum letzten funktionierenden Stand.',
    'Your computer should explain what it does, ask before restarting, make access visible and offer a way back when something breaks.'));
  const steps=[
    [t('Heute · Linux','Today · Linux'),t('Starten','Boot'),
      t('In einer virtuellen Maschine startet eine kleine Linux-Konsole über BIOS oder UEFI. Beim Ausschalten geht ihr Inhalt im Arbeitsspeicher verloren.',
        'A small Linux console boots under BIOS or UEFI in a virtual machine. Its contents live in RAM and disappear on shutdown.'),boot],
    [t('Modell · Browser','Model · Browser'),t('Ausprobieren','Experiment'),
      t('Singularity läuft im Browser. Hier prüfen wir mit Beispieldaten, ob nach einem Fehlstart das alte System aktiv bleibt und wann eine App wieder fragen muss.',
        'Singularity runs in your browser. We use sample data to see which version survives a failed boot and when an app must ask again.'),'#lab'],
    [t('Vorschlag · Wayland','Proposal · Wayland'),t('Grafik ohne Root-Rechte','Graphics without root'),
      t('Kann eine grafische Sitzung in der VM abstürzen, während die Konsole erreichbar bleibt? Dafür suchen wir einen ersten unabhängigen Test.',
        'Can a graphical session fail in the VM while the console stays accessible? Help us design an independent test.'),proposal]
  ];
  for(const [label,title,text,url] of steps){
    const row=el('section','layer');
    const a=link(title,url);
    if(url.startsWith('#')){a.removeAttribute('target');$('svg',a).outerHTML=icon('go')}
    row.append(el('div','tag',label),a,el('p','',text));box.append(row);
  }
  box.append(link(t('Den Bauplan lesen','Read the blueprint'),handbook),
    line(t('Eine Aufgabe übernehmen','Pick a task'),()=>openApp('share'),'share'));
}
const index=lang==='en'?1:0;
const topics={
  updates:{
    question:t('Was passiert nach einem Fehlstart?','What happens after a failed boot?'),
    goal:t('A soll aktiv bleiben. Nach einem erfolgreichen Start von B muss ein Rückweg zu A offen sein.',
      'A should stay active. After B boots successfully, you should be able to return to A.'),
    steps:t('Von vorn → Startfehler simulieren → Update auf B → Neustart testen. Ohne Fehler wiederholen und zu A zurückkehren.',
      'Reset lab → Simulate startup failure → Update slot B → Test restart. Retry without the fault and roll back to A.')
  },
  access:{
    question:t('Gilt „Einmal“ wirklich nur einmal?','Does “Once” really mean once?'),
    goal:t('Die Galerie muss beim zweiten Zugriff wieder fragen. Eine andere App darf die Freigabe nicht erben.',
      'Gallery should ask again on its second request. Another app must not inherit that grant.'),
    steps:t('Von vorn → Galerie → Fotos → Zugriff testen → Einmal. Erneut öffnen. Für diesen Tab erlauben, dann auf Karten wechseln und den Zugriff testen.',
      'Reset lab → Gallery → Photos → Test access → Once. Reopen, allow for this tab, switch to Maps and test access.')
  }
};
// Issue drafts contain only published tasks and deterministic model results.
function report(id,result){
  const task=topics[id];
  const title=task?names[id]+' · '+task.question:t('Vorschlag für PROMETHEUS','Proposal for PROMETHEUS');
  const body=task?[route(id),'',task.steps,'',t('Erwartung','Expected'),task.goal]:[route('studio')];
  if(result){
    body.push('',t('Prüflauf im Browsermodell','Browser model run'));
    for(const step of result.steps){
      body.push('- '+step.action[index]+' → '+step.actual[index]+
        (step.passed?'':t(' · erwartet ',' · expected ')+step.expected[index]));
    }
  }
  body.push('',t('## Eigene Beobachtung','## Your observation'),
    t('Welche Aufgabe, welche Umgebung, welches Ergebnis?','What task, environment and outcome?'),
    '',t('## Gegenprobe','## Cross-check'),
    t('Wer könnte einen Nachteil haben? Wie testen wir das?','Who might be worse off? How can we test that?'));
  const a=link(t('Entwurf auf GitHub öffnen','Open draft on GitHub'),repo+'/issues/new?'+new URLSearchParams({title,body:body.join('\n')}));
  a.dataset.issue=id||'idea';return a;
}
function share(box){
  intro(box,t('Gemeinsam entwickeln','Build together'),t(
    'Auch ohne Code kannst du anfangen. Nimm dir eine Aufgabe vor, beschreibe deine Beobachtung und bitte jemanden, sie zu wiederholen.',
    'You can start without code. Pick a task, describe what you saw and ask someone to reproduce it.'));
  const tasks=[
    ['access',t('Testen · Einmalige Freigabe','Test · One-time access')],
    ['updates',t('Gegenprüfen · Fehlstart','Verify · Failed boot')],
    ['wayland',t('Entwickeln · Konsole erhalten','Develop · Keep the console available')]
  ];
  for(const [id,title] of tasks){
    const d=el('details','task');
    d.append(el('summary','',title));
    if(topics[id]){
      d.append(el('p','',topics[id].steps),el('p','',topics[id].goal),
        line(t('Versuch öffnen','Open experiment'),()=>openApp(id),id),report(id));
    }else{
      d.append(el('p','',t('Entwirf eine Gegenprobe für den Ausfall der Grafik. Wie stellst du fest, dass die Linux-Konsole noch auf Eingaben reagiert?',
        'Design a test for a graphics failure. How would you verify that the Linux console still responds to input?')),
        link(t('Offenen Vorschlag lesen','Review the proposal'),proposal));
    }
    box.append(d);
  }
  section(t('Wie wir entscheiden','How we decide'),box);
  box.append(el('p','',t(
    'Eine zweite Person prüft den Versuch und sucht Nachteile. Zum Änderungsvorschlag gehören ein Test und ein Rückweg. Im Issue oder Pull Request steht, was wir übernehmen oder zurückstellen und warum.',
    'A second person repeats the test and looks for trade-offs. Each proposed change includes a test and a way back. We explain what we adopt or defer in the issue or pull request.')),
    link(t('Offene Beiträge ansehen','Read open issues'),repo+'/issues'),
    report(),link(t('Anleitung für Beiträge','Contribution guide'),contribute),
    el('p','small',t('Öffentlich wird dein Entwurf erst, wenn du ihn bei GitHub absendest. Deine Notizen bleiben hier.',
      'Your draft becomes public only when you submit it on GitHub. Your notes stay here.')));
}
function lab(box){
  intro(box,t('Was hält der Prüfung stand?','What holds up?'),t(
    'Jeder Lauf startet mit frischen Beispieldaten. Er prüft dieselben Regeln wie die Werkzeuge, ohne deinen Versuch zu verändern.',
    'Each run starts with fresh sample data. It checks the same rules as the tools without changing your experiment.'));
  for(const [id,task] of Object.entries(topics)){
    const row=el('section','trial');
    const output=el('div','results');output.setAttribute('role','status');
    const run=button(t('Prüfen','Run test'),()=>{
      const result=Trials.run(id);
      const n=result.steps.length;
      const title=result.passed?t(n+' Schritte bestanden',n+' steps passed'):t('Abweichung in Schritt ','Difference at step ')+n;
      const steps=el('ol');
      for(const s of result.steps){
        const li=el('li','',s.action[index]);li.append(el('span','',s.actual[index]));
        if(!s.passed)li.append(el('strong','',t('Erwartet · ','Expected · ')+s.expected[index]));
        steps.append(li);
      }
      output.dataset.result=result.passed?'pass':'fail';
      output.replaceChildren(el('strong','',title),steps,report(id,result),
        el('p','small',t('Enthält nur die Modellschritte. Absenden erst auf GitHub.','Model steps only. Submit on GitHub when ready.')));
    },'action','play');
    run.dataset.run=id;
    run.setAttribute('aria-label',names[id]+' · '+run.title);
    const controls=el('div','actions');
    controls.append(run,button(t('Selbst ausprobieren','Try it manually'),()=>openApp(id),'quiet',id));
    row.append(el('h2','',task.question),el('p','',task.goal),controls,output);
    box.append(row);
  }
  section(t('Was die Tests aussagen','What these tests show'),box);
  box.append(el('p','',t('Das sind Tests der Browserlogik. Ob ein echtes System nach einem Ausfall startet oder eine App zuverlässig isoliert ist, muss separat geprüft werden.',
    'These tests check the browser model. Recovery and app isolation on an installed system require separate verification.')),
    link(t('Prüfschritte im Quellcode','Read the test steps'),repo+'/blob/main/public/trials.js'),
    link(t('Linux in QEMU starten','Boot Linux in QEMU'),boot),
    link(t('Zurück zu Vera','Back to Vera'),vera.href));
}
function terminal(box){
  intro(box,t('Konsole im Browser','Browser console'),t('Hier laufen nur die unten genannten Befehle. Mit 36 und 37 vergleichst du zwei Wege durch 1.200 Punkte.', 'Only the commands below work here. Compare paths through 1,200 points with 36 and 37.'));
  const out=el('pre','',t('PROMETHEUS · Simulation im Browser\n','PROMETHEUS · Browser simulation\n'));
  const commands='help · apps · open notes · test updates · test access · 36 · 37 · clear';
  out.textContent+=commands+'\n';
  const form=el('form','row');const input=el('input');input.autocomplete='off';input.spellcheck=false;input.maxLength=80;
  input.setAttribute('aria-label',t('Befehl','Command'));form.append(el('b','','❯'),input);
  form.onsubmit=e=>{
    e.preventDefault();const cmd=input.value.trim().toLowerCase();input.value='';
    if(!cmd)return;
    if(cmd==='clear'){out.textContent='';return}
    const key=cmd.split(' ')[1];let result;
    if(cmd==='help')result=commands;
    else if(cmd==='apps')result=Object.keys(names).join(' · ');
    else if(cmd==='test updates'||cmd==='test access'){
      const run=Trials.run(key);
      result=run.steps.map(s=>(s.passed?'✓ ':'× ')+s.action[index]+' → '+s.actual[index]).join('\n');
    }
    else if(cmd.startsWith('open ')&&Object.hasOwn(names,key)){openApp(key);result=names[key]}
    else if(cmd==='36'||cmd==='37'){
      const step=Number(cmd);let p=600,count=0;
      do {p=(p+step)%1200;count++}while(p!==600);
      result='PROMETHEUS_ORBIT step='+step+' reached='+count+' cycles='+(1200/count);
    }else result=t('Unbekannter Befehl. Versuche help.','Unknown command. Try help.');
    out.textContent=(out.textContent+'❯ '+cmd+'\n'+result+'\n').slice(-12000);
    out.scrollTop=out.scrollHeight;
  };
  out.setAttribute('role','log');
  form.append(button(t('Ausführen','Run'),()=>form.requestSubmit(),'quiet','go',false));
  box.append(out,form,link(t('Linux-Konsole in QEMU starten','Boot the Linux console in QEMU'),boot));
}
function notes(box){
  intro(box,t('Deine Beobachtungen','Your observations'));
  const area=el('textarea');
  area.value=get('note')||'';area.maxLength=30000;
  area.placeholder=t('Was wolltest du tun? Was hast du erwartet? Was ist passiert?',
    'What did you try? What did you expect? What happened?');
  area.setAttribute('aria-label',names.notes);
  const status=el('p','small',t('Diese Notiz bleibt in deinem Browser.','This note stays in your browser.'));
  status.setAttribute('role','status');
  area.oninput=()=>{
    status.textContent=put('note',area.value)?t('Lokal gespeichert','Saved locally'):t('Nur in diesem Fenster','Only in this window');
  };
  box.append(area,status,line(t('Wie du deine Beobachtung einbringst','How to contribute your findings'),()=>openApp('share'),'share'));
}
function renderApp(id,box){
  if(Object.hasOwn(topics,id)){
    intro(box,topics[id].question,topics[id].goal);
    const panel=el('div','simulation');
    box.append(panel,line(t('Im Labor gegenprüfen','Cross-check in the lab'),()=>openApp('lab'),'lab'),
      line(t('Eine Beobachtung einbringen','Contribute a finding'),()=>openApp('share'),'share'));
    PrometheusLab.mount(panel,{lang,lab:id});
  }else ({studio,terminal,share,lab,notes})[id](box);
}
graph=Singularity.mount({base:$('#horizon'),live:$('#dust'),measure:(angle,zoom)=>{
  readout.textContent=angle+'°  /  '+Math.round(100*zoom)+'%';
}});
hint();
window.addEventListener('popstate',readLink);
window.addEventListener('hashchange',readLink);
readLink();
})();
