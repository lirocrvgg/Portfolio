(() => {
  const field = document.querySelector('.specialty');
  const terms = ['Programação em Ladder', 'Projetos em CAD/BIM', 'Desenvolvimento web'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let visible = false;
  function start() {
    clearTimeout(timer);
    if (!visible || document.hidden) return;
    field.textContent = terms[0];
    if (motion.matches) return;
    let index = 0;
    let length = terms[0].length;
    let deleting = true;
    function tick() {
      length += deleting ? -1 : 1;
      field.textContent = terms[index].slice(0, length);
      if (!length) {
        index = (index + 1) % terms.length;
        deleting = false;
      } else if (length === terms[index].length) {
        deleting = true;
        timer = setTimeout(tick, 2300);
        return;
      }
      timer = setTimeout(tick, deleting ? 35 : 65);
    }
    timer = setTimeout(tick, 2300);
  }
  motion.addEventListener('change', start);
  document.addEventListener('visibilitychange', start);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }).observe(field);
})();
