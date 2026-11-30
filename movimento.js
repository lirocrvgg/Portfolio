(() => {
  const sections = [...document.querySelectorAll('main > section[id]')];
  const links = [...document.querySelectorAll('nav a')];
  const ambient = document.querySelector('.ambient');
  const header = document.querySelector('header');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let lastY = scrollY, active = '', queued = false;
  function update() {
    queued = false;
    const y = scrollY;
    const marker = Math.max(header.offsetHeight + 24, innerHeight * .32);
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section;
    }
    if (y + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    if (current.id !== active) {
      active = current.id;
      for (const link of links) {
        if (link.hash === '#' + active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
      if (!reduce.matches) {
        const heading = current.querySelector('h1,h2');
        heading.getAnimations().forEach(a => a.cancel());
        heading.animate([{opacity:.65,transform:'translateY('+(y < lastY ? -22 : 22)+'px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'});
      }
    }
    const progress = Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight));
    ambient.style.transform = reduce.matches ? 'none' : 'translate3d(0,' + (-90 * progress) + 'px,0)';
    lastY = y;
  }
  function queue(){if (!queued){queued=true;requestAnimationFrame(update)}}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);update();
  // Observe stationary cards; animate their contents together without moving the observed edge.
  const armed = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) {armed.add(e.target);continue}
      if (!armed.delete(e.target) || reduce.matches) continue;
      for (const child of e.target.children) {
        child.getAnimations().forEach(a=>a.cancel());
        child.animate([{transform:'translateY('+(e.boundingClientRect.top<0?-22:22)+'px)',opacity:.66},{transform:'none',opacity:1}],{duration:470,easing:'cubic-bezier(.2,.7,.25,1)'});
      }
    }
  },{rootMargin:'32px 0px'});
  document.querySelectorAll('.cards article,.trajetoria article').forEach(el=>observer.observe(el));
})();
