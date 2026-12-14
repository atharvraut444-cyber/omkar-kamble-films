import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
gsap.registerPlugin(ScrollTrigger);
export function animate() {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference) and (pointer:fine)", () => {
    if ((navigator.hardwareConcurrency || 8) < 4) return;
    const scroll = new Lenis({
      duration: 1.05,
      anchors: true,
      prevent: (el) =>
        el.closest(".pswp,dialog") !== null ||
        document.body.classList.contains("locked"),
    });
    const tick = (time: number) => scroll.raf(time * 1000);
    gsap.ticker.add(tick);
    scroll.on("scroll", ScrollTrigger.update);
    if (document.querySelector(".hero")) {
      gsap.from(".hero h1 span", {
        yPercent: 105,
        duration: 1.05,
        ease: "power4.out",
        stagger: 0.1,
      });
      gsap.to(".slides", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    } else gsap.from("main", { y: 12, duration: 0.55, ease: "power2.out" });
    gsap.utils
      .toArray<HTMLElement>("section h2,.frame,.card,footer h2,.poster")
      .forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight) return;
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 98%", once: true },
        });
      });
    const button = document.querySelector<HTMLElement>(".magnet")!;
    const move = (e: PointerEvent) => {
      const b = button.getBoundingClientRect();
      gsap.to(button, {
        x: (e.clientX - b.x - b.width / 2) * 0.11,
        y: (e.clientY - b.y - b.height / 2) * 0.15,
        duration: 0.25,
      });
    };
    const reset = () => {
      gsap.to(button, { x: 0, y: 0 });
    };
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", reset);
    return () => {
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", reset);
      gsap.killTweensOf(button);
      button.style.transform = "";
      gsap.ticker.remove(tick);
      scroll.destroy();
    };
  });
  return () => mm.revert();
}
