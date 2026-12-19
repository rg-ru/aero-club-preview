/* Static adapter for the exported native WordPress menu. No network calls. */
(() => {
  document.querySelectorAll('.wp-block-navigation').forEach(nav => {
    const opener = nav.querySelector('.wp-block-navigation__responsive-container-open');
    const panel = nav.querySelector('.wp-block-navigation__responsive-container');
    const closer = nav.querySelector('.wp-block-navigation__responsive-container-close');
    if (!opener || !panel || !closer) return;
    const close = () => {
      panel.classList.remove('is-menu-open');
      document.body.classList.remove('has-modal-open');
      panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
      opener.setAttribute('aria-expanded', 'false'); opener.focus();
    };
    opener.setAttribute('aria-expanded', 'false');
    opener.addEventListener('click', () => {
      panel.classList.add('is-menu-open'); document.body.classList.add('has-modal-open');
      panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', 'Hauptnavigation');
      opener.setAttribute('aria-expanded', 'true'); closer.focus();
    });
    closer.addEventListener('click', close);
    const toggles = [...panel.querySelectorAll('button.wp-block-navigation-submenu__toggle')];
    const collapse = () => toggles.forEach(btn => btn.setAttribute('aria-expanded', 'false'));
    toggles.forEach(btn => btn.addEventListener('click', () => {
      const expand = btn.getAttribute('aria-expanded') !== 'true';
      collapse();
      btn.setAttribute('aria-expanded', String(expand));
    }));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) collapse(); });
    nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) collapse(); });
    panel.addEventListener('keydown', e => {
      if (!panel.classList.contains('is-menu-open')) {
        if (e.key === 'Escape') {
          toggles.find(btn => btn.getAttribute('aria-expanded') === 'true')?.focus();
          collapse();
        }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll('a,button')].filter(el => el.getClientRects().length);
      if (!items.length) return;
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
    });
  });
})();
