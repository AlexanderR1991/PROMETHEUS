/* SINGULARITY | point instruments
 * Orthographic projections and a deliberately stylised lens. Not a sky map.
 * A high density still layer is recomputed only when geometry changes.
 * The 1,200 moving samples have their own clock and transparent canvas.
 */
(() => {
'use strict';
const { PI, cos, sin, sqrt, abs, pow, min, max, exp } = Math;
const tau=2*PI, rad=PI/180, count=1200;
const clamp=(v,a,b)=>max(a,min(v,b));
function randomSequence(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function lens(r, a, tilt, branch=1) {
  // Inclined ring. Deform its far side around a dark central aperture.
  const x=r*cos(a), z=sin(a), y=r*z*tilt;
  const weight=max(0,-z);
  const dy=weight*exp(-0.49*x*x)*(.98+.14/r);
  return [x,branch===1?y-dy:-y*.52+dy*.91];
}
function knot(a,b) {
  const phi=a*3+b, r=1.28+.57*cos(phi);
  return [r*cos(2*a),r*sin(2*a),.77*sin(phi)];
}
function fibonacci(i,n=count) {
  const y=1-(2*i+1)/n, r=sqrt(1-y*y),a=i*PI*(3-sqrt(5));
  return [r*cos(a)*1.62, y*1.62,r*sin(a)*1.62];
}
function turn([x,y,z],yaw,pitch) {
  const u=x*cos(yaw)+z*sin(yaw),v=z*cos(yaw)-x*sin(yaw);
  return [u,y*cos(pitch)-v*sin(pitch),v*cos(pitch)+y*sin(pitch)];
}
function mount({base,live,measure}) {
  const ctx=base.getContext('2d'), light=live.getContext('2d');
  if(!ctx||!light) return null;
  let kind='horizon', tilt=.21, rotation=-.245, scale=1, width,height,unit,cx,cy,dpr,outer;
  let frame=0, last=0,time=0,active=true, drag=null, highlighted=null, colour='#ffac70',queued=0;
  let painted='';
  const moving=[],points=[];
  const compact=matchMedia('(max-width: 700px), (max-aspect-ratio: 4/5)');
  const sample=randomSequence(77);
  for(let i=0;i<count;i++){
    const r=1.55+sample()**1.7*2.7;
    moving.push([r,tau*sample(),sample(),sample()]);
    points.push(fibonacci(i));
  }
  function geometry(){
    const area=base.getBoundingClientRect();
    if(!area.width||!area.height)return;
    const work=document.body.dataset.mode==='work';
    const ratio=min(window.devicePixelRatio||1,2,2600/area.width);
    const key=[area.width,area.height,ratio,work,compact.matches,kind,kind==='bloom'?colour:''].join('/');
    if(key===painted)return;
    painted=key;
    width=area.width;height=area.height;dpr=ratio;
    for(const canvas of [base,live]){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    cx=work&&!compact.matches?width*.677:width*.5;cy=height*.5;
    outer=min(height*.431,width*(compact.matches?.357:.302));
    unit=outer*.398;
    const root=document.documentElement.style;
    root.setProperty('--radius',outer+'px');
    root.setProperty('--eye',unit+'px');
    paint();
  }
  function circle(c,x,y,r,style,line=1){
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=style;c.lineWidth=line;c.stroke();
  }
  function glow(c,x,y,r,inner,edge='rgba(0,0,0,0)'){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,inner);g.addColorStop(1,edge);c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function line(c,x,y,u,v,colour,w=.6){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=colour;c.lineWidth=w;c.stroke();
  }
  function field(){
    const rnd=randomSequence(941);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#060709';ctx.fillRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    glow(ctx,cx,cy,outer*1.65,'rgba(40,44,55,.30)');
    for(let i=0;i<Math.floor(width*height/390);i++){
      const x=rnd()*width,y=rnd()*height,b=rnd()**6;
      ctx.fillStyle='rgba(217,222,230,'+(.085+.56*b)+')';
      const size=.35+b*.77;
      ctx.fillRect(x,y,size,size);
      if(b>.983)glow(ctx,x,y,4,'#accaff1a');
    }
    const r=outer;
    if(!compact.matches){
      for(const x of [width*.029,width*.971]){
        for(let i=-6;i<=6;i++){
          const y=cy+i*height/15;
          line(ctx,x-2,y,x+2,y,'#b3bcc74a');
          if(i%3===0)line(ctx,x,y-2,x,y+2,'#b3bcc74a');
        }
      }
    }
    ctx.save();ctx.translate(cx,cy);
    ctx.setLineDash([2,5]);circle(ctx,0,0,r*.903,'#dcdde347',.6);ctx.setLineDash([]);
    circle(ctx,0,0,r,'#c7cdd158',.62);circle(ctx,0,0,r*1.045,'#c7cdd120',.6);
    for(let i=0;i<360;i+=compact.matches?3:1){
      const a=i*rad,x=cos(a),y=sin(a);
      const n=i%30===0?10:i%5===0?5:1.75;
      line(ctx,x*(r+3),y*(r+3),x*(r+3+n),y*(r+3+n),i%30===0?'#dce4efaa':'#dce4ef63',.65);
    }
    for(const sign of [-1,1]){
      const x=sign*(r+18);
      line(ctx,x,0,sign*width*.465,0,'#adb8c01f');
      line(ctx,0,sign*(r*1.06),0,sign*height*.485,'#adb8c03d');
    }
    ctx.restore();
  }
  function drawLens(c,R,preview){
    const rnd=randomSequence(1914);
    // Filaments and individual dust grains share the same ring projection.
    glow(c,0,0,2.4*R,'#9b9fbb24');
    for(let i=0;i<(preview?38:235);i++){
      const f=rnd(), r=1.29+3.45*f*f;
      const start=tau*rnd(), span=.19+rnd()**2*4.75;
      c.beginPath();
      for(let j=0;j<=110;j++){
        const a=start+span*j/110;
        const [x,y]=lens(r+.019*sin(6*a+start*7),a,tilt);
        c.lineTo(x*R,y*R);
      }
      c.lineWidth=.32+rnd()*.45;
      c.strokeStyle='rgba(225,229,234,'+((.02+.155*rnd())*(1-f))+')';c.stroke();
    }
    const N=preview?18000:126000;
    const shades=['#c1d3eb','#ffedd3','#fdfdff','#ffe8cb','#dde8f0','#c8d0d5'];
    for(let i=0;i<N;i++){
      const t=rnd(), f=t*t, a=rnd()*tau;
      const r=1.26+3.1*f+.035*sin(8*a+f*10);
      const secondary=sin(a)<0&&rnd()<.17;
      const [x,Y]=lens(r,a,tilt,secondary?-1:1);
      const y=Y+(rnd()+rnd()+rnd()-1.5)*(.068+.22*f)*(1+.25*sin(5*a+3*r));
      const b=pow(rnd(),4), s=.3+.85*b;
      c.globalAlpha=clamp((.02+.55*b)*(.7-.56*cos(a))*(1-t**1.8)*(.74+.26*sin(20*r+1.9*sin(a*3)))*
        (secondary?.55:1)*(preview?4:1)*min(1.7,R/84),0,1);
      c.fillStyle=shades[i%shades.length];
      c.fillRect(x*R,y*R,s,s);
    }
    c.globalAlpha=1;
    // Some projected wisps echo the lens horizon, with irregular falloff.
    for(let i=0;i<(preview?55:400);i++){
      const b=rnd(),start=rnd()*tau;
      c.beginPath();
      const rr=R*(1+b**3*.62);
      c.arc(0,0,rr,start,start+.02+rnd()**3*1.48);
      c.lineWidth=.18+rnd()*.8;c.strokeStyle='rgba(240,232,218,'+(.29*(1-b)**2)+')';c.stroke();
    }
    const g=c.createRadialGradient(0,0,R*.98,0,0,R*1.83);
    for(const [x,a] of [[0,.76],[.04,.24],[.14,.083],[.45,.027],[1,0]])g.addColorStop(x,'rgba(233,225,209,'+a+')');
    c.fillStyle=g;c.fillRect(-2*R,-2*R,4*R,4*R);
    c.globalCompositeOperation='source-over';c.beginPath();c.arc(0,0,R*.993,0,tau);c.fillStyle='#020305';c.fill();
    c.globalCompositeOperation='lighter';
    circle(c,0,0,R*.998,'#fff6dc',.95);
    circle(c,0,0,R*.978,'#dfedff62',.44);
    const x=-R*cos(.27),y=R*sin(.27);
    glow(c,x,y,R*.52,'#d78b583d');glow(c,x,y,R*.17,'#ffe7c680');glow(c,x,y,R*.045,'#ffffff');
    line(c,x-R*.32,y,x+R*.32,y,'#fff5dda3',.49);
  }
  function drawKnot(c,R,preview){
    const num=preview?32:174;
    for(let k=0;k<num;k++){
      const f=k/num,phase=f*tau;
      c.beginPath();
      for(let j=0;j<=420;j++){
        const [x,y]=turn(knot(j*tau/420,phase),0,tilt-.28);
        c.lineTo(x*R,y*R);
      }
      c.strokeStyle=k%11===0?colour+'a0':'rgba(216,225,236,'+(.08+.17*cos(3*phase)**4)+')';
      c.lineWidth=preview?1.12:.45;c.stroke();
    }
  }
  function drawSphere(c,R){
    const projected=points.map(p=>turn(p,rotation,tilt));
    for(let i=0;i<count;i++){
      const [x,y,z]=projected[i], [u,v]=projected[(i+37)%count];
      line(c,x*R,y*R,u*R,v*R,z>0?'#dbe5ed3c':'#dbe5ed10',.58);
      c.fillStyle=z>0?'#ecf2f5':'#d0dbe948';
      const s=z>0?1.55:.87;c.fillRect(x*R-s/2,y*R-s/2,s,s);
    }
    circle(c,0,0,R*1.62,'#eef6fb92',.8);
  }
  function camera(c){
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);
  }
  function paint(preview=false){
    if(!width||!height)return;
    camera(ctx);field();
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);
    ({horizon:drawLens,bloom:drawKnot,sphere:drawSphere})[kind](ctx,unit*scale,preview);
    ctx.restore();measure?.(Math.round(Math.asin(tilt)/rad),scale); animate();
  }
  function animate(){
    if(!width||!height)return;
    const c=light;
    camera(c);c.save();c.translate(cx,cy);
    c.globalCompositeOperation='lighter';
    if(highlighted!==null){
      c.beginPath();c.arc(0,0,outer,highlighted-.51,highlighted+.51);
      c.strokeStyle=colour;c.lineWidth=1.1;c.stroke();
      glow(c,outer*cos(highlighted),outer*sin(highlighted),24,colour+'48');
    }
    c.rotate(rotation);const R=unit*scale;
    for(let i=0;i<count;i++){
      const [r,a,b,v]=moving[i];let x,y,d;
      if(kind==='horizon'){
        [x,y]=lens(r,a+time*.53/(r**1.5),tilt);
        y+=(v-.5)*.24;
        if(x*x+y*y<1)continue;
        d=b*b;
      }else if(kind==='bloom'){
        const [u,h,z]=turn(knot(a+time*.096,b*tau),0,tilt-.28);
        x=u;y=h;d=(z+.98)/2;
      }else{
        const p=points[i],q=points[(i+37)%count],s=(time*.16+v)%1;
        [x,y,d]=turn(p.map((x,j)=>x+(q[j]-x)*s),rotation,tilt);d=(d+1.7)/3.4;
      }
      const s=.45+1.18*d;
      c.fillStyle=i%11===0?colour:'#f4f4f2';c.globalAlpha=clamp(.17+.75*d,0,1);
      c.fillRect(x*R,y*R,s,s);
      if(i%89===0)glow(c,x*R,y*R,5,colour+'7c');
    }
    c.restore();
  }
  function loop(now){
    if(now-last>40){
      time+=min((now-last)/1000,.08);last=now;
      if(!drag)animate();
    }
    frame=requestAnimationFrame(loop);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    if(active&&!document.hidden&&base.clientWidth&&getComputedStyle(base).visibility==='visible'){last=performance.now();frame=requestAnimationFrame(loop)}
  }
  function queue(){
    if(queued)return;
    queued=requestAnimationFrame(()=>{queued=0;paint(!!drag)});
  }
  function orient(dx,dy){
    rotation+=dx;tilt=clamp(tilt+dy,.06,.86);queue();
  }
  base.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};base.setPointerCapture(e.pointerId);
  };
  base.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    orient((e.clientX-drag.x)*.005,(e.clientY-drag.y)*.003);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  base.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;queue()}};
  function zoom(d){scale=clamp(scale+d,.67,1.31);queue()}
  base.onwheel=e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();zoom(-.05*Math.sign(e.deltaY));
  };
  document.addEventListener('visibilitychange',schedule);
  const observer=new ResizeObserver(()=>{geometry();schedule()});
  observer.observe(base);
  geometry();schedule();
  return {
    set(form,on,tint){
      const changed=tint!==colour;
      kind=form;active=on;colour=tint;
      geometry();
      if(changed)animate();
      schedule();
    },
    select(angle){highlighted=angle===null?null:angle*rad;animate()},
    reset(){rotation=-.245;tilt=.21;scale=1;time=0;paint()},
    orient,zoom
  };
}
globalThis.Singularity={mount,lens,knot,fibonacci,turn,count};
})();
