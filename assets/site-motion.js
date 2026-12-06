/* Progressive enhancement: content remains visible without JavaScript or motion. */
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const active = new Set();
  const play = (element, delay = 0, photograph = false) => {
    if (preference.matches || element.contains(document.activeElement)) return;
    const animation = element.animate(
      [
        { opacity: 0, transform: photograph ? 'translateY(24px) scale(.985)' : 'translateY(24px)' },
        { opacity: 1, transform: photograph ? 'translateY(0) scale(1)' : 'translateY(0)' }
      ],
      { duration: photograph ? 850 : 700, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
    );
    active.add(animation);
    animation.finished.then(() => active.delete(animation), () => active.delete(animation));
  };
  document.addEventListener('focusin', event => {
    active.forEach(animation => {
      if (animation.effect?.target?.contains(event.target)) animation.cancel();
    });
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const item = entry.target.closest('li') || entry.target;
      const index = [...item.parentElement.children].indexOf(item);
      play(entry.target, Math.max(0, index % 3) * 70, entry.target.matches('.gift-photo, .airfield-photo'));
    }
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
  const targets = [...document.querySelectorAll(
    'main .section-heading, main .section-top, main .path-card, main .aircraft-card, ' +
    'main .club-title, main .club-copy, main .training-copy, main .training-step, ' +
    'main .gift-copy, main .gift-photo, main .news-card, main .faq-intro, ' +
    'main .faq-list, main .contact-copy, main .airfield-photo, main .club-area-card'
  )];
  targets.forEach(element => {
    // Never animate both a container and its children, or conceal existing content.
    if (!targets.some(parent => parent !== element && parent.contains(element)) &&
        element.getBoundingClientRect().top >= window.innerHeight - 24) observer.observe(element);
  });
  document.querySelectorAll('.hero-copy > .eyebrow, .hero-copy > h1, .hero-copy > .hero-description, .hero-copy > .wp-block-buttons, .hero-caption')
    .forEach((element, index) => {
      if (element.getBoundingClientRect().top < window.innerHeight) play(element, index * 90);
    });

  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const hero = document.querySelector('.hero');
  const photo = hero?.querySelector('.hero-photo img');
  let frame = 0;
  const updateScroll = () => {
    frame = 0;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0})`;
    if (photo) {
      const rect = hero.getBoundingClientRect();
      photo.style.transform = window.innerWidth >= 1000 && rect.bottom > 0 && rect.top < window.innerHeight
        ? `translateY(${Math.min(20, Math.max(0, -rect.top * .04))}px) scale(1.08)` : '';
    }
  };
  const queueScroll = () => { if (!frame) frame = requestAnimationFrame(updateScroll); };
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll, { passive: true });
  updateScroll();
  preference.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    active.forEach(animation => animation.cancel());
    active.clear();
    window.removeEventListener('scroll', queueScroll);
    window.removeEventListener('resize', queueScroll);
    cancelAnimationFrame(frame);
    progress.remove();
    if (photo) photo.style.transform = '';
  });
})();
