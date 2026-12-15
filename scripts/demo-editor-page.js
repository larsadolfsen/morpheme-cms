(async () => {
  if (!('serviceWorker' in navigator)) return;
  if (navigator.webdriver && !window.demoEditorProof) return void delete window.moEditorWorker;
  const reg = await navigator.serviceWorker.register(window.moEditorWorker, { scope: '/editor/' });
  await navigator.serviceWorker.ready;
  if (new URLSearchParams(location.search).has('demo-reset')) {
    const done = new Promise((ok) =>
      navigator.serviceWorker.addEventListener('message', (e) => e.data?.demoEditor === 'reset-done' && ok()),
    );
    (navigator.serviceWorker.controller ?? reg.active).postMessage({ demoEditor: 'reset' });
    await done;
    try {
      localStorage.clear();
    } catch {}
    await Promise.all(
      (await indexedDB.databases())
        .filter((d) => d.name !== 'morpheme-demo-editor')
        .map((d) => new Promise((ok) => Object.assign(indexedDB.deleteDatabase(d.name), { onsuccess: ok, onerror: ok, onblocked: ok }))),
    );
    location.replace('/editor/');
    return;
  }
  if (!navigator.serviceWorker.controller) location.reload();
})();
