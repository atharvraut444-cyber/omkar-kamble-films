const revealSelector = [
  "section h2:not(.service h2, .card h2)",
  ".statement > p:not(.kicker)",
  ".frame",
  ".poster",
  ".services > img",
  ".service",
  ".card",
  ".paths a",
  "footer h2",
].join(",");
const driftSelector = ".hero .slides, .gallery .frame, .triptych .frame";

/** Native scrolling stays in charge on touch devices. No animation library is loaded here. */
export function animateMobile(root: HTMLElement) {
  if (!("IntersectionObserver" in window)) return () => {};
  const reveals = new Set<HTMLElement>();
  const driftTargets = new Set<HTMLElement>();
  const drifting = new Set<HTMLElement>();
  let frame = 0;
  let alive = true;
  root.dataset.mobileMotion = "active";

  const reveal = (el: HTMLElement) => {
    el.dataset.mobileReveal = "shown";
    revealObserver.unobserve(el);
  };
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      }
    },
    { rootMargin: "0px 0px -16px 0px", threshold: 0 },
  );

  const paint = () => {
    frame = 0;
    if (!alive) return;
    const viewport = window.innerHeight;
    const updates: [HTMLElement, number][] = [];
    for (const el of drifting) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewport) continue;
      let offset: number;
      if (el.classList.contains("slides")) {
        offset = Math.max(
          0,
          -el.parentElement!.getBoundingClientRect().top * 0.14,
        );
      } else {
        const center = rect.top + rect.height / 2;
        const distance = Math.max(
          -1,
          Math.min(1, (viewport / 2 - center) / viewport),
        );
        offset = distance * 5;
      }
      updates.push([el, offset]);
    }
    for (const [el, offset] of updates)
      el.style.setProperty("--mobile-drift", offset.toFixed(2) + "px");
  };
  const schedule = () => {
    if (!frame && alive) frame = requestAnimationFrame(paint);
  };
  const driftObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      if (entry.isIntersecting) drifting.add(el);
      else drifting.delete(el);
    }
    schedule();
  });

  const register = (scope: ParentNode) => {
    const collect = (selector: string) => [
      ...(scope instanceof HTMLElement && scope.matches(selector)
        ? [scope]
        : []),
      ...scope.querySelectorAll<HTMLElement>(selector),
    ];
    // Batch geometry reads before changing styles.
    const candidates = collect(revealSelector).filter(
      (el) =>
        !reveals.has(el) &&
        !el.contains(document.activeElement) &&
        el.getBoundingClientRect().top >= window.innerHeight,
    );
    for (const el of candidates) {
      const siblings = el.parentElement
        ? Array.from(el.parentElement.children)
        : [];
      const index = siblings.indexOf(el);
      el.style.setProperty(
        "--mobile-delay",
        Math.max(0, index % 3) * 55 + "ms",
      );
      el.dataset.mobileReveal = "pending";
      reveals.add(el);
      revealObserver.observe(el);
    }
    for (const el of collect(driftSelector)) {
      if (driftTargets.has(el)) continue;
      driftTargets.add(el);
      el.dataset.mobileParallax = "active";
      driftObserver.observe(el);
    }
  };
  register(root);
  const footer = document.querySelector("footer");
  if (footer) register(footer);
  // Gallery pagination adds images after the initial render.
  const mutations = new MutationObserver((entries) => {
    for (const entry of entries)
      for (const node of entry.addedNodes)
        if (node instanceof HTMLElement) register(node);
  });
  mutations.observe(root, { childList: true, subtree: true });
  const focus = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    for (const el of reveals)
      if (el.dataset.mobileReveal === "pending" && el.contains(event.target))
        reveal(el);
  };
  root.addEventListener("focusin", focus);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  schedule();
  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    revealObserver.disconnect();
    driftObserver.disconnect();
    mutations.disconnect();
    root.removeEventListener("focusin", focus);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    delete root.dataset.mobileMotion;
    for (const el of reveals) {
      delete el.dataset.mobileReveal;
      el.style.removeProperty("--mobile-delay");
    }
    for (const el of driftTargets) {
      delete el.dataset.mobileParallax;
      el.style.removeProperty("--mobile-drift");
    }
  };
}
