export default (load, _opts, el) => {
  const events = ['touchstart', 'pointerenter', 'focusin', 'click'];
  let started = false;
  let pendingClick = null;

  const onClick = (e) => {
    pendingClick = e.target instanceof Element ? e.target.closest('button, a') : null;
  };

  const start = async (e) => {
    if (e.type === 'click') onClick(e);
    if (started) return;
    started = true;
    events.forEach((name) => el.removeEventListener(name, start));
    el.addEventListener('click', onClick, { capture: true });
    const hydrate = await load();
    await hydrate();
    el.removeEventListener('click', onClick, { capture: true });
    if (pendingClick) {
      const target = pendingClick;
      requestAnimationFrame(() => (el.contains(target) ? target : el.querySelector('button'))?.click());
    }
  };

  events.forEach((name) => el.addEventListener(name, start, { passive: true }));
};
