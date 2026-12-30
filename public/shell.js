/* PROMETHEUS • browser-only desktop. No shell or native permission calls. */
(() => {
'use strict';
const $ = (s, scope=document) => scope.querySelector(s);
const all = (s, scope=document) => [...scope.querySelectorAll(s)];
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
const vera='https://github.com/AlexanderR1991/Vera';
const classic='./'+lang+'/vera-os/';
const bar=$('#bar'), stage=$('#stage'), dock=$('#dock'), palette=$('#palette');
const {values,presets,profile,parse}=Profiles;
const options = {
  layout: ['Dock',t('Taskleiste','Taskbar'),t('Kacheln','Tiling')],
  wall: [t('Horizont','Horizon'),t('Resonanz','Resonance'),t('Sphäre','Sphere'),t('Sonnenfinsternis','Eclipse'), 'Iris',t('Umlaufbahn','Orbit')],
  accent: [t('Glut','Ember'),'Amber',t('Minze','Mint'),t('Eis','Ice'),t('Flieder','Lilac'),t('Rose','Rose')]
};
const tones=['#f6ae79','#ffcb63','#70dfb0','#78baff','#ba9cff','#ff89b3'];
const names={studio:t('Werkstatt','Studio'), notes:t('Notizen','Notes'), terminal:'Terminal',
  updates:'Updates',access:t('App-Rechte','Permissions'),lab:t('Labor','Lab'),share:t('Mitbauen','Contribute')};
const paths={
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  studio:'<path d="M3 6h5m5 0h8M3 12h10m5 0h3M3 18h3m5 0h10"/><circle cx="10.5" cy="6" r="2"/><circle cx="15.5" cy="12" r="2"/><circle cx="8.5" cy="18" r="2"/>',
  notes:'<path d="M5 3h14v14l-4 4H5Z M15 21v-4h4M8 8h8M8 12h6"/>',
  terminal:'<path d="m4 6 6 6-6 6M13 18h7"/>',
  updates:'<path d="M20 9a8 8 0 0 0-14-3L4 9m0-5v5h5m-5 6a8 8 0 0 0 14 3l2-3m0 5v-5h-5"/>',
  access:'<path d="M12 2.5c2.5 2 5 3 8 3v6q0 6-8 10-8-4-8-10v-6q4 0 8-3Z"/><path d="m8.6 12 2.4 2.4 4.5-5"/>',
  lab: Array.from({length:6},(_,i)=>'<ellipse cx="12" cy="12" rx="10" ry="3.3" transform="rotate('+i*30+' 12 12)" stroke-width=".8"/>').join(''),
  share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6-4m-6 7 6 4"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  play:'<path d="M7 4v16l12-8Z"/>',
  home:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-32 12 12)"/>',
  horizon:'<circle cx="12" cy="12" r="7"/><path d="m1 14 4-1m14-2 4-1"/>',
  bloom:Array.from({length:3},(_,i)=>'<ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate('+i*60+' 12 12)" stroke-width="1"/>').join(''),
  sphere:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  plus:'<path d="M12 4v16M4 12h16"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  min:'<path d="M5 12h14"/>',max:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
  go:'<path d="M4 12h16m-7-7 7 7-7 7"/>',ext:'<path d="M5 19 19 5M6 5h13v13"/>',
  undo:'<path d="M4 4v6h6M5 9a8 8 0 1 1 0 7"/>',
  check:'<path d="m5 12 4.5 4.5L19 7"/>', link:'<path d="m9 15 6-6m-4-2 2-2a4.25 4.25 0 0 1 6 6l-2 2M7 11l-2 2a4.25 4.25 0 0 0 6 6l2-2"/>',
  down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  up:'<path d="M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4"/>'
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
let own=parse(get('desktop'))||profile(presets[0]);
let cfg=own, preview=false;
let note=get('note')||'', workspace=0, z=10;
const windows=new Map(), shortcuts=new Map(), spaces=[];
const narrow=matchMedia('(max-width: 700px)');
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
const back=button(t('Orbit','Orbit'),()=>home(),'back','home');
bar.append(brand,back,switcher,search,changeLang,clock);
const orbit=$('#orbit'), instruments=$('#instruments');
orbit.setAttribute('aria-label',t('Orbit der Werkzeuge','Tool orbit'));
const nodes=new Map();
const details={
  studio:t('Gestalte deine Oberfläche.','Design your workspace.'),
  notes:t('Halte einen Gedanken lokal fest.','Write down an idea locally.'),
  terminal:t('Berechne die Bahnen mit 36 oder 37.','Compute paths with 36 or 37.'),
  updates:t('Probiere einen Fehlstart aus.','Try a failed boot.'),
  access:t('Gib einmalig Zugriff auf Beispieldaten.','Try one-time access to sample data.'),
  lab:t('Erkunde die Linux-Versuche aus Vera.','Explore Linux experiments from Vera.'),
  share:t('Teile deinen Entwurf und schlage Ideen vor.','Share your design and suggest ideas.')
};
const core=button(t('Suche öffnen','Open search'),launch,'','search',false);
core.id='core';
orbit.append(core);
const caption=el('span','hint'),readout=el('output','readout');
const formPicker=el('div','forms');
const projection=el('strong','projection');
const controls=el('div','controls');
const play=button('Pause',()=>{
  apply({...cfg,motion:!cfg.motion});
},'motion','pause',false);
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
let graph=null;
const view=()=>values.wall.indexOf(cfg.wall)<3?cfg.wall:'horizon';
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
for(const [i,name] of values.wall.slice(0,3).entries()){
  const b=button(options.wall[i],()=>apply({...cfg,wall:name}),'form',name,false);
  b.dataset.form=name;formPicker.append(b);
}
formPicker.append(projection);
controls.append(readout,button(t('Verkleinern','Zoom out'),()=>graph?.zoom(-.1),'','min',false),
  button(t('Vergrößern','Zoom in'),()=>graph?.zoom(.1),'','plus',false),
  button(t('Ansicht zurücksetzen','Reset view'),()=>graph?.reset(),'','undo',false),play);
instruments.append(face,formPicker,controls);
function home(){
  setMode('orbit');core.focus({preventScroll:true});
}
function setMode(mode){
  const was=document.body.dataset.mode;
  document.body.dataset.mode=mode;
  stage.inert=dock.inert=mode==='orbit';
  orbit.inert=instruments.inert=mode==='work';
  if(was!==mode){hint();refreshField()}
}
function refreshField(){
  const moving=cfg.motion&&!prefers.matches;
  play.setAttribute('aria-label',moving?t('Anhalten','Pause'):t('Abspielen','Play'));
  play.disabled=prefers.matches;
  play.title=prefers.matches?t('Bewegung im System deaktiviert','Motion disabled by system'):play.getAttribute('aria-label');
  play.innerHTML=icon(moving?'pause':'play');
  all('[data-form]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.form===view())));
  projection.textContent=options.wall[values.wall.indexOf(view())];
  graph?.set(view(),moving,tones[values.accent.indexOf(cfg.accent)]);
}
prefers.addEventListener('change',refreshField);
function tick(){
  const date=new Date();
  clock.textContent=date.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  clock.title=date.toLocaleDateString(lang,{dateStyle:'full'});
}
tick();setInterval(tick,15000);
for(const [id,label] of Object.entries(names)){
  const b=button(label,()=>{
    const w=windows.get(id);
    if(w && !w.hidden && w===front()) minimize(w);
    else openApp(id);
  },'app '+id,id,false);
  b.dataset.app=id;b.append(el('span','tip',label));shortcuts.set(id,b);dock.append(b);
}
const empty=el('div','empty');
empty.append(button(t('App öffnen','Open an app'),launch,'action','plus'));
stage.append(empty);
function visible(){return [...windows.values()].filter(w=>!w.hidden)}
function front(){return visible().sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]}
function focusWin(w){
  if(w) w.style.zIndex=String(++z);
  const top=front();
  for(const [id,node] of windows){
    node.classList.toggle('active',node===top);
    shortcuts.get(id).classList.toggle('running',+node.dataset.space===workspace);
  }
  empty.hidden=!!top;
  for(const [id,n] of nodes){
    const w=windows.get(id);
    n.classList.toggle('running',!!w&&+w.dataset.space===workspace);
  }
}
function switchSpace(i){
  workspace=i;
  spaces.forEach((s,j)=>s.setAttribute('aria-pressed',String(i===j)));
  for(const w of windows.values()) w.hidden=Number(w.dataset.space)!==workspace||w.dataset.min==='true';
  arrange();
}
function minimize(w){
  w.dataset.min='true';w.hidden=true;arrange();if(!front())return home();shortcuts.get(w.dataset.id).focus();
}
function closeWin(w){
  const id=w.dataset.id;
  windows.delete(id);w.remove();shortcuts.get(id).classList.remove('running');arrange();if(!front())return home();shortcuts.get(id).focus();
}
function move(w,x,y){
  w.style.left=Math.max(0,Math.min(x,stage.clientWidth-w.offsetWidth))+'px';
  w.style.top=Math.max(0,Math.min(y,stage.clientHeight-w.offsetHeight))+'px';
}
function arrange(){
  const active=visible(), tile=cfg.layout==='tile'&&!narrow.matches;
  const n=active.length, cols=Math.max(1,Math.min(Math.ceil(Math.sqrt(n)),Math.floor(stage.clientWidth/340)));
  const rows=Math.ceil(n/cols);
  active.forEach((w,i)=>{
    const grid=tile && !w.classList.contains('max');
    w.classList.toggle('tiled',grid);
    if(grid){
      const cell=stage.clientWidth/cols,h=stage.clientHeight/rows;
      w.style.setProperty('--x',(i%cols)*cell+4+'px');w.style.setProperty('--y',Math.floor(i/cols)*h+4+'px');
      w.style.setProperty('--w',cell-8+'px');w.style.setProperty('--h',h-8+'px');
    }else if(!narrow.matches && !w.classList.contains('max')) move(w,parseFloat(w.style.left)||0,parseFloat(w.style.top)||0);
  });
  focusWin();
}
function openApp(id){
  if(!Object.hasOwn(names,id))return;
  setMode('work');
  let w=windows.get(id);
  if(w){
    w.dataset.space=String(workspace);w.dataset.min='false';w.hidden=false;
    arrange();focusWin(w);w.focus();if(id==='terminal')$('input',w).focus();return;
  }
  const i=visible().length;
  w=el('section','window win-'+id);
  w.tabIndex=-1;w.dataset.space=String(workspace);w.dataset.id=id;w.setAttribute('aria-label',names[id]);
  const head=el('div','titlebar');
  const label=el('strong','',names[id]);label.insertAdjacentHTML('afterbegin',icon(id));
  const maximize=()=>{w.classList.toggle('max');focusWin(w);arrange()};
  head.append(label,button(t('Minimieren','Minimize'),()=>minimize(w),'','min',false),
    button(t('Größe wechseln','Toggle size'),maximize,'','max',false),
    button(t('Schließen','Close'),()=>closeWin(w),'close','close',false));
  head.ondblclick=e=>{if(!e.target.closest('button'))maximize()};
  head.onpointerdown=e=>{
    if(e.target.closest('button')||e.button!==0||narrow.matches||w.matches('.max,.tiled'))return;
    head.setPointerCapture(e.pointerId);
    const x=e.clientX-w.offsetLeft,y=e.clientY-w.offsetTop;
    head.onpointermove=ev=>move(w,ev.clientX-x,ev.clientY-y);
    head.onlostpointercapture=()=>head.onpointermove=null;
  };
  w.onpointerdown=()=>focusWin(w);
  w.onfocusin=()=>{if(w!==front())focusWin(w)};
  const content=el('div','content');
  w.append(head,content);stage.append(w);windows.set(id,w);
  renderApp(id,content);
  const left=(stage.clientWidth-w.offsetWidth)*(i%2?.88:.125)+Math.floor(i/2)*22;
  move(w,left,(stage.clientHeight-w.offsetHeight)*.48+(i%3)*24);
  arrange();focusWin(w);w.focus();
  if(id==='terminal')$('input',w).focus();
}
window.addEventListener('resize',arrange);
function apply(next,save=true){
  cfg=next;
  document.body.dataset.layout=cfg.layout;
  document.body.dataset.wall=cfg.wall;
  document.body.classList.toggle('contrast',cfg.contrast);
  document.body.classList.toggle('reduce',!cfg.motion);
  document.body.style.setProperty('--accent',tones[values.accent.indexOf(cfg.accent)]);
  refreshField();
  if(save&&!preview){
    own=cfg;
    if(!put('desktop',JSON.stringify(cfg))) toast(t('Nur in diesem Fenster gespeichert.','Saved in this window only.'));
  }
  all('.shared').forEach(x=>x.hidden=!preview);
  all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(String(cfg[b.dataset.choice])===b.dataset.value)));
  all('[data-toggle]').forEach(b=>b.setAttribute('aria-checked',String(cfg[b.dataset.toggle])));
  all('.blueprint').forEach(e=>e.textContent=description());
  all('a[data-issue]').forEach(a=>a.href=issueURL());
  all('[data-share-url]').forEach(e=>e.value=shareURL());
  arrange();
}
function description(){
  return ['layout','wall','accent'].map(k=>options[k][values[k].indexOf(cfg[k])]).join(' · ');
}
function shareURL(){return root+(lang==='en'?'?lang=en':'')+'#profile='+encodeURIComponent(JSON.stringify(cfg))}
function issueURL(){
  const title=t('Desktop-Idee · ','Desktop idea · ')+description();
  const body=t('Mein Entwurf','My design')+'\n'+shareURL()+'\n\n'+t('Welche Aufgabe wird leichter?\n\nWie kann jemand das ausprobieren?\n\nFür wen funktioniert das schlechter?','What gets easier?\n\nHow can someone test it?\n\nWho might find it harder?');
  return repo+'/issues/new?'+new URLSearchParams({title,body});
}
function launch(){
  if(palette.open){palette.close();return}
  const input=el('input');input.placeholder=t('App suchen …','Find an app …');
  input.setAttribute('aria-label',input.placeholder);
  const rows=el('div');
  function filter(){
    rows.replaceChildren();
    for(const [id,title] of Object.entries(names))if((id+' '+title).toLowerCase().includes(input.value.toLowerCase()))
      rows.append(button(title,()=>{palette.close();openApp(id)},'row',id));
    if(!rows.childElementCount)rows.append(el('p','',t('Keine App gefunden.','No apps found.')));
  }
  input.oninput=filter;input.onkeydown=e=>{if(e.key==='Enter')$('button',rows)?.click()};
  palette.replaceChildren(input,rows,button(t('Schließen','Close'),()=>palette.close(),'quiet','close'));
  palette.setAttribute('aria-label',input.placeholder);filter();palette.showModal();input.focus();
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();launch()}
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
function section(label,box){box.append(el('h3','',label))}
function studio(box){
  const diagrams=[
    '<rect x="7" y="6" width="31" height="17" rx="3"/><rect x="27" y="10" width="27" height="15" rx="3"/><path d="M20 30h22" stroke-width="3"/>',
    '<rect x="8" y="5" width="45" height="17" rx="2"/><path d="M2 28h58M6 32h3m4 0h3m4 0h3" stroke-width="2"/>',
    '<rect x="6" y="4" width="24" height="27" rx="2"/><rect x="34" y="4" width="22" height="12" rx="2"/><rect x="34" y="20" width="22" height="11" rx="2"/>'
  ];
  box.append(el('h1','',t('Dein Entwurf','Your design')),
    el('p','lead',t('Gestalte deinen Linux-Entwurf direkt im Browser.','Design your Linux desktop right in the browser.')));
  const sharedBar=el('div','shared');
  const row=el('div','row');
  row.append(button(t('Übernehmen','Keep design'),()=>endPreview(true),'action'),
    button(t('Zurück zu meinem','Restore mine'),()=>endPreview(false),'quiet'));
  sharedBar.append(el('p','small',t('Vorschau · Änderungen bleiben bis zur Übernahme vorläufig.',
    'Preview · Changes stay temporary until you keep this design.')),row);
  box.append(sharedBar);
  for(const key of ['layout','wall','accent']){
    section({layout:t('Fenster & Leiste','Windows & panel'),wall:t('Hintergrund','Wallpaper'),accent:t('Akzentfarbe','Accent colour')}[key],box);
    const group=el('div','group '+key);
    values[key].forEach((value,i)=>{
      const b=button(options[key][i],()=>{
        apply({...cfg,[key]:value});
        if(key==='layout'&&value==='tile'&&visible().length===1&&!narrow.matches)openApp('notes');
      },'choice','',key==='layout');
      b.dataset.choice=key;b.dataset.value=value;
      if(key==='layout')b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 62 36" aria-hidden="true" fill="#ffffff0e" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">'+diagrams[i]+'</svg>');
      else if(key==='wall'&&i<3){
        b.classList.add('scene');
        b.innerHTML=icon(value);b.append(el('span','',options[key][i]));
      }else b.innerHTML=icon('check');
      if(key==='accent')b.style.backgroundColor=tones[i];
      group.append(b);
    });
    box.append(group);
  }
  const more=el('details'); more.append(el('summary','',t('Kontrast & Bewegung','Contrast & motion')));
  for(const key of ['contrast','motion']){
    const b=button(key==='contrast'?t('Hoher Kontrast','High contrast'):t('Animationen','Animations'),()=>apply({...cfg,[key]:!cfg[key]}),'toggle');
    b.dataset.toggle=key;b.setAttribute('role','switch');more.append(b);
  }
  const footer=el('div','row footer');
  footer.append(button(t('Zurücksetzen','Reset'),()=>apply(profile(presets[0])),'quiet','undo'),
    button(t('Entwurf teilen','Share design'),()=>openApp('share'),'action','share'));
  box.append(more,footer);
  apply(cfg,false);
}
function share(box){
  box.append(el('h2','',t('Dein Beitrag','Your contribution')),el('p','blueprint',description()),
    el('p','',t('Der Link enthält nur die fünf Desktop-Einstellungen. Deine Notizen und App-Rechte bleiben hier.','The link contains only five desktop preferences. Notes and permissions stay here.')));
  const url=el('input','url');url.readOnly=true;url.value=shareURL();url.dataset.shareUrl='';
  url.setAttribute('aria-label',t('Link zum Entwurf','Design link')); url.onclick=()=>url.select();
  const copy=button(t('Link kopieren','Copy link'),async()=>{
    try{await navigator.clipboard.writeText(shareURL());toast(t('Link kopiert','Link copied'))}
    catch {url.focus();url.select();toast(t('Link markiert. Mit Strg+C kopieren.','Link selected. Copy with Ctrl+C.'))}
  },'action','link');
  const file=el('input'); file.type='file';file.accept='.json,application/json';file.hidden=true;
  const invalid=()=>toast(t('Ungültiger Entwurf. Deine Einstellungen bleiben erhalten.','Invalid design. Your preferences are unchanged.'));
  file.onchange=async()=>{
    const f=file.files[0];file.value='';if(!f)return;
    try{
      const data=f.size<=1024&&parse(await f.text());
      if(!data)return invalid();
      apply(data);toast(t('Entwurf geladen','Design loaded'));
    }catch{invalid()}
  };
  const save=button(t('Exportieren','Export'),()=>{
    const a=el('a');a.download='prometheus.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(cfg,null,2)],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  },'quiet','down');
  const row=el('div','row');
  row.append(copy,save,button(t('Importieren','Import'),()=>file.click(),'quiet','up'),file);
  box.append(url,row);
  section(t('Gemeinsam entwickeln','Build together'),box);
  const issue=link(t('Idee auf GitHub vorschlagen','Propose an idea on GitHub'),issueURL());issue.dataset.issue='';
  box.append(issue,el('p','small',t('Erst wenn du auf GitHub bestätigst, wird dein Vorschlag öffentlich.','Your proposal becomes public when you submit it on GitHub.')),
    link(t('Offene Ideen ansehen','Explore open ideas'),repo+'/issues'),
    link(t('Anleitung für Beiträge','Contribution guide'),repo+'/blob/main/CONTRIBUTING.md'));
  section(t('Entwürfe ausprobieren','Try a design'),box);
  for(const p of presets)box.append(line(p[lang],()=>{apply(profile(p));openApp('studio')},'studio'));
}
function terminal(box){
  const out=el('pre','',t('PROMETHEUS · Simulation im Browser\n','PROMETHEUS · Browser simulation\n'));
  const commands='help · profile · apps · open notes · 36 · 37 · clear';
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
    else if(cmd==='profile')result=JSON.stringify(cfg,null,2);
    else if(cmd.startsWith('open ')&&Object.hasOwn(names,key)){openApp(key);result=names[key]}
    else if(cmd==='36'||cmd==='37'){
      const step=Number(cmd);let p=600,count=0;
      do {p=(p+step)%1200;count++}while(p!==600);
      result='PROMETHEUS_ORBIT step='+step+' reached='+count+' cycles='+(1200/count);
    }else result=t('Unbekannter Befehl. Versuche help.','Unknown command. Try help.');
    out.textContent=(out.textContent+'❯ '+cmd+'\n'+result+'\n').slice(-12000);
    box.parentElement.scrollTop=box.parentElement.scrollHeight;
  };
  box.append(out,form);
}
function lab(box){
  box.append(el('h2','','Singularity'),el('p','',t(
    'Ein offener Spielplatz für Linux. Prüfe, wie sich eine Idee im Alltag anfühlt. Schlage einen Versuch vor, den andere wiederholen können.',
    'An open playground for Linux. Try an idea in everyday use, then propose a test others can repeat.')));
  section(t('Im Browser testen','Test in your browser'),box);
  box.append(line(t('Update scheitern lassen','Simulate a failed update'),()=>openApp('updates'),'updates'),
    line(t('Zugriff einmal erlauben','Allow access once'),()=>openApp('access'),'access'),
    link(t('Plasma, GNOME und Sway vergleichen','Compare Plasma, GNOME and Sway'),classic+'#test'),
    link(t('Zeit und Aufgaben im freien Raum ordnen','Plan tasks on a spatial canvas'),classic+'#raum'),
    link(t('Neustarts nachrechnen','Simulate restart schedules'),classic+'#neustart'),
    link(t('System und Daten wiederherstellen','Explore system rollback'),classic+'#rueckweg'));
  section(t('Linux in der virtuellen Maschine','Linux in a virtual machine'),box);
  box.append(el('p','',t('Der Linux-Versuch startet eine Textkonsole. Dieser grafische Desktop läuft im Browser.','The Linux experiment boots to a console. This graphical desktop runs in the browser.')),
    link(t('ISO bauen und in QEMU starten','Build an ISO and boot in QEMU'),repo+'/tree/main/boot'),
    link(t('Quellcode ansehen','View source'),repo),
    link(t('Zurück zu Vera','Back to Vera'),'https://alexanderr1991.github.io/Vera/'+lang+'/'),
    link('Vera · GitHub',vera));
}
function renderApp(id,root){
  if(id==='updates'||id==='access'){PrometheusLab.mount(root,{lang,lab:id});return}
  const box=el('div','page');root.append(box);
  if(id==='notes'){
    const area=el('textarea');area.value=note;area.maxLength=30000;
    area.placeholder=t('Was sollte dein Linux besser machen?','What should your Linux do better?');
    area.setAttribute('aria-label',names.notes);
    const status=el('p','small',t('Diese Notiz bleibt in deinem Browser.','This note stays in your browser.'));
    area.oninput=()=>{
      note=area.value;
      status.textContent=put('note',note)?t('Lokal gespeichert','Saved locally'):t('Nur in diesem Fenster','Only in this window');
    };
    box.append(area,status);
  }else ({studio,terminal,share,lab})[id](box);
}
graph=Singularity.mount({base:$('#horizon'),live:$('#dust'),measure:(angle,zoom)=>{
  readout.textContent=angle+'°  /  '+Math.round(100*zoom)+'%';
}});
hint();apply(cfg,false);switchSpace(0);setMode('orbit');
function endPreview(keep){
  preview=false;
  history.replaceState(null,'',location.pathname+location.search);
  apply(keep?cfg:own,keep);
}
function readLink(){
  const raw=new URLSearchParams(location.hash.slice(1)).get('profile');
  if(raw===null&&!preview)return;
  const next=parse(raw);
  preview=!!next;
  apply(next||own,false);
  if(next)openApp('studio');
  else if(raw!==null)toast(t('Ungültiger Link. Eigenes Profil geladen.','Invalid link. Loaded your own profile.'));
}
window.addEventListener('hashchange',readLink);
readLink();
})();
