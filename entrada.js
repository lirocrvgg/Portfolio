const enter = document.getElementById('enter');
enter.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  event.preventDefault();
  document.body.classList.add('exiting');
  setTimeout(() => location.assign(enter.href), 380);
});
window.addEventListener('pageshow', () => document.body.classList.remove('exiting'));
