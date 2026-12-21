// Leave posters in place on reduced-motion and data-saving connections.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const preview = video => {
    if (motion.matches || navigator.connection?.saveData || document.hidden || !visible.has(video)) {
      if (!video.paused) video.pause();
      return;
    }
    if (video.paused && !video.ended) video.play().catch(() => {});
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.4) visible.add(entry.target);
      else visible.delete(entry.target);
      preview(entry.target);
    }
  }, {threshold: [0, 0.4]});
  for (const video of document.querySelectorAll('.publication-media video')) {
    observer.observe(video);
  }
  const refresh = () => visible.forEach(preview);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
})();