(() => {
  let frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  for (const type of [
    "wheel",
    "touchstart",
    "pointerdown",
    "keydown",
    "popstate",
    "hashchange",
  ])
    window.addEventListener(type, stop, { passive: true, capture: true });
  function glide(target) {
    stop();
    const root = document.documentElement;
    const start = window.scrollY;
    const offset =
      (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) +
      (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    const end = Math.max(
      0,
      Math.min(
        root.scrollHeight - innerHeight,
        target.getBoundingClientRect().top + start - offset,
      ),
    );
    const delta = end - start;
    const duration = Math.min(1900, 800 + Math.sqrt(Math.abs(delta)) * 10);
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      Math.abs(delta) < 5
    ) {
      window.scrollTo({ top: end, behavior: "instant" });
      return;
    }
    const t0 = performance.now();
    function step(t) {
      const u = Math.min(1, Math.max(0, (t - t0) / duration));
      window.scrollTo({
        top: start + delta * u * u * (3 - 2 * u),
        behavior: "instant",
      });
      frame = u < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }
  window.glideTo = glide;
  document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    if (!target.hasAttribute("tabindex")) {
      target.tabIndex = -1;
      target.addEventListener(
        "blur",
        () => target.removeAttribute("tabindex"),
        { once: true },
      );
    }
    target.focus({ preventScroll: true, focusVisible: false });
    glide(target);
  });
})();
