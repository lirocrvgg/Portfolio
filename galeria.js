const gallery = document.querySelector('.lab-gallery');
const link = gallery.querySelector('a');
const image = link.querySelector('img');
const dots = Array.from(gallery.querySelectorAll('[data-img]'));
let position = 0;
let timer;
let completed = false;
function show(index) {
  dots[position].setAttribute('aria-pressed', 'false');
  position = (index + dots.length) % dots.length;
  gallery.classList.toggle("capa", position === 0);
  const current = dots[position];
  current.setAttribute('aria-pressed', 'true');
  image.src = link.href = current.dataset.img;
  image.alt = current.getAttribute('aria-label');
}
function schedule() {
  clearInterval(timer);
  if (!document.hidden && !completed) timer = setInterval(() => {
    show(position + 1);
    if (position === 0) {
      completed = true;
      clearInterval(timer);
    }
  }, 5000);
}
function select(index) {
  show(index);
  schedule();
}
dots.forEach((dot, i) => dot.addEventListener('click', () => select(i)));
gallery.querySelector('.prev').addEventListener('click', () => select(position - 1));
gallery.querySelector('.next').addEventListener('click', () => select(position + 1));
document.addEventListener('visibilitychange', schedule);
schedule();
