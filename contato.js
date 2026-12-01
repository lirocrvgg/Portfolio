(() => {
  const stage = document.querySelector('.contact-wave');
  const dot = document.querySelector('.pergunta circle');
  const signal = stage.querySelector('.signal');
  const suffix = stage.querySelector('.suffix');
  const h = suffix.querySelector('path');
  const terminal = suffix.querySelector('circle');
  const title = document.querySelector('.contact-heading h2');
  const blue = '#1254ff';
  // Retrace the upright so the pen never leaves the wave.
  h.setAttribute('d','M172 128 Q182 128 182 111 V33 V103 C182 59 234 51 234 99 V128');
  const hLength = h.getTotalLength();
  suffix.style.opacity = 1;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = stage.namespaceURI;
  const template = document.createElementNS(ns,'path');
  template.setAttribute('d','M16 128 C32 128 32 64 54 64 S78 128 93 128 S114 64 132 64 S152 128 172 128');
  const length = template.getTotalLength();
  const points = Array.from({length:97},(_,i)=>template.getPointAtLength(length*i/96));
  const plane = document.createElementNS(ns,'path');
  plane.setAttribute('d','M.62 -.12 L-.56 -.46 L-.21 .46 L.05 .17 L-.56 -.46 L.20 .04 Z');
  const perimeter=plane.getTotalLength();
  plane.setAttribute('fill','none');
  plane.setAttribute('stroke',blue);
  plane.setAttribute('stroke-linejoin','round');
  plane.setAttribute('stroke-linecap','round');
  plane.setAttribute('stroke-width','.08');
  plane.setAttribute('stroke-dasharray',perimeter+' '+(perimeter+1));
  stage.append(plane);
  const trail=Array.from({length:18},()=>{
    const line=document.createElementNS(ns,'path');
    line.setAttribute('stroke',blue);
    line.setAttribute('stroke-linecap','round');
    stage.insertBefore(line,signal);
    return line;
  });
  const flightStart=7840, flightDuration=2500, tailTime=720;
  const endTime=flightStart+flightDuration+tailTime;
  const mail = document.querySelector('#links a[href^="mailto:"]');
  let destination;
  let visible = false, frame = 0, start = 0, geometry;
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => {n=clamp(n);return n*n*(3-2*n)};
  const mix = (a,b,t) => a+(b-a)*t;
  function measure(){
    const box = stage.getBoundingClientRect(), origin = dot.getBoundingClientRect();
    const x = origin.left + origin.width/2 - box.left;
    const y = origin.top + origin.height/2 - box.top;
    const text = title.getBoundingClientRect();
    const regionLeft = text.right-box.left+Math.min(20,box.width*.025);
    const available = Math.max(1,box.width-regionLeft);
    const k = Math.min(.84,available/292,text.height/118);
    geometry = {x,y,k,left:regionLeft+available/2-139*k,
      top:text.top-box.top+text.height/2-81*k};
    const landing = mail.getBoundingClientRect();
    const planeSize = Math.min(23,landing.height*.52);
    destination = {x:landing.right-box.left+8+planeSize*.62,
      y:landing.top-box.top+landing.height/2,size:planeSize};
    suffix.setAttribute('transform', 'translate('+geometry.left+' '+geometry.top+') scale('+k+')');
  }
  function paint(ms){
    const {x,y,k,left,top} = geometry;
    const launchSize=82*k, launchX=left+45*k-.62*launchSize, launchY=top+81*k+.12*launchSize;
    function flightAt(time){
      const t=ease((time-flightStart)/flightDuration);
      const roll=ease((t-.18)/.65);
      const lift=Math.sin(Math.PI*t);
      return {x:mix(launchX,destination.x,t)+k*36*Math.sin(2*Math.PI*roll),
        y:mix(launchY,destination.y,t)-lift*95*k-27*k*(1-Math.cos(2*Math.PI*roll)),
        size:mix(launchSize,destination.size,t), angle:360*roll};
    }
    const draw=ease((ms-6340)/1450);
    plane.style.visibility=draw>0?'visible':'hidden';
    if(draw>0){
      const f=flightAt(ms);
      plane.setAttribute('transform',`translate(${f.x} ${f.y}) rotate(${f.angle}) scale(${f.size})`);
      plane.setAttribute('stroke-dashoffset',perimeter*(1-draw));
    }
    trail.forEach((line,i)=>{
      const t1=ms-tailTime*(1-i/trail.length),t2=t1+tailTime/trail.length;
      if(t2<=flightStart || t1>=flightStart+flightDuration){line.style.visibility='hidden';return}
      const a=flightAt(t1),b=flightAt(t2);
      line.style.visibility='visible';
      line.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}`);
      line.setAttribute('stroke-width',1+1.6*i/trail.length);
      line.setAttribute('opacity',.55*((i+1)/trail.length)**1.5);
    });
    if(ms>3500){
      const rejoin=ease((ms-3920)/320);
      const retract=ease((ms-4240)/610);
      const unroll=ease((ms-4850)/750);
      const advance=ease((ms-5600)/740);
      const coords=points.map((pt,i)=>{
        const u=(1-draw)*i/(points.length-1);
        const tip=105-60*advance;
        const waveX=left+k*(tip+185*u);
        const phase=4*Math.PI*u+4*Math.PI*clamp((ms-4850)/1490);
        const waveY=top+k*(81+32*Math.sin(phase));
        return (i?'L':'M')+mix(left+pt.x*k,waveX,unroll).toFixed(2)+' '+mix(top+pt.y*k,waveY,unroll).toFixed(2);
      });
      signal.setAttribute('d',draw===1?'':coords.join(' '));
      signal.setAttribute('stroke-width',mix(20*k,.08*launchSize,advance));
      suffix.style.opacity=1;
      h.style.stroke='color-mix(in srgb, '+blue+' '+(100*rejoin)+'%, currentColor)';
      h.style.visibility=retract<1?'visible':'hidden';
      h.setAttribute('stroke-dasharray',hLength+' '+(hLength+2));
      h.setAttribute('stroke-dashoffset',hLength*retract);
      terminal.style.visibility=rejoin<1?'visible':'hidden';
      terminal.style.fill='color-mix(in srgb, '+blue+' '+(100*rejoin)+'%, #35e5ed)';
      terminal.setAttribute('cx',263-29*rejoin);
      terminal.setAttribute('r',9+rejoin);
      return;
    }
    const travel = ease(ms/1150);
    const fold = ease((ms-740)/1020);
    const endX = left+172*k, endY = top+128*k;
    const coords = points.map((pt,i)=>{
      const u = i/(points.length-1), t = u*travel;
      const wx = mix(x,endX,t);
      const wy = mix(y,endY,t) - 22*k*Math.sin(t*5*Math.PI-ms*.003)*Math.sin(Math.PI*t);
      return (i?'L':'M')+mix(wx,left+pt.x*k,fold).toFixed(2)+' '+mix(wy,top+pt.y*k,fold).toFixed(2);
    });
    signal.setAttribute('d',coords.join(' '));
    signal.setAttribute('stroke-width',20*k);
    suffix.style.opacity=1;
    const drawn = ease((ms-1760)/900);
    h.style.visibility = drawn ? 'visible' : 'hidden';
    h.setAttribute('stroke-dasharray',hLength+' '+(hLength+2));
    h.setAttribute('stroke-dashoffset',hLength*(1-drawn));
    const detach = ease((ms-2660)/390);
    terminal.style.visibility = drawn===1 ? 'visible' : 'hidden';
    terminal.setAttribute('cx',234+29*detach);
    terminal.setAttribute('r',10-detach);
    const tint = ease((ms-3050)/420)*100;
    h.style.stroke = 'color-mix(in srgb, currentColor '+tint+'%, '+blue+')';
    terminal.style.fill = 'color-mix(in srgb, #35e5ed '+tint+'%, '+blue+')';

  }
  function tick(time){
    if(!start) start=time;
    const ms=time-start;paint(ms);
    frame=ms<endTime?requestAnimationFrame(tick):0;
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;start=0;measure();
    if(visible && !motion.matches){paint(0);frame=requestAnimationFrame(tick)}
    else paint(motion.matches?endTime:0);
  }
  new IntersectionObserver(([entry])=>{
    if(visible!==entry.isIntersecting){visible=entry.isIntersecting;reset()}
  },{threshold:.65}).observe(stage);
  const resize=new ResizeObserver(()=>{measure();if(!frame)paint(visible||motion.matches?endTime:0)});
  resize.observe(stage);resize.observe(mail.parentElement);
  motion.addEventListener('change',reset);
})();
