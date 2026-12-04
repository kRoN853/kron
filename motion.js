const intro = document.querySelector('.intro');
const introStage = intro.querySelector('.intro-stage');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let introFrame = 0;

function renderIntro() {
  introFrame = 0;
  if (reduceMotion.matches) return;

  const runway = intro.offsetHeight - introStage.offsetHeight;
  if (runway <= 0) return;

  const progress = Math.max(0, Math.min(1, -intro.getBoundingClientRect().top / runway));
  const fade = Math.max(0, Math.min(1, (progress - 0.53) / 0.32));
  introStage.style.setProperty('--eye-scale', (1 + 8 * Math.pow(progress, 1.55)).toFixed(3));
  introStage.style.setProperty('--blackout', (fade * fade * (3 - 2 * fade)).toFixed(3));
  introStage.style.setProperty('--intro-controls', Math.max(0, 1 - progress * 4).toFixed(3));
}

function queueIntroRender() {
  if (introFrame === 0) introFrame = requestAnimationFrame(renderIntro);
}

function syncIntroMotion() {
  intro.classList.toggle('is-animated', !reduceMotion.matches);
  if (reduceMotion.matches) introStage.removeAttribute('style');
  queueIntroRender();
}

window.addEventListener('scroll', queueIntroRender, { passive: true });
window.addEventListener('resize', queueIntroRender);
window.addEventListener('pageshow', queueIntroRender);
reduceMotion.addEventListener('change', syncIntroMotion);
syncIntroMotion();

const eye = introStage.querySelector('.intro-eye');

function recenterEye() {
  eye.style.removeProperty('--eye-x');
  eye.style.removeProperty('--eye-y');
}

introStage.addEventListener('pointermove', (event) => {
  if (reduceMotion.matches || event.pointerType !== 'mouse') return;

  const bounds = introStage.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
  eye.style.setProperty('--eye-x', `${horizontal * 15}px`);
  eye.style.setProperty('--eye-y', `${vertical * 9}px`);
});

introStage.addEventListener('pointerleave', recenterEye);
reduceMotion.addEventListener('change', recenterEye);
const eyeObserver = new IntersectionObserver(([entry]) => {
  introStage.classList.toggle('is-eye-visible', entry.isIntersecting);
});
eyeObserver.observe(introStage);
