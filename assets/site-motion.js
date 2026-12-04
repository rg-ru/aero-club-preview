/* Shared progressive enhancement: content never depends on animation to be visible. */
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const active = new Set();
  const play = (element, delay = 0) => {
    if (preference.matches) return;
    const animation = element.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 520, delay, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' }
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
      const siblings = [...item.parentElement.children];
      play(entry.target, Math.min(siblings.indexOf(item) % 3, 2) * 55);
    }
  }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
  const targets = document.querySelectorAll(
    'main .section-heading, main .section-top, main .path-card, main .aircraft-card, ' +
    'main .club-title, main .club-copy, main .training-copy, main .training-step, ' +
    'main .gift-copy, main .gift-photo, main .news-card, main .faq-intro, ' +
    'main .faq-list, main .contact-copy, main .airfield-photo'
  );
  targets.forEach(element => {
    // Already visible content stays visible. Reveal only items first reached by scrolling.
    if (element.getBoundingClientRect().top >= window.innerHeight - 20) observer.observe(element);
  });
  const hero = document.querySelector('.hero-copy');
  if (hero && hero.getBoundingClientRect().top < window.innerHeight) play(hero);
  preference.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    active.forEach(animation => animation.cancel());
    active.clear();
  });
})();
