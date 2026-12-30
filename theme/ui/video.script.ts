export default function videos() {
  document.querySelectorAll<HTMLAnchorElement>('a[data-video]').forEach((link) =>
    link.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const player = document.createElement('iframe');
      player.className = 'mo-video__player';
      player.src = link.dataset.video!;
      player.title = link.dataset.title ?? '';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      link.replaceWith(player);
      player.focus();
    }),
  );
}
