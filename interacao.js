(() => {
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const emblem = document.querySelector('.emblem');
 if (emblem) {
   const svg = emblem.querySelector('svg');
   function sync(){
     if(motion.matches){svg.pauseAnimations();svg.setCurrentTime(16);}
     else if(document.hidden) svg.pauseAnimations();
     else svg.unpauseAnimations();
   }
   function replay(){
     if(!motion.matches && svg.getCurrentTime() >= 15.99){
       svg.setCurrentTime(0);
       svg.unpauseAnimations();
     }
   }
   emblem.addEventListener('pointerenter', e=>{if(e.pointerType==='mouse') replay()});
   emblem.addEventListener('click',replay);
   motion.addEventListener('change',sync);
   document.addEventListener('visibilitychange',sync);
   sync();
 }
 const light=document.createElement('div');
 light.className='pointer-light';light.setAttribute('aria-hidden','true');document.body.append(light);
 let pending=false,x=0,y=0;
 document.addEventListener('pointermove',event=>{
   if(event.pointerType!=='mouse'||motion.matches){light.classList.remove('visible');return}
   x=event.clientX-85;y=event.clientY-85;light.classList.add('visible');
   if(!pending){pending=true;requestAnimationFrame(()=>{light.style.transform='translate3d('+x+'px,'+y+'px,0)';pending=false})}
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>light.classList.remove('visible'));
})();
